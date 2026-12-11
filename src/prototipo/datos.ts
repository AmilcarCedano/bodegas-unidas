/* Datos propios del prototipo (chat, avisos, mapas y actividad). No cambian los de src/data. */

import type { EstadoPedido } from '../data/demo'

/* ---------- Chat de WhatsApp (dentro del celular, no escribe a nadie) ---------- */
export type LadoChat = 'bodega' | 'bu'

export interface MensajeChat {
  readonly id: string
  readonly lado: LadoChat
  readonly texto?: string
  readonly resumen?: true
  readonly pausa: number
}

/** Guion de la conversación: la bodega pide y Bodegas Unidas responde. */
export const GUION_CHAT: readonly MensajeChat[] = [
  { id: 'm1', lado: 'bodega', texto: 'Hola, quiero unirme al pedido del sábado', pausa: 700 },
  { id: 'm2', lado: 'bu', texto: '¡Hola, Doña Rosa! El ciclo 10 cierra el viernes 6 p. m. ¿Qué necesitas esta semana?', pausa: 1100 },
  { id: 'm3', lado: 'bodega', texto: '12 aceites, 6 arroces de 5 kg y 10 azúcares', pausa: 1300 },
  { id: 'm4', lado: 'bu', resumen: true, pausa: 1300 },
  { id: 'm5', lado: 'bu', texto: '¿Te lo cargo en la app para que lo confirmes con un toque?', pausa: 900 },
]

export const CHAT_CONTACTO = {
  nombre: 'Bodegas Unidas',
  iniciales: 'BU',
} as const

/* ---------- Notificaciones push ---------- */
export type TonoAviso = 'azul' | 'mint' | 'coral'

export interface AvisoBase {
  readonly clave: string
  readonly titulo: string
  readonly texto: string
  readonly tono: TonoAviso
  readonly retraso: number
}

/** Avisos que bajan al entrar a cada pantalla (una vez por sesión). */
export const AVISOS_PANTALLA: Readonly<Partial<Record<'catalogo' | 'confirmacion' | 'seguimiento' | 'coordinador', AvisoBase>>> = {
  catalogo: {
    clave: 'cierre',
    titulo: 'Cierre del ciclo en 2 h',
    texto: 'Precios de grupo hasta las 6 p. m. Arma tu pedido ahora.',
    tono: 'azul',
    retraso: 2600,
  },
  confirmacion: {
    clave: 'confirmado',
    titulo: 'Pedido B14 confirmado',
    texto: 'Toca aquí para seguirlo en el mapa.',
    tono: 'mint',
    retraso: 2400,
  },
  seguimiento: {
    clave: 'ruta',
    titulo: 'Tu pedido B14 está en ruta',
    texto: 'Jorge llega en unos 12 min. Ten listo tu Yape o efectivo.',
    tono: 'azul',
    retraso: 1300,
  },
  coordinador: {
    clave: 'b06',
    titulo: 'B06 · entrega incompleta',
    texto: 'Faltaron 2 paquetes de fideos. Revísalo en Incompletos.',
    tono: 'coral',
    retraso: 2600,
  },
}

/* ---------- Seguimiento ---------- */
export const REPARTIDOR = {
  nombre: 'Jorge Paredes',
  iniciales: 'JP',
  vehiculo: 'Furgoneta · placa T3K-482',
  calificacion: '4.9',
  entregas: 18,
} as const

export const ETA_MIN = 12
export const DURACION_RUTA_S = 16

export const MAPA_SEG = {
  ancho: 360,
  alto: 300,
  /** Ruta del almacén a tu bodega, por las calles del mapa. */
  ruta: 'M14 225 H77 Q87 225 87 215 V161 Q87 151 97 151 H245 Q255 151 255 141 V87 Q255 77 265 77 H336',
  /** Paradas antes de la tuya: posición en el mapa y fracción de la ruta. */
  paradas: [
    { codigo: 'B12', x: 171, y: 151, fraccion: 0.49 },
    { codigo: 'B13', x: 255, y: 110, fraccion: 0.76 },
  ],
  almacen: { x: 14, y: 225 },
  destino: { x: 336, y: 77 },
  columnas: [10, 94, 178, 262],
  filas: [10, 84, 158, 232],
  lado: { ancho: 70, alto: 60 },
  parque: { col: 1, fila: 0 },
} as const

export const PASOS_SEGUIMIENTO = ['Confirmado', 'Comprando en grupo', 'En ruta', 'Entregado'] as const

/* ---------- Mapa en vivo del coordinador ---------- */
export interface PuntoBodega {
  readonly codigo: string
  readonly x: number
  readonly y: number
}

export const MAPA_COORD = { ancho: 360, alto: 220 } as const
export const ALMACEN = { x: 180, y: 204 } as const

/** Ubicación de cada bodega del piloto (B01–B13) en el plano. */
export const UBICACION_BODEGAS: readonly PuntoBodega[] = [
  { codigo: 'B13', x: 112, y: 168 },
  { codigo: 'B11', x: 44, y: 150 },
  { codigo: 'B09', x: 64, y: 98 },
  { codigo: 'B01', x: 38, y: 44 },
  { codigo: 'B03', x: 96, y: 30 },
  { codigo: 'B05', x: 150, y: 58 },
  { codigo: 'B07', x: 124, y: 110 },
  { codigo: 'B12', x: 214, y: 46 },
  { codigo: 'B08', x: 292, y: 34 },
  { codigo: 'B06', x: 330, y: 92 },
  { codigo: 'B10', x: 256, y: 102 },
  { codigo: 'B04', x: 292, y: 166 },
  { codigo: 'B02', x: 222, y: 150 },
]

export const COLOR_ESTADO: Readonly<Record<EstadoPedido, string>> = {
  Entregado: '#2ec4b6',
  Incompleto: '#ff6b5b',
  Pendiente: '#e6a23c',
}

/* ---------- Actividad en tiempo real ---------- */
export type TipoActividad = 'pedido' | 'ruta' | 'alerta' | 'pago'

export interface EventoVivo {
  readonly tipo: TipoActividad
  readonly texto: string
}

export const FEED_VIVO: readonly EventoVivo[] = [
  { tipo: 'pedido', texto: 'B14 · Bodega Doña Rosa confirmó S/ 247.80' },
  { tipo: 'ruta', texto: 'Furgoneta T3K-482 salió del almacén' },
  { tipo: 'pago', texto: 'B07 pagó S/ 441 con Yape' },
  { tipo: 'alerta', texto: 'B06 reportó faltante: Fideos ×2' },
  { tipo: 'ruta', texto: 'B13 recibió su pedido completo' },
  { tipo: 'pedido', texto: 'Minimarket El Sol se unió al ciclo 10' },
  { tipo: 'pago', texto: 'B02 pagó S/ 405 en efectivo' },
  { tipo: 'ruta', texto: 'Ruta Monserrate: 7 de 7 paradas' },
  { tipo: 'pedido', texto: 'Abarrotes Lucía confirmó S/ 312' },
]
