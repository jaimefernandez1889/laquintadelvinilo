// Orden alfabético. Las tildes no cuentan y la Ñ va después de la N.

import { conOpciones, elegir, entero, insistir, muestra } from './azar.js';
import { FAMILIAS } from './palabras.js';
import { ABECEDARIO } from './series.js';

export const sinTildes = (palabra) =>
  palabra
    .toUpperCase()
    .replace(/[ÁÉÍÓÚÜ]/g, (letra) => 'AEIOUU'['ÁÉÍÓÚÜ'.indexOf(letra)]);

export function comparar(a, b) {
  const [x, y] = [a, b].map((palabra) => [...sinTildes(palabra)].map((letra) => ABECEDARIO.indexOf(letra)));
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
  return x.length - y.length;
}

export const estaOrdenada = (lista) => lista.every((palabra, i) => !i || comparar(lista[i - 1], palabra) < 0);

// Primera pareja que está al revés, para poder explicarlo.
const fallo = (lista) => lista.flatMap((palabra, i) => (i && comparar(lista[i - 1], palabra) > 0 ? [[palabra, lista[i - 1]]] : []))[0];

// Desordena cambiando dos palabras vecinas: el fallo no salta a la vista.
function casiOrdenada(lista) {
  const copia = [...lista];
  const i = entero(0, copia.length - 2);
  [copia[i], copia[i + 1]] = [copia[i + 1], copia[i]];
  return copia;
}

function cualEstaOrdenada(nivel) {
  const largo = nivel + 3;
  const listas = muestra(FAMILIAS, 4).map((familia) => {
    const inicio = nivel === 1 ? 0 : entero(0, familia.length - largo - 2);
    const cercanas = nivel === 1 ? familia : familia.slice(inicio, inicio + largo + 2);
    return muestra(cercanas, largo).sort(comparar);
  });
  const [buena, ...resto] = listas;
  const falsas = resto.map(casiOrdenada);
  const pregunta = conOpciones({}, buena.join(', '), falsas.map((lista) => lista.join(', ')));
  if (!pregunta) return null;
  const letras = 'ABCD';
  const motivos = pregunta.opciones.flatMap((opcion, i) => {
    const error = fallo(opcion.split(', '));
    return error ? [`en ${letras[i]}, «${error[0]}» va antes que «${error[1]}»`] : [];
  });
  return {
    ...pregunta,
    enunciado: '¿Cuál de estas series de palabras está en orden alfabético?',
    explicacion: `Solo ${letras[pregunta.correcta]} está en orden: ${motivos.join('; ')}.`,
  };
}

const ORDINALES = ['', 'primer', 'segundo', 'tercer', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo'];

function queOcupaElLugar(nivel) {
  const palabras = muestra(elegir(FAMILIAS), nivel + 4);
  const ordenadas = [...palabras].sort(comparar);
  const lugar = entero(2, palabras.length - 1);
  const elegida = ordenadas[lugar - 1];
  const orden = `En orden: ${ordenadas.join(', ')}.`;

  if (nivel === 3) {
    const posicion = entero(3, 5);
    const letra = [...sinTildes(elegida)][posicion - 1];
    if (!letra) return null;
    const falsas = ordenadas.map((palabra) => [...sinTildes(palabra)][posicion - 1]).filter(Boolean);
    return conOpciones(
      {
        enunciado: `Ordene alfabéticamente estas palabras. ¿Qué letra ocupa el ${ORDINALES[posicion]} lugar de la palabra que queda en ${ORDINALES[lugar]} lugar?`,
        cuerpo: palabras.join(', '),
        explicacion: `${orden} La que queda en ${ORDINALES[lugar]} lugar es «${elegida}» y su letra número ${posicion} es la ${letra}.`,
      },
      letra,
      [...falsas, ...sinTildes(elegida)],
    );
  }
  return conOpciones(
    {
      enunciado: `Si se ordenan alfabéticamente estas palabras, ¿cuál queda en ${ORDINALES[lugar]} lugar?`,
      cuerpo: palabras.join(', '),
      explicacion: orden,
    },
    elegida,
    [ordenadas[lugar - 2], ordenadas[lugar], ...muestra(ordenadas, ordenadas.length)].filter(Boolean),
  );
}

export function ordenAlfabetico(nivel) {
  return insistir(() => {
    const pregunta = elegir([cualEstaOrdenada, queOcupaElLugar])(nivel);
    return pregunta && { tipo: 'orden', ...pregunta };
  });
}
