# Sesión 02 · plan

Una hora opcional de instalación (solo instalar; si se termina en 15 min, descanso) + la clase de 3 horas.
La clase no depende de la hora de instalación: quien no tenga modelo local corre los labs con su llave o mira la corrida del profesor.

## Lo que pasó en la sesión 01 (de la transcripción)
- Se cubrió: metáfora del termómetro, nanoGPT (sumas y transacciones), tokens, 37 tokens/fila, DDIA, costo, lab de tokens con CSV propio, demo de llave de Anthropic, `veinte` con Haiku 5.5 (18/20 iguales; una de 1,539.31).
- No se alcanzó: contrato JSON, set dorado y marcador v0. Se cubren aquí con `lab-answer-strategies/score.py`.
- Correcciones en la lámina `correcciones`: "pérdida más cercana a 1 es mejor" (es: más baja es mejor; piso ≈ 1) y el cálculo de costo (100k × 37 = 3.7M tokens × $8/M ≈ $30; corrigió Leo).

## Orden de la clase (teoría y lab alternados)
| # | Láminas | Tipo | Min |
|---|---|---|---|
| 1–9 | instalar · ollama-instalar · ollama · hola · cuentas · databricks-cuenta · databricks-tabla · databricks-token · problemas | hora opcional | — |
| 10–14 | portada · repaso · correcciones (3) · pregunta · hoy | apertura | 12 |
| 15–17 | nace-token · temperatura · prefill | teoría | 14 |
| 18–19 | lab-siguiente · seguro | **lab** + cierre | 15 |
| 20 | restringir | teoría | 6 |
| 21–22 | lab-restringido · forma-verdad | **lab** + cierre | 16 |
| 23 | pausa | | 10 |
| 24–27 | familias · regla · precios · benchmark | teoría | 18 |
| 28–31 | tres-formas · una-cadena · tool-loop · contexto-local | teoría | 15 |
| 32–33 | lab-formas · que-ver | **lab** + cierre | 42 |
| 34–36 | donde · residencia · lab-warehouse | teoría + **lab** | 28 |
| 37–40 | memo · siguiente · gracias · fuentes | cierre | 6 |
Total ≈ 3 h 02. Si hay que recortar: `benchmark` (cabe en una frase de `familias`), `residencia` (mencionarla en `donde`), o el lab del warehouse como tarea con `databricks_ai_query.sql`.

## Fe de erratas de la sesión 01 (lámina `correcciones`, tercera columna)
`sesiones/01/lab-nanogpt/evaluar_transacciones.py` generaba en pedazos de 200 caracteres y en cada pedazo reiniciaba el contexto a un solo carácter (`x = x[:, -1:]`): la fila que cruzaba el corte salía cosida de dos mitades. Corregido el 28 nov (conserva `block_size` de contexto y decodifica solo lo nuevo). Con el modelo de respaldo: **97.7%** pasa todas las reglas (antes 74.0%); lo que falla es casi todo `total = cantidad × precio` (98.0%) y algún cliente inventado (CLI-0000). La lámina de la sesión 01 ya muestra los números corregidos.

## Números de los labs de inferencia (modelo de respaldo, 28 nov)
- `lab-inference/next_token.py`: `23+45=` → 6 (96.0%), 8 (97.8%) → 68; temperatura 1.5, 10 muestras: 68×7, 67×2, 63×1. `359+481=` → 129 (es 840), el 9 con 97.7%; a temperatura 0 y 0.7, 10 de 10 iguales.
- `lab-inference/constrained_decoding.py` (200 filas, semilla 7): forma/catálogo 99.5% libre → 100% restringida; total = cantidad × precio 97.0% → 99.0%. Ejemplo: `2026-01-29,CLI-0067,Farmacia del Centro,SPEI,3,651.00,2953.00` (3 × 651 = 1,953). Tarda ~1.5 min en 2 núcleos.
- Plantilla de chat de qwen en `una-cadena` (bonsai usa el renderer qwen3.5): ChatML (`<|im_start|>`), herramientas en `<tools>`, llamadas en `<tool_call>`, resultados en `<tool_response>` como turno de user; simplificada.

