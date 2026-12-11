import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect } from 'react'
import type { Pantalla } from './useApp'
import './escena-fx.css'

/* Profundidad de la escena: luz que sigue al mouse, reflejo en el piso y partículas sutiles. */

const RESORTE = { stiffness: 60, damping: 20, mass: 0.8 }
const N_PARTICULAS = 26

/** Pseudoaleatorio determinista para que las partículas no cambien entre renders. */
const azar = (i: number, s: number) => {
  const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453
  return v - Math.floor(v)
}

const PARTICULAS = Array.from({ length: N_PARTICULAS }, (_, i) => ({
  x: azar(i, 1) * 100,
  y: azar(i, 2) * 100,
  tam: 1.5 + azar(i, 3) * 2.5,
  dur: 14 + azar(i, 4) * 16,
  retraso: -azar(i, 5) * 20,
  deriva: (azar(i, 6) - 0.5) * 80,
}))

export function EscenaFx({ pantalla }: { readonly pantalla: Pantalla }) {
  const reducir = useReducedMotion()
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.45)
  const sx = useSpring(mx, RESORTE)
  const sy = useSpring(my, RESORTE)
  const luzX = useTransform(sx, (v) => `${v * 100}vw`)
  const luzY = useTransform(sy, (v) => `${v * 100}vh`)
  const contraX = useTransform(sx, (v) => (0.5 - v) * 30)
  const contraY = useTransform(sy, (v) => (0.5 - v) * 20)

  useEffect(() => {
    if (reducir) return
    const mover = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth)
      my.set(e.clientY / window.innerHeight)
    }
    window.addEventListener('pointermove', mover)
    return () => window.removeEventListener('pointermove', mover)
  }, [reducir, mx, my])

  return (
    <div className={`pt-fx pt-fx--${pantalla}`} aria-hidden="true">
      <motion.div className="pt-fx__luz" style={{ x: luzX, y: luzY }} />
      <motion.div className="pt-fx__particulas" style={{ x: contraX, y: contraY }}>
        {PARTICULAS.map((p, i) => (
          <span
            key={i}
            className="pt-fx__p"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.tam,
              height: p.tam,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.retraso}s`,
              ['--deriva' as string]: `${p.deriva}px`,
            }}
          />
        ))}
      </motion.div>
      <div className="pt-fx__piso" />
      <div className="pt-fx__rejilla" />
    </div>
  )
}
