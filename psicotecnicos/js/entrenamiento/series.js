// Series de números y de letras.
//
// Cada serie nace de una regla, así que la respuesta se calcula. Antes de darla
// por buena, `continuaciones` prueba todas las reglas habituales sobre lo que
// verá el alumno: si dos reglas dan números distintos, la serie se descarta.

import { conOpciones, elegir, entero, insistir, numerosFalsos } from './azar.js';

export const ABECEDARIO = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];

const diferencias = (serie) => serie.slice(1).map((n, i) => n - serie[i]);
const todosIguales = (lista) => lista.every((n) => n === lista[0]);
const cadaCuantos = (lista, periodo, resto) => lista.filter((_, i) => i % periodo === resto);
const sumaCifras = (n) => [...String(Math.abs(n))].reduce((suma, cifra) => suma + Number(cifra), 0);

function siguienteSimple(serie) {
  const salen = [];
  const saltos = diferencias(serie);
  if (serie.length >= 3 && todosIguales(saltos)) salen.push(serie.at(-1) + saltos[0]);
  if (serie.length >= 3 && serie.every((n) => n !== 0)) {
    const [a, b] = serie;
    if (serie.slice(1).every((n, i) => n * a === serie[i] * b)) salen.push((serie.at(-1) * b) / a);
  }
  if (serie.length >= 4) {
    const segundas = diferencias(saltos);
    if (todosIguales(segundas)) salen.push(serie.at(-1) + saltos.at(-1) + segundas[0]);
  }
  return salen;
}

// Todos los números que podrían venir después según las reglas habituales.
export function continuaciones(serie) {
  const salen = [...siguienteSimple(serie)];
  const ultimo = serie.at(-1);
  const saltos = diferencias(serie);
  const largo = saltos.length;

  // Saltos que crecen multiplicando (1, 3, 9, 27...).
  if (largo >= 3 && saltos[0] !== 0 && saltos.every((n) => n !== 0)) {
    if (saltos.slice(1).every((n, i) => n * saltos[0] === saltos[i] * saltos[1])) {
      salen.push(ultimo + (saltos.at(-1) * saltos[1]) / saltos[0]);
    }
  }

  // Operaciones que se repiten de 2 en 2, de 3 en 3 o de 4 en 4: cada una suma o multiplica.
  for (const periodo of [2, 3, 4]) {
    if (largo < periodo + 2) continue;
    let siguientes = null;
    let encajan = true;
    for (let resto = 0; resto < periodo; resto++) {
      const pasos = serie
        .slice(1)
        .map((n, i) => [serie[i], n])
        .filter((_, i) => i % periodo === resto);
      const suma = pasos.every(([a, b]) => b - a === pasos[0][1] - pasos[0][0]);
      const producto = pasos[0][0] !== 0 && pasos.every(([a, b]) => b * pasos[0][0] === a * pasos[0][1]);
      if (!suma && !producto) encajan = false;
      if (resto === largo % periodo) {
        siguientes = [];
        if (suma) siguientes.push(ultimo + pasos[0][1] - pasos[0][0]);
        if (producto) siguientes.push((ultimo * pasos[0][1]) / pasos[0][0]);
      }
    }
    if (encajan) salen.push(...siguientes);
  }

  // Dos series intercaladas, y saltos que forman dos series intercaladas.
  if (serie.length >= 6) {
    const [pares, impares] = [cadaCuantos(serie, 2, 0), cadaCuantos(serie, 2, 1)].map(siguienteSimple);
    if (pares.length && impares.length) salen.push(...(serie.length % 2 ? impares : pares));
  }
  if (largo >= 6) {
    const [pares, impares] = [cadaCuantos(saltos, 2, 0), cadaCuantos(saltos, 2, 1)].map(siguienteSimple);
    if (pares.length && impares.length) salen.push(...(largo % 2 ? impares : pares).map((salto) => ultimo + salto));
  }

  // Cada número es la suma de los dos anteriores.
  if (serie.length >= 5 && serie.slice(2).every((n, i) => n === serie[i] + serie[i + 1])) {
    salen.push(ultimo + serie.at(-2));
  }

  // Multiplicar y sumar siempre lo mismo (x2 + 7).
  if (serie.length >= 4 && saltos[0] !== 0) {
    const factor = saltos[1] / saltos[0];
    const resto = serie[1] - factor * serie[0];
    if (Number.isInteger(factor) && serie.slice(1).every((n, i) => n === factor * serie[i] + resto)) {
      salen.push(factor * ultimo + resto);
    }
  }

  // Sumar a cada número sus propias cifras.
  if (serie.length >= 4 && saltos.every((salto, i) => salto === sumaCifras(serie[i]))) {
    salen.push(ultimo + sumaCifras(ultimo));
  }
  return [...new Set(salen)];
}

