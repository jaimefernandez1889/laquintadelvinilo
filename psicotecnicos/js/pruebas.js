// Prepara cada prueba (examen o entrenamiento) y la corrige. Sin pantalla.

import { EXAMENES, TIPOS } from './examenes.js';
import { ENTRENAMIENTOS, NIVELES, prepararPreguntas } from './entrenamiento/indice.js';
import { barajar } from './entrenamiento/azar.js';
import { corregir } from './nota.js';

// En 2025 fueron 40 preguntas en 28 minutos: 42 segundos cada una.
export const SEGUNDOS_POR_PREGUNTA = 42;

export const letra = (indice) => 'ABCDE'[indice];

export function crearExamen(idExamen, idEjercicio) {
  const examen = EXAMENES.find((e) => e.id === idExamen);
  const ejercicios = examen.ejercicios.filter((e) => !idEjercicio || e.id === Number(idEjercicio));
  return {
    clase: 'examen',
    examen: idExamen,
    titulo: examen.titulo + (idEjercicio ? `, ejercicio ${idEjercicio}` : ''),
    fase: 'instrucciones',
    parte: 0,
    partes: ejercicios.map((e) => ({
      ejercicio: e.id,
      titulo: `Ejercicio ${e.id}. ${e.titulo}`,
      segundos: e.minutos * 60,
      alternativas: e.alternativas,
      respuestas: Array(e.claves.length).fill(null),
    })),
  };
}

// El simulacro imita el formato de 2025 con preguntas reales de los otros años:
// las de cuatro opciones de los ejercicios de tipo ómnibus que sí puntúan.
export const SIMULACRO = { preguntas: 40, minutos: 28, alternativas: 4 };

export const reservaDelSimulacro = () =>
  EXAMENES.flatMap((examen) =>
    examen.ejercicios
      .filter((e) => e.titulo === 'Ómnibus' && e.alternativas === SIMULACRO.alternativas)
      .flatMap((e) =>
        Array.from(e.claves, (_, indice) => ({ examen: examen.id, ejercicio: e.id, indice })).filter(({ indice }) => !e.noPuntuan[e.primera + indice]),
      ),
  );

export function crearSimulacro() {
  const reales = barajar(reservaDelSimulacro()).slice(0, SIMULACRO.preguntas);
  return {
    clase: 'simulacro',
    titulo: 'Simulacro con el formato de 2025',
    fase: 'instrucciones',
    parte: 0,
    partes: [
      {
        titulo: 'Simulacro con el formato de 2025',
        segundos: SIMULACRO.minutos * 60,
        alternativas: SIMULACRO.alternativas,
        reales,
        respuestas: Array(reales.length).fill(null),
      },
    ],
  };
}

export function crearEntrenamiento({ tipo, nivel, cuantas, modo }) {
  const preguntas = prepararPreguntas(tipo, Number(nivel), Number(cuantas));
  const nombre = tipo === 'mezcla' ? 'Mezcla de todo' : ENTRENAMIENTOS[tipo].nombre;
  const parte = {
    titulo: `${nombre}. ${NIVELES[nivel]}`,
    segundos: modo === 'reloj' ? preguntas.length * SEGUNDOS_POR_PREGUNTA : null,
    alternativas: 4,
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

// Todo lo que hace falta para pintar una pregunta, venga de donde venga.
export function verPregunta(prueba, parte, indice) {
  if (parte.reales) {
    const { indice: original, ...origen } = parte.reales[indice];
    const pregunta = verPregunta(origen, origen, original);
    return { ...pregunta, numero: indice + 1, procedencia: `Examen de ${origen.examen}, pregunta ${pregunta.numero}` };
  }
  if (parte.preguntas) {
    const pregunta = parte.preguntas[indice];
    return { ...pregunta, numero: indice + 1, nombreTipo: ENTRENAMIENTOS[pregunta.tipo].nombre };
  }
  const examen = EXAMENES.find((e) => e.id === prueba.examen);
  const ejercicio = examen.ejercicios.find((e) => e.id === parte.ejercicio);
  const numero = ejercicio.primera + indice;
  const carpeta = `examenes/${examen.id}`;
  const contexto = typeof ejercicio.contexto === 'string' ? ejercicio.contexto : ejercicio.contexto[numero];
  return {
    numero,
    imagen: `${carpeta}/${ejercicio.id}-${numero}.png`,
    contexto: contexto && `${carpeta}/${contexto}.png`,
    correcta: 'ABCDE'.indexOf(ejercicio.claves[indice]),
    explicacion: ejercicio.explicaciones[numero],
    noPuntua: ejercicio.noPuntuan[numero],
    nombreTipo: TIPOS[ejercicio.tipos[indice]],
  };
}

export function corregirParte(prueba, parte) {
  const vistas = parte.respuestas.map((_, i) => verPregunta(prueba, parte, i));
  const claves = vistas.map((p) => (p.noPuntua ? null : p.correcta));
  const porTipo = {};
  vistas.forEach((pregunta, i) => {
    if (claves[i] === null) return;
    const cuenta = (porTipo[pregunta.nombreTipo] ??= { aciertos: 0, total: 0 });
    cuenta.total++;
    if (parte.respuestas[i] === claves[i]) cuenta.aciertos++;
  });
  return { ...corregir(parte.respuestas, claves, parte.alternativas), porTipo };
}

// Con varios ejercicios, la nota es la media, como dicen las bases.
export function corregirPrueba(prueba) {
  const partes = prueba.partes.map((parte) => corregirParte(prueba, parte));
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
