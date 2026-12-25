// Reglas del juego. Son funciones puras: no tocan la pantalla ni Firebase.
// Las que cambian la partida reciben una copia y la modifican.

export const FASES = {
  SALA: 'sala',
  JUGANDO: 'jugando',
  DESTAPADA: 'destapada',
  FINAL: 'final',
};

/** Canciones necesarias para crear una partida. */
export const MINIMO_DE_CANCIONES = 15;

// --- Equipos -----------------------------------------------------------------

export const buscarEquipo = (equipos, id) => equipos?.find((equipo) => equipo.id === id);

export const nombreDe = (equipos, id) => buscarEquipo(equipos, id)?.nombre || 'Un equipo';

/** Equipos que puntúan: todos menos el DJ fijo. */
export const equiposQueJuegan = (equipos) => equipos.filter((equipo) => !equipo.soloPincha);

export const djFijo = (equipos) => equipos.find((equipo) => equipo.soloPincha);

/** Equipos que tienen que adivinar la canción que suena. */
export const equiposQueAdivinan = (partida, equipos) =>
  equiposQueJuegan(equipos).filter(
    (equipo) => equipo.id !== partida.pinchaId && partida.jugadores[equipo.id],
  );

/** Respuesta del equipo en esta ronda, o null si todavía no ha enviado ninguna. */
export const respuestaActual = (partida, equipo) =>
  equipo.respuesta?.ronda === partida.ronda ? equipo.respuesta : null;

export function sePuedeEmpezar(equipos) {
  const minimo = djFijo(equipos) ? 1 : 2;
  return equiposQueJuegan(equipos).length >= minimo;
}

// --- Comprobar respuestas ----------------------------------------------------

/** El hueco 0 va antes de la primera canción; el último, después de la última. */
function encajaEnLaLinea(linea, hueco, anio) {
  const anterior = linea[hueco - 1];
  const siguiente = linea[hueco];
  return (!anterior || anterior.anio <= anio) && (!siguiente || siguiente.anio >= anio);
}

/** Quita tildes, mayúsculas, espacios y signos para comparar textos escritos a mano. */
function simplificar(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** Propuesta automática: después, quien valida puede cambiarla. */
function aciertaTituloYArtista(respuesta, cancion) {
  const escrito = simplificar(`${respuesta.titulo} ${respuesta.artista}`);
  const contiene = (texto) => {
    const buscado = simplificar(texto);
    return buscado !== '' && escrito.includes(buscado);
  };

  const tituloSinParentesis = cancion.titulo.replace(/\(.*?\)/g, '');
  const artistas = cancion.artista.split(/ y |,|&/);
  return [cancion.titulo, tituloSinParentesis].some(contiene) && artistas.some(contiene);
}

function corregir(respuesta, linea, cancion) {
  const hueco = Number(respuesta?.hueco);
  const huecoValido = respuesta && hueco >= 0 && hueco <= linea.length;
  if (!huecoValido) return { sinRespuesta: true };

  return {
    hueco,
    sitioBien: encajaEnLaLinea(linea, hueco, cancion.anio),
    conTraca: Boolean(respuesta.conTraca),
    titulo: String(respuesta.titulo || ''),
    artista: String(respuesta.artista || ''),
    tituloYArtistaBien: aciertaTituloYArtista(respuesta, cancion),
    anio: String(respuesta.anio || ''),
    anioExacto: Number(respuesta.anio) === cancion.anio,
  };
}

/** Farolillos que gana (o pierde) un equipo con su resultado. */
export function puntosDe(resultado) {
  if (resultado.sinRespuesta) return 0;

  let puntos = 0;
  if (resultado.sitioBien) puntos += resultado.conTraca ? 2 : 1;
  else if (resultado.conTraca) puntos -= 1;
  if (resultado.tituloYArtistaBien) puntos += 1;
  if (resultado.anioExacto) puntos += 1;
  return puntos;
}

// --- Desarrollo de la partida ------------------------------------------------

export function crearPartida({ meta, esPublica, anfitrion, mazoId }) {
  return {
    fase: FASES.SALA,
    ronda: 0,
    meta,
    esPublica,
    anfitrion,
    mazoId,
    siguienteCarta: 0,
    jugadores: {},
    resultados: {},
    cancion: null,
    pinchaId: null,
    validaId: null,
  };
}

export function barajar(canciones) {
  const mazo = [...canciones];
  for (let i = mazo.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mazo[i], mazo[j]] = [mazo[j], mazo[i]];
  }
  return mazo;
}

