import { motion, useReducedMotion, useTransform, type MotionValue } from 'motion/react'
import { useRef } from 'react'
import { MAPA_SEG } from '../datos'
import { useSobreRuta } from '../ruta'

/* Mapa estilizado de la zona: manzanas, calles, parque y la furgoneta recorriendo la ruta. */

const M = MAPA_SEG

function Manzanas() {
  return (
    <g>
      {M.filas.map((y, f) =>
        M.columnas.map((x, c) => {
          const parque = c === M.parque.col && f === M.parque.fila
          return (
            <rect
              key={`${f}-${c}`}
              x={x}
              y={y}
              width={M.lado.ancho}
              height={M.lado.alto}
              rx="9"
              className={parque ? 'pt-mapa__parque' : 'pt-mapa__manzana'}
            />
          )
        }),
      )}
      <text x={M.columnas[M.parque.col] + M.lado.ancho / 2} y={M.filas[M.parque.fila] + 36} className="pt-mapa__etq pt-mapa__etq--parque" textAnchor="middle">
        Parque
      </text>
      <text x="171" y="236" className="pt-mapa__calle" textAnchor="middle" transform="rotate(-90 171 236)">
        Av. España
      </text>
      <text x="300" y="228" className="pt-mapa__calle" textAnchor="middle">
        Urb. Monserrate
      </text>
    </g>
  )
}

interface Props {
  readonly progreso: MotionValue<number>
  readonly pasadas: number
  readonly llego: boolean
}

export function MapaSeguimiento({ progreso, pasadas, llego }: Props) {
  const reducir = useReducedMotion()
  const ruta = useRef<SVGPathElement>(null)
  const { x, y, rotate } = useSobreRuta(ruta, progreso, M.almacen)
  const recorrido = useTransform(progreso, (p) => Math.max(0.001, p))

  return (
    <div className="pt-mapa">
      <svg viewBox={`0 0 ${M.ancho} ${M.alto}`} role="img" aria-label="Mapa de la ruta: la furgoneta va del almacén a tu bodega en Urb. Monserrate.">
        <defs>
          <linearGradient id="pt-ruta-grad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#2997ff" />
            <stop offset="1" stopColor="#5ee6d9" />
          </linearGradient>
          <radialGradient id="pt-mapa-luz" cx="0.85" cy="0.2" r="0.7">
            <stop offset="0" stopColor="rgba(46,196,182,0.18)" />
            <stop offset="1" stopColor="rgba(46,196,182,0)" />
          </radialGradient>
        </defs>
        <rect width={M.ancho} height={M.alto} className="pt-mapa__suelo" />
        <rect width={M.ancho} height={M.alto} fill="url(#pt-mapa-luz)" />
        <Manzanas />

        <path ref={ruta} d={M.ruta} className="pt-mapa__ruta-base" />
        <motion.path d={M.ruta} className="pt-mapa__ruta" style={{ pathLength: recorrido }} />

        <g className="pt-mapa__almacen" transform={`translate(${M.almacen.x} ${M.almacen.y})`}>
          <rect x="-9" y="-9" width="18" height="18" rx="5" />
          <text y="-14" textAnchor="start" x="-8" className="pt-mapa__etq">
            Almacén
          </text>
        </g>

        {M.paradas.map((p, i) => (
          <g key={p.codigo} transform={`translate(${p.x} ${p.y})`} className={`pt-mapa__parada ${i < pasadas ? 'is-hecha' : ''}`}>
            <circle r="6" />
            <text x="10" y="-8" className="pt-mapa__etq">
              {p.codigo}
            </text>
          </g>
        ))}

        <g transform={`translate(${M.destino.x} ${M.destino.y})`} className={`pt-mapa__destino ${llego ? 'is-llego' : ''}`}>
          {!reducir && <circle r="10" className="pt-mapa__onda" />}
          {!reducir && <circle r="10" className="pt-mapa__onda pt-mapa__onda--2" />}
          <circle r="9" className="pt-mapa__pin" />
          <circle r="3.5" fill="#000" />
          <text x="-4" y="-16" textAnchor="end" className="pt-mapa__etq pt-mapa__etq--destino">
            Tu bodega
          </text>
        </g>

        <motion.g style={{ x, y, rotate }} className="pt-mapa__van">
          <circle r="16" className="pt-mapa__van-halo" />
          <rect x="-11" y="-7" width="22" height="14" rx="4" fill="#f5f5f7" />
          <rect x="4" y="-6" width="6" height="12" rx="2.5" fill="#0071e3" />
          <rect x="-9" y="-5" width="11" height="10" rx="1.5" fill="#d6d6db" />
        </motion.g>
      </svg>
    </div>
  )
}
