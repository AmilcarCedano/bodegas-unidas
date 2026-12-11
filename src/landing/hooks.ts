import type Lenis from 'lenis'
import { useEffect, useState, useSyncExternalStore } from 'react'

/* Utilidades compartidas de la landing: scroll suave, media queries y cuenta regresiva. */

const OFFSET_NAV = -64

let lenisActual: Lenis | null = null

export function registrarLenis(instancia: Lenis | null): void {
  lenisActual = instancia
}

/** Desplaza suavemente hasta la sección con ese id (usa Lenis si está activo). */
export function irA(id: string): void {
  const destino = document.getElementById(id)
  if (!destino) return
  if (lenisActual) {
    lenisActual.scrollTo(destino, { offset: OFFSET_NAV, duration: 1.4 })
    return
  }
  const top = destino.getBoundingClientRect().top + window.scrollY + OFFSET_NAV
  window.scrollTo({ top, behavior: 'smooth' })
}

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', avisar)
      return () => m.removeEventListener('change', avisar)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

export const prefiereMenosMovimiento = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// ---------- Cuenta regresiva al cierre del ciclo (viernes 6:00 p. m.) ----------
const VIERNES = 5
const HORA_CIERRE = 18

export function proximoCierre(ahora: Date): Date {
  const cierre = new Date(ahora)
  cierre.setHours(HORA_CIERRE, 0, 0, 0)
  cierre.setDate(cierre.getDate() + ((VIERNES - cierre.getDay() + 7) % 7))
  if (cierre.getTime() <= ahora.getTime()) cierre.setDate(cierre.getDate() + 7)
  return cierre
}

export interface Restante {
  readonly d: number
  readonly h: number
  readonly m: number
  readonly s: number
}

function calcularRestante(): Restante {
  const ahora = new Date()
  const total = Math.max(0, Math.floor((proximoCierre(ahora).getTime() - ahora.getTime()) / 1000))
  return {
    d: Math.floor(total / 86400),
    h: Math.floor((total % 86400) / 3600),
    m: Math.floor((total % 3600) / 60),
    s: total % 60,
  }
}

export function useCuentaRegresiva(): Restante {
  const [restante, setRestante] = useState(calcularRestante)
  useEffect(() => {
    const id = window.setInterval(() => setRestante(calcularRestante()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return restante
}

export const dosDigitos = (n: number): string => String(n).padStart(2, '0')
