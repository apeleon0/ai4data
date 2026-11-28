#!/usr/bin/env python3
"""Primera llamada a un modelo desde Python: ¿responde, cuánto tarda y a qué velocidad?

Uso (desde la raíz del repo):
  uv run sesiones/02/lab-local-model/ask.py                      # tu modelo local (Ollama, según .env)
  uv run sesiones/02/lab-local-model/ask.py --no-thinking        # que conteste sin razonar antes
  uv run sesiones/02/lab-local-model/ask.py --claude             # Anthropic con ANTHROPIC_API_KEY
  uv run sesiones/02/lab-local-model/ask.py --openai             # OpenAI con OPENAI_API_KEY
  uv run sesiones/02/lab-local-model/ask.py --question "..."     # tu propia pregunta

Imprime la respuesta, los tokens de entrada y salida, los segundos y los tokens por segundo.
"""
import argparse, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'herramientas'))
import llm  # noqa: E402

ap = argparse.ArgumentParser(description='Una pregunta a tu modelo: respuesta, tokens, tiempo y velocidad.')
ap.add_argument('--question', default='En una frase: ¿qué es un token para un modelo de lenguaje?',
                help='la pregunta')
ap.add_argument('--no-thinking', action='store_true', help='que el modelo conteste sin razonar antes')
provider = ap.add_mutually_exclusive_group()
provider.add_argument('--openai', action='store_true', help='usa la API de OpenAI con OPENAI_API_KEY')
provider.add_argument('--claude', action='store_true', help='usa la API de Anthropic con ANTHROPIC_API_KEY')
ap.add_argument('--model', help='otro modelo del mismo proveedor (p. ej. bonsai-2:4b)')
args = ap.parse_args()
if args.openai or args.claude:
    llm.usar('openai' if args.openai else 'claude', args.model)
elif args.model:
    llm.MODEL = args.model

where = 'en tu laptop' if llm.es_local() else 'por API'
print(f'modelo {llm.MODEL} · {where} · {llm.BASE}')
print(f'pregunta: {args.question}\n')
r = llm.chat([{'role': 'user', 'content': args.question}], think=not args.no_thinking)
for warning in r['avisos']:
    print(f'  [aviso] {warning}')
print(r['texto'] or '(respuesta vacía)')
speed = r['salida'] / r['segundos'] if r['segundos'] else 0
print(f"""
tokens   {r['entrada']} de entrada · {r['salida']} de salida
tiempo   {r['segundos']:.1f} s
velocidad {speed:.1f} tokens de salida por segundo""")
if llm.es_local():
    print('costo    $0: corre en tu máquina (pagas en luz, memoria y paciencia)')
