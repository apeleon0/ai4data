#!/usr/bin/env python3
"""Decodificación restringida con tu modelo local: JSON Schema por dentro, token por token.

Uso (desde la raíz del repo):
  uv run sesiones/02/lab-inference/schema_decoding.py               # 10 filas por modo, temperatura 1.3
  uv run sesiones/02/lab-inference/schema_decoding.py --temperature 0.8   # más conservador
  uv run sesiones/02/lab-inference/schema_decoding.py --rows 20

Le pide a tu modelo transacciones nuevas para el caso, dos veces:
  libre:       que las escriba como CSV, como quiera.
  restringida: con un JSON Schema (format en Ollama). El schema exige el catálogo real de
               clientes, comercios y métodos, fechas con forma 2026-0M-DD y cantidades de 1 a 5.
               Ollama lo convierte en una gramática: en cada paso, los tokens que la romperían
               quedan con probabilidad cero, como en constrained_decoding.py.
Revisa ambas con las reglas de negocio de la sesión 01, y luego muestra la máscara en acción:
los tokens que el modelo quería escribir y los que el schema lo obligó a escribir.
"""
import argparse, csv, io, json, math
from datetime import date
from pathlib import Path

from ollama_native import chat, model_and_host

ap = argparse.ArgumentParser(description='Libre contra JSON Schema, con tu modelo local y las reglas de la sesión 01.')
ap.add_argument('--rows', type=int, default=10, help='filas a pedir en cada modo')
ap.add_argument('--temperature', type=float, default=1.3,
                help='temperatura de muestreo (alta a propósito: en 0.8 bonsai casi no se equivoca y no se ve la diferencia)')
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
ask = (f'Estas son transacciones de un comercio en México (columnas: {",".join(columns)}):\n{examples}\n\n'
       f'Inventa {args.rows} transacciones nuevas y distintas, entre enero y junio de 2026. '
       'El total es cantidad × precio_unitario.')

SCHEMA = {'type': 'object', 'required': ['filas'], 'additionalProperties': False, 'properties': {'filas': {
    'type': 'array', 'minItems': args.rows, 'maxItems': args.rows, 'items': {
        'type': 'object', 'required': columns, 'additionalProperties': False, 'properties': {
            'fecha': {'type': 'string', 'pattern': '^2026-0[1-6]-(0[1-9]|[12][0-9]|3[01])$'},
            'cliente': {'type': 'string', 'enum': clients},
            'comercio': {'type': 'string', 'enum': stores},
            'metodo': {'type': 'string', 'enum': methods},
            'cantidad': {'type': 'integer', 'minimum': 1, 'maximum': 5},
            'precio_unitario': {'type': 'number'},
            'total': {'type': 'number'}}}}}}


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


opts = {'temperature': args.temperature, 'seed': 7, 'num_ctx': 8192}
print(f'modelo {model} · {args.rows} filas por modo · temperatura {args.temperature}\n')
print('generando · libre…', flush=True)
free = chat([{'role': 'user', 'content': ask + ' Contesta solo con las filas en CSV, sin encabezado.'}],
            model=args.model, options=opts)
free_rows = parse_csv(free['message']['content'])
print('generando · restringida (JSON Schema)…', flush=True)
strict = chat([{'role': 'user', 'content': ask}], model=args.model, options=opts,
              format=SCHEMA, logprobs=True, top_logprobs=5)
try:
    strict_rows = json.loads(strict['message']['content'])['filas']
except (ValueError, KeyError):
    strict_rows = [None]

rules = ['forma', 'cliente existe', 'comercio existe', 'método válido', 'fecha válida', 'total = cantidad × precio']
print(f'\n{"regla":28} {"libre":>8} {"restringida":>12}')
for rule in rules + ['pasa TODAS']:
    vals = []
    for rs in ([check(r) for r in free_rows], [check(r) for r in strict_rows]):
        ok = sum(all(x.get(k, False) for k in rules) for x in rs) if rule == 'pasa TODAS' else sum(x.get(rule, False) for x in rs)
        vals.append(f'{ok}/{len(rs)}')
    print(f'  {rule:26} {vals[0]:>8} {vals[1]:>12}')

bad = [(r, c) for r in strict_rows if r for c in [check(r)] if not all(c.get(k, False) for k in rules)]
if bad:
    print('\nRestringidas con forma perfecta que no son verdad:')
    for r, c in bad[:4]:
        print(f"  {','.join(str(r[k]) for k in columns)}  <- {', '.join(k for k in rules if not c.get(k, False))}")

# --- la máscara en acción ------------------------------------------------------
forced, written = [], ''
for t in strict.get('logprobs') or []:
    top = (t.get('top_logprobs') or [{}])[0]
    if top.get('token') is not None and top['token'] != t['token'] and top['logprob'] - t['logprob'] > 2:
        forced.append((top['logprob'] - t['logprob'], top, t, written[-28:].replace('\n', ' ')))
    written += t['token']
print(f"\nLa máscara en acción: {len(forced)} de {len(strict.get('logprobs') or [])} tokens no eran la primera opción del modelo.")
seen = set()
for gap, top, t, before in sorted(forced, key=lambda x: -x[0]):
    if (top['token'], t['token']) in seen:
        continue
    seen.add((top['token'], t['token']))
    print(f"  después de …{before!r}")
    print(f"    el modelo quería {top['token']!r} ({math.exp(top['logprob']):.1%}) · "
          f"el schema le hizo escribir {t['token']!r} ({math.exp(t['logprob']) * 100:.6f}%)")
    if len(seen) == 5:
        break
print(f"\nlibre, primeras palabras: {free['message']['content'].strip().splitlines()[0][:70]!r}")
