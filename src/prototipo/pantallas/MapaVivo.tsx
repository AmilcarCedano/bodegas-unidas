import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { PEDIDOS_SEMANA } from '../../data/demo'
import { ALMACEN, COLOR_ESTADO, MAPA_COORD, UBICACION_BODEGAS } from '../datos'
import { rutaSuave, useSobreRuta } from '../ruta'

/* Mapa en vivo del coordinador: las 13 bodegas pulsan y la ruta de reparto se dibuja. */

const PUNTOS = [ALMACEN, ...UBICACION_BODEGAS, ALMACEN]
const RUTA = rutaSuave(PUNTOS, 0.45)
const ESTADO = new Map(PEDIDOS_SEMANA.map((p) => [p.codigo, p.estado]))
const DIBUJO_S = 2.4
const VUELTA_S = 14

export function MapaVivo() {
  const reducir = useReducedMotion() ?? false
  const ruta = useRef<SVGPathElement>(null)
  const progreso = useMotionValue(0)
  const { x, y } = useSobreRuta(ruta, progreso, ALMACEN)

  useEffect(() => {
    if (reducir) {
      progreso.set(0.5)
      return
    }
    const ctl = animate(progreso, [0, 1], { duration: VUELTA_S, ease: 'linear', repeat: Infinity, delay: DIBUJO_S })
    return () => ctl.stop()
  }, [progreso, reducir])

  const incompletas = PEDIDOS_SEMANA.filter((p) => p.estado === 'Incompleto').map((p) => p.codigo)

  return (
    <section className="pt-vivo" aria-labelledby="pt-vivo-titulo">
      <div className="pt-vivo__cab">
        <h2 id="pt-vivo-titulo" className="pt-h2">
          Mapa en vivo
        </h2>
        <span className="pt-vivo__badge">
          <span className="pt-live" aria-hidden="true" /> 1 furgoneta en ruta
        </span>
      </div>
      <div className="pt-vivo__mapa">
        <svg
          viewBox={`0 0 ${MAPA_COORD.ancho} ${MAPA_COORD.alto}`}
          role="img"
          aria-label={`Mapa de reparto con ${UBICACION_BODEGAS.length} bodegas en Monserrate y La Merced. Incompleto: ${incompletas.join(', ')}.`}
        >
          <defs>
            <linearGradient id="pt-vivo-ruta" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#2997ff" />
              <stop offset="1" stopColor="#5ee6d9" />
            </linearGradient>
            <pattern id="pt-vivo-rejilla" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" fill="none" stroke="rgba(255,255,255,0.045)" />
            </pattern>
          </defs>
          <rect width={MAPA_COORD.ancho} height={MAPA_COORD.alto} fill="url(#pt-vivo-rejilla)" />
          <rect x="8" y="10" width="170" height="196" rx="20" className="pt-vivo__zona pt-vivo__zona--a" />
          <rect x="186" y="10" width="166" height="196" rx="20" className="pt-vivo__zona pt-vivo__zona--b" />
          <text x="18" y="200" className="pt-vivo__zona-etq">
            MONSERRATE
          </text>
          <text x="342" y="200" textAnchor="end" className="pt-vivo__zona-etq">
            LA MERCED
          </text>

          <path ref={ruta} d={RUTA} className="pt-vivo__ruta-base" />
          <motion.path
            d={RUTA}
            className="pt-vivo__ruta"
            initial={{ pathLength: reducir ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: DIBUJO_S, ease: [0.65, 0, 0.35, 1], delay: 0.4 }}
          />

          {UBICACION_BODEGAS.map((b, i) => {
            const estado = ESTADO.get(b.codigo) ?? 'Pendiente'
            const color = COLOR_ESTADO[estado]
            return (
              <motion.g
                key={b.codigo}
                transform={`translate(${b.x} ${b.y})`}
                initial={reducir ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 + i * 0.07 }}
              >
                <title>{`${b.codigo} · ${estado}`}</title>
                {!reducir && <circle r="7" className="pt-vivo__pulso" style={{ stroke: color, animationDelay: `${(i % 5) * 0.35}s` }} />}
                <circle r="5.5" fill={color} className="pt-vivo__punto" />
                <text y="-10" textAnchor="middle" className={`pt-vivo__cod ${estado === 'Incompleto' ? 'is-alerta' : ''}`}>
                  {b.codigo}
                </text>
              </motion.g>
            )
          })}

          <g transform={`translate(${ALMACEN.x} ${ALMACEN.y})`}>
            <rect x="-8" y="-8" width="16" height="16" rx="4" className="pt-vivo__almacen" />
          </g>

          <motion.g style={{ x, y }}>
            <circle r="11" className="pt-vivo__van-halo" />
            <circle r="5" fill="#fff" />
          </motion.g>
        </svg>
      </div>
      <ul className="pt-vivo__leyenda">
        <li>
          <i style={{ background: COLOR_ESTADO.Entregado }} /> Entregado
        </li>
        <li>
          <i style={{ background: COLOR_ESTADO.Incompleto }} /> Incompleto
        </li>
        <li>
          <i className="pt-vivo__leyenda-alm" /> Almacén
        </li>
      </ul>
    </section>
  )
}
