// Igualdades: averiguar el número que falta para que los dos lados valgan lo mismo.

import { conOpciones, elegir, entero, insistir, numerosFalsos } from './azar.js';

// Cada forma devuelve [izquierda con ?, derecha, respuesta, pasos].
const FORMAS = {
  1: [
    () => {
      const [x, a, b] = [entero(3, 40), entero(3, 40), entero(2, 30)];
      const c = x + a - b;
      return [`${a} + ?`, `${b} + ${c}`, x, `${b} + ${c} = ${b + c}. ${b + c} − ${a} = ${x}.`, c];
    },
    () => {
      const [x, a, b] = [entero(2, 12), entero(2, 9), entero(5, 40)];
      const c = x * a - b;
      return [`? × ${a}`, `${b} + ${c}`, x, `${b} + ${c} = ${b + c}. ${b + c} ÷ ${a} = ${x}.`, c];
    },
  ],
  2: [
    () => {
      const [x, a, b, c] = [entero(2, 12), entero(3, 9), entero(2, 30), entero(2, 9)];
      const total = x * a + b;
      return [`${a} × ? + ${b}`, `${c} × ${total / c}`, x, `${c} × ${total / c} = ${total}. ${total} − ${b} = ${total - b}. ${total - b} ÷ ${a} = ${x}.`, total / c - 1];
    },
    () => {
      const [x, a, b] = [entero(4, 60), entero(3, 12), entero(3, 12)];
      const c = a * b - x;
      return [`${a} × ${b} − ?`, `${c}`, x, `${a} × ${b} = ${a * b}. ${a * b} − ${c} = ${x}.`, c];
    },
  ],
  3: [
    () => {
      const [x, a, b, c] = [entero(2, 20), entero(3, 12), entero(2, 15), entero(2, 9)];
      const total = (x + a) * b;
      return [`(? + ${a}) × ${b}`, `${c} × ${total / c}`, x, `${c} × ${total / c} = ${total}. ${total} ÷ ${b} = ${x + a}. ${x + a} − ${a} = ${x}.`, total / c - 1];
    },
    () => {
      const [x, a, b, c] = [entero(2, 15), entero(2, 9), entero(2, 9), entero(2, 9)];
      const d = a * x + b - c * c;
      return [`${a} × ? + ${b}`, `${c} × ${c} + ${d}`, x, `${c} × ${c} + ${d} = ${c * c + d}. ${c * c + d} − ${b} = ${a * x}. ${a * x} ÷ ${a} = ${x}.`, d];
    },
  ],
};

export function igualdad(nivel, cuantas = 4) {
  return insistir(() => {
    const [uno, otro, respuesta, pasos, positivo] = elegir(FORMAS[nivel])();
    if (!Number.isInteger(positivo) || positivo < 1) return null;
    return conOpciones(
      { tipo: 'igualdades', enunciado: '¿Qué número falta?', cuerpo: `${uno} = ${otro}`, explicacion: `${pasos} Primero se hacen los paréntesis y las multiplicaciones.` },
      respuesta,
      numerosFalsos(respuesta),
      cuantas,
    );
  });
}
