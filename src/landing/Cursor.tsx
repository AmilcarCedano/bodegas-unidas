import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useState } from 'react'
import { useMedia } from './hooks'

/* Cursor propio en escritorio: punto que sigue exacto + anillo con resorte que crece sobre lo clicable. */

const INTERACTIVO = 'a, button, [role="slider"], [role="button"], input, select, textarea, label, summary'

export function Cursor() {
  const fino = useMedia('(hover: hover) and (pointer: fine)')
  const reducir = useReducedMotion()
  const activo = fino && !reducir
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ax = useSpring(x, { stiffness: 380, damping: 32, mass: 0.5 })
  const ay = useSpring(y, { stiffness: 380, damping: 32, mass: 0.5 })
  const [sobre, setSobre] = useState(false)
  const [visible, setVisible] = useState(false)
  const [presionado, setPresionado] = useState(false)

  useEffect(() => {
    if (!activo) return
    document.documentElement.classList.add('cursor-propio')
    const mover = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
      const destino = e.target instanceof Element ? e.target.closest(INTERACTIVO) : null
      setSobre(destino !== null)
    }
    const salir = () => setVisible(false)
    const bajar = () => setPresionado(true)
    const subir = () => setPresionado(false)
    window.addEventListener('pointermove', mover, { passive: true })
    document.addEventListener('pointerleave', salir)
    window.addEventListener('pointerdown', bajar)
    window.addEventListener('pointerup', subir)
    return () => {
      document.documentElement.classList.remove('cursor-propio')
      window.removeEventListener('pointermove', mover)
      document.removeEventListener('pointerleave', salir)
      window.removeEventListener('pointerdown', bajar)
      window.removeEventListener('pointerup', subir)
    }
  }, [activo, x, y])

  if (!activo) return null
  const escala = (sobre ? 1.9 : 1) * (presionado ? 0.8 : 1)
  return (
    <div className={`cursor ${visible ? 'cursor--visible' : ''}`} aria-hidden="true">
      <motion.span className="cursor__anillo" style={{ x: ax, y: ay }}>
        <motion.span
          className={`cursor__aro ${sobre ? 'cursor__aro--sobre' : ''}`}
          animate={{ scale: escala }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
        />
      </motion.span>
      <motion.span className="cursor__punto" style={{ x, y }} />
    </div>
  )
}
