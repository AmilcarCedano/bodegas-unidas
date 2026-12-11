import {
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  type HTMLMotionProps,
} from 'motion/react'
import { useEffect, useRef, useState, type ElementType, type PointerEvent, type ReactNode } from 'react'
import { useMedia } from './hooks'

/* Primitivas de animación reutilizables en toda la landing. */

export const EASE = [0.16, 1, 0.3, 1] as const

/** Aparece al entrar en vista (sube y se desenfoca → nítido). */
export function Revelar({
  children,
  retraso = 0,
  y = 36,
  className,
  ...resto
}: { readonly children: ReactNode; readonly retraso?: number; readonly y?: number } & HTMLMotionProps<'div'>) {
  const reducir = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reducir ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay: retraso, ease: EASE }}
      {...resto}
    >
      {children}
    </motion.div>
  )
}

/** Titular que sube palabra por palabra detrás de una máscara al entrar en vista. */
export function Titular({
  texto,
  como: Etiqueta = 'h2',
  className = '',
  id,
}: {
  readonly texto: string
  readonly como?: ElementType
  readonly className?: string
  readonly id?: string
}) {
  const reducir = useReducedMotion()
  const palabras = texto.split(' ')
  return (
    <Etiqueta className={`titular ${className}`} id={id} aria-label={texto}>
      <motion.span
        aria-hidden="true"
        initial={reducir ? false : 'oculto'}
        whileInView="visible"
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ staggerChildren: 0.055 }}
        style={{ display: 'inline' }}
      >
        {palabras.map((p, i) => (
          <span key={i} className="titular__mascara">
            <motion.span
              className="titular__palabra"
              variants={{ oculto: { y: '115%', rotate: 6 }, visible: { y: '0%', rotate: 0 } }}
              transition={{ duration: 0.95, ease: EASE }}
            >
              {p}
            </motion.span>
            {i < palabras.length - 1 ? ' ' : ''}
          </span>
        ))}
      </motion.span>
    </Etiqueta>
  )
}

/** Número que cuenta desde 0 cuando entra en vista. */
export function Contador({
  valor,
  decimales = 0,
  prefijo = '',
  sufijo = '',
  duracion = 1.8,
}: {
  readonly valor: number
  readonly decimales?: number
  readonly prefijo?: string
  readonly sufijo?: string
  readonly duracion?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const enVista = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const reducir = useReducedMotion()
  const formato = (v: number) => prefijo + v.toFixed(decimales) + sufijo

  useEffect(() => {
    const el = ref.current
    if (!enVista || !el) return
    if (reducir) {
      el.textContent = prefijo + valor.toFixed(decimales) + sufijo
      return
    }
    const control = animate(0, valor, {
      duration: duracion,
      ease: EASE,
      onUpdate: (v) => {
        el.textContent = prefijo + v.toFixed(decimales) + sufijo
      },
    })
    return () => control.stop()
  }, [enVista, reducir, valor, decimales, prefijo, sufijo, duracion])

  return (
    <>
      <span ref={ref} aria-hidden="true" className="num">
        {formato(0)}
      </span>
      <span className="sr-only">{formato(valor)}</span>
    </>
  )
}

/** Número que se desliza con resorte hacia su nuevo valor (sin re-render por cuadro). */
export function NumeroVivo({ valor, formato }: { readonly valor: number; readonly formato: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [inicial] = useState(valor)
  const resorte = useSpring(valor, { stiffness: 140, damping: 22 })
  useEffect(() => {
    resorte.set(valor)
  }, [valor, resorte])
  useMotionValueEvent(resorte, 'change', (v) => {
    if (ref.current) ref.current.textContent = formato(v)
  })
  return (
    <span ref={ref} className="num">
      {formato(inicial)}
    </span>
  )
}

/** Envoltura "magnética": el contenido sigue un poco al cursor. */
export function Magnetico({ children, fuerza = 0.35 }: { readonly children: ReactNode; readonly fuerza?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const fino = useMedia('(hover: hover) and (pointer: fine)')
  const reducir = useReducedMotion()
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.6 })
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.6 })
  const activo = fino && !reducir

  const mover = (e: PointerEvent<HTMLSpanElement>) => {
    if (!activo || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * fuerza)
    y.set((e.clientY - (r.top + r.height / 2)) * fuerza)
  }
  const soltar = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <motion.span ref={ref} className="magnetico" style={{ x, y }} onPointerMove={mover} onPointerLeave={soltar}>
      {children}
    </motion.span>
  )
}
