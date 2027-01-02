// Subir VERSION cada vez que se publique un cambio
const VERSION = 'lavadoras-v7';
const ARCHIVOS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './assets/app-192.png',
  './assets/app-512.png',
  './assets/cuaderno.woff2',
  './assets/icono-lavadora.png',
  './assets/logo.png',
  './assets/texto-400.woff2',
  './assets/texto-700.woff2',
  './assets/oracion.woff2',
  './assets/titulo.woff2',
  './src/app.js',
  './src/datos/copia.js',
  './src/datos/db.js',
  './src/logica/alquiler.js',
  './src/logica/clientes.js',
  './src/logica/cobro.js',
  './src/logica/estadisticas.js',
  './src/logica/formato.js',
  './src/logica/horario.js',
  './src/logica/pdf.js',
  './src/logica/resumen.js',
  './src/pantallas/ajustes.js',
  './src/pantallas/clientes.js',
  './src/pantallas/archivo.js',
  './src/pantallas/comun.js',
  './src/pantallas/copia.js',
  './src/pantallas/historial.js',
  './src/pantallas/dia.js',
  './src/pantallas/inicio.js',
  './src/pantallas/nuevo.js',
  './src/pantallas/oracion.js',
  './src/pantallas/panel.js',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' evita guardar una versión vieja que tenga el navegador
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(
    ks.filter((k) => k.startsWith('lavadoras-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? fetch(e.request)));
});
