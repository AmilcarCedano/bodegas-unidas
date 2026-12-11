import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { FEED_VIVO, type EventoVivo, type TipoActividad } from '../datos'

/* Actividad en tiempo real: cada pocos segundos entra un evento nuevo arriba. */

const VISIBLES = 4
const CADA_MS = 2800

interface Item extends EventoVivo {
  readonly id: number
}

const inicial = (): readonly Item[] => FEED_VIVO.slice(0, VISIBLES - 1).map((e, i) => ({ ...e, id: VISIBLES - 1 - i }))

const ETIQUETA: Readonly<Record<TipoActividad, string>> = {
  pedido: 'Pedido',
  ruta: 'Ruta',
  alerta: 'Alerta',
  pago: 'Pago',
}

function hace(i: number): string {
  if (i === 0) return 'ahora'
  return `hace ${i * 2} min`
}

export function FeedVivo() {
  const reducir = useReducedMotion()
  const [items, setItems] = useState<readonly Item[]>(inicial)

  useEffect(() => {
    if (reducir) return
    let siguiente = VISIBLES - 1
    let id = VISIBLES
    const t = window.setInterval(() => {
      const e = FEED_VIVO[siguiente % FEED_VIVO.length]
      siguiente += 1
      id += 1
      const nuevo: Item = { ...e, id }
      setItems((prev) => [nuevo, ...prev].slice(0, VISIBLES))
    }, CADA_MS)
    return () => window.clearInterval(t)
  }, [reducir])

  return (
    <section className="pt-feed" aria-labelledby="pt-feed-titulo">
      <div className="pt-vivo__cab">
        <h2 id="pt-feed-titulo" className="pt-h2">
          Actividad en vivo
        </h2>
        <span className="pt-feed__contador">{FEED_VIVO.length} eventos hoy</span>
      </div>
      <ul className="pt-feed__lista">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((it, i) => (
            <motion.li
              key={it.id}
              layout={!reducir}
              className={`pt-feed__item is-${it.tipo}`}
              initial={{ opacity: 0, y: -18, scale: 0.94, filter: 'blur(4px)' }}
              animate={{ opacity: 1 - i * 0.14, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            >
              <span className="pt-feed__ico" aria-hidden="true" />
              <span className="pt-feed__txt">
                <small>{ETIQUETA[it.tipo]}</small>
                {it.texto}
              </span>
              <time className="pt-feed__hora">{hace(i)}</time>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  )
}
