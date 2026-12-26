import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';
import { EXAMENES } from '../js/examenes.js';
import { calcularNota, corregir } from '../js/nota.js';
import { corregirPrueba, crearExamen, crearSimulacro, reservaDelSimulacro, verPregunta } from '../js/pruebas.js';

const enDisco = (ruta) => existsSync(new URL(`../${ruta}`, import.meta.url));

test('cada pregunta tiene su imagen, su clave y su tipo', () => {
  for (const examen of EXAMENES) {
    const prueba = crearExamen(examen.id);
    prueba.partes.forEach((parte) => {
      assert.ok(enDisco(`examenes/${examen.id}/i${parte.ejercicio}.png`));
      parte.respuestas.forEach((_, i) => {
        const p = verPregunta(prueba, parte, i);
        assert.ok(enDisco(p.imagen), p.imagen);
        if (p.contexto) assert.ok(enDisco(p.contexto), p.contexto);
        assert.ok(p.correcta >= 0 && p.correcta < parte.alternativas);
        assert.ok(p.nombreTipo);
      });
    });
  }
});

test('la nota sigue la fórmula de las bases', () => {
  assert.equal(calcularNota({ aciertos: 40, errores: 0, preguntas: 40, alternativas: 4 }), 10);
  assert.equal(calcularNota({ aciertos: 20, errores: 12, preguntas: 40, alternativas: 4 }), 4);
  assert.equal(calcularNota({ aciertos: 1, errores: 30, preguntas: 40, alternativas: 4 }), 0);
  assert.deepEqual(corregir([0, 1, null, 2], [0, 0, 1, null], 3), { aciertos: 1, errores: 1, blancos: 1, preguntas: 3, nota: (0.5 * 10) / 3 });
});

test('acertarlo todo da un 10, aunque haya preguntas que no puntúan', () => {
  for (const examen of EXAMENES) {
    const prueba = crearExamen(examen.id);
    for (const parte of prueba.partes) parte.respuestas = parte.respuestas.map((_, i) => verPregunta(prueba, parte, i).correcta);
    assert.equal(corregirPrueba(prueba).nota, 10);
  }
});

test('el simulacro son 40 preguntas reales, distintas, que puntúan', () => {
  assert.ok(reservaDelSimulacro().length > 200);
  for (let i = 0; i < 50; i++) {
    const prueba = crearSimulacro();
    const [parte] = prueba.partes;
    const vistas = parte.respuestas.map((_, n) => verPregunta(prueba, parte, n));
    assert.equal(new Set(vistas.map((p) => p.imagen)).size, 40);
    for (const p of vistas) {
      assert.ok(!p.noPuntua && p.correcta >= 0 && p.correcta < 4);
      assert.ok(enDisco(p.imagen) && (!p.contexto || enDisco(p.contexto)));
    }
    parte.respuestas = vistas.map((p) => p.correcta);
    assert.equal(corregirPrueba(prueba).nota, 10);
  }
});
