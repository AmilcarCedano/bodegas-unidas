import react from '@vitejs/plugin-react'
import { networkInterfaces } from 'node:os'
import { defineConfig } from 'vite'

const PUERTO = 5173

const VIRTUAL = /virtualbox|vmware|vethernet|wsl|hyper-v|tailscale|zerotier|docker|loopback|bluetooth/i

/** IP de la red Wi-Fi/LAN real para que el QR abra la página en el celular.
    Prioriza la interfaz "Wi-Fi" y descarta adaptadores virtuales (VirtualBox usa 192.168.56.x). */
function ipLocal(): string | null {
  const candidatas = Object.entries(networkInterfaces()).flatMap(([nombre, lista]) =>
    (lista ?? [])
      .filter((r) => r.family === 'IPv4' && !r.internal && !r.address.startsWith('169.254') && !r.address.startsWith('192.168.56.'))
      .filter(() => !VIRTUAL.test(nombre))
      .map((r) => ({ nombre, ip: r.address })),
  )
  const wifi = candidatas.find((c) => /wi-?fi|wlan|inal/i.test(c.nombre))
  return (wifi ?? candidatas[0])?.ip ?? null
}

const ip = ipLocal()

export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    __LAN_URL__: JSON.stringify(ip ? `http://${ip}:${PUERTO}/` : ''),
  },
  server: { host: true, port: PUERTO },
  preview: { host: true, port: PUERTO },
})
