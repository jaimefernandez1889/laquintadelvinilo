// Series de dominós. Cada mitad sigue su propia regla y se cuenta en círculo:
// después del 6 viene el 0, que es la blanca.

import { barajar, elegir, entero, insistir } from './azar.js';

const vuelta = (n) => ((n % 7) + 7) % 7;
const saltosDe = (serie) => serie.slice(1).map((n, i) => vuelta(n - serie[i]));

// Los valores que podrían venir después según las reglas habituales.
export function siguientesDeDomino(serie) {
  const salen = [];
  const saltos = saltosDe(serie);
  const ultimo = serie.at(-1);
  if (saltos.every((n) => n === saltos[0])) salen.push(vuelta(ultimo + saltos[0]));
  if (saltos.length >= 4 && saltos.every((n, i) => n === saltos[i % 2])) salen.push(vuelta(ultimo + saltos[saltos.length % 2]));
  const crece = saltosDe(saltos);
  if (saltos.length >= 4 && crece.every((n) => n === crece[0])) salen.push(vuelta(ultimo + saltos.at(-1) + crece[0]));
  if (serie.length >= 6) {
    const [pares, impares] = [0, 1].map((resto) => serie.filter((_, i) => i % 2 === resto));
    const constantes = [pares, impares].every((lista) => new Set(saltosDe(lista)).size === 1);
    const toca = serie.length % 2 ? impares : pares;
    if (constantes) salen.push(vuelta(toca.at(-1) + saltosDe(toca)[0]));
  }
  return [...new Set(salen)];
}

const paso = (n) => (n === 0 ? 'siempre es igual' : n > 0 ? `se suma ${n}` : `se resta ${-n}`);
const REGLAS = {
  1: [() => { const n = elegir([-1, 0, 1]); return [() => n, paso(n)]; }],
  2: [() => { const n = elegir([-3, -2, -1, 0, 1, 2, 3]); return [() => n, paso(n)]; }],
  3: [
    () => { const n = elegir([-3, -2, 2, 3]); return [() => n, paso(n)]; },
    () => { const s = elegir([1, -1]); return [(i) => s * (i + 1), `se ${s > 0 ? 'suma' : 'resta'} cada vez uno más: 1, 2, 3, 4…`]; },
    () => { const [a, b] = [entero(1, 3), -entero(1, 3)]; return [(i) => (i % 2 ? b : a), `por turnos ${paso(a)} y ${paso(b)}`]; },
  ],
};
const VISIBLES = { 1: 4, 2: 5, 3: 5 };

function mitad(nivel) {
  const [salto, regla] = elegir(REGLAS[nivel])();
  const seguidos = [entero(0, 6)];
  for (let i = 0; i < VISIBLES[nivel]; i++) seguidos.push(seguidos[i] + salto(i));
  return { serie: seguidos.map(vuelta), regla, daLaVuelta: seguidos.some((n) => n < 0 || n > 6), quieta: salto(0) === 0 };
}

export function serieDeDominos(nivel) {
  return insistir(() => {
    const [arriba, abajo] = [mitad(nivel), mitad(nivel)];
    const daLaVuelta = arriba.daLaVuelta || abajo.daLaVuelta;
    if ((arriba.quieta && abajo.quieta) || (nivel === 1 && daLaVuelta)) return null;
    // En el nivel difícil, al menos una mitad cambia de paso.
    if (nivel === 3 && [arriba, abajo].every(({ serie }) => new Set(saltosDe(serie)).size === 1)) return null;
    for (const { serie } of [arriba, abajo]) {
      const posibles = siguientesDeDomino(serie.slice(0, -1));
      if (posibles.length !== 1 || posibles[0] !== serie.at(-1)) return null;
    }
    const fichas = arriba.serie.map((n, i) => [n, abajo.serie[i]]);
    const [x, y] = fichas.at(-1);
    const visibles = fichas.slice(0, -1);
    const cercanas = barajar([[x, vuelta(y + 1)], [vuelta(x + 1), y], [x, vuelta(y - 1)], [vuelta(x - 1), y], [y, x], [vuelta(x + 1), vuelta(y - 1)]]);
    const falsas = [...new Map(cercanas.map((ficha) => [String(ficha), ficha])).values()].filter((f) => String(f) !== `${x},${y}`);
    const opciones = barajar([[x, y], ...falsas.slice(0, 3)]);
    const contar = ({ serie, regla }) => `${regla}${regla.includes('igual') ? '' : ` (${serie.join(', ')})`}`;
    return {
      tipo: 'dominos',
      enunciado: '¿Qué ficha continúa la serie?',
      dibujo: { clase: 'dominos', fichas: visibles },
      opciones: opciones.map((ficha) => ({ clase: 'dominos', fichas: [ficha] })),
      correcta: opciones.findIndex((ficha) => String(ficha) === `${x},${y}`),
      explicacion: `Arriba ${contar(arriba)}. Abajo ${contar(abajo)}. Toca ${x} arriba y ${y} abajo.${daLaVuelta ? ' Se cuenta en círculo: después del 6 viene el 0, que es la blanca.' : ''}`,
    };
  });
}
