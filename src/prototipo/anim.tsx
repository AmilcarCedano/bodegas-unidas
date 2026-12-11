import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { pct, soles } from '../lib/format'

/* Piezas animadas reutilizables: contadores, odómetro, anillos e iconos. */

export const EASE = [0.16, 1, 0.3, 1] as const
export const SPRING = { type: 'spring', stiffness: 420, damping: 32 } as const
export const SPRING_SUAVE = { type: 'spring', stiffness: 260, damping: 30 } as const

/** Miles con espacio duro: 4498 → "4 498". */
export const miles = (n: number): string => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

export const fmtSoles = (v: number): string => soles(v)
export const fmtSolesEntero = (v: number): string => 'S/ ' + miles(v)
export const fmtPct = (v: number): string => pct(v)
export const fmtEntero = (v: number): string => String(Math.round(v))
export const fmtResultado = (v: number): string => (v >= 0 ? '+ ' : '− ') + soles(Math.abs(v))

interface ContadorProps {
  readonly valor: number
  readonly formato: (v: number) => string
  readonly retraso?: number
  readonly duracion?: number
  readonly className?: string
}

/** Número que cuenta hasta su valor (desde 0 al montar, desde el valor anterior al cambiar). */
export function Contador({ valor, formato, retraso = 0, duracion = 1.1, className = '' }: ContadorProps) {
  const reducir = useReducedMotion()
  const mv = useMotionValue(reducir ? valor : 0)
  const texto = useTransform(mv, formato)
  useEffect(() => {
    if (reducir) {
      mv.set(valor)
      return
    }
    const ctl = animate(mv, valor, { duration: duracion, delay: retraso, ease: EASE })
    return () => ctl.stop()
  }, [valor, reducir, mv, duracion, retraso])
  return <motion.span className={`pt-num ${className}`}>{texto}</motion.span>
}

/** Dígito que rueda hacia arriba o abajo según suba o baje. */
export function Odometro({ valor }: { readonly valor: number }) {
  const reducir = useReducedMotion()
  const [estado, setEstado] = useState({ ultimo: valor, dir: 1 })
  if (estado.ultimo !== valor) setEstado({ ultimo: valor, dir: valor > estado.ultimo ? 1 : -1 })
  const d = estado.dir
  return (
    <span className="pt-odo" aria-hidden="true">
      <AnimatePresence initial={false} custom={d} mode="popLayout">
        <motion.span
          key={valor}
          custom={d}
          initial={reducir ? { opacity: 0 } : { y: d * 22, opacity: 0, filter: 'blur(2px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={reducir ? { opacity: 0 } : { y: d * -22, opacity: 0, filter: 'blur(2px)' }}
          transition={SPRING}
        >
          {valor}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

interface AnilloProps {
  readonly fraccion: number
  readonly tam: number
  readonly grosor?: number
  readonly color?: string
  readonly marca?: number
  readonly retraso?: number
  readonly children?: ReactNode
}

/** Medidor circular animado; `marca` dibuja una muesca (p. ej. el 5 % garantizado). */
export function Anillo({ fraccion, tam, grosor = 10, color = 'url(#pt-grad-mint)', marca, retraso = 0.2, children }: AnilloProps) {
  const reducir = useReducedMotion()
  const r = (tam - grosor) / 2
  const c = tam / 2
  const anguloMarca = marca === undefined ? 0 : marca * 2 * Math.PI - Math.PI / 2
  return (
    <div className="pt-anillo" style={{ width: tam, height: tam }}>
      <svg width={tam} height={tam} viewBox={`0 0 ${tam} ${tam}`} aria-hidden="true">
        <defs>
          <linearGradient id="pt-grad-mint" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5ee6d9" />
            <stop offset="1" stopColor="#2ec4b6" />
          </linearGradient>
          <linearGradient id="pt-grad-blue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2997ff" />
            <stop offset="1" stopColor="#0071e3" />
          </linearGradient>
        </defs>
        <circle cx={c} cy={c} r={r} fill="none" stroke="#2a2a2d" strokeWidth={grosor} />
        <motion.circle
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={grosor}
          strokeLinecap="round"
          transform={`rotate(-90 ${c} ${c})`}
          initial={{ pathLength: reducir ? fraccion : 0 }}
          animate={{ pathLength: Math.max(0.001, Math.min(1, fraccion)) }}
          transition={{ type: 'spring', stiffness: 60, damping: 18, delay: retraso }}
          style={{ filter: 'drop-shadow(0 0 6px rgba(46,196,182,.55))' }}
        />
        {marca !== undefined && (
          <line
            x1={c + (r - grosor / 2 - 3) * Math.cos(anguloMarca)}
            y1={c + (r - grosor / 2 - 3) * Math.sin(anguloMarca)}
            x2={c + (r + grosor / 2 + 3) * Math.cos(anguloMarca)}
            y2={c + (r + grosor / 2 + 3) * Math.sin(anguloMarca)}
            stroke="#f5f5f7"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
      </svg>
      <div className="pt-anillo__centro">{children}</div>
    </div>
  )
}

/* ---------- Iconos ---------- */
type IconoProps = { readonly size?: number }

export const IcoCarrito = ({ size = 22 }: IconoProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6.1" />
    <circle cx="10" cy="19.5" r="1.3" />
    <circle cx="17" cy="19.5" r="1.3" />
  </svg>
)

export const IcoAtras = ({ size = 22 }: IconoProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
)

export const IcoCamion = ({ size = 22 }: IconoProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 6.5h11v9H2zM13 9.5h4.5l3 3.2v2.8H13" />
    <circle cx="6" cy="17.5" r="1.8" fill="#000" />
    <circle cx="16.8" cy="17.5" r="1.8" fill="#000" />
  </svg>
)

export const IcoCampana = ({ size = 20 }: IconoProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0" />
  </svg>
)

export const IcoDescarga = ({ size = 18 }: IconoProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />
  </svg>
)

export const IcoEscudo = ({ size = 16 }: IconoProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3l7 3v5.5c0 4.3-3 7.6-7 9.5-4-1.9-7-5.2-7-9.5V6z" />
    <path d="M9 12l2.2 2.2L15.5 10" />
  </svg>
)

export const IcoWhatsApp = ({ size = 18 }: IconoProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.6c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.8zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.3-.3z" />
  </svg>
)
