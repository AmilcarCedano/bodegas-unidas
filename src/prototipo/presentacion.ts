import { useCallback, useEffect, useRef, useState } from 'react'
import { esAbort, esperar, type App } from './useApp'

/* Modo presentación: recorre el flujo solo (WhatsApp → catálogo → pedido → confirmación
   → seguimiento → coordinador) con toques visibles; se puede detener con Esc. */

export const FASES = ['WhatsApp', 'Catálogo', 'Tu pedido', 'Confirmación', 'Seguimiento', 'Coordinador'] as const

const ESPERA_MAX_MS = 15_000
const SONDEO_MS = 150

/** Espera a que aparezca un elemento dentro de la app (cancelable). */
async function esperarElemento(raiz: HTMLElement | null, selector: string, signal: AbortSignal): Promise<void> {
  const inicio = Date.now()
  while (!raiz?.querySelector(selector)) {
    if (Date.now() - inicio > ESPERA_MAX_MS) return
    await esperar(SONDEO_MS, signal)
  }
}

/** Lleva un elemento al inicio de su .pt-scroll sin mover la página completa. */
function desplazarA(raiz: HTMLElement | null, selector: string): void {
  const el = raiz?.querySelector<HTMLElement>(selector)
  const sc = el?.closest<HTMLElement>('.pt-scroll')
  if (!el || !sc) return
  const factor = sc.getBoundingClientRect().height / (sc.offsetHeight || 1) || 1
  const delta = (el.getBoundingClientRect().top - sc.getBoundingClientRect().top) / factor
  sc.scrollTo({ top: sc.scrollTop + delta - 8, behavior: 'smooth' })
}

export function usePresentacion(app: App) {
  const ctrl = useRef<AbortController | null>(null)
  const [fase, setFase] = useState(-1)
  const { reiniciar, tocar, cargarEjemplo, cerrarChat, raiz } = app

  const detener = useCallback(() => {
    ctrl.current?.abort()
    ctrl.current = null
    setFase(-1)
  }, [])

  useEffect(() => () => ctrl.current?.abort(), [])

  const iniciar = useCallback(async () => {
    ctrl.current?.abort()
    const ac = new AbortController()
    ctrl.current = ac
    const s = ac.signal
    const w = (ms: number) => esperar(ms, s)
    try {
      setFase(0)
      reiniciar()
      await w(1300)
      raiz.current?.querySelector('.pt-scroll')?.scrollTo({ top: 0, behavior: 'smooth' })
      await tocar('[data-demo="whatsapp"]', s)
      await esperarElemento(raiz.current, '[data-demo="chat-cargar"]', s)
      await w(1200)
      await tocar('[data-demo="chat-cargar"]', s, false)
      cerrarChat()
      setFase(1)
      await w(600)
      await cargarEjemplo({ lento: true, signal: s })
      await w(1100)
      await tocar('[data-demo="revisar"]', s)
      setFase(2)
      await w(3000)
      await tocar('[data-demo="confirmar"]', s)
      setFase(3)
      await w(4300)
      await tocar('[data-demo="seguir"]', s)
      setFase(4)
      await w(9000)
      await tocar('[data-demo="tab-coordinador"]', s)
      setFase(5)
      await w(4200)
      desplazarA(raiz.current, '.pt-vivo')
      await w(5200)
      await tocar('[data-demo="chip-incompletos"]', s)
      await w(2000)
      await tocar('[data-demo="chip-todas"]', s)
      await w(1600)
    } catch (e) {
      if (!esAbort(e)) console.error('El modo presentación se interrumpió.', e)
    } finally {
      if (ctrl.current === ac) {
        ctrl.current = null
        setFase(-1)
      }
    }
  }, [reiniciar, tocar, cargarEjemplo, cerrarChat, raiz])

  return { activo: fase >= 0, fase, iniciar, detener }
}
