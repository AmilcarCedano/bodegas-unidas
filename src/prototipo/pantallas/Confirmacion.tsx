import { motion, useReducedMotion } from 'motion/react'
import { useEffect } from 'react'
import { CICLO, type ResumenPedido } from '../../data/catalogo'
import { soles } from '../../lib/format'
import { IcoCamion, IcoCampana, SPRING } from '../anim'

interface Props {
  readonly resumen: ResumenPedido
  readonly onVolver: () => void
  readonly onSeguir: () => void
  readonly onConfeti: () => void
}

export const CODIGO_PEDIDO = 'B14'
const ETAPAS = ['Confirmado', 'Comprando en grupo', 'En ruta', 'Entregado'] as const

export function Confirmacion({ resumen, onVolver, onSeguir, onConfeti }: Props) {
  const reducir = useReducedMotion()
  // Sin guarda por ref: en StrictMode la limpieza cancela el primer timeout y el segundo dispara.
  useEffect(() => {
    const t = window.setTimeout(onConfeti, reducir ? 0 : 420)
    return () => window.clearTimeout(t)
  }, [onConfeti, reducir])

  return (
    <div className="pt-pantalla__cuerpo">
      <div className="pt-scroll pt-scroll--centro">
        <div className="pt-check">
          <motion.span
            className="pt-check__halo"
            aria-hidden="true"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={reducir ? { opacity: 0.5 } : { scale: [0.6, 1.5, 1.25], opacity: [0, 0.6, 0.35] }}
            transition={{ duration: 1.1, delay: 0.15 }}
          />
          <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
            <motion.circle
              cx="48"
              cy="48"
              r="44"
              fill="none"
              stroke="#2ec4b6"
              strokeWidth="4"
              initial={{ pathLength: reducir ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            <motion.path
              d="M30 49.5l12 12 24-26"
              fill="none"
              stroke="#f5f5f7"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reducir ? 1 : 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, delay: 0.5, ease: 'easeOut' }}
            />
          </svg>
        </div>

        <motion.h1 className="pt-h1 pt-h1--centro" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SPRING, delay: 0.55 }}>
          ¡Pedido confirmado!
        </motion.h1>
        <motion.p className="pt-codigo" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...SPRING, delay: 0.7 }}>
          Pedido <b>{CODIGO_PEDIDO}</b> · {soles(resumen.total)}
        </motion.p>

        <motion.div className="pt-timeline" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SPRING, delay: 0.8 }} aria-label="Seguimiento del pedido">
          <div className="pt-timeline__pista" aria-hidden="true">
            <motion.span className="pt-timeline__hecho" initial={{ scaleX: reducir ? 1 : 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: 1, ease: 'easeOut' }} />
            <motion.span
              className="pt-timeline__camion"
              initial={{ left: reducir ? '0%' : '-14%', opacity: reducir ? 1 : 0 }}
              animate={{ left: '0%', opacity: 1 }}
              transition={{ type: 'spring', stiffness: 70, damping: 14, delay: 1 }}
            >
              <IcoCamion size={22} />
            </motion.span>
          </div>
          <ol className="pt-timeline__etapas">
            {ETAPAS.map((e, i) => (
              <motion.li
                key={e}
                className={i === 0 ? 'is-hecho' : ''}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 + i * 0.12 }}
              >
                <span className="pt-timeline__punto" aria-hidden="true" />
                <span className="pt-timeline__nombre">{e}</span>
                <small>{i === 0 ? 'Ahora' : 'Próximo'}</small>
              </motion.li>
            ))}
          </ol>
        </motion.div>

        <motion.dl className="pt-ficha" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ ...SPRING, delay: 1.25 }}>
          <div>
            <dt>Entrega</dt>
            <dd>{CICLO.entrega}</dd>
          </div>
          <div>
            <dt>Pago</dt>
            <dd>Al recibir (efectivo o Yape)</dd>
          </div>
          <div>
            <dt>Comisión</dt>
            <dd>S/ 0 · primer pedido</dd>
          </div>
          <div>
            <dt>Estado</dt>
            <dd className="pt-verde">Confirmado ✓</dd>
          </div>
        </motion.dl>

        <motion.p className="pt-aviso-llegada" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.45 }}>
          <IcoCampana /> Te avisamos 1 h antes de llegar
        </motion.p>
      </div>
      <div className="pt-barra pt-barra--confirmar pt-barra--doble">
        <motion.button type="button" className="pt-btn pt-btn--gris pt-btn--grande" onClick={onVolver} whileTap={{ scale: 0.95 }}>
          Volver al inicio
        </motion.button>
        <motion.button
          type="button"
          className="pt-btn pt-btn--azul pt-btn--grande pt-shimmer"
          data-demo="seguir"
          onClick={onSeguir}
          whileTap={{ scale: 0.95 }}
          initial={reducir ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING, delay: 1.5 }}
        >
          Seguir mi pedido
        </motion.button>
      </div>
    </div>
  )
}
