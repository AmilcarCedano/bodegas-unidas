import { motion, useReducedMotion } from 'motion/react'
import { AHORRO_MINIMO_PCT, CICLO, type ResumenPedido } from '../../data/catalogo'
import { asset, pct, soles } from '../../lib/format'
import { Anillo, Contador, fmtPct, fmtSoles, IcoAtras, SPRING } from '../anim'

interface Props {
  readonly resumen: ResumenPedido
  readonly onVolver: () => void
  readonly onConfirmar: () => void
}

const ESCALA_ANILLO_PCT = 10

export function TuPedido({ resumen, onVolver, onConfirmar }: Props) {
  const reducir = useReducedMotion()
  const vacio = resumen.total <= 0

  return (
    <div className="pt-pantalla__cuerpo">
      <div className="pt-scroll">
        <header className="pt-head pt-head--nav">
          <motion.button type="button" className="pt-atras" onClick={onVolver} whileTap={{ scale: 0.92 }}>
            <IcoAtras /> Catálogo
          </motion.button>
          <h1 className="pt-h1">Tu pedido</h1>
          <p className="pt-sub">Entrega el {CICLO.entrega}</p>
        </header>

        {vacio ? (
          <p className="pt-vacio">Aún no agregas productos.</p>
        ) : (
          <>
            <motion.section
              className="pt-resumen"
              initial={reducir ? false : { opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...SPRING, delay: 0.08 }}
              aria-label="Resumen del pedido"
            >
              <Anillo fraccion={resumen.pct / ESCALA_ANILLO_PCT} tam={118} grosor={11} marca={AHORRO_MINIMO_PCT / ESCALA_ANILLO_PCT} retraso={0.35}>
                <b className="pt-anillo__valor">
                  <Contador valor={resumen.pct} formato={fmtPct} retraso={0.3} duracion={1.4} />
                </b>
                <small>de ahorro</small>
              </Anillo>
              <div className="pt-resumen__textos">
                <span className="pt-etiqueta">Total</span>
                <strong className="pt-total-grande">
                  <Contador valor={resumen.total} formato={fmtSoles} retraso={0.15} duracion={1.3} />
                </strong>
                <span className="pt-verde">
                  Ahorras <Contador valor={resumen.ahorro} formato={fmtSoles} retraso={0.3} duracion={1.3} />
                </span>
                <s className="pt-tachado">{soles(resumen.habitual)} precio habitual</s>
                <span className="sr-only" aria-live="polite">
                  Total {soles(resumen.total)}. Ahorras {soles(resumen.ahorro)}, {pct(resumen.pct)}.
                </span>
              </div>
            </motion.section>

            {resumen.pct < AHORRO_MINIMO_PCT && (
              <motion.p className="pt-aviso" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                Te devolvemos la diferencia hasta {AHORRO_MINIMO_PCT} %
              </motion.p>
            )}

            <ul className="pt-lineas">
              {resumen.lineas.map((l, i) => (
                <motion.li
                  key={l.id}
                  className="pt-linea"
                  initial={reducir ? false : { opacity: 0, x: 26 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ ...SPRING, delay: 0.25 + i * 0.09 }}
                >
                  <img src={asset(l.img)} alt="" width="52" height="52" />
                  <div className="pt-linea__info">
                    <b>{l.producto}</b>
                    <span>
                      {l.q} × {soles(l.precio_grupo)}
                    </span>
                  </div>
                  <div className="pt-linea__sub">
                    <b>{soles(l.sub)}</b>
                    <s>{soles(l.subHabitual)}</s>
                  </div>
                </motion.li>
              ))}
            </ul>

            <motion.dl className="pt-ficha pt-ficha--compacta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
              <div>
                <dt>Ahorro</dt>
                <dd className="pt-verde">
                  {soles(resumen.ahorro)} ({pct(resumen.pct)})
                </dd>
              </div>
              <div>
                <dt>Comisión</dt>
                <dd>S/ 0 · primer pedido</dd>
              </div>
              <div>
                <dt>Pago</dt>
                <dd>Al recibir</dd>
              </div>
            </motion.dl>
          </>
        )}
      </div>

      <div className="pt-barra pt-barra--confirmar">
        <motion.button
          type="button"
          className="pt-btn pt-btn--azul pt-btn--grande pt-shimmer"
          data-demo="confirmar"
          onClick={onConfirmar}
          disabled={vacio}
          whileHover={vacio ? undefined : { scale: 1.015 }}
          whileTap={vacio ? undefined : { scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 500, damping: 18 }}
        >
          Sí, confirmo
        </motion.button>
        <p className="pt-barra__nota">Un solo toque · pagas al recibir</p>
      </div>
    </div>
  )
}
