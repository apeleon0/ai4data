# Diccionario de datos · comercio ficticio

Corte de los datos: 30 de junio de 2026. Las transacciones van del 1 de enero al 30 de junio de 2026.

## Tablas

### transacciones (500 filas, una por compra)
| Columna | Tipo | Qué es |
|---|---|---|
| id | texto | Identificador de la transacción, `TX-00001`. |
| fecha | fecha | Día de la compra. |
| cliente | texto | Quién compró, `CLI-0001`. Llave para unir con `clientes`. |
| comercio | texto | Dónde se compró (12 comercios). |
| metodo | texto | Cómo se pagó: `TDC` tarjeta de crédito, `TDD` tarjeta de débito, `EFECTIVO`, `SPEI` transferencia bancaria. |
| cantidad | entero | Unidades compradas. |
| precio_unitario | decimal | Precio por unidad en MXN, con IVA. |
| total | decimal | `cantidad × precio_unitario`, en MXN, con IVA (16%). |

### clientes (120 filas, una por cliente)
| Columna | Tipo | Qué es |
|---|---|---|
| cliente | texto | `CLI-0001`. Algunos clientes no tienen compras. |
| region | texto | `Norte`, `Centro`, `Sur` u `Occidente`. |
| segmento | texto | `Premium`, `Estándar` o `Básico`. |
| fecha_alta | fecha | Día en que el cliente se registró. |

## Métricas

Cada área definió sus métricas por su cuenta. Donde dos áreas usan la misma palabra con significados distintos, las dos definiciones están abajo.

### Revenue
- **Finanzas:** suma de `total` sin IVA: `SUM(total) / 1.16`.
- **Comercial:** suma de `total` tal cual, con IVA: `SUM(total)`.

### Cliente activo
- **Finanzas:** cliente con al menos una compra en el último trimestre (del 1 de abril al 30 de junio de 2026).
- **Marketing:** cliente con 3 o más compras en el semestre (enero a junio de 2026).

### Pago con tarjeta
- **Finanzas:** `metodo IN ('TDC', 'TDD')`, crédito y débito.
- **Riesgo:** solo `metodo = 'TDC'`, crédito.

### Ticket promedio
Promedio de `total` por transacción: `AVG(total)`, con IVA. Una sola definición.

### Monto total vendido
Suma de `total` con IVA. Una sola definición. Si la pregunta dice "sin IVA", divide entre 1.16.
