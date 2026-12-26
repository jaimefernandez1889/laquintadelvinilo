// Los entrenamientos que se ofrecen. Para añadir uno: su generador y una línea aquí.

import { barajar } from './azar.js';
import { problemaDeCalculo } from './calculo.js';
import { codigo } from './codigos.js';
import { cuboDesplegado } from './cubos.js';
import { serieDeDominos } from './dominos.js';
import { figuraGirada } from './giradas.js';
import { ordenAlfabetico } from './orden.js';
import { serieDeLetras, serieDeNumeros } from './series.js';

export const ENTRENAMIENTOS = {
  numeros: { nombre: 'Series de números', generar: serieDeNumeros },
  letras: { nombre: 'Series de letras', generar: serieDeLetras },
  calculo: { nombre: 'Cálculo', generar: problemaDeCalculo },
  codigos: { nombre: 'Códigos', generar: codigo },
  orden: { nombre: 'Orden alfabético', generar: ordenAlfabetico },
  giradas: { nombre: 'Figuras giradas', generar: figuraGirada },
  cubos: { nombre: 'Cubos desplegados', generar: cuboDesplegado },
  dominos: { nombre: 'Dominós', generar: serieDeDominos },
};

export const NIVELES = { 1: 'Fácil', 2: 'Medio', 3: 'Difícil' };

// Dos preguntas son la misma si tienen los mismos datos, sea cual sea el orden de las opciones.
export const clave = ({ enunciado, cuerpo, dibujo, opciones }) => JSON.stringify([enunciado, cuerpo ?? dibujo ?? opciones]);

// Prepara un entrenamiento sin preguntas repetidas. «mezcla» reparte los tipos.
export function prepararPreguntas(tipo, nivel, cuantas) {
  const tipos = tipo === 'mezcla' ? Object.keys(ENTRENAMIENTOS) : [tipo];
  const preguntas = new Map();
  for (let intento = 0; preguntas.size < cuantas && intento < cuantas * 50; intento++) {
    const pregunta = ENTRENAMIENTOS[tipos[preguntas.size % tipos.length]].generar(nivel);
    preguntas.set(clave(pregunta), pregunta);
  }
  return barajar([...preguntas.values()]);
}
