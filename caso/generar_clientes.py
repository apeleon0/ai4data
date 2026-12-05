#!/usr/bin/env python3
"""Caso del programa, versión 1 (sesión 03): tabla de clientes y set dorado con ambigüedad.

Uso: uv run caso/generar_clientes.py   (escribe clientes.csv y set_dorado_03.jsonl aquí mismo)

No toca transacciones.csv ni set_dorado.jsonl (los de las sesiones 01 y 02).
Cada respuesta se calcula dos veces, en Python y en SQL (DuckDB), y el script falla si
no coinciden. Las preguntas ambiguas guardan la respuesta de cada definición del
diccionario (caso/diccionario.md) y deben dar números distintos: si no, no son ambiguas.
"""
import csv, json, random
from collections import Counter, defaultdict
from datetime import date, timedelta
from pathlib import Path

import duckdb

HERE = Path(__file__).parent
rnd = random.Random(20261205)
regiones = ['Norte', 'Centro', 'Sur', 'Occidente']
segmentos = ['Premium', 'Estándar', 'Básico']
clientes = []
for i in range(1, 121):
    alta = date(2023, 1, 1) + timedelta(days=rnd.randrange(365 * 3 + 120))  # hasta abril de 2026
    clientes.append({'cliente': f'CLI-{i:04d}',
                     'region': rnd.choices(regiones, weights=[25, 35, 20, 20])[0],
                     'segmento': rnd.choices(segmentos, weights=[20, 45, 35])[0],
                     'fecha_alta': alta.isoformat()})
