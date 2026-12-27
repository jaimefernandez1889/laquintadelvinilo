// Series de figuras. Cada rasgo (lados, aguja, puntos y relleno) sigue su propia
// regla. Si con lo que se ve cabe otra continuación, la serie se descarta.

import { barajar, elegir, entero, insistir, muestra } from './azar.js';

const EN_CIRCULO = { aguja: 8 };
const VISIBLES = 6;
export const LADOS = [3, 4, 5, 6];

// Todo lo que podría venir después según las reglas habituales. `vuelta` es el
// número de posiciones si el rasgo gira en círculo.
export function siguientesDeRasgo(serie, vuelta) {
  const ajustar = (n) => (vuelta ? ((n % vuelta) + vuelta) % vuelta : n);
  const saltos = (lista) => lista.slice(1).map((n, i) => ajustar(n - lista[i]));
  const iguales = (lista) => lista.every((n) => n === lista[0]);
  const salen = [];
  const pasos = saltos(serie);
  const ultimo = serie.at(-1);
  if (iguales(pasos)) salen.push(ajustar(ultimo + pasos[0]));
  if (iguales(saltos(pasos))) salen.push(ajustar(ultimo + pasos.at(-1) + saltos(pasos)[0]));
  if (pasos.every((n, i) => n === pasos[i % 2])) salen.push(ajustar(ultimo + pasos[pasos.length % 2]));
  for (const periodo of [2, 3]) if (serie.every((n, i) => n === serie[i % periodo])) salen.push(serie[serie.length % periodo]);
  // Dos series alternas, cada una con su paso.
  const [pares, impares] = [0, 1].map((resto) => serie.filter((_, i) => i % 2 === resto));
  if (iguales(saltos(pares)) && iguales(saltos(impares))) {
    const toca = serie.length % 2 ? impares : pares;
    salen.push(ajustar(toca.at(-1) + saltos(toca)[0]));
  }
  return [...new Set(salen)];
}

const crear = (paso) => Array.from({ length: VISIBLES + 1 }, (_, i) => paso(i));
const GRADOS = { 1: '45°', 2: 'un cuarto de vuelta', 3: '135°' };
const sentido = (n) => (n > 0 ? 'a la derecha' : 'a la izquierda');
const enCirculo = (n) => ((n % 8) + 8) % 8;
const NOMBRES = { 3: 'triángulo', 4: 'cuadrado', 5: 'pentágono', 6: 'hexágono' };

// Cada regla devuelve [valores, explicación].
const REGLAS = {
  aguja: [
    () => {
      const [inicio, paso] = [entero(0, 7), elegir([1, 2, 3, -1, -2, -3])];
      return [crear((i) => enCirculo(inicio + paso * i)), `la aguja gira ${GRADOS[Math.abs(paso)]} ${sentido(paso)}`];
    },
    () => {
      const [inicio, [a, b]] = [entero(0, 7), elegir([[1, 2], [2, 1], [3, -1], [-1, -2], [-3, 1]])];
      return [
        crear((i) => enCirculo(inicio + (a + b) * (i >> 1) + (i % 2 ? a : 0))),
        `la aguja gira por turnos ${GRADOS[Math.abs(a)]} ${sentido(a)} y ${GRADOS[Math.abs(b)]} ${sentido(b)}`,
      ];
    },
  ],
  puntos: [
    () => (elegir([true, false]) ? [crear((i) => i), 'hay un punto más cada vez'] : [crear((i) => VISIBLES - i), 'hay un punto menos cada vez']),
    () => {
      const [a, b] = muestra([1, 2, 3, 4], 2);
      return [crear((i) => (i % 2 ? b : a)), `los puntos se alternan: ${a} y ${b}`];
    },
  ],
  lados: [
    () => {
      const [a, b] = muestra(LADOS, 2);
      return [crear((i) => (i % 2 ? b : a)), `se alternan ${NOMBRES[a]} y ${NOMBRES[b]}`];
    },
    () => {
      const ciclo = muestra(LADOS, 3);
      return [crear((i) => ciclo[i % 3]), `se repiten ${ciclo.slice(0, 2).map((n) => NOMBRES[n]).join(', ')} y ${NOMBRES[ciclo[2]]}`];
    },
  ],
  relleno: [
    () => {
      const inicio = entero(0, 1);
      return [crear((i) => (i + inicio) % 2), 'el fondo se alterna, blanco y de color'];
    },
  ],
};
const FIJO = { aguja: null, puntos: 0, lados: 4, relleno: 0 };
const VALORES = { aguja: [0, 1, 2, 3, 4, 5, 6, 7], puntos: [0, 1, 2, 3, 4, 5, 6], lados: LADOS, relleno: [0, 1] };

export function serieDeFiguras(nivel) {
  return insistir(() => {
    const rasgos = nivel === 1 ? elegir([['aguja'], ['aguja', 'relleno'], ['puntos', 'lados'], ['lados', 'relleno']]) : nivel === 2 ? elegir([['aguja', 'puntos'], ['aguja', 'lados'], ['puntos', 'lados', 'relleno']]) : ['aguja', 'puntos', 'lados', ...muestra(['relleno'], entero(0, 1))];
    const figuras = crear(() => ({ ...FIJO }));
    const textos = [];
    for (const rasgo of rasgos) {
      const [valores, texto] = elegir(nivel === 1 ? REGLAS[rasgo].slice(0, 1) : REGLAS[rasgo])();
      const posibles = siguientesDeRasgo(valores.slice(0, -1), EN_CIRCULO[rasgo]);
      if (posibles.length !== 1 || posibles[0] !== valores.at(-1)) return null;
      valores.forEach((valor, i) => (figuras[i][rasgo] = valor));
      textos.push(texto);
    }
    const buena = figuras.at(-1);
    const falsas = new Map();
    for (let i = 0; falsas.size < 3 && i < 60; i++) {
      const rasgo = rasgos[i % rasgos.length];
      const falsa = { ...buena, [rasgo]: elegir(VALORES[rasgo].filter((valor) => valor !== buena[rasgo])) };
      falsas.set(JSON.stringify(falsa), falsa);
    }
    if (falsas.size < 3) return null;
    const opciones = barajar([buena, ...falsas.values()]);
    return {
      tipo: 'figuras',
      enunciado: '¿Qué figura continúa la serie?',
      dibujo: { clase: 'figuras', figuras: figuras.slice(0, -1) },
      opciones: opciones.map((figura) => ({ clase: 'figuras', figuras: [figura] })),
      correcta: opciones.indexOf(buena),
      explicacion: `En cada paso, ${textos.join('; ')}.`,
    };
  });
}
