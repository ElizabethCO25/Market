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

## Baja de correos y requisitos legales (Perú)

Normas: Ley 28493 (correo comercial) y su reglamento, Código de Protección y Defensa del Consumidor (art. 58, modificado por la Ley 32323) y Ley 29733 (datos personales).

| Tipo | Correos | Baja |
|---|---|---|
| Seguridad | Confirmación de cuenta, recuperación de contraseña | No aplica: los pide la persona y no tienen publicidad. El pie lo declara. |
| Servicio | Pedido registrado, incidencia resuelta | Se envían siempre (son parte del servicio contratado). Incluyen el enlace para dejar de recibir beneficios. |
| Beneficios | Bienvenida, saldo por referidos | Dejan de enviarse cuando la persona se da de baja (`perfiles.correos_baja_en`). |

Todos los correos identifican al remitente (razón social, RUC, domicilio y correo de contacto) y explican por qué llegan.

Formas de darse de baja:
1. Enlace firmado del pie → `/correos/baja?t=…`. Pide confirmar con un botón, para que los antivirus que abren enlaces no den de baja por error. Permite volver a suscribirse.
2. Baja en un clic de Gmail, Outlook y Apple Mail: cabecera `List-Unsubscribe` + `List-Unsubscribe-Post` → `POST /api/correos/baja?t=…`.
3. Responder o escribir a la dirección de contacto con la palabra BAJA (exigido por la Ley 28493). Quien atiende el buzón la registra en Supabase (`perfiles.correos_baja_en = now()`) en un máximo de 2 días.

Si algún día se envían campañas de publicidad (ofertas, promociones): solo a quien dio consentimiento previo y expreso para publicidad (distinto del consentimiento de datos del registro), con la palabra PUBLICIDAD en el asunto si la norma lo exige, y respetando la baja. Las campañas no están implementadas.

## Cómo editar

1. Cambia el código en `src/emails/layout.ts` (estructura y colores) o `src/emails/templates.ts` (textos y datos).
2. Ejecuta `npm run emails:build` para regenerar `supabase/templates/*.html`.
3. Ejecuta `npm test`. La prueba `src/emails/__tests__/templates.test.ts` falla si los archivos de Supabase quedaron desactualizados.
4. Nunca edites `supabase/templates/*.html` a mano: se sobrescriben.

Las cifras (mínimo, envío gratis, porcentaje de adelanto, cierre, ventana de entrega) salen de `src/domain/settings.ts` y de la configuración guardada. Los datos de marca salen de `src/config/brand.ts` y de las variables `NEXT_PUBLIC_BRAND_*`, `NEXT_PUBLIC_CONTACT_EMAIL` y `NEXT_PUBLIC_LEGAL_*`.

## Configuración en Supabase (una vez por proyecto)

En el panel de Supabase: **Authentication → Emails → Templates**. Supabase solo permite editar las plantillas cuando el proyecto tiene **SMTP propio** (sin SMTP muestra "Set up custom SMTP to edit templates" y usa las plantillas por defecto en inglés). Orden: primero SMTP, luego plantillas.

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
