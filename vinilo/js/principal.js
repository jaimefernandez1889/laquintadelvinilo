// Punto de entrada: conecta con Firebase y atiende los toques y lo que se escribe.

import { ACCIONES, ErrorParaElJugador, abrirPartida, explicarError, seguirPartida } from './acciones.js';
import { dibujarBanderines } from './dibujos.js';
import { estado, guardarRecuerdo, recuerdo, recuperarRecuerdo } from './estado.js';
import * as partidas from './partidas.js';
import { devolverFoco, obtenerPantallaActual, pintar } from './pintor.js';

const ESPERA_MAXIMA_AL_GUARDAR = 8000;
const ESPERA_ANTES_DE_AVISAR = 10000;

const contenedor = document.getElementById('juego');

// --- Botones -----------------------------------------------------------------

// Las acciones van en cola y de una en una: un toque rápido no se pierde y uno
// repetido no cuenta doble.
let cola = Promise.resolve();
const enEspera = new Set();

contenedor.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion]');
  if (!boton || boton.disabled) return;
  const { accion, valor } = boton.dataset;

  // Salir y compartir no esperan a nadie. Además, el navegador solo deja
  // compartir justo después del toque.
  if (accion === 'salir' || accion === 'compartir') {
    estado.error = '';
    ACCIONES[accion]()
      .catch(() => {})
      .finally(pintar);
    pintar();
    return;
  }
  ponerEnCola(accion, valor);
});

function ponerEnCola(accion, valor) {
  const clave = `${accion}:${valor}`;
  if (enEspera.has(clave)) return;
  enEspera.add(clave);

  const pantalla = obtenerPantallaActual();
  const ronda = estado.partida?.ronda;
  cola = cola.then(async () => {
    // Si mientras esperaba ha cambiado la pantalla, el botón ya no tiene sentido.
    const sigueVigente = pantalla === obtenerPantallaActual() && ronda === estado.partida?.ronda;
    if (sigueVigente) await ejecutar(accion, valor);
    enEspera.delete(clave);
  });
}

async function ejecutar(accion, valor) {
  estado.error = '';
  try {
    const resultado = ACCIONES[accion](valor);
    if (resultado instanceof Promise) {
      estado.guardando = true;
      pintar();
      await conTiempoLimite(resultado);
    }
  } catch (error) {
    estado.error = explicarError(error);
  }
  estado.guardando = false;
  pintar();
  devolverFoco(accion, valor);
}

/** Firebase guarda los cambios pendientes y los envía cuando vuelve la conexión. */
function conTiempoLimite(promesa) {
  let reloj;
  const limite = new Promise((_, rechazar) => {
    const aviso = new ErrorParaElJugador('La conexión va lenta. Se guardará en cuanto vuelva.');
    reloj = setTimeout(() => rechazar(aviso), ESPERA_MAXIMA_AL_GUARDAR);
  });
  return Promise.race([promesa, limite]).finally(() => clearTimeout(reloj));
}

// --- Campos de texto ---------------------------------------------------------

const AL_ESCRIBIR = {
  'nombre-equipo': (campo) => (recuerdo.nombreEquipo = campo.value),
  'canciones-propias': (campo) => {
    recuerdo.ajustes.cancionesPropias = campo.value;
    pintar(); // Cambia el recuento de canciones
  },
  // Si los años se cruzan, el otro se mueve para que el rango siga siendo válido.
  'desde-anio': (campo) => {
    const { ajustes } = recuerdo;
    ajustes.desdeAnio = Number(campo.value);
    ajustes.hastaAnio = Math.max(ajustes.desdeAnio, ajustes.hastaAnio);
    pintar();
  },
  'hasta-anio': (campo) => {
    const { ajustes } = recuerdo;
    ajustes.hastaAnio = Number(campo.value);
    ajustes.desdeAnio = Math.min(ajustes.desdeAnio, ajustes.hastaAnio);
    pintar();
  },
  'respuesta-titulo': (campo) => (recuerdo.borrador.titulo = campo.value),
  'respuesta-artista': (campo) => (recuerdo.borrador.artista = campo.value),
  'respuesta-anio': (campo) => {
    campo.value = campo.value.replace(/\D/g, '');
    recuerdo.borrador.anio = campo.value;
  },
  codigo: (campo) => {
    campo.value = campo.value.toUpperCase().replace(/[^A-Z]/g, '');
    estado.codigoEscrito = campo.value;
  },
};

contenedor.addEventListener('input', ({ target: campo }) => {
  AL_ESCRIBIR[campo.id]?.(campo);
  guardarRecuerdo();
});

// --- Enlaces de invitación (…/vinilo/#CODIGO) --------------------------------

function codigoDelEnlace() {
  const codigo = location.hash.slice(1).toUpperCase();
  return partidas.esCodigoValido(codigo) ? codigo : null;
}

window.addEventListener('hashchange', () => {
  const codigo = codigoDelEnlace();
  if (!estado.miId || !codigo || codigo === recuerdo.codigoPartida) return;
  abrirPartida(codigo);
  pintar();
});

// --- Arranque ----------------------------------------------------------------

async function arrancar() {
  document.getElementById('banderines').innerHTML = dibujarBanderines();
  recuperarRecuerdo();
  recuerdo.codigoPartida = codigoDelEnlace() || recuerdo.codigoPartida;
  pintar();

  const avisoDeLentitud = setTimeout(() => {
    estado.mensajeDeEspera = 'Está tardando. Mirad la conexión del móvil.';
    pintar();
  }, ESPERA_ANTES_DE_AVISAR);

  try {
    estado.miId = await partidas.conectar();
    escucharLoGeneral();
    seguirPartida();
  } catch (error) {
    const faltaActivarlo = /operation-not-allowed|admin-restricted/.test(error?.code);
    estado.mensajeDeEspera = faltaActivarlo
      ? 'Falta activar el acceso anónimo en Firebase.'
      : 'No se ha podido conectar. Mirad la conexión y recargad la página.';
  }
  clearTimeout(avisoDeLentitud);
  pintar();
}

function escucharLoGeneral() {
  // Al arrancar, Firebase avisa de que no hay conexión antes de conectarse por primera vez.
  let seHaConectado = false;
  partidas.escucharConexion((hayConexion) => {
    seHaConectado ||= hayConexion;
    estado.hayConexion = hayConexion || !seHaConectado;
    pintar();
  });
  partidas.escucharPartidasPublicas(
    (lista) => {
      estado.partidasPublicas = lista;
      // Si el formulario ya se ve, no desaparece porque alguien abra otra partida.
      if (lista.length === 0) estado.creandoPartida = true;
      pintar();
    },
    (error) => {
      estado.partidasPublicas = [];
      estado.error = explicarError(error);
      pintar();
    },
  );
}

arrancar();
