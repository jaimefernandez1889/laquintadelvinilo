// Resuelve los ejercicios de figuras mirando el dibujo que ve el alumno (el SVG),
// sin usar los cálculos con los que se crearon.

import assert from 'node:assert/strict';
import test from 'node:test';
import { dibujar } from '../js/dibujos.js';
import { DESPLIEGUES, DIBUJOS_DE_CARA } from '../js/entrenamiento/cubos.js';
import { ENTRENAMIENTOS } from '../js/entrenamiento/indice.js';

const VECES = Number(process.env.VECES) || 1500;
const repetir = (tipo, hacer) => {
  for (const nivel of [1, 2, 3]) for (let i = 0; i < VECES; i++) hacer(ENTRENAMIENTOS[tipo].generar(nivel), nivel);
};
const cuatro = [0, 1, 2, 3];
const LETRAS = [...'ABCD'];
const lista = (texto, patron) => [...texto.matchAll(patron)].map((m) => m.slice(1).map((n) => (n === '' || Number.isNaN(Number(n)) ? n : Number(n))));

// --- Figuras giradas ---

// Puntos de la figura ya girados `mas` grados. El círculo se distingue de los cuadros.
function puntosDe(dibujo, mas = 0) {
  const texto = dibujar(dibujo);
  const angulo = ((Number(texto.match(/rotate\((\S+?)\)/)[1]) + mas) * Math.PI) / 180;
  const cuadros = lista(texto, /<rect x="(\S+)" y="(\S+)" width="28"/g).map(([x, y]) => ['c', x + 14, y + 14]);
  const marca = lista(texto, /<circle cx="(\S+)" cy="(\S+)"/g).map(([x, y]) => ['p', x, y]);
  return [...cuadros, ...marca]
    .map(([t, x, y]) => t + [x * Math.cos(angulo) - y * Math.sin(angulo), x * Math.sin(angulo) + y * Math.cos(angulo)].map((n) => Math.round(n)))
    .sort()
    .join(' ');
}
const parecidos = (a, b) => {
  const [x, y] = [a, b].map((t) => t.split(' ').map((p) => [p[0], ...p.slice(1).split(',').map(Number)]));
  return x.length === y.length && x.every(([t, u, v]) => y.some(([s, w, z]) => t === s && Math.abs(u - w) < 3 && Math.abs(v - z) < 3));
};

test('giradas: una sola respuesta y el giro que se explica es el bueno', () => {
  repetir('giradas', (p) => {
    const giros = p.opciones.map((opcion) => {
      const suyo = puntosDe(opcion);
      for (let g = 0; g < 360; g += 15) if (parecidos(puntosDe(p.dibujo, g), suyo)) return g;
      return null;
    });
    const buscada = p.enunciado.includes('no es igual') ? (g) => g === null : (g) => g !== null;
    assert.deepEqual(giros.map(buscada), cuatro.map((i) => i === p.correcta), p.explicacion);
    assert.ok(!giros.includes(0));
    for (const g of giros.filter((n) => n !== null)) {
      const dicho = g === 180 ? 'media vuelta' : g < 180 ? `${g}° a la derecha` : `${360 - g}° a la izquierda`;
      assert.ok(p.explicacion.includes(dicho), `${g}: ${p.explicacion}`);
    }
  });
});

// --- Cubos ---

const VUELTAS = {};
for (const [id, { vueltas }] of Object.entries(DIBUJOS_DE_CARA)) VUELTAS[id] = vueltas;

// Caras del dibujo con sus cuatro esquinas en pantalla, en el sentido del reloj.
function carasDe(dibujo, nombres) {
  return lista(dibujar(dibujo), /matrix\((\S+) (\S+) (\S+) (\S+) (\S+) (\S+)\)/g).map(([a, b, c, d, e, f], i) => {
    assert.ok(a * d - b * c > 0, 'la cara está dibujada al revés');
    return { id: nombres[i], esquinas: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [a * x + c * y + e, b * x + d * y + f].map(Math.round).join()) };
  });
}

// Pliega el desplegable poniendo nombre a los ocho vértices del cubo (0 a 7).
function vertices(caras) {
  const de = new Map([[caras[0], [0, 1, 3, 2]]]);
  for (const [cara, [a, b, c, d]] of de) {
    const fondo = 7 ^ (a ^ b) ^ (a ^ d);
    const [A, B, C, D] = cara.esquinas;
    const nuevas = [[B, C, [b, b ^ fondo, c ^ fondo, c], 0, 3], [A, D, [a ^ fondo, a, d, d ^ fondo], 1, 2], [D, C, [d, c, c ^ fondo, d ^ fondo], 0, 1], [A, B, [a ^ fondo, b ^ fondo, b, a], 3, 2]];
    for (const [p, q, nombres, i, j] of nuevas) {
      const vecina = caras.find((otra) => otra !== cara && otra.esquinas[i] === p && otra.esquinas[j] === q);
      if (vecina && !de.has(vecina)) de.set(vecina, nombres);
    }
  }
  return Object.fromEntries([...de].map(([cara, nombres]) => [cara.id, nombres]));
}

