import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { AvisoBase } from './datos'

/* Notificaciones push estilo iPhone: bajan desde arriba dentro del celular,
   se cierran al tocarlas o deslizarlas hacia arriba y se van solas. */

export interface Aviso extends AvisoBase {
  readonly id: number
  readonly accion?: () => void
}

const VISIBLE_MS = 5600
const UMBRAL_DESLIZAR = -28

export function useAvisos(sesion: number) {
  const [avisos, setAvisos] = useState<readonly Aviso[]>([])
  const vistos = useRef(new Set<string>())
  const contador = useRef(0)

  const cerrar = useCallback((id: number) => setAvisos((a) => a.filter((x) => x.id !== id)), [])

  const programar = useCallback((base: AvisoBase, accion?: () => void) => {
    // La clave incluye la sesión: al reiniciar, los avisos vuelven a mostrarse.
    const clave = `${sesion}:${base.clave}`
    if (vistos.current.has(clave)) return () => undefined
    const t = window.setTimeout(() => {
      vistos.current.add(clave)
      contador.current += 1
      const aviso: Aviso = { ...base, id: contador.current, accion }
      setAvisos((a) => [aviso, ...a].slice(0, 2))
    }, base.retraso)
    return () => window.clearTimeout(t)
  }, [sesion])

  return { avisos, cerrar, programar }
}

const ICONO_TONO: Readonly<Record<AvisoBase['tono'], string>> = {
  azul: 'BU',
  mint: '✓',
  coral: '!',
}

function Tarjeta({ aviso, orden, onCerrar }: { readonly aviso: Aviso; readonly orden: number; readonly onCerrar: (id: number) => void }) {
  const reducir = useReducedMotion()

  useEffect(() => {
    const t = window.setTimeout(() => onCerrar(aviso.id), VISIBLE_MS)
    return () => window.clearTimeout(t)
  }, [aviso.id, onCerrar])

  const alSoltar = (_: PointerEvent, info: PanInfo) => {
    if (info.offset.y < UMBRAL_DESLIZAR || info.velocity.y < -400) onCerrar(aviso.id)
  }

  const tocar = () => {
    aviso.accion?.()
    onCerrar(aviso.id)
  }

  return (
    <motion.li
      layout={!reducir}
      className={`pt-push pt-push--${aviso.tono}`}
      initial={reducir ? { opacity: 0 } : { y: -110, opacity: 0, scale: 0.92, filter: 'blur(6px)' }}
      animate={{ y: orden * 10, opacity: orden ? 0.55 : 1, scale: 1 - orden * 0.05, filter: 'blur(0px)' }}
      exit={reducir ? { opacity: 0 } : { y: -120, opacity: 0, scale: 0.94, transition: { duration: 0.32, ease: [0.4, 0, 1, 1] } }}
      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
      style={{ zIndex: 10 - orden }}
      drag={reducir ? false : 'y'}
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.9, bottom: 0.15 }}
      onDragEnd={alSoltar}
    >
      <button type="button" className="pt-push__btn" onClick={tocar} aria-label={`${aviso.titulo}. ${aviso.texto}. Toca para cerrar.`}>
        <span className={`pt-push__ico pt-push__ico--${aviso.tono}`} aria-hidden="true">
          {ICONO_TONO[aviso.tono]}
        </span>
        <span className="pt-push__cuerpo">
          <span className="pt-push__cab">
            <span>Bodegas Unidas</span>
            <span>ahora</span>
          </span>
          <b>{aviso.titulo}</b>
          <span className="pt-push__txt">{aviso.texto}</span>
        </span>
      </button>
    </motion.li>
  )
}

export function Notificaciones({ avisos, onCerrar }: { readonly avisos: readonly Aviso[]; readonly onCerrar: (id: number) => void }) {
  return (
    <div className="pt-pushes" role="status" aria-live="polite">
      <ul>
        <AnimatePresence initial={false}>
          {avisos.map((a, i) => (
            <Tarjeta key={a.id} aviso={a} orden={i} onCerrar={onCerrar} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
