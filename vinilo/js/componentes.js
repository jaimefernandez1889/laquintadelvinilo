// Trozos de HTML que se repiten en varias pantallas.

import { dibujarFarolillo } from './dibujos.js';
import { estado, recuerdo } from './estado.js';
import { FASES, buscarEquipo, equiposQueJuegan } from './reglas.js';

/** Escapa los textos que escriben otros jugadores antes de ponerlos en el HTML. */
export const escapar = (texto) =>
  String(texto ?? '').replace(/[&<>"']/g, (caracter) => `&#${caracter.charCodeAt(0)};`);

export function boton(accion, texto, { clase = '', valor = '', desactivado = false } = {}) {
  return `
    <button class="boton ${clase}" data-accion="${accion}" data-valor="${escapar(valor)}"
      ${desactivado ? 'disabled' : ''}>${texto}</button>`;
}

/** Botón que se queda marcado. */
export function opcion(accion, texto, marcada, valor = '') {
  return `
    <button class="boton" data-accion="${accion}" data-valor="${escapar(valor)}"
      aria-pressed="${Boolean(marcada)}">${texto}</button>`;
}

export const tarjetaCancion = (cancion) => `
  <div class="cancion">
    <span class="anio">${Number(cancion.anio)}</span>
    <span><b>${escapar(cancion.titulo)}</b><br>${escapar(cancion.artista)}</span>
  </div>`;

export function marcador() {
  const { partida, equipos, miId } = estado;
  const filas = equiposQueJuegan(equipos).map((equipo) => {
    const farolillos = Number(partida.jugadores[equipo.id]?.farolillos || 0);
    const dibujos = Array.from({ length: partida.meta }, (_, i) => dibujarFarolillo(i < farolillos));
    return `
      <div class="puntuacion">
        <span><b>${escapar(equipo.nombre)}</b>${equipo.id === miId ? ' (vosotros)' : ''}: ${farolillos}</span>
        <div class="farolillos">${dibujos.join('')}</div>
      </div>`;
  });
  return `<section class="tarjeta"><h3>Farolillos</h3>${filas.join('')}</section>`;
}

export const lineaDelTiempo = (titulo, linea) => `
  <details class="tarjeta">
    <summary>${titulo}</summary>
    <div class="linea">${linea.map(tarjetaCancion).join('')}</div>
  </details>`;

export function miLineaDelTiempo() {
  const linea = estado.partida.jugadores[estado.miId]?.linea;
  return linea ? lineaDelTiempo(`Vuestra línea del tiempo (${linea.length})`, linea) : '';
}

export function barraDePartida() {
  const { partida, equipos, miId } = estado;
  if (estado.confirmandoFinal) {
    return `
      <section class="tarjeta">
        <h3>¿Finalizar la partida para todos?</h3>
        <div class="fila">
          ${boton('finalizar', 'Sí, finalizar', { clase: 'principal' })}
          ${boton('seguirJugando', 'Seguir jugando')}
        </div>
      </section>`;
  }

  const miEquipo = buscarEquipo(equipos, miId);
  const lineas = [`<b>Partida ${escapar(recuerdo.codigoPartida)}</b>`];
  if (miEquipo) lineas.push(escapar(miEquipo.nombre));
  if (!estado.hayConexion) lineas.push('Sin conexión, reintentando…');
  else if (estado.guardando) lineas.push('Guardando…');

  const puedeFinalizar = miEquipo && partida && partida.fase !== FASES.FINAL;
  return `
    <nav class="barra">
      <span>${lineas.join('<br>')}</span>
      <span class="barra-botones">
        ${boton('salir', 'Salir')}
        ${puedeFinalizar ? boton('pedirFinal', 'Finalizar') : ''}
      </span>
    </nav>`;
}

export const datosDelEquipo = () => `
  <label for="nombre-equipo"><b>Nombre de vuestro equipo</b></label>
  <input id="nombre-equipo" maxlength="24" autocomplete="off" placeholder="Los cuñados">
  ${opcion('cambiarSoloPincha', 'Este móvil solo pincha (DJ fijo)', recuerdo.soloPincha)}`;

export const INSTRUCCIONES = `
  <section class="tarjeta">
    <h3>Cómo se juega</h3>
    <ol>
      <li>Cada equipo empieza con una canción en su línea del tiempo.</li>
      <li>Uno pincha: ve la canción en secreto y la pone en Spotify o YouTube, o la tararea.</li>
      <li>Los demás la colocan por año en su línea, en secreto y a la vez.</li>
      <li>Quien pincha destapa y valida. En la siguiente canción pincha otro.</li>
      <li>Sitio bien: 1 farolillo. Título y artista: 1 más. Año exacto: 1 más.</li>
      <li>Con la traca, acertar el sitio vale 2 y fallarlo quita 1.</li>
    </ol>
  </section>`;
