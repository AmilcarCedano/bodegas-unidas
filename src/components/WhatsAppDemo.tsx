import { AnimatePresence, motion } from 'motion/react'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CICLO } from '../data/catalogo'
import { WHATSAPP_DEMO } from '../data/demo'
import { track } from '../lib/tracking'
import { LogoMark } from './Logo'
import './shared.css'

/* Chat de WhatsApp de demostración: se abre dentro de la página y responde solo.
   No abre wa.me ni escribe a ningún número real. */

interface Mensaje {
  readonly id: number
  readonly de: 'yo' | 'bu'
  readonly texto: string
}

interface Ctx {
  readonly abrir: (ubicacion: string) => void
}

const WhatsAppCtx = createContext<Ctx>({ abrir: () => undefined })

export const useWhatsApp = (): Ctx => useContext(WhatsAppCtx)

const RESPUESTAS = [
  `¡Hola! 👋 Gracias por escribir a Bodegas Unidas.`,
  `Este es el catálogo del ciclo con precio de grupo cerrado:\n• Aceite 1 L · S/ 8.90\n• Arroz 5 kg · S/ 17.50\n• Azúcar 1 kg · S/ 3.60\n• Leche ×6 · S/ 21.00\n• Fideos ×10 · S/ 22.20\n• Atún ×12 · S/ 60.60`,
  `Cerramos el ${CICLO.cierre} y entregamos el ${CICLO.entrega}. Pagas al recibir y tu primer pedido va sin comisión. ¿Qué te anotamos? 🛒`,
]

const hora = () => new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })

export const WaIcon = ({ size = 26 }: { readonly size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.5-.3z" />
  </svg>
)

function Chat({ onCerrar }: { readonly onCerrar: () => void }) {
  const [mensajes, setMensajes] = useState<readonly Mensaje[]>([])
  const [escribiendo, setEscribiendo] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const cuerpo = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    cuerpo.current?.scrollTo({ top: cuerpo.current.scrollHeight, behavior: 'smooth' })
  }, [mensajes, escribiendo])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onCerrar])

  const enviar = () => {
    if (enviado) return
    setEnviado(true)
    setMensajes([{ id: 0, de: 'yo', texto: WHATSAPP_DEMO.mensaje }])
    RESPUESTAS.forEach((texto, i) => {
      const t0 = 700 + i * 1500
      timers.current.push(window.setTimeout(() => setEscribiendo(true), t0))
      timers.current.push(
        window.setTimeout(() => {
          setEscribiendo(false)
          setMensajes((prev) => [...prev, { id: i + 1, de: 'bu', texto }])
        }, t0 + 1100),
      )
    })
  }

  return (
    <>
      <motion.div className="wa-sheet-bg" onClick={onCerrar} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        className="wa-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Chat de WhatsApp"
        initial={{ opacity: 0, y: 40, scale: 0.92, transformOrigin: 'bottom right' }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.94 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      >
        <div className="wa-head">
          <div className="wa-avatar"><LogoMark size={22} /></div>
          <div>
            <b>{WHATSAPP_DEMO.nombre}</b>
            <small>{escribiendo ? 'escribiendo…' : WHATSAPP_DEMO.numero}</small>
          </div>
          <button className="wa-close" type="button" onClick={onCerrar} aria-label="Cerrar chat">×</button>
        </div>
        <div className="wa-body" ref={cuerpo} aria-live="polite">
          <span className="wa-day">Hoy</span>
          <AnimatePresence initial={false}>
            {mensajes.map((m) => (
              <motion.div
                key={m.id}
                className={`wa-msg wa-msg--${m.de === 'yo' ? 'out' : 'in'}`}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              >
                {m.texto}
                <time>{hora()}{m.de === 'yo' ? ' ✓✓' : ''}</time>
              </motion.div>
            ))}
            {escribiendo && (
              <motion.div key="typing" className="wa-typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <i /><i /><i />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="wa-foot">
          <div className="wa-input">{enviado ? 'Mensaje' : WHATSAPP_DEMO.mensaje}</div>
          <button className="wa-send" type="button" onClick={enviar} disabled={enviado} aria-label="Enviar mensaje">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5 3 10l12 2-12 2z" /></svg>
          </button>
        </div>
      </motion.div>
    </>
  )
}

export function WhatsAppProvider({ children, mostrarBoton = true }: { readonly children: ReactNode; readonly mostrarBoton?: boolean }) {
  const [abierto, setAbierto] = useState(false)
  const abrir = useCallback((ubicacion: string) => {
    track('whatsapp_click', { ubicacion })
    setAbierto(true)
  }, [])
  const valor = useMemo(() => ({ abrir }), [abrir])

  return (
    <WhatsAppCtx.Provider value={valor}>
      {children}
      {mostrarBoton && (
        <motion.button
          type="button"
          className="wa-fab"
          onClick={() => abrir('flotante')}
          aria-label="Escríbenos por WhatsApp"
          initial={{ opacity: 0, y: 30, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 1.6, type: 'spring', stiffness: 300, damping: 22 }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.95 }}
        >
          <span className="wa-fab__icon"><WaIcon size={28} /></span>
          <span>WhatsApp</span>
        </motion.button>
      )}
      <AnimatePresence>{abierto && <Chat onCerrar={() => setAbierto(false)} />}</AnimatePresence>
    </WhatsAppCtx.Provider>
  )
}
