/* Datos de demostración para la presentación (semana 7 del piloto, 2 zonas). */

export const EQUIPO = [
  'Cedano Baca, Amilcar Anderson',
  'Minchola Mantilla, Anjhely Jhassadi',
  'Medina Ramos, Franccesco',
  'Silvestre Miguel, Alex Paul',
] as const

/** Número de demostración. El botón abre un chat de WhatsApp dentro de la página, no escribe a nadie real. */
export const WHATSAPP_DEMO = {
  numero: '+51 987 654 321',
  nombre: 'Bodegas Unidas · Coordinación',
  mensaje: 'Hola, quiero unirme al pedido del sábado',
} as const

export const COORDINADOR = {
  semana: 7,
  zonas: 2,
  pedidos: 13,
  monto: 4498,
  entregasCompletas: 12,
  comision: 83.04,
  costo: 76,
  resultado: 7.04,
} as const

export type EstadoPedido = 'Entregado' | 'Incompleto' | 'Pendiente'

export interface PedidoBodega {
  readonly codigo: string
  readonly zona: 'Monserrate' | 'La Merced'
  readonly productos: string
  readonly monto: number
  readonly estado: EstadoPedido
}

export const PEDIDOS_SEMANA: readonly PedidoBodega[] = [
  { codigo: 'B01', zona: 'Monserrate', productos: 'Aceite ×12 · Arroz ×6 · Azúcar ×10', monto: 312, estado: 'Entregado' },
  { codigo: 'B02', zona: 'La Merced', productos: 'Arroz ×10 · Leche ×4 · Fideos ×3', monto: 405, estado: 'Entregado' },
  { codigo: 'B03', zona: 'Monserrate', productos: 'Aceite ×8 · Atún ×2 · Azúcar ×12', monto: 286, estado: 'Entregado' },
  { codigo: 'B04', zona: 'La Merced', productos: 'Leche ×6 · Fideos ×5 · Arroz ×4', monto: 398, estado: 'Entregado' },
  { codigo: 'B05', zona: 'Monserrate', productos: 'Atún ×3 · Aceite ×10 · Azúcar ×6', monto: 352, estado: 'Entregado' },
  { codigo: 'B06', zona: 'La Merced', productos: 'Arroz ×8 · Aceite ×6 · Fideos ×2', monto: 279, estado: 'Incompleto' },
  { codigo: 'B07', zona: 'Monserrate', productos: 'Atún ×4 · Leche ×5 · Arroz ×4', monto: 441, estado: 'Entregado' },
  { codigo: 'B08', zona: 'La Merced', productos: 'Aceite ×12 · Fideos ×4 · Azúcar ×10', monto: 318, estado: 'Entregado' },
  { codigo: 'B09', zona: 'Monserrate', productos: 'Leche ×5 · Arroz ×6 · Atún ×2', monto: 367, estado: 'Entregado' },
  { codigo: 'B10', zona: 'La Merced', productos: 'Fideos ×6 · Aceite ×8 · Azúcar ×8', monto: 295, estado: 'Entregado' },
  { codigo: 'B11', zona: 'Monserrate', productos: 'Arroz ×9 · Leche ×4 · Atún ×2', monto: 384, estado: 'Entregado' },
  { codigo: 'B12', zona: 'La Merced', productos: 'Aceite ×10 · Fideos ×5 · Arroz ×3', monto: 336, estado: 'Entregado' },
  { codigo: 'B13', zona: 'Monserrate', productos: 'Leche ×6 · Azúcar ×12 · Aceite ×6', monto: 325, estado: 'Entregado' },
]

/** Comisión vs costo por semana (igual que la hoja Semanas del Excel). */
export const SEMANAS = [
  { semana: 'S4', comision: 34.6, costo: 38 },
  { semana: 'S5', comision: 27.68, costo: 76 },
  { semana: 'S6', comision: 55.36, costo: 76 },
  { semana: 'S7', comision: 83.04, costo: 76 },
] as const

/** Embudo de la landing para la presentación. */
export const EMBUDO_LANDING = [
  { etapa: 'Visitas', n: 64 },
  { etapa: 'Clics en el CTA', n: 22 },
  { etapa: 'Formularios', n: 12 },
  { etapa: 'Pedidos confirmados', n: 6 },
] as const

/** Bodegas para el "en vivo" de la landing (nombres de ejemplo). */
export const ACTIVIDAD = [
  { bodega: 'Bodega Doña Rosa', zona: 'Monserrate', accion: 'confirmó su pedido', monto: 247.8 },
  { bodega: 'Minimarket El Sol', zona: 'La Merced', accion: 'se unió al ciclo', monto: 0 },
  { bodega: 'Bodega San Martín', zona: 'Monserrate', accion: 'ahorró', monto: 21.4 },
  { bodega: 'Abarrotes Lucía', zona: 'La Merced', accion: 'confirmó su pedido', monto: 312 },
  { bodega: 'Bodega Los Pinos', zona: 'Monserrate', accion: 'recibió completo', monto: 0 },
  { bodega: 'Tienda Don Pepe', zona: 'La Merced', accion: 'ahorró', monto: 18.9 },
] as const

/** Bodegas registradas (32 visitadas → 20 registradas en el piloto). */
export const METRICAS_PILOTO = [
  { valor: 20, sufijo: '', etiqueta: 'bodegas registradas' },
  { valor: 85, sufijo: ' %', etiqueta: 'vivieron el ahorro en su 1.er pedido' },
  { valor: 6.9, sufijo: ' %', etiqueta: 'de ahorro promedio', decimales: 1 },
  { valor: 48, sufijo: ' h', etiqueta: 'del pedido a tu puerta' },
] as const
