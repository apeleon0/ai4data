#!/usr/bin/env python3
"""Prefill, decode y KV cache, medidos en tu modelo local.

Uso (desde la raíz del repo):
  uv run sesiones/02/lab-inference/kv_cache.py              # 20 filas del caso en el prompt
  uv run sesiones/02/lab-inference/kv_cache.py --rows 40    # un prompt más largo

Manda cuatro veces casi el mismo prompt (una tabla del caso y una pregunta) y mide cada fase:
  1. En frío: el modelo lee todo el prompt (prefill) y escribe la respuesta (decode).
  2. El mismo prompt otra vez: lo ya leído sale del KV cache.
  3. Misma tabla, otra pregunta: solo se lee lo que cambió al final.
  4. Un carácter distinto al principio: el caché ya no sirve y se lee todo de nuevo.
Es lo que un proveedor te cobra como "caché de prompt": reusar el KV cache de un prefijo idéntico.
"""
import argparse, random

from ollama_native import chat, seconds, model_and_host

ap = argparse.ArgumentParser(description='Mide prefill, decode y el KV cache en tu modelo local.')
ap.add_argument('--rows', type=int, default=20, help='filas del caso en el prompt (más filas, prompt más largo)')
ap.add_argument('--model', help='otro modelo de Ollama (por defecto, LLM_MODEL de tu .env)')
args = ap.parse_args()
model, _ = model_and_host(args.model)

root = __import__('pathlib').Path(__file__).resolve().parents[3]
table = '\n'.join((root / 'caso' / 'transacciones.csv').read_text().splitlines()[:args.rows + 1])
run_id = random.randint(1000, 9999)  # para que la primera llamada no salga de un caché de otra corrida
q1 = 'Describe en dos frases qué contiene esta tabla.'
q2 = '¿Qué comercio aparece más veces? Contesta solo el nombre.'


def prompt(head, question):
    return f'{head} Corrida {run_id}. Tabla de transacciones (CSV):\n{table}\n\n{question}'


steps = [
    ('1 · en frío', prompt('Analista.', q1)),
    ('2 · mismo prompt', prompt('Analista.', q1)),
    ('3 · otra pregunta al final', prompt('Analista.', q2)),
    ('4 · cambia el primer carácter', prompt('analista.', q1)),
]

print(f'modelo {model} · {args.rows} filas del caso en el prompt\n')
print(f'{"":32} {"tokens leídos":>14} {"del caché":>10} {"prefill":>9} {"tokens escritos":>16} {"decode":>8}')
rows = []
for name, p in steps:
    r = chat([{'role': 'user', 'content': p}], model=args.model, options={'temperature': 0, 'seed': 7})
    n_in, cached = r.get('prompt_eval_count', 0), r.get('prompt_eval_cached_count', 0) or 0
    t_in, n_out, t_out = seconds(r.get('prompt_eval_duration')), r.get('eval_count', 0), seconds(r.get('eval_duration'))
    rows.append((name, n_in, cached, t_in, n_out, t_out, seconds(r.get('load_duration'))))
    print(f'{name:32} {n_in:>14,} {cached:>10,} {t_in:>8.2f}s {n_out:>16,} {t_out:>7.2f}s', flush=True)

cold, warm = rows[0], rows[1]
print(f"""
velocidad, en frío:
  prefill  {cold[1] / cold[3]:7.1f} tokens/s leídos   ({cold[1]:,} tokens en {cold[3]:.1f} s)
  decode   {cold[4] / cold[5]:7.1f} tokens/s escritos ({cold[4]:,} tokens en {cold[5]:.1f} s)
  (cargar el modelo en memoria tomó {cold[6]:.1f} s más, aparte)

con caché, el mismo prompt se leyó en {warm[3]:.2f} s en lugar de {cold[3]:.1f} s; escribir tardó igual ({warm[5]:.1f} s):
  el caché ahorra leer, no escribir.
otra pregunta al final: se reusaron {rows[2][2]:,} de {rows[2][1]:,} tokens; el resto se volvió a leer.
un carácter distinto al principio: {rows[3][2]:,} del caché. El caché sirve solo para un prefijo idéntico.""")
