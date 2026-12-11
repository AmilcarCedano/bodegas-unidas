export interface Producto {
  readonly id: string
  readonly producto: string
  readonly corto: string
  readonly precio_habitual: number
  readonly precio_grupo: number
  readonly img: string
}

export const CICLO = {
  semana: 10,
  cierre: 'viernes 6 p. m.',
  entrega: 'sábado 9–11 a. m.',
  zona: 'Urb. Monserrate',
} as const

export const PRODUCTOS: readonly Producto[] = [
  { id: 'P1', producto: 'Aceite 1 L', corto: 'Aceite', precio_habitual: 9.6, precio_grupo: 8.9, img: 'img/p1-aceite.webp' },
  { id: 'P2', producto: 'Arroz 5 kg', corto: 'Arroz', precio_habitual: 18.9, precio_grupo: 17.5, img: 'img/p2-arroz.webp' },
  { id: 'P3', producto: 'Azúcar 1 kg', corto: 'Azúcar', precio_habitual: 3.9, precio_grupo: 3.6, img: 'img/p3-azucar.webp' },
  { id: 'P4', producto: 'Leche evaporada 400 g ×6', corto: 'Leche', precio_habitual: 22.8, precio_grupo: 21.0, img: 'img/p4-leche.webp' },
  { id: 'P5', producto: 'Fideos 500 g ×10', corto: 'Fideos', precio_habitual: 24.0, precio_grupo: 22.2, img: 'img/p5-fideos.webp' },
  { id: 'P6', producto: 'Atún 170 g ×12', corto: 'Atún', precio_habitual: 66.0, precio_grupo: 60.6, img: 'img/p6-atun.webp' },
]

/** Pedido del test de usabilidad: debe dar S/ 247.80 y 7.4 % de ahorro. */
export const PEDIDO_EJEMPLO: Readonly<Record<string, number>> = { P1: 12, P2: 6, P3: 10 }

export const AHORRO_MINIMO_PCT = 5

export type Cantidades = Readonly<Record<string, number>>

export interface ResumenPedido {
  readonly lineas: readonly (Producto & { q: number; sub: number; subHabitual: number })[]
  readonly total: number
  readonly habitual: number
  readonly ahorro: number
  readonly pct: number
  readonly unidades: number
}

const r2 = (n: number) => Math.round(n * 100) / 100

export function calcularPedido(cant: Cantidades): ResumenPedido {
  const lineas = PRODUCTOS.filter((p) => (cant[p.id] ?? 0) > 0).map((p) => {
    const q = cant[p.id]
    return { ...p, q, sub: r2(q * p.precio_grupo), subHabitual: r2(q * p.precio_habitual) }
  })
  const total = r2(lineas.reduce((s, l) => s + l.sub, 0))
  const habitual = r2(lineas.reduce((s, l) => s + l.subHabitual, 0))
  const ahorro = r2(habitual - total)
  const pct = habitual ? (ahorro / habitual) * 100 : 0
  const unidades = lineas.reduce((s, l) => s + l.q, 0)
  return { lineas, total, habitual, ahorro, pct, unidades }
}
