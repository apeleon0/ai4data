#!/usr/bin/env python3
"""Primera llamada a un modelo desde Python: ¿responde, cuánto tarda y a qué velocidad?

Uso (desde la raíz del repo):
  uv run sesiones/02/lab-local/hola.py                      # tu modelo local (Ollama, según .env)
  uv run sesiones/02/lab-local/hola.py --sin-pensar         # qwen3 sin razonar
  uv run sesiones/02/lab-local/hola.py --claude             # Anthropic con ANTHROPIC_API_KEY
  uv run sesiones/02/lab-local/hola.py --openai             # OpenAI con OPENAI_API_KEY
  uv run sesiones/02/lab-local/hola.py --pregunta "..."     # tu propia pregunta

Imprime la respuesta, los tokens de entrada y salida, los segundos y los tokens por segundo.
"""
import argparse, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(RAIZ / 'herramientas'))
import llm  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--pregunta', default='En una frase: ¿qué es un token para un modelo de lenguaje?')
ap.add_argument('--sin-pensar', action='store_true', help='qwen3: contesta sin razonar antes')
prov = ap.add_mutually_exclusive_group()
prov.add_argument('--openai', action='store_true', help='usa la API de OpenAI con OPENAI_API_KEY')
prov.add_argument('--claude', action='store_true', help='usa la API de Anthropic con ANTHROPIC_API_KEY')
ap.add_argument('--modelo', help='otro modelo del mismo proveedor (p. ej. qwen3:0.6b)')
a = ap.parse_args()
if a.openai or a.claude:
    llm.usar('openai' if a.openai else 'claude', a.modelo)
elif a.modelo:
    llm.MODEL = a.modelo

donde = 'en tu laptop' if llm.es_local() else 'por API'
print(f'modelo {llm.MODEL} · {donde} · {llm.BASE}')
print(f'pregunta: {a.pregunta}\n')
r = llm.chat([{'role': 'user', 'content': a.pregunta}], pensar=not a.sin_pensar)
for aviso in r['avisos']:
    print(f'  [aviso] {aviso}')
print(r['texto'] or '(respuesta vacía)')
vel = r['salida'] / r['segundos'] if r['segundos'] else 0
print(f"""
tokens   {r['entrada']} de entrada · {r['salida']} de salida
tiempo   {r['segundos']:.1f} s
velocidad {vel:.1f} tokens de salida por segundo""")
if llm.es_local():
    print('costo    $0: corre en tu máquina (pagas en luz, memoria y paciencia)')
