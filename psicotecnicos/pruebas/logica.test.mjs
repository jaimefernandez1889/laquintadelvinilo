// Vuelve a resolver los ejercicios de atención, figuras, igualdades y tablas a
// partir de lo que se ve, sin usar los cálculos con los que se crearon.

import assert from 'node:assert/strict';
import test from 'node:test';
import { dibujar } from '../js/dibujos.js';
import { ENTRENAMIENTOS } from '../js/entrenamiento/indice.js';

const VECES = Number(process.env.VECES) || 1500;
const repetir = (tipo, hacer) => { for (const nivel of [1, 2, 3]) for (let i = 0; i < VECES; i++) hacer(ENTRENAMIENTOS[tipo].generar(nivel), nivel); };
const soloLaCorrecta = (p, vale, aviso) => assert.deepEqual(p.opciones.map(vale), p.opciones.map((_, i) => i === p.correcta), aviso);

test('atención: los símbolos iguales, contados en el dibujo', () => {
  repetir('atencion', (p) => {
    const [modelo, ...fila] = [...dibujar(p.dibujo).matchAll(/<g transform="translate\(.*?\) scale\(\d+\)">(.*?)<\/g>/g)].map((m) => m[1]);
    assert.ok(fila.length >= 8);
    assert.equal(fila.filter((s) => s === modelo).length, Number(p.opciones[p.correcta]));
  });
});

// Lee cada figura del SVG: lados, dirección de la aguja, puntos y fondo.
function leer(dibujo) {
  return [...dibujar(dibujo).matchAll(/<g transform="translate\(\d+ 32\)">(.*?)<\/g>/g)].map(([, g]) => {
    const [, contorno, fondo] = g.match(/<path d="M(.*?)Z" fill="(.*?)"/);
    const aguja = g.match(/M0 0L(\S+) (\S+?)"/);
    return {
      lados: contorno.split('L').length,
      fondo: fondo === '#fff' ? 0 : 1,
      puntos: [...g.matchAll(/cy="38"/g)].length,
      aguja: aguja ? (Math.round(Math.atan2(Number(aguja[1]), -Number(aguja[2])) / (Math.PI / 4)) + 8) % 8 : -1,
    };
  });
}

// Prueba todas las reglas de una familia amplia y devuelve lo que darían después.
function continuar(serie, modulo) {
  const igual = (a, b) => (modulo ? (((a - b) % modulo) + modulo) % modulo === 0 : a === b);
  const salen = new Set();
  const apuntar = (regla) => {
    if (serie.every((n, i) => igual(n, regla(i)))) salen.add(modulo ? ((regla(serie.length) % modulo) + modulo) % modulo : regla(serie.length));
  };
  const pasos = modulo ? [...Array(modulo).keys()] : [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
  for (const a of pasos) {
    for (const b of pasos) {
      apuntar((i) => serie[0] + Math.ceil(i / 2) * a + Math.floor(i / 2) * b); // Pasos por turnos (o siempre el mismo)
      apuntar((i) => serie[0] + i * a + (b * i * (i - 1)) / 2); // Pasos que crecen
      apuntar((i) => serie[i % 2] + (i >> 1) * (i % 2 ? b : a)); // Dos series alternas
    }
  }
  apuntar((i) => serie[i % 3]);
  return [...salen];
}

test('figuras: solo una opción continúa la serie', () => {
  repetir('figuras', (p) => {
    const serie = leer(p.dibujo);
    assert.equal(serie.length, 6);
    const sigue = {};
    for (const rasgo of ['lados', 'fondo', 'puntos', 'aguja']) {
      const posibles = continuar(serie.map((f) => f[rasgo]), rasgo === 'aguja' && serie[0].aguja >= 0 ? 8 : 0);
      assert.equal(posibles.length, 1, `${rasgo}: ${serie.map((f) => f[rasgo])} → ${posibles}`);
      [sigue[rasgo]] = posibles;
    }
    soloLaCorrecta(p, (opcion) => {
      const [figura] = leer(opcion);
      return Object.keys(sigue).every((rasgo) => figura[rasgo] === sigue[rasgo]);
    }, p.explicacion);
  });
});

const calcular = (texto) => eval(texto.replaceAll('×', '*').replaceAll('−', '-'));

test('igualdades: solo un número las cumple', () => {
  repetir('igualdades', (p) => {
    const vale = (n) => {
      const [uno, otro] = p.cuerpo.replace('?', n).split(' = ');
      return calcular(uno) === calcular(otro);
    };
    soloLaCorrecta(p, vale, p.cuerpo);
    assert.equal(Array.from({ length: 1000 }, (_, n) => n).filter(vale).length, 1, p.cuerpo);
  });
});

test('tablas: solo un número sigue una regla común', () => {
  repetir('tablas', (p) => {
    const celdas = [...dibujar(p.dibujo).matchAll(/<text.*?>(.*?)<\/text>/g)].map((m) => m[1]);
    soloLaCorrecta(p, (opcion) => {
      const n = celdas.map((c) => Number(c === '?' ? opcion : c));
      const filas = [0, 3, 6, 9].map((i) => n.slice(i, i + 3));
      const misma = (f) => new Set(filas.map(f)).size === 1;
      for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (a && b && misma(([x, y, z]) => z - a * x - b * y)) return true;
      return misma(([x, y, z]) => z - x * y) || misma(([x, y, z]) => y - x * z) || misma(([x, y, z]) => x - y * z);
    }, p.explicacion);
  });
});
