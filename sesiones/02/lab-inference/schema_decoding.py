#!/usr/bin/env python3
"""Decodificación restringida con tu modelo local: JSON Schema por dentro, token por token.

Uso (desde la raíz del repo):
  uv run sesiones/02/lab-inference/schema_decoding.py                     # 10 filas por modo, temperatura 1.3
  uv run sesiones/02/lab-inference/schema_decoding.py --temperature 0.8   # más conservador
  uv run sesiones/02/lab-inference/schema_decoding.py --all-steps         # el paso a paso completo

Cuatro partes:
  1. El JSON Schema que le mandamos a Ollama: el catálogo real de clientes, comercios y métodos,
     fechas con forma 2026-0M-DD y cantidades de 1 a 5. Ollama lo convierte en una gramática.
  2. Libre contra restringida: transacciones nuevas para el caso, en CSV como quiera el modelo y
     con el schema, revisadas con las reglas de negocio de la sesión 01.
  3. Paso a paso: una fila a temperatura 0. En cada token, lo que el modelo quería (sus 10 opciones
     más probables, antes de la máscara) y cuánta probabilidad le quitó la máscara.
     ¿Por qué temperatura 0? Porque así el modelo escribe el token permitido más probable: cualquier
     opción más probable que la que escribió estaba prohibida por el schema. Eso lo podemos afirmar.
  4. En las filas de la parte 2: los tokens que el schema le forzó al modelo.
"""
import argparse, csv, io, json, math, re
from datetime import date
from pathlib import Path

from ollama_native import chat, model_and_host

ap = argparse.ArgumentParser(description='JSON Schema por dentro: libre contra restringida, y la máscara token por token.')
ap.add_argument('--rows', type=int, default=10, help='filas a pedir en cada modo')
ap.add_argument('--temperature', type=float, default=1.3,
                help='temperatura de la parte 2 (alta a propósito: en 0.8 bonsai casi no se equivoca y no se ve la diferencia)')
ap.add_argument('--all-steps', action='store_true', help='parte 3: imprime también los pasos donde la máscara no quitó nada')
ap.add_argument('--model', help='otro modelo de Ollama (por defecto, LLM_MODEL de tu .env)')
args = ap.parse_args()
model, _ = model_and_host(args.model)

# --- catálogo y ejemplos, del caso -------------------------------------------
rows = list(csv.DictReader((Path(__file__).resolve().parents[3] / 'caso' / 'transacciones.csv').open()))
clients = sorted({r['cliente'] for r in rows})
stores = sorted({r['comercio'] for r in rows})
methods = sorted({r['metodo'] for r in rows})
first, last = date(2026, 1, 1), date(2026, 6, 30)
columns = ['fecha', 'cliente', 'comercio', 'metodo', 'cantidad', 'precio_unitario', 'total']
examples = '\n'.join(','.join(r[c] for c in columns) for r in rows[:5])


def ask(n):
    return (f'Estas son transacciones de un comercio en México (columnas: {",".join(columns)}):\n{examples}\n\n'
            f'Inventa {n} transacciones nuevas y distintas, entre enero y junio de 2026. '
            'El total es cantidad × precio_unitario.')


def schema(n):
    return {'type': 'object', 'required': ['filas'], 'additionalProperties': False, 'properties': {'filas': {
        'type': 'array', 'minItems': n, 'maxItems': n, 'items': {
            'type': 'object', 'required': columns, 'additionalProperties': False, 'properties': {
                'fecha': {'type': 'string', 'pattern': '^2026-0[1-6]-(0[1-9]|[12][0-9]|3[01])$'},
                'cliente': {'type': 'string', 'enum': clients},
                'comercio': {'type': 'string', 'enum': stores},
                'metodo': {'type': 'string', 'enum': methods},
                'cantidad': {'type': 'integer', 'minimum': 1, 'maximum': 5},
                'precio_unitario': {'type': 'number'},
                'total': {'type': 'number'}}}}}}


def short(obj):
    """El schema para imprimir: las listas largas se resumen."""
    if isinstance(obj, dict):
        return {k: short(v) for k, v in obj.items()}
    if isinstance(obj, list) and len(obj) > 8:
        return obj[:3] + [f'… {len(obj)} valores en total'] + obj[-1:]
    return obj


