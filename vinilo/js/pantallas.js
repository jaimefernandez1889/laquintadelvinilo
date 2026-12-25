// Cada pantalla devuelve una lista de trozos de HTML. El pintor solo repinta
// los trozos que cambian, para no borrar lo que alguien está escribiendo.

import { LISTAS, PRIMER_ANIO, ULTIMO_ANIO, reunirCanciones } from './canciones.js';
import {
  INSTRUCCIONES,
  boton,
  datosDelEquipo,
  escapar,
  lineaDelTiempo,
  marcador,
  miLineaDelTiempo,
  opcion,
  tarjetaCancion,
} from './componentes.js';
import { dibujarCaracol } from './dibujos.js';
import { crearBorrador, estado, recuerdo } from './estado.js';
import {
  FASES,
  MINIMO_DE_CANCIONES,
  buscarEquipo,
  clasificacion,
  djFijo,
  equiposQueAdivinan,
  equiposQueJuegan,
  nombreDe,
  puntosDe,
  respuestaActual,
  sePuedeEmpezar,
} from './reglas.js';

/** Por debajo de esta cantidad, una partida puede quedarse sin canciones. */
const POCAS_CANCIONES = 40;

/** Decide qué pantalla toca según el estado de la partida y el papel de este equipo. */
export function elegirPantalla() {
  const { miId, partida, equipos } = estado;
  if (!miId) return 'espera';
  if (!recuerdo.codigoPartida) return 'inicio';
  if (partida === undefined || !equipos) return 'espera';
  if (partida === null) return 'noExiste';

  const miEquipo = buscarEquipo(equipos, miId);
  if (!miEquipo) return 'invitacion';
  if (partida.fase === FASES.SALA) return 'sala';
  if (partida.fase === FASES.DESTAPADA) return 'destapada';
  if (partida.fase === FASES.FINAL) return 'final';
  if (partida.pinchaId === miId) return 'pinchar';
  if (!partida.jugadores[miId]) return 'proximaCancion';

  const respuesta = respuestaActual(partida, miEquipo);
  prepararBorrador(partida.ronda, respuesta);
  return respuesta && !recuerdo.borrador.editando ? 'enviada' : 'adivinar';
}

/** En cada canción nueva se empieza con la respuesta en blanco. */
function prepararBorrador(ronda, respuesta) {
  if (recuerdo.borrador.ronda === ronda) return;
  recuerdo.borrador = { ...crearBorrador(ronda), ...respuesta };
}

const nombres = (equipos) => equipos.map((equipo) => escapar(equipo.nombre)).join(', ');

const conSigno = (numero) => {
  if (numero > 0) return `+${numero}`;
  return numero < 0 ? `−${-numero}` : '0';
};

// --- Antes de jugar ----------------------------------------------------------

function espera() {
  return [
    `<section class="tarjeta centrada">
      ${dibujarCaracol(190)}
      <h1>La Quinta del Vinilo</h1>
      <p>${escapar(estado.mensajeDeEspera)}</p>
    </section>`,
  ];
}

function inicio() {
  const { partidasPublicas } = estado;
  const mostrarFormulario = estado.creandoPartida || partidasPublicas?.length === 0;
  return [
    `<header class="cabecera">
      <div>
        <h1>La Quinta del Vinilo</h1>
        <p>Un móvil por equipo. Suena un tema y todos lo colocáis por su año.</p>
      </div>
      ${dibujarCaracol()}
    </header>`,
    `<section class="tarjeta">
      ${datosDelEquipo()}
      <p class="nota">Los demás verán este nombre.</p>
    </section>`,
    listaDePartidas(partidasPublicas),
    `<section class="tarjeta">
      <label for="codigo"><b>¿Tenéis un código?</b></label>
      <div class="fila-codigo">
        <input id="codigo" class="entrada-codigo" maxlength="6" autocomplete="off"
          autocapitalize="characters" spellcheck="false" placeholder="ABCDEF">
        ${boton('entrarConCodigo', 'Entrar')}
      </div>
    </section>`,
    mostrarFormulario ? ajustesDePartida() : '',
    mostrarFormulario ? rangoDeAnios() : '',
    mostrarFormulario ? recuentoDeCanciones() : '',
    mostrarFormulario ? cancionesPropias() : '',
    botonDeCrear(mostrarFormulario, partidasPublicas),
    INSTRUCCIONES,
    '<p class="nota"><a href="../">Ver todos los juegos</a></p>',
  ];
}

