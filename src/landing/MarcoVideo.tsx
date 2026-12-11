import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { CICLO } from '../data/catalogo'
import { useMedia } from './hooks'
import { VideoDiferido } from './VideoDiferido'

/* Marco de video que crece con clip-path al hacer scroll, con el eslogan encima. */

export function MarcoVideo() {
  const ref = useRef<HTMLElement>(null)
  const reducir = useReducedMotion()
  const ancho = useMedia('(min-width: 700px)')
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const inicio = ancho ? 'inset(14% 18% 14% 18% round 28px)' : 'inset(22% 6% 22% 6% round 28px)'
  const fin = 'inset(2% 1.5% 2% 1.5% round 22px)'
  const recorte = useTransform(scrollYProgress, [0, 0.55], reducir ? [fin, fin] : [inicio, fin])
  const escalaVideo = useTransform(scrollYProgress, [0, 0.55], [reducir ? 1 : 1.25, 1])
  const opacidadTexto = useTransform(scrollYProgress, [0.35, 0.6], [reducir ? 1 : 0, 1])
  const yTexto = useTransform(scrollYProgress, [0.35, 0.6], [reducir ? 0 : 50, 0])
  const opacidadIntro = useTransform(scrollYProgress, [0, 0.25], [1, reducir ? 1 : 0])

  return (
    <section className="marco" ref={ref} aria-labelledby="marco-eslogan">
      <div className="marco__fijo">
        <motion.p className="marco__intro" style={{ opacity: opacidadIntro }}>
          Del proveedor a tu puerta, cada sábado.
        </motion.p>
        <motion.div className="marco__ventana" style={{ clipPath: recorte }}>
          <motion.div className="marco__media" style={{ scale: escalaVideo }}>
            <VideoDiferido src="video/reparto.mp4" poster="img/reparto-poster.webp" />
          </motion.div>
          <div className="marco__velo" aria-hidden="true" />
          <motion.div className="marco__texto" style={{ opacity: opacidadTexto, y: yTexto }}>
            <h2 id="marco-eslogan">Compra como cadena, vende como bodega de barrio.</h2>
            <p>
              Entrega el {CICLO.entrega} · Pagas al recibir
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