def check(r):
    """Las reglas de la sesión 01 sobre una fila (dict con las 7 columnas, o None si no tiene forma)."""
    if r is None:
        return {'forma': False}
    out = {'forma': True, 'cliente existe': r['cliente'] in clients, 'comercio existe': r['comercio'] in stores,
           'método válido': r['metodo'] in methods}
    try:
        out['fecha válida'] = first <= date.fromisoformat(str(r['fecha'])) <= last
    except ValueError:
        out['fecha válida'] = False
    try:
        out['total = cantidad × precio'] = abs(int(r['cantidad']) * float(r['precio_unitario']) - float(r['total'])) < 0.005
    except (TypeError, ValueError):
        out['total = cantidad × precio'] = False
    return out


def parse_csv(text):
    """Cada línea no vacía que no es cerca de código: una fila si tiene 7 columnas, si no, None."""
    out = []
    for line in text.strip().splitlines():
        if not line.strip() or line.strip().startswith('```') or line.lower().startswith('fecha,'):
            continue
        cells = next(csv.reader(io.StringIO(line)))
        out.append(dict(zip(columns, [c.strip() for c in cells])) if len(cells) == 7 else None)
    return out


def pct(lp):
    p = math.exp(lp) * 100
    return f'{p:.1f}%' if p >= 0.1 else f'{p:.2g}%'


def bar(frac, width=20):
    return '█' * round(frac * width)


def field_at(written):
    """En qué parte del JSON va: el valor de una columna, o la estructura (llaves, comas, nombres)."""
    m = list(re.finditer(r'"(\w+)"\s*:\s*', written))
    if not m:
        return 'estructura'
    tail, key = written[m[-1].end():], m[-1].group(1)
    if key not in columns or re.search(r'^("[^"]*"|[-\d.]+)\s*[,}]', tail) or re.search(r'^"[^"]*"\s*$', tail):
        return 'estructura'
    return key


rules = ['forma', 'cliente existe', 'comercio existe', 'método válido', 'fecha válida', 'total = cantidad × precio']
print(f'modelo {model}\n')

# --- 1 · el schema -------------------------------------------------------------
print('1 · EL JSON SCHEMA QUE LE MANDAMOS (las listas largas, resumidas)')
print('    Ollama lo convierte en una gramática. En cada paso, antes de elegir, los tokens que la')
print('    romperían quedan con probabilidad cero. Eso es la máscara.\n')
for line in json.dumps(short(schema(args.rows)), ensure_ascii=False, indent=2).splitlines():
    print('    ' + line)

# --- 2 · libre contra restringida --------------------------------------------
opts = {'temperature': args.temperature, 'seed': 7, 'num_ctx': 8192}
print(f'\n2 · LIBRE CONTRA RESTRINGIDA · {args.rows} filas por modo · temperatura {args.temperature}')
print('    generando · libre…', flush=True)
free = chat([{'role': 'user', 'content': ask(args.rows) + ' Contesta solo con las filas en CSV, sin encabezado.'}],
            model=args.model, options=opts)
free_rows = parse_csv(free['message']['content'])
print('    generando · restringida (JSON Schema)…', flush=True)
strict = chat([{'role': 'user', 'content': ask(args.rows)}], model=args.model, options=opts,
              format=schema(args.rows), logprobs=True, top_logprobs=5)
try:
    strict_rows = json.loads(strict['message']['content'])['filas']
except (ValueError, KeyError):
    strict_rows = [None]

print(f'\n    {"regla":28} {"libre":>8} {"restringida":>12}')
for rule in rules + ['pasa TODAS']:
    vals = []
    for rs in ([check(r) for r in free_rows], [check(r) for r in strict_rows]):
        ok = sum(all(x.get(k, False) for k in rules) for x in rs) if rule == 'pasa TODAS' else sum(x.get(rule, False) for x in rs)
        vals.append(f'{ok}/{len(rs)}')
    print(f'      {rule:26} {vals[0]:>8} {vals[1]:>12}')
for title, rs in (('Libres que rompen alguna regla', free_rows), ('Restringidas con forma perfecta que no son verdad', strict_rows)):
    bad = [r for r in rs if r and not all(check(r).get(k, False) for k in rules)]
    if bad:
        print(f'\n    {title}:')
        for r in bad[:3]:
            c = check(r)
            print(f"      {','.join(str(r[k]) for k in columns)}  <- {', '.join(k for k in rules if not c.get(k, False))}")

