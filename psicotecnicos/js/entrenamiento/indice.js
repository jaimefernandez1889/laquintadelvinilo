// Los entrenamientos que se ofrecen. Para añadir uno: su generador y una línea aquí.

import { analogia } from './analogias.js';
import { contarSimbolos } from './atencion.js';
import { barajar } from './azar.js';
import { problemaDeCalculo } from './calculo.js';
import { codigo } from './codigos.js';
import { cuboDesplegado } from './cubos.js';
import { serieDeDominos } from './dominos.js';
import { serieDeFiguras } from './figuras.js';
import { figuraGirada } from './giradas.js';
import { igualdad } from './igualdades.js';
import { ordenAlfabetico } from './orden.js';
import { antonimo, ortografia, sinonimo } from './palabrasverbales.js';
import { serieDeLetras, serieDeNumeros } from './series.js';
import { tablaIncompleta } from './tablas.js';

export const GRUPOS = ['Palabras', 'Números', 'Figuras', 'Atención y orden'];

// `segundos` es lo que se da por pregunta en los entrenamientos con tiempo.
export const ENTRENAMIENTOS = {
  sinonimos: { nombre: 'Sinónimos', grupo: 'Palabras', segundos: 15, generar: sinonimo },
  antonimos: { nombre: 'Antónimos', grupo: 'Palabras', segundos: 15, generar: antonimo },
  analogias: { nombre: 'Analogías', grupo: 'Palabras', segundos: 23, generar: analogia },
  ortografia: { nombre: 'Ortografía', grupo: 'Palabras', segundos: 19, generar: ortografia },
  numeros: { nombre: 'Series de números', grupo: 'Números', segundos: 38, generar: serieDeNumeros },
  igualdades: { nombre: 'Igualdades', grupo: 'Números', segundos: 38, generar: igualdad },
  tablas: { nombre: 'Tablas', grupo: 'Números', segundos: 38, generar: tablaIncompleta },
  calculo: { nombre: 'Cálculo', grupo: 'Números', segundos: 60, generar: problemaDeCalculo },
  figuras: { nombre: 'Series de figuras', grupo: 'Figuras', segundos: 38, generar: serieDeFiguras },
  cubos: { nombre: 'Cubos desplegados', grupo: 'Figuras', segundos: 45, generar: cuboDesplegado },
  giradas: { nombre: 'Figuras giradas', grupo: 'Figuras', segundos: 38, generar: figuraGirada },
  dominos: { nombre: 'Dominós', grupo: 'Figuras', segundos: 38, generar: serieDeDominos },
  atencion: { nombre: 'Contar símbolos', grupo: 'Atención y orden', segundos: 8, generar: contarSimbolos },
  letras: { nombre: 'Series de letras', grupo: 'Atención y orden', segundos: 38, generar: serieDeLetras },
  orden: { nombre: 'Orden alfabético', grupo: 'Atención y orden', segundos: 42, generar: ordenAlfabetico },
  codigos: { nombre: 'Códigos', grupo: 'Atención y orden', segundos: 42, generar: codigo },
};

export const NIVELES = { 1: 'Fácil', 2: 'Medio', 3: 'Difícil' };

// Dos preguntas son la misma si tienen los mismos datos, sea cual sea el orden de las opciones.
export const clave = ({ id, enunciado, cuerpo, dibujo, opciones }) => JSON.stringify([enunciado, id ?? cuerpo ?? dibujo ?? [...opciones].sort()]);

// Añade a `preguntas` las que falten hasta `cuantas`, sin repetir y repartiendo los tipos.
function reunir(preguntas, tipos, nivel, cuantas, alternativas) {
  const inicio = preguntas.size;
  for (let intento = 0; preguntas.size < inicio + cuantas && intento < cuantas * 100; intento++) {
    const pregunta = ENTRENAMIENTOS[tipos[preguntas.size % tipos.length]].generar(nivel, alternativas);
    preguntas.set(clave(pregunta), pregunta);
  }
}

export function prepararPreguntas(tipo, nivel, cuantas) {
  const preguntas = new Map();
  // En la mezcla, los tipos salen en un orden distinto cada vez.
  reunir(preguntas, tipo === 'mezcla' ? barajar(Object.keys(ENTRENAMIENTOS)) : [tipo], nivel, cuantas);
  return barajar([...preguntas.values()]);
}

// Para los simulacros: de menos a más difícil, con el mismo número de cada nivel.
export function prepararProgresivas(tipos, cuantas, alternativas) {
  const preguntas = new Map();
  for (const nivel of [1, 2, 3]) reunir(preguntas, tipos, nivel, Math.floor((cuantas + nivel - 1) / 3), alternativas);
  return [...preguntas.values()];
}
