// Atención: contar cuántas veces sale un símbolo entre otros muy parecidos.
// Dos símbolos son iguales solo si coinciden la forma, la raya y el punto.

import { barajar, elegir, entero } from './azar.js';

export const FORMAS = ['circulo', 'cuadrado', 'rombo'];
const RAYAS = [0, 1, 2, 3];
const PUNTOS = [0, 1, 2, 3];
const SIMBOLOS = { 1: 8, 2: 10, 3: 12 };

const TODOS = FORMAS.flatMap((forma) => RAYAS.flatMap((raya) => PUNTOS.filter((punto) => punto !== raya).map((punto) => ({ forma, raya, punto }))));
const diferencias = (a, b) => ['forma', 'raya', 'punto'].filter((rasgo) => a[rasgo] !== b[rasgo]).length;

export function contarSimbolos(nivel) {
  const modelo = elegir(TODOS);
  const veces = entero(1, 4);
  // Cuanto más difícil, más se parecen los demás al modelo.
  const parecidos = TODOS.filter((s) => (nivel === 1 ? diferencias(s, modelo) > 1 : nivel === 2 ? diferencias(s, modelo) > 0 : diferencias(s, modelo) === 1));
  const demas = Array.from({ length: SIMBOLOS[nivel] - veces }, () => elegir(parecidos));
  return {
    tipo: 'atencion',
    enunciado: '¿Cuántas veces está el primer símbolo en la fila de abajo?',
    dibujo: { clase: 'simbolos', modelo, fila: barajar([...Array(veces).fill(modelo), ...demas]) },
    opciones: ['1', '2', '3', '4'],
    correcta: veces - 1,
    explicacion: `Está ${veces} ${veces === 1 ? 'vez' : 'veces'}. Los demás cambian en la forma, en la raya o en el lado del punto.`,
  };
}
