# Sesión 03 · plan

Clase de 3 horas, sábado 11:00. Contenido planeado: 2 h 40 (la sesión 02 se planeó en 3 h 23 y se pasó). Desde hoy, API: sin modelo local.

## Lo que viene de las sesiones 01 y 02 (de las transcripciones)
- No se alcanzó en la 02: lab del warehouse (Databricks), memo y corridas por API. El lab del warehouse queda de tarea; el memo, 3 min en `pendientes`.
- **El hilo del curso** (lámina `agente`): en la sesión 01 Carlos definió un agente como un modelo de lenguaje con herramientas en un ciclo, con tres palabras a seguir: contexto, herramientas y evaluaciones. En la 02, después del lab de herramientas: "un sistema con un modelo de lenguaje en el corazón, en un loop, con acceso a herramientas para cumplir un objetivo". El diagrama reaparece como insignia abajo a la derecha (`agentBadge`) en las láminas que tocan una de las tres palabras, con la sesión que la profundiza: `anatomia` y `siguiente` (contexto → 04), `diccionario` (contexto → 08, modelo semántico), `adivino` (evaluaciones → 09, taxonomía de errores), `regla` (herramientas → 06, MCP), `oculto` (evaluaciones → 09 a 12).
- La apertura cierra el Módulo 1 y abre el 2: `recuerda` → `modulo1` (una columna por sesión) → `conceptos` (diez nombres con su definición en una línea y dónde regresan, con los nombres de las láminas de la sesión 02) → `agente` → `mapa` (seis módulos, cada uno una parte del agente). Se quitó la fe de erratas para darle ese tiempo al mapa. Lo único que se conserva: la precisión del caché por prefijo, dicha en las notas de `anatomia`, y el 97.7% corregido de filas válidas, en `modulo1`. Quedan sin decir: la pérdida (más baja es mejor), el costo de 100k filas (≈ $30) y que 16 bits es half precision.

## Orden de la clase
Cuatro decisiones de pedagogía, todas con su lámina:
- **Recordar antes de repasar** (`recuerda`): tres preguntas al chat sin abrir las láminas del sábado; el repaso viene después.
- **Predecir antes de medir**: `salto-v1`, `salto-v2` y `resultado-v3` abren con una pregunta de predicción (`.predict`, se va al primer clic).
- **Su regla antes que la mía** (`tu-regla`, lab de 8 min): copian v2 a `mio.md`, cambian `output: sql_or_ask` y escriben cuándo preguntar. v3 se enseña después, para comparar. Se paga quitando el lab de v2: few-shot no movió la exactitud y queda como demo.
- **El 100% se pone a prueba en vivo** (`cuidado` + `oculto`): v3 contra seis preguntas que no están en el repo.

| # | Bloque | Tipo | Min |
|---|---|---|---|
| 1 | recuerda · Módulo 1 en una lámina · conceptos que nos llevamos · el agente · mapa del curso · memos · hoy | apertura | 22 |
| 2 | El prompt es código: archivo, versión, hash, marcador. Anatomía con la **pregunta al final** (prefijo igual = caché) · el caso crece | teoría | 14 |
| 3 | lab v0 | **lab** | 10 |
| 4 | Lo que v0 adivinó · diccionario · lab v1 · v0 → v1 con predicción | teoría + **lab** | 24 |
| | pausa | | 10 |
| 5 | Few-shot · v1 → v2 como demo con predicción | teoría | 10 |
| 6 | Ambigüedad: demo en su chat, dos números, escogió en silencio · **tu regla** · v3 · lab v3 · v2 → v3 con predicción | teoría + **lab** | 42 |
| 7 | Seis preguntas que v3 nunca vio, en vivo · de 100% a 83% | cierre del argumento | 9 |
| 8 | compare_prompts · entregable · siguiente (RAG) | cierre | 13 |

Total planeado 2 h 35 con pausa (suma de los `time` del deck): quedan ~30 min de holgura para preguntas y labs que se alargan.

## Números (5 dic, Haiku 5.5 por el endpoint compatible, 12 preguntas × 3 corridas, $0.10 / $0.50 por millón)
| Prompt | Exactitud | Claras | Preguntó si era ambigua | Preguntó de más | Escogió en silencio | Consenso | Costo por respuesta | Latencia | Tokens de entrada |
|---|---|---|---|---|---|---|---|---|---|
| v0 | 56% | 83% | 0% | 0% | ninguna ×6, Comercial ×3, Finanzas ×3 | 94% | $0.00019 | 1.4 s | 693 |
| v1 | 67% | 100% | 0% | 0% | Finanzas ×11, Comercial ×1 | 94% | $0.00031 | 1.6 s | 1,688 |
| v2 | 67% | 100% | 0% | 0% | Finanzas ×11, Comercial ×1 | 97% | $0.00034 | 1.3 s | 2,129 |
| v3 | 100% | 100% | 100% | 0% | — | 100% | $0.00035 | 1.3 s | 2,537 |

**Qué tanda es cada número.** v0–v2: primera tanda (5 dic, madrugada). v3 y el set oculto: con el schema final, `action: sql | ask`, el que está en el repo; la primera versión usaba llaves en español y dio lo mismo en el set dorado. Segunda tanda de v0–v2, mismo texto hacia el modelo: v0 58% (claras 88%), v1 y v2 67% con consenso 100% y Finanzas ×12. La S09 no se partió en la segunda tanda: la lámina `dos-numeros` muestra las dos.

