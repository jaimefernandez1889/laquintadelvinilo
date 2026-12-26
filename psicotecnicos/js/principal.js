// Punto de entrada: atiende los toques, lleva el reloj y pinta.

import { direccionDe, leerDireccion, normalizar } from './codigo.js';
import { apuntarNota, estado, guardarPrueba } from './estado.js';
import { escribirTiempo, pantallaActual, ultimasNotas } from './pantallas.js';
import { corregirPrueba, crearEntrenamiento, crearExamen, crearSimulacro } from './pruebas.js';
import { avisarA, conectar, sincronizar, soltar } from './sincronizar.js';

const POCO_TIEMPO = 60;
const contenedor = document.getElementById('app');

const parteActual = () => estado.prueba.partes[estado.prueba.parte];

function pintar({ arriba = false } = {}) {
  const activo = document.activeElement?.dataset;
  const foco = activo?.accion && `[data-accion="${activo.accion}"][data-valor="${activo.valor}"]`;
  const desplazados = [...contenedor.querySelectorAll('.lienzo')].map((lienzo) => lienzo.scrollLeft);
  contenedor.innerHTML = pantallaActual();
  if (!arriba) contenedor.querySelectorAll('.lienzo').forEach((lienzo, i) => (lienzo.scrollLeft = desplazados[i] || 0));
  pintarReloj();
  guardarPrueba();
  if (arriba) {
    window.scrollTo(0, 0);
    contenedor.querySelector('h1').focus({ preventScroll: true });
  } else if (foco) {
    contenedor.querySelector(foco)?.focus({ preventScroll: true });
  }
}

// --- Reloj ---------------------------------------------------------------------

// Se guarda la hora de fin, no los segundos: así sigue corriendo aunque el móvil
// se bloquee o se recargue la página.
const quedan = () => (parteActual().fin - Date.now()) / 1000;
const hayReloj = () => estado.prueba?.fase === 'haciendo' && parteActual().segundos;

function pintarReloj() {
  const reloj = document.getElementById('reloj');
  if (!reloj || !hayReloj()) return;
  reloj.textContent = escribirTiempo(quedan());
  reloj.classList.toggle('poco', quedan() <= POCO_TIEMPO);
}

function vigilarReloj() {
  if (!hayReloj()) return;
  if (quedan() <= 0) {
    estado.prueba.sinTiempo = true;
    entregarParte();
  } else {
    pintarReloj();
  }
}

// --- Código personal ---------------------------------------------------------------

async function usarCodigo(opciones) {
  const { formulario } = estado;
  if (formulario.aviso === 'buscando') return;
  formulario.aviso = 'buscando';
  pintar();
  try {
    formulario.aviso = (await conectar(formulario, opciones)) ? null : 'noExiste';
  } catch (error) {
    console.warn('No se ha podido entrar con el código:', error);
    formulario.aviso = 'fallo';
  }
  // Con otro código guardado, un enlace que no vale no echa a nadie de su historial.
  if (formulario.aviso && estado.codigo) formulario.aviso = null;
  ponerDireccion();
  if (!estado.prueba) pintar({ arriba: !formulario.aviso });
}

// La dirección lleva siempre el código con el que se ha entrado.
function ponerDireccion() {
  const { pathname, search } = window.location;
  window.history.replaceState(null, '', `${pathname}${search}${estado.codigo ? direccionDe(estado.codigo) : ''}`);
}

function entrarPorLaDireccion() {
  if (estado.prueba) return;
  const suyo = leerDireccion(window.location.hash);
  if (suyo && (!estado.codigo || normalizar(suyo) !== normalizar(estado.codigo))) {
    Object.assign(estado.formulario, suyo);
    usarCodigo();
  } else {
    ponerDireccion();
    sincronizar();
  }
}

// Repinta solo lo que enseña notas, para no molestar en mitad de una prueba ni
// perder lo que se estuviera eligiendo en la portada.
function alSincronizar() {
  if (estado.prueba) return;
  const ultimas = document.getElementById('ultimas');
  if (estado.historial !== null) pintar();
  else if (ultimas) ultimas.innerHTML = ultimasNotas();
}

avisarA(alSincronizar);

// --- Acciones --------------------------------------------------------------------

function entregarParte() {
  const { prueba } = estado;
  if (prueba.parte < prueba.partes.length - 1) {
    prueba.parte++;
    prueba.fase = 'instrucciones';
  } else {
    prueba.fase = 'resultado';
    const { nota, aciertos, preguntas, errores } = corregirPrueba(prueba);
    if (aciertos + errores > 0) {
      apuntarNota({ fecha: Date.now(), clase: prueba.clase, titulo: prueba.titulo, nota, aciertos, errores, preguntas, ajustes: prueba.ajustes });
      sincronizar();
    }
  }
  pintar({ arriba: true });
}

