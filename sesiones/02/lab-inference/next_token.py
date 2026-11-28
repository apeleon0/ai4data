#!/usr/bin/env python3
"""Cómo nace cada token: la distribución del siguiente carácter en TU modelo de sumas.

Uso (desde la raíz del repo):
  uv run sesiones/02/lab-inference/next_token.py                    # 23+45=
  uv run sesiones/02/lab-inference/next_token.py --prompt "359+481="
  uv run sesiones/02/lab-inference/next_token.py --samples 20

1. Paso a paso con greedy (temperatura 0): en cada paso, los 5 caracteres más probables.
2. Muestreo: la misma suma --samples veces a temperatura 0, 0.7 y 1.5.
En este modelo cada token es un carácter.
"""
import argparse
from collections import Counter

import torch

from load_nanogpt import load, next_char_probs

ap = argparse.ArgumentParser(description='Cómo nace cada token en tu modelo de sumas de la sesión 01.')
ap.add_argument('--prompt', default='23+45=', help='la suma que le das al modelo')
ap.add_argument('--samples', type=int, default=10, help='veces que se muestrea la suma por temperatura')
ap.add_argument('--nanogpt-dir', help='ruta a nanoGPT (por defecto AI4DATA/nanoGPT)')
args = ap.parse_args()
m, stoi, itos, _ = load('sumas', *([args.nanogpt_dir] if args.nanogpt_dir else []))
ver = lambda c: '⏎' if c == '\n' else c  # noqa: E731

prompt = '\n' + args.prompt
ids = [stoi[c] for c in prompt]
print(f'entra: {args.prompt!r} → {len(ids)} tokens {ids}\n')
print('1 · paso a paso (greedy: siempre el más probable)')
salida = ''
for paso in range(7):
    _, p = next_char_probs(m, ids)
    top = torch.topk(p, 5)
    print(f'  paso {paso + 1}  ya va: {args.prompt}{salida}')
    for prob, i in zip(top.values.tolist(), top.indices.tolist()):
        print(f'     {ver(itos[i]):2} {prob:6.1%}  {"█" * round(prob * 40)}')
    nxt = int(p.argmax())
    if itos[nxt] == '\n':
        break
    salida += itos[nxt]
    ids.append(nxt)
try:
    a_, b_ = (int(x) for x in args.prompt.rstrip('=').split('+'))
    verdad = f'  (es {a_ + b_})'
except ValueError:
    verdad = ''
print(f'\n  respuesta greedy: {args.prompt}{salida}{verdad}\n')

print(f'2 · la misma suma {args.samples} veces, muestreando')
for t in (0, 0.7, 1.5):
    respuestas = []
    for _ in range(args.samples):
        ids2, out = [stoi[c] for c in prompt], ''
        for _ in range(7):
            _, p = next_char_probs(m, ids2, t)
            nxt = int(torch.multinomial(p, 1))
            if itos[nxt] == '\n':
                break
            out += itos[nxt]
            ids2.append(nxt)
        respuestas.append(out)
    c = Counter(respuestas)
    print(f'  temperatura {t:<3}  {len(c)} distintas · ' + ' · '.join(f'{r!r}×{n}' for r, n in c.most_common(5)))
