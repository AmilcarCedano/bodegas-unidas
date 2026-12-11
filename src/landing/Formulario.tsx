import confetti from 'canvas-confetti'
import { AnimatePresence, motion, useAnimate, useReducedMotion } from 'motion/react'
import { useRef, useState, type FormEvent } from 'react'
import { useWhatsApp, WaIcon } from '../components/WhatsAppDemo'
import { track } from '../lib/tracking'
import { EASE, Revelar, Titular } from './anim'
import { VideoDiferido } from './VideoDiferido'

/* Formulario de inscripción: etiquetas flotantes, sacudida en error, check + confeti al enviar. */

const ZONAS = ['Urb. Monserrate', 'La Merced', 'Otra'] as const
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'] as const
const RE_WHATSAPP = /^9\d{8}$/
const COLORES_CONFETI = ['#0071e3', '#2ec4b6', '#ffffff', '#2997ff']

interface Datos {
  readonly nombre: string
  readonly zona: string
  readonly whatsapp: string
  readonly dia: string
  readonly acepto: boolean
}

type Errores = Partial<Record<keyof Datos, string>>

const VACIO: Datos = { nombre: '', zona: '', whatsapp: '', dia: '', acepto: false }
const PRUEBA: Datos = { nombre: 'Bodega Doña Rosa', zona: 'La Merced', whatsapp: '987654321', dia: 'Viernes', acepto: true }

function validar(d: Datos): Errores {
  const e: { -readonly [K in keyof Datos]?: string } = {}
  if (d.nombre.trim().length < 2) e.nombre = 'Escribe el nombre de tu bodega.'
  if (!d.zona) e.zona = 'Elige tu zona.'
  if (!RE_WHATSAPP.test(d.whatsapp)) e.whatsapp = 'Debe tener 9 dígitos y empezar con 9.'
  if (!d.dia) e.dia = 'Elige el día en que repones.'
  if (!d.acepto) e.acepto = 'Necesitamos tu permiso para escribirte.'
  return e
}

function lanzarConfeti(): void {
  const base = { colors: COLORES_CONFETI, ticks: 220, gravity: 0.9, scalar: 0.9, disableForReducedMotion: true }
  confetti({ ...base, particleCount: 90, spread: 75, origin: { x: 0.5, y: 0.65 } })
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } })
    confetti({ ...base, particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } })
  }, 220)
}

function Exito({ zona, dia }: { readonly zona: string; readonly dia: string }) {
  const { abrir } = useWhatsApp()
  return (
    <motion.div
      className="exito"
      initial={{ opacity: 0, scale: 0.94, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE }}
      role="status"
    >
      <svg className="exito__check" width="88" height="88" viewBox="0 0 52 52" aria-hidden="true">
        <motion.circle cx="26" cy="26" r="24" fill="none" stroke="var(--mint)" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, ease: EASE }} />
        <motion.path d="M15 27 23 34 38 18" fill="none" stroke="var(--mint)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.45, duration: 0.45, ease: EASE }} />
      </svg>
      <h3>¡Listo! Te escribimos por WhatsApp antes del viernes para cerrar tu pedido.</h3>
      <p className="exito__meta">
        {zona} · repones los {dia.toLowerCase()}
      </p>
      <button type="button" className="btn btn--ghost" onClick={() => abrir('form_exito')}>
        <WaIcon size={20} /> Abrir el chat ahora
      </button>
    </motion.div>
  )
}

