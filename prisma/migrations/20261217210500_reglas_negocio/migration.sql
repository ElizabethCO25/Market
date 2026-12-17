-- Reglas de negocio garantizadas por la base de datos (además de la validación del servidor).
-- Si una regla cambia, se cambia aquí con una nueva migración y en src/domain.

-- Pedidos: formato de código P+YYMMDD-XXX y montos en céntimos coherentes.
ALTER TABLE pedidos
  ADD CONSTRAINT pedidos_codigo_formato CHECK (codigo ~ '^P[0-9]{6}-[0-9]{3,}$'),
  ADD CONSTRAINT pedidos_montos_no_negativos CHECK (
    subtotal_centimos >= 0 AND delivery_centimos >= 0 AND saldo_aplicado_centimos >= 0
    AND ahorro_promociones_centimos >= 0 AND total_centimos >= 0 AND adelanto_centimos >= 0
    AND saldo_centimos >= 0 AND (total_final_centimos IS NULL OR total_final_centimos >= 0)
  ),
  ADD CONSTRAINT pedidos_total_cuadra CHECK (total_centimos = subtotal_centimos + delivery_centimos - saldo_aplicado_centimos),
  ADD CONSTRAINT pedidos_saldo_cuadra CHECK (saldo_centimos = total_centimos - adelanto_centimos);

-- Líneas: cantidades positivas y precios no negativos (foto del precio al registrar).
ALTER TABLE lineas_de_pedido
  ADD CONSTRAINT lineas_cantidad_positiva CHECK (cantidad > 0),
  ADD CONSTRAINT lineas_montos_no_negativos CHECK (
    precio_unitario_centimos >= 0 AND subtotal_centimos >= 0
    AND (gramos_estimados IS NULL OR gramos_estimados > 0)
    AND (gramos_reales IS NULL OR gramos_reales >= 0)
  );

-- Productos: precio positivo; el precio regular (tachado) solo si es mayor al vigente.
ALTER TABLE productos
  ADD CONSTRAINT productos_precio_positivo CHECK (precio_centimos > 0),
  ADD CONSTRAINT productos_precio_regular CHECK (precio_regular_centimos IS NULL OR precio_regular_centimos > precio_centimos),
  ADD CONSTRAINT productos_cantidades CHECK (minimo_gramos >= 0 AND incremento_gramos >= 0 AND peso_unidad_gramos >= 0);

ALTER TABLE precios_diarios ADD CONSTRAINT precios_diarios_positivo CHECK (precio_centimos > 0);

-- Pagos y saldo a favor.
ALTER TABLE pagos ADD CONSTRAINT pagos_monto_positivo CHECK (monto_centimos > 0);
ALTER TABLE saldos ADD CONSTRAINT saldos_monto_distinto_de_cero CHECK (monto_centimos <> 0);
ALTER TABLE invitaciones
  ADD CONSTRAINT invitaciones_valores CHECK (beneficio_centimos >= 0 AND usos >= 0 AND (usos_maximos IS NULL OR usos_maximos > 0));

-- Pedido fijo: uno por cliente, con cantidades positivas.
CREATE UNIQUE INDEX pedidos_fijos_un_por_perfil ON pedidos_fijos (perfil_id);
ALTER TABLE items_pedido_fijo ADD CONSTRAINT items_fijo_cantidad_positiva CHECK (cantidad > 0);

-- Una sola dirección predeterminada por cliente.
CREATE UNIQUE INDEX direcciones_una_predeterminada ON direcciones (perfil_id) WHERE predeterminada;

-- Contador de correlativos: valores positivos.
ALTER TABLE contadores_pedido ADD CONSTRAINT contadores_valor_positivo CHECK (valor > 0);

-- La tabla de historial de migraciones tampoco debe quedar expuesta por la API pública.
ALTER TABLE _prisma_migrations ENABLE ROW LEVEL SECURITY;
