// Punto de entrada: atiende los toques, lleva el reloj y pinta.

import { apuntarNota, estado, guardarPrueba } from './estado.js';
import { escribirTiempo, pantallaActual } from './pantallas.js';
import { corregirPrueba, crearEntrenamiento, crearExamen, crearSimulacro } from './pruebas.js';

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
      apuntarNota({ fecha: Date.now(), titulo: prueba.titulo, nota, aciertos, preguntas, ajustes: prueba.ajustes });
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
  comenzar() {
    const parte = parteActual();
    Object.assign(estado.prueba, { fase: 'haciendo', actual: 0, hojaAbierta: false });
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
document.addEventListener('visibilitychange', vigilarReloj);

try {
  pintar();
  vigilarReloj();
} catch (error) {
  // Lo guardado no se entiende (de otra versión o estropeado): se empieza de cero.
  console.error(error);
  estado.prueba = null;
  pintar();
}
