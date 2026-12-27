// Junta las notas de este dispositivo con las de la nube. Las notas nunca cambian,
// así que basta con reunir las de los dos lados y quedarse con las más recientes.

import { estado, guardarCodigo, guardarNotas, MAXIMO_DE_NOTAS } from './estado.js';
import { TIPOS_DE_PRUEBA } from './historial.js';
import { calcularClave, escribirNube, leerNube } from './nube.js';

const ID_VALIDO = /^\d{13}-[a-z0-9]{4}$/;

// Lo que llega de fuera se copia campo a campo, comprobando de qué tipo es.
export function limpiarNota(id, texto) {
  try {
    const { clase, titulo, ajustes, ...nota } = JSON.parse(texto);
    const numeros = ['fecha', 'nota', 'aciertos', 'preguntas'];
    if (!ID_VALIDO.test(id) || !numeros.every((campo) => Number.isFinite(nota[campo]))) return null;
    const limpia = { id, titulo: String(titulo) };
    for (const campo of numeros) limpia[campo] = nota[campo];
    if (Number.isFinite(nota.errores)) limpia.errores = nota.errores;
    if (clase in TIPOS_DE_PRUEBA) limpia.clase = clase;
    if (ajustes) limpia.ajustes = Object.fromEntries(['tipo', 'nivel', 'cuantas', 'modo'].map((campo) => [campo, String(ajustes[campo])]));
    return limpia;
  } catch {
    return null;
  }
}

export function unir(locales, deLaNube, maximo = MAXIMO_DE_NOTAS) {
  const todas = new Map(locales.map((nota) => [nota.id, nota]));
  for (const [id, texto] of Object.entries(deLaNube)) {
    const nota = todas.has(id) ? null : limpiarNota(id, texto);
    if (nota) todas.set(id, nota);
  }
  const notas = [...todas.values()].sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, maximo);
  const quedan = new Set(notas.map(({ id }) => id));
  return {
    notas,
    subir: notas.filter(({ id }) => !(id in deLaNube)),
    borrar: Object.keys(deLaNube).filter((id) => todas.has(id) && !quedan.has(id)),
  };
}

let alCambiar = () => {};
export const avisarA = (funcion) => (alCambiar = funcion);

async function juntar(clave) {
  const nube = await leerNube(clave);
  // Mientras se esperaba, se ha podido desconectar o cambiar de código.
  if (estado.codigo?.clave !== clave) return;
  const { notas, subir, borrar } = unir(estado.notas, nube ?? {});
  guardarNotas(notas);
  if (!nube || subir.length || borrar.length) await escribirNube(clave, { crear: !nube, subir, borrar });
}

let enMarcha = null;
let hayQueRepetir = false;

/** Se puede llamar cuando sea: si ya hay una en marcha, repite al acabar. */
export function sincronizar() {
  if (!estado.codigo) return Promise.resolve();
  if (enMarcha) {
    hayQueRepetir = true;
    return enMarcha;
  }
  estado.sincro = { fase: 'trabajando' };
  alCambiar();
  enMarcha = juntar(estado.codigo.clave)
    .then(() => (estado.sincro = { fase: 'hecho', hora: Date.now() }))
    .catch((error) => {
      console.warn('No se ha podido sincronizar:', error);
      estado.sincro = { fase: 'fallo' };
    })
    .then(() => {
      enMarcha = null;
      alCambiar();
      if (!hayQueRepetir) return undefined;
      hayQueRepetir = false;
      return sincronizar();
    });
  return enMarcha;
}

/**
 * Entra con un código. Devuelve false si no existe y no se ha pedido crearlo.
 * Las notas hechas sin código se añaden a su historial; las de otro código, no.
 */
export async function conectar({ nombre, numero }, { crear = false } = {}) {
  const clave = await calcularClave({ nombre, numero });
  if (!crear && !(await leerNube(clave))) return false;
  if (estado.codigo && estado.codigo.clave !== clave) await soltar();
  guardarCodigo({ nombre, numero, clave });
  await sincronizar();
  return true;
}

/** Deja el código actual. Antes comprueba que sus notas están a salvo en la nube. */
export async function soltar() {
  await sincronizar();
  if (estado.sincro.fase !== 'hecho') throw new Error('Hay notas sin sincronizar');
  guardarCodigo(null);
  guardarNotas([]);
  estado.sincro = { fase: 'reposo' };
}
