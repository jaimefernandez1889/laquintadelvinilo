// Lo que ocurre al pulsar cada botón. El nombre de cada acción es el que lleva
// el botón en data-accion.

import { reunirCanciones } from './canciones.js';
import { crearBorrador, estado, recuerdo } from './estado.js';
import * as partidas from './partidas.js';
import { pintar } from './pintor.js';
import * as reglas from './reglas.js';

const LETRAS_DEL_CODIGO = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // Sin I ni O, que se confunden

/** Error con un mensaje que se puede enseñar tal cual a quien juega. */
export class ErrorParaElJugador extends Error {}

// --- Ayudas ------------------------------------------------------------------

function crearCodigo() {
  const numeros = crypto.getRandomValues(new Uint32Array(6));
  return Array.from(numeros, (numero) => LETRAS_DEL_CODIGO[numero % LETRAS_DEL_CODIGO.length]).join('');
}

const crearId = () => Math.random().toString(36).slice(2, 10);

function crearMiEquipo() {
  const { nombreEquipo, soloPincha } = recuerdo;
  const nombrePorDefecto = soloPincha ? 'DJ' : `Equipo ${crearId().slice(0, 2).toUpperCase()}`;
  return { nombre: nombreEquipo.trim() || nombrePorDefecto, entroEn: Date.now(), soloPincha };
}

/** Aplica un cambio a una copia de la partida y la guarda para todos los móviles. */
async function cambiarPartida(cambiar, mazoNuevo) {
  const codigo = recuerdo.codigoPartida;
  const revisionAnterior = estado.partida.revision;
  const partida = structuredClone(estado.partida);
  cambiar(partida);
  partida.revision = revisionAnterior + 1;

  try {
    await partidas.guardarPartida(codigo, partida, mazoNuevo);
  } catch (error) {
    if (!partidas.esPermisoDenegado(error)) throw error;
    // Si otro móvil ha guardado antes, vale su cambio y no hay nada que avisar.
    const enElServidor = await partidas.consultarPartida(codigo);
    const otroSeAdelanto = !enElServidor || enElServidor.revision > revisionAnterior;
    if (!otroSeAdelanto) throw error;
    return;
  }

  const sigueSiendoLaMisma = recuerdo.codigoPartida === codigo && estado.partida;
  if (sigueSiendoLaMisma && estado.partida.revision < partida.revision) estado.partida = partida;
}

const obtenerMazo = () => partidas.obtenerMazo(recuerdo.codigoPartida, estado.partida.mazoId);

// --- Entrar y salir ----------------------------------------------------------

/** Empieza a seguir una partida. Con null, vuelve al inicio. */
export function abrirPartida(codigo) {
  recuerdo.codigoPartida = codigo;
  recuerdo.borrador = crearBorrador(null);
  seguirPartida();
}

export function seguirPartida() {
  const codigo = recuerdo.codigoPartida;
  Object.assign(estado, {
    partida: undefined,
    equipos: null,
    codigoEscrito: '',
    creandoPartida: false,
    mensajeDeEspera: 'Entrando en la partida…',
  });
  history.replaceState(null, '', codigo ? `#${codigo}` : location.pathname);

  if (!codigo) {
    partidas.dejarPartida();
    return;
  }
  partidas.escucharPartida(codigo, {
    alCambiarPartida: (partida) => {
      estado.partida = partida;
      pintar();
    },
    alCambiarEquipos: (equipos) => {
      estado.equipos = equipos;
      pintar();
    },
    alFallar: (error) => {
      estado.error = explicarError(error);
      pintar();
    },
  });
}

async function entrar(codigo) {
  if (!partidas.esCodigoValido(codigo) || !(await partidas.consultarPartida(codigo))) {
    throw new ErrorParaElJugador('No existe ninguna partida con ese código.');
  }
  // Sin nombre, la pantalla de invitación se lo pedirá.
  const tieneDatos = recuerdo.nombreEquipo.trim() || recuerdo.soloPincha;
  if (tieneDatos && !(await partidas.estaDentro(codigo, estado.miId))) {
    await partidas.guardarEquipo(codigo, estado.miId, crearMiEquipo());
  }
  abrirPartida(codigo);
}

function elegirAnios(valor) {
  const [desdeAnio, hastaAnio] = valor.split('-').map(Number);
  Object.assign(recuerdo.ajustes, { desdeAnio, hastaAnio });
}

async function crearPartida() {
  const { ajustes } = recuerdo;
  const canciones = reunirCanciones(ajustes);
  if (canciones.length < reglas.MINIMO_DE_CANCIONES) {
    throw new ErrorParaElJugador('Hay muy pocas canciones. Elegid más listas o más años.');
  }

  const codigo = crearCodigo();
  const equipo = crearMiEquipo();
  const mazo = { id: crearId(), canciones };
  const partida = reglas.crearPartida({
    meta: ajustes.meta,
    esPublica: ajustes.esPublica,
    anfitrion: equipo.nombre,
    mazoId: mazo.id,
  });
  await partidas.guardarPartidaNueva(codigo, partida, mazo, estado.miId, equipo);
  abrirPartida(codigo);
}

