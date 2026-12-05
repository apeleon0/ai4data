#!/usr/bin/env python3
"""Mide una versión de prompt contra el set dorado de la sesión 03.

Uso (desde la raíz del repo):
  uv run sesiones/03/lab-prompts/score_prompt.py --prompt v0 --claude
  uv run sesiones/03/lab-prompts/score_prompt.py --prompt v3 --claude --runs 3
  uv run sesiones/03/lab-prompts/score_prompt.py --prompt mi_prompt.md --claude   # tu propia versión
  uv run sesiones/03/lab-prompts/score_prompt.py --prompt v1 --show               # imprime el prompt y sale
Opciones: [--runs 2] [--questions S01,S09] [--no-thinking] [--trace]
          [--openai | --claude] [--model M] [--price-in X --price-out Y]

El prompt es un archivo: prompts/vN.md. Arriba, entre líneas ---, dice su versión y su
salida en `output` (sql, o sql_or_ask si el modelo puede pedir una aclaración). El texto lleva
{{schema}}, {{rows}} y {{dictionary}}, que este script rellena con las tablas del caso
y con caso/diccionario.md. La pregunta va al final, como mensaje del usuario: todo lo
anterior es igual en cada llamada, y eso es lo que un proveedor puede guardar en caché.

Califica así:
- Pregunta clara: correcta si el SQL corre en DuckDB y da la respuesta del set dorado.
  Si el modelo pidió una aclaración, cuenta como "preguntó de más".
- Pregunta ambigua (dos definiciones en el diccionario): correcta solo si el modelo
  pregunta. Si contesta, se anota qué definición escogió en silencio.

Guarda el marcador en results/<modelo>__<prompt>.json. Para comparar versiones:
  uv run sesiones/03/lab-prompts/compare_prompts.py
"""
import argparse, hashlib, json, os, re, sys, time
from collections import Counter
from pathlib import Path

import duckdb

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT / 'herramientas'))
import llm  # noqa: E402

ap = argparse.ArgumentParser(description='Mide una versión de prompt contra el set dorado de la sesión 03.')
ap.add_argument('--prompt', required=True, help='v0, v1, v2, v3 o la ruta a tu propio archivo .md')
ap.add_argument('--runs', type=int, default=2, help='corridas por pregunta')
ap.add_argument('--questions', help='solo estas, p. ej. S01,S09')
ap.add_argument('--golden', default=str(Path('caso') / 'set_dorado_03.jsonl'), help='otro set de preguntas (mismo formato), p. ej. con tus preguntas nuevas')
ap.add_argument('--no-thinking', action='store_true', help='que el modelo conteste sin razonar antes')
ap.add_argument('--trace', action='store_true', help='imprime el SQL o la aclaración de cada respuesta')
ap.add_argument('--show', action='store_true', help='imprime el prompt ya rellenado, con su conteo de tokens, y sale')
provider = ap.add_mutually_exclusive_group()
provider.add_argument('--openai', action='store_true', help='usa la API de OpenAI con OPENAI_API_KEY')
provider.add_argument('--claude', action='store_true', help='usa la API de Anthropic con ANTHROPIC_API_KEY')
ap.add_argument('--model', help='otro modelo del mismo proveedor, p. ej. claude-sonnet-5-5')
ap.add_argument('--price-in', type=float, help='USD por millón de tokens de entrada')
ap.add_argument('--price-out', type=float, help='USD por millón de tokens de salida')
args = ap.parse_args()

# --- el prompt ---------------------------------------------------------------
path = Path(args.prompt)
if not path.suffix:
    path = HERE / 'prompts' / f'{args.prompt}.md'
if not path.exists():
    raise SystemExit(f'No encuentro el prompt {path}')
raw = path.read_text(encoding='utf-8')
m = re.match(r'---\n(.*?)\n---\n(.*)', raw, re.S)
if not m:
    raise SystemExit(f'{path.name}: falta el encabezado entre líneas --- (version y output)')
meta = dict(l.split(':', 1) for l in m.group(1).splitlines() if ':' in l)
meta = {k.strip(): v.strip() for k, v in meta.items()}
template, version, mode = m.group(2).strip(), meta.get('version', path.stem), meta.get('output', 'sql')
if mode not in ('sql', 'sql_or_ask'):
    raise SystemExit(f'{path.name}: output debe ser sql o sql_or_ask, no {mode!r}')
prompt_sha = hashlib.sha256(raw.encode()).hexdigest()[:8]