function listaDePartidas(partidas) {
  if (!partidas) return '<section class="tarjeta"><p>Buscando partidas…</p></section>';
  if (partidas.length === 0) return '';
  const botones = partidas.map(({ codigo, anfitrion }) =>
    boton('entrarEnPublica', `Entrar en la de ${escapar(anfitrion)}`, { clase: 'principal', valor: codigo }),
  );
  return `<section class="tarjeta"><h3>Partidas públicas</h3>${botones.join('')}</section>`;
}

function ajustesDePartida() {
  const { esPublica, listas, meta } = recuerdo.ajustes;
  const explicacion = esPublica
    ? 'Sale en la lista y entra cualquiera.'
    : 'No sale en la lista. Se entra con el código o el enlace.';

  return `
    <section class="tarjeta">
      <h3>Partida nueva</h3>
      <b>¿Quién puede entrar?</b>
      <div class="fila">
        ${opcion('elegirAcceso', 'Pública', esPublica, 'publica')}
        ${opcion('elegirAcceso', 'Privada', !esPublica, 'privada')}
      </div>
      <p class="nota">${explicacion}</p>
      <b>Canciones</b>
      <div class="fila">
        ${Object.entries(LISTAS)
          .map(([clave, { nombre }]) => opcion('alternarLista', nombre, listas[clave], clave))
          .join('')}
      </div>
      <b>Farolillos para ganar</b>
      <div class="fila">
        ${[6, 10, 15].map((cantidad) => opcion('elegirMeta', cantidad, meta === cantidad, cantidad)).join('')}
      </div>
    </section>`;
}

const ATAJOS_DE_ANIOS = [
  ['Todos', PRIMER_ANIO, ULTIMO_ANIO],
  ['Años 70', 1970, 1979],
  ['Años 80', 1980, 1989],
  ['Años 90', 1990, 1999],
  ['Los 2000', 2000, 2009],
  ['Desde 2010', 2010, ULTIMO_ANIO],
];

function rangoDeAnios() {
  const cantidad = ULTIMO_ANIO - PRIMER_ANIO + 1;
  const anios = Array.from({ length: cantidad }, (_, i) => `<option>${PRIMER_ANIO + i}</option>`).join('');
  const atajos = ATAJOS_DE_ANIOS.map(([texto, desde, hasta]) =>
    boton('elegirAnios', texto, { valor: `${desde}-${hasta}` }),
  );
  return `
    <section class="tarjeta">
      <h3>Años de las canciones</h3>
      <div class="fila-anios">
        <label for="desde-anio">Desde <select id="desde-anio">${anios}</select></label>
        <label for="hasta-anio">Hasta <select id="hasta-anio">${anios}</select></label>
      </div>
      <p class="nota">Los dos años están incluidos. También podéis usar un atajo:</p>
      <div class="fila fila-atajos">${atajos.join('')}</div>
    </section>`;
}

function recuentoDeCanciones() {
  const cantidad = reunirCanciones(recuerdo.ajustes).length;
  const canciones = cantidad === 1 ? '1 canción' : `${cantidad} canciones`;
  if (cantidad < MINIMO_DE_CANCIONES) {
    return `<p class="recuento" role="status"><b>${canciones}</b> Hacen falta al menos ${MINIMO_DE_CANCIONES}: ampliad los años o las listas.</p>`;
  }
  const aviso = cantidad < POCAS_CANCIONES ? ' Si se acaban, gana quien más farolillos tenga.' : '';
  return `<p class="recuento" role="status"><b>${canciones}</b> con estos años y listas.${aviso}</p>`;
}

const cancionesPropias = () => `
  <details class="tarjeta">
    <summary>Añadir canciones vuestras</summary>
    <textarea id="canciones-propias" rows="4" aria-label="Canciones propias"
      placeholder="Título; Artista; Año"></textarea>
    <p class="nota">Una por línea: Título; Artista; Año</p>
  </details>`;

