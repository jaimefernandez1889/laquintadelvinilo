// Códigos: letras que pasan a símbolos, símbolos que valen números, letras que
// valen números y pares de cifras con regla oculta.

import { barajar, conOpciones, elegir, entero, insistir, muestra, numerosFalsos } from './azar.js';
import { ABECEDARIO } from './series.js';
import { CLAVES_Y_PALABRAS } from './palabras.js';

const SIMBOLOS = [...'▲▽■□●○◆◇◐◧△▼⊕⊗'];

function palabraASimbolos(nivel) {
  const clave = elegir(Object.keys(CLAVES_Y_PALABRAS));
  const candidatas = CLAVES_Y_PALABRAS[clave].filter((palabra) => (nivel === 1 ? palabra.length <= 5 : palabra.length >= 6));
  const palabra = elegir(candidatas);
  const letras = [...new Set(clave)];
  const codigo = Object.fromEntries(muestra(SIMBOLOS, letras.length).map((simbolo, i) => [letras[i], simbolo]));
  const cifrar = (texto) => [...texto].map((letra) => codigo[letra]);
  const buena = cifrar(palabra);

  // Las opciones falsas cambian de sitio dos símbolos o sustituyen uno.
  const falsas = Array.from({ length: 12 }, () => {
    const falsa = [...buena];
    const [i, j] = muestra([...falsa.keys()].slice(nivel === 1 ? 0 : 1), 2);
    if (Math.random() < 0.6) [falsa[i], falsa[j]] = [falsa[j], falsa[i]];
    else falsa[i] = elegir(Object.values(codigo));
    return falsa.join(' ');
  });
  return conOpciones(
    {
      enunciado: `Si ${clave} se escribe con los símbolos de abajo, ¿cómo se escribe ${palabra}?`,
      cuerpo: cifrar(clave).join(' '),
      explicacion: `Letra a letra: ${[...new Set(palabra)].map((letra) => `${letra} es ${codigo[letra]}`).join(', ')}.`,
    },
    buena.join(' '),
    falsas,
  );
}

function valoresDeSimbolos(nivel) {
  const [a, b, c, d] = muestra([...'▲■●◆○□'], 4);
  const base = entero(3, 12);
  const [doble, suma, resta] = [entero(2, 5), entero(2, 15), entero(1, base - 1)];
  const valor = { [a]: base, [b]: base * doble };
  valor[c] = valor[b] + suma;
  valor[d] = base - resta;
  const datos = [`${a} = ${base}`, `${b} = ${a} × ${doble}`, `${c} = ${b} + ${suma}`, `${d} = ${a} − ${resta}`];
  const formas = {
    1: [[`${b} + ${c}`, valor[b] + valor[c]], [`${c} − ${a}`, valor[c] - valor[a]]],
    2: [
      [`(${c} − ${b}) + (${b} − ${d})`, valor[c] - valor[d]],
      [`(${c} + ${a}) − (${b} − ${d})`, valor[c] + valor[a] - valor[b] + valor[d]],
    ],
    3: [
      [`(${b} − ${d}) × ${d} − ${a}`, (valor[b] - valor[d]) * valor[d] - valor[a]],
      [`${c} + ${d} × (${b} − ${a})`, valor[c] + valor[d] * (valor[b] - valor[a])],
    ],
  };
  const [operacion, respuesta] = elegir(formas[nivel]);
  if (respuesta < 1) return null;
  return conOpciones(
    {
      enunciado: `Con estas equivalencias, ¿cuánto vale ${operacion}?`,
      cuerpo: (nivel === 1 ? datos : [datos[0], ...barajar(datos.slice(1))]).join('\n'),
      explicacion: `${[a, b, c, d].map((s) => `${s} = ${valor[s]}`).join(', ')}. ${[...operacion].map((s) => valor[s] ?? s).join('')} = ${respuesta}.`,
    },
    respuesta,
    numerosFalsos(respuesta, [respuesta + valor[a], respuesta - valor[d], respuesta + valor[d]]),
  );
}

