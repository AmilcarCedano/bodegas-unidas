import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react'
import type { ReactNode } from 'react'
import { PRODUCTOS } from '../data/catalogo'
import { asset, soles } from '../lib/format'

/* Dos filas infinitas en sentidos opuestos (CSS, solo transform) que se inclinan con la velocidad del scroll. */

const SKEW_MAX = 9
const VELOCIDAD_TOPE = 2600

const FRASES = ['Precio de grupo', 'Entrega 48 h', 'Pagas al recibir', '−7.4 %', 'Sin cerrar tu bodega', 'Compra como cadena']

function Fila({ inversa, children }: { readonly inversa?: boolean; readonly children: ReactNode }) {
  return (
    <div className={`marquesina__fila ${inversa ? 'marquesina__fila--inversa' : ''}`}>
      <div className="marquesina__pista">
        <div className="marquesina__grupo">{children}</div>
        <div className="marquesina__grupo" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}

export function Marquesina() {
  const reducir = useReducedMotion()
  const { scrollY } = useScroll()
  const velocidad = useSpring(useVelocity(scrollY), { stiffness: 260, damping: 40 })
  const skewX = useTransform(velocidad, [-VELOCIDAD_TOPE, 0, VELOCIDAD_TOPE], reducir ? [0, 0, 0] : [SKEW_MAX, 0, -SKEW_MAX])
  return (
    <section className="marquesina" aria-label="Productos y ventajas del pedido conjunto">
      <motion.div className="marquesina__inclina" style={{ skewX }}>
        <Fila>
          {PRODUCTOS.map((p) => (
            <span key={p.id} className="marquesina__producto">
              <img src={asset(p.img)} alt="" width={56} height={56} loading="lazy" decoding="async" />
              <span>{p.producto}</span>
              <b>{soles(p.precio_grupo)}</b>
            </span>
          ))}
        </Fila>
        <Fila inversa>
          {FRASES.map((f) => (
            <span key={f} className={`marquesina__frase ${f.startsWith('−') ? 'marquesina__frase--ahorro' : ''}`}>
              {f}
              <i aria-hidden="true">✦</i>
            </span>
          ))}
        </Fila>
      </motion.div>
    </section>
  )
}
