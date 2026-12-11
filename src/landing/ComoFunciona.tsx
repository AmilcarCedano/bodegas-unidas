import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useRef, useState } from 'react'
import { LogoMark } from '../components/Logo'
import { calcularPedido, PEDIDO_EJEMPLO } from '../data/catalogo'
import { soles } from '../lib/format'
import { EASE, Revelar, Titular } from './anim'
import { VisualMapa } from './EscenaMapa'
import { VisualRuta } from './EscenaRuta'
import { useMedia } from './hooks'

/* "Cómo funciona": scrollytelling fijo en escritorio, lista con reveal en móvil. */

const PASOS = [
  {
    titulo: 'Pides por WhatsApp',
    texto: 'Eliges del catálogo del ciclo con el precio de grupo ya cerrado. Sin apps nuevas, sin formularios largos.',
  },
  {
    titulo: 'Juntamos los pedidos de la zona',
    texto: 'Sumamos las compras de las bodegas vecinas y hacemos competir a los proveedores por el volumen.',
  },
  {
    titulo: 'Recibes y pagas lo tuyo',
    texto: 'Llega a tu bodega en 48 h. Revisas, recibes y pagas solo tu parte. Sin adelantos.',
  },
] as const

const RESUMEN = calcularPedido(PEDIDO_EJEMPLO)

// ---------- Visuales por paso ----------
function VisualChat() {
  const burbujas = [
    { de: 'yo', texto: 'Hola, para el sábado: 12 aceites, 6 arroces y 10 azúcares 🙌' },
    { de: 'bu', texto: `Anotado ✅ Total con precio de grupo: ${soles(RESUMEN.total)}` },
    { de: 'bu', texto: `Ahorras ${soles(RESUMEN.ahorro)} frente a tu compra habitual.` },
  ] as const
  return (
    <div className="vis vis--chat">
      <div className="vis__telefono">
        <div className="vis__cabecera">
          <span className="vis__avatar">
            <LogoMark size={16} />
          </span>
          <span>
            <b>Bodegas Unidas</b>
            <small>en línea</small>
          </span>
        </div>
        {burbujas.map((b, i) => (
          <motion.p
            key={i}
            className={`vis__burbuja vis__burbuja--${b.de}`}
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.2 + i * 0.55, duration: 0.5, ease: EASE }}
          >
            {b.texto}
          </motion.p>
        ))}
      </div>
    </div>
  )
}

const VISUALES = [VisualChat, VisualMapa, VisualRuta] as const

// ---------- Escritorio: sección fija ----------
function Fijo() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const linea = useSpring(scrollYProgress, { stiffness: 120, damping: 26 })
  const [paso, setPaso] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setPaso(Math.min(PASOS.length - 1, Math.floor(v * PASOS.length)))
  })
  const Visual = VISUALES[paso]

  return (
    <div className="como__alto" ref={ref}>
      <div className="como__fijo">
        <div className="wrap como__grid">
          <div>
            <p className="eyebrow">Cómo funciona</p>
            <Titular id="como-titulo" texto="Tres pasos. Cero viajes al mercado." className="seccion__titulo" />
            <div className="como__pasos-caja">
            <div className="como__riel" aria-hidden="true">
              <motion.span style={{ scaleY: linea }} />
            </div>
            <ol className="como__pasos">
              {PASOS.map((p, i) => (
                <li key={p.titulo} className={`como__paso ${i === paso ? 'como__paso--activo' : ''} ${i < paso ? 'como__paso--hecho' : ''}`}>
                  <span className="como__n">{i + 1}</span>
                  <div>
                    <h3>{p.titulo}</h3>
                    <p>{p.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
            </div>
          </div>
          <div className="como__escenario">
            <AnimatePresence mode="wait">
              <motion.div
                key={paso}
                className="como__escena"
                initial={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <Visual />
              </motion.div>
            </AnimatePresence>
            <span className="como__contador">0{paso + 1} / 03</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------- Móvil: lista vertical ----------
function PasoMovil({ i }: { readonly i: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const enVista = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const Visual = VISUALES[i]
  const p = PASOS[i]
  return (
    <li ref={ref} className="como__movil-paso">
      <Revelar>
        <span className="como__n como__n--activo">{i + 1}</span>
        <h3>{p.titulo}</h3>
        <p>{p.texto}</p>
        <div className="como__movil-vis">{enVista && <Visual />}</div>
      </Revelar>
    </li>
  )
}

function Lista() {
  return (
    <div className="wrap como__movil">
      <Revelar>
        <p className="eyebrow">Cómo funciona</p>
      </Revelar>
      <Titular id="como-titulo" texto="Tres pasos. Cero viajes al mercado." className="seccion__titulo" />
      <ol className="como__movil-lista">
        {PASOS.map((p, i) => (
          <PasoMovil key={p.titulo} i={i} />
        ))}
      </ol>
    </div>
  )
}

export function ComoFunciona() {
  const escritorio = useMedia('(min-width: 900px) and (min-height: 600px)')
  const reducir = useReducedMotion()
  return (
    <section className="como" id="como-funciona" aria-labelledby="como-titulo">
      {escritorio && !reducir ? <Fijo /> : <Lista />}
    </section>
  )
}