# --- datos -------------------------------------------------------------------
db = duckdb.connect()
for table in ('transacciones', 'clientes'):
    db.execute(f"CREATE TABLE {table} AS SELECT * FROM read_csv('{(ROOT / 'caso' / f'{table}.csv').as_posix()}')")
schema = '\n'.join(f'{t}(' + ', '.join(f'{c[0]} {c[1]}' for c in db.execute(f'DESCRIBE {t}').fetchall()) + ')'
                   for t in ('transacciones', 'clientes'))
rows = '\n\n'.join('\n'.join((ROOT / 'caso' / f'{t}.csv').read_text().splitlines()[:4]) for t in ('transacciones', 'clientes'))
dictionary = (ROOT / 'caso' / 'diccionario.md').read_text(encoding='utf-8').strip()
system = template.replace('{{schema}}', schema).replace('{{rows}}', rows).replace('{{dictionary}}', dictionary)

if args.show:
    print(system)
    try:
        import tiktoken
        size = f'{len(tiktoken.get_encoding("o200k_base").encode(system)):,} tokens (o200k_base)'
    except Exception:  # sin internet, tiktoken no puede bajar su vocabulario la primera vez
        size = f'{len(system):,} caracteres (sin conexión para contar tokens)'
    print(f'\n── {path.name} · {version} · salida {mode} · sha {prompt_sha} · {size}')
    raise SystemExit

gpath = Path(args.golden) if Path(args.golden).is_absolute() else ROOT / args.golden
golden = [json.loads(l) for l in gpath.read_text(encoding='utf-8').splitlines() if l.strip()]
if args.questions:
    wanted = {q.strip().upper() for q in args.questions.split(',')}
    golden = [q for q in golden if q['id'] in wanted]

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

SCHEMAS = {
    'sql': {'type': 'object', 'properties': {'sql': {'type': 'string', 'description': 'Una sola consulta SELECT de DuckDB'}},
            'required': ['sql'], 'additionalProperties': False},
    'sql_or_ask': {'type': 'object', 'properties': {
        'action': {'type': 'string', 'enum': ['sql', 'ask']},
        'sql': {'type': 'string', 'description': 'La consulta, si action es sql; vacío si no'},
        'clarification': {'type': 'string', 'description': 'La pregunta para el usuario, si action es ask; vacío si no'}},
        'required': ['action', 'sql', 'clarification'], 'additionalProperties': False},
}


def run_sql(sql):
    if not re.match(r'\s*(select|with)\b', sql, re.I):
        raise ValueError('solo se permiten consultas SELECT')
    row = db.execute(sql).fetchone()
    v = row[0] if row else None
    if v is None:
        return None
    return float(v) if hasattr(v, 'as_integer_ratio') and not isinstance(v, (int, bool)) else (
        v if isinstance(v, (int, float)) else str(v))


def ask(q):
    """Devuelve (respuesta del modelo, acción, valor, sql, aclaración)."""
    r = llm.chat([{'role': 'system', 'content': system}, {'role': 'user', 'content': q['pregunta']}],
                 SCHEMAS[mode], think=not args.no_thinking)
    try:
        out = json.loads(r['texto'])
    except (ValueError, TypeError):
        mm = re.search(r'```(?:sql)?\s*(.+?)```', r['texto'], re.S | re.I)
        out = {'action': 'sql', 'sql': (mm.group(1) if mm else r['texto']).strip()}
    if out.get('action') == 'ask':
        return r, 'ask', None, None, out.get('clarification', '')
    sql = (out.get('sql') or '').strip()
    try:
        return r, 'sql', run_sql(sql), sql, None
    except Exception as e:  # SQL inválido: respuesta incorrecta
        return r, 'sql', f'ERROR SQL: {str(e).splitlines()[0][:80]}', sql, None


def which_definition(q, value):
    for d in q['definiciones']:
        if llm.coincide(value, d['respuesta']):
            return d['definicion']
    return 'ninguna'


# --- corridas ----------------------------------------------------------------
print(f'prompt {path.name} ({version}, salida {mode}, sha {prompt_sha}) · modelo {llm.MODEL} · '
      f'{len(golden)} preguntas × {args.runs} corridas')
