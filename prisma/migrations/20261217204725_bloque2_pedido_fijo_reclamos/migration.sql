-- AlterTable
ALTER TABLE "pedidos_fijos" ADD COLUMN     "confirmado_para" DATE,
ADD COLUMN     "saltar_fecha" DATE;

-- AlterTable
ALTER TABLE "reclamos" ADD COLUMN     "fecha_hecho" DATE,
ADD COLUMN     "menor_de_edad" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "perfil_id" UUID;
