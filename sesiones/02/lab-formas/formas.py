#!/usr/bin/env python3
"""Dos formas de responder el set dorado, con el marcador de cada una.

Uso (desde la raíz del repo):
  uv run sesiones/02/lab-formas/formas.py --modo calcula     # el modelo lee filas y calcula
  uv run sesiones/02/lab-formas/formas.py --modo sql         # el modelo escribe SQL; DuckDB lo corre
  uv run sesiones/02/lab-formas/formas.py --modo herramienta # el modelo pide consultas con tool calling
Opciones: [--k 2] [--filas 50] [--sin-pensar] [--preguntas P01,P05] [--traza]
          [--openai | --claude] [--modelo M] [--precio-entrada X --precio-salida Y]

calcula: mete las primeras --filas transacciones en el prompt y le pide la respuesta.
         La verdad se calcula con SQL sobre esas mismas filas, para que sea justo.
         (Un modelo local en Ollama ve 4,096 tokens por defecto: la tabla completa,
         ~18 mil tokens, no le cabe y Ollama la corta sin avisar.)
sql:     le da al modelo solo el esquema y 3 filas de ejemplo; el modelo escribe la
         consulta y DuckDB la corre sobre las 500 filas. La verdad es la del set dorado.
herramienta: le da al modelo una herramienta, consultar_sql. El modelo decide cuándo
         llamarla y con qué SQL; este script la ejecuta, le devuelve el resultado y
         repite hasta que el modelo contesta (máximo 6 vueltas). Es un agente mínimo.
         --traza imprime cada llamada y cada resultado (siempre se imprime la primera).

Cada pregunta se hace --k veces. Guarda el marcador en resultados/<modelo>__<modo>.json
con exactitud, consenso, costo, latencia y tokens por respuesta. Para comparar:
  uv run sesiones/02/lab-formas/tabla.py
"""
import argparse, json, os, re, sys, time
from collections import Counter
from pathlib import Path

import duckdb

RAIZ = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ / 'herramientas'))
import llm  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--modo', choices=['calcula', 'sql', 'herramienta'], required=True)
ap.add_argument('--k', type=int, default=2, help='corridas por pregunta')
ap.add_argument('--filas', type=int, default=50, help='filas en el prompt (modo calcula)')
ap.add_argument('--sin-pensar', action='store_true', help='qwen3: contesta sin razonar antes')
ap.add_argument('--preguntas', help='solo estas, p. ej. P01,P05')
ap.add_argument('--traza', action='store_true', help='herramienta: imprime todas las llamadas')
prov = ap.add_mutually_exclusive_group()
prov.add_argument('--openai', action='store_true', help='usa la API de OpenAI con OPENAI_API_KEY')
prov.add_argument('--claude', action='store_true', help='usa la API de Anthropic con ANTHROPIC_API_KEY')
ap.add_argument('--modelo', help='otro modelo del mismo proveedor')
ap.add_argument('--precio-entrada', type=float, help='USD por millón de tokens de entrada')
ap.add_argument('--precio-salida', type=float, help='USD por millón de tokens de salida')
a = ap.parse_args()

prefijo = 'LLM'
if a.openai or a.claude:
    llm.usar('openai' if a.openai else 'claude', a.modelo)
    prefijo = 'OPENAI' if a.openai else 'ANTHROPIC'
elif a.modelo:
    llm.MODEL = a.modelo


def precio(cual, bandera):
    if bandera is not None:
        return bandera
    if llm.es_local():
        return 0.0
    v = os.environ.get(f'{prefijo}_PRECIO_{cual}')
    return float(v) if v else None


p_in, p_out = precio('ENTRADA', a.precio_entrada), precio('SALIDA', a.precio_salida)

# --- datos -------------------------------------------------------------------
csv = RAIZ / 'caso' / 'transacciones.csv'
lineas = csv.read_text().splitlines()
completa = duckdb.connect()
completa.execute(f"CREATE TABLE t AS SELECT * FROM read_csv('{csv.as_posix()}')")
dorado = [json.loads(l) for l in (RAIZ / 'caso' / 'set_dorado.jsonl').read_text().splitlines()]
if a.preguntas:
    quiero = {p.strip().upper() for p in a.preguntas.split(',')}
    dorado = [q for q in dorado if q['id'] in quiero]


def correr_sql(con, sql):
    fila = con.execute(sql).fetchone()
    v = fila[0] if fila else None
    return float(v) if hasattr(v, 'as_integer_ratio') and not isinstance(v, (int, bool)) else (
        v if isinstance(v, (int, float)) else str(v))


