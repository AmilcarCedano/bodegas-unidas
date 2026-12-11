# Bodegas Unidas · Landing, app y QR (React)

React 19 + Vite + TypeScript, con animaciones de `motion`, scroll suave con `lenis` y confeti.

## Abrir

**Doble clic en `iniciar.bat`.** Compila y abre http://localhost:5173. Para cerrarlo, cierra la ventana negra.

O en una terminal:

```bash
npm install
npm run dev        # desarrollo, con recarga en caliente
npm run build      # genera dist/ para publicar
npm run preview    # sirve dist/ en http://localhost:5173
```

| Ruta | Qué es |
|---|---|
| `#/` | Landing page |
| `#/prototipo` | App del pedido: Catálogo, Tu pedido, Confirmación, Coordinador (con «Modo presentación») |
| `#/prototipo?vista=coordinador` | Abre directo el panel del coordinador |
| `#/qr` | Tarjeta A6 imprimible con el QR |
| `?debug=1` | Panel con conteo de eventos, embudo y descarga CSV |

## Para la exposición

- **QR en vivo:** con `iniciar.bat` abierto, `#/qr` genera un QR con la IP de tu Wi-Fi. Cualquier celular conectado a la misma red lo escanea y abre la landing.
- **WhatsApp:** el botón abre un chat dentro de la página (número `+51 987 654 321`) que responde solo con el catálogo. No escribe a nadie real.
- **Formulario:** el botón «Llenar con datos de prueba» lo completa en un toque.
- **App:** «Modo presentación» recorre todo el flujo solo.

## Dónde cambiar datos

- `src/data/catalogo.ts`: productos, precios, cierre y entrega del ciclo.
- `src/data/demo.ts`: número de WhatsApp, panel del coordinador, pedidos, actividad «en vivo», equipo.
- `src/lib/tracking.ts`: `SHEETS_WEBAPP_URL` para enviar eventos a Google Sheets.

## Publicar (GitHub Pages, Netlify, Vercel)

`npm run build` y sube el contenido de `dist/`. Usa rutas relativas y `HashRouter`, así que funciona en cualquier subcarpeta. En Netlify basta arrastrar `dist/` a https://app.netlify.com/drop. Luego, en `#/qr`, pega la URL publicada en el campo «El QR abre esta dirección» e imprime.

## Google Sheets (opcional)

1. Crea una hoja con la fila 1: `fecha_hora | evento | pagina | sesion_id | datos`.
2. Ve a Extensiones → Apps Script y pega:
   ```javascript
   function doPost(e) {
     const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
     const ev = JSON.parse(e.postData.contents);
     hoja.appendRow([ev.fecha_hora, ev.evento, ev.pagina, ev.sesion_id, JSON.stringify(ev.datos || {})]);
     return ContentService.createTextOutput("ok");
   }
   ```
3. Implementar → Aplicación web → Acceso: cualquier usuario. Copia la URL `/exec` en `SHEETS_WEBAPP_URL`.

## Eventos

| Evento | Cuándo |
|---|---|
| `landing_view` | Se abre la landing |
| `cta_click` | Botón «Quiero unirme al pedido del sábado» |
| `form_start` | Primer campo tocado |
| `form_submit` | Formulario enviado; guarda solo zona y día, no el número |
| `whatsapp_click` | Se abre el chat de WhatsApp |
| `catalogo_view` | Se ve el catálogo en la app |
| `pedido_confirmado` | «Sí, confirmo», con total y ahorro |

El CSV de `?debug=1` trae las columnas de la hoja Log del Excel: `bodega_id, cohorte, semana_curso, semana_k, evento, valor, activada`.
