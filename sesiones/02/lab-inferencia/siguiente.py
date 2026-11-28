#!/usr/bin/env python3
"""Cómo nace cada token: la distribución del siguiente carácter en TU modelo de sumas.

Uso (desde la raíz del repo):
  uv run sesiones/02/lab-inferencia/siguiente.py                    # 23+45=
  uv run sesiones/02/lab-inferencia/siguiente.py --prompt "359+481="
  uv run sesiones/02/lab-inferencia/siguiente.py --muestras 20

1. Paso a paso con greedy (temperatura 0): en cada paso, los 5 caracteres más probables.
2. Muestreo: la misma suma --muestras veces a temperatura 0, 0.7 y 1.5.
En este modelo cada token es un carácter.
"""
import argparse
from collections import Counter

import torch

from modelo import cargar, probabilidades

ap = argparse.ArgumentParser()
ap.add_argument('--prompt', default='23+45=')
ap.add_argument('--muestras', type=int, default=10)
ap.add_argument('--nano', help='ruta a nanoGPT (por defecto AI4DATA/nanoGPT)')
a = ap.parse_args()
m, stoi, itos, _ = cargar('sumas', *([a.nano] if a.nano else []))
ver = lambda c: '⏎' if c == '\n' else c  # noqa: E731

prompt = '\n' + a.prompt
ids = [stoi[c] for c in prompt]
print(f'entra: {a.prompt!r} → {len(ids)} tokens {ids}\n')
print('1 · paso a paso (greedy: siempre el más probable)')
salida = ''
for paso in range(7):
    _, p = probabilidades(m, ids)
    top = torch.topk(p, 5)
    print(f'  paso {paso + 1}  ya va: {a.prompt}{salida}')
    for prob, i in zip(top.values.tolist(), top.indices.tolist()):
        print(f'     {ver(itos[i]):2} {prob:6.1%}  {"█" * round(prob * 40)}')
    nxt = int(p.argmax())
    if itos[nxt] == '\n':
        break
    salida += itos[nxt]
    ids.append(nxt)
try:
    a_, b_ = (int(x) for x in a.prompt.rstrip('=').split('+'))
    verdad = f'  (es {a_ + b_})'
except ValueError:
    verdad = ''
print(f'\n  respuesta greedy: {a.prompt}{salida}{verdad}\n')

print(f'2 · la misma suma {a.muestras} veces, muestreando')
for t in (0, 0.7, 1.5):
    respuestas = []
    for _ in range(a.muestras):
        ids2, out = [stoi[c] for c in prompt], ''
        for _ in range(7):
            _, p = probabilidades(m, ids2, t)
            nxt = int(torch.multinomial(p, 1))
            if itos[nxt] == '\n':
                break
            out += itos[nxt]
            ids2.append(nxt)
        respuestas.append(out)
    c = Counter(respuestas)
    print(f'  temperatura {t:<3}  {len(c)} distintas · ' + ' · '.join(f'{r!r}×{n}' for r, n in c.most_common(5)))
