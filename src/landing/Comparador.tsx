import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { soles } from '../lib/format'
import { Contador, EASE, Revelar, Titular } from './anim'
import { COMPARA, LISTA_GRUPO, LISTA_SOLO } from './datos'

/* "Antes / Con Bodegas Unidas": comparador deslizable (mouse, touch y teclado). */

const INICIO = 50
const PASO_TECLA = 5
const MIN = 4
const MAX = 96
const AHORRO = Math.round((COMPARA.solo.costo - COMPARA.grupo.costo) * 100) / 100

const limitar = (v: number): number => Math.min(MAX, Math.max(MIN, v))

function IconoReloj() {
  return (
    <svg className="compara__icono" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="26" r="17" />
      <path d="M20 4h8M24 4v5M38 12l3-3" />
      <path className="compara__aguja" d="M24 26V15" />
    </svg>
  )
}

function IconoTienda() {
  return (
    <svg className="compara__icono" viewBox="0 0 48 48" aria-hidden="true">
      <path d="M6 18 10 7h28l4 11M6 18h36M6 18c0 4 6 4 6 0 0 4 6 4 6 0 0 4 6 4 6 0 0 4 6 4 6 0 0 4 6 4 6 0" />
      <path d="M9 22v19h30V22M20 41V30h8v11" />
    </svg>
  )
}

function Panel({ tipo }: { readonly tipo: 'solo' | 'grupo' }) {
  const d = COMPARA[tipo]
  const lista = tipo === 'solo' ? LISTA_SOLO : LISTA_GRUPO
  return (
    <div className={`compara__panel compara__panel--${tipo}`}>
      <div className="compara__lado">
        <p className="compara__etiqueta">
          {tipo === 'solo' ? 'Antes' : 'Ahora'}
          <span className="compara__etiqueta-larga"> · {d.etiqueta}</span>
        </p>
        {tipo === 'solo' ? <IconoReloj /> : <IconoTienda />}
        <p className="compara__costo num">{soles(d.costo)}</p>
        <p className="compara__tiempo">
          <span className="num">{d.horas} h</span> {tipo === 'solo' ? 'de viaje al mercado' : 'fuera de tu bodega'}
        </p>
        <ul className="compara__lista">
          {lista.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function useDeslizador() {
  const pos = useMotionValue(INICIO)
  const [valor, setValor] = useState(INICIO)
  // Destino pedido (no el valor en plena animación) para que varias teclas seguidas sumen bien.
  const objetivo = useRef(INICIO)
  useMotionValueEvent(pos, 'change', (v) => setValor(Math.round(v)))
  const mover = (v: number, suave = false) => {
    pos.stop()
    objetivo.current = limitar(v)
    if (suave) animate(pos, objetivo.current, { duration: 0.5, ease: EASE })
    else pos.set(objetivo.current)
  }
  return { pos, valor, objetivo, mover }
}

export function Comparador() {
  const caja = useRef<HTMLDivElement>(null)
  const reducir = useReducedMotion()
  const enVista = useInView(caja, { once: true, margin: '0px 0px -25% 0px' })
  const { pos, valor, objetivo, mover } = useDeslizador()
  const arrastrando = useRef(false)
  const recorte = useTransform(pos, (v) => `inset(0 0 0 ${v}%)`)
  const xManija = useTransform(pos, (v) => `${v}%`)

  useEffect(() => {
    if (!enVista || reducir) return
    const c = animate(pos, [INICIO, 28, 72, INICIO], { duration: 2.4, ease: 'easeInOut', delay: 0.4 })
    return () => c.stop()
  }, [enVista, reducir, pos])

  const desdePuntero = (e: PointerEvent<HTMLDivElement>) => {
    const r = caja.current?.getBoundingClientRect()
    if (!r) return
    mover(((e.clientX - r.left) / r.width) * 100)
  }
  const bajar = (e: PointerEvent<HTMLDivElement>) => {
    arrastrando.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    desdePuntero(e)
  }
  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const actual = objetivo.current
    const mapa: Record<string, number> = {
      ArrowLeft: actual - PASO_TECLA,
      ArrowDown: actual - PASO_TECLA,
      ArrowRight: actual + PASO_TECLA,
      ArrowUp: actual + PASO_TECLA,
      Home: MIN,
      End: MAX,
    }
    if (!(e.key in mapa)) return
    e.preventDefault()
    mover(mapa[e.key], true)
  }

  return (
    <section className="seccion compara" id="antes-y-ahora" aria-labelledby="compara-titulo">
      <div className="wrap">
        <Revelar>
          <p className="eyebrow">Antes y ahora</p>
        </Revelar>
        <Titular id="compara-titulo" texto="La misma canasta. Otra semana." className="seccion__titulo" />
        <Revelar>
          <p className="seccion__bajada">Desliza para comparar el pedido de ejemplo: aceite, arroz y azúcar para una semana.</p>
        </Revelar>

        <Revelar y={60}>
          <div
            ref={caja}
            className="compara__caja"
            onPointerDown={bajar}
            onPointerMove={(e) => arrastrando.current && desdePuntero(e)}
            onPointerUp={() => (arrastrando.current = false)}
            onPointerCancel={() => (arrastrando.current = false)}
          >
            <Panel tipo="solo" />
            <motion.div className="compara__encima" style={{ clipPath: recorte }}>
              <Panel tipo="grupo" />
            </motion.div>
            <motion.div className="compara__guia" style={{ x: xManija }} aria-hidden="true">
              <span className="compara__linea" />
            </motion.div>
            <motion.div className="compara__guia" style={{ x: xManija }}>
              <div
                className="compara__manija"
                role="slider"
                tabIndex={0}
                aria-label="Comparar comprar solo con comprar en grupo"
                aria-valuemin={MIN}
                aria-valuemax={MAX}
                aria-valuenow={valor}
                aria-valuetext={`${100 - valor} % con Bodegas Unidas visible`}
                onKeyDown={teclas}
              >
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path d="M9 6 3 12l6 6M15 6l6 6-6 6" />
                </svg>
              </div>
            </motion.div>
          </div>
        </Revelar>

        <div className="compara__resultado">
          <Revelar className="compara__dato">
            <p className="compara__grande compara__grande--menta">
              <Contador valor={AHORRO} decimales={2} prefijo="S/ " />
            </p>
            <p>menos en cada pedido ({COMPARA.ahorroPct} %)</p>
          </Revelar>
          <Revelar className="compara__dato" retraso={0.1}>
            <p className="compara__grande">
              <Contador valor={COMPARA.solo.horas} prefijo="+" sufijo=" h" duracion={1.2} />
            </p>
            <p>con tu bodega abierta y vendiendo</p>
          </Revelar>
        </div>
      </div>
    </section>
  )
}
