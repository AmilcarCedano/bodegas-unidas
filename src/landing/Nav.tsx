import { motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { irA } from './hooks'

/* Barra de progreso + nav "glass" que se oculta al bajar y reaparece al subir. */

const UMBRAL_OCULTAR = 120
const UMBRAL_DELTA = 6

export function Nav() {
  const { scrollY, scrollYProgress } = useScroll()
  const progreso = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 })
  const [oculta, setOculta] = useState(false)
  const [solida, setSolida] = useState(false)
  const previo = useRef(0)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const delta = y - previo.current
    previo.current = y
    setSolida(y > 24)
    if (Math.abs(delta) < UMBRAL_DELTA) return
    setOculta(delta > 0 && y > UMBRAL_OCULTAR)
  })

  return (
    <>
      <motion.div className="progreso" style={{ scaleX: progreso }} aria-hidden="true" />
      <motion.header
        className={`nav ${solida ? 'nav--solida' : ''}`}
        animate={{ y: oculta ? '-110%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <nav className="nav__inner" aria-label="Navegación principal">
          <Logo />
          <div className="nav__links">
            <button type="button" className="nav__link" onClick={() => irA('como-funciona')}>
              Cómo funciona
            </button>
            <button type="button" className="nav__link" onClick={() => irA('preguntas')}>
              Preguntas
            </button>
            <Link to="/prototipo" className="nav__app">
              Ver la app
            </Link>
          </div>
        </nav>
      </motion.header>
    </>
  )
}
