// Evalúa reglas-firebase.json con una copia sencilla de cómo lo hace Firebase:
// el permiso de escribir se hereda hacia abajo y todas las validaciones se cumplen.

import { readFileSync } from 'node:fs';

const { rules } = JSON.parse(readFileSync(new URL('../../reglas-firebase.json', import.meta.url)));
export const AHORA = 1800000000000;
const JUGADOR = { uid: 'yo' };

const cruda = (valor) => (valor && typeof valor === 'object' ? new Map(Object.entries(valor)) : valor);
function foto(raiz, ruta) {
  const valor = ruta.reduce((v, paso) => (v && typeof v === 'object' ? v[paso] : undefined), raiz) ?? null;
  return {
    val: () => valor,
    exists: () => valor !== null,
    child: (mas) => foto(raiz, [...ruta, ...String(mas).split('/')]),
    parent: () => foto(raiz, ruta.slice(0, -1)),
    isString: () => typeof valor === 'string',
    isNumber: () => typeof valor === 'number',
    hasChildren: (hijos) => hijos.every((h) => cruda(valor)?.has?.(h)),
  };
}

function evaluar(regla, { antes, despues, ruta, variables, auth }) {
  if (typeof regla === 'boolean') return regla;
  const texto = regla.replace(/(\$\w+)\.matches\((\/.*?\/)\)/g, '$2.test($1)');
  const nombres = { root: foto(antes, []), data: foto(antes, ruta), newData: foto(despues, ruta), auth, now: AHORA, ...variables };
  return Boolean(new Function(...Object.keys(nombres), `return ${texto}`)(...Object.values(nombres)));
}

const bajar = (nodo, paso, variables) => {
  if (!nodo) return undefined;
  if (paso in nodo) return nodo[paso];
  const comodin = Object.keys(nodo).find((k) => k.startsWith('$'));
  if (comodin) variables[comodin] = paso;
  return nodo[comodin];
};

function permite(tipo, ruta, contexto) {
  const variables = {};
  let nodo = rules;
  for (let i = 0; i <= ruta.length; i++) {
    if (nodo?.[tipo] !== undefined && evaluar(nodo[tipo], { ...contexto, ruta: ruta.slice(0, i), variables })) return true;
    nodo = bajar(nodo, ruta[i], variables);
  }
  return false;
}

function valida(ruta, contexto) {
  const variables = {};
  let nodo = rules;
  const revisar = (n, r, vars) => {
    const valor = foto(contexto.despues, r).val();
    if (valor === null) return true;
    if (n?.['.validate'] !== undefined && !evaluar(n['.validate'], { ...contexto, ruta: r, variables: vars })) return false;
    if (typeof valor !== 'object') return true;
    return Object.keys(valor).every((k) => {
      const suyas = { ...vars };
      return revisar(bajar(n, k, suyas), [...r, k], suyas);
    });
  };
  for (let i = 0; i < ruta.length; i++) {
    const n = nodo;
    if (n?.['.validate'] !== undefined && !evaluar(n['.validate'], { ...contexto, ruta: ruta.slice(0, i), variables })) return false;
    nodo = bajar(nodo, ruta[i], variables);
  }
  return revisar(nodo, ruta, variables);
}

export const leer = (ruta, antes = {}, auth = JUGADOR) => permite('.read', ruta.split('/'), { antes, despues: antes, auth });
export function escribir(cambios, antes = {}, auth = JUGADOR) {
  const despues = structuredClone(antes);
  for (const [ruta, valor] of Object.entries(cambios)) {
    const pasos = ruta.split('/');
    const ultimo = pasos.pop();
    const sitio = pasos.reduce((nodo, paso) => (nodo[paso] ??= {}), despues);
    if (valor === null) delete sitio[ultimo];
    else sitio[ultimo] = valor;
  }
  return Object.keys(cambios).every((ruta) => permite('.write', ruta.split('/'), { antes, despues, auth }) && valida(ruta.split('/'), { antes, despues, auth }));
}
