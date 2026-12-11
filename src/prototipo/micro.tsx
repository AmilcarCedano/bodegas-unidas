import { animate, motion, useTransform, type MotionValue, type PanInfo } from 'motion/react'
import { useEffect, type RefObject } from 'react'
import { IcoAtras } from './anim'

/* Microinteracciones: esqueleto con brillo, ripple en botones y gesto de "volver". */

const SELECTOR_RIPPLE = '.pt-btn, .pt-chip, .pt-seg__btn, .pt-stepper__btn, .pt-wa-btn, .pt-chat__cta'

/** Onda que nace donde tocas cualquier botón de la app (sin re-render de React). */
export function useRipple(raiz: RefObject<HTMLElement | null>, activo: boolean) {
  useEffect(() => {
    const base = raiz.current
    if (!base || !activo) return
    const alPresionar = (e: PointerEvent) => {
      const boton = (e.target as Element | null)?.closest<HTMLElement>(SELECTOR_RIPPLE)
      if (!boton || boton.matches(':disabled')) return
      const r = boton.getBoundingClientRect()
      const lado = Math.max(r.width, r.height) * 2.2
      const onda = document.createElement('span')
      onda.className = 'pt-ripple'
      onda.setAttribute('aria-hidden', 'true')
      // getBoundingClientRect incluye la escala del celular; se corrige con offsetWidth.
      const factor = r.width / (boton.offsetWidth || r.width) || 1
      onda.style.width = onda.style.height = `${lado / factor}px`
      onda.style.left = `${(e.clientX - r.left) / factor - lado / factor / 2}px`
      onda.style.top = `${(e.clientY - r.top) / factor - lado / factor / 2}px`
      boton.appendChild(onda)
      onda.addEventListener('animationend', () => onda.remove(), { once: true })
    }
    base.addEventListener('pointerdown', alPresionar)
    return () => base.removeEventListener('pointerdown', alPresionar)
  }, [raiz, activo])
}

/** Capa de carga con brillo que tapa la pantalla nueva un instante y se desvanece. */
export function Esqueleto({ variante }: { readonly variante: 'lista' | 'centro' | 'mapa' }) {
  return (
    <motion.div
      className={`pt-esq pt-esq--${variante}`}
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.35, delay: 0.42, ease: 'easeOut' }}
    >
      <span className="pt-esq__linea pt-esq__linea--corta" />
      <span className="pt-esq__linea pt-esq__linea--titulo" />
      {variante === 'centro' && <span className="pt-esq__circulo" />}
      {variante === 'mapa' && <span className="pt-esq__bloque pt-esq__bloque--alto" />}
      <span className="pt-esq__bloque" />
      <span className="pt-esq__bloque" />
      {variante === 'lista' && <span className="pt-esq__bloque" />}
    </motion.div>
  )
}

const UMBRAL_VOLVER = 90
const VELOCIDAD_VOLVER = 550
const ANCHO_BORDE = 18

interface BordeProps {
  readonly x: MotionValue<number>
  readonly onVolver: () => void
  readonly etiqueta: string
}

/** Franja del borde izquierdo: arrastra hacia la derecha para volver (como en iOS). */
export function BordeVolver({ x, onVolver, etiqueta }: BordeProps) {
  const avance = useTransform(x, [0, UMBRAL_VOLVER], [0, 1], { clamp: true })
  const escala = useTransform(avance, [0, 1], [0.4, 1])

  const alMover = (_: PointerEvent, info: PanInfo) => {
    x.set(Math.max(0, info.offset.x * 0.85))
  }
  const alSoltar = (_: PointerEvent, info: PanInfo) => {
    if (info.offset.x > UMBRAL_VOLVER || info.velocity.x > VELOCIDAD_VOLVER) {
      onVolver()
    } else {
      animate(x, 0, { type: 'spring', stiffness: 420, damping: 34 })
    }
  }

  return (
    <>
      <motion.div
        className="pt-volver-borde"
        style={{ width: ANCHO_BORDE }}
        onPointerDown={(e) => e.preventDefault()}
        onPan={alMover}
        onPanEnd={alSoltar}
        aria-hidden="true"
        title={etiqueta}
      />
      <motion.span className="pt-volver-ind" style={{ opacity: avance, scale: escala }} aria-hidden="true">
        <IcoAtras size={20} />
      </motion.span>
    </>
  )
}
