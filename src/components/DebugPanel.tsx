import { motion } from 'motion/react'
import { useState } from 'react'
import { borrarEventos, exportarEventos, leerEventos } from '../lib/tracking'
import './shared.css'

/* Panel oculto: se abre con ?debug=1 en la URL. */
export function DebugPanel({ onCerrar }: { readonly onCerrar: () => void }) {
  const [, setVersion] = useState(0)
  const eventos = leerEventos()
  const conteo = eventos.reduce<Record<string, number>>((acc, e) => ({ ...acc, [e.evento]: (acc[e.evento] ?? 0) + 1 }), {})
  const n = (k: string) => conteo[k] ?? 0
  const tasa = (a: number, b: number) => (b ? Math.round((a / b) * 100) + ' %' : '—')
  const visitas = n('landing_view')
  const embudo = [
    { etapa: 'Visitas a la landing', n: visitas, tasa: '—' },
    { etapa: 'Clics en el CTA', n: n('cta_click'), tasa: tasa(n('cta_click'), visitas) },
    { etapa: 'Formularios enviados', n: n('form_submit'), tasa: tasa(n('form_submit'), visitas) },
    { etapa: 'Pedidos confirmados', n: n('pedido_confirmado'), tasa: tasa(n('pedido_confirmado'), n('form_submit')) + ' de form.' },
  ]
  const max = Math.max(1, ...embudo.map((f) => f.n))

  return (
    <motion.div className="debug" role="dialog" aria-modal="true" aria-label="Panel de eventos" onClick={(e) => e.target === e.currentTarget && onCerrar()} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <motion.div className="debug__box" initial={{ y: 30, scale: 0.96 }} animate={{ y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 28 }}>
        <h2>Eventos registrados</h2>
        <p>Total: {eventos.length} eventos en este navegador.</p>
        <table>
          <thead>
            <tr><th>Embudo</th><th className="num">N</th><th className="num">Tasa</th></tr>
          </thead>
          <tbody>
            {embudo.map((f, i) => (
              <tr key={f.etapa}>
                <td>
                  {f.etapa}
                  <motion.div className="bar" style={{ width: `${(f.n / max) * 100}%` }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.15 + i * 0.1, duration: 0.8 }} />
                </td>
                <td className="num">{f.n}</td>
                <td className="num">{f.tasa}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <table>
          <thead><tr><th>Evento</th><th className="num">Conteo</th></tr></thead>
          <tbody>
            {Object.keys(conteo).length === 0 && <tr><td colSpan={2}>Sin eventos aún</td></tr>}
            {Object.keys(conteo).sort().map((k) => (
              <tr key={k}><td>{k}</td><td className="num">{conteo[k]}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="debug__actions">
          <button className="btn btn--blue" type="button" onClick={exportarEventos}>Descargar eventos (CSV)</button>
          <button className="btn btn--ghost" type="button" onClick={() => { borrarEventos(); setVersion((v) => v + 1) }}>Borrar eventos</button>
          <button className="btn btn--ghost" type="button" onClick={onCerrar}>Cerrar</button>
        </div>
      </motion.div>
    </motion.div>
  )
}
