"""Cliente mínimo para cualquier API compatible con OpenAI (Ollama local, OpenAI, Anthropic…).

Solo biblioteca estándar. Se configura con un archivo .env en la raíz del repo
(copia .env.example a .env y edítalo). Las variables de entorno, si existen, ganan:
  LLM_BASE_URL  http://localhost:11434/v1 (Ollama) · https://api.openai.com/v1 · https://api.anthropic.com/v1
                · https://openrouter.ai/api/v1
  LLM_MODEL     bonsai-2:9b · gpt-6-luna · claude-haiku-5-5 · anthropic/claude-haiku-5.5 (OpenRouter) · …
  LLM_API_KEY   la llave del proveedor (Ollama no la necesita)
  LLM_RAZONAMIENTO  none · low · medium · high, cuando el lab sí deja pensar al modelo.
                Sin definir: el razonamiento por defecto del modelo. --no-thinking siempre gana.
Un script también puede llamar usar('openai') o usar('claude') para ir directo a ese
proveedor con OPENAI_API_KEY o ANTHROPIC_API_KEY, sin tocar las LLM_* del .env.
OpenRouter (desde la sesión 03) va por las LLM_*: una sola llave para muchos modelos, y el
nombre lleva el proveedor adelante, p. ej. anthropic/claude-haiku-5.5 u openai/gpt-6-luna.
"""
import json, os, re, time, urllib.error, urllib.request
from pathlib import Path


