# Sesión 02 · plan

Una hora opcional de instalación (solo instalar; si se termina en 15 min, descanso) + la clase de 3 horas.
La clase no depende de la hora de instalación: quien no tenga modelo local corre los labs con su llave o mira la corrida del profesor.

## Lo que pasó en la sesión 01 (de la transcripción)
- Se cubrió: metáfora del termómetro, nanoGPT (sumas y transacciones), tokens, 37 tokens/fila, DDIA, costo, lab de tokens con CSV propio, demo de llave de Anthropic, `veinte` con Haiku 5.5 (18/20 iguales; una de 1,539.31).
- No se alcanzó: contrato JSON, set dorado y marcador v0. Se cubren aquí con `formas.py`.
- Correcciones en la lámina `correcciones`: "pérdida más cercana a 1 es mejor" (es: más baja es mejor; piso ≈ 1) y el cálculo de costo (100k × 37 = 3.7M tokens × $8/M ≈ $30; corrigió Leo).

## Orden de la clase (teoría y lab alternados)
| # | Láminas | Tipo | Min |
|---|---|---|---|
| 1–5 | instalar · ollama · hola · cuentas · problemas | hora opcional | — |
| 6–10 | portada · repaso · correcciones (3) · pregunta · hoy | apertura | 12 |
| 11–13 | nace-token · temperatura · prefill | teoría | 14 |
| 14–15 | lab-siguiente · seguro | **lab** + cierre | 15 |
| 16 | restringir | teoría | 6 |
| 17–18 | lab-restringido · forma-verdad | **lab** + cierre | 16 |
| 19 | pausa | | 10 |
| 20–23 | familias · regla · precios · benchmark | teoría | 18 |
| 24–27 | tres-formas · una-cadena · tool-loop · contexto-local | teoría | 15 |
| 28–29 | lab-formas · que-ver | **lab** + cierre | 42 |
| 30–32 | donde · residencia · lab-warehouse | teoría + **lab** | 28 |
| 33–36 | memo · siguiente · gracias · fuentes | cierre | 6 |
Total ≈ 3 h 02. Si hay que recortar: `benchmark` (cabe en una frase de `familias`), `residencia` (mencionarla en `donde`), o el lab del warehouse como tarea con `snowflake.sql` / `databricks.sql`.

## Fe de erratas de la sesión 01 (lámina `correcciones`, tercera columna)
`sesiones/01/lab-nanogpt/evaluar_transacciones.py` generaba en pedazos de 200 caracteres y en cada pedazo reiniciaba el contexto a un solo carácter (`x = x[:, -1:]`): la fila que cruzaba el corte salía cosida de dos mitades. Corregido el 28 nov (conserva `block_size` de contexto y decodifica solo lo nuevo). Con el modelo de respaldo: **97.7%** pasa todas las reglas (antes 74.0%); lo que falla es casi todo `total = cantidad × precio` (98.0%) y algún cliente inventado (CLI-0000). La lámina de la sesión 01 ya muestra los números corregidos.

## Números de los labs de inferencia (modelo de respaldo, 28 nov)
- `siguiente.py`: `23+45=` → 6 (96.0%), 8 (97.8%) → 68; temperatura 1.5, 10 muestras: 68×7, 67×2, 63×1. `359+481=` → 129 (es 840), el 9 con 97.7%; a temperatura 0 y 0.7, 10 de 10 iguales.
- `restringido.py` (200 filas, semilla 7): forma/catálogo 99.5% libre → 100% restringida; total = cantidad × precio 97.0% → 99.0%. Ejemplo: `2026-01-29,CLI-0067,Farmacia del Centro,SPEI,3,651.00,2953.00` (3 × 651 = 1,953). Tarda ~1.5 min en 2 núcleos.
- Plantilla de chat de qwen en `una-cadena`: ChatML (`<|im_start|>`), herramientas en `<tools>`, llamadas en `<tool_call>`, resultados en `<tool_response>` como turno de user; simplificada.

## Fuentes
- Ollama: docs.ollama.com/faq (contexto por defecto 4,096; `OLLAMA_CONTEXT_LENGTH`), docs.ollama.com/api/openai-compatibility (la API compatible no fija el contexto por llamada).
- qwen3: ollama.com/library/qwen3 (1.7b = 1.4 GB; 0.6b = 523 MB).
- Snowflake: docs.snowflake.com AI_COMPLETE (single string): `AI_COMPLETE(<model>, <prompt>)`, ejemplos con `llama3.3-70b` y `claude-sonnet-5`; "Cross-region inference": `ANY_REGION` por defecto para organizaciones nuevas en regiones comerciales desde el 9 mar 2026; `SHOW PARAMETERS LIKE 'CORTEX_ENABLED_CROSS_REGION' IN ACCOUNT`.
- Databricks: docs ai_query (ejemplo `databricks-meta-llama-3-3-70b-instruct`; la página de modelos ya los lista como `system.ai.*`); respuesta de empleado en community.databricks.com: en Free Edition, ai_query funciona con modelos hospedados por Databricks.
- Verdad del lab warehouse paso 2: promedio TDC+TDD en las primeras 50 filas por (fecha, id) = 1606.24 (verificado en DuckDB); tabla completa = 1291.67 (P05 del set dorado).

## Pendiente antes de clase
- [ ] **Correr `snowflake.sql` y `databricks.sql` en una cuenta real**: no se pudieron probar aquí. Puntos a vigilar: nombre del modelo disponible en la cuenta (`llama3.3-70b` / `databricks-meta-llama-3-3-70b-instruct`), que `fecha` se cargue como DATE, y que `'\n'` dentro de las cadenas dé salto de línea.
- [ ] **Correr `formas.py` con qwen3 local de verdad, en los 3 modos** (solo se probó contra un servidor simulado; en `herramienta`, confirmar que qwen3:1.7b sí emite tool_calls por Ollama y que Haiku 5.5 acepta el turno `tool` por el endpoint compatible) y medir cuánto tarda en una laptop: si pasa de ~5 min por modo, sugerir `--sin-pensar` o `--k 1` desde el inicio.
- [ ] Poner `ANTHROPIC_PRECIO_ENTRADA` / `_SALIDA` de Haiku 5.5 en tu `.env` (de la página de precios) para que tu marcador en pantalla tenga costo.
- [ ] Llenar la lámina `repaso` si hay números más precisos de la sala (los rangos salen de lo que se leyó en voz alta).
