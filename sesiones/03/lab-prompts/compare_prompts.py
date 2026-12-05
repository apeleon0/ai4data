#!/usr/bin/env python3
"""Junta los marcadores de results/ en una tabla Markdown, una fila por prompt y modelo.

Uso: uv run sesiones/03/lab-prompts/compare_prompts.py
"""
import json
from collections import Counter
from pathlib import Path

files = sorted((Path(__file__).parent / 'results').glob('*.json'))
if not files:
    raise SystemExit('Aún no hay marcadores: corre primero score_prompt.py')
pct = lambda x: '—' if x is None else f'{x:.0%}'
print('| Prompt | Modelo | Exactitud | Claras | Preguntó si era ambigua | Preguntó de más | Escogió en silencio | Consenso | Costo por respuesta | Latencia | Tokens de entrada |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
for f in files:
    s = json.loads(f.read_text())
    areas = Counter()
    for k, v in s['silent_picks'].items():
        areas[k.split(' ·')[0]] += v
    picks = ', '.join(f'{k} ×{v}' for k, v in areas.most_common()) or '—'
    cost = '—' if s['cost_usd_per_answer'] is None else f"${s['cost_usd_per_answer']:.5f}"
    print(f"| {s['version']} | {s['model']} | {pct(s['accuracy'])} | {pct(s['accuracy_clear'])} | {pct(s['asked_when_ambiguous'])} | "
          f"{pct(s['asked_when_clear'])} | {picks} | {pct(s['consensus'])} | {cost} | {s['latency_s_per_answer']:.1f} s | "
          f"{s['input_tokens_per_answer']:,} |")
