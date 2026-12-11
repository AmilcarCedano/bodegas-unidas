import { motion, useReducedMotion, useSpring } from 'motion/react'
import { useRef, type PointerEvent, type ReactNode } from 'react'
import { METRICAS_PILOTO } from '../data/demo'
import { asset } from '../lib/format'
import { Contador, Revelar, Titular } from './anim'
import { useMedia } from './hooks'

/* Bento de beneficios con inclinación 3D + spotlight, y banda de métricas. */

const INCLINACION = 9

function TarjetaTilt({ children, className = '', retraso = 0 }: { readonly children: ReactNode; readonly className?: string; readonly retraso?: number }) {
  const ref = useRef<HTMLElement>(null)
  const fino = useMedia('(hover: hover) and (pointer: fine)')
  const reducir = useReducedMotion()
  const rx = useSpring(0, { stiffness: 180, damping: 18 })
  const ry = useSpring(0, { stiffness: 180, damping: 18 })

  const mover = (e: PointerEvent<HTMLElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
    if (!fino || reducir) return
    ry.set((px - 0.5) * INCLINACION * 2)
    rx.set((0.5 - py) * INCLINACION * 2)
  }
  const salir = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.article
      ref={ref}
      className={`bento__card ${className}`}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      onPointerMove={mover}
      onPointerLeave={salir}
      initial={reducir ? false : { opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, delay: retraso, ease: [0.16, 1, 0.3, 1] }}
    >
      <span className="bento__luz" aria-hidden="true" />
      {children}
    </motion.article>
  )
}

export function Beneficios() {
  return (
    <section className="seccion" id="beneficios" aria-labelledby="beneficios-titulo">
      <div className="wrap">
        <Revelar>
          <p className="eyebrow">Por qué unirte</p>
        </Revelar>
        <Titular id="beneficios-titulo" texto="Tres promesas. Ninguna letra chica." className="seccion__titulo" />

        <div className="bento">
          <TarjetaTilt className="bento__card--ahorro">
            <p className="bento__num bento__num--menta">
              <span className="bento__prefijo">≥</span>
              <Contador valor={5} sufijo=" %" duracion={1.4} />
            </p>
            <h3>Ahorro garantizado ≥ 5 %</h3>
            <p>Si no ahorras al menos 5 % frente a tu última compra, te devolvemos la diferencia.</p>
          </TarjetaTilt>

          <TarjetaTilt className="bento__card--foto" retraso={0.1}>
            <img src={asset('img/hero-bodega.webp')} alt="Bodega de barrio iluminada de noche" loading="lazy" />
            <span className="bento__foto-txt">Tu bodega sigue abierta. Nosotros hacemos la compra.</span>
          </TarjetaTilt>

          <TarjetaTilt retraso={0.15}>
            <p className="bento__num">
              <Contador valor={0} prefijo="S/ " duracion={0.6} />
            </p>
            <h3>Pagas al recibir</h3>
            <p>Sin adelantos; cada bodega paga solo lo suyo.</p>
          </TarjetaTilt>

          <TarjetaTilt retraso={0.25}>
            <p className="bento__num">
              <Contador valor={48} sufijo=" h" />
            </p>
            <h3>Entrega en 48 h</h3>
            <p>En tu bodega, sin cerrar la tienda.</p>
          </TarjetaTilt>
        </div>
      </div>
    </section>
  )
}

export function Metricas() {
  return (
    <section className="metricas" aria-label="Resultados del piloto">
      <div className="wrap metricas__grid">
        {METRICAS_PILOTO.map((m, i) => (
          <Revelar key={m.etiqueta} retraso={i * 0.08} className="metricas__item">
            <p className={`metricas__valor ${m.etiqueta.includes('ahorro') ? 'metricas__valor--menta' : ''}`}>
              <Contador valor={m.valor} sufijo={m.sufijo} decimales={'decimales' in m ? m.decimales : 0} />
            </p>
            <p className="metricas__etiqueta">{m.etiqueta}</p>
          </Revelar>
        ))}
      </div>
    </section>
  )
}
