import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { asset } from '../lib/format'
import { AppMovil } from './AppMovil'
import { ColumnaPasos, NotasFlotantes } from './Escena'
import { EscenaFx } from './EscenaFx'
import { FASES, usePresentacion } from './presentacion'
import { Telefono } from './Telefono'
import { useApp } from './useApp'
import './prototipo.css'

const CONSULTA_MOVIL = '(max-width: 899px)'
const ALTO_TELEFONO = 806
const MARGEN_VERTICAL = 48

function useEsMovil(): boolean {
  const [movil, setMovil] = useState(() => window.matchMedia(CONSULTA_MOVIL).matches)
  useEffect(() => {
    const mq = window.matchMedia(CONSULTA_MOVIL)
    const cambio = () => setMovil(mq.matches)
    mq.addEventListener('change', cambio)
    return () => mq.removeEventListener('change', cambio)
  }, [])
  return movil
}

function useEscala(): number {
  const calcular = () => Math.min(1, (window.innerHeight - MARGEN_VERTICAL) / ALTO_TELEFONO)
  const [escala, setEscala] = useState(calcular)
  useEffect(() => {
    const cambio = () => setEscala(calcular())
    window.addEventListener('resize', cambio)
    return () => window.removeEventListener('resize', cambio)
  }, [])
  return escala
}

export default function Prototipo() {
  const [params, setParams] = useSearchParams()
  const pideCoordinador = params.get('vista') === 'coordinador'
  const app = useApp(pideCoordinador ? 'coordinador' : 'catalogo')
  const movil = useEsMovil()
  const escala = useEscala()
  const show = usePresentacion(app)
  const { pantalla, ir } = app
  const { activo: presentando, detener } = show

  // Oculta el botón flotante global de WhatsApp mientras se ve el prototipo.
  useEffect(() => {
    document.body.classList.add('pt-en-prototipo')
    return () => document.body.classList.remove('pt-en-prototipo')
  }, [])

  // ?vista=coordinador abre directo el panel (también si cambia la URL).
  useEffect(() => {
    if (pideCoordinador) ir('coordinador')
  }, [pideCoordinador, ir])

  // Mantiene la URL compartible según la pestaña activa.
  useEffect(() => {
    const quiere = pantalla === 'coordinador'
    if (quiere === pideCoordinador) return
    setParams(quiere ? { vista: 'coordinador' } : {}, { replace: true })
  }, [pantalla, pideCoordinador, setParams])

  useEffect(() => {
    if (!presentando) return
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') detener()
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [presentando, detener])

  if (movil) {
    return (
      <main className="pt-movil">
        <AppMovil app={app} enMarco={false} />
      </main>
    )
  }

  return (
    <main className="pt-escena">
      <video className="pt-fondo" src={asset('video/prototipo.mp4')} poster={asset('img/hero-poster.webp')} autoPlay muted loop playsInline aria-hidden="true" />
      <div className="pt-fondo-velo" aria-hidden="true" />
      <EscenaFx pantalla={pantalla} />
      <AnimatePresence>
        <motion.div
          key={pantalla}
          className={`pt-aura pt-aura--${pantalla}`}
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        />
      </AnimatePresence>
      <div className="pt-escena__logo">
        <Logo to="/" />
      </div>

      <div className="pt-escena__grid">
        <ColumnaPasos pantalla={pantalla}>
          <div className="pt-show">
            <AnimatePresence mode="wait" initial={false}>
              {presentando ? (
                <motion.button
                  key="parar"
                  type="button"
                  className="pt-btn pt-btn--borde pt-show__btn"
                  onClick={detener}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="pt-show__rec" aria-hidden="true" /> Detener presentación
                </motion.button>
              ) : (
                <motion.button
                  key="play"
                  type="button"
                  className="pt-btn pt-btn--azul pt-show__btn"
                  onClick={() => void show.iniciar()}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                >
                  ▶ Modo presentación
                </motion.button>
              )}
            </AnimatePresence>
            <div className="pt-show__pista" aria-hidden="true">
              <motion.span
                className="pt-show__avance"
                initial={false}
                animate={{ scaleX: presentando ? (show.fase + 1) / FASES.length : 0 }}
                transition={{ type: 'spring', stiffness: 80, damping: 20 }}
              />
            </div>
            <p className="pt-show__ayuda" aria-live="polite">
              {presentando ? `Reproduciendo: ${FASES[show.fase]} · Esc para detener` : 'Recorre el flujo solo. O usa el celular: todo es tocable.'}
            </p>
          </div>
        </ColumnaPasos>

        <div className="pt-escena__tel" style={{ transform: `scale(${escala})` }}>
          <div className={presentando ? 'pt-bloqueo' : undefined}>
            <Telefono quieto={presentando}>
              <AppMovil app={app} enMarco />
            </Telefono>
          </div>
        </div>

        <NotasFlotantes pantalla={pantalla} />
      </div>
    </main>
  )
}
