export const soles = (n: number, decimales = 2): string =>
  'S/ ' + n.toLocaleString('es-PE', { minimumFractionDigits: decimales, maximumFractionDigits: decimales })

export const pct = (n: number, decimales = 1): string => n.toFixed(decimales) + ' %'

/** Ruta a un archivo de /public que funciona con base './' (GitHub Pages, subcarpetas). */
export const asset = (ruta: string): string => import.meta.env.BASE_URL + ruta.replace(/^\//, '')