def _leer_env():
    f = Path(__file__).resolve().parents[1] / '.env'
    if f.exists():
        for linea in f.read_text(encoding='utf-8').splitlines():
            linea = linea.strip()
            if linea and not linea.startswith('#') and '=' in linea:
                k, v = linea.split('=', 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


_leer_env()
BASE = os.environ.get('LLM_BASE_URL', 'http://localhost:11434/v1').rstrip('/')
MODEL = os.environ.get('LLM_MODEL', 'bonsai-2:9b')
KEY = os.environ.get('LLM_API_KEY', '')
RAZONAMIENTO = os.environ.get('LLM_RAZONAMIENTO', '').strip().lower()

PROVEEDORES = {
    'openai': ('https://api.openai.com/v1', 'gpt-6-luna', 'OPENAI_API_KEY'),
    'claude': ('https://api.anthropic.com/v1', 'claude-haiku-5-5', 'ANTHROPIC_API_KEY'),
}


def usar(proveedor, modelo=None):
    """Apunta el cliente a OpenAI o Anthropic con la llave de OPENAI_API_KEY / ANTHROPIC_API_KEY."""
    global BASE, MODEL, KEY
    base, modelo_def, var = PROVEEDORES[proveedor]
    llave = os.environ.get(var, '')
    if not llave:
        raise SystemExit(f'Falta {var}: ponla en tu .env o en el entorno (export {var}=...)')
    BASE, MODEL, KEY = base, modelo or modelo_def, llave


def chat(mensajes, esquema=None, temperatura=None, max_tokens=4000, think=True, tools=None):
    """Devuelve dict(texto, entrada, salida, segundos, avisos, fin, mensaje). `esquema`: JSON Schema de la respuesta.

    Cada proveedor acepta parámetros un poco distintos. Si uno los rechaza (error 400, o 501
    si el runtime no lo implementa), se reintenta sin lo que rechazó y se deja un aviso,
    en lugar de tronar a mitad del lab:
    - temperatura: Claude 4.7 en adelante, por este endpoint compatible, da 400 con cualquier valor
      menor a 1 (en su API nativa la rechaza siempre); los modelos de razonamiento de OpenAI, también.
    - max_tokens: algunos modelos de OpenAI piden max_completion_tokens.
    - reasoning_effort: si no lo acepta, se usa el razonamiento por defecto del modelo. El endpoint
      compatible de Anthropic lo ignora sin error: con --claude, think=False no apaga el razonamiento.
    - json_schema: si no lo acepta, prueba json_object y luego texto libre (el runner MLX
      de Ollama en Mac contesta 501; las etiquetas -q4_K_M usan llama.cpp y sí lo aceptan).
    max_tokens es alto porque los modelos que razonan gastan tokens antes de contestar.
    En Ollama manda además su ventana (4,096 por defecto, prompt y respuesta juntos).
    think=False pide no razonar (reasoning_effort=none; en qwen3 además agrega /no_think):
    más rápido, a veces peor. Con think=True un modelo chico puede gastarse todos los tokens
    razonando y no contestar: lo marca el aviso de 'fin' == 'length'.
    tools: lista de herramientas en formato OpenAI; el mensaje crudo del modelo
    (con sus tool_calls, si pidió alguna) viene en r['mensaje'].
    OpenRouter reparte cada llamada entre varios proveedores del mismo modelo, y no todos
    respetan json_schema. Con esquema se pide provider.require_parameters, que solo usa los
    que sí; si ninguno lo cumple, se reintenta sin esa preferencia y se deja un aviso.
    """
    if not think and 'qwen3' in MODEL.lower() and mensajes[-1].get('role') == 'user':
        mensajes = mensajes[:-1] + [{**mensajes[-1], 'content': mensajes[-1]['content'] + ' /no_think'}]
    body = {'model': MODEL, 'messages': mensajes, 'max_tokens': max_tokens}
    esfuerzo = 'none' if not think else RAZONAMIENTO  # think=True sin LLM_RAZONAMIENTO: lo que traiga el modelo
    if esfuerzo:
        body['reasoning_effort'] = esfuerzo
    if temperatura is not None:
        body['temperature'] = temperatura
    if tools:
        body['tools'] = tools
    if esquema:
        body['response_format'] = {'type': 'json_schema',
                                   'json_schema': {'name': 'respuesta', 'strict': True, 'schema': esquema}}
        if es_openrouter():
            body['provider'] = {'require_parameters': True}
    avisos, t0 = [], time.time()
    for _ in range(5):
        try:
            r = _post(body)
            break
        except urllib.error.HTTPError as e:
            if e.code not in (400, 404, 501) or (e.code == 404 and 'provider' not in body):
                raise
            msg = e.read().decode(errors='replace').lower()
            if 'provider' in body and e.code == 404:
                body.pop('provider'); avisos.append(f'OpenRouter no encontró un proveedor de {MODEL} que respete el esquema: '
                                                    'pruebo sin exigirlo (la respuesta puede no seguirlo)')
            elif 'temperature' in body and 'temperature' in msg:
                body.pop('temperature'); avisos.append(f'{MODEL} no acepta esa temperatura: uso la suya por defecto')
            elif 'max_tokens' in body and 'max_tokens' in msg:
                body['max_completion_tokens'] = body.pop('max_tokens')
            elif 'reasoning_effort' in body and ('reasoning' in msg or 'think' in msg):
                body.pop('reasoning_effort'); avisos.append(f'{MODEL} no aceptó reasoning_effort={esfuerzo}: razona como venga')
            elif body.get('response_format', {}).get('type') == 'json_schema':
                body['response_format'] = {'type': 'json_object'}; avisos.append(f'{MODEL} no aceptó json_schema; pruebo json_object')
            elif 'response_format' in body:
                body.pop('response_format'); avisos.append(f'{MODEL} no aceptó formato JSON; pido texto libre')
            else:
                raise urllib.error.HTTPError(e.url, e.code, msg[:300], e.headers, None) from None
    else:
        raise RuntimeError('demasiados reintentos')
    u = r.get('usage') or {}
    texto = r['choices'][0]['message'].get('content') or ''
    texto = re.sub(r'<think>.*?</think>', '', texto, flags=re.S).strip()  # qwen3 en Ollama puede incluir su razonamiento
    fin = r['choices'][0].get('finish_reason')
    if fin == 'length':
        tope = body.get('max_tokens') or body.get('max_completion_tokens')
        avisos.append(f'{MODEL} se quedó sin tokens (tope {tope}, o la ventana de contexto en Ollama): '
                      + ('respuesta vacía, se fue todo en razonar' if not texto else 'respuesta cortada'))
    return {'texto': texto, 'entrada': u.get('prompt_tokens', 0), 'salida': u.get('completion_tokens', 0),
            'segundos': time.time() - t0, 'avisos': avisos, 'fin': fin, 'mensaje': r['choices'][0]['message']}


def es_local():
    return ('localhost' in BASE or '127.0.0.1' in BASE) and not es_openrouter()


def es_openrouter():
    return 'openrouter.ai' in BASE


def _post(body):
    req = urllib.request.Request(f'{BASE}/chat/completions', data=json.dumps(body).encode(),
                                 headers={'Content-Type': 'application/json',
                                          **({'Authorization': f'Bearer {KEY}'} if KEY else {})})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        if e.code == 404 and es_local():
            raise SystemExit(f'Ollama no tiene el modelo {MODEL}. Descárgalo con:  ollama pull {MODEL}') from None
        if e.code in (401, 403):
            raise SystemExit(f'El proveedor rechazó la llave ({e.code}). Revisa la llave en tu .env.') from None
        raise
    except urllib.error.URLError as e:
        if es_local():
            raise SystemExit(f'No encuentro Ollama en {BASE}. Abre la app de Ollama (o corre: ollama serve) y vuelve a intentar.') from None
        raise SystemExit(f'No pude conectar con {BASE}: {e.reason}') from None


ESQUEMA_RESPUESTA = {
    'type': 'object',
    'properties': {
        'valor': {'type': ['number', 'string'], 'description': 'La respuesta: un número, o un texto si se pide un nombre, ID o fecha'},
        'unidad': {'type': 'string', 'enum': ['MXN', 'conteo', '%', 'texto']},
        'definicion': {'type': 'string', 'description': 'Cómo interpretaste la pregunta'},
        'supuestos': {'type': 'array', 'items': {'type': 'string'}},
    },
    'required': ['valor', 'unidad', 'definicion', 'supuestos'],
    'additionalProperties': False,
}


def extraer_valor(texto):
    """Saca la respuesta de un JSON con 'valor', o la última cifra/línea si es prosa."""
    try:
        return json.loads(texto)['valor']
    except (ValueError, KeyError, TypeError):
        pass
    nums = re.findall(r'-?\d[\d,]*\.?\d*', texto.replace('$', ''))
    return nums[-1].replace(',', '') if nums else texto.strip().splitlines()[-1] if texto.strip() else ''


def coincide(valor, verdad, tol=0.005):
    """Números: error relativo ≤ 0.5%. Textos: igualdad sin mayúsculas ni espacios extra."""
    try:
        v, t = float(str(valor).replace(',', '').replace('%', '').replace('$', '')), float(verdad)
        return abs(v - t) <= tol * max(1.0, abs(t))
    except (TypeError, ValueError):
        return str(valor).strip().lower() == str(verdad).strip().lower()
