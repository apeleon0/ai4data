#!/usr/bin/env python3
"""Tres estrategias para responder el set dorado, con el marcador de cada una.

Uso (desde la raíz del repo):
  uv run sesiones/02/lab-answer-strategies/score.py --strategy compute  # el modelo lee filas y calcula
  uv run sesiones/02/lab-answer-strategies/score.py --strategy sql      # el modelo escribe SQL; DuckDB lo corre
  uv run sesiones/02/lab-answer-strategies/score.py --strategy tool     # el modelo pide consultas con tool calling
Opciones: [--runs 2] [--rows 50] [--no-thinking] [--questions P01,P05] [--trace]
          [--openai | --claude] [--model M] [--price-in X --price-out Y]

compute: mete las primeras --rows transacciones en el prompt y le pide la respuesta.
         La verdad se calcula con SQL sobre esas mismas filas, para que sea justo.
         (Un modelo local en Ollama ve 4,096 tokens por defecto: la tabla completa,
         ~18 mil tokens, no le cabe y Ollama la corta sin avisar.)
sql:     le da al modelo solo el esquema y 3 filas de ejemplo; el modelo escribe la
         consulta y DuckDB la corre sobre las 500 filas. La verdad es la del set dorado.
tool:    le da al modelo una herramienta, run_sql. El modelo decide cuándo llamarla y
         con qué SQL; este script la ejecuta, le devuelve el resultado y repite hasta
         que el modelo contesta (máximo 6 vueltas). Es un agente mínimo.
         --trace imprime cada llamada y cada resultado (siempre se imprime la primera).

Cada pregunta se hace --runs veces. Guarda el marcador en results/<modelo>__<estrategia>[__no-thinking].json
con exactitud, consenso, costo, latencia y tokens por respuesta. Para comparar:
  uv run sesiones/02/lab-answer-strategies/compare.py
"""
import argparse, json, os, re, sys, time
from collections import Counter
from pathlib import Path

import duckdb

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'herramientas'))
import llm  # noqa: E402

ap = argparse.ArgumentParser(description='Corre el set dorado con una estrategia y guarda su marcador.')
ap.add_argument('--strategy', choices=['compute', 'sql', 'tool'], required=True,
                help='compute: calcula sobre filas · sql: escribe SQL · tool: pide consultas (tool calling)')
ap.add_argument('--runs', type=int, default=2, help='corridas por pregunta')
ap.add_argument('--rows', type=int, default=50, help='filas en el prompt (estrategia compute)')
ap.add_argument('--no-thinking', action='store_true', help='que el modelo conteste sin razonar antes')
ap.add_argument('--questions', help='solo estas, p. ej. P01,P05')
ap.add_argument('--trace', action='store_true', help='tool: imprime todas las llamadas')
provider = ap.add_mutually_exclusive_group()
provider.add_argument('--openai', action='store_true', help='usa la API de OpenAI con OPENAI_API_KEY')
provider.add_argument('--claude', action='store_true', help='usa la API de Anthropic con ANTHROPIC_API_KEY')
ap.add_argument('--model', help='otro modelo del mismo proveedor')
ap.add_argument('--price-in', type=float, help='USD por millón de tokens de entrada')
ap.add_argument('--price-out', type=float, help='USD por millón de tokens de salida')
args = ap.parse_args()

env_prefix = 'LLM'
if args.openai or args.claude:
    llm.usar('openai' if args.openai else 'claude', args.model)
    env_prefix = 'OPENAI' if args.openai else 'ANTHROPIC'
elif args.model:
    llm.MODEL = args.model


def price(kind, flag):
    if flag is not None:
        return flag
    if llm.es_local():
        return 0.0
    v = os.environ.get(f'{env_prefix}_PRECIO_{kind}')
    return float(v) if v else None


price_in, price_out = price('ENTRADA', args.price_in), price('SALIDA', args.price_out)

# --- datos -------------------------------------------------------------------
csv = ROOT / 'caso' / 'transacciones.csv'
lines = csv.read_text().splitlines()
full_db = duckdb.connect()
full_db.execute(f"CREATE TABLE t AS SELECT * FROM read_csv('{csv.as_posix()}')")
golden = [json.loads(l) for l in (ROOT / 'caso' / 'set_dorado.jsonl').read_text().splitlines()]
if args.questions:
    wanted = {q.strip().upper() for q in args.questions.split(',')}
    golden = [q for q in golden if q['id'] in wanted]


def run_sql(db, sql):
    row = db.execute(sql).fetchone()
    v = row[0] if row else None
    if v is None:
        return None
    return float(v) if hasattr(v, 'as_integer_ratio') and not isinstance(v, (int, bool)) else (
        v if isinstance(v, (int, float)) else str(v))


