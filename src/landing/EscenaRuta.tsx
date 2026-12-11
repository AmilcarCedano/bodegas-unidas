import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { calcularPedido, PEDIDO_EJEMPLO } from '../data/catalogo'
import { soles } from '../lib/format'
import { EASE } from './anim'
import { CHECKLIST_ENTREGA } from './datos'

/* Paso 3: la furgoneta recorre la ruta hasta la bodega mientras el checklist se va marcando. */

const RUTA = 'M58 70 C150 60 120 170 210 170 S330 120 335 215 S240 300 322 312'
const MUESTRAS = 48
const VIAJE_S = 3.6
const PASO_MS = 1100
const PAUSA_FINAL = 2
const TOTAL = calcularPedido(PEDIDO_EJEMPLO).total

interface Punto {
  readonly x: number
  readonly y: number
  readonly a: number
}

/** Muestrea la ruta SVG para mover la furgoneta solo con transform. */
function useMuestras(): [RefObject<SVGPathElement | null>, readonly Punto[]] {
  const ref = useRef<SVGPathElement>(null)
  const [puntos, setPuntos] = useState<readonly Punto[]>([])
  useEffect(() => {
    const ruta = ref.current
    if (!ruta) return
    const largo = ruta.getTotalLength()
    let previo = 0
    const lista = Array.from({ length: MUESTRAS + 1 }, (_, i) => {
      const d = (largo * i) / MUESTRAS
      const p = ruta.getPointAtLength(d)
      const q = ruta.getPointAtLength(Math.min(largo, d + 2))
      const bruto = i === MUESTRAS ? previo : (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI
      // Desenrolla el ángulo para que no dé una vuelta completa al cruzar ±180°.
      const a = previo + ((((bruto - previo) % 360) + 540) % 360) - 180
      previo = a
      return { x: p.x, y: p.y, a }
    })
    setPuntos(lista)
  }, [])
  return [ref, puntos]
}

/** Avanza el checklist en bucle: 0..n marcados y vuelve a empezar. */
function useChecklist(n: number, activo: boolean): { readonly marcados: number; readonly vuelta: number } {
  const [estado, setEstado] = useState({ marcados: activo ? 0 : n, vuelta: 0 })
  useEffect(() => {
    if (!activo) return
    const id = window.setInterval(() => {
      setEstado((e) => (e.marcados >= n + PAUSA_FINAL ? { marcados: 0, vuelta: e.vuelta + 1 } : { ...e, marcados: e.marcados + 1 }))
    }, PASO_MS)
    return () => window.clearInterval(id)
  }, [n, activo])
  return { marcados: Math.min(estado.marcados, n), vuelta: estado.vuelta }
}

function Furgoneta({ puntos, vuelta }: { readonly puntos: readonly Punto[]; readonly vuelta: number }) {
  return (
    <motion.g
      key={vuelta}
      initial={{ x: puntos[0].x, y: puntos[0].y, rotate: puntos[0].a }}
      animate={{ x: puntos.map((p) => p.x), y: puntos.map((p) => p.y), rotate: puntos.map((p) => p.a) }}
      transition={{ duration: VIAJE_S, ease: 'easeInOut', delay: 0.3 }}
    >
      <g className="ruta__furgo" transform="scale(1.35) translate(-17 -11)">
        <rect x="0" y="2" width="22" height="16" rx="3" />
        <path d="M22 6h7l5 6v6H22z" />
        <circle cx="8" cy="20" r="3.2" className="ruta__llanta" />
        <circle cx="27" cy="20" r="3.2" className="ruta__llanta" />
      </g>
    </motion.g>
  )
}

export function VisualRuta() {
  const reducir = useReducedMotion() ?? false
  const [ref, puntos] = useMuestras()
  const { marcados, vuelta } = useChecklist(CHECKLIST_ENTREGA.length, !reducir)

  return (
    <div className="vis vis--ruta">
      <svg className="ruta" viewBox="0 0 380 380" role="img" aria-label="Ruta de reparto desde el almacén hasta tu bodega">
        <path ref={ref} d={RUTA} className="ruta__base" />
        <path d={RUTA} className="ruta__centro" />
        <motion.path
          key={vuelta}
          d={RUTA}
          className="ruta__trazo"
          initial={reducir ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: VIAJE_S, ease: 'easeInOut', delay: 0.3 }}
        />
        <g className="ruta__almacen">
          <path d="M18 62 40 46l22 16v20H18z" />
          <path d="M32 82v-10h16v10" className="ruta__puerta" />
          <text x="40" y="102">Almacén</text>
        </g>
        <g className="ruta__destino">
          <circle cx="322" cy="312" r="18" />
          <path d="M313 314l6 6 12-13" className="ruta__ok" />
          <text x="322" y="348">Tu bodega</text>
        </g>
        {puntos.length > 0 && !reducir && <Furgoneta puntos={puntos} vuelta={vuelta} />}
      </svg>
      <ol className="ruta__lista" aria-label="Checklist de entrega">
        {CHECKLIST_ENTREGA.map((t, i) => {
          const hecho = i < marcados
          return (
            <li key={t} className={`ruta__item ${hecho ? 'ruta__item--hecho' : ''}`}>
              <span className="ruta__casilla" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="14" height="14">
                  <motion.path
                    d="M5 12.5 10 17 19 7"
                    initial={false}
                    animate={{ pathLength: hecho ? 1 : 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  />
                </svg>
              </span>
              {t}
              <span className="sr-only">{hecho ? ' (listo)' : ''}</span>
            </li>
          )
        })}
      </ol>
      <p className="vis__pago ruta__pago">
        Pagas al recibir <b>{soles(TOTAL)}</b>
      </p>
    </div>
  )
}