Lo que cuenta cada salto:
- **v0 → v1 (diccionario):** las claras pasan de 83% a 100%. Sin diccionario, "monto total con IVA" lo multiplicó por 1.16 una de tres veces (112,750.84; es 97,199) y "clientes activos según Marketing" lo contó dos de tres veces como cualquier cliente con compras (117; es 90). En las ambiguas, v0 no usó ninguna definición la mitad de las veces: "clientes activos" = 117, todos los que compraron.
- **El momento de la clase · S09**, "revenue de los clientes del Norte del segmento Premium" (la pregunta que Carlos usa desde la sesión 01): con v1, primera tanda, dos respuestas: 7,324.00 (Comercial, con IVA) y 6,313.79 dos veces (Finanzas, sin IVA); segunda tanda, Finanzas tres veces. La varianza no viene del modelo: viene de la ambigüedad. Ningún reporte dice cuál usó. Si en vivo sale consistente, es el punto de la segunda tanda: tres corridas no prueban consistencia.
- **v1 → v2 (few-shot):** no movió la exactitud (ya era 100% en claras). Cambió la forma: todas las consultas con `ROUND` y `USING (cliente)`, consenso 94% → 97%. Lección honesta: los ejemplos se miden, no se asumen.
- **v2 → v3 (regla de ambigüedad):** pregunta en 12 de 12 ambiguas y en 0 de 24 claras; las tres claras que nombran la definición ("con IVA", "tarjeta de crédito", "según Marketing") no las pregunta. Costo: 2,537 tokens de entrada, 3.7× v0, y sigue en $0.00035 por respuesta.
- **Cuidado al presentar v3:** 100% con 12 preguntas que el autor del prompt conocía. Por eso las láminas `cuidado` y `oculto`.

## Set oculto (5 dic, Haiku 5.5, 6 preguntas × 3 corridas)
`caso/set_oculto_03.jsonl`, público desde el 5 dic para que los alumnos puedan repetir la prueba: "oculto" quiere decir que v3 no lo vio al escribirse. Se corre con `--golden caso/set_oculto_03.jsonl`. El set oculto del proyecto final es otro y ese sí no se publica.

| Prompt | Exactitud | Claras | Preguntó si era ambigua | Preguntó de más |
|---|---|---|---|---|
| v2 | 50% | 9 / 9 | 0 / 9 | 0 / 9 |
| v3 | 83% | 9 / 9 | 6 / 9 | 0 / 9 |

- H01 "¿Cuánto facturaron los clientes del Sur?" (revenue con otra palabra): v3 preguntó 3 de 3 con el schema final; en la primera tanda (schema con llaves en español) 2 de 3, la otra Comercial (103,963.00 contra 89,623.28 sin IVA). En la lámina: 5 de 6.
- H03 "clientes activos del segmento Estándar": v3 preguntó 3 de 3 (45 Finanzas, 46 Marketing).
- H04 "¿Qué mes de 2026 fue el mejor?" (por monto: junio; por transacciones: febrero; no está en el diccionario): v3 escogió monto 3 de 3, en las dos tandas.
- Claras: H02 "para el reporte de Riesgo…" (1,035.64), H05 revenue con IVA de una óptica (187,944.50), H06 clientes Premium sin compras (0).

## Verificado
- Llave de Anthropic del curso (5 dic): `/v1/models` lista haiku-5-5, sonnet-5-5, opus-5-5 y fable-5-2, entre otros; las tres primeras contestan. Endpoints de admin (`organizations/users`, `invites`, `api_keys`): 401, no es llave de admin.
- Haiku 5.5 acepta por el endpoint compatible: JSON Schema (`response_format`) y el turno `tool` (cierra el pendiente de la sesión 02).
- OpenRouter (desde el 5 dic, por las `LLM_*`): `herramientas/llm.py` pide `provider.require_parameters` cuando hay esquema, para que solo se usen proveedores que respetan json_schema (v3 depende de `action: "ask"`); si ninguno lo cumple (404), reintenta sin esa preferencia y avisa. Probado contra un servidor de prueba, no contra OpenRouter.
- Identificadores en inglés (regla del repo): encabezado del prompt `version` / `output` / `notes`, huecos `{{schema}}` / `{{rows}}` / `{{dictionary}}`, schema `action` (`sql` | `ask`) / `sql` / `clarification`.
- `tiktoken` baja su vocabulario la primera vez; sin red, `--show` cuenta caracteres en lugar de tokens.

## Pendiente antes de clase
- [x] Láminas (deck/, motor de la sesión 02, fondos nuevos en deck/fields.js). Copia sin notas publicada como artifact el 5 dic; falta la copia en h1sort-website (`public/ai4data/03/`).
- [ ] Correr el set oculto una vez antes de clase por OpenRouter (`--golden caso/set_oculto_03.jsonl`).
- [ ] Con la llave de OpenRouter: `score_prompt.py --prompt v3 --questions S09,S03 --runs 1`. S09 debe decir PREGUNTA, sin avisos. Si aparece "OpenRouter no encontró un proveedor…", la demo de v3 va con la llave directa de Anthropic (`--claude`).
- [ ] Tope de crédito en la llave de OpenRouter; rotarla al terminar la clase.
- [ ] Probar en claude.ai y en ChatGPT la demo sin llave: pegar esquema + diccionario y preguntar S09.
- [ ] Rotar la llave que se compartió por chat el 5 dic.

## Fuentes
- Precios: platform.claude.com/docs/en/about-claude/pricing (5 dic): Haiku 5.5 $0.10 entrada / $0.50 salida por millón hasta 100k tokens de prompt; lectura de caché $0.01.
- Caso: caso/diccionario.md, caso/clientes.csv, caso/set_dorado_03.jsonl (generados por caso/generar_clientes.py, semilla 20261205).
