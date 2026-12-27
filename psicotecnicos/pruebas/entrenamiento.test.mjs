// Se ejecuta con: node --test 'psicotecnicos/pruebas/*.test.mjs'
//
// Vuelve a resolver cada ejercicio por otro camino, leyendo solo lo que ve el
// alumno, y comprueba que sale la misma respuesta.

import assert from 'node:assert/strict';
import test from 'node:test';
import { dibujar } from '../js/dibujos.js';
import { problemaDeCalculo, TODOS_LOS_PROBLEMAS } from '../js/entrenamiento/calculo.js';
import { codigo } from '../js/entrenamiento/codigos.js';
import { clave, ENTRENAMIENTOS, prepararPreguntas } from '../js/entrenamiento/indice.js';
import { ordenAlfabetico } from '../js/entrenamiento/orden.js';
import { ABECEDARIO, continuaciones, continuacionesDeLetras } from '../js/entrenamiento/series.js';

// Para una prueba más larga: VECES=8000 node --test ...
const VECES = Number(process.env.VECES) || 1500;
const numeros = (texto) => (texto.replace(/(\d)\.(?=\d{3})/g, '$1').match(/\d+/g) || []).map(Number);
const respuesta = (p) => p.opciones[p.correcta];
const valor = (p) => numeros(respuesta(p))[0];
const repetir = (hacer) => {
  for (const nivel of [1, 2, 3]) for (let i = 0; i < VECES; i++) hacer(nivel);
};

test('las reglas de series resuelven series reales de examen', () => {
  const reales = [
    ['4 5 8 17 44', 125], ['16 39 85 177 361', 729], ['56 67 80 88 104', 109], ['23 33 39 48 55 63', 71],
    ['13 8 17 10 16 11 20 13', 19], ['14 16 28 32 42 48 56 64', 70], ['5 8 13 20 29 40', 53],
    ['70 71 73 74 76 77', 79], ['28 15 32 19 36 23', 40], ['52 53 55 58 62 67', 73],
  ];
  for (const [serie, sigue] of reales) assert.ok(continuaciones(numeros(serie)).includes(sigue), serie);
  const letras = [['X V S O N K G E B', 'X'], ['S U Z C E J', 'M'], ['E A X T Q', 'N'], ['B F D H F J H L', 'J']];
  for (const [serie, sigue] of letras) {
    const posiciones = serie.split(' ').map((l) => ABECEDARIO.indexOf(l));
    assert.ok(continuacionesDeLetras(posiciones).map((n) => ABECEDARIO[n]).includes(sigue), serie);
  }
});

test('una serie ambigua se detecta', () => {
  // Puede ser el doble (32) o sumar las cifras de cada número (16 + 7 = 23).
  assert.deepEqual(continuaciones([1, 2, 4, 8, 16]).sort(), [23, 32]);
});

for (const [tipo, { generar }] of Object.entries(ENTRENAMIENTOS)) {
  test(`${tipo}: cuatro opciones distintas y textos completos`, () => {
    repetir((nivel) => {
      const p = generar(nivel);
      assert.equal(p.opciones.length, 4);
      assert.equal(new Set(p.opciones.map((o) => JSON.stringify(o))).size, 4);
      assert.ok(p.correcta >= 0 && p.correcta < 4);
      const todo = [p.enunciado, p.cuerpo ?? '', p.explicacion, ...p.opciones.map((o) => (typeof o === 'string' ? o : dibujar(o)))].join(' ');
      assert.doesNotMatch(todo, /undefined|NaN|null|Infinity|\d\.\d{4}/, todo);
    });
  });
}

test('series: solo una opción continúa la serie', () => {
  repetir((nivel) => {
    const p = ENTRENAMIENTOS.numeros.generar(nivel);
    assert.deepEqual(continuaciones(numeros(p.cuerpo)), [Number(respuesta(p))], p.cuerpo);
  });
});

