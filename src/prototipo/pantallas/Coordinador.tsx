import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { COORDINADOR, PEDIDOS_SEMANA, SEMANAS, type EstadoPedido } from '../../data/demo'
import { soles } from '../../lib/format'
import { descargarCsv } from '../../lib/tracking'
import { FeedVivo } from './FeedVivo'
import { MapaVivo } from './MapaVivo'
import '../vivo.css'
import { Anillo, Contador, fmtEntero, fmtResultado, fmtSoles, fmtSolesEntero, IcoDescarga, SPRING } from '../anim'

type Filtro = 'todas' | 'monserrate' | 'merced' | 'incompletos'

const FILTROS: readonly { readonly id: Filtro; readonly texto: string }[] = [
  { id: 'todas', texto: 'Todas' },
  { id: 'monserrate', texto: 'Monserrate' },
  { id: 'merced', texto: 'La Merced' },
  { id: 'incompletos', texto: 'Incompletos' },
]

const CLASE_ESTADO: Readonly<Record<EstadoPedido, string>> = {
  Entregado: 'is-entregado',
  Incompleto: 'is-incompleto',
  Pendiente: 'is-pendiente',
}

const TOAST_MS = 2600
const MAX_GRAFICO = 90

const filtrar = (f: Filtro) =>
  PEDIDOS_SEMANA.filter((p) =>
    f === 'todas' ? true : f === 'monserrate' ? p.zona === 'Monserrate' : f === 'merced' ? p.zona === 'La Merced' : p.estado === 'Incompleto',
  )

export function exportarPedidosCsv(): void {
  const cabecera = ['bodega', 'zona', 'productos', 'monto_soles', 'estado']
  const filas = PEDIDOS_SEMANA.map((p) => [p.codigo, p.zona, p.productos, p.monto, p.estado])
  descargarCsv(`pedidos_semana${COORDINADOR.semana}.csv`, [cabecera, ...filas])
}

