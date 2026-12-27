import assert from 'node:assert/strict';
import test from 'node:test';
import { clave } from '../js/entrenamiento/indice.js';
import { calcularNota, corregir } from '../js/nota.js';
import { corregirPrueba, crearEntrenamiento, crearSimulacro, PARTES_DEL_SIMULACRO } from '../js/pruebas.js';

test('la nota descuenta los errores', () => {
  assert.equal(calcularNota({ aciertos: 40, errores: 0, preguntas: 40, alternativas: 4 }), 10);
  assert.equal(calcularNota({ aciertos: 20, errores: 12, preguntas: 40, alternativas: 4 }), 4);
  assert.equal(calcularNota({ aciertos: 1, errores: 30, preguntas: 40, alternativas: 4 }), 0);
  assert.deepEqual(corregir([0, 1, null, 2], [0, 0, 1, null], 3), { aciertos: 1, errores: 1, blancos: 1, preguntas: 3, nota: (0.5 * 10) / 3 });
});

test('el simulacro trae todas sus preguntas, sin repetir, y acertarlo da un 10', () => {
  for (let i = 0; i < 30; i++) {
    const prueba = crearSimulacro();
    Object.values(PARTES_DEL_SIMULACRO).forEach(({ preguntas, minutos, alternativas = 4 }, n) => {
      const parte = prueba.partes[n];
      assert.equal(parte.preguntas.length, preguntas);
      assert.equal(new Set(parte.preguntas.map(clave)).size, preguntas);
      assert.equal(parte.respuestas.length, preguntas);
      assert.equal(parte.segundos, minutos * 60);
      for (const p of parte.preguntas) assert.equal(new Set(p.opciones.map((o) => JSON.stringify(o))).size, alternativas);
      parte.respuestas = parte.preguntas.map((p) => p.correcta);
    });
    assert.equal(corregirPrueba(prueba).nota, 10);
  }
});

test('cada prueba del simulacro se puede hacer sola', () => {
  for (const id of Object.keys(PARTES_DEL_SIMULACRO)) {
    const prueba = crearSimulacro(id);
    assert.equal(prueba.partes.length, 1);
    assert.equal(corregirPrueba(prueba).blancos, PARTES_DEL_SIMULACRO[id].preguntas);
  }
});

test('el entrenamiento con tiempo suma el de cada pregunta', () => {
  const [parte] = crearEntrenamiento({ tipo: 'atencion', nivel: '1', cuantas: '10', modo: 'reloj' }).partes;
  assert.equal(parte.segundos, 80);
  assert.ok(parte.seguida);
});