function botonDeCrear(formularioVisible, partidasPublicas) {
  if (formularioVisible) return boton('crearPartida', 'Crear la partida', { clase: 'principal' });
  return partidasPublicas ? boton('mostrarFormulario', 'Crear una partida') : '';
}

function noExiste() {
  return [
    `<section class="tarjeta centrada">
      <h2 tabindex="-1">Esa partida no existe</h2>
      <p>Puede que haya terminado o que el código tenga una errata.</p>
      ${boton('salir', 'Volver al inicio', { clase: 'principal' })}
    </section>`,
  ];
}

function invitacion() {
  return [
    '<h2 tabindex="-1">Os han invitado a jugar</h2>',
    `<section class="tarjeta">
      ${datosDelEquipo()}
      ${boton('aceptarInvitacion', 'Entrar en la partida', { clase: 'principal' })}
    </section>`,
    INSTRUCCIONES,
  ];
}

function sala() {
  const { partida, equipos, miId } = estado;
  const listos = sePuedeEmpezar(equipos);
  const filas = equipos.map((equipo) => {
    const detalles = (equipo.soloPincha ? ' · DJ fijo' : '') + (equipo.id === miId ? ' (vosotros)' : '');
    return `<p><b>${escapar(equipo.nombre)}</b>${detalles}</p>`;
  });
  return [
    `<section class="tarjeta centrada">
      ${dibujarCaracol(150)}
      <h2 tabindex="-1">${partida.esPublica ? 'Partida pública' : 'Partida privada'}</h2>
      <span class="codigo">${escapar(recuerdo.codigoPartida)}</span>
      <p>Pasad el enlace a los demás equipos, o que escriban este código.</p>
    </section>`,
    boton('compartir', 'Compartir el enlace'),
    estado.aviso ? `<p role="status">${escapar(estado.aviso)}</p>` : '',
    `<section class="tarjeta"><h3>Ya están dentro</h3>${filas.join('')}</section>`,
    boton('empezar', 'Empezar a jugar', { clase: 'principal', desactivado: !listos }),
    listos ? '' : '<p>Falta al menos otro equipo.</p>',
  ];
}

// --- Durante una canción -----------------------------------------------------

