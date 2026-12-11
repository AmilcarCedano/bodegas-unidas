import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, type PanInfo } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { calcularPedido, PEDIDO_EJEMPLO } from '../data/catalogo'
import { WHATSAPP_DEMO } from '../data/demo'
import { pct, soles } from '../lib/format'
import { IcoAtras, SPRING } from './anim'
import { CHAT_CONTACTO, GUION_CHAT, type MensajeChat } from './datos'
import './chat.css'

/* Chat de WhatsApp dentro del celular: la bodega arma su pedido conversando.
   Es una conversación de demostración: no abre wa.me ni escribe a ningún número. */

const RESUMEN = calcularPedido(PEDIDO_EJEMPLO)
const UMBRAL_CERRAR = 110

interface Props {
  readonly abierto: boolean
  readonly onCerrar: () => void
  readonly onCargar: () => void
}

/** Reproduce el guion: "escribiendo…" antes de cada respuesta y luego la burbuja. */
function useGuion(reducir: boolean) {
  const [vistos, setVistos] = useState(reducir ? GUION_CHAT.length : 0)
  const [escribiendo, setEscribiendo] = useState(false)

  useEffect(() => {
    if (reducir) return
    const timers: number[] = []
    let t = 350
    GUION_CHAT.forEach((m, i) => {
      if (m.lado === 'bu') {
        timers.push(window.setTimeout(() => setEscribiendo(true), t))
        t += m.pausa
        timers.push(
          window.setTimeout(() => {
            setEscribiendo(false)
            setVistos(i + 1)
          }, t),
        )
      } else {
        t += m.pausa
        timers.push(window.setTimeout(() => setVistos(i + 1), t))
      }
      t += 250
    })
    return () => timers.forEach((x) => window.clearTimeout(x))
  }, [reducir])

  return { vistos, escribiendo, terminado: vistos >= GUION_CHAT.length }
}

function Burbuja({ m, hora }: { readonly m: MensajeChat; readonly hora: string }) {
  const sale = m.lado === 'bodega'
  return (
    <motion.li
      className={`pt-chat__msj ${sale ? 'is-sale' : 'is-entra'}`}
      initial={{ opacity: 0, y: 14, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={SPRING}
      style={{ transformOrigin: sale ? '100% 100%' : '0% 100%' }}
    >
      {m.resumen ? <ResumenChat /> : <p>{m.texto}</p>}
      <span className="pt-chat__hora">
        {hora}
        {sale && (
          <span className="pt-chat__ticks" aria-label="Leído">
            <i>✓✓</i>
            <i className="pt-chat__ticks-azul">✓✓</i>
          </span>
        )}
      </span>
    </motion.li>
  )
}

function ResumenChat() {
  return (
    <div className="pt-chat__resumen">
      <b>Tu pedido · ciclo 10</b>
      <ul>
        {RESUMEN.lineas.map((l) => (
          <li key={l.id}>
            <span>
              {l.corto} ×{l.q}
            </span>
            <span>{soles(l.sub)}</span>
          </li>
        ))}
      </ul>
      <div className="pt-chat__total">
        <span>Total</span>
        <b>{soles(RESUMEN.total)}</b>
      </div>
      <span className="pt-chat__ahorro">
        Ahorras {soles(RESUMEN.ahorro)} ({pct(RESUMEN.pct)})
      </span>
    </div>
  )
}

type PropsHoja = Omit<Props, 'abierto'> & { readonly reducir: boolean }

function Hoja({ onCerrar, onCargar, reducir }: PropsHoja) {
  const { vistos, escribiendo, terminado } = useGuion(reducir)
  const [hora] = useState(() => new Date().toLocaleTimeString('es-PE', { hour: 'numeric', minute: '2-digit', hour12: false }))
  const lista = useRef<HTMLDivElement>(null)
  const cerrarBtn = useRef<HTMLButtonElement>(null)
  const arrastre = useMotionValue(0)

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: reducir ? 'auto' : 'smooth' })
  }, [vistos, escribiendo, terminado, reducir])

  useEffect(() => {
    const t = window.setTimeout(() => cerrarBtn.current?.focus({ preventScroll: true }), 300)
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar()
    }
    window.addEventListener('keydown', esc)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', esc)
    }
  }, [onCerrar])

  const alMover = (_: PointerEvent, info: PanInfo) => arrastre.set(Math.max(0, info.offset.y))
  const alSoltar = (_: PointerEvent, info: PanInfo) => {
    if (info.offset.y > UMBRAL_CERRAR || info.velocity.y > 600) onCerrar()
    else animate(arrastre, 0, { type: 'spring', stiffness: 420, damping: 34 })
  }

  return (
    <motion.div
      className="pt-chat"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pt-chat-titulo"
      initial={reducir ? { opacity: 0 } : { y: '100%' }}
      animate={reducir ? { opacity: 1 } : { y: '0%' }}
      exit={reducir ? { opacity: 0 } : { y: '100%' }}
      transition={{ type: 'spring', stiffness: 260, damping: 32 }}
    >
      <motion.div className="pt-chat__hoja" style={{ y: arrastre }}>
        <motion.header className="pt-chat__cab" onPan={alMover} onPanEnd={alSoltar}>
          <span className="pt-chat__asa" aria-hidden="true" />
          <button ref={cerrarBtn} type="button" className="pt-chat__cerrar" onClick={onCerrar} aria-label="Cerrar chat">
            <IcoAtras size={22} />
          </button>
          <span className="pt-chat__avatar" aria-hidden="true">
            {CHAT_CONTACTO.iniciales}
          </span>
          <span className="pt-chat__quien">
            <b id="pt-chat-titulo">{CHAT_CONTACTO.nombre}</b>
            <small aria-live="polite">{escribiendo ? 'escribiendo…' : `en línea · ${WHATSAPP_DEMO.numero}`}</small>
          </span>
        </motion.header>

        <div className="pt-chat__fondo" ref={lista}>
          <p className="pt-chat__fecha">Hoy</p>
          <p className="pt-chat__aviso">Cuenta de empresa · atención de 8 a. m. a 8 p. m.</p>
          <ul className="pt-chat__lista">
            {GUION_CHAT.slice(0, vistos).map((m) => (
              <Burbuja key={m.id} m={m} hora={hora} />
            ))}
            <AnimatePresence>
              {escribiendo && (
                <motion.li
                  key="escribiendo"
                  className="pt-chat__msj is-entra pt-chat__puntos"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.12 } }}
                  aria-label="Bodegas Unidas está escribiendo"
                >
                  <i />
                  <i />
                  <i />
                </motion.li>
              )}
            </AnimatePresence>
          </ul>
          <AnimatePresence>
            {terminado && (
              <motion.div className="pt-chat__acciones" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SPRING, delay: 0.2 }}>
                <button type="button" className="pt-chat__cta" data-demo="chat-cargar" onClick={onCargar}>
                  Sí, cárgalo en mi carrito
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="pt-chat__barra" aria-hidden="true">
          <span className="pt-chat__input">Mensaje</span>
          <span className="pt-chat__mic" />
        </div>
      </motion.div>
    </motion.div>
  )
}

export function ChatWhatsApp({ abierto, onCerrar, onCargar }: Props) {
  const reducir = useReducedMotion() ?? false
  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          key="velo"
          className="pt-chat-velo"
          aria-hidden="true"
          onClick={onCerrar}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}
      {abierto && <Hoja key="hoja" onCerrar={onCerrar} onCargar={onCargar} reducir={reducir} />}
    </AnimatePresence>
  )
}