// ¿Se pueden pegar las tres caras visibles sobre el cubo plegado?
function encaja(visibles, plegado, sinGiro = false) {
  const turnos = (id) => (VUELTAS[id] === 1 || sinGiro ? cuatro : [0]);
  const probar = (i, mapa) => {
    if (i === visibles.length) return new Set(mapa.values()).size === mapa.size;
    const { id, esquinas } = visibles[i];
    return turnos(id).some((t) => {
      const nuevo = new Map(mapa);
      return cuatro.every((k) => {
        const vertice = plegado[id][(k + t) % 4];
        if (nuevo.has(vertice)) return nuevo.get(vertice) === esquinas[k];
        nuevo.set(vertice, esquinas[k]);
        return true;
      }) && probar(i + 1, nuevo);
    });
  };
  return probar(0, new Map());
}

test('cubos: los once desplegables son distintos y se pliegan en seis caras', () => {
  const formas = DESPLIEGUES.map((celdas) => {
    const variantes = [1, -1].flatMap((s) => cuatro.map((n) => {
      let puntos = celdas.map(([x, y]) => [x * s, y]);
      for (let i = 0; i < n; i++) puntos = puntos.map(([x, y]) => [-y, x]);
      const [mx, my] = [0, 1].map((e) => Math.min(...puntos.map((q) => q[e])));
      return puntos.map(([x, y]) => `${x - mx},${y - my}`).sort().join(' ');
    }));
    const caras = Object.keys(DIBUJOS_DE_CARA).slice(0, 6);
    const plegado = vertices(carasDe({ clase: 'desplegable', celdas, caras }, caras));
    assert.equal(new Set(Object.values(plegado).map((v) => [...v].sort().join())).size, 6);
    return variantes.sort()[0];
  });
  assert.equal(new Set(formas).size, 11);
});

test('cubos: solo se puede plegar una opción y los motivos son ciertos', () => {
  repetir('cubos', (p) => {
    const plegado = vertices(carasDe(p.dibujo, p.dibujo.caras));
    const cubos = p.opciones.map((o) => carasDe(o, o.vista.map(([id]) => id)));
    assert.deepEqual(cubos.map((c) => encaja(c, plegado)), cuatro.map((i) => i === p.correcta), p.explicacion);
    cubos.forEach((cubo, i) => {
      if (i === p.correcta) return;
      const motivo = p.explicacion.match(new RegExp(`En la ${LETRAS[i]}, (.*?)\\.`))[1];
      const opuestas = cubo.some((a) => cubo.some((b) => plegado[a.id].every((v) => !plegado[b.id].includes(v))));
      const posible = encaja(cubo, plegado, true);
      const esperado = opuestas ? 'caras opuestas' : posible ? 'otra posición' : 'orden contrario';
      assert.ok(motivo.includes(esperado), `${esperado}: ${motivo}`);
    });
  });
});

// --- Dominós ---

function fichasDe(dibujo) {
  const cuentas = dibujo.fichas.map(() => [0, 0]);
  for (const [x, y] of lista(dibujar(dibujo), /<circle cx="(\S+)" cy="(\S+)"/g)) cuentas[Math.floor(x / 56)][y < 46 ? 0 : 1]++;
  return cuentas;
}

// Prueba todos los pasos posibles: siempre igual, creciendo o por turnos.
function sigue(serie) {
  const salen = new Set();
  const mod = (n) => ((n % 7) + 7) % 7;
  for (let a = 0; a < 7; a++) {
    for (let b = 0; b < 7; b++) {
      for (const [forma, minimo] of [[(i) => a + b * i, b ? 5 : 3], [(i) => (i % 2 ? b : a), a === b ? 3 : 5]]) {
        if (serie.length < minimo) continue;
        if (serie.slice(1).every((n, i) => n === mod(serie[i] + forma(i)))) salen.add(mod(serie.at(-1) + forma(serie.length - 1)));
      }
    }
  }
  return [...salen];
}

test('dominós: la ficha que sigue es única y está en las opciones', () => {
  repetir('dominos', (p) => {
    const fichas = fichasDe(p.dibujo);
    const [arriba, abajo] = [0, 1].map((mitad) => sigue(fichas.map((ficha) => ficha[mitad])));
    assert.deepEqual([arriba.length, abajo.length], [1, 1]);
    const opciones = p.opciones.map((o) => String(fichasDe(o)[0]));
    assert.deepEqual(opciones.map((o) => o === `${arriba},${abajo}`), cuatro.map((i) => i === p.correcta), p.explicacion);
    assert.ok(p.explicacion.includes(`Toca ${arriba} arriba y ${abajo} abajo`));
  });
});
