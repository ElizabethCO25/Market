-- Row Level Security (defensa en profundidad).
--
-- La aplicación accede a la base con Prisma desde el servidor (rol de servicio), por lo que
-- RLS no afecta sus consultas. RLS protege la API pública de Supabase (PostgREST) frente a
-- la clave anónima expuesta en el navegador: sin políticas, `anon` y `authenticated` no ven nada.
--
-- Las políticas que usan auth.uid() solo se crean si existe el esquema `auth` (Supabase).
-- En un PostgreSQL plano (CI) solo se habilita RLS.

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'perfiles','direcciones','categorias','productos','precios_diarios','importaciones_precios',
    'pedidos','lineas_de_pedido','eventos_pedido','pagos','pedidos_fijos','items_pedido_fijo',
    'invitaciones','saldos','incidencias','reclamos','auditoria','configuracion',
    'documentos_legales','comunicados','contadores_pedido'
  ] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon')
     AND EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'auth') THEN

    -- Contenido público del catálogo.
    EXECUTE 'CREATE POLICY catalogo_lectura ON categorias FOR SELECT TO anon, authenticated USING (true)';
    EXECUTE 'CREATE POLICY productos_lectura ON productos FOR SELECT TO anon, authenticated USING (activo)';
    EXECUTE 'CREATE POLICY legales_lectura ON documentos_legales FOR SELECT TO anon, authenticated USING (true)';
    EXECUTE 'CREATE POLICY comunicados_lectura ON comunicados FOR SELECT TO anon, authenticated USING (activo)';

    -- Datos propios del cliente (solo lectura; las escrituras pasan por el servidor).
    EXECUTE 'CREATE POLICY perfil_propio ON perfiles FOR SELECT TO authenticated USING (id = auth.uid())';
    EXECUTE 'CREATE POLICY direcciones_propias ON direcciones FOR SELECT TO authenticated USING (perfil_id = auth.uid())';
    EXECUTE 'CREATE POLICY pedidos_propios ON pedidos FOR SELECT TO authenticated USING (perfil_id = auth.uid())';
    EXECUTE 'CREATE POLICY lineas_propias ON lineas_de_pedido FOR SELECT TO authenticated
             USING (EXISTS (SELECT 1 FROM pedidos p WHERE p.id = pedido_id AND p.perfil_id = auth.uid()))';
    EXECUTE 'CREATE POLICY eventos_propios ON eventos_pedido FOR SELECT TO authenticated
             USING (EXISTS (SELECT 1 FROM pedidos p WHERE p.id = pedido_id AND p.perfil_id = auth.uid()))';
    EXECUTE 'CREATE POLICY pedido_fijo_propio ON pedidos_fijos FOR SELECT TO authenticated USING (perfil_id = auth.uid())';
    EXECUTE 'CREATE POLICY items_fijo_propios ON items_pedido_fijo FOR SELECT TO authenticated
             USING (EXISTS (SELECT 1 FROM pedidos_fijos f WHERE f.id = pedido_fijo_id AND f.perfil_id = auth.uid()))';
    EXECUTE 'CREATE POLICY saldos_propios ON saldos FOR SELECT TO authenticated USING (perfil_id = auth.uid())';
    EXECUTE 'CREATE POLICY incidencias_propias ON incidencias FOR SELECT TO authenticated USING (perfil_id = auth.uid())';
  END IF;
END $$;