# --- 3 · paso a paso -----------------------------------------------------------
print('\n3 · PASO A PASO · una fila a temperatura 0, con el mismo schema')
print('    A temperatura 0 el modelo escribe el token PERMITIDO más probable. Así que toda opción más')
print('    probable que la que escribió estaba prohibida: la máscara la quitó. Las probabilidades son')
print('    las del modelo, antes de la máscara (sus 10 opciones más probables).\n', flush=True)
trace = chat([{'role': 'user', 'content': ask(1)}], model=args.model, options={'temperature': 0, 'num_ctx': 8192},
             format=schema(1), logprobs=True, top_logprobs=10)
steps, written = [], ''
for t in trace.get('logprobs') or []:
    top = sorted(t.get('top_logprobs') or [], key=lambda x: -x['logprob'])
    dropped = [x for x in top if x['token'] != t['token'] and x['logprob'] > t['logprob'] + 1e-9]
    steps.append({'before': written, 'tok': t['token'], 'lp': t['logprob'], 'top': top, 'dropped': dropped,
                  'removed': sum(math.exp(x['logprob']) for x in dropped), 'field': field_at(written)})
    written += t['token']

print(f'    {"paso":>4}  {"ya escrito (final)":28} {"escribe":12} {"su prob.":>9}   la máscara le quitó')
hidden = 0
for i, s in enumerate(steps, 1):
    if s['removed'] < 0.01 and not args.all_steps:
        hidden += 1
        continue
    ctx = s['before'][-26:].replace('\n', '⏎')
    wanted = ', '.join(f"{x['token']!r} {pct(x['logprob'])}" for x in s['dropped'][:2])
    print(f"    {i:>4}  …{ctx:27} {s['tok']!r:12} {pct(s['lp']):>9}   {bar(s['removed']):20} {s['removed']:5.1%}"
          + (f"  quería {wanted}" if wanted else ''))
if hidden:
    print(f'    (más {hidden} pasos donde la máscara quitó menos de 1%: el modelo ya quería un token válido; --all-steps los imprime)')

print('\n    DE CERCA · los 3 pasos donde la máscara quitó más')
for i, s in sorted(enumerate(steps, 1), key=lambda x: -x[1]['removed'])[:3]:
    print(f"\n    paso {i} · ya escrito: …{s['before'][-40:].replace(chr(10), '⏎')}")
    shown = s['top'][:6]
    if s['tok'] not in [x['token'] for x in shown]:
        shown = shown + [{'token': s['tok'], 'logprob': s['lp']}]
    for x in shown:
        mark = ('✓ escrito' if x['token'] == s['tok'] else '✗ fuera  ' if x in s['dropped'] else '· ¿?      ')
        print(f"      {mark} {x['token']!r:16} {bar(math.exp(x['logprob']), 30):30} {pct(x['logprob'])}")
print('      (✗ fuera: la máscara lo quitó · ¿?: menos probable que el escrito, no sabemos si estaba permitido)')

print('\n    RESUMEN POR PARTE DEL JSON')
print(f'    {"parte":18} {"pasos":>6} {"la máscara intervino (>1%)":>28} {"prob. quitada, promedio":>25}')
for part in ['estructura'] + columns:
    ss = [s for s in steps if s['field'] == part]
    if ss:
        hit = sum(s['removed'] >= 0.01 for s in ss)
        print(f"    {part:18} {len(ss):>6} {hit:>28} {sum(s['removed'] for s in ss) / len(ss):>24.1%}")
print(f"\n    la fila que salió: {' '.join(written.split())[:160]}")

# --- 4 · tokens forzados en la parte 2 -----------------------------------------
forced, written = [], ''
for t in strict.get('logprobs') or []:
    top = (t.get('top_logprobs') or [{}])[0]
    if top.get('token') is not None and top['token'] != t['token'] and top['logprob'] - t['logprob'] > 2:
        forced.append((top['logprob'] - t['logprob'], top, t, written[-28:].replace('\n', ' ')))
    written += t['token']
print(f"\n4 · EN LAS {args.rows} FILAS DE LA PARTE 2 · temperatura {args.temperature}")
print(f"    {len(forced)} de {len(strict.get('logprobs') or [])} tokens no eran la primera opción del modelo. Los más forzados:")
seen = set()
for gap, top, t, before in sorted(forced, key=lambda x: -x[0]):
    if (top['token'], t['token']) in seen:
        continue
    seen.add((top['token'], t['token']))
    print(f"      después de …{before!r}")
    print(f"        quería {top['token']!r} ({pct(top['logprob'])}) · el schema le hizo escribir {t['token']!r} ({pct(t['logprob'])})")
    if len(seen) == 5:
        break
print(f"\n    libre, primera línea: {free['message']['content'].strip().splitlines()[0][:70]!r}")
