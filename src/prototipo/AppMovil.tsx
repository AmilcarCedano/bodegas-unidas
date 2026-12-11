import confetti from 'canvas-confetti'
import { animate, AnimatePresence, LayoutGroup, motion, useMotionValue, type Variants } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { SPRING } from './anim'
import { ChatWhatsApp } from './ChatWhatsApp'
import { AVISOS_PANTALLA } from './datos'
import { BordeVolver, Esqueleto, useRipple } from './micro'
import { Notificaciones, useAvisos } from './Notificaciones'
import { Catalogo } from './pantallas/Catalogo'
import { Confirmacion } from './pantallas/Confirmacion'
import { Coordinador } from './pantallas/Coordinador'
import { Seguimiento } from './pantallas/Seguimiento'
import { TuPedido } from './pantallas/TuPedido'
import { esAbort, type App, type Pantalla } from './useApp'
import './micro.css'

const COLORES_CONFETI = ['#0071e3', '#2997ff', '#2ec4b6', '#5ee6d9', '#ffffff']

const variantes: Variants = {
  entra: (d: number) => ({ x: d > 0 ? '100%' : '-30%', opacity: d > 0 ? 1 : 0.4, zIndex: d > 0 ? 2 : 1, filter: d > 0 ? 'brightness(1)' : 'brightness(0.6)' }),
  centro: { x: '0%', opacity: 1, zIndex: 1, filter: 'brightness(1)' },
  sale: (d: number) => ({ x: d > 0 ? '-30%' : '100%', opacity: d > 0 ? 0.4 : 1, zIndex: d > 0 ? 1 : 2, filter: d > 0 ? 'brightness(0.6)' : 'brightness(1)' }),
}

const variantesSuaves: Variants = {
  entra: { opacity: 0 },
  centro: { opacity: 1 },
  sale: { opacity: 0 },
}

const TRANSICION_PANTALLA = { type: 'spring', stiffness: 300, damping: 34, mass: 0.9 } as const
const PAUSA_TRAS_CHAT_MS = 450

/** Pantalla a la que lleva el gesto de volver (deslizar desde el borde izquierdo). */
const ATRAS: Readonly<Partial<Record<Pantalla, { readonly a: Pantalla; readonly etiqueta: string }>>> = {
  pedido: { a: 'catalogo', etiqueta: 'Desliza para volver al catálogo' },
  seguimiento: { a: 'confirmacion', etiqueta: 'Desliza para volver a la confirmación' },
}

const ESQUELETO: Readonly<Record<Pantalla, 'lista' | 'centro' | 'mapa'>> = {
  catalogo: 'lista',
  pedido: 'lista',
  confirmacion: 'centro',
  seguimiento: 'mapa',
  coordinador: 'lista',
}

/** true desde el primer cambio de pantalla (el esqueleto no aparece al abrir). */
function useHuboCambio(pantalla: Pantalla): boolean {
  const [estado, setEstado] = useState({ p: pantalla, cambio: false })
  if (estado.p !== pantalla) setEstado({ p: pantalla, cambio: true })
  return estado.cambio
}

/** Programa el aviso push de cada pantalla. */
function useAvisosDePantalla(app: App) {
  const { avisos, cerrar, programar } = useAvisos(app.sesion)
  const { pantalla, ir } = app
  useEffect(() => {
    const aviso = pantalla === 'pedido' ? undefined : AVISOS_PANTALLA[pantalla]
    if (!aviso) return
    const accion = pantalla === 'confirmacion' ? () => ir('seguimiento') : undefined
    return programar(aviso, accion)
  }, [pantalla, ir, programar])
  return { avisos, cerrar }
}

