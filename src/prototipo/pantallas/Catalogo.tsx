import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { AHORRO_MINIMO_PCT, CICLO, PRODUCTOS, type Cantidades, type ResumenPedido } from '../../data/catalogo'
import { asset, pct, soles } from '../../lib/format'
import { track } from '../../lib/tracking'
import { Contador, fmtSoles, IcoCarrito, IcoEscudo, IcoWhatsApp, Odometro, SPRING } from '../anim'

interface Props {
  readonly cant: Cantidades
  readonly resumen: ResumenPedido
  readonly rebote: number
  readonly onCambiar: (id: string, delta: number) => void
  readonly onEjemplo: () => void
  readonly onRevisar: () => void
  readonly onWhatsApp: () => void
}

const ESCALA_BARRA_PCT = 10

export function Catalogo({ cant, resumen, rebote, onCambiar, onEjemplo, onRevisar, onWhatsApp }: Props) {
  const reducir = useReducedMotion()
  const registrado = useRef(false)
  const [barra, animarBarra] = useAnimate<HTMLDivElement>()

  useEffect(() => {
    if (registrado.current) return
    registrado.current = true
    track('catalogo_view')
  }, [])

  useEffect(() => {
    if (rebote === 0 || reducir || !barra.current) return
    animarBarra(barra.current, { y: [0, -5, 0], scale: [1, 1.025, 1] }, { duration: 0.42, ease: 'easeOut' })
    const carrito = barra.current.querySelector('[data-carrito]')
    if (carrito) animarBarra(carrito, { scale: [1, 1.28, 0.94, 1], rotate: [0, -10, 6, 0] }, { duration: 0.5 })
  }, [rebote, reducir, animarBarra, barra])

  const supera = resumen.pct >= AHORRO_MINIMO_PCT
  const relleno = Math.min(resumen.pct / ESCALA_BARRA_PCT, 1)

  return (
    <div className="pt-pantalla__cuerpo">
      <div className="pt-scroll">
        <header className="pt-head">
          <motion.p className="pt-eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <span className="pt-live" aria-hidden="true" /> Semana {CICLO.semana} · {CICLO.zona}
          </motion.p>
          <motion.h1 className="pt-h1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, ...SPRING }}>
            Catálogo del ciclo{' '}
            <span className="pt-h1__sub">
              <span className="pt-h1__punto">·</span> cierre {CICLO.cierre}
            </span>
          </motion.h1>
          <motion.div className="pt-head__acciones" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <motion.button type="button" className="pt-link" data-demo="ejemplo" onClick={onEjemplo} whileTap={{ scale: 0.95 }}>
              Cargar pedido de ejemplo <span aria-hidden="true">→</span>
            </motion.button>
            <motion.button type="button" className="pt-wa-btn" data-demo="whatsapp" onClick={onWhatsApp} whileTap={{ scale: 0.95 }}>
              <IcoWhatsApp /> Pedir por WhatsApp
            </motion.button>
          </motion.div>
        </header>

        <ul className="pt-productos">
          {PRODUCTOS.map((p, i) => {
            const q = cant[p.id] ?? 0
            const ahorroPct = ((p.precio_habitual - p.precio_grupo) / p.precio_habitual) * 100
            return (
              <motion.li
                key={p.id}
                className={`pt-card ${q > 0 ? 'is-activa' : ''}`}
                initial={reducir ? false : { opacity: 0, y: 28, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ ...SPRING, delay: 0.12 + i * 0.065 }}
              >
                <AnimatePresence>
                  {q > 0 && (
                    <motion.span
                      className="pt-card__borde"
                      aria-hidden="true"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                    />
                  )}
                </AnimatePresence>
                <div className="pt-card__foto">
                  <img data-foto={p.id} src={asset(p.img)} alt="" width="84" height="84" loading="eager" />
                </div>
                <div className="pt-card__info">
                  <div className="pt-card__fila">
                    <h2 className="pt-card__nombre">{p.producto}</h2>
                    <span className="pt-chip-ahorro">−{pct(ahorroPct, 0)}</span>
                  </div>
                  <div className="pt-card__fila pt-card__fila--abajo">
                    <div className="pt-precio">
                      <b>{soles(p.precio_grupo)}</b>
                      <s aria-label={`Precio habitual ${soles(p.precio_habitual)}`}>{soles(p.precio_habitual)}</s>
                    </div>
                    <div className="pt-stepper" role="group" aria-label={`Cantidad de ${p.corto}`}>
                      <motion.button
                        type="button"
                        className="pt-stepper__btn"
                        onClick={() => onCambiar(p.id, -1)}
                        disabled={q === 0}
                        aria-label={`Quitar ${p.corto}`}
                        whileTap={{ scale: 0.82 }}
                      >
                        −
                      </motion.button>
                      <span className="pt-stepper__q">
                        <Odometro valor={q} />
                        <span className="sr-only">{q}</span>
                      </span>
                      <motion.button
                        type="button"
                        className="pt-stepper__btn pt-stepper__btn--mas"
                        onClick={() => onCambiar(p.id, 1)}
                        aria-label={`Agregar ${p.corto}`}
                        whileTap={{ scale: 0.82 }}
                      >
                        +
                      </motion.button>
                    </div>
                  </div>
                </div>
              </motion.li>
            )
          })}
        </ul>
        <p className="pt-nota-pie">Precios de grupo cerrados hasta el {CICLO.cierre}.</p>
      </div>

      <div className="pt-barra" ref={barra}>
        <div className={`pt-garantia ${supera ? 'is-ok' : ''}`}>
          <div className="pt-garantia__fila">
            <span>
              <IcoEscudo /> Ahorro garantizado {AHORRO_MINIMO_PCT} %
            </span>
            <b>{resumen.total > 0 ? pct(resumen.pct) : '—'}</b>
          </div>
          <div className="pt-garantia__pista">
            <motion.div className="pt-garantia__relleno" initial={false} animate={{ scaleX: relleno }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
            <span className="pt-garantia__meta" style={{ left: `${(AHORRO_MINIMO_PCT / ESCALA_BARRA_PCT) * 100}%` }} aria-hidden="true" />
          </div>
        </div>
        <div className="pt-barra__fila">
          <div className="pt-carrito" data-carrito aria-hidden="true">
            <IcoCarrito />
            <AnimatePresence>
              {resumen.unidades > 0 && (
                <motion.span className="pt-carrito__badge" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={SPRING}>
                  <motion.span
                    key={resumen.unidades}
                    className="pt-carrito__num"
                    initial={reducir ? false : { scale: 1.7, y: -3 }}
                    animate={{ scale: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 600, damping: 14 }}
                  >
                    {resumen.unidades}
                  </motion.span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <div className="pt-barra__totales">
            <span className="pt-barra__total">
              Total <Contador valor={resumen.total} formato={fmtSoles} duracion={0.6} />
            </span>
            <span className="pt-barra__ahorro">
              Ahorras <Contador valor={resumen.ahorro} formato={fmtSoles} duracion={0.6} />
            </span>
            <span className="sr-only" aria-live="polite">
              Total {soles(resumen.total)}. Ahorras {soles(resumen.ahorro)}.
            </span>
          </div>
          <motion.button
            type="button"
            className="pt-btn pt-btn--azul"
            data-demo="revisar"
            onClick={onRevisar}
            disabled={resumen.total <= 0}
            whileTap={resumen.total > 0 ? { scale: 0.94 } : undefined}
          >
            Revisar pedido
          </motion.button>
        </div>
      </div>
    </div>
  )
}
