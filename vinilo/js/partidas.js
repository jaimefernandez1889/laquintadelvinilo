// Todo lo que habla con Firebase. El resto del juego no sabe que existe.
//
//   vinilo/lista/{codigo}          partidas públicas
//   vinilo/partidas/{codigo}       estado de la partida
//   vinilo/equipos/{codigo}/{uid}  nombre y respuesta de cada equipo
//   vinilo/mazos/{codigo}          canciones barajadas
//
// Partidas, equipos y mazos se guardan como texto JSON porque Realtime Database
// borra las listas y los objetos vacíos. Los campos cortos (at, rev, j, n) son
// los que comprueban las reglas de seguridad.

import { CONFIGURACION_FIREBASE } from '../../comun/firebase-config.js';
import { FASES } from './reglas.js';

const { firebase } = window;
const AHORA_EN_EL_SERVIDOR = firebase.database.ServerValue.TIMESTAMP;
const VERSION_DE_LOS_DATOS = 2;
const HORA = 60 * 60 * 1000;
const HORAS_EN_LA_LISTA = 12;
const HORAS_HASTA_BORRAR = 24;

let baseDeDatos;
let raiz;
let mazoEnMemoria = { id: null, canciones: null };
let dejarDeEscuchar = [];

// --- Conexión ----------------------------------------------------------------

/** Entra de forma anónima y devuelve el identificador de este móvil. */
export async function conectar() {
  firebase.initializeApp(CONFIGURACION_FIREBASE);
  baseDeDatos = firebase.database();
  raiz = baseDeDatos.ref('vinilo');
  const { user } = await firebase.auth().signInAnonymously();
  return user.uid;
}

export function escucharConexion(alCambiar) {
  baseDeDatos.ref('.info/connected').on('value', (dato) => alCambiar(Boolean(dato.val())));
}

// --- Leer y escribir datos ---------------------------------------------------

export const esCodigoValido = (codigo) => /^[A-Z]{6}$/.test(codigo);

export const esPermisoDenegado = (error) => /permission.denied/i.test(`${error?.code} ${error?.message}`);

