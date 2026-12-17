-- CreateEnum
CREATE TYPE "Role" AS ENUM ('CLIENTE', 'OPERADOR', 'ADMINISTRADORA');

-- CreateEnum
CREATE TYPE "SellMode" AS ENUM ('KG', 'UNIT', 'BOTH');

-- CreateEnum
CREATE TYPE "QuantityMode" AS ENUM ('KG', 'UNIT');

-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('RECIBIDO', 'ADELANTO_CONFIRMADO', 'EN_PREPARACION', 'EN_CAMINO', 'ENTREGADO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "PaymentKind" AS ENUM ('ADELANTO', 'SALDO', 'DEVOLUCION');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('YAPE', 'PLIN', 'TRANSFERENCIA', 'EFECTIVO', 'OTRO');

-- CreateEnum
CREATE TYPE "CreditReason" AS ENUM ('REFERIDO', 'INCIDENCIA', 'CANCELACION', 'AJUSTE', 'USO_EN_PEDIDO');

-- CreateEnum
CREATE TYPE "IncidentType" AS ENUM ('PRODUCTO_FALTANTE', 'PRODUCTO_DANADO', 'DIFERENCIA_PESO', 'PROBLEMA_ENTREGA');

-- CreateEnum
CREATE TYPE "IncidentResolution" AS ENUM ('CREDITO', 'REEMBOLSO', 'REPOSICION');

-- CreateEnum
CREATE TYPE "IncidentStatus" AS ENUM ('ABIERTA', 'EN_REVISION', 'RESUELTA', 'RECHAZADA');

-- CreateEnum
CREATE TYPE "ComplaintKind" AS ENUM ('RECLAMO', 'QUEJA');

-- CreateEnum
CREATE TYPE "ComplaintStatus" AS ENUM ('RECIBIDO', 'EN_ATENCION', 'RESPONDIDO', 'CERRADO');

-- CreateEnum
CREATE TYPE "PriceImportStatus" AS ENUM ('VALIDADA', 'APLICADA', 'REVERTIDA', 'RECHAZADA');

-- CreateTable
CREATE TABLE "perfiles" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "nombre_completo" TEXT,
    "telefono" TEXT,
    "rol" "Role" NOT NULL DEFAULT 'CLIENTE',
    "codigo_referido" TEXT,
    "referido_por_id" UUID,
    "consentimiento_datos_en" TIMESTAMP(3),
    "eliminacion_solicitada_en" TIMESTAMP(3),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "perfiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "direcciones" (
    "id" UUID NOT NULL,
    "perfil_id" UUID NOT NULL,
    "etiqueta" TEXT,
    "distrito" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "referencia" TEXT,
    "predeterminada" BOOLEAN NOT NULL DEFAULT false,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "direcciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categorias" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "icono" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "categorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "productos" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "origen" TEXT,
    "categoria_id" UUID NOT NULL,
    "imagen_url" TEXT,
    "modo_venta" "SellMode" NOT NULL,
    "unidad_etiqueta" TEXT NOT NULL,
    "unidad_corta" TEXT NOT NULL,
    "precio_centimos" INTEGER NOT NULL,
    "precio_regular_centimos" INTEGER,
    "etiqueta_promocion" TEXT,
    "minimo_gramos" INTEGER NOT NULL DEFAULT 500,
    "incremento_gramos" INTEGER NOT NULL DEFAULT 500,
    "peso_unidad_gramos" INTEGER NOT NULL DEFAULT 0,
    "disponible" BOOLEAN NOT NULL DEFAULT true,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "recomendado" BOOLEAN NOT NULL DEFAULT false,
    "frecuente" BOOLEAN NOT NULL DEFAULT false,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "precio_actualizado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "productos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "precios_diarios" (
    "id" UUID NOT NULL,
    "producto_id" UUID NOT NULL,
    "importacion_id" UUID,
    "precio_centimos" INTEGER NOT NULL,
    "precio_anterior_centimos" INTEGER,
    "precio_regular_centimos" INTEGER,
    "fecha_vigencia" DATE NOT NULL,
    "creado_por_id" UUID,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "precios_diarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "importaciones_precios" (
    "id" UUID NOT NULL,
    "archivo" TEXT NOT NULL,
    "estado" "PriceImportStatus" NOT NULL,
    "filas" INTEGER NOT NULL,
    "errores" JSONB,
    "creado_por_id" UUID NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "aplicada_en" TIMESTAMP(3),
    "revertida_en" TIMESTAMP(3),

    CONSTRAINT "importaciones_precios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedidos" (
    "id" UUID NOT NULL,
    "codigo" TEXT NOT NULL,
    "perfil_id" UUID NOT NULL,
    "estado" "OrderStatus" NOT NULL DEFAULT 'RECIBIDO',
    "clave_idempotencia" TEXT NOT NULL,
    "fecha_entrega" DATE NOT NULL,
    "ventana_entrega" TEXT NOT NULL,
    "distrito" TEXT NOT NULL,
    "distrito_nombre" TEXT NOT NULL,
    "en_zona" BOOLEAN NOT NULL,
    "direccion" TEXT NOT NULL,
    "referencia" TEXT,
    "contacto_nombre" TEXT NOT NULL,
    "contacto_telefono" TEXT NOT NULL,
    "notas" TEXT,
    "subtotal_centimos" INTEGER NOT NULL,
    "ahorro_promociones_centimos" INTEGER NOT NULL DEFAULT 0,
    "delivery_centimos" INTEGER NOT NULL,
    "saldo_aplicado_centimos" INTEGER NOT NULL DEFAULT 0,
    "total_centimos" INTEGER NOT NULL,
    "adelanto_centimos" INTEGER NOT NULL,
    "saldo_centimos" INTEGER NOT NULL,
    "total_final_centimos" INTEGER,
    "terminos_aceptados_en" TIMESTAMP(3) NOT NULL,
    "pedido_fijo_id" UUID,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pedidos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lineas_de_pedido" (
    "id" UUID NOT NULL,
    "pedido_id" UUID NOT NULL,
    "producto_id" UUID NOT NULL,
    "producto_nombre" TEXT NOT NULL,
    "unidad_corta" TEXT NOT NULL,
    "modo_venta" "SellMode" NOT NULL,
    "modo_cantidad" "QuantityMode" NOT NULL,
    "cantidad" INTEGER NOT NULL,
    "gramos_estimados" INTEGER,
    "precio_unitario_centimos" INTEGER NOT NULL,
    "precio_regular_centimos" INTEGER,
    "subtotal_centimos" INTEGER NOT NULL,
    "gramos_reales" INTEGER,
    "subtotal_real_centimos" INTEGER,

    CONSTRAINT "lineas_de_pedido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "eventos_pedido" (
    "id" UUID NOT NULL,
    "pedido_id" UUID NOT NULL,
    "estado_anterior" "OrderStatus",
    "estado_nuevo" "OrderStatus" NOT NULL,
    "nota" TEXT,
    "actor_id" UUID,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "eventos_pedido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pagos" (
    "id" UUID NOT NULL,
    "pedido_id" UUID NOT NULL,
    "tipo" "PaymentKind" NOT NULL,
    "metodo" "PaymentMethod" NOT NULL,
    "monto_centimos" INTEGER NOT NULL,
    "referencia" TEXT,
    "pagado_en" TIMESTAMP(3) NOT NULL,
    "registrado_por_id" UUID NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pagos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pedidos_fijos" (
    "id" UUID NOT NULL,
    "perfil_id" UUID NOT NULL,
    "pausado" BOOLEAN NOT NULL DEFAULT false,
    "distrito" TEXT NOT NULL,
    "direccion" TEXT NOT NULL,
    "referencia" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pedidos_fijos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "items_pedido_fijo" (
    "id" UUID NOT NULL,
    "pedido_fijo_id" UUID NOT NULL,
    "producto_id" UUID NOT NULL,
    "modo_cantidad" "QuantityMode" NOT NULL,
    "cantidad" INTEGER NOT NULL,

    CONSTRAINT "items_pedido_fijo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invitaciones" (
    "id" UUID NOT NULL,
    "codigo" TEXT NOT NULL,
    "propietario_id" UUID,
    "beneficio_centimos" INTEGER NOT NULL DEFAULT 1500,
    "usos_maximos" INTEGER,
    "usos" INTEGER NOT NULL DEFAULT 0,
    "vence_en" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "invitaciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saldos" (
    "id" UUID NOT NULL,
    "perfil_id" UUID NOT NULL,
    "monto_centimos" INTEGER NOT NULL,
    "motivo" "CreditReason" NOT NULL,
    "pedido_id" UUID,
    "incidencia_id" UUID,
    "nota" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saldos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "incidencias" (
    "id" UUID NOT NULL,
    "numero" SERIAL NOT NULL,
    "pedido_id" UUID NOT NULL,
    "perfil_id" UUID NOT NULL,
    "tipo" "IncidentType" NOT NULL,
    "solucion_preferida" "IncidentResolution" NOT NULL,
    "estado" "IncidentStatus" NOT NULL DEFAULT 'ABIERTA',
    "descripcion" TEXT,
    "lineas_afectadas" TEXT[],
    "foto_url" TEXT,
    "nota_resolucion" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "incidencias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reclamos" (
    "id" UUID NOT NULL,
    "numero_hoja" TEXT NOT NULL,
    "tipo" "ComplaintKind" NOT NULL,
    "estado" "ComplaintStatus" NOT NULL DEFAULT 'RECIBIDO',
    "consumidor_nombre" TEXT NOT NULL,
    "tipo_documento" TEXT NOT NULL,
    "numero_documento" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "telefono" TEXT,
    "domicilio" TEXT,
    "apoderado" TEXT,
    "tipo_bien" TEXT NOT NULL,
    "monto_centimos" INTEGER,
    "descripcion_bien" TEXT NOT NULL,
    "detalle" TEXT NOT NULL,
    "pedido_consumidor" TEXT NOT NULL,
    "codigo_pedido" TEXT,
    "vence_en" TIMESTAMP(3) NOT NULL,
    "respuesta" TEXT,
    "respondido_en" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reclamos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auditoria" (
    "id" UUID NOT NULL,
    "actor_id" UUID,
    "accion" TEXT NOT NULL,
    "entidad" TEXT NOT NULL,
    "entidad_id" TEXT,
    "antes" JSONB,
    "despues" JSONB,
    "request_id" TEXT,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuracion" (
    "clave" TEXT NOT NULL,
    "valor" JSONB NOT NULL,
    "actualizado_en" TIMESTAMP(3) NOT NULL,
    "actualizado_por_id" UUID,

    CONSTRAINT "configuracion_pkey" PRIMARY KEY ("clave")
);

-- CreateTable
CREATE TABLE "documentos_legales" (
    "slug" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "contenido" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "documentos_legales_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "comunicados" (
    "id" UUID NOT NULL,
    "antetitulo" TEXT,
    "titulo" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "icono" TEXT,
    "tono" TEXT NOT NULL DEFAULT 'primary',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comunicados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contadores_pedido" (
    "fecha" TEXT NOT NULL,
    "valor" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "contadores_pedido_pkey" PRIMARY KEY ("fecha")
);

-- CreateIndex
CREATE UNIQUE INDEX "perfiles_email_key" ON "perfiles"("email");

-- CreateIndex
CREATE UNIQUE INDEX "perfiles_codigo_referido_key" ON "perfiles"("codigo_referido");

-- CreateIndex
CREATE INDEX "perfiles_rol_idx" ON "perfiles"("rol");

-- CreateIndex
CREATE INDEX "direcciones_perfil_id_idx" ON "direcciones"("perfil_id");

-- CreateIndex
CREATE UNIQUE INDEX "categorias_slug_key" ON "categorias"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "productos_slug_key" ON "productos"("slug");

-- CreateIndex
CREATE INDEX "productos_categoria_id_idx" ON "productos"("categoria_id");

-- CreateIndex
CREATE INDEX "productos_activo_disponible_idx" ON "productos"("activo", "disponible");

-- CreateIndex
CREATE INDEX "precios_diarios_producto_id_fecha_vigencia_idx" ON "precios_diarios"("producto_id", "fecha_vigencia");

-- CreateIndex
CREATE INDEX "precios_diarios_importacion_id_idx" ON "precios_diarios"("importacion_id");

-- CreateIndex
CREATE INDEX "importaciones_precios_creado_en_idx" ON "importaciones_precios"("creado_en");

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_codigo_key" ON "pedidos"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "pedidos_clave_idempotencia_key" ON "pedidos"("clave_idempotencia");

-- CreateIndex
CREATE INDEX "pedidos_perfil_id_creado_en_idx" ON "pedidos"("perfil_id", "creado_en");

-- CreateIndex
CREATE INDEX "pedidos_estado_idx" ON "pedidos"("estado");

-- CreateIndex
CREATE INDEX "pedidos_fecha_entrega_estado_idx" ON "pedidos"("fecha_entrega", "estado");

-- CreateIndex
CREATE INDEX "pedidos_distrito_idx" ON "pedidos"("distrito");

-- CreateIndex
CREATE INDEX "lineas_de_pedido_pedido_id_idx" ON "lineas_de_pedido"("pedido_id");

-- CreateIndex
CREATE INDEX "lineas_de_pedido_producto_id_idx" ON "lineas_de_pedido"("producto_id");

-- CreateIndex
CREATE INDEX "eventos_pedido_pedido_id_creado_en_idx" ON "eventos_pedido"("pedido_id", "creado_en");

-- CreateIndex
CREATE INDEX "pagos_pedido_id_idx" ON "pagos"("pedido_id");

-- CreateIndex
CREATE INDEX "pedidos_fijos_perfil_id_idx" ON "pedidos_fijos"("perfil_id");

-- CreateIndex
CREATE UNIQUE INDEX "items_pedido_fijo_pedido_fijo_id_producto_id_key" ON "items_pedido_fijo"("pedido_fijo_id", "producto_id");

-- CreateIndex
CREATE UNIQUE INDEX "invitaciones_codigo_key" ON "invitaciones"("codigo");

-- CreateIndex
CREATE INDEX "saldos_perfil_id_idx" ON "saldos"("perfil_id");

-- CreateIndex
CREATE UNIQUE INDEX "incidencias_numero_key" ON "incidencias"("numero");

-- CreateIndex
CREATE INDEX "incidencias_estado_idx" ON "incidencias"("estado");

-- CreateIndex
CREATE INDEX "incidencias_pedido_id_idx" ON "incidencias"("pedido_id");

-- CreateIndex
CREATE UNIQUE INDEX "reclamos_numero_hoja_key" ON "reclamos"("numero_hoja");

-- CreateIndex
CREATE INDEX "reclamos_estado_vence_en_idx" ON "reclamos"("estado", "vence_en");

-- CreateIndex
CREATE INDEX "auditoria_entidad_entidad_id_idx" ON "auditoria"("entidad", "entidad_id");

-- CreateIndex
CREATE INDEX "auditoria_creado_en_idx" ON "auditoria"("creado_en");

-- AddForeignKey
ALTER TABLE "perfiles" ADD CONSTRAINT "perfiles_referido_por_id_fkey" FOREIGN KEY ("referido_por_id") REFERENCES "perfiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "direcciones" ADD CONSTRAINT "direcciones_perfil_id_fkey" FOREIGN KEY ("perfil_id") REFERENCES "perfiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "productos" ADD CONSTRAINT "productos_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "precios_diarios" ADD CONSTRAINT "precios_diarios_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "precios_diarios" ADD CONSTRAINT "precios_diarios_importacion_id_fkey" FOREIGN KEY ("importacion_id") REFERENCES "importaciones_precios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_perfil_id_fkey" FOREIGN KEY ("perfil_id") REFERENCES "perfiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos" ADD CONSTRAINT "pedidos_pedido_fijo_id_fkey" FOREIGN KEY ("pedido_fijo_id") REFERENCES "pedidos_fijos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lineas_de_pedido" ADD CONSTRAINT "lineas_de_pedido_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lineas_de_pedido" ADD CONSTRAINT "lineas_de_pedido_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "eventos_pedido" ADD CONSTRAINT "eventos_pedido_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pagos" ADD CONSTRAINT "pagos_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pedidos_fijos" ADD CONSTRAINT "pedidos_fijos_perfil_id_fkey" FOREIGN KEY ("perfil_id") REFERENCES "perfiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "items_pedido_fijo" ADD CONSTRAINT "items_pedido_fijo_pedido_fijo_id_fkey" FOREIGN KEY ("pedido_fijo_id") REFERENCES "pedidos_fijos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "items_pedido_fijo" ADD CONSTRAINT "items_pedido_fijo_producto_id_fkey" FOREIGN KEY ("producto_id") REFERENCES "productos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invitaciones" ADD CONSTRAINT "invitaciones_propietario_id_fkey" FOREIGN KEY ("propietario_id") REFERENCES "perfiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saldos" ADD CONSTRAINT "saldos_perfil_id_fkey" FOREIGN KEY ("perfil_id") REFERENCES "perfiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saldos" ADD CONSTRAINT "saldos_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saldos" ADD CONSTRAINT "saldos_incidencia_id_fkey" FOREIGN KEY ("incidencia_id") REFERENCES "incidencias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "incidencias" ADD CONSTRAINT "incidencias_pedido_id_fkey" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "incidencias" ADD CONSTRAINT "incidencias_perfil_id_fkey" FOREIGN KEY ("perfil_id") REFERENCES "perfiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
