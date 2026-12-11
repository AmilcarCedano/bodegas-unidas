import { Revelar, Titular } from './anim'
import { TESTIMONIOS, type Testimonio } from './datos'

/* Cinta infinita de testimonios: dos filas en sentidos opuestos, se pausa al pasar el mouse. */

const iniciales = (nombre: string): string =>
  nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')

// Misma lista desfasada a la mitad para que las dos filas no coincidan.
const SEGUNDA_FILA = [...TESTIMONIOS.slice(4), ...TESTIMONIOS.slice(0, 4)]

function Tarjeta({ t }: { readonly t: Testimonio }) {
  return (
    <figure className="testi">
      <blockquote className="testi__cita">“{t.cita}”</blockquote>
      <figcaption className="testi__autor">
        <span className={`testi__avatar testi__avatar--${t.tono}`} aria-hidden="true">
          {iniciales(t.nombre)}
        </span>
        <span>
          <b>{t.nombre}</b>
          <small>
            {t.bodega} · {t.zona}
          </small>
        </span>
      </figcaption>
    </figure>
  )
}

function Cinta({ items, inversa }: { readonly items: readonly Testimonio[]; readonly inversa?: boolean }) {
  return (
    <div className={`cinta ${inversa ? 'cinta--inversa' : ''}`}>
      <div className="cinta__pista">
        <div className="cinta__grupo">
          {items.map((t) => (
            <Tarjeta key={t.nombre} t={t} />
          ))}
        </div>
        <div className="cinta__grupo" aria-hidden="true">
          {items.map((t) => (
            <Tarjeta key={t.nombre} t={t} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function Testimonios() {
  return (
    <section className="seccion testimonios" aria-labelledby="testimonios-titulo">
      <div className="wrap">
        <Revelar>
          <p className="eyebrow">Voces del barrio</p>
        </Revelar>
        <Titular id="testimonios-titulo" texto="Lo dicen los bodegueros de la zona." className="seccion__titulo" />
      </div>
      <div className="testimonios__cintas">
        <Cinta items={TESTIMONIOS} />
        <Cinta items={SEGUNDA_FILA} inversa />
      </div>
    </section>
  )
}
