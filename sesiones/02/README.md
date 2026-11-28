# Sesión 02 · Elegir modelo para datos: costo, contexto y exactitud

Módulo 1 · Fundamentos de LLMs para Análisis de Datos.

- **Láminas:** [h1sort.com/ai4data/02](https://h1sort.com/ai4data/02/) · fuente en `deck/` (abre `deck/index.html`; `P` abre la vista de presentador).
- **Para ti:** este README, las carpetas `lab-*` y `memo-plantilla.md`. `deck/` y `PLAN.md` son el material del instructor.
- Todo se corre desde la raíz del repo (`AI4DATA/ai4data`) con `uv run`, después de `git pull`. Cada script explica sus opciones con `--help`.

## Hora de instalación (opcional)
1. Instala [Ollama](https://ollama.com/download) (0.40.6 o más nuevo): en Windows, `OllamaSetup.exe` de [ollama.com/download/windows](https://ollama.com/download/windows); en Mac, `Ollama.dmg`; en Linux, `curl -fsSL https://ollama.com/install.sh | sh`. Revisa con `ollama --version` y descarga el modelo: `ollama pull bonsai-2:9b`, 3.2 GB (o `bonsai-2:4b`, 1.6 GB, si tienes poca memoria; ponlo en `LLM_MODEL` de tu `.env`). Si vienes de la sesión 01 con qwen3, cambia `LLM_MODEL=bonsai-2:9b` en tu `.env`.
2. Platica con él: `ollama run bonsai-2:9b --verbose` (sal con `/bye`); `ollama ps` muestra qué está cargado.
3. Primera llamada desde Python: `uv run sesiones/02/lab-local-model/ask.py` (agrega `--no-thinking`, `--claude` u `--openai` para comparar).
4. Abre tu cuenta de [Databricks Free Edition](https://www.databricks.com/learn/free-edition) (con tu Gmail) y sube `caso/transacciones.csv` como tabla `transacciones` en `workspace.default`: a mano (Catalog → Add data; las láminas de la hora de instalación lo muestran paso a paso) o con un comando, después de poner `DATABRICKS_HOST` y `DATABRICKS_TOKEN` en tu `.env`: `uv run sesiones/02/lab-warehouse/upload_to_databricks.py` (te debe decir 500 filas y 1291.67).

## Labs

| Lab | Qué hace | Comando |
|---|---|---|
| [lab-local-model/](lab-local-model/) | Una pregunta a tu modelo: respuesta, tokens, tiempo y velocidad | `ask.py [--no-thinking] [--question "..."]` |
| [lab-inference/](lab-inference/) | Con tu modelo de sumas de la sesión 01: la probabilidad de cada siguiente carácter, y la misma suma a temperatura 0, 0.7 y 1.5 | `next_token.py [--prompt "359+481="] [--samples 20]` |
| | Con tu modelo de transacciones: filas libres contra decodificación restringida (fechas reales y catálogo), revisadas con las reglas de negocio de la sesión 01 | `constrained_decoding.py [--rows 200]` |
| | Con tu modelo local: prefill contra decode, y cuándo se reusa el KV cache (mismo prompt, otra pregunta al final, otra letra al inicio) | `kv_cache.py [--rows 20]` |
| | Con tu modelo local: el JSON Schema que se manda, transacciones libres contra restringidas con las reglas de la sesión 01, y la máscara paso a paso: en cada token, lo que el modelo quería y cuánto le quitó el schema | `schema_decoding.py [--rows 10] [--temperature 1.3] [--all-steps]` |
| [lab-answer-strategies/](lab-answer-strategies/) | El set dorado con tres estrategias de respuesta, y su marcador: exactitud, consenso, costo, latencia y tokens | `score.py --strategy compute\|sql\|tool` |
| | Junta tus marcadores en una tabla Markdown para el memo | `compare.py` |
| [lab-warehouse/](lab-warehouse/) | Sube el caso a tu Databricks como tabla (volumen, tabla con tipos, comprobación) | `upload_to_databricks.py` |
| | El modelo dentro de Databricks con `ai_query`: la verdad con SQL, el modelo calculando, la misma pregunta 5 veces y el modelo escribiendo SQL | `databricks_ai_query.sql` (en el SQL Editor) |

**Estrategias de `score.py`:**
- `compute`: el modelo lee 50 filas en el prompt y calcula. ¿Por qué 50? Ollama le da al modelo 4,096 tokens por defecto y la tabla completa son ~18 mil; por la API compatible con OpenAI no se puede cambiar por llamada, y Ollama corta el prompt sin avisar.
- `sql`: el modelo ve el esquema y 3 filas, escribe la consulta y DuckDB la corre sobre las 500.
- `tool`: tool calling con `run_sql` (solo SELECT). Imprime la traza de la primera pregunta; `--trace` para todas.

**Opciones comunes:** `--no-thinking` (contesta sin razonar antes: más rápido), `--runs 1` (una corrida por pregunta), `--questions P01,P05`, `--claude` / `--openai` con tu llave (`ANTHROPIC_API_KEY` / `OPENAI_API_KEY` en `.env`), `--model`. Precios en `ANTHROPIC_PRECIO_ENTRADA`/`_SALIDA` u `OPENAI_PRECIO_*` del `.env`, o con `--price-in` / `--price-out`. En local el costo es $0.

En `databricks_ai_query.sql`, el paso 4 devuelve el SQL dentro de un bloque ```` ```sql ````: quítale las comillas antes de correrlo.

## Entregable
`memo-plantilla.md`: una página con tu elección de modelo, estrategia y lugar, defendida con tu tabla de `compare.py`.
