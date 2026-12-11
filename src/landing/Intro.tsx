import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { EASE } from './anim'

/* Intro de ≤1.4 s: el logo se dibuja y la cortina negra se abre en dos. */

const ABRIR_MS = 780
const FIN_MS = 1380

export const CLAVE_INTRO = 'bu_intro_vista'

export function Intro({ onFin }: { readonly onFin: () => void }) {
  const [abrir, setAbrir] = useState(false)

  useEffect(() => {
    const t1 = window.setTimeout(() => setAbrir(true), ABRIR_MS)
    const t2 = window.setTimeout(onFin, FIN_MS)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [onFin])

  const panel = { duration: 0.6, ease: [0.76, 0, 0.24, 1] as const }

  return (
    <div className="intro" aria-hidden="true">
      <motion.div className="intro__panel intro__panel--arriba" animate={{ y: abrir ? '-100%' : '0%' }} transition={panel} />
      <motion.div className="intro__panel intro__panel--abajo" animate={{ y: abrir ? '100%' : '0%' }} transition={panel} />
      <motion.div
        className="intro__marca"
        animate={abrir ? { opacity: 0, scale: 0.92, filter: 'blur(6px)' } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
          {['M3 10.5 12 4l9 6.5', 'M5 9.5V20h14V9.5', 'M9.5 20v-5.5h5V20'].map((d, i) => (
            <motion.path
              key={d}
              d={d}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.05 + i * 0.12, ease: EASE }}
            />
          ))}
        </svg>
        <motion.span
          className="intro__texto"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: EASE }}
        >
          Bodegas Unidas
        </motion.span>
      </motion.div>
    </div>
  )
}