test('letras: la respuesta sale contando en el abecedario', () => {
  repetir((nivel) => {
    const p = ENTRENAMIENTOS.letras.generar(nivel);
    const serie = p.cuerpo.match(/[A-ZÑ]/g).map((l) => ABECEDARIO.indexOf(l));
    const primera = continuacionesDeLetras(serie);
    const segunda = continuacionesDeLetras([...serie, primera[0]]);
    assert.equal(primera.length, 1);
    const pide = p.enunciado.includes('segunda') ? segunda : primera;
    assert.deepEqual(pide.map((n) => ABECEDARIO[n]), [respuesta(p)]);
  });
});

// Cada problema, resuelto a base de probar o de simular.
const probar = (hasta, cumple) => {
  const valen = [];
  for (let x = 1; x <= hasta; x++) if (cumple(x)) valen.push(x);
  assert.equal(valen.length, 1, `soluciones: ${valen}`);
  return valen[0];
};
const cerca = (a, b) => Math.abs(a - b) < 1e-9;
const RESOLVER = {
  minutos: ([s, d]) => { let m = 0; for (let i = 0; i < s * 7 + d; i++) m += 1440; return m; },
  reparteEdades: ([total, a, b, c, cual]) => (total / (a + b + c)) * cual,
  cajas: ([total], texto) => {
    const veces = { doble: 2, triple: 3, cuatro: 4, cinco: 5 }[texto.match(/doble|triple|cuatro|cinco/)[0]];
    return probar(total, (x) => x * veces === (total - x) * veces ** 2);
  },
  descuento: ([precio, rebaja]) => precio * (1 - rebaja / 100),
  cuentaNumeros: ([desde, hasta, ...cifras]) => {
    let n = 0;
    for (let i = desde; i <= hasta; i++) if (!cifras.includes(Number(String(i).at(-1)))) n++;
    return n;
  },
  alcance: ([salida, , v1, ventaja, v2]) => probar(30, (h) => h > salida + ventaja && v1 * (h - salida) === v2 * (h - salida - ventaja)),
  encuentro: ([km, a, b]) => probar(50, (h) => a * h + b * h === km),
  sueldo: ([mes, diario, sabado]) => (mes / (4 * (diario * 5 + sabado))) * diario * 5,
  edades: ([joven, mayor]) => probar(200, (x) => mayor + x === 2 * (joven + x)),
  camarotes: ([total, camas]) => probar(total, (d) => d * 2 + (total - d) === camas),
  invitados: ([precio, gratis, pone]) => probar(500, (x) => (x - gratis) * pone === x * precio),
  dosRebajas: ([precio, a, b]) => precio * (1 - a / 100) * (1 - b / 100),
  restoYCuadrado: ([dividendo, divisor, base], texto) => {
    const veces = { triple: 3, cuádruple: 4, quíntuple: 5, séxtuple: 6, séptuple: 7 }[texto.match(/\S+uple|triple/)[0]];
    return veces * (dividendo % divisor) + base * base;
  },
  quienesPagan: ([amigos, total, extra]) => probar(amigos - 1, (x) => cerca(total / (amigos - x), total / amigos + extra)),
  obreros: ([a, dias, b]) => probar(1000, (d) => d * b === a * dias),
  cadena: ([a, moto, b, sube]) => moto * a * b * (1 + sube / 100),
};

test('cálculo: cada problema da lo mismo resuelto de otra forma', () => {
  assert.deepEqual(TODOS_LOS_PROBLEMAS.map((p) => p.name).sort(), Object.keys(RESOLVER).sort());
  for (const problema of TODOS_LOS_PROBLEMAS) {
    for (let i = 0; i < VECES; i++) {
      const p = problemaDeCalculo(1, problema);
      const sale = RESOLVER[problema.name](numeros(p.enunciado), p.enunciado);
      assert.ok(cerca(sale, valor(p)), `${problema.name}: ${sale} ≠ ${respuesta(p)}\n${p.enunciado}`);
    }
  }
});

