// Lo único que habla con Firebase.
//
//   psicotecnicos/{clave}/creado      cuándo se creó
//   psicotecnicos/{clave}/notas/{id}  cada nota, como texto JSON
//
// La clave sale del nombre y del número; el nombre no se envía.

import { normalizar } from './codigo.js';

const VUELTAS = 300000;
const ESPERA = 15000;

export async function calcularClave(codigo) {
  const texto = new TextEncoder().encode(normalizar(codigo));
  const material = await crypto.subtle.importKey('raw', texto, 'PBKDF2', false, ['deriveBits']);
  const sal = new TextEncoder().encode('psicotecnicos');
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: VUELTAS }, material, 256);
  return [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

const cargar = (archivo) =>
  new Promise((resolver, rechazar) => {
    const script = document.createElement('script');
    script.src = new URL(`../firebase/${archivo}`, import.meta.url);
    script.onload = resolver;
    script.onerror = () => {
      script.remove();
      rechazar(new Error(`No se ha podido cargar ${archivo}`));
    };
    document.head.append(script);
  });

// Todo lo de Firebase se descarga solo si se usa el código personal: así la página
// arranca igual aunque no haya conexión.
let sesion;
async function abrirSesion() {
  if (!window.firebase) await cargar('firebase-app-compat.js');
  if (!window.firebase.auth) await cargar('firebase-auth-compat.js');
  const { CONFIGURACION_FIREBASE } = await import('../firebase/configuracion.js');
  return {
    auth: window.firebase.initializeApp(CONFIGURACION_FIREBASE, 'psicotecnicos').auth(),
    rama: `${CONFIGURACION_FIREBASE.databaseURL}/psicotecnicos`,
  };
}

async function pedir(clave, opciones) {
  sesion ??= abrirSesion().catch((error) => {
    sesion = null;
    throw error;
  });
  const { auth, rama } = await sesion;
  const { user } = await auth.signInAnonymously();
  const respuesta = await fetch(`${rama}/${clave}.json?auth=${await user.getIdToken()}`, {
    ...opciones,
    cache: 'no-store',
    signal: AbortSignal.timeout?.(ESPERA),
  });
  if (!respuesta.ok) throw new Error(`Firebase ha respondido ${respuesta.status}`);
  return respuesta.json();
}

/** Las notas guardadas como { id: texto }, o null si no hay ningún historial. */
export async function leerNube(clave) {
  const datos = await pedir(clave);
  return datos && (datos.notas ?? {});
}

export function escribirNube(clave, { crear, subir, borrar }) {
  const cambios = crear ? { creado: { '.sv': 'timestamp' } } : {};
  for (const nota of subir) cambios[`notas/${nota.id}`] = JSON.stringify(nota);
  for (const id of borrar) cambios[`notas/${id}`] = null;
  return pedir(clave, { method: 'PATCH', body: JSON.stringify(cambios) });
}