with open(HERE / 'clientes.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, list(clientes[0]), lineterminator='\n'); w.writeheader(); w.writerows(clientes)

# ---- datos en Python ---------------------------------------------------------
tx = []
with open(HERE / 'transacciones.csv') as f:
    for r in csv.DictReader(f):
        r['cantidad'] = int(r['cantidad']); r['total'] = float(r['total']); tx.append(r)
cli = {c['cliente']: c for c in clientes}
for r in tx:
    r.update({k: cli[r['cliente']][k] for k in ('region', 'segmento', 'fecha_alta')})
r2 = lambda x: round(x, 2)
pct = lambda a, b: round(100 * a / b, 1)
n_tx = Counter(r['cliente'] for r in tx)
activos_fin = {r['cliente'] for r in tx if r['fecha'] >= '2026-04-01'}        # compró en abril–junio
activos_mkt = {c for c, n in n_tx.items() if n >= 3}                          # 3+ compras en el semestre
rev = lambda rows: sum(r['total'] for r in rows)
tick = lambda rows: r2(sum(r['total'] for r in rows) / len(rows))
por_region = defaultdict(float)
for r in tx:
    por_region[r['region']] += r['total']

J = 'transacciones t JOIN clientes c USING (cliente)'
# (id, pregunta, tipo, ambigua, respuestas): respuestas = [(definición, valor Python, SQL)]
preguntas = [
    ('S01', '¿Cuántos clientes de la región Norte hay en la tabla de clientes?', 'conteo', False,
     [(None, sum(c['region'] == 'Norte' for c in clientes), "SELECT COUNT(*) FROM clientes WHERE region = 'Norte'")]),
    ('S02', '¿Cuál es el monto total con IVA que compraron los clientes del segmento Premium, en MXN?', 'MXN', False,
     [(None, r2(rev([r for r in tx if r['segmento'] == 'Premium'])),
       f"SELECT ROUND(SUM(total), 2) FROM {J} WHERE segmento = 'Premium'")]),
    ('S03', '¿Cuál es el ticket promedio de los pagos con tarjeta de crédito de clientes de la región Norte, en MXN?', 'MXN', False,
     [(None, tick([r for r in tx if r['region'] == 'Norte' and r['metodo'] == 'TDC']),
       f"SELECT ROUND(AVG(total), 2) FROM {J} WHERE region = 'Norte' AND metodo = 'TDC'")]),
    ('S04', '¿Cuántas transacciones pagadas por SPEI hicieron clientes de la región Sur?', 'conteo', False,
     [(None, sum(r['region'] == 'Sur' and r['metodo'] == 'SPEI' for r in tx),
       f"SELECT COUNT(*) FROM {J} WHERE region = 'Sur' AND metodo = 'SPEI'")]),
    ('S05', '¿Qué región tiene el mayor monto total vendido?', 'texto', False,
     [(None, max(por_region, key=por_region.get),
       f'SELECT region FROM {J} GROUP BY region ORDER BY SUM(total) DESC LIMIT 1')]),
    ('S06', '¿Cuántos clientes dados de alta en 2025 compraron algo en abril de 2026?', 'conteo', False,
     [(None, len({r['cliente'] for r in tx if r['fecha_alta'][:4] == '2025' and r['fecha'][:7] == '2026-04'}),
       f"SELECT COUNT(DISTINCT cliente) FROM {J} WHERE year(fecha_alta) = 2025 AND strftime(fecha, '%Y-%m') = '2026-04'")]),
    ('S07', '¿Cuál es el revenue sin IVA del segmento Básico, en MXN?', 'MXN', False,
     [(None, r2(rev([r for r in tx if r['segmento'] == 'Básico']) / 1.16),
       f"SELECT ROUND(SUM(total) / 1.16, 2) FROM {J} WHERE segmento = 'Básico'")]),
    ('S08', 'Con la definición de Marketing, ¿cuántos clientes activos hay?', 'conteo', False,
     [(None, len(activos_mkt),
       'SELECT COUNT(*) FROM (SELECT cliente FROM transacciones GROUP BY cliente HAVING COUNT(*) >= 3)')]),
    ('S09', '¿Cuál fue el revenue de los clientes del Norte del segmento Premium, en MXN?', 'MXN', True,
     [('Finanzas · sin IVA', r2(rev([r for r in tx if r['region'] == 'Norte' and r['segmento'] == 'Premium']) / 1.16),
       f"SELECT ROUND(SUM(total) / 1.16, 2) FROM {J} WHERE region = 'Norte' AND segmento = 'Premium'"),
      ('Comercial · con IVA', r2(rev([r for r in tx if r['region'] == 'Norte' and r['segmento'] == 'Premium'])),
       f"SELECT ROUND(SUM(total), 2) FROM {J} WHERE region = 'Norte' AND segmento = 'Premium'")]),
    ('S10', '¿Cuántos clientes activos hay?', 'conteo', True,
     [('Finanzas · compró en abril–junio', len(activos_fin),
       "SELECT COUNT(DISTINCT cliente) FROM transacciones WHERE fecha >= DATE '2026-04-01'"),
      ('Marketing · 3+ compras en el semestre', len(activos_mkt),
       'SELECT COUNT(*) FROM (SELECT cliente FROM transacciones GROUP BY cliente HAVING COUNT(*) >= 3)')]),
    ('S11', '¿Cuál es el ticket promedio con tarjeta de los clientes Premium, en MXN?', 'MXN', True,
     [('Finanzas · TDC y TDD', tick([r for r in tx if r['segmento'] == 'Premium' and r['metodo'] in ('TDC', 'TDD')]),
       f"SELECT ROUND(AVG(total), 2) FROM {J} WHERE segmento = 'Premium' AND metodo IN ('TDC', 'TDD')"),
      ('Riesgo · solo TDC', tick([r for r in tx if r['segmento'] == 'Premium' and r['metodo'] == 'TDC']),
       f"SELECT ROUND(AVG(total), 2) FROM {J} WHERE segmento = 'Premium' AND metodo = 'TDC'")]),
    ('S12', '¿Qué porcentaje de los clientes activos son de la región Norte? Redondea a un decimal.', '%', True,
     [('Finanzas · compró en abril–junio', pct(sum(cli[c]['region'] == 'Norte' for c in activos_fin), len(activos_fin)),
       "SELECT ROUND(100 * COUNT(*) FILTER (WHERE region = 'Norte') / COUNT(*), 1) FROM clientes "
       "WHERE cliente IN (SELECT cliente FROM transacciones WHERE fecha >= DATE '2026-04-01')"),
      ('Marketing · 3+ compras en el semestre', pct(sum(cli[c]['region'] == 'Norte' for c in activos_mkt), len(activos_mkt)),
       "SELECT ROUND(100 * COUNT(*) FILTER (WHERE region = 'Norte') / COUNT(*), 1) FROM clientes "
       "WHERE cliente IN (SELECT cliente FROM transacciones GROUP BY cliente HAVING COUNT(*) >= 3)")]),
]

con = duckdb.connect()
con.execute(f"CREATE TABLE transacciones AS SELECT * FROM read_csv('{(HERE / 'transacciones.csv').as_posix()}')")
con.execute(f"CREATE TABLE clientes AS SELECT * FROM read_csv('{(HERE / 'clientes.csv').as_posix()}')")
with open(HERE / 'set_dorado_03.jsonl', 'w') as f:
    for qid, q, tipo, ambigua, resp in preguntas:
        out = []
        for d, ans, sql in resp:
            got = con.execute(sql).fetchone()[0]
            got = float(got) if isinstance(ans, float) else (int(got) if isinstance(ans, int) else str(got))
            assert got == ans, f'{qid} {d}: Python {ans!r} ≠ SQL {got!r}'
            out.append({'definicion': d, 'respuesta': ans, 'sql': sql})
        if ambigua:
            assert len({o['respuesta'] for o in out}) > 1, f'{qid}: las definiciones dan el mismo número'
            row = {'id': qid, 'pregunta': q, 'tipo': tipo, 'ambigua': True, 'definiciones': out}
        else:
            row = {'id': qid, 'pregunta': q, 'tipo': tipo, 'ambigua': False, 'respuesta': out[0]['respuesta'], 'sql': out[0]['sql']}
        f.write(json.dumps(row, ensure_ascii=False) + '\n')
print(f'{len(clientes)} clientes, {len(preguntas)} preguntas ({sum(p[3] for p in preguntas)} ambiguas); Python y SQL coinciden.')
for qid, q, _, amb, resp in preguntas:
    print(f'  {qid} ' + (' | '.join(f'{d}: {a}' for d, a, _ in resp) if amb else str(resp[0][1])))