function pinchar() {
  const { partida, equipos } = estado;
  const { titulo, artista } = partida.cancion;
  const busqueda = encodeURIComponent(`${titulo} ${artista}`);
  const adivinan = equiposQueAdivinan(partida, equipos);
  const listos = adivinan.filter((equipo) => respuestaActual(partida, equipo));
  const estanTodos = listos.length === adivinan.length;
  const nadieHaRespondido = listos.length === 0;

  const filas = adivinan.map(
    (equipo) => `<p>${escapar(equipo.nombre)}: <b>${listos.includes(equipo) ? 'listo' : 'pensando'}</b></p>`,
  );
  return [
    '<h2 tabindex="-1">Os toca pinchar</h2>',
    `<section class="tarjeta centrada">
      <p class="titulo-cancion">${escapar(titulo)}</p>
      <p>${escapar(artista)}</p>
    </section>`,
    `<div class="fila">
      ${enlaceExterno(`https://open.spotify.com/search/${busqueda}`, 'Buscar en Spotify')}
      ${enlaceExterno(`https://www.youtube.com/results?search_query=${busqueda}`, 'Buscar en YouTube')}
    </div>`,
    '<p>Que nadie vea esta pantalla.</p>',
    `<section class="tarjeta">
      <h3>Han respondido ${listos.length} de ${adivinan.length}</h3>
      ${filas.join('')}
    </section>`,
    adivinan.length
      ? ''
      : '<p>No queda nadie para adivinar. Si entra otro equipo, pulsad «cambiar» para que juegue.</p>',
    boton('destapar', estanTodos ? 'Destapar la canción' : 'Destapar sin esperar', {
      clase: estanTodos ? 'principal' : '',
      desactivado: nadieHaRespondido,
    }),
    nadieHaRespondido ? boton('cambiarCancion', 'No la conocemos, cambiar', { clase: 'discreto' }) : '',
    marcador(),
  ];
}

const enlaceExterno = (direccion, texto) =>
  `<a class="boton" target="_blank" rel="noopener" href="${direccion}">${texto}</a>`;

function adivinar() {
  const { partida, equipos, miId } = estado;
  const { borrador } = recuerdo;
  const { linea } = partida.jugadores[miId];
  const huecosYCanciones = linea.map((cancion, i) => tarjetaCancion(cancion) + botonHueco(linea, i + 1));

  return [
    `<h2 tabindex="-1">¿Dónde va?</h2>
    <p>Pincha <b>${escapar(nombreDe(equipos, partida.pinchaId))}</b>. Responded en secreto.</p>`,
    `<section class="linea">${botonHueco(linea, 0)}${huecosYCanciones.join('')}</section>`,
    `<section class="tarjeta">
      <p><b>Título y artista</b>: si acertáis los dos, 1 farolillo extra</p>
      <label for="respuesta-titulo">Título de la canción</label>
      <input id="respuesta-titulo" maxlength="70" autocomplete="off">
      <label for="respuesta-artista">Artista o grupo</label>
      <input id="respuesta-artista" maxlength="70" autocomplete="off">
      <label for="respuesta-anio"><b>Año exacto</b>, 1 farolillo extra</label>
      <input id="respuesta-anio" inputmode="numeric" maxlength="4" autocomplete="off">
    </section>`,
    `<section class="tarjeta">
      ${opcion(
        'alternarTraca',
        borrador.conTraca ? 'Traca encendida: +2 o −1' : 'Tirar la traca: +2 o −1',
        borrador.conTraca,
      )}
    </section>`,
    boton('enviarRespuesta', 'Listo, enviar', { clase: 'principal', desactivado: borrador.hueco === null }),
    marcador(),
    botonSustituirDj(),
  ];
}

function botonHueco(linea, hueco) {
  const elegido = recuerdo.borrador.hueco === hueco;
  return `
    <button class="boton hueco" data-accion="elegirHueco" data-valor="${hueco}" aria-pressed="${elegido}">
      ${elegido ? 'La ponemos aquí' : describirHueco(linea, hueco)}
    </button>`;
}

function describirHueco(linea, hueco) {
  const anterior = Number(linea[hueco - 1]?.anio);
  const siguiente = Number(linea[hueco]?.anio);
  if (hueco === 0) return `Antes de ${siguiente}`;
  if (hueco === linea.length) return `Después de ${anterior}`;
  return anterior === siguiente ? `También en ${anterior}` : `Entre ${anterior} y ${siguiente}`;
}

const botonSustituirDj = () =>
  boton('sustituirDj', 'El DJ no está: pinchamos nosotros', { clase: 'discreto' });

function enviada() {
  const { partida, equipos } = estado;
  const faltan = equiposQueAdivinan(partida, equipos).filter((equipo) => !respuestaActual(partida, equipo));
  const mensaje = faltan.length
    ? `Esperando a: ${nombres(faltan)}`
    : `Ya estáis todos. Destapa ${escapar(nombreDe(equipos, partida.pinchaId))}.`;
  return [
    `<section class="tarjeta centrada">
      ${dibujarCaracol(170)}
      <h2 tabindex="-1">Respuesta enviada</h2>
      <p>${mensaje}</p>
    </section>`,
    faltan.length ? '' : boton('destapar', 'El DJ no está, destapar nosotros', { clase: 'discreto' }),
    boton('editarRespuesta', 'Cambiar la respuesta'),
    marcador(),
    miLineaDelTiempo(),
    botonSustituirDj(),
  ];
}

function proximaCancion() {
  const { partida, equipos, miId } = estado;
  const miEquipo = buscarEquipo(equipos, miId);
  const sobraEsteDj = miEquipo.soloPincha && djFijo(equipos).id !== miId && partida.pinchaId;
  return [
    `<section class="tarjeta centrada">
      ${dibujarCaracol(170)}
      <h2 tabindex="-1">${sobraEsteDj ? 'Ya hay otro DJ fijo' : 'Entráis en la próxima canción'}</h2>
      ${sobraEsteDj ? '<p>Para jugar, salid y entrad sin marcar «solo pincha».</p>' : ''}
    </section>`,
    marcador(),
    botonSustituirDj(),
  ];
}

// --- Resultados --------------------------------------------------------------

function destapada() {
  const { partida, equipos, miId } = estado;
  const { cancion, resultados, validaId } = partida;
  const valido = validaId === miId;
  const conResultado = equiposQueJuegan(equipos).filter((equipo) => resultados[equipo.id]);

  return [
    `<h2 tabindex="-1">${tituloDelResultado(resultados[miId])}</h2>`,
    `<section class="tarjeta centrada">
      <span class="anio anio-grande">${Number(cancion.anio)}</span>
      <p class="titulo-cancion">${escapar(cancion.titulo)}</p>
      <p>${escapar(cancion.artista)}</p>
    </section>`,
    `<section class="tarjeta">
      <h3>En esta canción</h3>
      ${conResultado.map((equipo) => resultadoDeEquipo(equipo, resultados[equipo.id], valido)).join('')}
    </section>`,
    valido
      ? boton('siguienteCancion', 'Siguiente canción', { clase: 'principal' })
      : `<p>${escapar(nombreDe(equipos, validaId))} valida y pasa a la siguiente.</p>`,
    miLineaDelTiempo(),
    valido ? '' : boton('siguienteCancion', 'No están, pasar nosotros', { clase: 'discreto' }),
  ];
}

function tituloDelResultado(resultado) {
  if (!resultado || resultado.sinRespuesta) return 'Era esta';
  return resultado.sitioBien ? '¡Bien colocada!' : 'Ese no era el sitio';
}

function resultadoDeEquipo(equipo, resultado, puedoValidar) {
  const cabecera = `<b>${escapar(equipo.nombre)}: ${conSigno(puntosDe(resultado))}</b>`;
  if (resultado.sinRespuesta) {
    return `<div class="resultado"><p>${cabecera}<br>Sin respuesta</p></div>`;
  }

  const { sitioBien, conTraca, anio, anioExacto, titulo, artista, tituloYArtistaBien } = resultado;
  const textoAnio = anio ? `${escapar(anio)}${anioExacto ? ', clavado' : ', no es'}` : 'sin responder';
  const validacion = `
    <p>¿Título y artista bien?</p>
    <div class="fila">
      ${opcion('validar', 'Sí, +1', tituloYArtistaBien, `${equipo.id}:si`)}
      ${opcion('validar', 'No', !tituloYArtistaBien, `${equipo.id}:no`)}
    </div>`;
  return `
    <div class="resultado">
      <p>
        ${cabecera}<br>
        ${sitioBien ? 'Sitio bien' : 'Sitio mal'}${conTraca ? ', con traca' : ''}<br>
        Año: ${textoAnio}<br>
        Título: <b>${escapar(titulo || 'sin responder')}</b><br>
        Artista: <b>${escapar(artista || 'sin responder')}</b>
      </p>
      ${puedoValidar ? validacion : ''}
    </div>`;
}

function final() {
  const { partida, equipos } = estado;
  const { jugadores, maximo, primeros } = clasificacion(partida, equipos);
  const ganadores = primeros.map((equipo) => escapar(equipo.nombre)).join(' y ');
  const lineas = jugadores.map((equipo) =>
    lineaDelTiempo(`Línea de ${escapar(equipo.nombre)}`, partida.jugadores[equipo.id].linea),
  );
  return [
    `<section class="tarjeta centrada">
      ${dibujarCaracol(210)}
      <h2 tabindex="-1">${primeros.length > 1 ? 'Empate:' : 'Gana'} ${ganadores}</h2>
      <p>${maximo} farolillos encendidos</p>
    </section>`,
    marcador(),
    boton('empezar', 'Otra con los mismos equipos', {
      clase: 'principal',
      desactivado: !sePuedeEmpezar(equipos),
    }),
    ...lineas,
    boton('salir', 'Volver al inicio'),
  ];
}

export const PANTALLAS = {
  espera,
  inicio,
  noExiste,
  invitacion,
  sala,
  pinchar,
  adivinar,
  enviada,
  proximaCancion,
  destapada,
  final,
};
