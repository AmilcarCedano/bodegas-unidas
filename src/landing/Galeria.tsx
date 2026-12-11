import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { CICLO, PRODUCTOS, type Producto } from '../data/catalogo'
import { asset, soles } from '../lib/format'
import { Titular } from './anim'
import { VideoDiferido } from './VideoDiferido'

/* Galería horizontal: al bajar, las tarjetas se desplazan de lado dentro de una sección fija. */

const descuento = (p: Producto): number => Math.round((1 - p.precio_grupo / p.precio_habitual) * 100)

function Tarjeta({ p, i }: { readonly p: Producto; readonly i: number }) {
  return (
    <article className="prod">
      <div className="prod__plinto">
        <span className="prod__luz" aria-hidden="true" />
        <img src={asset(p.img)} alt={p.producto} width={640} height={640} loading="lazy" />
        <span className="prod__chip">−{descuento(p)} %</span>
      </div>
      <div className="prod__info">
        <p className="prod__indice">0{i + 1}</p>
        <h3>{p.producto}</h3>
        <p className="prod__precios">
          <span className="prod__grupo">{soles(p.precio_grupo)}</span>
          <s className="prod__habitual">
            <span className="sr-only">Precio habitual </span>
            {soles(p.precio_habitual)}
          </s>
        </p>
        <p className="prod__nota">Precio de grupo · cerrado antes de pedir</p>
      </div>
    </article>
  )
}

function TarjetaVideo() {
  return (
    <article className="prod prod--video">
      <VideoDiferido className="prod__video" src="video/productos.mp4" poster="img/productos-poster.webp" />
      <div className="prod__video-txt">
        <p className="eyebrow">Semana {CICLO.semana}</p>
        <h3>Seis productos. Un solo pedido de zona.</h3>
        <p>Desliza para ver el precio de grupo de cada uno.</p>
      </div>
    </article>
  )
}

export function Galeria() {
  const seccion = useRef<HTMLElement>(null)
  const pista = useRef<HTMLDivElement>(null)
  const reducir = useReducedMotion()
  const [distancia, setDistancia] = useState(0)
  const { scrollYProgress } = useScroll({ target: seccion, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0.04, 0.96], [0, -distancia])

  useEffect(() => {
    const el = pista.current
    if (!el) return
    const medir = () => setDistancia(Math.max(0, el.scrollWidth - window.innerWidth))
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    window.addEventListener('resize', medir)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', medir)
    }
  }, [])

  const cabecera = (
    <div className="wrap galeria__cabecera">
      <p className="eyebrow">El catálogo del ciclo</p>
      <Titular id="galeria-titulo" texto="Lo que más rota, a precio de cadena." className="seccion__titulo" />
    </div>
  )

  if (reducir) {
    return (
      <section className="galeria galeria--simple" aria-labelledby="galeria-titulo">
        {cabecera}
        <div className="galeria__pista galeria__pista--nativa">
          <TarjetaVideo />
          {PRODUCTOS.map((p, i) => (
            <Tarjeta key={p.id} p={p} i={i} />
          ))}
        </div>
      </section>
    )
  }

  return (
    <section
      className="galeria"
      ref={seccion}
      aria-labelledby="galeria-titulo"
      style={{ height: `calc(100svh + ${distancia}px)` }}
    >
      <div className="galeria__fijo">
        {cabecera}
        <motion.div className="galeria__pista" ref={pista} style={{ x }}>
          <TarjetaVideo />
          {PRODUCTOS.map((p, i) => (
            <Tarjeta key={p.id} p={p} i={i} />
          ))}
        </motion.div>
        <div className="galeria__barra" aria-hidden="true">
          <motion.span style={{ scaleX: scrollYProgress }} />
        </div>
      </div>
    </section>
  )
}
