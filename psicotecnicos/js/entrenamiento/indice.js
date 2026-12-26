// Los entrenamientos que se ofrecen. Para añadir uno: su generador y una línea aquí.

import { barajar } from './azar.js';
import { problemaDeCalculo } from './calculo.js';
import { codigo } from './codigos.js';
import { ordenAlfabetico } from './orden.js';
import { serieDeLetras, serieDeNumeros } from './series.js';

export const ENTRENAMIENTOS = {
  numeros: { nombre: 'Series de números', ejemplo: '4  5  8  17  44  …', generar: serieDeNumeros },
  letras: { nombre: 'Series de letras', ejemplo: 'X  V  S  O  N  …', generar: serieDeLetras },
  calculo: { nombre: 'Cálculo', ejemplo: 'Repartos, rebajas, horas', generar: problemaDeCalculo },
  codigos: { nombre: 'Códigos', ejemplo: 'A = ▲   B = ○   C = ?', generar: codigo },
  orden: { nombre: 'Orden alfabético', ejemplo: 'cable, cabra, cacao', generar: ordenAlfabetico },
};

export const NIVELES = { 1: 'Fácil', 2: 'Medio', 3: 'Difícil' };

// Prepara un entrenamiento sin preguntas repetidas. «mezcla» reparte los tipos.
export function prepararPreguntas(tipo, nivel, cuantas) {
  const tipos = tipo === 'mezcla' ? Object.keys(ENTRENAMIENTOS) : [tipo];
  const preguntas = new Map();
  for (let intento = 0; preguntas.size < cuantas && intento < cuantas * 50; intento++) {
    const pregunta = ENTRENAMIENTOS[tipos[preguntas.size % tipos.length]].generar(nivel);
    preguntas.set(`${pregunta.enunciado}|${pregunta.cuerpo || pregunta.opciones}`, pregunta);
  }
  return barajar([...preguntas.values()]);
}
