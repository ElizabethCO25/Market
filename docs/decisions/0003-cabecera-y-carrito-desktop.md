# 0003 · Cabecera de marca y carrito lateral en desktop

- **Fecha:** 17/12/2026
- **Contexto:** en el diseño desktop, al cerrar el menú lateral se perdía la marca; la cabecera tenía cinco botones (incluido Libro de Reclamaciones, que ya está en el footer) y los cards tenían "Ver detalle" redundante.
- **Decisión (aprobada):**
  - Cabecera fija mínima: botón de menú + logo, buscador, "Iniciar sesión" / "Mi perfil" y botón de carrito con contador y subtotal. Nada más.
  - El resto de opciones vive en el menú lateral colapsable (estado persistido).
  - Sin columna fija "Tu pedido": el carrito se abre como panel lateral (Sheet), igual que la hoja de móvil.
  - Cards sin "Ver detalle": toda la card abre el detalle; el "+" agrega. Jerarquía: foto → precio → nombre → mínimo, igual que móvil.
  - El contenido desktop replica las secciones validadas en móvil (cierre, comunicados, categorías, carruseles, catálogo completo).