if a.modo == 'calcula':
    muestra = duckdb.connect()
    muestra.execute(f"CREATE TABLE t AS SELECT * FROM (SELECT * FROM read_csv('{csv.as_posix()}')) LIMIT {a.filas}")
    tabla = '\n'.join(lineas[:a.filas + 1])
    verdades = {q['id']: correr_sql(muestra, q['sql']) for q in dorado}
    if llm.es_local() and a.filas * 37 > 3500:
        print(f'  [aviso] {a.filas} filas ≈ {a.filas * 37:,} tokens: más de lo que Ollama ve por defecto (4,096). Te va a cortar la tabla.')
else:
    verdades = {q['id']: q['respuesta'] for q in dorado}
    columnas = completa.execute('DESCRIBE t').fetchall()
    metodos = [m for (m,) in completa.execute('SELECT DISTINCT metodo FROM t ORDER BY 1').fetchall()]
    esquema_tabla = '\n'.join(f'  {c[0]} {c[1]}' for c in columnas)
    ejemplo = '\n'.join(lineas[:4])

HERRAMIENTAS = [{'type': 'function', 'function': {
    'name': 'consultar_sql',
    'description': 'Corre una consulta SELECT de DuckDB sobre la tabla t y devuelve hasta 20 filas.',
    'parameters': {'type': 'object', 'properties': {'sql': {'type': 'string', 'description': 'La consulta SQL'}},
                   'required': ['sql']}}}]
trazas_impresas = [0]


def valor_final(texto):
    """Última línea de la respuesta: número si se puede, texto si no."""
    lineas_ = [l for l in texto.strip().splitlines() if l.strip()]
    v = (lineas_[-1] if lineas_ else '').strip().strip('*"\'`.').strip()
    v = re.sub(r'^(respuesta|valor)\s*:\s*', '', v, flags=re.I).strip()
    try:
        return float(v.replace(',', '').replace('$', '').replace('%', ''))
    except ValueError:
        return v


def con_herramienta(q):
    traza = a.traza or trazas_impresas[0] == 0
    trazas_impresas[0] += 1
    msgs = [{'role': 'system', 'content': (
                'Eres un analista de datos. Para contestar, consulta los datos con la herramienta consultar_sql. '
                f'La tabla se llama t y tiene estas columnas:\n{esquema_tabla}\nValores de metodo: {", ".join(metodos)}.\n'
                'Cuando tengas la respuesta, contesta en la última línea solo con el valor, sin unidades.')},
            {'role': 'user', 'content': q['pregunta']}]
    total = {'texto': '', 'entrada': 0, 'salida': 0, 'segundos': 0.0, 'avisos': []}
    sqls = []
    if traza:
        print(f'    ── traza {q["id"]} · {q["pregunta"]}')
    for vuelta in range(6):
        r = llm.chat(msgs, pensar=not a.sin_pensar, herramientas=HERRAMIENTAS)
        for k in ('entrada', 'salida', 'segundos'):
            total[k] += r[k]
        total['avisos'] += r['avisos']
        llamadas = r['mensaje'].get('tool_calls') or []
        if not llamadas:
            total['texto'] = r['texto']
            if traza:
                print(f'    modelo → respuesta: {r["texto"][-120:]!r}')
            return total, valor_final(r['texto']), ' ; '.join(sqls) or None
        msgs.append({'role': 'assistant', 'content': r['mensaje'].get('content'), 'tool_calls': llamadas})
        for t in llamadas:
            try:
                sql = json.loads(t['function']['arguments'] or '{}').get('sql', '')
            except ValueError:
                sql = ''
            sqls.append(sql)
            try:
                if not re.match(r'\s*(select|with)\b', sql, re.I):
                    raise ValueError('solo se permiten consultas SELECT')
                filas_ = completa.execute(sql).fetchmany(20)
                resultado = json.dumps(filas_, default=str, ensure_ascii=False)
            except Exception as e:
                resultado = f'ERROR: {str(e).splitlines()[0][:200]}'
            if traza:
                print(f'    modelo → pide {t["function"]["name"]}({sql!r})')
                print(f'    script → le devuelve {resultado[:120]}')
            msgs.append({'role': 'tool', 'tool_call_id': t.get('id', ''), 'content': resultado})
    return total, 'SIN RESPUESTA (6 vueltas)', ' ; '.join(sqls)


ESQUEMA_SQL = {'type': 'object', 'properties': {'sql': {'type': 'string', 'description': 'Una sola consulta SELECT de DuckDB'}},
               'required': ['sql'], 'additionalProperties': False}


