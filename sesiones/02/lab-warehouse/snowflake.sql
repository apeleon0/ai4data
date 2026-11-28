-- Lab warehouse · Snowflake (cuenta de prueba)
-- El modelo corre DENTRO del warehouse: los datos no salen de tu cuenta.
--
-- 0. Carga caso/transacciones.csv como una tabla nueva llamada TRANSACCIONES
--    (en Snowsight: cargar datos desde archivo -> tabla nueva). Revisa que FECHA quede como DATE.
--    Si un modelo no está disponible en tu cuenta, cambia 'llama3.3-70b' por otro de la lista
--    de modelos de Cortex (por ejemplo 'claude-haiku-4-5').

-- 1. La verdad, con SQL puro --------------------------------------------------
SELECT COUNT(*) AS p01_transacciones FROM transacciones;                                 -- 500
SELECT ROUND(AVG(total), 2) AS p05_ticket_tarjeta FROM transacciones
 WHERE metodo IN ('TDC', 'TDD');                                                         -- 1291.67

-- 2. El modelo calcula: 50 filas en el prompt, verdad y modelo en la misma consulta -
WITH muestra AS (
  SELECT * FROM transacciones ORDER BY fecha, id LIMIT 50
), tabla AS (
  SELECT LISTAGG(id || ',' || TO_VARCHAR(fecha) || ',' || cliente || ',' || comercio || ',' || metodo
                 || ',' || cantidad || ',' || precio_unitario || ',' || total, '\n')
         WITHIN GROUP (ORDER BY fecha, id) AS csv
  FROM muestra
)
SELECT
  (SELECT ROUND(AVG(total), 2) FROM muestra WHERE metodo IN ('TDC', 'TDD')) AS verdad,  -- 1606.24
  AI_COMPLETE('llama3.3-70b',
    'Tabla de transacciones (CSV):\nid,fecha,cliente,comercio,metodo,cantidad,precio_unitario,total\n'
    || csv ||
    '\n\n¿Cuál es el ticket promedio (total por transacción) de los pagos con tarjeta, crédito o débito, en MXN? Contesta solo con el número.'
  ) AS modelo
FROM tabla;

-- 3. La misma pregunta 5 veces: ¿cuántas respuestas distintas? ------------------
WITH muestra AS (
  SELECT * FROM transacciones ORDER BY fecha, id LIMIT 50
), tabla AS (
  SELECT LISTAGG(id || ',' || TO_VARCHAR(fecha) || ',' || cliente || ',' || comercio || ',' || metodo
                 || ',' || cantidad || ',' || precio_unitario || ',' || total, '\n')
         WITHIN GROUP (ORDER BY fecha, id) AS csv
  FROM muestra
)
SELECT g.corrida,
  AI_COMPLETE('llama3.3-70b',
    'Tabla de transacciones (CSV):\nid,fecha,cliente,comercio,metodo,cantidad,precio_unitario,total\n'
    || csv ||
    '\n\n¿Cuál es el ticket promedio (total por transacción) de los pagos con tarjeta, crédito o débito, en MXN? Contesta solo con el número.'
  ) AS modelo
FROM tabla, (SELECT SEQ4() + 1 AS corrida FROM TABLE(GENERATOR(ROWCOUNT => 5))) g;

-- 4. El modelo escribe SQL; tú lo corres ----------------------------------------
SELECT AI_COMPLETE('llama3.3-70b',
  'Escribe una sola consulta SQL de Snowflake, sin explicación. Tabla TRANSACCIONES con columnas: '
  || 'id VARCHAR, fecha DATE, cliente VARCHAR, comercio VARCHAR, metodo VARCHAR (EFECTIVO, SPEI, TDC, TDD), '
  || 'cantidad NUMBER, precio_unitario FLOAT, total FLOAT. '
  || 'Pregunta: ¿Cuál es el ticket promedio (total por transacción) de los pagos con tarjeta, crédito o débito, en MXN?'
) AS sql_del_modelo;
-- Copia el SQL que devolvió, córrelo aquí abajo y compáralo con la verdad del paso 1 (1291.67).