export function AppMovil({ app, enMarco }: { readonly app: App; readonly enMarco: boolean }) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const lanzador = useRef<confetti.CreateTypes | null>(null)
  const { pantalla, dir, reducir } = app
  const enCoordinador = pantalla === 'coordinador'
  const huboCambio = useHuboCambio(pantalla)
  const arrastre = useMotionValue(0)
  // Al cambiar de pantalla, el desplazamiento del gesto de volver siempre regresa a 0.
  useEffect(() => {
    if (reducir) {
      arrastre.set(0)
      return
    }
    const ctl = animate(arrastre, 0, { duration: 0.35, ease: 'easeOut' })
    return () => ctl.stop()
  }, [pantalla, reducir, arrastre])
  const { avisos, cerrar } = useAvisosDePantalla(app)
  useRipple(app.raiz, !reducir)

  useEffect(() => {
    if (!lienzo.current) return
    const inst = confetti.create(lienzo.current, { resize: true, useWorker: false, disableForReducedMotion: true })
    lanzador.current = inst
    return () => {
      inst.reset()
      lanzador.current = null
    }
  }, [])

  const confeti = useCallback(() => {
    const lanzar = lanzador.current
    if (!lanzar) return
    const base = { colors: COLORES_CONFETI, ticks: 220, gravity: 0.9, scalar: 0.9, disableForReducedMotion: true }
    void lanzar({ ...base, particleCount: 70, spread: 70, angle: 60, origin: { x: 0, y: 0.75 }, startVelocity: 48 })
    void lanzar({ ...base, particleCount: 70, spread: 70, angle: 120, origin: { x: 1, y: 0.75 }, startVelocity: 48 })
    window.setTimeout(() => void lanzar({ ...base, particleCount: 60, spread: 110, origin: { x: 0.5, y: 0.3 }, startVelocity: 30 }), 260)
  }, [])

  const { cerrarChat, cargarEjemplo } = app
  const cargarDesdeChat = useCallback(() => {
    cerrarChat()
    window.setTimeout(() => {
      cargarEjemplo({ lento: true }).catch((e: unknown) => {
        if (!esAbort(e)) console.error('No se pudo cargar el pedido del chat.', e)
      })
    }, PAUSA_TRAS_CHAT_MS)
  }, [cerrarChat, cargarEjemplo])

  const contenido = () => {
    switch (pantalla) {
      case 'catalogo':
        return (
          <Catalogo
            cant={app.cant}
            resumen={app.resumen}
            rebote={app.rebote}
            onCambiar={app.cambiar}
            onEjemplo={() => void app.cargarEjemplo().catch(() => undefined)}
            onRevisar={() => app.ir('pedido')}
            onWhatsApp={app.abrirChat}
          />
        )
      case 'pedido':
        return <TuPedido resumen={app.resumen} onVolver={() => app.ir('catalogo')} onConfirmar={app.confirmar} />
      case 'confirmacion':
        return <Confirmacion resumen={app.resumen} onVolver={app.reiniciar} onSeguir={() => app.ir('seguimiento')} onConfeti={confeti} />
      case 'seguimiento':
        return <Seguimiento onVolver={() => app.ir('confirmacion')} />
      case 'coordinador':
        return <Coordinador />
    }
  }

  const atras = ATRAS[pantalla]

  return (
    <div className={`pt-app ${enMarco ? 'pt-app--marco' : 'pt-app--completa'}`} ref={app.raiz}>
      <div className="pt-top">
        <LayoutGroup id="pt-seg">
          <div className="pt-seg" role="tablist" aria-label="Vista">
            {(['bodega', 'coordinador'] as const).map((v) => {
              const activo = (v === 'coordinador') === enCoordinador
              return (
                <motion.button
                  key={v}
                  type="button"
                  role="tab"
                  id={`pt-tab-${v}`}
                  aria-selected={activo}
                  aria-controls="pt-panel"
                  data-demo={`tab-${v}`}
                  className={`pt-seg__btn ${activo ? 'is-activo' : ''}`}
                  onClick={() => (v === 'coordinador' ? app.ir('coordinador') : app.irBodega())}
                  whileTap={{ scale: 0.95 }}
                >
                  {activo && <motion.span layoutId="pt-seg-fondo" className="pt-seg__fondo" transition={SPRING} />}
                  <span className="pt-seg__txt">{v === 'bodega' ? 'Bodega' : 'Coordinador'}</span>
                </motion.button>
              )
            })}
          </div>
        </LayoutGroup>
      </div>

      <div className="pt-vista" id="pt-panel" role="tabpanel" aria-labelledby={enCoordinador ? 'pt-tab-coordinador' : 'pt-tab-bodega'}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.section
            key={pantalla}
            className="pt-pantalla"
            custom={dir}
            variants={reducir ? variantesSuaves : variantes}
            initial="entra"
            animate="centro"
            exit="sale"
            transition={reducir ? { duration: 0.15 } : TRANSICION_PANTALLA}
          >
            <motion.div className="pt-arrastre" style={atras ? { x: arrastre } : undefined}>
              {contenido()}
            </motion.div>
            {atras && <BordeVolver x={arrastre} onVolver={() => app.ir(atras.a)} etiqueta={atras.etiqueta} />}
            {huboCambio && !reducir && <Esqueleto variante={ESQUELETO[pantalla]} />}
          </motion.section>
        </AnimatePresence>
      </div>

      <ChatWhatsApp abierto={app.chat} onCerrar={app.cerrarChat} onCargar={cargarDesdeChat} />
      <Notificaciones avisos={avisos} onCerrar={cerrar} />

      <div className="pt-capa" aria-hidden="true">
        {app.vuelos.map((v) => (
          <motion.img
            key={v.id}
            src={v.src}
            alt=""
            className="pt-vuelo"
            style={{ width: v.lado, height: v.lado }}
            initial={{ x: v.x0, y: v.y0, scale: 1, opacity: 1, rotate: 0 }}
            animate={{
              x: [v.x0, v.x0 + (v.x1 - v.x0) * 0.35, v.x1],
              y: [v.y0, Math.min(v.y0, v.y1) - 70, v.y1],
              scale: [1, 0.8, 0.22],
              opacity: [1, 1, 0.3],
              rotate: [0, -14, 8],
            }}
            transition={{ duration: 0.72, times: [0, 0.42, 1], ease: ['easeOut', 'easeIn'] }}
            onAnimationComplete={() => app.finVuelo(v.id)}
          />
        ))}
        <AnimatePresence>
          {app.toque && (
            <motion.span
              key={app.toque.id}
              className="pt-toque"
              style={{ left: app.toque.x, top: app.toque.y }}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: [0.3, 1, 1.6], opacity: [0, 0.9, 0] }}
              transition={{ duration: 0.9, times: [0, 0.35, 1] }}
            />
          )}
        </AnimatePresence>
      </div>
      <canvas ref={lienzo} className="pt-confeti" aria-hidden="true" />
    </div>
  )
}