const conSigno = (n) => (n < 0 ? `−${-n}` : `+${n}`);
const seguir = (inicio, cuantos, paso) => {
  const serie = [inicio];
  while (serie.length < cuantos) serie.push(paso(serie.at(-1), serie.length - 1, serie));
  return serie;
};
const intercalar = (a, b, cuantos) => Array.from({ length: cuantos }, (_, i) => (i % 2 ? b : a)[i >> 1]);

// Cada regla devuelve [serie con la respuesta al final, explicación].
const REGLAS_NUMEROS = {
  1: [
    () => {
      const salto = elegir([-9, -8, -7, -6, -4, -3, 3, 4, 6, 7, 8, 9, 11, 12]);
      return [seguir(entero(20, 90), 7, (n) => n + salto), `Siempre se aplica ${conSigno(salto)}.`];
    },
    () => {
      const [a, b] = [entero(2, 12), -entero(1, 9)];
      const serie = seguir(entero(8, 40), 8, (n, i) => n + (i % 2 ? b : a));
      return [serie, `Se alternan ${conSigno(a)} y ${conSigno(b)}.`];
    },
    () => {
      const crece = entero(1, 3);
      const inicio = entero(1, 5);
      const serie = seguir(entero(1, 30), 7, (n, i) => n + inicio + crece * i);
      return [serie, `Los saltos aumentan de ${crece} en ${crece}: ${diferencias(serie).map(conSigno).join(', ')}.`];
    },
  ],
  2: [
    () => {
      const saltos = [entero(2, 12), -entero(1, 9), entero(1, 12)];
      const serie = seguir(entero(10, 50), 9, (n, i) => n + saltos[i % 3]);
      return [serie, `Se repiten tres pasos: ${saltos.map(conSigno).join(', ')}.`];
    },
    () => {
      const [pasoA, pasoB] = [entero(2, 14), elegir([-7, -5, -4, -3, -2, 2, 3, 5, 6, 9, 11])];
      const serie = intercalar(
        seguir(entero(5, 40), 5, (n) => n + pasoA),
        seguir(entero(41, 90), 5, (n) => n + pasoB),
        9,
      );
      return [serie, `Son dos series intercaladas. Una aplica ${conSigno(pasoA)} y la otra ${conSigno(pasoB)}.`];
    },
    () => {
      const [factor, suma] = [entero(2, 3), elegir([-3, -2, -1, 1, 2, 3, 4, 5, 7])];
      const serie = seguir(entero(3, 12), 6, (n) => n * factor + suma);
      return [serie, `Cada número es el anterior × ${factor} ${suma < 0 ? '−' : '+'} ${Math.abs(suma)}.`];
    },
    () => {
      const [factor, resta] = [entero(2, 3), entero(2, 9)];
      const serie = seguir(entero(4, 12), 8, (n, i) => (i % 2 ? n - resta : n * factor));
      return [serie, `Se alternan × ${factor} y −${resta}.`];
    },
  ],
  3: [
    () => {
      const serie = seguir(entero(11, 90), 7, (n) => n + sumaCifras(n));
      const cuenta = serie.at(-2);
      return [serie, `A cada número se le suman sus propias cifras: ${cuenta} + ${sumaCifras(cuenta)} = ${serie.at(-1)}.`];
    },
    () => {
      const [a, b] = [entero(8, 14), entero(1, 7)];
      const [pasoA, pasoB] = [elegir([-2, -1, 1, 2]), elegir([-1, 1, 2, 3])];
      const serie = seguir(entero(15, 60), 9, (n, i) => n + (i % 2 ? b + pasoB * (i >> 1) : a + pasoA * (i >> 1)));
      const saltos = diferencias(serie);
      const [uno, otro] = [0, 1].map((resto) => cadaCuantos(saltos, 2, resto).map(conSigno).join(', '));
      return [serie, `Los saltos forman dos series intercaladas: ${uno} y ${otro}.`];
    },
    () => {
      const factor = entero(2, 3);
      const serie = seguir(entero(1, 20), 6, (n, i) => n + factor ** i);
      return [serie, `Cada salto es ${factor} veces el anterior: ${diferencias(serie).map(conSigno).join(', ')}.`];
    },
    () => {
      const serie = seguir(entero(1, 9), 8, (n, i, hasta) => (i ? n + hasta[i - 1] : n + entero(1, 9)));
      return [serie, `Cada número es la suma de los dos anteriores: ${serie.at(-3)} + ${serie.at(-2)} = ${serie.at(-1)}.`];
    },
    () => {
      const [a, b] = [entero(3, 9), entero(2, 6)];
      const saltos = [a, -b];
      const serie = seguir(entero(3, 9), 8, (n, i) => (i % 3 === 0 ? n * 2 : n + saltos[(i % 3) - 1]));
      return [serie, `Se repiten tres pasos: × 2, +${a} y −${b}.`];
    },
  ],
};

