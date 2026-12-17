# 0011 · Importación de precios con validación previa y reversión

- **Fecha:** 17/12/2026
- **Contexto:** los precios cambian a diario según el mercado. Editar 50 productos uno por uno es lento y propenso a errores; un archivo malo no puede dañar el catálogo.
- **Opciones:** (1) Excel con macros; (2) CSV con vista previa y aplicación todo-o-nada; (3) edición solo manual.
- **Decisión:** CSV simple (`slug;precio[;precio_regular][;disponible]`, separador `;` o `,`, máximo 500 filas) en Panel → Productos → Carga masiva, en dos pasos: **validar** (muestra cambios, errores y alertas; marca variaciones mayores al 50 %) y **aplicar** (todo o nada). Cada importación aplicada se puede **revertir**.
- **Justificación:** se edita en Excel o Google Sheets sin herramientas nuevas; la vista previa evita errores de tipeo; el historial en `precios_diarios` e `importaciones_precios` permite auditar y deshacer.
- **Impacto:** la reversión no pisa precios cambiados después de la importación (esos productos se informan como omitidos). Cada cambio invalida la caché del catálogo (`updateTag("catalog")`), así que la tienda muestra el precio nuevo al instante. Los pedidos ya registrados mantienen su precio (snapshot).
