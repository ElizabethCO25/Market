-- Baja de correos de beneficios y novedades (enlace "dejar de recibir" de los correos).
ALTER TABLE "perfiles" ADD COLUMN "correos_baja_en" TIMESTAMP(3);
