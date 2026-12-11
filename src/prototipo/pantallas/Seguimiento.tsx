import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { CICLO } from '../../data/catalogo'
import { IcoAtras, IcoCamion, SPRING } from '../anim'
import { DURACION_RUTA_S, ETA_MIN, MAPA_SEG, PASOS_SEGUIMIENTO, REPARTIDOR } from '../datos'
import { MapaSeguimiento } from './MapaSeguimiento'
import { CODIGO_PEDIDO } from './Confirmacion'
import '../seguimiento.css'

/* Seguimiento en vivo: la furgoneta avanza por el mapa, la ETA baja y los pasos se completan. */

interface Props {
  readonly onVolver: () => void
}

const PROGRESO_QUIETO = 0.62

function useRecorrido(reducir: boolean) {
  const progreso = useMotionValue(0)
  const [eta, setEta] = useState(ETA_MIN)
  const [pasadas, setPasadas] = useState(0)
  const [llego, setLlego] = useState(false)

  useEffect(() => {
    if (reducir) {
      progreso.set(PROGRESO_QUIETO)
      return
    }
    const ctl = animate(progreso, 1, { duration: DURACION_RUTA_S, ease: [0.42, 0, 0.4, 1], delay: 0.9 })
    return () => ctl.stop()
  }, [progreso, reducir])

  useMotionValueEvent(progreso, 'change', (p) => {
    setEta(Math.max(0, Math.ceil(ETA_MIN * (1 - p))))
    setPasadas(MAPA_SEG.paradas.filter((x) => p >= x.fraccion).length)
    setLlego(p >= 0.999)
  })

  return { progreso, eta, pasadas, llego }
}

export function Seguimiento({ onVolver }: Props) {
  const reducir = useReducedMotion() ?? false
  const { progreso, eta, pasadas, llego } = useRecorrido(reducir)
  const faltan = MAPA_SEG.paradas.length - pasadas
  const activo = llego ? 3 : 2

  return (
    <div className="pt-pantalla__cuerpo">
      <div className="pt-scroll">
        <header className="pt-head pt-head--nav">
          <motion.button type="button" className="pt-atras" onClick={onVolver} whileTap={{ scale: 0.92 }}>
            <IcoAtras /> Confirmación
          </motion.button>
          <p className="pt-eyebrow">
            <span className="pt-live" aria-hidden="true" /> En vivo · pedido {CODIGO_PEDIDO}
          </p>
          <h1 className="pt-h1">{llego ? '¡Llegó tu pedido!' : 'Tu pedido va en camino'}</h1>
        </header>

        <motion.div initial={reducir ? false : { opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...SPRING, delay: 0.1 }}>
          <MapaSeguimiento progreso={progreso} pasadas={pasadas} llego={llego} />
        </motion.div>

        <motion.section
          className={`pt-eta ${llego ? 'is-llego' : ''}`}
          initial={reducir ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 0.22 }}
          aria-live="polite"
        >
          <span className="pt-eta__ico" aria-hidden="true">
            <IcoCamion size={22} />
          </span>
          <div className="pt-eta__txt">
            <span className="pt-etiqueta">{llego ? 'Entregado' : 'Llega en'}</span>
            <strong className="pt-eta__min">{llego ? 'Ahora mismo' : `${eta} min`}</strong>
            <small>{llego ? 'Revisa y paga al recibir' : faltan > 0 ? `${faltan} ${faltan === 1 ? 'parada' : 'paradas'} antes de la tuya` : 'Eres la siguiente parada'}</small>
          </div>
          <span className="pt-eta__franja">{CICLO.entrega}</span>
        </motion.section>

        <motion.section
          className="pt-repartidor"
          initial={reducir ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 0.32 }}
          aria-label="Repartidor"
        >
          <span className="pt-repartidor__avatar" aria-hidden="true">
            {REPARTIDOR.iniciales}
          </span>
          <div className="pt-repartidor__info">
            <b>{REPARTIDOR.nombre}</b>
            <span>{REPARTIDOR.vehiculo}</span>
          </div>
          <div className="pt-repartidor__nota">
            <b>★ {REPARTIDOR.calificacion}</b>
            <span>{REPARTIDOR.entregas} entregas hoy</span>
          </div>
        </motion.section>

        <ol className="pt-pasos-seg" aria-label="Estado del pedido">
          {PASOS_SEGUIMIENTO.map((p, i) => {
            const estado = i < activo ? 'is-hecho' : i === activo ? 'is-activo' : ''
            return (
              <motion.li
                key={p}
                className={estado}
                initial={reducir ? false : { opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...SPRING, delay: 0.4 + i * 0.08 }}
                aria-current={i === activo ? 'step' : undefined}
              >
                <span className="pt-pasos-seg__punto" aria-hidden="true">
                  {i < activo || (llego && i === activo) ? '✓' : ''}
                </span>
                <span className="pt-pasos-seg__txt">{p}</span>
                <small>{i < activo ? 'Listo' : i === activo ? (llego ? 'Ahora' : 'En curso') : 'Próximo'}</small>
              </motion.li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