/** Da una canción inicial a cada equipo que aún no tenga línea del tiempo. */
function repartirLineas(partida, equipos, mazo) {
  for (const equipo of equiposQueJuegan(equipos)) {
    const quedanCartas = partida.siguienteCarta < mazo.length;
    if (partida.jugadores[equipo.id] || !quedanCartas) continue;
    partida.jugadores[equipo.id] = { farolillos: 0, linea: [mazo[partida.siguienteCarta++]] };
  }
}

/**
 * Reparte línea a los equipos nuevos y saca la siguiente canción.
 * Si no quedan canciones, la partida termina.
 */
export function ponerOtraCancion(partida, equipos, pinchaId, mazo) {
  repartirLineas(partida, equipos, mazo);
  const cancion = mazo[partida.siguienteCarta++];
  partida.ronda += 1;
  partida.resultados = {};
  partida.validaId = null;

  if (!cancion) {
    partida.fase = FASES.FINAL;
    return;
  }
  partida.fase = FASES.JUGANDO;
  partida.cancion = cancion;
  partida.pinchaId = pinchaId;
}

export function empezar(partida, equipos, mazo, mazoId) {
  partida.mazoId = mazoId;
  partida.siguienteCarta = 0;
  partida.jugadores = {};

  const primero = djFijo(equipos) || equiposQueJuegan(equipos)[0];
  ponerOtraCancion(partida, equipos, primero.id, mazo);
}

export function destapar(partida, equipos, validaId) {
  for (const equipo of equiposQueAdivinan(partida, equipos)) {
    partida.resultados[equipo.id] = corregir(
      respuestaActual(partida, equipo),
      partida.jugadores[equipo.id].linea,
      partida.cancion,
    );
  }
  partida.fase = FASES.DESTAPADA;
  partida.validaId = validaId;
}

function repartirPuntos(partida) {
  for (const [id, resultado] of Object.entries(partida.resultados)) {
    const jugador = partida.jugadores[id];
    if (!jugador) continue;
    jugador.farolillos = Math.max(0, jugador.farolillos + puntosDe(resultado));
    if (resultado.sitioBien) jugador.linea.splice(resultado.hueco, 0, partida.cancion);
  }
}

export function clasificacion(partida, equipos) {
  const jugadores = equiposQueJuegan(equipos).filter((equipo) => partida.jugadores[equipo.id]);
  const farolillosDe = (equipo) => partida.jugadores[equipo.id].farolillos;
  const maximo = Math.max(0, ...jugadores.map(farolillosDe));
  return { jugadores, maximo, primeros: jugadores.filter((equipo) => farolillosDe(equipo) === maximo) };
}

/** Suma los puntos y pasa a la siguiente canción, o termina si ya hay ganador. */
export function avanzar(partida, equipos, mazo) {
  repartirPuntos(partida);

  const jugadores = equiposQueJuegan(equipos);
  const fijo = djFijo(equipos);
  const siguiente = jugadores.findIndex((equipo) => equipo.id === partida.pinchaId) + 1;

  // Solo se gana cuando todos han pinchado las mismas veces y no hay empate.
  const vueltaCompleta = Boolean(fijo) || siguiente >= jugadores.length;
  const { maximo, primeros } = clasificacion(partida, equipos);
  if (vueltaCompleta && maximo >= partida.meta && primeros.length === 1) {
    terminar(partida);
    return;
  }

  const pincha = fijo || jugadores[siguiente % jugadores.length];
  ponerOtraCancion(partida, equipos, pincha.id, mazo);
}

export function terminar(partida) {
  partida.fase = FASES.FINAL;
  partida.resultados = {};
}
