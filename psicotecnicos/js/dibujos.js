// Pasa a SVG los dibujos de los ejercicios de figuras.

import { VISTA } from './entrenamiento/cubos.js';

const TRAZO = 'stroke="var(--tinta)" stroke-linejoin="round" stroke-linecap="round"';
const svg = (ancho, alto, nombre, contenido) =>
  `<svg class="dibujo" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" aria-label="${nombre}">${contenido}</svg>`;

// --- Figuras giradas ---

const LADO = 28;
const MARCO = 164;

function pieza({ celdas, marca, giro }) {
  const [cx, cy] = [0, 1].map((eje) => {
    const valores = celdas.map((celda) => celda[eje]);
    return ((Math.min(...valores) + Math.max(...valores) + 1) / 2) * LADO;
  });
  const cuadros = celdas.map(([x, y]) => `<rect x="${x * LADO - cx}" y="${y * LADO - cy}" width="${LADO}" height="${LADO}" fill="var(--celeste)" stroke-width="2.5" ${TRAZO}/>`);
  const punto = marca === null ? '' : `<circle cx="${(celdas[marca][0] + 0.5) * LADO - cx}" cy="${(celdas[marca][1] + 0.5) * LADO - cy}" r="7" fill="var(--tinta)"/>`;
  return svg(MARCO, MARCO, 'Figura de cuadros', `<g transform="translate(${MARCO / 2} ${MARCO / 2}) rotate(${giro})">${cuadros.join('')}${punto}</g>`);
}

// --- Cubos ---

// Cada dibujo ocupa un cuadrado de −1 a 1.
const linea = `fill="none" stroke-width="0.16" ${TRAZO}`;
const CARAS = {
  circulo: `<circle r="0.52" ${linea}/>`,
  punto: '<circle r="0.42" fill="var(--tinta)"/>',
  cuadrado: `<rect x="-0.5" y="-0.5" width="1" height="1" ${linea}/>`,
  bloque: '<rect x="-0.5" y="-0.5" width="1" height="1" fill="var(--tinta)"/>',
  cruz: `<path d="M0-.6V.6M-.6 0H.6" ${linea}/>`,
  diana: `<circle r="0.58" ${linea}/><circle r="0.2" fill="var(--tinta)"/>`,
  cuatro: [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => `<circle cx="${x * 0.42}" cy="${y * 0.42}" r="0.19" fill="var(--tinta)"/>`).join(''),
  flecha: `<path d="M0 .65V-.6M-.42-.18 0-.62 .42-.18" ${linea}/>`,
  triangulo: '<path d="M0-.62 .5.55H-.5Z" fill="var(--tinta)"/>',
  media: '<path d="M-1-1H1L-1 1Z" fill="var(--tinta)"/>',
  ele: `<path d="M-.32-.6V.55H.4" ${linea}/>`,
  efe: `<path d="M-.3.62V-.6H.42M-.3 0H.24" ${linea}/>`,
};
const cara = (dibujo, matriz) =>
  `<g transform="matrix(${matriz.map((n) => +n.toFixed(3)).join(' ')})"><rect x="-1" y="-1" width="2" height="2" fill="#fff"/>${CARAS[dibujo]}<rect x="-1" y="-1" width="2" height="2" fill="none" stroke-width="0.07" ${TRAZO}/></g>`;

function desplegable({ celdas, caras }) {
  const [x0, y0] = [0, 1].map((eje) => Math.min(...celdas.map((celda) => celda[eje])));
  const [ancho, alto] = [0, 1].map((eje) => Math.max(...celdas.map((celda) => celda[eje])) + 1).map((n, eje) => (n - [x0, y0][eje]) * 52 + 4);
  const contenido = celdas.map(([x, y], i) => cara(caras[i], [26, 0, 0, 26, (x - x0) * 52 + 28, (y - y0) * 52 + 28]));
  return svg(ancho, alto, 'Cubo desplegado', contenido.join(''));
}

const [ALTURA, ESQUINA] = [38, Math.sqrt(3) / 2];
const enPantalla = ([x, y, z]) => [(y - x) * ESQUINA * ALTURA, ((x + y) / 2 - z) * ALTURA];
const cruz = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];

function cubo({ vista }) {
  const lados = vista.map(([dibujo, giro], i) => {
    const { mira } = VISTA[i];
    let { derecha } = VISTA[i];
    for (let n = 0; n < giro; n++) derecha = cruz(derecha, mira);
    return cara(dibujo, [derecha, cruz(derecha, mira), mira].flatMap(enPantalla));
  });
  const [ancho, alto] = [140, 160];
  return svg(ancho, alto, 'Cubo', `<g transform="translate(${ancho / 2} ${alto / 2})">${lados.join('')}</g>`);
}

// --- Dominós ---

