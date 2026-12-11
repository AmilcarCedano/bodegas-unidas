import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'

/* Marco del celular para escritorio: entra con un spring, se inclina en 3D con el mouse
   y un reflejo recorre el borde. */

const INCLINACION_Y = 9
const INCLINACION_X = 6
const RESORTE = { stiffness: 90, damping: 18, mass: 0.6 }
const MINUTO_MS = 15_000

function useHora(): string {
  const leer = () => new Date().toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit', hour12: false })
  const [hora, setHora] = useState(leer)
  useEffect(() => {
    const t = window.setInterval(() => setHora(leer()), MINUTO_MS)
    return () => window.clearInterval(t)
  }, [])
  return hora
}

function BarraEstado() {
  const hora = useHora()
  return (
    <div className="pt-estado-tel">
      <span className="pt-estado-tel__hora">{hora}</span>
      <span className="pt-isla" aria-hidden="true">
        <i />
      </span>
      <span className="pt-estado-tel__iconos" aria-hidden="true">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          <rect x="0" y="8" width="3" height="4" rx="1" />
          <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
          <rect x="10" y="3" width="3" height="9" rx="1" />
          <rect x="15" y="0" width="3" height="12" rx="1" />
        </svg>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
          <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.3-1.4A10.6 10.6 0 0 0 8 .3 10.6 10.6 0 0 0 .7 3.2L2 4.6a8.6 8.6 0 0 1 6-2.4zm0 3.7c1.3 0 2.5.5 3.4 1.3l1.3-1.4A6.8 6.8 0 0 0 8 4a6.8 6.8 0 0 0-4.7 1.8l1.3 1.4A4.9 4.9 0 0 1 8 5.9zM8 9.6a1.6 1.6 0 1 0 0 2.2 1.6 1.6 0 0 0 0-2.2z" />
        </svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
          <rect x="0.5" y="0.5" width="23" height="12" rx="3.6" stroke="currentColor" opacity="0.45" />
          <rect x="2" y="2" width="17" height="9" rx="2.2" fill="currentColor" />
          <path d="M25 4.4v4.2c.8-.3 1.4-1.1 1.4-2.1s-.6-1.8-1.4-2.1z" fill="currentColor" opacity="0.5" />
        </svg>
      </span>
    </div>
  )
}

export function Telefono({ children, quieto }: { readonly children: ReactNode; readonly quieto: boolean }) {
  const reducir = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, RESORTE)
  const sy = useSpring(my, RESORTE)
  const rotateY = useTransform(sx, (v) => v * INCLINACION_Y)
  const rotateX = useTransform(sy, (v) => -v * INCLINACION_X)
  const borde = useTransform(
    sx,
    (v) => `linear-gradient(${135 + v * 50}deg, #6b6b70 0%, #2a2a2d 22%, #0c0c0d 50%, #2a2a2d 78%, #8a8a90 100%)`,
  )
  const brillo = useTransform(sx, (v) => `${50 - v * 45}% 0%`)
  const sombraX = useTransform(sx, (v) => v * -26)

  useEffect(() => {
    if (reducir || quieto) {
      mx.set(0)
      my.set(0)
      return
    }
    const mover = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2)
      my.set((e.clientY / window.innerHeight - 0.5) * 2)
    }
    window.addEventListener('pointermove', mover)
    return () => window.removeEventListener('pointermove', mover)
  }, [reducir, quieto, mx, my])

  return (
    <div className="pt-tel-escena">
      <motion.div className="pt-tel-sombra" style={{ x: sombraX }} aria-hidden="true" />
      <motion.div
        className="pt-tel"
        style={{ rotateX, rotateY, background: borde }}
        initial={reducir ? false : { y: 140, scale: 0.86, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 70, damping: 16, mass: 1.1, delay: 0.15 }}
      >
        <span className="pt-tel__boton pt-tel__boton--a" aria-hidden="true" />
        <span className="pt-tel__boton pt-tel__boton--b" aria-hidden="true" />
        <span className="pt-tel__boton pt-tel__boton--c" aria-hidden="true" />
        <div className="pt-tel__pantalla">
          <BarraEstado />
          {children}
          <motion.span className="pt-tel__reflejo" style={{ backgroundPosition: brillo }} aria-hidden="true" />
        </div>
      </motion.div>
    </div>
  )
}
