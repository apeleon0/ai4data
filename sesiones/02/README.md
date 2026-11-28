# Sesión 02 · Elegir modelo para datos: costo, contexto y exactitud

Láminas: https://h1sort.com/ai4data/02/ · fuente en `deck/` (abre `deck/index.html`; `P` abre la vista de presentador).

Todo se corre desde la raíz del repo (`AI4DATA/ai4data`), después de `git pull`.

## Hora de instalación (opcional)
1. Instala [Ollama](https://ollama.com/download) y descarga el modelo: `ollama pull qwen3:1.7b` (o `qwen3:0.6b` si tienes poca memoria).
2. Platica con él: `ollama run qwen3:1.7b --verbose` (sal con `/bye`); `ollama ps` muestra qué está cargado.
3. Primera llamada desde Python: `uv run sesiones/02/lab-local/hola.py` (agrega `--sin-pensar`, `--claude` u `--openai` para comparar).
4. Abre una cuenta de prueba de Snowflake o la Free Edition de Databricks.

## Labs
- `lab-formas/formas.py --modo calcula|sql`: el set dorado en dos formas de responder, con su marcador (exactitud, consenso, costo, latencia, tokens). `--claude` / `--openai` usan tu llave (`ANTHROPIC_API_KEY` / `OPENAI_API_KEY` en `.env`); precios en `ANTHROPIC_PRECIO_ENTRADA`/`_SALIDA` u `OPENAI_PRECIO_*`, o con `--precio-entrada/--precio-salida`. En local el costo es $0.
- `lab-formas/tabla.py`: junta tus marcadores en una tabla Markdown para el memo.
- `lab-warehouse/snowflake.sql` y `databricks.sql`: la verdad con SQL, el modelo calculando dentro del warehouse, la misma pregunta 5 veces y el modelo escribiendo SQL.

Por qué 50 filas en `calcula`: Ollama le da al modelo 4,096 tokens por defecto y la tabla completa son ~18 mil; por la API compatible con OpenAI no se puede cambiar por llamada, y Ollama corta el prompt sin avisar.

## Entregable
`memo-plantilla.md`: una página con tu elección de modelo, forma y lugar, defendida con tu tabla.
