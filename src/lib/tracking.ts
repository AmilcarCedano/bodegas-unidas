/* Registro de eventos del embudo. Guarda en localStorage (clave bu_eventos) y,
   si SHEETS_WEBAPP_URL tiene valor, también envía cada evento a Google Sheets. */

export const SHEETS_WEBAPP_URL = '' // URL /exec del Apps Script (ver README)
export const SEMANA_CURSO = 10

export type NombreEvento =
  | 'landing_view'
  | 'cta_click'
  | 'form_start'
  | 'form_submit'
  | 'whatsapp_click'
  | 'catalogo_view'
  | 'pedido_confirmado'

export interface Evento {
  readonly evento: NombreEvento
  readonly datos: Readonly<Record<string, string | number>>
  readonly fecha_hora: string
  readonly pagina: string
  readonly sesion_id: string
}

const CLAVE = 'bu_eventos'
const MAX_EVENTOS = 5000

function sesionId(): string {
  try {
    const actual = sessionStorage.getItem('bu_sesion')
    if (actual) return actual
    const nuevo = 'S' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase()
    sessionStorage.setItem('bu_sesion', nuevo)
    return nuevo
  } catch {
    return 'S-SIN-STORAGE'
  }
}

export function leerEventos(): readonly Evento[] {
  try {
    const datos: unknown = JSON.parse(localStorage.getItem(CLAVE) ?? '[]')
    return Array.isArray(datos) ? (datos as Evento[]) : []
  } catch (err) {
    console.warn('bu_eventos dañado; se reinicia.', err)
    return []
  }
}

export function borrarEventos(): void {
  try {
    localStorage.removeItem(CLAVE)
  } catch (err) {
    console.warn("No se pudo borrar.", err)
  }
}

export function track(evento: NombreEvento, datos: Record<string, string | number> = {}): Evento {
  const registro: Evento = {
    evento,
    datos,
    fecha_hora: new Date().toISOString(),
    pagina: location.hash.replace(/^#/, '') || '/',
    sesion_id: sesionId(),
  }
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...leerEventos(), registro].slice(-MAX_EVENTOS)))
  } catch (err) {
    console.warn('No se pudo guardar el evento.', err)
  }
  if (SHEETS_WEBAPP_URL) {
    fetch(SHEETS_WEBAPP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(registro),
    }).catch((err) => console.warn('Envío a Sheets falló; queda en localStorage.', err))
  }
  return registro
}

// ---------- CSV ----------
const celda = (v: unknown): string => {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

export function descargarCsv(nombre: string, filas: readonly (readonly unknown[])[]): void {
  const texto = '﻿' + filas.map((f) => f.map(celda).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([texto], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  document.body.appendChild(a)
  a.click()
  setTimeout(() => {
    URL.revokeObjectURL(url)
    a.remove()
  }, 0)
}

/** Columnas de la hoja Log del Excel + fecha_hora, pagina, sesion_id al final. */
export function exportarEventos(): void {
  const cabecera = ['bodega_id', 'cohorte', 'semana_curso', 'semana_k', 'evento', 'valor', 'activada', 'fecha_hora', 'pagina', 'sesion_id']
  const filas = leerEventos().map((e) => {
    const valor = e.datos.total ?? e.datos.zona ?? e.datos.origen ?? ''
    return ['WEB-' + e.sesion_id.slice(-4), '—', SEMANA_CURSO, 0, e.evento, valor, 'no', e.fecha_hora, e.pagina, e.sesion_id]
  })
  descargarCsv(`bu_eventos_${new Date().toISOString().slice(0, 10)}.csv`, [cabecera, ...filas])
}