const PUNTOS = [[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const puntos = (cuantos, x, y) =>
  PUNTOS[cuantos].map((sitio) => `<circle cx="${x + 11 + (sitio % 3) * 11}" cy="${y + 11 + Math.floor(sitio / 3) * 11}" r="4" fill="var(--tinta)"/>`).join('');

function dominos({ fichas }) {
  const contenido = fichas.map(
    ([arriba, abajo], i) =>
      `<rect x="${i * 56 + 2}" y="2" width="44" height="88" rx="6" fill="#fff" stroke-width="2" ${TRAZO}/><path d="M${i * 56 + 8} 46h32" stroke-width="2" ${TRAZO}/>${puntos(arriba, i * 56 + 2, 2)}${puntos(abajo, i * 56 + 2, 46)}`,
  );
  return svg(fichas.length * 56 - 8, 92, `Dominó: ${fichas.map(([a, b]) => `${a} arriba y ${b} abajo`).join('; ')}`, contenido.join(''));
}

// --- Atención ---

// Un símbolo cabe en un cuadrado de −1 a 1.
const CONTORNOS = { circulo: '<circle r="0.85"', cuadrado: '<rect x="-0.8" y="-0.8" width="1.6" height="1.6"', rombo: '<path d="M0-.95 .95 0 0 .95-.95 0Z"' };
const HACIA = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const simbolo = ({ forma, raya, punto }, x, y, tamano) => {
  const [[rx, ry], [px, py]] = [HACIA[raya], HACIA[punto]];
  return `<g transform="translate(${x} ${y}) scale(${tamano})">${CONTORNOS[forma]} fill="#fff" stroke-width="0.14" ${TRAZO}/><path d="M0 0L${rx * 0.78} ${ry * 0.78}" stroke-width="0.16" ${TRAZO}/><circle cx="${px * 0.45}" cy="${py * 0.45}" r="0.17" fill="var(--tinta)"/></g>`;
};

function simbolos({ modelo, fila }) {
  const porLinea = fila.length > 8 ? fila.length / 2 : fila.length;
  const [paso, ancho] = [44, porLinea * 44];
  const lineas = Math.ceil(fila.length / porLinea);
  const contenido = fila.map((s, i) => simbolo(s, (i % porLinea) * paso + 22, Math.floor(i / porLinea) * 46 + 92, 17));
  return svg(ancho, 72 + lineas * 46, 'Símbolo que hay que buscar y fila de símbolos', `${simbolo(modelo, ancho / 2, 28, 22)}<path d="M0 62H${ancho}" stroke="var(--linea)" stroke-width="2"/>${contenido.join('')}`);
}

// --- Series de figuras ---

function figura({ lados, aguja, puntos: cuantos, relleno }, x) {
  // El primer vértice arriba, salvo el cuadrado, que se apoya en un lado.
  const inicio = lados === 4 ? 45 : 0;
  const en = (grados, radio) => [Math.sin((grados * Math.PI) / 180) * radio, -Math.cos((grados * Math.PI) / 180) * radio].map((n) => +n.toFixed(2)).join(' ');
  const vertices = Array.from({ length: lados }, (_, i) => en(inicio + (i * 360) / lados, 27));
  const flecha = aguja === null ? '' : `<path d="M0 0L${en(aguja * 45, 13)}" stroke-width="3" ${TRAZO}/><circle cx="${en(aguja * 45, 13).split(' ')[0]}" cy="${en(aguja * 45, 13).split(' ')[1]}" r="4" fill="var(--tinta)"/>`;
  const fila = Array.from({ length: cuantos }, (_, i) => `<circle cx="${(i - (cuantos - 1) / 2) * 9}" cy="38" r="3" fill="var(--tinta)"/>`);
  return `<g transform="translate(${x} 32)"><path d="M${vertices.join('L')}Z" fill="${relleno ? 'var(--linea)' : '#fff'}" stroke-width="2" ${TRAZO}/>${flecha}${fila.join('')}</g>`;
}

const figuras = ({ figuras: lista }) => svg(lista.length * 64, 78, lista.length > 1 ? 'Serie de figuras' : 'Figura', lista.map((una, i) => figura(una, i * 64 + 32)).join(''));

// --- Tablas ---

function tabla({ filas }) {
  const [ancho, alto] = [64, 42];
  const celdas = filas.flatMap((fila, y) =>
    fila.map(
      (n, x) =>
        `<rect x="${x * ancho + 1}" y="${y * alto + 1}" width="${ancho}" height="${alto}" fill="${n === null ? 'var(--celeste)' : '#fff'}" stroke="var(--linea)" stroke-width="2"/><text x="${(x + 0.5) * ancho + 1}" y="${(y + 0.5) * alto + 1}" text-anchor="middle" dominant-baseline="central" font-size="19" fill="var(--tinta)" ${n === null ? 'font-weight="700"' : ''}>${n ?? '?'}</text>`,
    ),
  );
  return svg(filas[0].length * ancho + 2, filas.length * alto + 2, `Tabla: ${filas.map((fila) => fila.map((n) => n ?? 'falta').join(', ')).join('; ')}`, celdas.join(''));
}

const DIBUJANTES = { pieza, desplegable, cubo, dominos, simbolos, figuras, tabla };
export const dibujar = (dibujo) => DIBUJANTES[dibujo.clase](dibujo);
