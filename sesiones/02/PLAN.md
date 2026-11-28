# Sesión 02 · plan

Una hora opcional de instalación (solo instalar; si se termina en 15 min, descanso) + la clase de 3 horas.
La clase no depende de la hora de instalación: quien no tenga modelo local corre los labs con su llave o mira la corrida del profesor.

## Lo que pasó en la sesión 01 (de la transcripción)
- Se cubrió: metáfora del termómetro, nanoGPT (sumas y transacciones), tokens, 37 tokens/fila, DDIA, costo, lab de tokens con CSV propio, demo de llave de Anthropic, `veinte` con Haiku 5.5 (18/20 iguales; una de 1,539.31).
- No se alcanzó: contrato JSON, set dorado y marcador v0. Se cubren aquí con `formas.py`.
- Correcciones en la lámina `correcciones`: "pérdida más cercana a 1 es mejor" (es: más baja es mejor; piso ≈ 1) y el cálculo de costo (100k × 37 = 3.7M tokens × $8/M ≈ $30; corrigió Leo).

## Orden de la clase
| # | Lámina | Min |
|---|---|---|
| 1–5 | instalar · ollama · hola · cuentas · problemas | hora opcional |
| 6 | portada | 1 |
| 7 | repaso (números de la sala) | 4 |
| 8 | correcciones | 4 |
| 9–10 | pregunta · hoy | 3 |
| 11–14 | familias · regla · precios · benchmark | 22 |
| 15–18 | tres-formas · contexto-local · donde · residencia | 14 |
| 19–20 | lab-formas · que-ver | 35 + 7 |
| 21 | pausa | 10 |
| 22 | lab-warehouse | 25 |
| 23–26 | memo · siguiente · gracias · fuentes | 8 |
Total ≈ 2 h 15 + preguntas; holgura para problemas de instalación en los labs.

## Fuentes
- Ollama: docs.ollama.com/faq (contexto por defecto 4,096; `OLLAMA_CONTEXT_LENGTH`), docs.ollama.com/api/openai-compatibility (la API compatible no fija el contexto por llamada).
- qwen3: ollama.com/library/qwen3 (1.7b = 1.4 GB; 0.6b = 523 MB).
- Snowflake: docs.snowflake.com AI_COMPLETE (single string): `AI_COMPLETE(<model>, <prompt>)`, ejemplos con `llama3.3-70b` y `claude-sonnet-5`; "Cross-region inference": `ANY_REGION` por defecto para organizaciones nuevas en regiones comerciales desde el 9 mar 2026; `SHOW PARAMETERS LIKE 'CORTEX_ENABLED_CROSS_REGION' IN ACCOUNT`.
- Databricks: docs ai_query (ejemplo `databricks-meta-llama-3-3-70b-instruct`; la página de modelos ya los lista como `system.ai.*`); respuesta de empleado en community.databricks.com: en Free Edition, ai_query funciona con modelos hospedados por Databricks.
- Verdad del lab warehouse paso 2: promedio TDC+TDD en las primeras 50 filas por (fecha, id) = 1606.24 (verificado en DuckDB); tabla completa = 1291.67 (P05 del set dorado).

## Pendiente antes de clase
- [ ] **Correr `snowflake.sql` y `databricks.sql` en una cuenta real**: no se pudieron probar aquí. Puntos a vigilar: nombre del modelo disponible en la cuenta (`llama3.3-70b` / `databricks-meta-llama-3-3-70b-instruct`), que `fecha` se cargue como DATE, y que `'\n'` dentro de las cadenas dé salto de línea.
- [ ] **Correr `formas.py` con qwen3 local de verdad** (solo se probó contra un servidor simulado) y medir cuánto tarda en una laptop: si pasa de ~5 min por modo, sugerir `--sin-pensar` o `--k 1` desde el inicio.
- [ ] Poner `ANTHROPIC_PRECIO_ENTRADA` / `_SALIDA` de Haiku 5.5 en tu `.env` (de la página de precios) para que tu marcador en pantalla tenga costo.
- [ ] Llenar la lámina `repaso` si hay números más precisos de la sala (los rangos salen de lo que se leyó en voz alta).
