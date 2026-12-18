/**
 * Política de privacidad (Ley N.° 29733 y su Reglamento, D. S. N.° 016-2024-JUS) con la
 * divulgación que exige Google para el inicio de sesión con Google (Política de Datos de
 * Usuario de los Servicios de API de Google, requisitos de Uso Limitado).
 *
 * Formato del texto: párrafos separados por línea en blanco, "## " para subtítulos y "- " para
 * viñetas. Los marcadores {{...}} se reemplazan con los datos de marca (src/config/brand.ts), así
 * el nombre comercial, la razón social, el RUC y el contacto salen de las variables de entorno.
 *
 * Al cambiar el texto, sube PRIVACY_VERSION y agrega una migración que actualice la fila
 * `documentos_legales.privacidad` (ver prisma/migrations/*_politica_privacidad).
 */

export const PRIVACY_VERSION = 2

export const PRIVACY_TITLE = "Política de privacidad"

export const PRIVACY_BODY = `Última actualización: 18 de diciembre de 2026.

En {{marca}} respetamos tu privacidad. Esta política explica qué datos personales recopilamos cuando usas nuestra aplicación web {{sitio}} (la "App"), para qué los usamos, con quién los compartimos, cuánto tiempo los conservamos y cómo puedes ejercer tus derechos. Se rige por la Ley N.° 29733, Ley de Protección de Datos Personales, y su Reglamento aprobado por Decreto Supremo N.° 016-2024-JUS.

## 1. Responsable del tratamiento

El titular del banco de datos personales y responsable del tratamiento es {{razon_social}} (nombre comercial {{marca}}), con RUC {{ruc}} y domicilio en {{domicilio}}, Perú.

Para cualquier consulta sobre privacidad o para ejercer tus derechos puedes escribirnos a {{correo}} o por WhatsApp al {{whatsapp}}.

Tus datos se almacenan en el banco de datos personales "Clientes y usuarios", que inscribimos en el Registro Nacional de Protección de Datos Personales de la Autoridad Nacional de Protección de Datos Personales (ANPD).

## 2. Datos que recopilamos

Datos que nos das al crear tu cuenta o comprar:
- Nombre y apellidos.
- Correo electrónico.
- Contraseña, si te registras con correo. Se guarda cifrada por nuestro proveedor de autenticación; nosotros nunca la vemos.
- Número de celular, para coordinar la entrega y el adelanto por WhatsApp.
- Dirección de entrega, distrito y referencia.
- Pedidos: productos, cantidades, montos, fechas de entrega, adelantos y saldos, créditos a favor e incidencias que reportes sobre un pedido.
- Código de invitación que uses o compartas (programa de referidos).

Datos del Libro de Reclamaciones, solo si registras un reclamo o queja: nombre, tipo y número de documento de identidad, correo, teléfono, domicilio, datos del padre, madre o apoderado si eres menor de edad, y el detalle de tu reclamo.

Datos que se generan al usar la App:
- Datos técnicos mínimos para mantener tu sesión iniciada (cookies de sesión) y para la seguridad del servicio, como la dirección IP y el tipo de navegador, que registran nuestros proveedores de alojamiento.
- Tu carrito y tus preferencias, que se guardan en el almacenamiento local de tu propio navegador y no se envían a nuestros servidores hasta que confirmas un pedido.
- Estadísticas de uso anónimas (por ejemplo, qué páginas se visitan o cuántos pedidos se inician) mediante Google Analytics, con la IP anonimizada, sin señales de Google ni personalización de anuncios. No enviamos tu nombre, correo, teléfono ni dirección a Google Analytics.

No recopilamos datos sensibles (salud, origen racial, creencias, etc.), datos biométricos ni datos de tarjetas de pago: la App no cobra en línea.

## 3. Inicio de sesión con Google: qué datos usamos y para qué

Si eliges "Continuar con Google", Google nos comparte, con tu autorización, únicamente los datos básicos de tu cuenta de Google (permisos "openid", "email" y "profile"):
- Tu nombre, que usamos para crear tu perfil y dirigirnos a ti en la App y en los correos de tus pedidos.
- Tu dirección de correo electrónico, que usamos como identificador de tu cuenta y para enviarte las confirmaciones y avisos de tus pedidos.
- Tu foto de perfil y tu identificador de cuenta de Google, que recibe nuestro proveedor de autenticación como parte del inicio de sesión. Usamos el identificador solo para reconocerte cuando vuelves a entrar; la foto no se muestra ni se usa para ningún otro fin.

No accedemos a tu Gmail, Google Drive, contactos, calendario ni a ningún otro dato o servicio de tu cuenta de Google, y no publicamos nada en tu nombre.

Los datos recibidos de Google se usan solo para que inicies sesión y para operar tu cuenta y tus pedidos en la App. No los vendemos, no los usamos para publicidad, perfiles publicitarios ni para entrenar modelos de inteligencia artificial, y no los transferimos a terceros salvo a los proveedores que nos ayudan a prestar el servicio (sección 6), cuando lo exige la ley o con tu consentimiento expreso.

El uso que hace {{marca}} de la información recibida de las API de Google, y su transferencia a cualquier otra aplicación, se ajusta a la Política de Datos de Usuario de los Servicios de API de Google (https://developers.google.com/terms/api-services-user-data-policy), incluidos los requisitos de Uso Limitado.

Puedes retirar en cualquier momento el acceso de {{marca}} a tu cuenta de Google desde https://myaccount.google.com/permissions. Para eliminar también los datos que ya recibimos, sigue la sección 8.

## 4. Finalidades del tratamiento

Usamos tus datos para estas finalidades, necesarias para prestarte el servicio que solicitas:
- Crear y administrar tu cuenta y autenticarte de forma segura.
- Registrar, calcular, armar y entregar tus pedidos semanales y tus pedidos fijos.
- Coordinar contigo el adelanto del 50 %, la entrega y el saldo por WhatsApp, teléfono o correo.
- Enviarte correos de servicio: confirmación de cuenta, recuperación de contraseña, pedido registrado e incidencias resueltas.
- Atender incidencias, devoluciones, créditos a favor y los reclamos del Libro de Reclamaciones.
- Gestionar el programa de invitaciones y aplicar los beneficios de referidos.
- Cumplir obligaciones legales, tributarias y de protección al consumidor.
- Prevenir fraudes y mantener la seguridad de la App.

Finalidad adicional, opcional: enviarte correos sobre beneficios, novedades y promociones de {{marca}} (Ley N.° 28493). Puedes darte de baja en cualquier momento desde el enlace "dejar de recibir" de cada correo o desde tu perfil, sin que afecte tus pedidos ni los avisos de servicio.

No tomamos decisiones automatizadas que produzcan efectos jurídicos sobre ti ni elaboramos perfiles con fines publicitarios.

## 5. Base legal y consentimiento

Tratamos tus datos con tu consentimiento libre, previo, expreso, inequívoco e informado, que nos das al marcar la casilla de aceptación al registrarte o al continuar con Google, y porque son necesarios para ejecutar la relación de compra que solicitas. Los datos del Libro de Reclamaciones se tratan para cumplir el Código de Protección y Defensa del Consumidor (Ley N.° 29571).

Los datos marcados como obligatorios (nombre, correo, celular y dirección de entrega) son necesarios para tomar y entregar tu pedido. Si no los proporcionas, no podremos atender tu compra. Puedes revocar tu consentimiento en cualquier momento, sin efecto retroactivo.

## 6. Con quién compartimos tus datos

No vendemos ni alquilamos tus datos personales. Solo los compartimos con proveedores (encargados del tratamiento) que nos ayudan a operar la App, bajo contrato y únicamente para las finalidades descritas:
- Supabase Inc.: base de datos y autenticación. Servidores en São Paulo, Brasil.
- Vercel Inc.: alojamiento de la App. Servidores en São Paulo, Brasil, y red de distribución global.
- Google LLC: inicio de sesión con Google y estadísticas anónimas (Google Analytics). Estados Unidos.
- Resend Inc.: envío de correos de servicio. Estados Unidos.
- WhatsApp (Meta Platforms): solo cuando tú eliges enviarnos tu pedido o escribirnos por WhatsApp; ese mensaje se rige además por la política de privacidad de WhatsApp.
- Nuestro personal de reparto, que recibe tu nombre, celular, dirección y referencia únicamente para entregarte el pedido.

También podemos comunicar datos a autoridades competentes (por ejemplo, SUNAT, INDECOPI o el Poder Judicial) cuando la ley lo exija.

Como algunos de estos proveedores están fuera del Perú, el uso de la App implica un flujo transfronterizo de datos personales. Solo trabajamos con proveedores que ofrecen niveles adecuados de protección y medidas de seguridad, conforme al artículo 15 de la Ley N.° 29733.

## 7. Cuánto tiempo conservamos tus datos

- Datos de tu cuenta, direcciones y preferencias: mientras tu cuenta esté activa. Si pides eliminarla, los suprimimos o anonimizamos en un plazo máximo de 10 días hábiles.
- Pedidos, pagos y comprobantes: hasta 5 años desde la operación, por obligaciones tributarias y contables.
- Libro de Reclamaciones: al menos 2 años desde la fecha del reclamo, como exige la normativa de protección al consumidor.
- Registros técnicos y de seguridad: hasta 12 meses.

Vencidos estos plazos, eliminamos o anonimizamos los datos de forma segura.

## 8. Tus derechos y cómo ejercerlos

Como titular de tus datos tienes derecho de información, acceso, rectificación, actualización, inclusión, cancelación (supresión), oposición y portabilidad, y a revocar tu consentimiento.

Puedes ejercerlos así:
- Desde tu perfil en la App puedes ver y corregir tu nombre, celular y direcciones, darte de baja de los correos de beneficios y solicitar la eliminación de tu cuenta y tus datos.
- Escribiéndonos a {{correo}} o por WhatsApp al {{whatsapp}}, indicando tu nombre, el correo de tu cuenta y el derecho que deseas ejercer. Podemos pedirte una copia de tu documento de identidad para verificar que eres el titular. Si actúas por medio de un representante, adjunta el documento que lo acredite.

Responderemos en los plazos del Reglamento: 8 días hábiles para solicitudes de información, 20 días hábiles para el derecho de acceso y 10 días hábiles para rectificación, cancelación u oposición. Ejercer estos derechos es gratuito.

Si consideras que no atendimos tu solicitud, puedes presentar una reclamación ante la Autoridad Nacional de Protección de Datos Personales del Ministerio de Justicia y Derechos Humanos (https://www.gob.pe/anpd).

## 9. Seguridad

Aplicamos medidas técnicas, organizativas y legales para proteger tus datos: conexión cifrada (HTTPS), contraseñas cifradas, control de acceso por roles y reglas de seguridad a nivel de fila en la base de datos, de modo que cada cliente solo ve sus propios datos y solo el personal autorizado accede a la información necesaria para su función, además de registros de auditoría de las acciones administrativas. Si ocurriera un incidente de seguridad que afecte tus datos, lo comunicaremos a la Autoridad y a ti conforme al Reglamento.

## 10. Menores de edad

La App está dirigida a mayores de 18 años. No recopilamos a sabiendas datos de menores de 14 años sin el consentimiento de sus padres o tutores. Si detectamos que lo hicimos, los eliminaremos. En el Libro de Reclamaciones, un menor de edad puede registrar un reclamo con los datos de su padre, madre o apoderado.

## 11. Cookies y almacenamiento local

Usamos cookies estrictamente necesarias para mantener tu sesión iniciada y proteger tu cuenta, y el almacenamiento local de tu navegador para recordar tu carrito y tus preferencias. Google Analytics usa sus propias cookies para medir el uso de forma anónima. Puedes borrar o bloquear las cookies desde la configuración de tu navegador; si bloqueas las de sesión, no podrás iniciar sesión.

## 12. Cambios a esta política

Podemos actualizar esta política cuando cambien la App o la normativa. Publicaremos la nueva versión en esta página con su fecha de actualización y, si el cambio es importante, te avisaremos por correo o dentro de la App antes de que entre en vigor.

## 13. Contacto

{{razon_social}} ({{marca}}) · RUC {{ruc}} · {{domicilio}}, Perú · Correo: {{correo}} · WhatsApp: {{whatsapp}}.`
