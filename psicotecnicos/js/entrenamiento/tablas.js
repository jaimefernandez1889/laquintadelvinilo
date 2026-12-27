// Tablas incompletas. Todas las filas siguen la misma regla. Antes de darla por
// buena se prueban muchas reglas por filas y por columnas: tiene que salir un solo número.

import { conOpciones, elegir, entero, insistir, numerosFalsos } from './azar.js';
import { continuaciones } from './series.js';

const FILAS = 4;
const iguales = (lista) => lista.every((n) => n === lista[0]);

// Lo que se compara en cada fila; si da lo mismo en todas, la fila sigue esa regla.
const COMPARACIONES = [];
for (const p of [-3, -2, -1, 1, 2, 3]) for (const q of [-3, -2, -1, 1, 2, 3]) COMPARACIONES.push(([x, y, z]) => z - p * x - q * y);
for (const [i, j, k] of [[0, 1, 2], [0, 2, 1], [1, 2, 0]]) {
  COMPARACIONES.push((f) => f[k] - f[i] * f[j]);
  COMPARACIONES.push((f) => f[j] - f[i]);
  COMPARACIONES.push((f) => f[j] / f[i]);
}

/** Todos los números que podrían ir en el hueco. */
export function valoresPosibles(tabla, fila, columna) {
  const salen = new Set();
  const completas = tabla.filter((_, i) => i !== fila);
  for (const comparar of COMPARACIONES) {
    const resultados = completas.map(comparar);
    if (!iguales(resultados)) continue;
    for (let n = 0; n <= 400; n++) {
      const probada = tabla[fila].with(columna, n);
      if (Math.abs(comparar(probada) - resultados[0]) < 1e-9) salen.add(n);
    }
  }
  // La columna también puede leerse como una serie, hacia abajo o hacia arriba.
  const enColumna = tabla.map((f) => f[columna]);
  if (fila === FILAS - 1) continuaciones(enColumna.slice(0, -1)).forEach((n) => salen.add(n));
  if (fila === 0) continuaciones(enColumna.slice(1).reverse()).forEach((n) => salen.add(n));
  for (let n = 0; n <= 400; n++) {
    const [a, b, c, d] = enColumna.with(fila, n);
    if ((b - a === c - b && c - b === d - c) || (a && b && b * b === a * c && c * c === b * d)) salen.add(n);
  }
  return [...salen];
}

const REGLAS = {
  1: [
    () => ['la tercera columna es la suma de las otras dos', () => [entero(2, 30), entero(2, 30)], (x, y) => x + y, (x, y) => `${x} + ${y}`],
    () => ['la tercera columna es la primera menos la segunda', () => [entero(20, 60), entero(2, 19)], (x, y) => x - y, (x, y) => `${x} − ${y}`],
  ],
  2: [
    () => ['la tercera columna es el producto de las otras dos', () => [entero(2, 12), entero(2, 9)], (x, y) => x * y, (x, y) => `${x} × ${y}`],
    () => ['la tercera columna es el doble de la primera más la segunda', () => [entero(2, 20), entero(2, 20)], (x, y) => 2 * x + y, (x, y) => `2 × ${x} + ${y}`],
  ],
  3: [
    () => {
      const k = entero(1, 6);
      return [`se multiplican las dos primeras columnas y se suma ${k}`, () => [entero(2, 9), entero(2, 9)], (x, y) => x * y + k, (x, y) => `${x} × ${y} + ${k}`];
    },
    () => {
      const k = entero(1, 3);
      return [`se multiplican las dos primeras columnas y se resta ${k}`, () => [entero(2, 9), entero(3, 9)], (x, y) => x * y - k, (x, y) => `${x} × ${y} − ${k}`];
    },
  ],
};

export function tablaIncompleta(nivel, cuantas = 4) {
  return insistir(() => {
    const [regla, datos, calcular, contar] = elegir(REGLAS[nivel])();
    const tabla = Array.from({ length: FILAS }, () => {
      const [x, y] = datos();
      return [x, y, calcular(x, y)];
    });
    if (new Set(tabla.map(String)).size < FILAS) return null;
    const [fila, columna] = [entero(0, FILAS - 1), nivel === 1 ? 2 : entero(0, 2)];
    const respuesta = tabla[fila][columna];
    const posibles = valoresPosibles(tabla.map((f, i) => (i === fila ? f.with(columna, null) : f)), fila, columna);
    if (posibles.length !== 1 || posibles[0] !== respuesta) return null;
    const [x, y, z] = tabla[fila];
    return conOpciones(
      {
        tipo: 'tablas',
        enunciado: 'Todas las filas siguen la misma regla. ¿Qué número falta?',
        dibujo: { clase: 'tabla', filas: tabla.map((f, i) => (i === fila ? f.with(columna, null) : f)) },
        explicacion: `En cada fila, ${regla}. En la fila del hueco, ${contar(x, y)} = ${z}, así que falta el ${respuesta}.`,
      },
      respuesta,
      numerosFalsos(respuesta),
      cuantas,
    );
  });
}
