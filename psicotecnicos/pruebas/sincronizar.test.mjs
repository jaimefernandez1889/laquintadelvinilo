import assert from 'node:assert/strict';
import test from 'node:test';
import { direccionDe, leerDireccion, normalizar } from '../js/codigo.js';
import { calcularClave } from '../js/nube.js';
import { limpiarNota, unir } from '../js/sincronizar.js';

const nota = (n, extra = {}) => ({ id: `${1700000000000 + n}-abcd`, fecha: 1700000000000 + n, titulo: `N${n}`, nota: 5, aciertos: 5, preguntas: 10, ...extra });
const enNube = (notas) => Object.fromEntries(notas.map((n) => [n.id, JSON.stringify(n)]));

test('el código da lo mismo con tildes, mayúsculas o espacios', async () => {
  const a = await calcularClave({ nombre: 'Lucía  Pérez', numero: '4827' });
  assert.match(a, /^[a-f0-9]{64}$/);
  assert.equal(a, await calcularClave({ nombre: ' lucia perez ', numero: '4827' }));
  assert.notEqual(a, await calcularClave({ nombre: 'Lucía Pérez', numero: '4828' }));
});

test('la dirección lleva el código y se vuelve a leer igual', () => {
  for (const nombre of ['Lucía Pérez', 'María José Ñúñez de la Torre', 'Ana Sánchez-Ruiz']) {
    const codigo = { nombre, numero: '0427' };
    assert.equal(normalizar(leerDireccion(direccionDe(codigo))), normalizar(codigo));
  }
  assert.deepEqual(leerDireccion('#Luc%C3%ADa%20P%C3%A9rez%204827'), { nombre: 'Lucía Pérez', numero: '4827' });
  for (const mala of ['', '#', '#hola', '#lucia-4827', '#lucia-perez-48', '#%E0%A4%A', '#4827']) assert.equal(leerDireccion(mala), null, mala);
});

test('dos dispositivos acaban con las mismas notas', () => {
  const [movil, ordenador] = [[nota(3), nota(1)], [nota(4), nota(2)]];
  const uno = unir(movil, {});
  assert.deepEqual(uno.subir, movil);
  const dos = unir(ordenador, enNube(uno.subir));
  assert.deepEqual(dos.subir, ordenador);
  assert.deepEqual(dos.notas.map((n) => n.titulo), ['N4', 'N3', 'N2', 'N1']);
  const nube = enNube([...uno.subir, ...dos.subir]);
  assert.deepEqual(unir(movil, nube), { notas: dos.notas, subir: [], borrar: [] });
});

test('al pasar del máximo se quitan las más antiguas de los dos sitios', () => {
  const { notas, subir, borrar } = unir([nota(5)], enNube([nota(1), nota(2), nota(3)]), 3);
  assert.deepEqual(notas.map((n) => n.titulo), ['N5', 'N3', 'N2']);
  assert.deepEqual([subir.length, borrar], [1, [nota(1).id]]);
});

test('lo que llega estropeado o con trampa no entra', () => {
  assert.equal(limpiarNota('x', JSON.stringify(nota(1))), null);
  assert.equal(limpiarNota(nota(1).id, 'esto no es JSON'), null);
  assert.equal(limpiarNota(nota(1).id, JSON.stringify(nota(1, { aciertos: '<img onerror=x>' }))), null);
  assert.deepEqual(limpiarNota(nota(1).id, JSON.stringify(nota(1, { clase: 'raro', otro: 1 }))), nota(1));
});