## Fuentes
- Ollama: docs.ollama.com/faq (contexto por defecto 4,096; `OLLAMA_CONTEXT_LENGTH`), docs.ollama.com/api/openai-compatibility (la API compatible no fija el contexto por llamada).
- bonsai 2 (Prism ML, Apache 2.0): ollama.com/library/bonsai-2 (pesos ternarios; 2b = 911 MB, 4b = 1.6 GB, 9b = 3.2 GB = latest, 27b = 8.3 GB; 256K de contexto; vision, tools, thinking). `ollama show bonsai-2:9b`: arquitectura qwen35, renderer qwen3.5, requiere Ollama 0.40.6. Modelo local de la sesión 02 desde el 28 nov (antes qwen3:1.7b).
- Snowflake: docs.snowflake.com AI_COMPLETE (single string): `AI_COMPLETE(<model>, <prompt>)`, ejemplos con `llama3.3-70b` y `claude-sonnet-5`; "Cross-region inference": `ANY_REGION` por defecto para organizaciones nuevas en regiones comerciales desde el 9 mar 2026; `SHOW PARAMETERS LIKE 'CORTEX_ENABLED_CROSS_REGION' IN ACCOUNT`.
- Databricks: docs ai_query (ejemplo `databricks-meta-llama-3-3-70b-instruct`; la página de modelos ya los lista como `system.ai.*`); respuesta de empleado en community.databricks.com: en Free Edition, ai_query funciona con modelos hospedados por Databricks.
- Verdad del lab warehouse paso 2: promedio TDC+TDD en las primeras 50 filas por (fecha, id) = 1606.24 (verificado en DuckDB); tabla completa = 1291.67 (P05 del set dorado).

## Pendiente antes de clase
- [x] **`databricks_ai_query.sql` en Databricks Free Edition** (28 nov, ~43 s todo el archivo): verdad 500 y 1291.67; paso 2: el modelo ignora "solo el número", razona largo y da 1314.15 (verdad 1606.24); paso 3: cinco respuestas entre 1117 y 1393, dos incluyen SPEI como tarjeta; paso 4: SQL correcto, envuelto en ```` ```sql ````.
- [x] **Snowflake descartado** (28 nov): en la cuenta de prueba `AI_COMPLETE` y `AI_CLASSIFY` fallan con 399258 "not available for trial accounts" (`SNOWFLAKE.CORTEX.COMPLETE` también falla: pide migrar a las funciones nuevas), con cualquier modelo y `CORTEX_ENABLED_CROSS_REGION = ANY_REGION`. Además la cuenta nueva no trae esquema para tablas (`CREATE DATABASE`). Se quitó `snowflake.sql`; las láminas de teoría sobre residencia siguen.
- [x] **`score.py` con bonsai-2:9b local, `--no-thinking`, 10 preguntas × 2** (28 nov, M-series 16 GB, Ollama 0.40.17): las 3 estrategias en 4 min 51 s (compute 2:25, sql 0:49, tool 1:37). bonsai sí emite tool_calls por Ollama.
  | Estrategia | Exactitud | Consenso | Latencia | Tokens |
  |---|---|---|---|---|
  | compute (50 filas) | 5% | 55% | 7.2 s | 2,788 |
  | sql | 70% | 80% | 2.5 s | 326 |
  | tool | 85% | 85% | 4.8 s | 949 |
  sql falla por SQL inválido (P04, P07, P08); tool lo corrige porque ve el error. Con razonamiento, `compute` pasó de 13 min sin terminar: en clase, `--no-thinking` desde el inicio.
- [ ] Revisar P03 en `compute`: en las primeras 50 filas no hay marzo, la verdad sale `None` y ninguna respuesta puede contar como correcta (bonsai contestó "No hay transacciones en marzo" y 0).
- [ ] Confirmar que Haiku 5.5 acepta el turno `tool` por el endpoint compatible (`score.py --strategy tool --claude`).
- [ ] Poner `ANTHROPIC_PRECIO_ENTRADA` / `_SALIDA` de Haiku 5.5 en tu `.env` (de la página de precios) para que tu marcador en pantalla tenga costo.
- [ ] Llenar la lámina `repaso` si hay números más precisos de la sala (los rangos salen de lo que se leyó en voz alta).
