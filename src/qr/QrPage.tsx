import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { QRCodeSVG } from 'qrcode.react'
import { useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { LogoMark } from '../components/Logo'
import './qr.css'

const ES_LOCAL = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)

/** En la PC (localhost) el QR usa la IP de la red Wi-Fi para que el celular pueda abrir la página. */
function urlPorDefecto(): string {
  if (ES_LOCAL && __LAN_URL__) return __LAN_URL__ + '#/'
  return window.location.origin + window.location.pathname + '#/'
}

export default function QrPage() {
  const [url, setUrl] = useState(urlPorDefecto)
  const reducir = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 160, damping: 18 })
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 160, damping: 18 })
  const brilloX = useTransform(mx, [-0.5, 0.5], ['0%', '100%'])

  const mover = (e: PointerEvent<HTMLElement>) => {
    if (reducir) return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5)
    my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const soltar = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <main className="qr-page">
      <div className="qr-glow" aria-hidden="true" />
      <motion.article
        className="a6"
        onPointerMove={mover}
        onPointerLeave={soltar}
        style={{ rotateX: rotX, rotateY: rotY }}
        initial={{ opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 140, damping: 20 }}
      >
        <motion.div className="a6__shine" style={{ left: brilloX }} aria-hidden="true" />
        <div className="a6__logo">
          <LogoMark size={22} />
          Bodegas Unidas
        </div>
        <h1>Escanea y únete al pedido del sábado</h1>
        <div className="a6__qr">
          <QRCodeSVG value={url} size={512} level="Q" bgColor="#ffffff" fgColor="#000000" marginSize={0} title="Código QR a Bodegas Unidas" />
          {!reducir && <span className="a6__scan" aria-hidden="true" />}
          <span className="a6__corner a6__corner--tl" aria-hidden="true" />
          <span className="a6__corner a6__corner--tr" aria-hidden="true" />
          <span className="a6__corner a6__corner--bl" aria-hidden="true" />
          <span className="a6__corner a6__corner--br" aria-hidden="true" />
        </div>
        <p className="a6__sub">
          Precio de grupo cerrado · entrega en 48 h
          <b>Primer pedido sin comisión</b>
        </p>
        <p className="a6__foot">Compra como cadena, vende como bodega de barrio.</p>
      </motion.article>

      <motion.section className="qr-tools" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <label htmlFor="qr-url">El QR abre esta dirección</label>
        <input id="qr-url" value={url} onChange={(e) => setUrl(e.target.value)} spellCheck={false} />
        {ES_LOCAL && __LAN_URL__ && <p>Escanéalo con un celular conectado al mismo Wi-Fi que esta computadora.</p>}
        <div className="qr-tools__row">
          <button className="btn btn--blue" type="button" onClick={() => window.print()}>Imprimir en A6</button>
          <Link className="btn btn--ghost" to="/">Volver</Link>
        </div>
      </motion.section>
    </main>
  )
}
