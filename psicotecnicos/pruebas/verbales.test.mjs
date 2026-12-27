// Comprueba las listas de palabras enteras y las preguntas que salen de ellas.

import assert from 'node:assert/strict';
import test from 'node:test';
import { analogia, RELACIONES } from '../js/entrenamiento/analogias.js';
import { ENTRENAMIENTOS } from '../js/entrenamiento/indice.js';
import { ANTONIMOS, ORTOGRAFIA, SINONIMOS } from '../js/entrenamiento/vocabulario.js';

const VECES = Number(process.env.VECES) || 1500;
const repetir = (hacer) => { for (const nivel of [1, 2, 3]) for (let i = 0; i < VECES; i++) hacer(nivel); };
const respuesta = (p) => p.opciones[p.correcta];
const todas = (listas) => Object.values(listas).flat();

test('cada entrada tiene su respuesta y tres falsas, sin repetir', () => {
  for (const lista of [SINONIMOS, ANTONIMOS]) {
    assert.equal(new Set(todas(lista).map((x) => x.palabra)).size, todas(lista).length);
    for (const { palabra, correcta, falsas } of todas(lista)) assert.equal(new Set([palabra, correcta, ...falsas]).size, 5, palabra);
    for (const nivel of [1, 2, 3]) assert.ok(lista[nivel].length >= 40);
  }
});

test('las listas no se contradicen entre sí', () => {
  const [iguales, contrarias] = [SINONIMOS, ANTONIMOS].map((lista) => {
    const parejas = new Set();
    for (const { palabra, correcta } of todas(lista)) parejas.add(`${palabra} ${correcta}`).add(`${correcta} ${palabra}`);
    return parejas;
  });
  for (const pareja of iguales) assert.ok(!contrarias.has(pareja), pareja);
  for (const { palabra, correcta, falsas } of todas(SINONIMOS)) {
    for (const falsa of falsas) assert.ok(!iguales.has(`${palabra} ${falsa}`) && !iguales.has(`${correcta} ${falsa}`), `${palabra}: ${falsa}`);
  }
  for (const { palabra, correcta, falsas } of todas(ANTONIMOS)) {
    for (const falsa of falsas) assert.ok(!contrarias.has(`${palabra} ${falsa}`) && !iguales.has(`${correcta} ${falsa}`), `${palabra}: ${falsa}`);
  }
});

test('ortografía: una sola falta por pregunta', () => {
  const [bien, mal] = ['bien', 'mal'].map((cual) => new Set(todas(ORTOGRAFIA).map((x) => x[cual])));
  assert.equal(new Set([...bien, ...mal]).size, todas(ORTOGRAFIA).length * 2);
  const vocabulario = [SINONIMOS, ANTONIMOS].flatMap(todas).flatMap((x) => [x.palabra, x.correcta, ...x.falsas]);
  for (const palabra of vocabulario) assert.ok(!mal.has(palabra), palabra);
  repetir((nivel) => {
    const p = ENTRENAMIENTOS.ortografia.generar(nivel);
    assert.deepEqual(p.opciones.map((o) => mal.has(o)), p.opciones.map((_, i) => i === p.correcta));
    assert.ok(p.opciones.every((o) => mal.has(o) !== bien.has(o)));
  });
});

test('sinónimos y antónimos: la respuesta es la de la lista', () => {
  repetir((nivel) => {
    for (const [tipo, lista] of [['sinonimos', SINONIMOS], ['antonimos', ANTONIMOS]]) {
      const p = ENTRENAMIENTOS[tipo].generar(nivel);
      assert.equal(respuesta(p), lista[nivel].find((x) => x.palabra === p.cuerpo).correcta);
    }
  });
});

test('analogías: cada palabra tiene una sola pareja en su relación', () => {
  for (const { nombre, parejas } of RELACIONES) {
    for (const columna of [0, 1]) assert.equal(new Set(parejas.map((p) => p[columna])).size, parejas.length, nombre);
    for (const [palabra, , trampa] of parejas) {
      if (trampa) assert.ok(!parejas.some(([, pareja]) => pareja === trampa), `${nombre}: ${palabra}, ${trampa}`);
    }
  }
});

test('analogías: solo una opción cumple la relación', () => {
  repetir((nivel) => {
    const p = analogia(nivel);
    const palabras = [...p.enunciado.matchAll(/«(.*?)»/g)].map((m) => m[1]);
    const cumplen = p.opciones.map((opcion) => {
      const [a, b, c, d] = nivel < 3 ? [...palabras, opcion] : [opcion.split(' – ')[0], palabras[1], palabras[2], opcion.split(' – ')[1]];
      return RELACIONES.some(({ parejas }) => [[a, b], [c, d]].every(([x, y]) => parejas.some((q) => q[0] === x && q[1] === y)));
    });
    assert.deepEqual(cumplen, p.opciones.map((_, i) => i === p.correcta), p.enunciado + p.opciones);
  });
});