if args.strategy == 'compute':
    sample_db = duckdb.connect()
    sample_db.execute(f"CREATE TABLE t AS SELECT * FROM (SELECT * FROM read_csv('{csv.as_posix()}')) LIMIT {args.rows}")
    table_csv = '\n'.join(lines[:args.rows + 1])
    # Una suma sobre cero filas da NULL; para un analista, "vendido en marzo" sin filas de marzo es 0.
    truths = {q['id']: (lambda v: 0 if v is None else v)(run_sql(sample_db, q['sql'])) for q in golden}
    if llm.es_local() and args.rows * 37 > 3500:
        print(f'  [aviso] {args.rows} filas ≈ {args.rows * 37:,} tokens: más de lo que Ollama ve por defecto (4,096). Te va a cortar la tabla.')
else:
    truths = {q['id']: q['respuesta'] for q in golden}
    columns = full_db.execute('DESCRIBE t').fetchall()
    methods = [m for (m,) in full_db.execute('SELECT DISTINCT metodo FROM t ORDER BY 1').fetchall()]
    table_schema = '\n'.join(f'  {c[0]} {c[1]}' for c in columns)
    example_rows = '\n'.join(lines[:4])

TOOLS = [{'type': 'function', 'function': {
    'name': 'run_sql',
    'description': 'Corre una consulta SELECT de DuckDB sobre la tabla t y devuelve hasta 20 filas.',
    'parameters': {'type': 'object', 'properties': {'sql': {'type': 'string', 'description': 'La consulta SQL'}},
                   'required': ['sql']}}}]
traces_printed = [0]


def final_value(text):
    """Última línea de la respuesta: número si se puede, texto si no."""
    nonblank = [l for l in text.strip().splitlines() if l.strip()]
    v = (nonblank[-1] if nonblank else '').strip().strip('*"\'`.').strip()
    v = re.sub(r'^(respuesta|valor)\s*:\s*', '', v, flags=re.I).strip()
    try:
        return float(v.replace(',', '').replace('$', '').replace('%', ''))
    except ValueError:
        return v


def ask_with_tool(q):
    trace = args.trace or traces_printed[0] == 0
    traces_printed[0] += 1
    msgs = [{'role': 'system', 'content': (
                'Eres un analista de datos. Para contestar, consulta los datos con la herramienta run_sql. '
                f'La tabla se llama t y tiene estas columnas:\n{table_schema}\nValores de metodo: {", ".join(methods)}.\n'
                'Cuando tengas la respuesta, contesta en la última línea solo con el valor, sin unidades.')},
            {'role': 'user', 'content': q['pregunta']}]
    total = {'texto': '', 'entrada': 0, 'salida': 0, 'segundos': 0.0, 'avisos': []}
    sqls = []
    if trace:
        print(f'    ── traza {q["id"]} · {q["pregunta"]}')
    for _ in range(6):
        r = llm.chat(msgs, think=not args.no_thinking, tools=TOOLS)
        for k in ('entrada', 'salida', 'segundos'):
            total[k] += r[k]
        total['avisos'] += r['avisos']
        calls = r['mensaje'].get('tool_calls') or []
        if not calls:
            total['texto'] = r['texto']
            if trace:
                print(f'    modelo → respuesta: {r["texto"][-120:]!r}')
            return total, final_value(r['texto']), ' ; '.join(sqls) or None
        msgs.append({'role': 'assistant', 'content': r['mensaje'].get('content'), 'tool_calls': calls})
        for call in calls:
            try:
                sql = json.loads(call['function']['arguments'] or '{}').get('sql', '')
            except ValueError:
                sql = ''
            sqls.append(sql)
            try:
                if not re.match(r'\s*(select|with)\b', sql, re.I):
                    raise ValueError('solo se permiten consultas SELECT')
                result = json.dumps(full_db.execute(sql).fetchmany(20), default=str, ensure_ascii=False)
            except Exception as e:
                result = f'ERROR: {str(e).splitlines()[0][:200]}'
            if trace:
                print(f'    modelo → pide {call["function"]["name"]}({sql!r})')
                print(f'    script → le devuelve {result[:120]}')
            msgs.append({'role': 'tool', 'tool_call_id': call.get('id', ''), 'content': result})
    return total, 'SIN RESPUESTA (6 vueltas)', ' ; '.join(sqls)


SQL_SCHEMA = {'type': 'object', 'properties': {'sql': {'type': 'string', 'description': 'Una sola consulta SELECT de DuckDB'}},
              'required': ['sql'], 'additionalProperties': False}


