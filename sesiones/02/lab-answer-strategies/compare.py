#!/usr/bin/env python3
"""Junta todos tus marcadores en una tabla para el memo.

Uso (desde la raíz del repo): uv run sesiones/02/lab-answer-strategies/compare.py

Lee results/*.json (los que escribió score.py) e imprime una tabla en Markdown
que puedes pegar tal cual en tu memo de selección de modelo.
"""
import json
from pathlib import Path

results_dir = Path(__file__).parent / 'results'
scorecards = sorted((json.loads(p.read_text()) for p in results_dir.glob('*.json')),
                    key=lambda s: (s['strategy'], -s['accuracy']))
if not scorecards:
    raise SystemExit('Todavía no hay marcadores. Corre primero score.py --strategy compute y --strategy sql.')

print('| Modelo | Dónde | Estrategia | Exactitud | Consenso | Costo por respuesta | Latencia | Tokens por respuesta |')
print('|---|---|---|---|---|---|---|---|')
for s in scorecards:
    c = s['cost_usd_per_answer']
    cost = 'sin precio' if c is None else ('$0' if c == 0 else f'${c:.5f}')
    strategy = s['strategy'] + (f" ({s['rows_in_prompt']} filas)" if s['strategy'] == 'compute' else '')
    strategy += ' · sin razonar' if s.get('no_thinking') else ''
    print(f"| {s['model']} | {s['where']} | {strategy} | {s['accuracy']:.0%} | {s['consensus']:.0%} | {cost} "
          f"| {s['latency_s_per_answer']:.1f} s | {s['tokens_per_answer']:,} |")
print('\nCosto por 1,000 preguntas = costo por respuesta × 1,000.')