export function serieDeNumeros(nivel, cuantas = 4) {
  return insistir(() => {
    const [completa, regla] = elegir(REGLAS_NUMEROS[nivel])();
    const respuesta = completa.at(-1);
    const visible = completa.slice(0, -1);
    if (completa.some((n) => n < 1 || n > 1500) || new Set(visible).size < 4) return null;
    const posibles = continuaciones(visible);
    if (posibles.length !== 1 || posibles[0] !== respuesta) return null;
    const saltos = diferencias(visible);
    const tipicos = [visible.at(-1) + saltos.at(-1), visible.at(-1) + saltos.at(-2), visible.at(-1) + saltos.at(-3)];
    return conOpciones(
      {
        tipo: 'numeros',
        enunciado: '¿Qué número continuaría la serie?',
        cuerpo: `${visible.join('   ')}   …`,
        explicacion: `${regla} El siguiente es ${respuesta}.`,
      },
      respuesta,
      numerosFalsos(respuesta, tipicos),
      cuantas,
    );
  });
}

// --- Letras ------------------------------------------------------------------

const TOTAL = ABECEDARIO.length;
const vuelta = (n) => ((n % TOTAL) + TOTAL) % TOTAL;
const saltosDeLetras = (serie) => serie.slice(1).map((n, i) => vuelta(n - serie[i]));

// Igual que `continuaciones`, pero contando en círculo: después de la Z, la A.
export function continuacionesDeLetras(serie) {
  const salen = [];
  const ultimo = serie.at(-1);
  const saltos = saltosDeLetras(serie);
  const largo = saltos.length;
  const simple = (lista) => {
    const pasos = saltosDeLetras(lista);
    const resultado = [];
    if (lista.length >= 3 && todosIguales(pasos)) resultado.push(vuelta(lista.at(-1) + pasos[0]));
    if (lista.length >= 4) {
      const segundas = saltosDeLetras(pasos);
      if (todosIguales(segundas)) resultado.push(vuelta(lista.at(-1) + pasos.at(-1) + segundas[0]));
    }
    return resultado;
  };
  salen.push(...simple(serie));
  for (const periodo of [2, 3, 4]) {
    if (largo >= periodo + 2 && saltos.every((n, i) => n === saltos[i % periodo])) {
      salen.push(vuelta(ultimo + saltos[largo % periodo]));
    }
  }
  if (serie.length >= 6) {
    const [pares, impares] = [cadaCuantos(serie, 2, 0), cadaCuantos(serie, 2, 1)].map(simple);
    if (pares.length && impares.length) salen.push(...(serie.length % 2 ? impares : pares));
  }
  return [...new Set(salen)];
}