def ask(q):
    if args.strategy == 'tool':
        return ask_with_tool(q)
    if args.strategy == 'compute':
        msgs = [{'role': 'system', 'content': 'Eres un analista de datos. Contesta solo con base en la tabla.'},
                {'role': 'user', 'content': f'Tabla de transacciones (CSV):\n{table_csv}\n\n{q["pregunta"]}'}]
        r = llm.chat(msgs, llm.ESQUEMA_RESPUESTA, think=not args.no_thinking)
        return r, llm.extraer_valor(r['texto']), None
    msgs = [{'role': 'system', 'content': (
                'Escribe UNA consulta SQL de DuckDB que responda la pregunta y devuelva una sola celda. '
                f'La tabla se llama t y tiene estas columnas:\n{table_schema}\n'
                f'Valores de metodo: {", ".join(methods)}.\nPrimeras filas (CSV):\n{example_rows}')},
            {'role': 'user', 'content': q['pregunta']}]
    r = llm.chat(msgs, SQL_SCHEMA, think=not args.no_thinking)
    try:
        sql = json.loads(r['texto'])['sql']
    except (ValueError, KeyError, TypeError):
        m = re.search(r'```(?:sql)?\s*(.+?)```', r['texto'], re.S | re.I)
        sql = (m.group(1) if m else r['texto']).strip()
    try:
        if not re.match(r'\s*(select|with)\b', sql, re.I):
            raise ValueError('solo se permiten consultas SELECT')
        return r, run_sql(full_db, sql), sql
    except Exception as e:  # SQL inválido: cuenta como respuesta incorrecta
        return r, f'ERROR SQL: {str(e).splitlines()[0][:80]}', sql


# --- corridas ----------------------------------------------------------------
where = 'local' if llm.es_local() else 'API'
print(f'modelo {llm.MODEL} ({where}) · estrategia {args.strategy} · {len(golden)} preguntas × {args.runs} corridas'
      + (f' · {args.rows} filas en el prompt' if args.strategy == 'compute' else ' · 500 filas en DuckDB'))
seen_warnings, answers, consensus = set(), [], []
for q in golden:
    values = []
    for _ in range(args.runs):
        r, v, sql = ask(q)
        for warning in r['avisos']:
            if warning not in seen_warnings:
                seen_warnings.add(warning); print(f'  [aviso] {warning}')
        ok = llm.coincide(v, truths[q['id']])
        values.append(str(v))
        cost = None if price_in is None or price_out is None else (r['entrada'] * price_in + r['salida'] * price_out) / 1e6
        answers.append({'id': q['id'], 'value': v, 'truth': truths[q['id']], 'correct': ok, 'sql': sql,
                        'input_tokens': r['entrada'], 'output_tokens': r['salida'],
                        'seconds': round(r['segundos'], 2), 'cost_usd': cost})
        print(f'  {q["id"]} {"✓" if ok else "✗"}  {str(v)[:40]:40}  verdad {truths[q["id"]]}  ({r["segundos"]:.1f} s)', flush=True)
    consensus.append(Counter(values).most_common(1)[0][1] / args.runs)

n = len(answers)
costs = [x['cost_usd'] for x in answers]
scorecard = {
    'model': llm.MODEL, 'where': where, 'strategy': args.strategy, 'date': time.strftime('%Y-%m-%d'),
    'rows_in_prompt': args.rows if args.strategy == 'compute' else 0, 'runs': args.runs, 'no_thinking': args.no_thinking,
    'accuracy': round(sum(x['correct'] for x in answers) / n, 3),
    'consensus': round(sum(consensus) / len(consensus), 3),
    'cost_usd_per_answer': None if None in costs else round(sum(costs) / n, 6),
    'latency_s_per_answer': round(sum(x['seconds'] for x in answers) / n, 2),
    'tokens_per_answer': round(sum(x['input_tokens'] + x['output_tokens'] for x in answers) / n),
    'answers': answers,
}
out_dir = Path(__file__).parent / 'results'
out_dir.mkdir(exist_ok=True)
out_file = out_dir / (f"{re.sub(r'[^A-Za-z0-9._-]+', '-', llm.MODEL)}__{args.strategy}"
                      + ('__no-thinking' if args.no_thinking else '') + '.json')
out_file.write_text(json.dumps(scorecard, ensure_ascii=False, indent=1, default=str))
c = scorecard['cost_usd_per_answer']
print(f"""
MARCADOR · {llm.MODEL} · {args.strategy}
  exactitud   {scorecard['accuracy']:.0%}
  consenso    {scorecard['consensus']:.0%}
  costo       {'sin precio: agrega ' + env_prefix + '_PRECIO_ENTRADA y _SALIDA a tu .env' if c is None else f'${c:.5f} por respuesta'}
  latencia    {scorecard['latency_s_per_answer']:.1f} s por respuesta
  tokens      {scorecard['tokens_per_answer']:,} por respuesta
Guardado en {out_file.relative_to(ROOT).as_posix()}""")