async function compartir() {
  const direccion = `${location.origin}${location.pathname}#${recuerdo.codigoPartida}`;
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'La Quinta del Vinilo',
        text: `¡Jugamos a La Quinta del Vinilo! Partida ${recuerdo.codigoPartida}`,
        url: direccion,
      });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return; // Han cerrado el menú de compartir
    }
  }
  try {
    await navigator.clipboard.writeText(direccion);
    estado.aviso = 'Enlace copiado. Pegadlo donde queráis.';
  } catch {
    estado.aviso = `Copiad este enlace: ${direccion}`;
  }
}

/** Vuelve al inicio al momento y después avisa a Firebase. */
async function salir() {
  const { equipos, partida, miId } = estado;
  const codigo = recuerdo.codigoPartida;
  const estabaDentro = Boolean(reglas.buscarEquipo(equipos, miId));
  const esElUltimo = Boolean(partida) && equipos?.length === 1;

  abrirPartida(null);
  if (estabaDentro) await partidas.quitarEquipo(codigo, miId, { esElUltimo });
}

async function finalizar() {
  estado.confirmandoFinal = false;
  if (estado.partida.fase !== reglas.FASES.SALA) return cambiarPartida(reglas.terminar);

  // Si aún no había empezado, no hay resultado que enseñar: se borra.
  const codigo = recuerdo.codigoPartida;
  abrirPartida(null);
  return partidas.borrarPartida(codigo);
}

// --- Jugar -------------------------------------------------------------------

async function empezar() {
  const mazo = { id: crearId(), canciones: reglas.barajar(await obtenerMazo()) };
  await cambiarPartida((partida) => reglas.empezar(partida, estado.equipos, mazo.canciones, mazo.id), mazo);
}

async function ponerOtraCancion(pinchaId) {
  const mazo = await obtenerMazo();
  await cambiarPartida((partida) => reglas.ponerOtraCancion(partida, estado.equipos, pinchaId, mazo));
}

async function siguienteCancion() {
  const mazo = await obtenerMazo();
  await cambiarPartida((partida) => reglas.avanzar(partida, estado.equipos, mazo));
}

async function enviarRespuesta() {
  const { editando, ...respuesta } = recuerdo.borrador;
  const miEquipo = reglas.buscarEquipo(estado.equipos, estado.miId);
  await partidas.guardarEquipo(recuerdo.codigoPartida, estado.miId, { ...miEquipo, respuesta });
  recuerdo.borrador.editando = false;
}

function validar(valor) {
  const [equipoId, decision] = valor.split(':');
  return cambiarPartida((partida) => {
    partida.resultados[equipoId].tituloYArtistaBien = decision === 'si';
  });
}

// --- Lista de acciones -------------------------------------------------------

export const ACCIONES = {
  // Inicio
  cambiarSoloPincha: () => (recuerdo.soloPincha = !recuerdo.soloPincha),
  mostrarFormulario: () => (estado.creandoPartida = true),
  elegirAcceso: (valor) => (recuerdo.ajustes.esPublica = valor === 'publica'),
  alternarLista: (clave) => (recuerdo.ajustes.listas[clave] = !recuerdo.ajustes.listas[clave]),
  elegirAnios,
  elegirMeta: (meta) => (recuerdo.ajustes.meta = Number(meta)),
  crearPartida,
  entrarEnPublica: entrar,
  entrarConCodigo: () => entrar(estado.codigoEscrito),
  aceptarInvitacion: () => partidas.guardarEquipo(recuerdo.codigoPartida, estado.miId, crearMiEquipo()),

  // Partida
  compartir,
  salir,
  pedirFinal: () => (estado.confirmandoFinal = true),
  seguirJugando: () => (estado.confirmandoFinal = false),
  finalizar,
  empezar,

  // Quien pincha
  cambiarCancion: () => ponerOtraCancion(estado.partida.pinchaId),
  sustituirDj: () => ponerOtraCancion(estado.miId),
  destapar: () => cambiarPartida((partida) => reglas.destapar(partida, estado.equipos, estado.miId)),
  validar,
  siguienteCancion,

  // Quien adivina
  elegirHueco: (hueco) => (recuerdo.borrador.hueco = Number(hueco)),
  alternarTraca: () => (recuerdo.borrador.conTraca = !recuerdo.borrador.conTraca),
  enviarRespuesta,
  editarRespuesta: () => (recuerdo.borrador.editando = true),
};

export function explicarError(error) {
  if (error instanceof ErrorParaElJugador) return error.message;
  if (partidas.esPermisoDenegado(error)) return 'No se ha podido guardar. Revisad las reglas de Firebase.';
  return 'Algo ha fallado. Probad otra vez.';
}
