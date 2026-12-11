import Lenis from 'lenis'
import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { track } from '../lib/tracking'
import { Beneficios, Metricas } from './Beneficios'
import { Calculadora } from './Calculadora'
import { Comparador } from './Comparador'
import { ComoFunciona } from './ComoFunciona'
import { Cursor } from './Cursor'
import { Faq, Pie } from './FaqPie'
import { Formulario } from './Formulario'
import { Galeria } from './Galeria'
import { Hero } from './Hero'
import { prefiereMenosMovimiento, registrarLenis } from './hooks'
import { CLAVE_INTRO, Intro } from './Intro'
import { MarcoVideo } from './MarcoVideo'
import { Marquesina } from './Marquesina'
import { Nav } from './Nav'
import { Testimonios } from './Testimonios'
import './landing.css'
import './secciones.css'
import './extras.css'
import './escenas.css'
import './testimonios.css'

/* Landing de Bodegas Unidas: orquesta Lenis, intro y secciones. */

// Bandera de módulo: StrictMode monta dos veces, el evento se registra una sola.
let vistaRegistrada = false

const RETRASO_CON_INTRO = 1.05
const RETRASO_SIN_INTRO = 0.1

function debeMostrarIntro(): boolean {
  if (prefiereMenosMovimiento()) return false
  try {
    return sessionStorage.getItem(CLAVE_INTRO) !== '1'
  } catch {
    return false
  }
}

export default function Landing() {
  const [intro, setIntro] = useState(debeMostrarIntro)
  const [retraso] = useState(() => (intro ? RETRASO_CON_INTRO : RETRASO_SIN_INTRO))
  const terminarIntro = useCallback(() => setIntro(false), [])

  useEffect(() => {
    if (vistaRegistrada) return
    vistaRegistrada = true
    track('landing_view')
  }, [])

  useEffect(() => {
    try {
      sessionStorage.setItem(CLAVE_INTRO, '1')
    } catch {
      /* sin sessionStorage: la intro se verá de nuevo, no pasa nada */
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    if (prefiereMenosMovimiento()) return
    const lenis = new Lenis({
      autoRaf: true,
      duration: 1.15,
      smoothWheel: true,
      prevent: (nodo: HTMLElement) => Boolean(nodo.closest?.('.wa-sheet, .wa-body')),
    })
    registrarLenis(lenis)
    return () => {
      registrarLenis(null)
      lenis.destroy()
    }
  }, [])

  return (
    <div className="landing">
      <AnimatePresence>{intro && <Intro key="intro" onFin={terminarIntro} />}</AnimatePresence>
      <Nav />
      <main>
        <Hero retraso={retraso} />
        <Marquesina />
        <Beneficios />
        <Metricas />
        <ComoFunciona />
        <Comparador />
        <Galeria />
        <Calculadora />
        <Testimonios />
        <MarcoVideo />
        <Formulario />
        <Faq />
      </main>
      <Pie />
      <Cursor />
    </div>
  )
}