test('códigos: descifrar da la palabra o el valor pedido', () => {
  repetir((nivel) => {
    const p = codigo(nivel);
    if (p.enunciado.startsWith('Si A =')) {
      const inicio = numeros(p.enunciado)[0];
      const [, x, y, signo, z] = p.enunciado.match(/\((\S) − (\S)\) ([+×]) (\S)\?/);
      const [a, b, c] = [x, y, z].map((l) => 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.indexOf(l) + inicio);
      assert.equal(signo === '+' ? a - b + c : (a - b) * c, valor(p));
    } else if (p.enunciado.startsWith('Si ')) {
      const [clave, palabra] = p.enunciado.match(/[A-ZÑ]{4,}/g);
      const letras = Object.fromEntries(p.cuerpo.split(' ').map((s, i) => [s, clave[i]]));
      const leidas = p.opciones.map((o) => o.split(' ').map((s) => letras[s]).join(''));
      assert.deepEqual(leidas.map((l) => l === palabra), leidas.map((_, i) => i === p.correcta));
    } else if (p.enunciado.startsWith('Con')) {
      const vale = {};
      const calcular = (texto) => {
        const cuenta = [...texto].map((s) => (/[^\d\s()+×−]/.test(s) ? `(${vale[s]})` : s)).join('');
        return cuenta.includes('undefined') ? undefined : eval(cuenta.replaceAll('×', '*').replaceAll('−', '-'));
      };
      for (let vuelta = 0; vuelta < 4; vuelta++) {
        for (const linea of p.cuerpo.split('\n')) vale[linea.split(' = ')[0]] = calcular(linea.split(' = ')[1]);
      }
      assert.equal(calcular(p.enunciado.match(/vale (.*)\?/)[1]), valor(p));
    } else {
      // Pares «3-2»: lo que dice la explicación tiene que cumplirse en todos los ejemplos.
      const [, uno, otro] = p.explicacion.match(/cuenta (.*?) y el segundo, (.*?)\. En/);
      const cuenta = (regla, palabra) => {
        const letras = [...palabra].filter((l) => (regla.includes('vocales') ? /[AEIOU]/.test(l) : regla.includes('consonantes') ? !/[AEIOU]/.test(l) : true));
        return regla.includes('distintas') ? new Set(letras).size : letras.length;
      };
      const par = (palabra) => `${cuenta(uno, palabra)}-${cuenta(otro, palabra)}`;
      for (const linea of p.cuerpo.split('\n')) assert.equal(par(linea.split(/ +/)[0]), linea.split(/ +/)[1]);
      assert.equal(par(p.enunciado.match(/a ([A-ZÑ]+)\?/)[1]), respuesta(p));
    }
  });
});

test('orden: coincide con el orden alfabético del sistema', () => {
  const { compare } = new Intl.Collator('es', { sensitivity: 'base' });
  repetir((nivel) => {
    const p = ordenAlfabetico(nivel);
    if (!p.cuerpo) {
      const bien = p.opciones.map((o) => o.split(', ')).map((l) => l.every((w, i) => !i || compare(l[i - 1], w) < 0));
      assert.deepEqual(bien, p.opciones.map((_, i) => i === p.correcta));
      return;
    }
    const lugares = { segundo: 2, tercer: 3, cuarto: 4, quinto: 5, sexto: 6, séptimo: 7 };
    const pedidos = p.enunciado.match(/segundo|tercer|cuarto|quinto|sexto|séptimo/g).map((o) => lugares[o]);
    const palabra = p.cuerpo.split(', ').sort(compare)[pedidos.at(-1) - 1];
    const sale = pedidos.length === 1 ? palabra : palabra.toUpperCase()[pedidos[0] - 1].normalize('NFD')[0];
    assert.equal(sale === 'N' && palabra[pedidos[0] - 1] === 'ñ' ? 'Ñ' : sale, respuesta(p));
  });
});

test('un entrenamiento no repite preguntas', () => {
  for (const tipo of ['mezcla', ...Object.keys(ENTRENAMIENTOS)]) {
    for (const nivel of [1, 2, 3]) {
      const preguntas = prepararPreguntas(tipo, nivel, 40);
      assert.equal(new Set(preguntas.map(clave)).size, 40, `${tipo} ${nivel}`);
    }
  }
});
