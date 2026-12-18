# Correos de la plataforma

Market envía correos desde dos lugares. Ambos usan las mismas plantillas (`src/emails`), así que el diseño y las cifras se mantienen en un solo lugar.

| Correo | Quién lo envía | Cuándo | Plantilla |
|---|---|---|---|
| Confirma tu correo | Supabase Auth | Registro con email y contraseña | `supabase/templates/confirmation.html` |
| Código para restablecer la contraseña | Supabase Auth | Recuperación de contraseña | `supabase/templates/recovery.html` |
| Tu cuenta ya está activa (bienvenida) | App (Resend) | Al crear el perfil | `bienvenida` |
| Pedido registrado y adelanto | App (Resend) | Al registrar un pedido | `pedidoRegistrado` |
| Beneficio por invitación | App (Resend) | Primer pedido de la persona invitada | `beneficioReferido` |
| Incidencia resuelta | App (Resend) | Administración resuelve una incidencia | `incidenciaResuelta` |

## Cómo editar

1. Cambia el código en `src/emails/layout.ts` (estructura y colores) o `src/emails/templates.ts` (textos y datos).
2. Ejecuta `npm run emails:build` para regenerar `supabase/templates/*.html`.
3. Ejecuta `npm test`. La prueba `src/emails/__tests__/templates.test.ts` falla si los archivos de Supabase quedaron desactualizados.
4. Nunca edites `supabase/templates/*.html` a mano: se sobrescriben.

Las cifras (mínimo, envío gratis, porcentaje de adelanto, cierre, ventana de entrega) salen de `src/domain/settings.ts` y de la configuración guardada. Los datos de marca salen de `src/config/brand.ts` y de las variables `NEXT_PUBLIC_BRAND_*`, `NEXT_PUBLIC_CONTACT_EMAIL` y `NEXT_PUBLIC_LEGAL_*`.

## Configuración en Supabase (una vez por proyecto)

En el panel de Supabase: **Authentication → Email Templates**.

- **Confirm signup:** asunto `Confirma tu correo en Market`. Pega el contenido de `supabase/templates/confirmation.html`.
- **Reset password:** asunto `Tu código para restablecer tu contraseña`. Pega el contenido de `supabase/templates/recovery.html`.
- **URL Configuration:** Site URL y redirección `…/auth/callback` (ya configurado en el proyecto remoto).

Las plantillas de Supabase no leen `supabase/config.jsonc` en el proyecto remoto: el archivo sirve de referencia y para el CLI local.

## Remitente y SMTP

- **Supabase Auth:** sin SMTP propio, Supabase envía con un remitente de prueba y limita los envíos por hora (`rate_limit.email_sent` en `config.jsonc`). Para producción, configura un SMTP (Resend, SendGrid u otro) en **Project Settings → Authentication → SMTP Settings** con el remitente `Market <hola@…>`.
- **App (Resend):** define `RESEND_API_KEY` y `EMAIL_FROM` en Vercel. El dominio del remitente debe estar verificado en Resend. Sin `RESEND_API_KEY`, los correos solo se registran en la consola del servidor.

## Pruebas

- Plantillas de la app y de Supabase: `npx vitest run src/emails`.
- Vista previa: renderiza `pedidoRegistrado(...)`, `incidenciaResuelta(...)`, etc. en un script local y abre el HTML en el navegador. Revisa siempre el modo claro en Gmail (web y móvil) y Outlook.
