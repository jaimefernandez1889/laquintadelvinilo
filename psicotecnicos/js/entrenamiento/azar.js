// Azar y opciones de respuesta, compartidos por todos los generadores.

export const entero = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
export const elegir = (lista) => lista[entero(0, lista.length - 1)];

export function barajar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = entero(0, i);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export const muestra = (lista, cuantos) => barajar(lista).slice(0, cuantos);

// Repite un generador hasta que da una pregunta válida (los generadores
// devuelven null cuando el ejercicio sale ambiguo o poco claro).
export function insistir(generar) {
  for (let intento = 0; intento < 5000; intento++) {
    const pregunta = generar();
    if (pregunta) return pregunta;
  }
  throw new Error('El generador no encuentra ninguna pregunta válida');
}

// Junta la respuesta con opciones falsas distintas y las baraja. Son cuatro en total si no se dice otra cosa.
export function conOpciones(datos, respuesta, falsas, cuantas = 4) {
  const buena = String(respuesta);
  const distintas = [...new Set(falsas.map(String))].filter((opcion) => opcion !== buena);
  if (distintas.length < cuantas - 1) return null;
  const opciones = barajar([buena, ...distintas.slice(0, cuantas - 1)]);
  return { ...datos, opciones, correcta: opciones.indexOf(buena) };
}

// Números falsos creíbles: primero los errores típicos y luego cercanos.
export function numerosFalsos(respuesta, tipicos = [], paso = 1) {
  const cercanos = barajar([1, -1, 2, -2, 3, -3, 4, 5]).map((k) => respuesta + k * paso);
  return [...barajar(tipicos), ...cercanos].filter((n) => Number.isInteger(n) && n > 0 && n !== respuesta);
}
