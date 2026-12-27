// Cubos desplegados. El cubo se pliega de verdad: cada cara sabe hacia dónde mira
// y cómo está girado su dibujo, y se comparan los tres lados que se ven.

import { barajar, elegir, entero, insistir, muestra } from './azar.js';

// `vueltas` es cada cuántos cuartos de vuelta se ve igual: 1 siempre, 4 nunca.
export const DIBUJOS_DE_CARA = {
  circulo: { nombre: 'el círculo', vueltas: 1 },
  punto: { nombre: 'el punto negro', vueltas: 1 },
  cuadrado: { nombre: 'el cuadrado blanco', vueltas: 1 },
  bloque: { nombre: 'el cuadrado negro', vueltas: 1 },
  cruz: { nombre: 'la cruz', vueltas: 1 },
  diana: { nombre: 'la diana', vueltas: 1 },
  cuatro: { nombre: 'la cara de cuatro puntos', vueltas: 1 },
  flecha: { nombre: 'la flecha', vueltas: 4 },
  triangulo: { nombre: 'el triángulo', vueltas: 4 },
  media: { nombre: 'la cara partida', vueltas: 4 },
  ele: { nombre: 'la L', vueltas: 4 },
  efe: { nombre: 'la F', vueltas: 4 },
};
const FIJOS = Object.keys(DIBUJOS_DE_CARA).filter((d) => DIBUJOS_DE_CARA[d].vueltas === 1);
const CON_SENTIDO = Object.keys(DIBUJOS_DE_CARA).filter((d) => DIBUJOS_DE_CARA[d].vueltas === 4);

// Las once maneras de desplegar un cubo. Las seis primeras son una tira de cuatro.
export const DESPLIEGUES = [
  '#   |####|#   ', '#   |####| #  ', '#   |####|  # ', '#   |####|   #', ' #  |####| #  ', ' #  |####|  # ',
  '##  | ###| #  ', '##  | ###|  # ', '##  | ###|   #', '##  | ## |  ##', '###  |  ###',
].map((texto) => texto.split('|').flatMap((fila, y) => [...fila].flatMap((c, x) => (c === '#' ? [[x, y]] : []))));

const menos = (v) => v.map((n) => -n || 0);
const cruz = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d].map((n) => n || 0);
const igual = (a, b) => a.every((n, i) => n === b[i]);

// Cada cara: `mira` es hacia fuera, `derecha` y `abajo` son los del dibujo.
export function plegar(celdas) {
  const caras = [];
  caras[0] = { mira: [0, 0, 1], derecha: [1, 0, 0], abajo: [0, -1, 0] };
  const pendientes = [0];
  for (const i of pendientes) {
    const { mira, derecha, abajo } = caras[i];
    celdas.forEach(([x, y], j) => {
      const paso = `${x - celdas[i][0]},${y - celdas[i][1]}`;
      const nueva = {
        '1,0': { mira: derecha, derecha: menos(mira), abajo },
        '-1,0': { mira: menos(derecha), derecha: mira, abajo },
        '0,1': { mira: abajo, derecha, abajo: menos(mira) },
        '0,-1': { mira: menos(abajo), derecha, abajo: mira },
      }[paso];
      if (!nueva || caras[j]) return;
      caras[j] = nueva;
      pendientes.push(j);
    });
  }
  return caras;
}

// Las tres caras que se ven: arriba, izquierda y derecha, con la «derecha» de cada una.
export const VISTA = [
  { mira: [0, 0, 1], derecha: [0, 1, 0] },
  { mira: [1, 0, 0], derecha: [0, 1, 0] },
  { mira: [0, 1, 0], derecha: [-1, 0, 0] },
];

// Una vista es [[dibujo, cuartos de vuelta] x3]. Un cubo tiene 24.
function todasLasVistas(caras, dibujos) {
  const vistas = [];
  for (const frente of caras) {
    for (const lado of caras) {
      if (igual(frente.mira, lado.mira) || igual(frente.mira, menos(lado.mira))) continue;
      const tercero = cruz(frente.mira, lado.mira);
      // Lleva frente, lado y tercero a los ejes z, x, y: gira sin reflejar.
      const llevar = (v) => [lado.mira, tercero, frente.mira].map((eje) => eje.reduce((s, n, i) => s + n * v[i], 0));
      vistas.push(
        VISTA.map(({ mira, derecha }) => {
          const i = caras.findIndex((cara) => igual(llevar(cara.mira), mira));
          let [giro, u] = [0, derecha];
          while (!igual(u, llevar(caras[i].derecha))) [giro, u] = [giro + 1, cruz(u, mira)];
          return [dibujos[i], giro % DIBUJOS_DE_CARA[dibujos[i]].vueltas];
        }),
      );
    }
  }
  return vistas;
}

