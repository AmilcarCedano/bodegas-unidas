import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { asset } from '../lib/format'

/* Video que no se descarga hasta acercarse a la vista y se pausa al salir.
   Con movimiento reducido muestra solo el póster. */

export function VideoDiferido({ src, poster, className = '' }: { readonly src: string; readonly poster: string; readonly className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const reducir = useReducedMotion()
  const enVista = useInView(ref, { margin: '25% 0px 25% 0px' })

  useEffect(() => {
    const v = ref.current
    if (!v || reducir) return
    if (enVista) {
      v.play().catch(() => {
        /* El navegador puede bloquear la reproducción: queda el póster. */
      })
    } else {
      v.pause()
    }
  }, [enVista, reducir])

  if (reducir) return <img className={className} src={asset(poster)} alt="" loading="lazy" />

  return (
    <video ref={ref} className={className} muted loop playsInline preload="none" poster={asset(poster)} aria-hidden="true">
      <source src={asset(src)} type="video/mp4" />
    </video>
  )
}