function interpretar(texto) {
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

function leerPartida(dato) {
  const partida = dato.exists() ? interpretar(dato.val().j) : null;
  return partida?.version === VERSION_DE_LOS_DATOS ? partida : null;
}

function leerEquipos(dato) {
  const equipos = [];
  dato.forEach((hijo) => {
    const equipo = interpretar(hijo.val());
    if (equipo) equipos.push({ ...equipo, id: hijo.key });
  });
  return equipos.sort((a, b) => a.entroEn - b.entroEn || a.id.localeCompare(b.id));
}

const empaquetarPartida = (partida) => ({
  at: AHORA_EN_EL_SERVIDOR,
  rev: partida.revision,
  j: JSON.stringify(partida),
});

const empaquetarEquipo = ({ id, ...equipo }) => JSON.stringify(equipo);

const empaquetarMazo = ({ id, canciones }) => ({ id, j: JSON.stringify(canciones) });

/** Las partidas privadas y las terminadas no aparecen en la lista. */
function empaquetarAnuncio(partida) {
  if (!partida.esPublica || partida.fase === FASES.FINAL) return null;
  return { at: AHORA_EN_EL_SERVIDOR, n: partida.anfitrion.slice(0, 24) };
}

// En Realtime Database, escribir null equivale a borrar.
const borradoDe = (codigo) => ({
  [`partidas/${codigo}`]: null,
  [`lista/${codigo}`]: null,
  [`mazos/${codigo}`]: null,
});

// --- Partidas ----------------------------------------------------------------

export function escucharPartidasPublicas(alCambiar, alFallar) {
  const recientes = raiz.child('lista').orderByChild('at').limitToLast(30);
  recientes.on(
    'value',
    (dato) => {
      const visibles = [];
      const caducadas = [];
      dato.forEach((hijo) => {
        const { at, n } = hijo.val();
        const horas = (Date.now() - at) / HORA;
        if (horas < HORAS_EN_LA_LISTA) visibles.unshift({ codigo: hijo.key, anfitrion: n });
        else if (horas > HORAS_HASTA_BORRAR) caducadas.push(hijo.key);
      });
      alCambiar(visibles);
      limpiarCaducadas(caducadas);
    },
    alFallar,
  );
}

/** Las reglas permiten a cualquiera borrar partidas sin actividad desde hace un día. */
function limpiarCaducadas(codigos) {
  for (const codigo of codigos.slice(0, 3)) {
    raiz.update({ ...borradoDe(codigo), [`equipos/${codigo}`]: null }).catch(() => {});
  }
}

/** Avisa cada vez que cambian la partida o sus equipos, desde cualquier móvil. */
export function escucharPartida(codigo, { alCambiarPartida, alCambiarEquipos, alFallar }) {
  dejarPartida();
  const escuchar = (ruta, alCambiar) => {
    const referencia = raiz.child(ruta);
    referencia.on('value', alCambiar, alFallar);
    dejarDeEscuchar.push(() => referencia.off('value', alCambiar));
  };
  escuchar(`partidas/${codigo}`, (dato) => alCambiarPartida(leerPartida(dato)));
  escuchar(`equipos/${codigo}`, (dato) => alCambiarEquipos(leerEquipos(dato)));
}

export function dejarPartida() {
  dejarDeEscuchar.forEach((dejar) => dejar());
  dejarDeEscuchar = [];
  mazoEnMemoria = { id: null, canciones: null };
}

/** Estado actual en el servidor, o null si la partida no existe. */
export async function consultarPartida(codigo) {
  return leerPartida(await raiz.child(`partidas/${codigo}`).get());
}

export async function guardarPartidaNueva(codigo, partida, mazo, miId, equipo) {
  const nueva = { ...partida, version: VERSION_DE_LOS_DATOS, revision: 1 };
  await raiz.update({
    [`partidas/${codigo}`]: empaquetarPartida(nueva),
    [`lista/${codigo}`]: empaquetarAnuncio(nueva),
    [`mazos/${codigo}`]: empaquetarMazo(mazo),
    [`equipos/${codigo}/${miId}`]: empaquetarEquipo(equipo),
  });
}

/** Las reglas rechazan el cambio si otro móvil ha guardado antes la misma revisión. */
export async function guardarPartida(codigo, partida, mazoNuevo) {
  const cambios = {
    [`partidas/${codigo}`]: empaquetarPartida(partida),
    [`lista/${codigo}`]: empaquetarAnuncio(partida),
  };
  if (mazoNuevo) cambios[`mazos/${codigo}`] = empaquetarMazo(mazoNuevo);
  await raiz.update(cambios);
}

export async function borrarPartida(codigo) {
  await raiz.update({ ...borradoDe(codigo), [`equipos/${codigo}`]: null });
}

/** El mazo solo cambia al empezar, así que se descarga una vez y se guarda en memoria. */
export async function obtenerMazo(codigo, mazoId) {
  if (mazoEnMemoria.id !== mazoId) {
    const dato = (await raiz.child(`mazos/${codigo}`).get()).val();
    mazoEnMemoria = { id: dato?.id, canciones: interpretar(dato?.j) };
  }
  if (mazoEnMemoria.id !== mazoId || !mazoEnMemoria.canciones) {
    throw new Error('El mazo no corresponde a esta partida');
  }
  return mazoEnMemoria.canciones;
}

// --- Equipos -----------------------------------------------------------------

export async function estaDentro(codigo, miId) {
  return (await raiz.child(`equipos/${codigo}/${miId}`).get()).exists();
}

export async function guardarEquipo(codigo, miId, equipo) {
  await raiz.update({ [`equipos/${codigo}/${miId}`]: empaquetarEquipo(equipo) });
}

/** Si se va el último equipo, la partida se borra con él. */
export async function quitarEquipo(codigo, miId, { esElUltimo }) {
  await raiz.update({
    [`equipos/${codigo}/${miId}`]: null,
    ...(esElUltimo ? borradoDe(codigo) : {}),
  });
}
