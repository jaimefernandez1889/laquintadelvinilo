// Hace que la página salga siempre en su última versión. GitHub Pages deja que el
// navegador guarde copias diez minutos; esto pregunta cada vez si hay algo nuevo y
// solo usa la copia si no hay conexión. Afecta a esta carpeta y a nada más.
// Las notas no pasan por aquí: están en localStorage.

const COPIA = 'psicotecnicos';
const ESPERA_CON_COPIA = 6000;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (evento) => evento.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const esNuestro = request.method === 'GET' && request.url.startsWith(self.registration.scope);
  // Las imágenes de los exámenes casi nunca cambian: las lleva el navegador como siempre.
  if (!esNuestro || request.url.includes('/examenes/')) return;
  evento.respondWith(masReciente(request));
});

async function masReciente(request) {
  const copias = await caches.open(COPIA);
  const direccion = request.url.split(/[?#]/)[0];
  const copia = await copias.match(direccion);
  const deInternet = fetch(new Request(request, { cache: 'no-cache' })).then(async (respuesta) => {
    if (!respuesta.ok) return copia || respuesta;
    await copias.put(direccion, respuesta.clone());
    return respuesta;
  });
  if (!copia) return deInternet;
  const tarda = new Promise((resolver) => setTimeout(resolver, ESPERA_CON_COPIA, copia));
  return Promise.race([deInternet, tarda]).catch(() => copia);
}
