// Figuras giradas: piezas de cuadros que hay que reconocer al girarlas.
//
// Una pieza es { celdas: [[x, y]...], marca } y `marca` es la celda con punto.
// Dos piezas son la misma si coinciden en alguno de los cuatro cuartos de vuelta.

import { barajar, elegir, entero, insistir, muestra } from './azar.js';

const girar = ({ celdas, marca }) => ({ celdas: celdas.map(([x, y]) => [-y, x]), marca });
const espejo = ({ celdas, marca }) => ({ celdas: celdas.map(([x, y]) => [-x, y]), marca });

function escribir({ celdas, marca }) {
  const [x0, y0] = [0, 1].map((eje) => Math.min(...celdas.map((celda) => celda[eje])));
  return celdas
    .map(([x, y], i) => `${x - x0},${y - y0}${i === marca ? '*' : ''}`)
    .sort()
    .join(' ');
}

function cuatroGiros(pieza) {
  const giros = [pieza];
  while (giros.length < 4) giros.push(girar(giros.at(-1)));
  return giros.map(escribir);
}

// El mismo texto para una pieza y todos sus giros.
export const huella = (pieza) => cuatroGiros(pieza).sort()[0];

const vecinas = ([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
const incluye = (celdas, [x, y]) => celdas.some(([a, b]) => a === x && b === y);
const libres = (celdas) => celdas.flatMap(vecinas).filter((celda) => !incluye(celdas, celda));

function unida(celdas) {
  const vistas = [celdas[0]];
  for (const celda of vistas) vistas.push(...vecinas(celda).filter((v) => incluye(celdas, v) && !incluye(vistas, v)));
  return vistas.length === celdas.length;
}

const cabe = (celdas) => [0, 1].every((eje) => {
  const valores = celdas.map((celda) => celda[eje]);
  return Math.max(...valores) - Math.min(...valores) < 4;
});

function crearPieza(cuantas, conMarca) {
  const celdas = [[0, 0]];
  while (celdas.length < cuantas) celdas.push(elegir(libres(celdas)));
  return { celdas, marca: conMarca ? entero(0, cuantas - 1) : null };
}

// Cambia de sitio un cuadro. Si hay punto, a veces lo que se mueve es el punto.
function retocar(pieza) {
  if (pieza.marca !== null && Math.random() < 0.5) return { ...pieza, marca: entero(0, pieza.celdas.length - 1) };
  const cual = entero(0, pieza.celdas.length - 1);
  const resto = pieza.celdas.filter((_, i) => i !== cual);
  const celdas = pieza.celdas.map((celda, i) => (i === cual ? elegir(libres(resto)) : celda));
  return { ...pieza, celdas };
}

const GIROS = {
  1: [90, 180, 270],
  2: [45, 90, 135, 180, 225, 270, 315],
  3: [30, 60, 120, 150, 210, 240, 300, 330],
};
const contarGiro = (grados) => (grados === 180 ? 'media vuelta' : grados < 180 ? `${grados}° a la derecha` : `${360 - grados}° a la izquierda`);
const enumerar = (letras) => (letras.length > 1 ? `${letras.slice(0, -1).join(', ')} y ${letras.at(-1)}` : letras[0]);

export function figuraGirada(nivel) {
  return insistir(() => {
    const modelo = crearPieza(nivel + 4, nivel > 1);
    const reflejada = espejo(modelo);
    const propia = huella(modelo);
    // Ni piezas iguales a su reflejo ni piezas que se repitan al girar.
    if (!cabe(modelo.celdas) || propia === huella(reflejada) || new Set(cuatroGiros(modelo)).size < 4) return null;

    const buscaDistinta = Math.random() < 0.4;
    let piezas;
    if (buscaDistinta) {
      piezas = [reflejada, modelo, modelo, modelo];
    } else {
      const retocadas = [retocar(modelo), retocar(elegir([modelo, reflejada]))];
      if (!retocadas.every(({ celdas }) => cabe(celdas) && unida(celdas))) return null;
      piezas = [modelo, reflejada, ...retocadas];
      if (new Set(piezas.map(huella)).size < 4) return null;
    }

    const giros = [...muestra(GIROS[nivel], 3), nivel === 1 ? elegir(GIROS[1]) : 0];
    if (nivel > 1) giros[3] = elegir(GIROS[nivel].filter((giro) => !giros.includes(giro)));
    // En el nivel fácil solo hay tres giros: se repite el de una figura que no es la buena.
    const colocadas = barajar(piezas.map((pieza, i) => ({ clase: 'pieza', ...pieza, giro: giros[buscaDistinta ? (i + 3) % 4 : i], buena: i === 0 })));
    const correcta = colocadas.findIndex(({ buena }) => buena);
    const letras = [...'ABCD'];
    const reflejo = letras[colocadas.findIndex((pieza) => huella(pieza) === huella(reflejada))];
    const otras = letras.filter((letra, i) => i !== correcta && letra !== reflejo);
    return {
      tipo: 'giradas',
      enunciado: buscaDistinta ? '¿Qué figura no es igual al modelo, aunque se gire?' : '¿Qué figura es igual al modelo, solo que girada?',
      dibujo: { clase: 'pieza', ...modelo, giro: 0 },
      opciones: colocadas.map(({ buena, ...pieza }) => pieza),
      correcta,
      explicacion: buscaDistinta
        ? `La ${letras[correcta]} está del revés, como en un espejo, y no coincide por mucho que se gire. Las demás son el modelo girado: ${otras.map((l) => `${l}, ${contarGiro(colocadas[letras.indexOf(l)].giro)}`).join('; ')}.`
        : `La ${letras[correcta]} es el modelo girado ${contarGiro(colocadas[correcta].giro)}. La ${reflejo} está del revés, como en un espejo. En ${enumerar(otras)} cambia de sitio un cuadro${nivel > 1 ? ' o el punto' : ''}.`,
    };
  });
}
