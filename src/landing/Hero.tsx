import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ACTIVIDAD } from '../data/demo'
import { asset, soles } from '../lib/format'
import { track } from '../lib/tracking'
import { EASE, Magnetico } from './anim'
import { dosDigitos, irA, useCuentaRegresiva } from './hooks'
import { Aurora, ProductosFlotantes } from './HeroFlotantes'

const TITULO = 'Paga menos por tu canasta semanal sin cerrar tu bodega'
const SUBTITULO =
  'Pedido conjunto con las bodegas de tu zona: precio cerrado antes de pedir, entrega en 48 h y pagas solo lo tuyo al recibir.'
const ROTAR_MS = 3000
/** Palabras del titular que llevan brillo. */
const CLAVE = new Set(['menos'])

function PildoraEnVivo({ retraso }: { readonly retraso: number }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % ACTIVIDAD.length), ROTAR_MS)
    return () => window.clearInterval(id)
  }, [])
  const a = ACTIVIDAD[i]
  return (
    <motion.div
      className="vivo"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: retraso, ease: EASE }}
      aria-live="polite"
    >
      <span className="vivo__punto" aria-hidden="true" />
      <span className="vivo__etiqueta">En vivo</span>
      <span className="vivo__ventana">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={i}
            className="vivo__texto"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <b>{a.bodega}</b> · {a.zona} {a.accion}
            {a.monto > 0 && <strong> {soles(a.monto)}</strong>}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.div>
  )
}

function Unidad({ valor, sufijo }: { readonly valor: string; readonly sufijo: string }) {
  return (
    <span className="cuenta__unidad">
      <span className="cuenta__ventana">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={valor}
            initial={{ y: '-90%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '90%', opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            {valor}
          </motion.span>
        </AnimatePresence>
      </span>
      <small>{sufijo}</small>
    </span>
  )
}

function CuentaRegresiva() {
  const { d, h, m, s } = useCuentaRegresiva()
  return (
    <p className="cuenta" aria-label={`Cierre del ciclo en ${d} días ${h} horas ${m} minutos`}>
      <span className="cuenta__txt">Cierre del ciclo en</span>
      <span className="cuenta__nums" aria-hidden="true">
        <Unidad valor={String(d)} sufijo="d" />
        <Unidad valor={dosDigitos(h)} sufijo="h" />
        <Unidad valor={dosDigitos(m)} sufijo="m" />
        <Unidad valor={dosDigitos(s)} sufijo="s" />
      </span>
    </p>
  )
}

export function Hero({ retraso }: { readonly retraso: number }) {
  const ref = useRef<HTMLElement>(null)
  const reducir = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const escala = useTransform(scrollYProgress, [0, 1], [1.04, reducir ? 1.04 : 1.3])
  const opacidadMedia = useTransform(scrollYProgress, [0, 0.9], [1, reducir ? 1 : 0.15])
  const yContenido = useTransform(scrollYProgress, [0, 1], ['0%', reducir ? '0%' : '28%'])
  const opacidadContenido = useTransform(scrollYProgress, [0, 0.6], [1, reducir ? 1 : 0])

  const palabras = TITULO.split(' ')
  const tras = (n: number) => retraso + n

  const unirme = () => {
    track('cta_click', { ubicacion: 'hero' })
    irA('unirme')
  }

  return (
    <section className="hero" ref={ref} aria-labelledby="hero-titulo">
      <Aurora />
      <motion.div className="hero__media" style={{ scale: escala, opacity: opacidadMedia }}>
        {reducir ? (
          <img src={asset('img/hero-poster.webp')} alt="" />
        ) : (
          <video autoPlay muted loop playsInline preload="auto" poster={asset('img/hero-poster.webp')} aria-hidden="true">
            <source src={asset('video/hero.mp4')} type="video/mp4" />
          </video>
        )}
      </motion.div>
      <div className="hero__velo" aria-hidden="true" />
      <ProductosFlotantes retraso={retraso} />

      <motion.div className="hero__contenido wrap" style={{ y: yContenido, opacity: opacidadContenido }}>
        <PildoraEnVivo retraso={tras(0.1)} />

        <h1 className="hero__titulo" id="hero-titulo" aria-label={TITULO}>
          {palabras.map((p, i) => (
            <span key={i} className="hero__mascara" aria-hidden="true">
              <motion.span
                className={`hero__palabra ${CLAVE.has(p) ? 'hero__palabra--brillo' : ''}`}
                initial={reducir ? false : { y: '115%', rotate: 7 }}
                animate={{ y: '0%', rotate: 0 }}
                transition={{ duration: 1.05, delay: tras(0.18 + i * 0.07), ease: EASE }}
              >
                {p}
              </motion.span>
              {i < palabras.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h1>

        <motion.p
          className="hero__sub"
          initial={reducir ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: tras(0.75), ease: EASE }}
        >
          {SUBTITULO}
        </motion.p>

        <motion.div
          className="hero__acciones"
          initial={reducir ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: tras(0.9), ease: EASE }}
        >
          <Magnetico>
            <button type="button" className="btn btn--blue btn--hero" onClick={unirme}>
              Quiero unirme al pedido del sábado
              <span className="btn__flecha" aria-hidden="true">→</span>
            </button>
          </Magnetico>
          <button type="button" className="btn btn--ghost btn--vidrio" onClick={() => irA('como-funciona')}>
            Cómo funciona
          </button>
        </motion.div>

        <motion.div
          initial={reducir ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: tras(1.05) }}
        >
          <CuentaRegresiva />
        </motion.div>
      </motion.div>

      <motion.button
        type="button"
        className="hero__scroll"
        onClick={() => irA('beneficios')}
        aria-label="Bajar a los beneficios"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: tras(1.3), duration: 0.8 }}
      >
        <span className="hero__raton" aria-hidden="true">
          <span />
        </span>
      </motion.button>
    </section>
  )
}
