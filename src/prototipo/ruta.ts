import { useTransform, type MotionValue } from 'motion/react'
import type { RefObject } from 'react'

/* Utilidades para mover un marcador por una ruta SVG con motion values (solo transform). */

interface Punto {
  readonly x: number
  readonly y: number
  readonly ang: number
}

function puntoEn(path: SVGPathElement | null, fraccion: number, inicio: { x: number; y: number }): Punto {
  if (!path) return { ...inicio, ang: 0 }
  const largo = path.getTotalLength()
  const l = Math.max(0, Math.min(1, fraccion)) * largo
  const a = path.getPointAtLength(l)
  const b = path.getPointAtLength(Math.min(largo, l + 1))
  const c = l + 1 > largo ? path.getPointAtLength(Math.max(0, l - 1)) : a
  const dx = l + 1 > largo ? a.x - c.x : b.x - a.x
  const dy = l + 1 > largo ? a.y - c.y : b.y - a.y
  return { x: a.x, y: a.y, ang: (Math.atan2(dy, dx) * 180) / Math.PI }
}

/** x, y y ángulo de un punto que recorre `path` según `progreso` (0–1). */
export function useSobreRuta(path: RefObject<SVGPathElement | null>, progreso: MotionValue<number>, inicio: { x: number; y: number }) {
  const x = useTransform(progreso, (p) => puntoEn(path.current, p, inicio).x)
  const y = useTransform(progreso, (p) => puntoEn(path.current, p, inicio).y)
  const rotate = useTransform(progreso, (p) => puntoEn(path.current, p, inicio).ang)
  return { x, y, rotate }
}

/** Curva suave (Catmull-Rom → Bézier) que pasa por todos los puntos. */
export function rutaSuave(puntos: readonly { readonly x: number; readonly y: number }[], tension = 0.5): string {
  if (puntos.length < 2) return ''
  const p = puntos
  let d = `M${p[0].x} ${p[0].y}`
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i]
    const p1 = p[i]
    const p2 = p[i + 1]
    const p3 = p[i + 2] ?? p2
    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension * 2
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension * 2
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension * 2
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension * 2
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x} ${p2.y}`
  }
  return d
}
