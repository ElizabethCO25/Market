/** Prefija rutas de /public con el basePath (necesario en la vista previa estática de GitHub Pages). */
export function assetPath(path: string): string {
  if (!path.startsWith("/")) return path
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`
}
