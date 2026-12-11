import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { EQUIPO } from '../data/demo'
import { EASE, Revelar, Titular } from './anim'

/* Preguntas frecuentes (acordeón con altura animada) y pie con nombre gigante en contorno. */

const PREGUNTAS = [
  {
    p: '¿Y si no llega completo?',
    r: 'Te avisamos antes de la entrega y pagas solo lo que recibes. Lo que falte no se cobra y lo priorizamos en el siguiente ciclo.',
  },
  {
    p: '¿Tengo que pagar antes?',
    r: 'No. No hay adelantos: pagas al recibir y cada bodega paga solo su parte del pedido.',
  },
  {
    p: '¿Cuánto cuesta?',
    r: 'Cobramos 2 % del pedido solo si ahorraste. El primer pedido va sin comisión.',
  },
  {
    p: '¿Necesito conocer a las otras bodegas?',
    r: 'No. Nosotros juntamos los pedidos de la zona; cada bodega pide, recibe y paga por separado.',
  },
] as const

function Item({ p, r, abierto, onClick }: { readonly p: string; readonly r: string; readonly abierto: boolean; readonly onClick: () => void }) {
  const id = useId()
  return (
    <li className={`faq__item ${abierto ? 'faq__item--abierto' : ''}`}>
      <h3>
        <button type="button" className="faq__boton" aria-expanded={abierto} aria-controls={id} onClick={onClick}>
          <span>{p}</span>
          <motion.span className="faq__mas" aria-hidden="true" animate={{ rotate: abierto ? 135 : 0 }} transition={{ duration: 0.45, ease: EASE }}>
            +
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {abierto && (
          <motion.div
            id={id}
            className="faq__resp"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <p>{r}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}

export function Faq() {
  const [abierto, setAbierto] = useState<number | null>(0)
  return (
    <section className="seccion faq" id="preguntas" aria-labelledby="faq-titulo">
      <div className="wrap faq__grid">
        <div>
          <Revelar>
            <p className="eyebrow">Preguntas</p>
          </Revelar>
          <Titular id="faq-titulo" texto="Lo que nos preguntan en el mostrador." className="seccion__titulo" />
        </div>
        <Revelar retraso={0.1}>
          <ul className="faq__lista">
            {PREGUNTAS.map((q, i) => (
              <Item key={q.p} p={q.p} r={q.r} abierto={abierto === i} onClick={() => setAbierto(abierto === i ? null : i)} />
            ))}
          </ul>
        </Revelar>
      </div>
    </section>
  )
}

export function Pie() {
  const ref = useRef<HTMLElement>(null)
  const reducir = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const x = useTransform(scrollYProgress, [0, 1], reducir ? ['0%', '0%'] : ['-12%', '0%'])
  const opacidad = useTransform(scrollYProgress, [0, 1], [0.2, 1])

  return (
    <footer className="pie" ref={ref}>
      <div className="wrap pie__grid">
        <div className="pie__marca">
          <Logo />
          <p className="pie__eslogan">Compra como cadena, vende como bodega de barrio.</p>
        </div>
        <div className="pie__col">
          <p className="pie__titulo">Equipo</p>
          <ul>
            {EQUIPO.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
        <div className="pie__col">
          <p className="pie__titulo">Explora</p>
          <ul>
            <li>
              <Link to="/prototipo">Ver la app →</Link>
            </li>
            <li>
              <Link to="/qr">Código QR →</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap pie__legal">
        <p>
          Piloto académico de estudiantes de la UPAO. Solo pedimos nombre de la bodega, zona y WhatsApp; no compartimos tus datos (Ley
          29733).
        </p>
        <p>Customer Development (ISIA-113) · UPAO 2026-II</p>
      </div>
      <div className="pie__gigante" aria-hidden="true">
        <motion.span style={{ x, opacity: opacidad }}>Bodegas Unidas</motion.span>
      </div>
    </footer>
  )
}
