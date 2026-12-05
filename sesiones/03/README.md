# Sesión 03 · LLMs vía chat e ingeniería de prompts para datos

Módulo 2 · LLMs vía Chat y RAG para Datos.

- **Para ti:** este README y `lab-prompts/`. `PLAN.md` es material del instructor.
- Desde esta sesión usamos una API, no un modelo local, a través de OpenRouter. Pon esto en tu `.env` (precios de Haiku 5.5 en USD por millón de tokens) y corre sin `--claude`:
  ```
  LLM_BASE_URL=https://openrouter.ai/api/v1
  LLM_MODEL=anthropic/claude-haiku-5.5
  LLM_API_KEY=tu-llave
  LLM_PRECIO_ENTRADA=0.10
  LLM_PRECIO_SALIDA=0.50
  ```
  Con llave propia de Anthropic u OpenAI: `ANTHROPIC_API_KEY` y `--claude`, u `OPENAI_API_KEY` y `--openai`.
- Todo se corre desde la raíz del repo con `uv run`, después de `git pull`.

## El caso crece
- `caso/clientes.csv`: 120 clientes con `region`, `segmento` y `fecha_alta`. Se une a `transacciones` por `cliente`.
- `caso/diccionario.md`: qué significa cada columna y cada métrica. Tres métricas tienen **dos definiciones**, una por área: revenue (con o sin IVA), cliente activo y pago con tarjeta.
- `caso/set_dorado_03.jsonl`: 12 preguntas. 8 son claras; 4 son ambiguas y guardan la respuesta de cada definición. Las genera y verifica `caso/generar_clientes.py` (Python y SQL deben coincidir).
- `caso/set_oculto_03.jsonl`: 6 preguntas que v3 no vio cuando se escribió (3 claras, 3 ambiguas). Repite la prueba de clase con `uv run sesiones/03/lab-prompts/score_prompt.py --prompt v3 --runs 3 --golden caso/set_oculto_03.jsonl`.

## Lab · el prompt es código
Cada versión es un archivo en `lab-prompts/prompts/`. Léelas en orden; cada una agrega una sola cosa:

| Versión | Agrega |
|---|---|
| `v0` | El prompt del modo sql de la sesión 02: esquema y filas de ejemplo |
| `v1` | El diccionario de datos |
| `v2` | Cuatro ejemplos resueltos (few-shot), ninguno del set dorado |
| `v3` | La regla de ambigüedad: si hay dos definiciones y la pregunta no dice cuál, pregunta |

```
uv run sesiones/03/lab-prompts/score_prompt.py --prompt v0
uv run sesiones/03/lab-prompts/score_prompt.py --prompt v1 --show
uv run sesiones/03/lab-prompts/compare_prompts.py
```
`--show` imprime el prompt ya rellenado y su tamaño. `--trace` imprime el SQL de cada respuesta. `--runs 3`, `--questions S09,S10`, `--model anthropic/claude-sonnet-5.5 --price-in 2 --price-out 10`, `--golden ruta.jsonl` para medir contra otro set (el tuyo, con tus preguntas).

**Antes de ver v3, escribe tu regla:** copia `v2.md` a `mio.md`, cambia el encabezado a `output: sql_or_ask` y agrega con tus palabras cuándo debe preguntar el modelo. Mídelo con `--prompt sesiones/03/lab-prompts/prompts/mio.md`.

**El marcador de esta sesión** agrega tres números a los de siempre:
- *Preguntó si era ambigua:* en las preguntas con dos definiciones, cuántas veces pidió aclaración. Es la única respuesta correcta ahí.
- *Preguntó de más:* en las preguntas claras, cuántas veces preguntó sin necesidad. Un modelo que pregunta todo tampoco sirve.
- *Escogió en silencio:* cuando contestó una pregunta ambigua, qué definición usó sin decírtelo.

## Entregable
Tu propio prompt, `lab-prompts/prompts/mio.md` (el de tu regla, mejorado después de ver v3), con su marcador de `compare_prompts.py` pegado al final del archivo y un commit en tu fork. Prueba al menos una pregunta nueva tuya, clara o ambigua, y di qué pasó.
