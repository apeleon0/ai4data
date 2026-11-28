#!/usr/bin/env python3
"""Decodificación restringida con TU modelo de transacciones: ¿qué arregla y qué no?

Uso (desde la raíz del repo): uv run sesiones/02/lab-inference/constrained_decoding.py [--rows 200]

Genera --rows filas dos veces:
  libre:       como en la sesión 01, el modelo escribe lo que quiera.
  restringida: en cada paso se "enmascaran" (probabilidad cero) los caracteres que
               romperían el formato: la fecha debe existir y estar en el rango, el
               cliente, el comercio y el método deben estar en el catálogo, y cantidad,
               precio y total deben tener forma de número. Es lo que hace un proveedor
               cuando le pides una salida con JSON Schema, a escala de caracteres.
Luego revisa ambas con las mismas reglas de negocio de la sesión 01.
"""
import argparse, csv, io, json
from datetime import date, timedelta

import torch

from load_nanogpt import load, next_char_probs

ap = argparse.ArgumentParser(description='Decodificación restringida con tu modelo de transacciones de la sesión 01.')
ap.add_argument('--rows', type=int, default=200, help='filas a generar en cada modo')
ap.add_argument('--temperature', type=float, default=0.8, help='temperatura de muestreo')
ap.add_argument('--nanogpt-dir', help='ruta a nanoGPT (por defecto AI4DATA/nanoGPT)')
args = ap.parse_args()
torch.manual_seed(7)
m, stoi, itos, datos = load('transacciones', *([args.nanogpt_dir] if args.nanogpt_dir else []))
cat = json.loads((datos / 'catalogo.json').read_text())
clientes, comercios, metodos = set(cat['clientes']), set(cat['comercios']), set(cat['metodos'])
ini, fin = (date.fromisoformat(x) for x in cat['fechas'])
fechas = {(ini + timedelta(d)).isoformat() for d in range((fin - ini).days + 1)}
DIG = set('0123456789')


def one_of(opciones):
    """Siguiente carácter permitido si el campo debe ser una de estas cadenas."""
    def permitidos(hecho):
        sig = {o[len(hecho)] for o in opciones if o.startswith(hecho) and len(o) > len(hecho)}
        return sig | ({'FIN'} if hecho in opciones else set())
    return permitidos


def integer(hecho):  # 1 a 2 dígitos, sin cero a la izquierda
    if not hecho:
        return DIG - {'0'}
    return (DIG if len(hecho) < 2 else set()) | {'FIN'}


def decimal_number(hecho):  # dígitos . dos decimales
    if '.' not in hecho:
        return DIG | ({'.'} if hecho else set()) if len(hecho) < 6 else {'.'}
    return DIG if len(hecho.split('.')[1]) < 2 else {'FIN'}


FIELDS = [one_of(fechas), one_of(clientes), one_of(comercios), one_of(metodos), integer, decimal_number, decimal_number]


@torch.no_grad()
def generate(n, restringir):
    filas, ids = [], [stoi['\n']]
    while len(filas) < n:
        campo, hecho, fila = 0, '', ''
        for _ in range(120):
            _, p = next_char_probs(m, ids, args.temperature)
            if restringir:
                ok = FIELDS[campo](hecho)
                fin_ = ',' if campo < 6 else '\n'
                mask = torch.zeros_like(p)
                for c in ok:
                    c = fin_ if c == 'FIN' else c
                    if c in stoi:
                        mask[stoi[c]] = 1
                p = p * mask
                p = p / p.sum() if p.sum() > 0 else mask / mask.sum()
            nxt = int(torch.multinomial(p, 1))
            c = itos[nxt]
            ids.append(nxt)
            if c == '\n':
                break
            fila += c
            if restringir and c == ',':
                campo, hecho = campo + 1, ''
            else:
                hecho += c
        ids = ids[-m.config.block_size:]
        if fila:
            filas.append(fila)
    return filas


def check(f):
    p = next(csv.reader(io.StringIO(f)))
    if len(p) != 7:
        return {'forma': False}
    fecha, cli, com, met, cant, precio, total = p
    r = {'forma': True, 'cliente existe': cli in clientes, 'comercio existe': com in comercios,
         'método válido': met in metodos}
    try:
        r['fecha válida'] = ini <= date.fromisoformat(fecha) <= fin
    except ValueError:
        r['fecha válida'] = False
    try:
        r['total = cantidad × precio'] = abs(int(cant) * float(precio) - float(total)) < 0.005
    except ValueError:
        r['total = cantidad × precio'] = False
    return r


reglas = ['forma', 'cliente existe', 'comercio existe', 'método válido', 'fecha válida', 'total = cantidad × precio']
res = {}
for modo, r in (('libre', False), ('restringida', True)):
    print(f'generando {args.rows} filas · {modo}…', flush=True)
    filas = generate(args.rows, r)
    res[modo] = (filas, [check(f) for f in filas])

print(f'\n{"regla":28} {"libre":>8} {"restringida":>12}')
for k in reglas + ['pasa TODAS']:
    vals = []
    for modo in ('libre', 'restringida'):
        rs = res[modo][1]
        v = sum(all(x.get(j, False) for j in reglas) for x in rs) if k == 'pasa TODAS' else sum(x.get(k, False) for x in rs)
        vals.append(v / len(rs))
    print(f'  {k:26} {vals[0]:8.1%} {vals[1]:12.1%}')

print('\nRestringidas que se ven perfectas y no lo son:')
for f, r in [(f, r) for f, r in zip(*res['restringida']) if not all(r.get(j, False) for j in reglas)][:5]:
    print(' ', f, ' <-', ', '.join(j for j in reglas if not r.get(j, False)))
