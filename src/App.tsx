import { lazy, Suspense, useState } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { DebugPanel } from './components/DebugPanel'
import { WhatsAppProvider } from './components/WhatsAppDemo'

const Landing = lazy(() => import('./landing/Landing'))
const Prototipo = lazy(() => import('./prototipo/Prototipo'))
const QrPage = lazy(() => import('./qr/QrPage'))

/** ?debug=1 funciona antes o después del # (index.html?debug=1#/ o #/?debug=1). */
const pideDebug = (): boolean =>
  new URLSearchParams(window.location.search).get('debug') === '1' ||
  new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('debug') === '1'

export default function App() {
  const [debug, setDebug] = useState(pideDebug)
  return (
    <HashRouter>
      <WhatsAppProvider>
        <Suspense fallback={<div style={{ minHeight: '100svh', background: '#000' }} />}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/prototipo" element={<Prototipo />} />
            <Route path="/qr" element={<QrPage />} />
            <Route path="*" element={<Landing />} />
          </Routes>
        </Suspense>
        <div className="grain" aria-hidden="true" />
        {debug && <DebugPanel onCerrar={() => setDebug(false)} />}
      </WhatsAppProvider>
    </HashRouter>
  )
}
