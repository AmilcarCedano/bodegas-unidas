import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { SPRING } from './anim'
import { ORDEN, type Pantalla } from './useApp'

/* Columna izquierda (título + pasos sincronizados) y notas flotantes de la derecha. */

const PASOS: Readonly<Record<Pantalla, { readonly titulo: string; readonly desc: string }>> = {
  catalogo: { titulo: 'Catálogo del ciclo', desc: 'Elige con precio de grupo cerrado.' },
  pedido: { titulo: 'Tu pedido', desc: 'Total y ahorro claros antes de confirmar.' },
  confirmacion: { titulo: 'Confirmación', desc: 'Un toque y el pedido queda listo.' },
  seguimiento: { titulo: 'Seguimiento en vivo', desc: 'La furgoneta en el mapa, minuto a minuto.' },
  coordinador: { titulo: 'Panel del coordinador', desc: 'Agrupa, entrega y exporta la semana.' },
}

interface Nota {
  readonly titulo: string
  readonly texto: string
  readonly tono: 'azul' | 'mint'
}

const NOTAS: Readonly<Record<Pantalla, readonly Nota[]>> = {
  catalogo: [
    { titulo: 'También por WhatsApp', texto: 'Pide conversando y lo cargamos en tu carrito.', tono: 'mint' },
    { titulo: 'Precio de grupo cerrado', texto: 'No cambia hasta el cierre del viernes 6 p. m.', tono: 'azul' },
    { titulo: 'Ahorro calculado al instante', texto: 'Cada + actualiza total y ahorro en vivo.', tono: 'mint' },
  ],
  pedido: [
    { titulo: 'Un solo toque', texto: 'Sin formularios: “Sí, confirmo” y listo.', tono: 'azul' },
    { titulo: 'Ahorro en soles y en %', texto: '(Σ habitual − Σ grupo) ÷ Σ habitual.', tono: 'mint' },
    { titulo: 'Te devolvemos la diferencia', texto: 'Si el ahorro bajara de 5 %, lo cubrimos.', tono: 'mint' },
  ],
  confirmacion: [
    { titulo: 'Pagas al recibir', texto: 'Efectivo o Yape, el sábado en tu bodega.', tono: 'azul' },
    { titulo: 'Primer pedido sin comisión', texto: 'S/ 0 para que pruebes sin riesgo.', tono: 'mint' },
    { titulo: 'Te avisamos 1 h antes', texto: 'Seguimiento de Confirmado a Entregado.', tono: 'azul' },
  ],
  seguimiento: [
    { titulo: 'Mapa en vivo', texto: 'Ves la furgoneta y las paradas antes de la tuya.', tono: 'azul' },
    { titulo: 'Hora de llegada exacta', texto: 'La cuenta baja sola hasta que llega.', tono: 'mint' },
    { titulo: 'Repartidor con nombre', texto: 'Sabes quién llega y en qué vehículo.', tono: 'azul' },
  ],
  coordinador: [
    { titulo: 'Ruta y actividad en vivo', texto: 'Las 13 bodegas en el mapa; B06 resalta en rojo.', tono: 'azul' },
    { titulo: 'Exporta a Excel', texto: 'Un CSV con los 13 pedidos de la semana.', tono: 'azul' },
    { titulo: 'Sin pérdida en la S7', texto: 'Comisión S/ 83.04 frente a un costo de S/ 76.', tono: 'mint' },
  ],
}

export function ColumnaPasos({ pantalla, children }: { readonly pantalla: Pantalla; readonly children: ReactNode }) {
  const reducir = useReducedMotion()
  const activo = ORDEN.indexOf(pantalla)
  return (
    <motion.div
      className="pt-col"
      initial={reducir ? false : { opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ ...SPRING, delay: 0.35 }}
    >
      <p className="pt-col__eyebrow">Prototipo navegable · app para bodegas</p>
      <h1 className="pt-col__titulo">El pedido del sábado, en cinco pantallas.</h1>
      <ol className="pt-pasos">
        {ORDEN.map((p, i) => {
          const estado = i === activo ? 'is-activo' : i < activo ? 'is-hecho' : ''
          return (
            <li key={p} className={`pt-paso ${estado}`} aria-current={i === activo ? 'step' : undefined}>
              {i === activo && <motion.span layoutId="pt-paso-fondo" className="pt-paso__fondo" transition={SPRING} />}
              <span className="pt-paso__num">{i < activo ? '✓' : i + 1}</span>
              <span className="pt-paso__txt">
                <b>{PASOS[p].titulo}</b>
                <small>{PASOS[p].desc}</small>
              </span>
            </li>
          )
        })}
      </ol>
      {children}
    </motion.div>
  )
}

export function NotasFlotantes({ pantalla }: { readonly pantalla: Pantalla }) {
  const reducir = useReducedMotion()
  return (
    <div className="pt-notas" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.ul key={pantalla} className="pt-notas__lista" initial="oculto" animate="visible" exit="salida">
          {NOTAS[pantalla].map((n, i) => (
            <motion.li
              key={n.titulo}
              className={`pt-nota pt-nota--${n.tono}`}
              variants={{
                oculto: reducir ? { opacity: 0 } : { opacity: 0, x: 40, scale: 0.94 },
                visible: { opacity: 1, x: 0, scale: 1, transition: { ...SPRING, delay: 0.25 + i * 0.12 } },
                salida: { opacity: 0, x: 24, transition: { duration: 0.18, delay: i * 0.03 } },
              }}
            >
              <motion.div
                className="pt-nota__flota"
                animate={reducir ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4 + i * 0.7, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
              >
                <span className="pt-nota__conector" aria-hidden="true">
                  <i />
                </span>
                <b>{n.titulo}</b>
                <span>{n.texto}</span>
              </motion.div>
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </div>
  )
}
