"""Tu modelo local por la API nativa de Ollama (/api/chat), para los labs de inferencia.

La API compatible con OpenAI (la de herramientas/llm.py) no devuelve lo que estos labs miden:
tiempos de prefill y decode, cuántos tokens salieron del KV cache, y la probabilidad de cada token.
El modelo es el de tu .env (LLM_MODEL) o el que pases con --model.
"""
import json, sys, urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'herramientas'))
import llm  # noqa: E402  (lee el .env)


def model_and_host(model=None):
    if not llm.es_local():
        raise SystemExit('Este lab necesita tu modelo local en Ollama: en tu .env, LLM_BASE_URL=http://localhost:11434/v1')
    return model or llm.MODEL, llm.BASE.removesuffix('/v1')


def chat(messages, model=None, think=False, **extra):
    """Una llamada sin streaming. Devuelve la respuesta de Ollama tal cual (dict).

    extra: format (JSON Schema), logprobs, top_logprobs, options (temperature, seed, num_ctx…).
    """
    model, host = model_and_host(model)
    body = {'model': model, 'messages': messages, 'stream': False, 'think': think, **extra}
    for _ in range(2):
        req = urllib.request.Request(f'{host}/api/chat', data=json.dumps(body).encode(),
                                     headers={'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=900) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')
            if e.code == 404:
                raise SystemExit(f'Ollama no tiene el modelo {model}. Descárgalo con:  ollama pull {model}') from None
            if e.code == 400 and 'think' in msg and 'think' in body:
                body.pop('think')  # el modelo no razona: se manda sin el parámetro
                continue
            raise SystemExit(f'Ollama respondió {e.code}: {msg[:300]}') from None
        except urllib.error.URLError:
            raise SystemExit(f'No encuentro Ollama en {host}. Abre la app de Ollama (o corre: ollama serve).') from None
    raise SystemExit('Ollama rechazó la petición.')


def seconds(ns):
    return (ns or 0) / 1e9
