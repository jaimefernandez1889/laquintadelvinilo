import assert from 'node:assert/strict';
import test from 'node:test';
import { aprobada, claseDe, filtrarNotas, resumir } from '../js/historial.js';

test('se reconoce el tipo de cada nota, también de las antiguas', () => {
  assert.equal(claseDe({ clase: 'simulacro', titulo: 'x' }), 'simulacro');
  assert.equal(claseDe({ titulo: 'Cálculo. Fácil', ajustes: { tipo: 'calculo' } }), 'entrenamiento');
  assert.equal(claseDe({ titulo: 'Simulacro con el formato de 2025' }), 'simulacro');
  assert.equal(claseDe({ titulo: 'Examen de 2020, ejercicio 2' }), 'examen');
});

test('aprueba desde el 5, según la nota que se ve', () => {
  assert.deepEqual([4.99, 4.994, 4.996, 5, 10, 0].map((nota) => aprobada({ nota })), [false, false, true, true, true, false]);
});

test('los filtros y el resumen cuadran', () => {
  const notas = [
    { clase: 'examen', nota: 8 },
    { clase: 'entrenamiento', nota: 3 },
    { clase: 'entrenamiento', nota: 7 },
  ];
  assert.equal(filtrarNotas(notas, 'todo').length, 3);
  assert.deepEqual(resumir(filtrarNotas(notas, 'entrenamiento')), { total: 2, aprobados: 1, suspensos: 1, media: 5, mejor: 7 });
  assert.deepEqual(resumir(filtrarNotas(notas, 'simulacro')), { total: 0, aprobados: 0, suspensos: 0, media: 0, mejor: 0 });
});