const avanzar = (n) => (n < 0 ? `retroceder ${-n}` : `avanzar ${n}`);
const deVerdad = (inicio, cuantos, salto) => {
  const serie = [vuelta(inicio)];
  while (serie.length < cuantos) serie.push(vuelta(serie.at(-1) + salto(serie.length - 1)));
  return serie;
};

// Todas dan una letra de más para poder preguntar por la segunda que sigue.
const REGLAS_LETRAS = {
  1: [
    () => {
      const salto = elegir([-4, -3, -2, 2, 3, 4]);
      return [deVerdad(entero(0, 26), 7, () => salto), `El paso es ${avanzar(salto)}`];
    },
    () => {
      const [a, b] = [entero(3, 6), -entero(1, 2)];
      return [deVerdad(entero(0, 26), 8, (i) => (i % 2 ? b : a)), `Se alternan ${avanzar(a)} y ${avanzar(b)}`];
    },
  ],
  2: [
    () => {
      const [a, b] = elegir([[2, 3], [3, 5], [4, 1], [5, 2], [-3, -4], [-2, -5], [-1, -4]]);
      return [deVerdad(entero(0, 26), 8, (i) => (i % 2 ? b : a)), `Se alternan ${avanzar(a)} y ${avanzar(b)}`];
    },
    () => {
      const sentido = elegir([1, -1]);
      return [
        deVerdad(entero(0, 26), 7, (i) => sentido * (i + 1)),
        `Cada vez se ${sentido > 0 ? 'avanza' : 'retrocede'} una letra más: 1, 2, 3, 4, 5, y así`,
      ];
    },
  ],
  3: [
    () => {
      const sentido = elegir([1, -1]);
      const pasos = elegir([[2, 3, 4], [2, 5, 3], [1, 4, 2], [3, 1, 5], [4, 2, 1]]).map((n) => n * sentido);
      return [deVerdad(entero(0, 26), 10, (i) => pasos[i % 3]), `Se repiten tres pasos: ${pasos.map(avanzar).join(', ')}`];
    },
    () => {
      const [a, b] = [entero(1, 4), -entero(1, 4)];
      const serie = intercalar(
        deVerdad(entero(0, 26), 5, () => a),
        deVerdad(entero(0, 26), 5, () => b),
        10,
      );
      return [serie, `Son dos series intercaladas. En una el paso es ${avanzar(a)} y en la otra, ${avanzar(b)}`];
    },
  ],
};

export function serieDeLetras(nivel) {
  return insistir(() => {
    const [completa, regla] = elegir(REGLAS_LETRAS[nivel])();
    const visible = completa.slice(0, -2);
    const [primera, segunda] = completa.slice(-2);
    const unica = (serie, esperada) => {
      const posibles = continuacionesDeLetras(serie);
      return posibles.length === 1 && posibles[0] === esperada;
    };
    if (!unica(visible, primera) || !unica([...visible, primera], segunda)) return null;
    const pideSegunda = nivel > 1 && Math.random() < 0.4;
    const respuesta = pideSegunda ? segunda : primera;
    const falsas = [pideSegunda ? primera : segunda, respuesta + 1, respuesta - 1, respuesta + 2, respuesta - 2];
    return conOpciones(
      {
        tipo: 'letras',
        enunciado: pideSegunda ? '¿Cuál sería la segunda letra que continúa la serie?' : '¿Qué letra continuaría la serie?',
        cuerpo: `${visible.map((n) => ABECEDARIO[n]).join('   ')}   …${pideSegunda ? '   ?' : ''}`,
        explicacion: `${regla}. Las dos letras siguientes son ${ABECEDARIO[primera]}, ${ABECEDARIO[segunda]}. Se cuentan 27 letras, con la Ñ, y después de la Z se vuelve a la A.`,
      },
      ABECEDARIO[respuesta],
      falsas.map((n) => ABECEDARIO[vuelta(n)]),
    );
  });
}
