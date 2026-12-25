// Pasa el estado a la página. Solo cambia los trozos que son distintos, para no
// borrar lo que alguien escribe ni cerrar lo que ha desplegado.

import { barraDePartida, escapar } from './componentes.js';
import { estado, guardarRecuerdo, recuerdo } from './estado.js';
import { PANTALLAS, elegirPantalla } from './pantallas.js';

const contenedor = document.getElementById('juego');

let pantallaActual = null;
let trozosPintados = [];

export const obtenerPantallaActual = () => pantallaActual;

export function pintar() {
  const pantalla = elegirPantalla();
  const esOtraPantalla = pantalla !== pantallaActual;
  const esLaPrimera = pantallaActual === null;

  if (esOtraPantalla) {
    estado.confirmandoFinal = false;
    estado.aviso = '';
    contenedor.replaceChildren();
    trozosPintados = [];
    pantallaActual = pantalla;
  }

  pintarTrozos([mensajeDeError(), barraSiHayPartida(pantalla), ...PANTALLAS[pantalla]()]);
  rellenarCampos();
  guardarRecuerdo();

  if (esOtraPantalla && !esLaPrimera) irAlPrincipio();
}

const mensajeDeError = () =>
  estado.error ? `<p class="tarjeta alerta" role="alert">${escapar(estado.error)}</p>` : '';

const barraSiHayPartida = (pantalla) =>
  estado.miId && recuerdo.codigoPartida && pantalla !== 'noExiste' ? barraDePartida() : '';

function pintarTrozos(trozos) {
  trozos.forEach((html, indice) => {
    if (trozosPintados[indice] === html) return;
    const elemento = contenedor.children[indice] || crearTrozo();
    const estabaDesplegado = elemento.querySelector('details')?.open;
    elemento.innerHTML = html;
    if (estabaDesplegado) elemento.querySelector('details')?.setAttribute('open', '');
  });

  // Los trozos que sobran, por ejemplo si se ha ido un equipo.
  while (contenedor.children.length > trozos.length) contenedor.lastElementChild.remove();
  trozosPintados = trozos;
}

function crearTrozo() {
  const elemento = document.createElement('div');
  elemento.className = 'trozo';
  contenedor.append(elemento);
  return elemento;
}

/** Los valores van aparte del HTML: así escribir no obliga a repintar el campo. */
function rellenarCampos() {
  const { borrador, ajustes, nombreEquipo } = recuerdo;
  const valores = {
    'nombre-equipo': nombreEquipo,
    codigo: estado.codigoEscrito,
    'desde-anio': String(ajustes.desdeAnio),
    'hasta-anio': String(ajustes.hastaAnio),
    'canciones-propias': ajustes.cancionesPropias,
    'respuesta-titulo': borrador.titulo,
    'respuesta-artista': borrador.artista,
    'respuesta-anio': borrador.anio,
  };
  for (const [id, valor] of Object.entries(valores)) {
    const campo = document.getElementById(id);
    if (campo && campo.value !== valor) campo.value = valor;
  }
}

function irAlPrincipio() {
  window.scrollTo(0, 0);
  contenedor.querySelector('h2')?.focus({ preventScroll: true });
}

/** Al repintar una opción se pierde el foco; se devuelve a la misma. */
export function devolverFoco(accion, valor) {
  const opciones = [...contenedor.querySelectorAll('button[aria-pressed]')];
  opciones
    .find((opcion) => opcion.dataset.accion === accion && opcion.dataset.valor === valor)
    ?.focus({ preventScroll: true });
}
