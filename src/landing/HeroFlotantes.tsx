import { motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionStyle, type MotionValue } from 'motion/react'
import { useEffect } from 'react'
import { asset } from '../lib/format'
import { EASE } from './anim'
import { FLOTANTES } from './datos'
import { useMedia } from './hooks'

/* Aurora de luz detrás del video y productos flotando en 3D con parallax (mouse + scroll). */

const RESORTE = { stiffness: 70, damping: 18, mass: 0.8 }
const DESPLAZA_X = 70
const DESPLAZA_Y = 46
const GIRO_MAX = 18
const SUBIDA_SCROLL = 420

export function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <span className="aurora__capa aurora__capa--azul" />
      <span className="aurora__capa aurora__capa--menta" />
      <span className="aurora__capa aurora__capa--violeta" />
    </div>
  )
}

type Flotante = (typeof FLOTANTES)[number]

function Producto({
  f,
  i,
  mx,
  my,
  subida,
  retraso,
}: {
  readonly f: Flotante
  readonly i: number
  readonly mx: MotionValue<number>
  readonly my: MotionValue<number>
  readonly subida: MotionValue<number>
  readonly retraso: number
}) {
  const x = useTransform(mx, (v) => v * DESPLAZA_X * f.z)
  const yMouse = useTransform(my, (v) => v * DESPLAZA_Y * f.z)
  const y = useTransform([yMouse, subida], ([a, b]: number[]) => a - b * f.z)
  const rotateY = useTransform(mx, (v) => v * GIRO_MAX)
  const rotateX = useTransform(my, (v) => -v * GIRO_MAX)

  const estilo: MotionStyle & Record<'--tam', string> = {
    left: `${f.x}%`,
    top: `${f.y}%`,
    x,
    y,
    rotateX,
    rotateY,
    '--tam': `${f.tam}px`,
  }

  return (
    <motion.div
      className={`flotante flotante--${i}`}
      style={estilo}
      initial={{ opacity: 0, scale: 0.6, filter: 'blur(16px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 1.4, delay: retraso + 0.3 + i * 0.09, ease: EASE }}
    >
      <div className="flotante__vaiven" style={{ animationDelay: `${-i * 1.3}s`, rotate: `${f.giro}deg` }}>
        <img src={asset(f.img)} alt="" width={f.tam} height={f.tam} loading="lazy" decoding="async" />
      </div>
    </motion.div>
  )
}

export function ProductosFlotantes({ retraso }: { readonly retraso: number }) {
  const reducir = useReducedMotion()
  const fino = useMedia('(hover: hover) and (pointer: fine)')
  const mx = useSpring(0, RESORTE)
  const my = useSpring(0, RESORTE)
  const { scrollY } = useScroll()
  const subida = useTransform(scrollY, [0, 900], [0, SUBIDA_SCROLL])

  useEffect(() => {
    if (!fino || reducir) return
    const mover = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5)
      my.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', mover, { passive: true })
    return () => window.removeEventListener('pointermove', mover)
  }, [fino, reducir, mx, my])

  if (reducir) return null
  return (
    <div className="flotantes" aria-hidden="true">
      {FLOTANTES.map((f, i) => (
        <Producto key={f.img} f={f} i={i} mx={mx} my={my} subida={subida} retraso={retraso} />
      ))}
    </div>
  )
}
