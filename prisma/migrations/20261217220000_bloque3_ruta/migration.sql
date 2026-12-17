-- Bloque 3: ruta del domingo y checklist de armado.
ALTER TABLE "pedidos" ADD COLUMN "orden_ruta" INTEGER;
ALTER TABLE "pedidos" ADD COLUMN "armado_en" TIMESTAMP(3);
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_orden_ruta_positivo" CHECK ("orden_ruta" IS NULL OR "orden_ruta" > 0);
CREATE INDEX "pedidos_fecha_entrega_orden_ruta_idx" ON "pedidos" ("fecha_entrega", "orden_ruta");
