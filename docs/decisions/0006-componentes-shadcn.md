# 0006 · Componentes shadcn/ui copiados desde el repositorio oficial

- **Fecha:** 17/12/2026
- **Contexto:** el CLI de shadcn descarga desde `ui.shadcn.com`, bloqueado en el entorno de desarrollo.
- **Decisión:** los componentes (`button`, `dialog`, `sheet`, `progress`, `skeleton`, etc.) se copiaron del registro `new-york-v4` del repositorio oficial `shadcn-ui/ui` y se adaptaron a los tokens de la marca (botones pill de 44 px mínimo, textos en español). `components.json` queda configurado para seguir usando el CLI donde haya acceso.
