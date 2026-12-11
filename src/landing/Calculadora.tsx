import { AnimatePresence, motion, useSpring } from 'motion/react'
import { useEffect, useState, type CSSProperties } from 'react'
import { calcularPedido, PEDIDO_EJEMPLO, PRODUCTOS, type Cantidades } from '../data/catalogo'
import { asset, pct, soles } from '../lib/format'
import { track } from '../lib/tracking'
import { NumeroVivo, Revelar, Titular } from './anim'
import { irA } from './hooks'

/* Calculadora de ahorro con steppers + barras con resorte, y tabla de ejemplo. */

const MAX_UNIDADES = 30
const TABLA_IDS = ['P1', 'P2', 'P3'] as const
const INICIAL: Cantidades = Object.fromEntries(PRODUCTOS.map((p) => [p.id, PEDIDO_EJEMPLO[p.id] ?? 0]))

const limitar = (n: number) => Math.max(0, Math.min(MAX_UNIDADES, Math.round(n)))

function Barra({ etiqueta, valor, proporcion, tipo }: { readonly etiqueta: string; readonly valor: number; readonly proporcion: number; readonly tipo: 'habitual' | 'grupo' }) {
  const escala = useSpring(proporcion, { stiffness: 110, damping: 18 })
  useEffect(() => {
    escala.set(proporcion)
  }, [proporcion, escala])
  return (
    <div className="barra">
      <div className="barra__fila">
        <span>{etiqueta}</span>
        <b>
          <NumeroVivo valor={valor} formato={(n) => soles(n)} />
        </b>
      </div>
      <div className="barra__riel">
        <motion.span className={`barra__relleno barra__relleno--${tipo}`} style={{ scaleX: escala }} />
      </div>
    </div>
  )
}

function TablaEjemplo() {
  const base = calcularPedido(PEDIDO_EJEMPLO)
  return (
    <div className="tabla">
      <table>
        <caption>Ejemplo de ahorro por unidad</caption>
        <thead>
          <tr>
            <th scope="col">Producto</th>
            <th scope="col">Tu precio habitual</th>
            <th scope="col">Precio de grupo</th>
            <th scope="col">Ahorras</th>
          </tr>
        </thead>
        <tbody>
          {PRODUCTOS.filter((p) => (TABLA_IDS as readonly string[]).includes(p.id)).map((p) => (
            <tr key={p.id}>
              <th scope="row">{p.producto}</th>
              <td>{soles(p.precio_habitual)}</td>
              <td className="tabla__grupo">{soles(p.precio_grupo)}</td>
              <td className="tabla__ahorro">{soles(p.precio_habitual - p.precio_grupo)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Pedido 12 · 6 · 10</th>
            <td>{soles(base.habitual)}</td>
            <td className="tabla__grupo">{soles(base.total)}</td>
            <td className="tabla__ahorro">{soles(base.ahorro)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}

export function Calculadora() {
  const [cant, setCant] = useState<Cantidades>(INICIAL)
  const r = calcularPedido(cant)
  const cambiar = (id: string, n: number) => setCant((c) => ({ ...c, [id]: limitar(n) }))

  const quiero = () => {
    track('cta_click', { ubicacion: 'calculadora' })
    irA('unirme')
  }

  return (
    <section className="seccion calc" id="calculadora" aria-labelledby="calc-titulo">
      <div className="wrap">
        <Revelar>
          <p className="eyebrow">Haz la cuenta</p>
        </Revelar>
        <Titular id="calc-titulo" texto="Mueve tu pedido. Mira cuánto te quedas." className="seccion__titulo" />

        <div className="calc__grid">
          <Revelar className="calc__panel">
            <ul className="calc__lista">
              {PRODUCTOS.map((p) => {
                const q = cant[p.id] ?? 0
                return (
                  <li key={p.id} className={`calc__item ${q > 0 ? 'calc__item--activo' : ''}`}>
                    <img src={asset(p.img)} alt="" width={52} height={52} loading="lazy" />
                    <div className="calc__info">
                      <label htmlFor={`rango-${p.id}`}>{p.producto}</label>
                      <span>{soles(p.precio_grupo)} c/u</span>
                    </div>
                    <div className="stepper" role="group" aria-label={`Cantidad de ${p.corto}`}>
                      <button type="button" onClick={() => cambiar(p.id, q - 1)} aria-label={`Quitar ${p.corto}`} disabled={q === 0}>
                        −
                      </button>
                      <output aria-live="polite">{q}</output>
                      <button type="button" onClick={() => cambiar(p.id, q + 1)} aria-label={`Agregar ${p.corto}`} disabled={q === MAX_UNIDADES}>
                        +
                      </button>
                    </div>
                    <input
                        id={`rango-${p.id}`}
                        type="range"
                        className="calc__rango"
                        min={0}
                        max={MAX_UNIDADES}
                        value={q}
                        onChange={(e) => cambiar(p.id, Number(e.target.value))}
                        style={{ '--lleno': `${(q / MAX_UNIDADES) * 100}%` } as CSSProperties}
                      />
                  </li>
                )
              })}
            </ul>
            <button type="button" className="calc__reset" onClick={() => setCant(INICIAL)}>
              Restablecer pedido 12 · 6 · 10
            </button>
          </Revelar>

          <Revelar className="calc__resultado" retraso={0.1}>
            <p className="calc__label">Tu pedido con precio de grupo</p>
            <p className="calc__total" data-testid="calc-total">
              <NumeroVivo valor={r.total} formato={(n) => soles(n)} />
            </p>
            <div className="calc__ahorro">
              <span className="calc__ahorro-monto" data-testid="calc-ahorro">
                Ahorras <NumeroVivo valor={r.ahorro} formato={(n) => soles(n)} />
              </span>
              <span className="calc__pct" data-testid="calc-pct">
                −<NumeroVivo valor={r.pct} formato={(n) => pct(n)} />
              </span>
            </div>
            <div className="calc__barras">
              <Barra etiqueta="Tu precio habitual" valor={r.habitual} proporcion={r.habitual > 0 ? 1 : 0} tipo="habitual" />
              <Barra etiqueta="Precio de grupo" valor={r.total} proporcion={r.habitual > 0 ? r.total / r.habitual : 0} tipo="grupo" />
            </div>
            <ul className="calc__desglose" aria-label="Detalle del pedido">
              <AnimatePresence initial={false}>
                {r.lineas.map((l) => (
                  <motion.li
                    key={l.id}
                    layout
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span>
                      {l.corto} <small>×{l.q}</small>
                    </span>
                    <b>{soles(l.sub)}</b>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <p className="calc__nota">
              {r.unidades} unidades · el primer pedido va sin comisión
            </p>
            <button type="button" className="btn btn--blue btn--block" onClick={quiero}>
              Quiero este ahorro
            </button>
          </Revelar>
        </div>

        <Revelar retraso={0.05}>
          <TablaEjemplo />
        </Revelar>
      </div>
    </section>
  )
}