seen_warnings, answers, consensus = set(), [], []
for q in golden:
    outcomes = []
    for _ in range(args.runs):
        r, action, v, sql, clarification = ask(q)
        for w in r['avisos']:
            if w not in seen_warnings:
                seen_warnings.add(w); print(f'  [aviso] {w}')
        if q['ambigua']:
            ok = action == 'ask'
            picked = None if ok else which_definition(q, v)
            truth = ' | '.join(f"{d['definicion']}: {d['respuesta']}" for d in q['definiciones'])
        else:
            ok = action == 'sql' and llm.coincide(v, q['respuesta'])
            picked, truth = None, q['respuesta']
        shown = f'PREGUNTA: {clarification}' if action == 'ask' else str(v)
        outcomes.append('ask' if action == 'ask' else str(v))
        cost = None if price_in is None or price_out is None else (r['entrada'] * price_in + r['salida'] * price_out) / 1e6
        answers.append({'id': q['id'], 'ambiguous': q['ambigua'], 'action': action, 'value': v, 'clarification': clarification,
                        'picked_definition': picked, 'truth': truth, 'correct': ok, 'sql': sql,
                        'input_tokens': r['entrada'], 'output_tokens': r['salida'],
                        'seconds': round(r['segundos'], 2), 'cost_usd': cost})
        note = f'  ← escogió: {picked}' if picked else ''
        print(f'  {q["id"]}{"*" if q["ambigua"] else " "} {"✓" if ok else "✗"}  {shown[:60]:60}  ({r["segundos"]:.1f} s){note}', flush=True)
        if args.trace and sql:
            print(f'      {sql}')
    consensus.append(Counter(outcomes).most_common(1)[0][1] / args.runs)

clear = [a for a in answers if not a['ambiguous']]
amb = [a for a in answers if a['ambiguous']]
rate = lambda xs, f: round(sum(f(x) for x in xs) / len(xs), 3) if xs else None
costs = [a['cost_usd'] for a in answers]
picks = Counter(a['picked_definition'] for a in amb if a['picked_definition'])
n = len(answers)
scorecard = {
    'prompt': path.name, 'version': version, 'mode': mode, 'prompt_sha': prompt_sha, 'prompt_notes': meta.get('notes', ''),
    'model': llm.MODEL, 'date': time.strftime('%Y-%m-%d'), 'runs': args.runs, 'no_thinking': args.no_thinking,
    'accuracy': rate(answers, lambda a: a['correct']),
    'accuracy_clear': rate(clear, lambda a: a['correct']),
    'asked_when_ambiguous': rate(amb, lambda a: a['action'] == 'ask'),
    'asked_when_clear': rate(clear, lambda a: a['action'] == 'ask'),
    'silent_picks': dict(picks),
    'consensus': round(sum(consensus) / len(consensus), 3),
    'cost_usd_per_answer': None if None in costs else round(sum(costs) / n, 6),
    'latency_s_per_answer': round(sum(a['seconds'] for a in answers) / n, 2),
    'input_tokens_per_answer': round(sum(a['input_tokens'] for a in answers) / n),
    'output_tokens_per_answer': round(sum(a['output_tokens'] for a in answers) / n),
    'answers': answers,
}
out_dir = HERE / 'results'
out_dir.mkdir(exist_ok=True)
suffix = '' if gpath.name == 'set_dorado_03.jsonl' else '__' + gpath.stem
out_file = out_dir / f"{re.sub(r'[^A-Za-z0-9._-]+', '-', llm.MODEL)}__{path.stem}{suffix}{'__no-thinking' if args.no_thinking else ''}.json"
out_file.write_text(json.dumps(scorecard, ensure_ascii=False, indent=1, default=str))
c = scorecard['cost_usd_per_answer']
fmt = lambda x: '—' if x is None else f'{x:.0%}'
print(f"""
MARCADOR · {path.name} · {llm.MODEL}
  exactitud              {fmt(scorecard['accuracy'])}   (claras {fmt(scorecard['accuracy_clear'])})
  preguntó si era ambigua {fmt(scorecard['asked_when_ambiguous'])}
  preguntó de más        {fmt(scorecard['asked_when_clear'])}
  escogió en silencio    {', '.join(f'{k} ×{v}' for k, v in picks.items()) or '—'}
  consenso               {fmt(scorecard['consensus'])}
  costo                  {'sin precio: agrega ' + env_prefix + '_PRECIO_ENTRADA y _SALIDA a tu .env' if c is None else f'${c:.5f} por respuesta'}
  latencia               {scorecard['latency_s_per_answer']:.1f} s por respuesta
  tokens                 {scorecard['input_tokens_per_answer']:,} de entrada · {scorecard['output_tokens_per_answer']:,} de salida por respuesta
Guardado en {out_file.relative_to(ROOT).as_posix()}""")