export function Coordinador() {
  const reducir = useReducedMotion()
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [toast, setToast] = useState(0)
  const filas = useMemo(() => filtrar(filtro), [filtro])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(0), TOAST_MS)
    return () => window.clearTimeout(t)
  }, [toast])

  const exportar = () => {
    exportarPedidosCsv()
    setToast(Date.now())
  }

  const entrada = (i: number) => ({
    initial: reducir ? false : ({ opacity: 0, y: 18, scale: 0.96 } as const),
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { ...SPRING, delay: 0.08 + i * 0.08 },
  })

  return (
    <div className="pt-pantalla__cuerpo">
      <div className="pt-scroll">
        <header className="pt-head">
          <p className="pt-eyebrow">
            <span className="pt-live" aria-hidden="true" /> Ciclo en curso
          </p>
          <h1 className="pt-h1">Panel del coordinador</h1>
        </header>

        <div className="pt-kpis">
          <motion.div className="pt-kpi pt-kpi--semana" {...entrada(0)}>
            <span className="pt-kpi__etq">Ciclo</span>
            <b className="pt-kpi__val">
              Semana {COORDINADOR.semana} · {COORDINADOR.zonas} zonas
            </b>
          </motion.div>
          <motion.div className="pt-kpi" {...entrada(1)}>
            <span className="pt-kpi__etq">Pedidos confirmados</span>
            <b className="pt-kpi__val">
              <Contador valor={COORDINADOR.pedidos} formato={fmtEntero} retraso={0.2} />
            </b>
          </motion.div>
          <motion.div className="pt-kpi" {...entrada(2)}>
            <span className="pt-kpi__etq">Monto agrupado</span>
            <b className="pt-kpi__val">
              <Contador valor={COORDINADOR.monto} formato={fmtSolesEntero} retraso={0.3} duracion={1.4} />
            </b>
          </motion.div>
          <motion.div className="pt-kpi pt-kpi--dona" {...entrada(3)}>
            <span className="pt-kpi__etq">Entregas completas</span>
            <div className="pt-kpi__dona">
              <Anillo fraccion={COORDINADOR.entregasCompletas / COORDINADOR.pedidos} tam={40} grosor={6} retraso={0.5} />
              <b className="pt-kpi__val">
                <Contador valor={COORDINADOR.entregasCompletas} formato={fmtEntero} retraso={0.4} /> / {COORDINADOR.pedidos}
              </b>
            </div>
          </motion.div>
          <motion.div className="pt-kpi" {...entrada(4)}>
            <span className="pt-kpi__etq">Comisión del ciclo</span>
            <b className="pt-kpi__val">
              <Contador valor={COORDINADOR.comision} formato={fmtSoles} retraso={0.5} duracion={1.4} />
            </b>
          </motion.div>
          <motion.div className="pt-kpi pt-kpi--ancho" {...entrada(5)}>
            <div className="pt-kpi__cab">
              <div>
                <span className="pt-kpi__etq">Resultado vs costo ({soles(COORDINADOR.costo, 0)})</span>
                <b className="pt-kpi__val pt-verde">
                  <Contador valor={COORDINADOR.resultado} formato={fmtResultado} retraso={0.6} duracion={1.4} />
                </b>
              </div>
              <span className="pt-leyenda">
                <i className="pt-leyenda__com" /> Comisión <i className="pt-leyenda__costo" /> Costo
              </span>
            </div>
            <div className="pt-grafico" role="img" aria-label="Comisión vs costo por semana: S4 34.60 vs 38; S5 27.68 vs 76; S6 55.36 vs 76; S7 83.04 vs 76, sin pérdida.">
              {SEMANAS.map((s, i) => {
                const gana = s.comision >= s.costo
                return (
                  <div key={s.semana} className={`pt-grafico__grupo ${gana ? 'is-gana' : ''}`}>
                    <div className="pt-grafico__barras">
                      <motion.span
                        className="pt-grafico__com"
                        style={{ height: `${(s.comision / MAX_GRAFICO) * 100}%` }}
                        initial={{ scaleY: reducir ? 1 : 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.7 + i * 0.12 }}
                      >
                        {gana && <em>{s.comision.toFixed(2)}</em>}
                      </motion.span>
                      <motion.span
                        className="pt-grafico__costo"
                        style={{ height: `${(s.costo / MAX_GRAFICO) * 100}%` }}
                        initial={{ scaleY: reducir ? 1 : 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{ type: 'spring', stiffness: 120, damping: 16, delay: 0.76 + i * 0.12 }}
                      />
                    </div>
                    <span className="pt-grafico__etq">{s.semana}</span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>

        <motion.div {...entrada(6)}>
          <MapaVivo />
        </motion.div>
        <motion.div {...entrada(7)}>
          <FeedVivo />
        </motion.div>

        <section className="pt-tabla-bloque" aria-labelledby="pt-tabla-titulo">
          <div className="pt-tabla-cab">
            <h2 id="pt-tabla-titulo" className="pt-h2">
              Pedidos por bodega
            </h2>
            <motion.button type="button" className="pt-btn pt-btn--azul pt-btn--chico" onClick={exportar} whileTap={{ scale: 0.93 }}>
              <IcoDescarga /> Exportar CSV
            </motion.button>
          </div>

          <LayoutGroup id="pt-filtros">
            <div className="pt-chips" role="tablist" aria-label="Filtrar pedidos">
              {FILTROS.map((f) => (
                <motion.button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={filtro === f.id}
                  data-demo={`chip-${f.id}`}
                  className={`pt-chip ${filtro === f.id ? 'is-activo' : ''}`}
                  onClick={() => setFiltro(f.id)}
                  whileTap={{ scale: 0.92 }}
                >
                  {filtro === f.id && <motion.span layoutId="pt-chip-fondo" className="pt-chip__fondo" transition={SPRING} />}
                  <span className="pt-chip__txt">{f.texto}</span>
                </motion.button>
              ))}
            </div>
          </LayoutGroup>

          <table className="pt-tabla">
            <thead>
              <tr>
                <th scope="col">Bodega</th>
                <th scope="col" className="pt-der">
                  Monto
                </th>
                <th scope="col" className="pt-der">
                  Estado
                </th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={true} mode="popLayout">
                {filas.map((p, i) => (
                  <motion.tr
                    key={p.codigo}
                    layout={!reducir}
                    initial={reducir ? false : { opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ ...SPRING, delay: Math.min(i, 12) * 0.035 }}
                  >
                    <td>
                      <b className="pt-tabla__cod">{p.codigo}</b> <span className="pt-tabla__zona">{p.zona}</span>
                      <span className="pt-tabla__prod">{p.productos}</span>
                    </td>
                    <td className="pt-der pt-tabla__monto">{fmtSolesEntero(p.monto)}</td>
                    <td className="pt-der">
                      <span className={`pt-estado ${CLASE_ESTADO[p.estado]}`}>{p.estado}</span>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
          <p className="pt-tabla__pie">
            {filas.length} de {PEDIDOS_SEMANA.length} pedidos · total {fmtSolesEntero(filas.reduce((s, p) => s + p.monto, 0))}
          </p>
        </section>
      </div>

      <AnimatePresence>
        {toast > 0 && (
          <motion.div
            key={toast}
            className="pt-toast"
            role="status"
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={SPRING}
          >
            CSV descargado ✓
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
