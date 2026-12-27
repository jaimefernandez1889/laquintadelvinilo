// Prepara cada prueba (entrenamiento o simulacro) y la corrige. Sin pantalla.

import { ENTRENAMIENTOS, NIVELES, prepararPreguntas, prepararProgresivas } from './entrenamiento/indice.js';
import { corregir } from './nota.js';

export const letra = (indice) => 'ABCDE'[indice];

// Las partes del simulacro. Los tiempos son los del BAT-7, un test de aptitudes
// que se ha usado en Policía Local; las preguntas y su número son propios.
export const PARTES_DEL_SIMULACRO = {
  verbal: { nombre: 'Verbal', detalle: 'Analogías entre palabras', tipos: ['analogias'], preguntas: 32, minutos: 12 },
  espacial: { nombre: 'Espacial', detalle: 'Cubos desplegados', tipos: ['cubos'], preguntas: 28, minutos: 15 },
  atencion: { nombre: 'Atención', detalle: 'Contar símbolos', tipos: ['atencion'], preguntas: 80, minutos: 8 },
  razonamiento: { nombre: 'Razonamiento', detalle: 'Series de figuras', tipos: ['figuras'], preguntas: 32, minutos: 20 },
  numerica: { nombre: 'Numérica', detalle: 'Igualdades, series y tablas', tipos: ['igualdades', 'numeros', 'tablas'], preguntas: 32, minutos: 20, alternativas: 5 },
  ortografia: { nombre: 'Ortografía', detalle: 'Encontrar la palabra mal escrita', tipos: ['ortografia'], preguntas: 32, minutos: 10 },
};

/** El simulacro completo o, si se dice cuál, solo una de sus partes. */
export function crearSimulacro(cual = '') {
  const elegidas = cual ? [cual] : Object.keys(PARTES_DEL_SIMULACRO);
  return {
    clase: 'simulacro',
    cual,
    titulo: cual ? `Simulacro. ${PARTES_DEL_SIMULACRO[cual].nombre}` : 'Simulacro completo',
    fase: 'instrucciones',
    parte: 0,
    partes: elegidas.map((id) => {
      const { nombre, tipos, preguntas, minutos, alternativas = 4 } = PARTES_DEL_SIMULACRO[id];
      return {
        titulo: nombre,
        segundos: minutos * 60,
        alternativas,
        seguida: id === 'atencion',
        preguntas: prepararProgresivas(tipos, preguntas, alternativas),
        respuestas: Array(preguntas).fill(null),
      };
    }),
  };
}

export function crearEntrenamiento({ tipo, nivel, cuantas, modo }) {
  const preguntas = prepararPreguntas(tipo, Number(nivel), Number(cuantas));
  const nombre = tipo === 'mezcla' ? 'Mezcla de todo' : ENTRENAMIENTOS[tipo].nombre;
  const conReloj = modo === 'reloj';
  const parte = {
    titulo: `${nombre}. ${NIVELES[nivel]}`,
    segundos: conReloj ? preguntas.reduce((suma, p) => suma + ENTRENAMIENTOS[p.tipo].segundos, 0) : null,
    alternativas: 4,
    // Al marcar pasa sola a la siguiente: aquí lo que cuenta es la rapidez.
    seguida: conReloj && tipo === 'atencion',
    preguntas,
    respuestas: Array(preguntas.length).fill(null),
  };
  return {
    clase: 'entrenamiento',
    ajustes: { tipo, nivel, cuantas, modo },
    alMomento: modo === 'calma',
    titulo: parte.titulo,
    fase: 'instrucciones',
    parte: 0,
    partes: [parte],
  };
}

export function corregirParte(parte) {
  const claves = parte.preguntas.map(({ correcta }) => correcta);
  const porTipo = {};
  parte.preguntas.forEach(({ tipo }, i) => {
    const cuenta = (porTipo[ENTRENAMIENTOS[tipo].nombre] ??= { aciertos: 0, total: 0 });
    cuenta.total++;
    if (parte.respuestas[i] === claves[i]) cuenta.aciertos++;
  });
  return { ...corregir(parte.respuestas, claves, parte.alternativas), porTipo };
}

// Con varias partes, la nota es la media.
export function corregirPrueba(prueba) {
  const partes = prueba.partes.map((parte) => corregirParte(parte));
  const sumar = (campo) => partes.reduce((total, parte) => total + parte[campo], 0);
  const porTipo = {};
  for (const parte of partes) {
    for (const [nombre, { aciertos, total }] of Object.entries(parte.porTipo)) {
      const cuenta = (porTipo[nombre] ??= { aciertos: 0, total: 0 });
      cuenta.aciertos += aciertos;
      cuenta.total += total;
    }
  }
  return {
    partes,
    porTipo,
    nota: sumar('nota') / partes.length,
    aciertos: sumar('aciertos'),
    errores: sumar('errores'),
    blancos: sumar('blancos'),
    preguntas: sumar('preguntas'),
  };
}