function letrasConValor(nivel) {
  const extra = nivel === 1 ? 0 : entero(1, 4);
  const valor = (letra) => ABECEDARIO.indexOf(letra) + 1 + extra;
  const [mayor, menor, otra] = [ABECEDARIO[entero(14, 26)], ABECEDARIO[entero(4, 13)], ABECEDARIO[entero(3, 26)]];
  const diferencia = valor(mayor) - valor(menor);
  const sencilla = nivel < 3;
  const respuesta = sencilla ? diferencia + valor(otra) : diferencia * valor(otra);
  return conOpciones(
    {
      enunciado: `Si A = ${valor('A')}, B = ${valor('B')}, C = ${valor('C')} y así con las 27 letras del abecedario, ¿cuánto vale (${mayor} − ${menor}) ${sencilla ? '+' : '×'} ${otra}?`,
      explicacion: `${mayor} = ${valor(mayor)}, ${menor} = ${valor(menor)}, ${otra} = ${valor(otra)}. (${valor(mayor)} − ${valor(menor)}) ${sencilla ? '+' : '×'} ${valor(otra)} = ${respuesta}. La Ñ también cuenta.`,
    },
    respuesta,
    numerosFalsos(respuesta, sencilla ? [respuesta + 2, respuesta - 2] : [diferencia * (valor(otra) - 1), (diferencia + 1) * valor(otra)]),
  );
}

// Pares «3-2»: hay que descubrir qué se cuenta. Solo vale si los ejemplos dejan
// una única regla posible para la palabra preguntada.
const VOCALES = 'AEIOU';
const distintas = (letras) => new Set(letras).size;
const CUENTAS = {
  'las vocales distintas': (vocales) => distintas(vocales),
  'todas las vocales': (vocales) => vocales.length,
  'las consonantes distintas': (_, consonantes) => distintas(consonantes),
  'todas las consonantes': (_, consonantes) => consonantes.length,
  'todas las letras': (vocales, consonantes) => vocales.length + consonantes.length,
  'las letras distintas': (vocales, consonantes) => distintas([...vocales, ...consonantes]),
};
const contar = (regla, palabra) =>
  CUENTAS[regla]([...palabra].filter((l) => VOCALES.includes(l)), [...palabra].filter((l) => !VOCALES.includes(l)));
const PALABRAS_PARES =
  'EFICACIA DECADAS BONDADOSA FONDEADO MAMOTRETO CARRETERA TELEFONO ELEFANTE COCODRILO PATATA MARIPOSA SEMAFORO ESCALERA PELOTERO CARAMELO ARAÑA COCINERO BIBLIOTECA PEREZOSA TERRAZA MANZANA NARANJA CALABAZA SERPIENTE COMETA CASCADA RESERVA DEDALES BARBERO'.split(' ');

function paresConRegla() {
  const reglas = Object.keys(CUENTAS);
  const [primera, segunda] = elegir([
    ['las vocales distintas', 'las consonantes distintas'],
    ['las consonantes distintas', 'las vocales distintas'],
    ['todas las letras', 'las vocales distintas'],
    ['todas las vocales', 'todas las consonantes'],
    ['las letras distintas', 'todas las vocales'],
  ]);
  const [pregunta, ...ejemplos] = muestra(PALABRAS_PARES, 6);
  for (const buena of [primera, segunda]) {
    const compatibles = reglas.filter((r) => ejemplos.every((p) => contar(r, p) === contar(buena, p)));
    if (new Set(compatibles.map((r) => contar(r, pregunta))).size !== 1) return null;
  }
  const [x, y] = [contar(primera, pregunta), contar(segunda, pregunta)];
  const falsas = barajar([[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1], [x + 1, y + 1], [y, x]]);
  return conOpciones(
    {
      enunciado: `Descubra qué significa cada par de números. ¿Cuál le corresponde a ${pregunta}?`,
      cuerpo: ejemplos.map((p) => `${p}   ${contar(primera, p)}-${contar(segunda, p)}`).join('\n'),
      explicacion: `El primer número cuenta ${primera} y el segundo, ${segunda}. En ${pregunta} son ${x} y ${y}.`,
    },
    `${x}-${y}`,
    falsas.map((par) => par.join('-')),
  );
}

export const FORMAS_DE_CODIGO = {
  1: [palabraASimbolos, valoresDeSimbolos, letrasConValor],
  2: [palabraASimbolos, valoresDeSimbolos, letrasConValor, paresConRegla],
  3: [palabraASimbolos, valoresDeSimbolos, letrasConValor, paresConRegla],
};

export function codigo(nivel, forma) {
  return insistir(() => {
    const pregunta = (forma || elegir(FORMAS_DE_CODIGO[nivel]))(nivel);
    return pregunta && { tipo: 'codigos', ...pregunta };
  });
}