const ACCIONES = {
  examen(valor) {
    estado.prueba = crearExamen(...valor.split('/'));
    pintar({ arriba: true });
  },
  simulacro() {
    estado.prueba = crearSimulacro();
    pintar({ arriba: true });
  },
  historial(filtro) {
    const seguia = estado.historial !== null;
    estado.historial = filtro;
    pintar({ arriba: !seguia });
  },
  sincronizar,
  pedirCodigo() {
    Object.assign(estado, { sinCodigo: false, historial: null });
    pintar({ arriba: true });
  },
  sinCodigo() {
    estado.sinCodigo = true;
    pintar({ arriba: true });
  },
  async soltarCodigo() {
    if (!window.confirm('Este dispositivo dejará de mostrar tus notas. Volverán a salir cuando pongas tu código. ¿Salir?')) return;
    try {
      await soltar();
    } catch {
      window.alert('Ahora no hay conexión para guardar tus notas, así que no se puede salir. Prueba más tarde.');
      return;
    }
    Object.assign(estado, { historial: null, sinCodigo: false, formulario: { nombre: '', numero: '', aviso: null } });
    ponerDireccion();
    pintar({ arriba: true });
  },
  crearCodigo: () => usarCodigo({ crear: true }),
  inicio() {
    estado.historial = null;
    pintar({ arriba: true });
  },
  comenzar() {
    const parte = parteActual();
    Object.assign(estado.prueba, { fase: 'haciendo', actual: 0, hojaAbierta: true });
    if (parte.segundos) parte.fin = Date.now() + parte.segundos * 1000;
    pintar({ arriba: true });
  },
  marcar(valor) {
    const { respuestas } = parteActual();
    const { actual } = estado.prueba;
    // Volver a tocar la misma la deja en blanco.
    respuestas[actual] = respuestas[actual] === Number(valor) ? null : Number(valor);
    pintar();
  },
  ir(valor) {
    estado.prueba.actual = Number(valor);
    pintar({ arriba: true });
  },
  ampliar() {
    estado.prueba.grande = !estado.prueba.grande;
    pintar();
  },
  entregar() {
    const blancos = parteActual().respuestas.filter((r) => r === null).length;
    const aviso = blancos === 1 ? 'Queda 1 pregunta en blanco.' : `Quedan ${blancos} preguntas en blanco.`;
    if (blancos && !window.confirm(`${aviso} ¿Entregar de todas formas?`)) return;
    entregarParte();
  },
  filtrar(valor) {
    estado.prueba.filtro = valor;
    pintar();
  },
  repetir() {
    const { clase, examen, partes, ajustes } = estado.prueba;
    if (examen) estado.prueba = crearExamen(examen, partes.length === 1 ? partes[0].ejercicio : undefined);
    else if (clase === 'simulacro') estado.prueba = crearSimulacro();
    else estado.prueba = crearEntrenamiento(ajustes);
    pintar({ arriba: true });
  },
  salir() {
    const enMarcha = estado.prueba.fase === 'haciendo' || estado.prueba.parte > 0;
    if (enMarcha && estado.prueba.fase !== 'resultado' && !window.confirm('Se perderán las respuestas de esta prueba. ¿Salir?')) return;
    estado.prueba = null;
    pintar({ arriba: true });
  },
};

contenedor.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-accion]');
  if (!boton || boton.disabled) return;
  // Si el tiempo acaba de agotarse, manda el reloj y no el toque.
  if (hayReloj() && quedan() <= 0) return vigilarReloj();
  ACCIONES[boton.dataset.accion](boton.dataset.valor);
});

contenedor.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (evento.target.id === 'codigo') {
    const datos = Object.fromEntries(new FormData(evento.target));
    Object.assign(estado.formulario, { nombre: datos.nombre.trim().replace(/\s+/g, ' '), numero: datos.numero });
    usarCodigo();
    return;
  }
  estado.prueba = crearEntrenamiento(Object.fromEntries(new FormData(evento.target)));
  pintar({ arriba: true });
});

contenedor.addEventListener(
  'toggle',
  (evento) => {
    if (estado.prueba?.fase === 'haciendo') {
      estado.prueba.hojaAbierta = evento.target.open;
      guardarPrueba();
    }
  },
  true,
);

setInterval(vigilarReloj, 500);

// Al volver a la página después de un rato: si está en la portada se recarga, por si
// hay una versión nueva, y si no, solo se traen las notas de otros dispositivos.
const RATO = 30 * 60 * 1000;
let ocultaDesde = Date.now();
document.addEventListener('visibilitychange', () => {
  vigilarReloj();
  if (document.hidden) ocultaDesde = Date.now();
  else if (Date.now() - ocultaDesde > RATO && !estado.prueba && estado.historial === null) window.location.reload();
  else sincronizar();
});
window.addEventListener('online', sincronizar);
window.addEventListener('hashchange', entrarPorLaDireccion);
navigator.serviceWorker?.register('sw.js').catch((error) => console.warn('Sin copia para usar sin conexión:', error));

try {
  pintar();
  vigilarReloj();
} catch (error) {
  // Lo guardado no se entiende (de otra versión o estropeado): se empieza de cero.
  console.error(error);
  estado.prueba = null;
  pintar();
}
entrarPorLaDireccion();
