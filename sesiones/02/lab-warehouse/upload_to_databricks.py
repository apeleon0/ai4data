#!/usr/bin/env python3
"""Sube el caso a tu Databricks Free Edition como la tabla transacciones.

Uso (desde la raíz del repo, una vez):
  uv run sesiones/02/lab-warehouse/upload_to_databricks.py

Antes, en tu .env (las líneas vienen comentadas en .env.example):
  DATABRICKS_HOST=https://dbc-….cloud.databricks.com   la dirección de tu workspace, como en el navegador
  DATABRICKS_TOKEN=dapi…                                 Settings → Developer → Access tokens

Qué hace, con la API de Databricks:
  1. Revisa tu token.
  2. Busca tu SQL warehouse (Free Edition trae uno: Serverless Starter Warehouse).
  3. Crea un volumen (workspace.default.ai4data) y sube caso/transacciones.csv.
  4. Crea la tabla workspace.default.transacciones con los tipos correctos (fecha como DATE).
  5. Comprueba: 500 filas y ticket promedio con tarjeta 1291.67, como en el set dorado.
Si prefieres hacerlo a mano: Catalog → Add data → sube el CSV (las láminas lo muestran).
"""
import argparse, json, os, sys, time, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'herramientas'))
import llm  # noqa: E402,F401  (solo para leer el .env)

ap = argparse.ArgumentParser(description='Sube caso/transacciones.csv a tu Databricks como una tabla.')
ap.add_argument('--catalog', default='workspace', help='catálogo (Free Edition: workspace)')
ap.add_argument('--schema', default='default', help='esquema')
ap.add_argument('--table', default='transacciones', help='nombre de la tabla')
args = ap.parse_args()

host = os.environ.get('DATABRICKS_HOST', '').strip().rstrip('/')
token = os.environ.get('DATABRICKS_TOKEN', '').strip()
if not host or not token:
    raise SystemExit('Faltan DATABRICKS_HOST y DATABRICKS_TOKEN en tu .env (vienen comentadas en .env.example).\n'
                     'O súbelo a mano: Catalog → Add data → sube caso/transacciones.csv como tabla transacciones.')
if not host.startswith('http'):
    host = 'https://' + host
host = host.split('?')[0].removesuffix('/')
if '/' in host.removeprefix('https://'):
    host = 'https://' + host.removeprefix('https://').split('/')[0]  # solo el dominio, sin la ruta del navegador


def api(method, path, body=None, raw=None):
    data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
    headers = {'Authorization': f'Bearer {token}',
               'Content-Type': 'application/octet-stream' if raw is not None else 'application/json'}
    req = urllib.request.Request(host + path, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            text = r.read().decode()
            return json.loads(text) if text else {}
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors='replace')[:300]
        if e.code in (401, 403):
            raise SystemExit(f'Databricks rechazó el token ({e.code}). Revisa DATABRICKS_TOKEN y que DATABRICKS_HOST sea tu workspace.') from None
        raise SystemExit(f'Databricks respondió {e.code} en {path}: {msg}') from None
    except urllib.error.URLError as e:
        raise SystemExit(f'No pude conectar con {host}: {e.reason}. Revisa DATABRICKS_HOST.') from None


def sql(statement):
    r = api('POST', '/api/2.0/sql/statements', {'warehouse_id': warehouse, 'statement': statement,
                                                 'wait_timeout': '50s', 'on_wait_timeout': 'CONTINUE'})
    while r['status']['state'] in ('PENDING', 'RUNNING'):
        time.sleep(3)
        r = api('GET', f"/api/2.0/sql/statements/{r['statement_id']}")
    if r['status']['state'] != 'SUCCEEDED':
        raise SystemExit(f"Falló el SQL: {r['status'].get('error', {}).get('message', r['status'])}\n  {statement[:120]}")
    return (r.get('result') or {}).get('data_array') or []


me = api('GET', '/api/2.0/preview/scim/v2/Me')
print(f"1 · token válido · {me.get('userName', 'tu usuario')} en {host}")

whs = api('GET', '/api/2.0/sql/warehouses').get('warehouses') or []
if not whs:
    raise SystemExit('No encuentro un SQL warehouse en tu workspace. En Databricks: SQL Warehouses → Create.')
wh = sorted(whs, key=lambda w: w.get('state') != 'RUNNING')[0]
warehouse = wh['id']
print(f"2 · warehouse: {wh['name']} ({wh.get('state', '?').lower()}; si estaba apagado, arranca solo en unos segundos)")

volume = f'/Volumes/{args.catalog}/{args.schema}/ai4data'
sql(f'CREATE VOLUME IF NOT EXISTS {args.catalog}.{args.schema}.ai4data')
csv_bytes = (ROOT / 'caso' / 'transacciones.csv').read_bytes()
api('PUT', f'/api/2.0/fs/files{volume}/transacciones.csv?overwrite=true', raw=csv_bytes)
print(f'3 · subido caso/transacciones.csv a {volume}/ ({len(csv_bytes):,} bytes)')

full = f'{args.catalog}.{args.schema}.{args.table}'
sql(f"""CREATE OR REPLACE TABLE {full} AS
SELECT id, CAST(fecha AS DATE) AS fecha, cliente, comercio, metodo, CAST(cantidad AS BIGINT) AS cantidad,
       CAST(precio_unitario AS DOUBLE) AS precio_unitario, CAST(total AS DOUBLE) AS total
FROM read_files('{volume}/transacciones.csv', format => 'csv', header => true, inferSchema => false)""")
print(f'4 · tabla {full} creada')

n, = sql(f'SELECT COUNT(*) FROM {full}')[0]
avg, = sql(f"SELECT ROUND(AVG(total), 2) FROM {full} WHERE metodo IN ('TDC', 'TDD')")[0]
ok = n == '500' and avg == '1291.67'
print(f"5 · comprobación: {n} filas (deben ser 500) · ticket promedio con tarjeta {avg} (debe ser 1291.67) · {'listo ✓' if ok else 'REVISA ✗'}")
print('\nAhora abre el SQL Editor de Databricks y corre sesiones/02/lab-warehouse/databricks_ai_query.sql.')
