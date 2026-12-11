/* Datos propios de la landing (no tocan src/data). */

/** Productos que flotan alrededor del titular del hero. x/y en % del hero, z = profundidad. */
export const FLOTANTES = [
  { img: 'img/p1-aceite.webp', x: 9, y: 24, z: 1.0, tam: 150, giro: -12 },
  { img: 'img/p2-arroz.webp', x: 86, y: 20, z: 0.7, tam: 170, giro: 10 },
  { img: 'img/p3-azucar.webp', x: 4, y: 70, z: 0.55, tam: 120, giro: 8 },
  { img: 'img/p4-leche.webp', x: 91, y: 66, z: 1.15, tam: 150, giro: -8 },
  { img: 'img/p5-fideos.webp', x: 22, y: 88, z: 0.4, tam: 104, giro: 14 },
  { img: 'img/p6-atun.webp', x: 76, y: 90, z: 0.85, tam: 118, giro: -16 },
] as const

/** Comparador "Antes / Con Bodegas Unidas" (pedido de ejemplo del test de usabilidad). */
export const COMPARA = {
  solo: { costo: 267.6, horas: 3, etiqueta: 'Comprando solo' },
  grupo: { costo: 247.8, horas: 0, etiqueta: 'Con Bodegas Unidas' },
  ahorroPct: 7.4,
} as const

export const LISTA_SOLO = [
  'Cierras la bodega o dejas a alguien',
  'Pasaje y carga al mercado',
  'Precio de mostrador, sin negociar',
  'Pagas todo por adelantado',
] as const

export const LISTA_GRUPO = [
  'Tu bodega sigue abierta',
  'Entrega en tu puerta en 48 h',
  'Precio de grupo cerrado antes',
  'Pagas solo lo tuyo al recibir',
] as const

export interface Testimonio {
  readonly nombre: string
  readonly bodega: string
  readonly zona: 'Urb. Monserrate' | 'La Merced'
  readonly cita: string
  readonly tono: number
}

export const TESTIMONIOS: readonly Testimonio[] = [
  { nombre: 'Rosa Quispe', bodega: 'Bodega Doña Rosa', zona: 'Urb. Monserrate', cita: 'El sábado ya no cierro para ir al mercado. Me llega todo a la puerta.', tono: 0 },
  { nombre: 'Julio Vásquez', bodega: 'Minimarket El Sol', zona: 'La Merced', cita: 'Sé el precio antes de pedir. Eso me da tranquilidad.', tono: 1 },
  { nombre: 'Lucía Paredes', bodega: 'Abarrotes Lucía', zona: 'La Merced', cita: 'Pago cuando recibo, nada de adelantos. Así sí me animo.', tono: 2 },
  { nombre: 'Martín Gonzales', bodega: 'Bodega San Martín', zona: 'Urb. Monserrate', cita: 'En aceite y arroz ya noto la diferencia cada semana.', tono: 3 },
  { nombre: 'Carmen Rodríguez', bodega: 'Bodega Los Pinos', zona: 'Urb. Monserrate', cita: 'Pido por WhatsApp en dos minutos, como hablar con un vecino.', tono: 1 },
  { nombre: 'Pedro Alvarado', bodega: 'Tienda Don Pepe', zona: 'La Merced', cita: 'Juntos compramos como una cadena. Solos no lo lográbamos.', tono: 0 },
  { nombre: 'Elena Castillo', bodega: 'Bodega Santa Elena', zona: 'La Merced', cita: 'Me ahorro el taxi de vuelta con los sacos. Eso ya es plata.', tono: 2 },
  { nombre: 'Víctor Ruiz', bodega: 'Minimarket Ruiz', zona: 'Urb. Monserrate', cita: 'Llegó completo y a la hora. Revisé todo antes de pagar.', tono: 3 },
] as const

/** Puntos del mapa de zona (paso 2). Coordenadas en el viewBox 0..400. */
export const BODEGAS_MAPA = [
  { x: 82, y: 92 },
  { x: 168, y: 64 },
  { x: 300, y: 84 },
  { x: 334, y: 196 },
  { x: 312, y: 300 },
  { x: 206, y: 336 },
  { x: 92, y: 304 },
  { x: 60, y: 200 },
] as const

export const CHECKLIST_ENTREGA = ['Pedido cargado', 'En ruta a tu bodega', 'Revisas producto por producto', 'Pagas solo lo tuyo'] as const
