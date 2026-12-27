import assert from 'node:assert/strict';
import test from 'node:test';
import { AHORA, escribir, leer } from './evaluador.mjs';

const CLAVE = 'a'.repeat(64);
const ID = '1800000000000-ab12';
const mio = `psicotecnicos/${CLAVE}`;
const creado = { psicotecnicos: { [CLAVE]: { creado: 1, notas: { [ID]: '{}' } } } };

test('psicotécnicos: crear, añadir, borrar y leer con la clave', () => {
  assert.ok(leer(mio));
  assert.ok(escribir({ [`${mio}/creado`]: AHORA, [`${mio}/notas/${ID}`]: '{"nota":5}' }));
  assert.ok(escribir({ [`${mio}/creado`]: AHORA }));
  assert.ok(escribir({ [`${mio}/notas/1800000000001-ab12`]: '{}' }, creado));
  assert.ok(escribir({ [`${mio}/notas/${ID}`]: null }, creado));
});

test('psicotécnicos: lo demás no se puede', () => {
  assert.ok(!leer(mio, {}, null));
  assert.ok(!leer('psicotecnicos'));
  assert.ok(!leer('psicotecnicos/corta'));
  assert.ok(!escribir({ [`${mio}/creado`]: AHORA }, {}, null));
  assert.ok(!escribir({ [`${mio}/creado`]: AHORA }, creado));
  assert.ok(!escribir({ [`${mio}/notas/${ID}`]: '{}' }));
  assert.ok(!escribir({ [`${mio}/notas/${ID}`]: 'cambiada' }, creado));
  assert.ok(!escribir({ [`${mio}/notas/${ID}x`]: '{}' }, creado));
  assert.ok(!escribir({ [`${mio}/notas/1800000000001-ab12`]: 'x'.repeat(600) }, creado));
  assert.ok(!escribir({ [`${mio}/otra`]: 1 }, creado));
  assert.ok(!escribir({ [mio]: null }, creado));
  assert.ok(!escribir({ psicotecnicos: null }, creado));
});
