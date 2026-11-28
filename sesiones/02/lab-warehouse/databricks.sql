-- Lab warehouse · Databricks Free Edition (SQL editor)
-- El modelo corre DENTRO de la plataforma: los datos no salen de tu cuenta.
--
-- 0. Sube caso/transacciones.csv como una tabla nueva llamada transacciones
--    (Catalog -> agregar datos -> subir archivo). Revisa que fecha quede como DATE.
--    Si el modelo no aparece en tu cuenta, cambia el nombre por otro de Serving
--    (los modelos hospedados por Databricks funcionan en Free Edition).

-- 1. La verdad, con SQL puro --------------------------------------------------
SELECT COUNT(*) AS p01_transacciones FROM transacciones;                                 -- 500
SELECT ROUND(AVG(total), 2) AS p05_ticket_tarjeta FROM transacciones
 WHERE metodo IN ('TDC', 'TDD');                                                         -- 1291.67

-- 2. El modelo calcula: 50 filas en el prompt, verdad y modelo en la misma consulta -
WITH muestra AS (
  SELECT * FROM transacciones ORDER BY fecha, id LIMIT 50
), tabla AS (
  SELECT concat_ws('\n', collect_list(concat_ws(',', id, CAST(fecha AS STRING), cliente, comercio, metodo,
                   CAST(cantidad AS STRING), CAST(precio_unitario AS STRING), CAST(total AS STRING)))) AS csv
  FROM muestra
)
SELECT
  (SELECT ROUND(AVG(total), 2) FROM muestra WHERE metodo IN ('TDC', 'TDD')) AS verdad,  -- 1606.24
  ai_query('databricks-meta-llama-3-3-70b-instruct',
    concat('Tabla de transacciones (CSV):\nid,fecha,cliente,comercio,metodo,cantidad,precio_unitario,total\n',
           csv,
           '\n\n¿Cuál es el ticket promedio (total por transacción) de los pagos con tarjeta, crédito o débito, en MXN? Contesta solo con el número.')
  ) AS modelo
FROM tabla;

-- 3. La misma pregunta 5 veces: ¿cuántas respuestas distintas? ------------------
WITH muestra AS (
  SELECT * FROM transacciones ORDER BY fecha, id LIMIT 50
), tabla AS (
  SELECT concat_ws('\n', collect_list(concat_ws(',', id, CAST(fecha AS STRING), cliente, comercio, metodo,
                   CAST(cantidad AS STRING), CAST(precio_unitario AS STRING), CAST(total AS STRING)))) AS csv
  FROM muestra
)
SELECT g.corrida,
  ai_query('databricks-meta-llama-3-3-70b-instruct',
    concat('Tabla de transacciones (CSV):\nid,fecha,cliente,comercio,metodo,cantidad,precio_unitario,total\n',
           csv,
           '\n\n¿Cuál es el ticket promedio (total por transacción) de los pagos con tarjeta, crédito o débito, en MXN? Contesta solo con el número.')
  ) AS modelo
FROM tabla, (SELECT explode(sequence(1, 5)) AS corrida) g;

-- 4. El modelo escribe SQL; tú lo corres ----------------------------------------
SELECT ai_query('databricks-meta-llama-3-3-70b-instruct',
  concat('Escribe una sola consulta SQL de Databricks, sin explicación. Tabla transacciones con columnas: ',
         'id STRING, fecha DATE, cliente STRING, comercio STRING, metodo STRING (EFECTIVO, SPEI, TDC, TDD), ',
         'cantidad BIGINT, precio_unitario DOUBLE, total DOUBLE. ',
         'Pregunta: ¿Cuál es el ticket promedio (total por transacción) de los pagos con tarjeta, crédito o débito, en MXN?')
) AS sql_del_modelo;
-- Copia el SQL que devolvió, córrelo aquí abajo y compáralo con la verdad del paso 1 (1291.67).
