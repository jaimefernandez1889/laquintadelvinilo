// Todo lo que sabe este móvil: lo que llega de Firebase, lo que pasa en pantalla
// y lo que se recuerda entre visitas.

import { PRIMER_ANIO, ULTIMO_ANIO } from './canciones.js';

const CLAVE_GUARDADO = 'quinta-vinilo-2';

export const estado = {
  // Lo que llega de Firebase
  miId: null,
  hayConexion: true,
  partida: undefined, // undefined: cargando · null: no existe
  equipos: null, // null: cargando
  partidasPublicas: null, // null: cargando

  // Lo que pasa en la pantalla
  mensajeDeEspera: 'Conectando…',
  error: '',
  aviso: '',
  codigoEscrito: '',
  guardando: false,
  creandoPartida: false,
  confirmandoFinal: false,
};

/** Se guarda en el navegador para seguir donde estabais al recargar. */
export const recuerdo = {
  codigoPartida: null,
  nombreEquipo: '',
  soloPincha: false,
  ajustes: {
    esPublica: true,
    listas: { espanol: true, internacional: true, navidad: true },
    desdeAnio: PRIMER_ANIO,
    hastaAnio: ULTIMO_ANIO,
    meta: 10,
    cancionesPropias: '',
  },
  borrador: crearBorrador(null),
};

/** Respuesta que el equipo está preparando y aún no ha enviado. */
export function crearBorrador(ronda) {
  return { ronda, hueco: null, titulo: '', artista: '', anio: '', conTraca: false, editando: false };
}

export function guardarRecuerdo() {
  try {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(recuerdo));
  } catch {
    // Sin almacenamiento (modo privado) se puede jugar igual.
  }
}

export function recuperarRecuerdo() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_GUARDADO));
    if (!guardado) return;
    Object.assign(recuerdo, guardado, { ajustes: { ...recuerdo.ajustes, ...guardado.ajustes } });
  } catch {
    // Si lo guardado está dañado, se empieza de cero.
  }
}
