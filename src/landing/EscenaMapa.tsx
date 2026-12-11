import { motion, useReducedMotion } from 'motion/react'
import { EASE } from './anim'
import { BODEGAS_MAPA } from './datos'

/* Paso 2: mapa estilizado de la zona; las bodegas se encienden y se conectan al centro. */

const CENTRO = { x: 200, y: 200 } as const
const PAUSA = 0.32
const CICLO = BODEGAS_MAPA.length * PAUSA + 2.6

const CALLES = [
  'M0 130 H400',
  'M0 262 H400',
  'M120 0 V400',
  'M268 0 V400',
  'M0 40 L400 360',
  'M30 400 C120 300 280 320 400 210',
] as const

const OFERTAS = ['Proveedor A · S/ 9.20', 'Proveedor B · S/ 8.90', 'Proveedor C · S/ 9.05'] as const

function Bodega({ x, y, i, reducir }: { readonly x: number; readonly y: number; readonly i: number; readonly reducir: boolean }) {
  const retraso = 0.3 + i * PAUSA
  const repetir = reducir ? undefined : { repeat: Infinity, repeatDelay: CICLO - 1.2 }
  return (
    <g>
      <motion.path
        d={`M${x} ${y} L${CENTRO.x} ${CENTRO.y}`}
        className="mapa__enlace"
        initial={reducir ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.7, delay: retraso + 0.25, ease: EASE }}
      />
      {!reducir && (
        <motion.circle
          r="3.2"
          className="mapa__paquete"
          cx={x}
          cy={y}
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{ x: [0, CENTRO.x - x], y: [0, CENTRO.y - y], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.2, delay: retraso + 0.9, ease: 'easeInOut', ...repetir }}
        />
      )}
      <motion.circle
        cx={x}
        cy={y}
        r="16"
        className="mapa__halo"
        initial={reducir ? false : { scale: 0, opacity: 0 }}
        animate={reducir ? { opacity: 0.5 } : { scale: [0, 1.6, 1], opacity: [0, 0.9, 0.35] }}
        transition={{ duration: 0.9, delay: retraso, ease: EASE }}
      />
      <motion.circle
        cx={x}
        cy={y}
        r="7"
        className="mapa__bodega"
        initial={reducir ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 14, delay: retraso }}
      />
    </g>
  )
}

export function VisualMapa() {
  const reducir = useReducedMotion() ?? false
  return (
    <div className="vis vis--mapa">
      <svg className="mapa" viewBox="0 0 400 400" role="img" aria-label="Mapa de la zona: ocho bodegas se conectan a un pedido común">
        <defs>
          <radialGradient id="mapa-brillo">
            <stop offset="0" stopColor="#2997ff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#2997ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path className="mapa__parque" d="M300 300 q40 -30 70 10 q20 40 -20 60 q-50 10 -50 -70z" />
        <path className="mapa__parque" d="M30 40 q50 -20 70 20 q10 40 -40 40 q-40 0 -30 -60z" />
        {CALLES.map((d) => (
          <path key={d} d={d} className="mapa__calle" />
        ))}
        <text x="18" y="122" className="mapa__rotulo">Urb. Monserrate</text>
        <text x="282" y="254" className="mapa__rotulo">La Merced</text>
        <circle cx={CENTRO.x} cy={CENTRO.y} r="90" fill="url(#mapa-brillo)" />
        {BODEGAS_MAPA.map((b, i) => (
          <Bodega key={i} x={b.x} y={b.y} i={i} reducir={reducir} />
        ))}
        {!reducir && (
          <motion.circle
            cx={CENTRO.x}
            cy={CENTRO.y}
            r="26"
            className="mapa__onda"
            initial={{ scale: 0.6, opacity: 0.8 }}
            animate={{ scale: 2.4, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <circle cx={CENTRO.x} cy={CENTRO.y} r="24" className="mapa__centro" />
        <path d="M189 196h13v9h-13zM202 199h5l3 3v3h-8" className="mapa__icono" />
      </svg>
      <motion.p
        className="mapa__resumen"
        initial={reducir ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 + BODEGAS_MAPA.length * PAUSA, duration: 0.6, ease: EASE }}
      >
        <b>{BODEGAS_MAPA.length} bodegas</b> · 1 pedido de zona
      </motion.p>
      <div className="vis__ofertas">
        {OFERTAS.map((o, i) => (
          <motion.span
            key={o}
            className={`vis__oferta ${i === 1 ? 'vis__oferta--gana' : ''}`}
            initial={reducir ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 + BODEGAS_MAPA.length * PAUSA + i * 0.18, duration: 0.5, ease: EASE }}
          >
            {o}
          </motion.span>
        ))}
      </div>
    </div>
  )
}
