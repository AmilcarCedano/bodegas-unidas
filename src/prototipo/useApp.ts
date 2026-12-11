import { useReducedMotion } from 'motion/react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { calcularPedido, PEDIDO_EJEMPLO, PRODUCTOS, type Cantidades } from '../data/catalogo'
import { asset } from '../lib/format'
import { track } from '../lib/tracking'

export type Pantalla = 'catalogo' | 'pedido' | 'confirmacion' | 'seguimiento' | 'coordinador'
export const ORDEN: readonly Pantalla[] = ['catalogo', 'pedido', 'confirmacion', 'seguimiento', 'coordinador']

export interface Vuelo {
  readonly id: number
  readonly src: string
  readonly x0: number
  readonly y0: number
  readonly x1: number
  readonly y1: number
  readonly lado: number
}

export interface Toque {
  readonly id: number
  readonly x: number
  readonly y: number
}

const CANTIDAD_MAX = 99
const PAUSA_EJEMPLO_MS = 300
const PAUSA_PASO_LENTO_MS = 280

/** Espera cancelable: rechaza con AbortError si se detiene el modo presentación. */
export function esperar(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Detenido', 'AbortError'))
    const t = window.setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(t)
        reject(new DOMException('Detenido', 'AbortError'))
      },
      { once: true },
    )
  })
}

export const esAbort = (e: unknown): boolean => e instanceof DOMException && e.name === 'AbortError'

const redondear1 = (n: number) => Math.round(n * 10) / 10

export function useApp(inicial: Pantalla) {
  const reducir = useReducedMotion() ?? false
  const [pantalla, setPantalla] = useState<Pantalla>(inicial)
  const [dir, setDir] = useState(1)
  const [cant, setCant] = useState<Cantidades>({})
  const [vuelos, setVuelos] = useState<readonly Vuelo[]>([])
  const [toque, setToque] = useState<Toque | null>(null)
  const [rebote, setRebote] = useState(0)
  const [chat, setChat] = useState(false)
  const [sesion, setSesion] = useState(0)
  const raiz = useRef<HTMLDivElement>(null)
  const pantallaRef = useRef<Pantalla>(inicial)
  const ultimaBodega = useRef<Pantalla>(inicial === 'coordinador' ? 'catalogo' : inicial)
  const confirmado = useRef(false)
  const cantRef = useRef<Cantidades>({})
  const contador = useRef(0)

  const fijarCant = useCallback((fn: (c: Cantidades) => Cantidades) => {
    const nueva = fn(cantRef.current)
    cantRef.current = nueva
    setCant(nueva)
  }, [])

  const ir = useCallback((p: Pantalla) => {
    const prev = pantallaRef.current
    if (prev === p) return
    setDir(ORDEN.indexOf(p) > ORDEN.indexOf(prev) ? 1 : -1)
    pantallaRef.current = p
    if (p !== 'coordinador') ultimaBodega.current = p
    setPantalla(p)
  }, [])

  const irBodega = useCallback(() => ir(ultimaBodega.current), [ir])

  /** Posición de un elemento relativa a la raíz de la app (corrige la escala del celular). */
  const medir = useCallback((el: Element) => {
    const base = raiz.current
    if (!base) return null
    const rb = base.getBoundingClientRect()
    const factor = rb.width / base.offsetWidth || 1
    const r = el.getBoundingClientRect()
    return {
      x: (r.left - rb.left) / factor,
      y: (r.top - rb.top) / factor,
      w: r.width / factor,
      h: r.height / factor,
    }
  }, [])

  const volar = useCallback(
    (id: string) => {
      const base = raiz.current
      const producto = PRODUCTOS.find((p) => p.id === id)
      if (!base || !producto) return
      if (reducir) {
        setRebote((n) => n + 1)
        return
      }
      const foto = base.querySelector(`[data-foto="${id}"]`)
      const carrito = base.querySelector('[data-carrito]')
      const a = foto && medir(foto)
      const b = carrito && medir(carrito)
      if (!a || !b) {
        setRebote((n) => n + 1)
        return
      }
      const lado = Math.min(a.w, 72)
      contador.current += 1
      const vuelo: Vuelo = {
        id: contador.current,
        src: asset(producto.img),
        x0: a.x + (a.w - lado) / 2,
        y0: a.y + (a.h - lado) / 2,
        x1: b.x + b.w / 2 - lado / 2,
        y1: b.y + b.h / 2 - lado / 2,
        lado,
      }
      setVuelos((v) => [...v, vuelo])
    },
    [medir, reducir],
  )

  const finVuelo = useCallback((id: number) => {
    setVuelos((v) => v.filter((x) => x.id !== id))
    setRebote((n) => n + 1)
  }, [])

  const cambiar = useCallback(
    (id: string, delta: number) => {
      const actual = cantRef.current[id] ?? 0
      const nuevo = Math.max(0, Math.min(CANTIDAD_MAX, actual + delta))
      if (nuevo === actual) return
      fijarCant((c) => ({ ...c, [id]: nuevo }))
      if (delta > 0) volar(id)
    },
    [fijarCant, volar],
  )

  const cargarEjemplo = useCallback(
    async (opts: { readonly lento?: boolean; readonly signal?: AbortSignal } = {}) => {
      fijarCant(() => ({}))
      for (const [id, q] of Object.entries(PEDIDO_EJEMPLO)) {
        const pasos = opts.lento ? [Math.ceil(q / 3), Math.ceil((2 * q) / 3), q] : [q]
        for (const paso of pasos) {
          await esperar(opts.lento ? PAUSA_PASO_LENTO_MS : PAUSA_EJEMPLO_MS, opts.signal)
          fijarCant((c) => ({ ...c, [id]: paso }))
          volar(id)
        }
      }
    },
    [fijarCant, volar],
  )

  const confirmar = useCallback(() => {
    if (confirmado.current) return
    const r = calcularPedido(cantRef.current)
    if (r.total <= 0) return
    confirmado.current = true
    track('pedido_confirmado', { total: r.total, ahorro: r.ahorro, ahorro_pct: redondear1(r.pct) })
    ir('confirmacion')
  }, [ir])

  const reiniciar = useCallback(() => {
    fijarCant(() => ({}))
    confirmado.current = false
    setChat(false)
    setSesion((n) => n + 1)
    ir('catalogo')
  }, [fijarCant, ir])

  const abrirChat = useCallback(() => setChat(true), [])
  const cerrarChat = useCallback(() => setChat(false), [])

  /** Muestra un "toque" sobre el elemento y, si se pide, lo pulsa de verdad. */
  const tocar = useCallback(
    async (selector: string, signal?: AbortSignal, pulsar = true) => {
      const el = raiz.current?.querySelector<HTMLElement>(selector)
      if (!el) return
      el.scrollIntoView({ block: 'nearest', behavior: reducir ? 'auto' : 'smooth' })
      await esperar(260, signal)
      const m = medir(el)
      if (m) {
        contador.current += 1
        setToque({ id: contador.current, x: m.x + m.w / 2, y: m.y + m.h / 2 })
      }
      await esperar(380, signal)
      if (pulsar) el.click()
    },
    [medir, reducir],
  )

  const resumen = useMemo(() => calcularPedido(cant), [cant])

  return {
    pantalla,
    dir,
    cant,
    resumen,
    vuelos,
    toque,
    rebote,
    chat,
    sesion,
    raiz,
    reducir,
    ir,
    irBodega,
    cambiar,
    cargarEjemplo,
    confirmar,
    reiniciar,
    abrirChat,
    cerrarChat,
    tocar,
    finVuelo,
  }
}

export type App = ReturnType<typeof useApp>