function Chips({ nombre, opciones, valor, onCambio, error, etiqueta }: {
  readonly nombre: string
  readonly opciones: readonly string[]
  readonly valor: string
  readonly onCambio: (v: string) => void
  readonly error?: string
  readonly etiqueta: string
}) {
  return (
    <fieldset className={`campo-chips ${error ? 'campo--error' : ''}`} aria-describedby={error ? `${nombre}-error` : undefined}>
      <legend>{etiqueta}</legend>
      <div className="chips">
        {opciones.map((o) => (
          <label key={o} className={`chip ${valor === o ? 'chip--activo' : ''}`}>
            <input type="radio" name={nombre} value={o} checked={valor === o} onChange={() => onCambio(o)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="campo__error" id={`${nombre}-error`}>
          {error}
        </p>
      )}
    </fieldset>
  )
}

export function Formulario() {
  const [datos, setDatos] = useState<Datos>(VACIO)
  const [errores, setErrores] = useState<Errores>({})
  const [enviado, setEnviado] = useState<Datos | null>(null)
  const iniciado = useRef(false)
  const [panel, animar] = useAnimate<HTMLDivElement>()
  const reducir = useReducedMotion()

  const poner = <K extends keyof Datos>(k: K, v: Datos[K]) => {
    setDatos((d) => ({ ...d, [k]: v }))
    if (errores[k]) setErrores((e) => ({ ...e, [k]: undefined }))
  }

  const alEnfocar = () => {
    if (iniciado.current) return
    iniciado.current = true
    track('form_start')
  }

  const enviar = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault()
    const e = validar(datos)
    setErrores(e)
    if (Object.keys(e).length > 0) {
      if (!reducir && panel.current) animar(panel.current, { x: [0, -14, 12, -8, 6, -3, 0] }, { duration: 0.5 })
      return
    }
    track('form_submit', { zona: datos.zona, dia: datos.dia })
    setEnviado(datos)
    setDatos(VACIO)
    if (!reducir) lanzarConfeti()
  }

  return (
    <section className="seccion form-sec" id="unirme" aria-labelledby="form-titulo">
      <div className="wrap form-sec__grid">
        <div className="form-sec__lado">
          <Revelar>
            <p className="eyebrow">Pedido del sábado</p>
          </Revelar>
          <Titular id="form-titulo" texto="Únete al próximo pedido de tu zona." className="seccion__titulo" />
          <Revelar retraso={0.1}>
            <p className="seccion__bajada">Te tomamos 30 segundos. Te escribimos por WhatsApp para cerrar tu pedido; no pagas nada hasta recibir.</p>
          </Revelar>
          <Revelar retraso={0.15} className="form-sec__video">
            <VideoDiferido src="video/entrega.mp4" poster="img/entrega.webp" />
            <span className="form-sec__video-tag">Entrega en tu bodega · 48 h</span>
          </Revelar>
        </div>

        <Revelar retraso={0.05}>
          <div className="form-panel" ref={panel}>
            <AnimatePresence mode="wait" initial={false}>
              {enviado ? (
                <Exito key="exito" zona={enviado.zona} dia={enviado.dia} />
              ) : (
                <motion.form key="form" className="form" onSubmit={enviar} onFocusCapture={alEnfocar} noValidate exit={{ opacity: 0, y: -10 }}>
                  <div className={`campo ${errores.nombre ? 'campo--error' : ''}`}>
                    <input
                      id="f-nombre"
                      name="nombre"
                      placeholder=" "
                      autoComplete="organization"
                      value={datos.nombre}
                      onChange={(e) => poner('nombre', e.target.value)}
                      aria-invalid={Boolean(errores.nombre)}
                      aria-describedby={errores.nombre ? 'f-nombre-error' : undefined}
                    />
                    <label htmlFor="f-nombre">Nombre de la bodega</label>
                    {errores.nombre && <p className="campo__error" id="f-nombre-error">{errores.nombre}</p>}
                  </div>

                  <Chips nombre="zona" etiqueta="Zona" opciones={ZONAS} valor={datos.zona} onCambio={(v) => poner('zona', v)} error={errores.zona} />

                  <div className={`campo ${errores.whatsapp ? 'campo--error' : ''}`}>
                    <input
                      id="f-whatsapp"
                      name="whatsapp"
                      placeholder=" "
                      inputMode="numeric"
                      autoComplete="tel-national"
                      maxLength={9}
                      value={datos.whatsapp}
                      onChange={(e) => poner('whatsapp', e.target.value.replace(/\D/g, '').slice(0, 9))}
                      aria-invalid={Boolean(errores.whatsapp)}
                      aria-describedby={errores.whatsapp ? 'f-whatsapp-error' : undefined}
                    />
                    <label htmlFor="f-whatsapp">WhatsApp</label>
                    {errores.whatsapp && <p className="campo__error" id="f-whatsapp-error">{errores.whatsapp}</p>}
                  </div>

                  <Chips nombre="dia" etiqueta="Día en que repones" opciones={DIAS} valor={datos.dia} onCambio={(v) => poner('dia', v)} error={errores.dia} />

                  <label className={`casilla ${errores.acepto ? 'campo--error' : ''}`}>
                    <input type="checkbox" checked={datos.acepto} onChange={(e) => poner('acepto', e.target.checked)} />
                    <span className="casilla__caja" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5 10 17 19 7" />
                      </svg>
                    </span>
                    <span>Acepto que me contacten por WhatsApp para el piloto.</span>
                  </label>
                  {errores.acepto && <p className="campo__error">{errores.acepto}</p>}

                  <button type="submit" className="btn btn--blue btn--block btn--enviar">
                    Enviar
                  </button>
                  <button type="button" className="form__prueba" onClick={() => { setDatos(PRUEBA); setErrores({}) }}>
                    Llenar con datos de prueba
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Revelar>
      </div>
    </section>
  )
}