const FORMAS_DE_FALLAR = {
  opuestas(vista, opuesto) {
    const [i, j] = muestra([0, 1, 2], 2);
    const dibujo = opuesto[vista[i][0]];
    return vista.map((cara, k) => (k === j ? [dibujo, entero(0, DIBUJOS_DE_CARA[dibujo].vueltas - 1)] : cara));
  },
  orden(vista) {
    const [i, j] = muestra([0, 1, 2], 2);
    return vista.map((cara, k) => (k === i ? vista[j] : k === j ? vista[i] : cara));
  },
  giro(vista) {
    const movibles = [0, 1, 2].filter((k) => DIBUJOS_DE_CARA[vista[k][0]].vueltas === 4);
    if (!movibles.length) return vista;
    const cual = elegir(movibles);
    return vista.map((cara, k) => (k === cual ? [cara[0], (cara[1] + entero(1, 3)) % 4] : cara));
  },
};
const FALLOS = {
  1: ['opuestas', 'orden', 'opuestas'],
  2: ['opuestas', 'orden', 'giro'],
  3: ['giro', 'giro', 'orden'],
};

const nombre = (dibujo) => DIBUJOS_DE_CARA[dibujo].nombre;

function explicarFallo(vista, vistas, opuesto) {
  const dibujos = vista.map(([dibujo]) => dibujo);
  const pareja = dibujos.find((dibujo) => dibujos.includes(opuesto[dibujo]));
  if (pareja) return `${nombre(pareja)} toca con ${nombre(opuesto[pareja])}, pero al plegar quedan en caras opuestas`;
  const bienPuesta = vistas.find((v) => v.every(([dibujo], i) => dibujo === dibujos[i]));
  if (!bienPuesta) return 'las tres caras están en el orden contrario, como en un espejo';
  const mal = vista.filter(([, giro], i) => giro !== bienPuesta[i][1]).map(([dibujo]) => nombre(dibujo));
  return `${mal.join(' y ')} debería${mal.length > 1 ? 'n' : ''} estar en otra posición`;
}

export function cuboDesplegado(nivel) {
  return insistir(() => {
    const base = elegir(nivel === 1 ? DESPLIEGUES.slice(0, 6) : DESPLIEGUES);
    // El desplegable también se presenta girado o reflejado.
    const cuartos = entero(0, 3);
    const refleja = Math.random() < 0.5;
    const celdas = base.map(([x, y]) => {
      let punto = [refleja ? -x : x, y];
      for (let i = 0; i < cuartos; i++) punto = [-punto[1], punto[0]];
      return punto;
    });
    const conSentido = [0, 0, 3, 5][nivel];
    const dibujos = barajar([...muestra(CON_SENTIDO, conSentido), ...muestra(FIJOS, 6 - conSentido)]);

    const caras = plegar(celdas);
    const opuesto = Object.fromEntries(
      caras.map((cara, i) => [dibujos[i], dibujos[caras.findIndex((otra) => igual(otra.mira, menos(cara.mira)))]]),
    );
    const vistas = todasLasVistas(caras, dibujos);
    const posibles = new Set(vistas.map(String));
    const buena = elegir(vistas);
    const falsas = FALLOS[nivel].map((fallo) => FORMAS_DE_FALLAR[fallo](elegir(vistas), opuesto));
    if (falsas.some((vista) => posibles.has(String(vista)))) return null;
    const opciones = barajar([buena, ...falsas]);
    if (new Set(opciones.map(String)).size < 4) return null;
    const correcta = opciones.indexOf(buena);
    const motivos = opciones.flatMap((vista, i) => (i === correcta ? [] : [`En la ${'ABCD'[i]}, ${explicarFallo(vista, vistas, opuesto)}.`]));
    return {
      tipo: 'cubos',
      enunciado: '¿Qué cubo se puede formar con este desplegable? Los dibujos quedan por fuera.',
      dibujo: { clase: 'desplegable', celdas, caras: dibujos },
      opciones: opciones.map((vista) => ({ clase: 'cubo', vista })),
      correcta,
      explicacion: `Solo se puede formar el ${'ABCD'[correcta]}. ${motivos.join(' ')}`,
    };
  });
}
