// Sinónimos, antónimos y ortografía. Las respuestas salen de listas cerradas.

import { conOpciones, elegir, insistir, muestra } from './azar.js';
import { ANTONIMOS, ORTOGRAFIA, SINONIMOS } from './vocabulario.js';

const deLista = (tipo, lista, enunciado, explicar) => (nivel) => {
  const { palabra, correcta, falsas } = elegir(lista[nivel]);
  return conOpciones({ tipo, enunciado, cuerpo: palabra, explicacion: explicar(palabra, correcta) }, correcta, falsas);
};

export const sinonimo = deLista('sinonimos', SINONIMOS, '¿Qué palabra significa lo mismo o casi lo mismo?', (a, b) => `«${a}» y «${b}» significan lo mismo o casi lo mismo.`);

export const antonimo = deLista('antonimos', ANTONIMOS, '¿Qué palabra significa lo contrario?', (a, b) => `Lo contrario de «${a}» es «${b}».`);

export function ortografia(nivel) {
  return insistir(() => {
    const [falta, ...otras] = muestra(ORTOGRAFIA[nivel], 4);
    return conOpciones(
      { tipo: 'ortografia', id: falta.mal, enunciado: '¿Qué palabra está mal escrita?', explicacion: `Se escribe «${falta.bien}», no «${falta.mal}». Las otras tres están bien.` },
      falta.mal,
      otras.map(({ bien }) => bien),
    );
  });
}