def preguntar(q):
    if a.modo == 'herramienta':
        return con_herramienta(q)
    if a.modo == 'calcula':
        msgs = [{'role': 'system', 'content': 'Eres un analista de datos. Contesta solo con base en la tabla.'},
                {'role': 'user', 'content': f'Tabla de transacciones (CSV):\n{tabla}\n\n{q["pregunta"]}'}]
        r = llm.chat(msgs, llm.ESQUEMA_RESPUESTA, pensar=not a.sin_pensar)
        return r, llm.extraer_valor(r['texto']), None
    msgs = [{'role': 'system', 'content': (
                'Escribe UNA consulta SQL de DuckDB que responda la pregunta y devuelva una sola celda. '
                f'La tabla se llama t y tiene estas columnas:\n{esquema_tabla}\n'
                f'Valores de metodo: {", ".join(metodos)}.\nPrimeras filas (CSV):\n{ejemplo}')},
            {'role': 'user', 'content': q['pregunta']}]
    r = llm.chat(msgs, ESQUEMA_SQL, pensar=not a.sin_pensar)
    try:
        sql = json.loads(r['texto'])['sql']
    except (ValueError, KeyError, TypeError):
        m = re.search(r'```(?:sql)?\s*(.+?)```', r['texto'], re.S | re.I)
        sql = (m.group(1) if m else r['texto']).strip()
    try:
        if not re.match(r'\s*(select|with)\b', sql, re.I):
            raise ValueError('solo se permiten consultas SELECT')
        return r, correr_sql(completa, sql), sql
    except Exception as e:  # SQL inválido: cuenta como respuesta incorrecta
        return r, f'ERROR SQL: {str(e).splitlines()[0][:80]}', sql


# --- corridas ----------------------------------------------------------------
donde = 'local' if llm.es_local() else 'API'
print(f'modelo {llm.MODEL} ({donde}) · modo {a.modo} · {len(dorado)} preguntas × {a.k} corridas'
      + (f' · {a.filas} filas en el prompt' if a.modo == 'calcula' else ' · 500 filas en DuckDB'))
vistos, corridas, consensos = set(), [], []
for q in dorado:
    vals = []
    for _ in range(a.k):
        r, v, sql = preguntar(q)
        for aviso in r['avisos']:
            if aviso not in vistos:
                vistos.add(aviso); print(f'  [aviso] {aviso}')
        ok = llm.coincide(v, verdades[q['id']])
        vals.append(str(v))
        costo = None if p_in is None or p_out is None else (r['entrada'] * p_in + r['salida'] * p_out) / 1e6
        corridas.append({'id': q['id'], 'valor': v, 'verdad': verdades[q['id']], 'correcta': ok, 'sql': sql,
                         'tokens_entrada': r['entrada'], 'tokens_salida': r['salida'],
                         'segundos': round(r['segundos'], 2), 'costo_usd': costo})
        print(f'  {q["id"]} {"✓" if ok else "✗"}  {str(v)[:40]:40}  verdad {verdades[q["id"]]}  ({r["segundos"]:.1f} s)')
    consensos.append(Counter(vals).most_common(1)[0][1] / a.k)

n = len(corridas)
costos = [c['costo_usd'] for c in corridas]
marcador = {
    'modelo': llm.MODEL, 'donde': donde, 'modo': a.modo, 'fecha': time.strftime('%Y-%m-%d'),
    'filas_en_prompt': a.filas if a.modo == 'calcula' else 0, 'k': a.k, 'sin_pensar': a.sin_pensar,
    'exactitud': round(sum(c['correcta'] for c in corridas) / n, 3),
    'consenso': round(sum(consensos) / len(consensos), 3),
    'costo_usd_por_respuesta': None if None in costos else round(sum(costos) / n, 6),
    'latencia_s_por_respuesta': round(sum(c['segundos'] for c in corridas) / n, 2),
    'tokens_por_respuesta': round(sum(c['tokens_entrada'] + c['tokens_salida'] for c in corridas) / n),
    'corridas': corridas,
}
salida = Path(__file__).parent / 'resultados'
salida.mkdir(exist_ok=True)
archivo = salida / f"{re.sub(r'[^A-Za-z0-9._-]+', '-', llm.MODEL)}__{a.modo}.json"
archivo.write_text(json.dumps(marcador, ensure_ascii=False, indent=1, default=str))
c = marcador['costo_usd_por_respuesta']
print(f"""
MARCADOR · {llm.MODEL} · {a.modo}
  exactitud   {marcador['exactitud']:.0%}
  consenso    {marcador['consenso']:.0%}
  costo       {'sin precio: agrega ' + prefijo + '_PRECIO_ENTRADA y _SALIDA a tu .env' if c is None else f'${c:.5f} por respuesta'}
  latencia    {marcador['latencia_s_por_respuesta']:.1f} s por respuesta
  tokens      {marcador['tokens_por_respuesta']:,} por respuesta
Guardado en {archivo.relative_to(RAIZ).as_posix()}""")
