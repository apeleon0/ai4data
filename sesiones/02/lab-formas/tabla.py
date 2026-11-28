#!/usr/bin/env python3
"""Junta todos tus marcadores en una tabla para el memo.

Uso (desde la raíz del repo): uv run sesiones/02/lab-formas/tabla.py

Lee resultados/*.json (los que escribió formas.py) e imprime una tabla en Markdown
que puedes pegar tal cual en tu memo de selección de modelo.
"""
import json
from pathlib import Path

carpeta = Path(__file__).parent / 'resultados'
marcadores = sorted((json.loads(p.read_text()) for p in carpeta.glob('*.json')),
                    key=lambda m: (m['modo'], -m['exactitud']))
if not marcadores:
    raise SystemExit('Todavía no hay marcadores. Corre primero formas.py --modo calcula y --modo sql.')

print('| Modelo | Dónde | Modo | Exactitud | Consenso | Costo por respuesta | Latencia | Tokens por respuesta |')
print('|---|---|---|---|---|---|---|---|')
for m in marcadores:
    c = m['costo_usd_por_respuesta']
    costo = 'sin precio' if c is None else ('$0' if c == 0 else f'${c:.5f}')
    modo = m['modo'] + (f" ({m['filas_en_prompt']} filas)" if m['modo'] == 'calcula' else '')
    print(f"| {m['modelo']} | {m['donde']} | {modo} | {m['exactitud']:.0%} | {m['consenso']:.0%} | {costo} "
          f"| {m['latencia_s_por_respuesta']:.1f} s | {m['tokens_por_respuesta']:,} |")
print('\nCosto por 1,000 preguntas = costo por respuesta × 1,000.')
