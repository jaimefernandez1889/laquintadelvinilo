// La nota, con la fórmula de las bases de la oposición (BOE-A-2026-15055, base 6.1.3.c):
// [A − E/(n − 1)] × 10/P. Lo que se deja en blanco no resta.

export function calcularNota({ aciertos, errores, preguntas, alternativas }) {
  if (!preguntas) return 0;
  const nota = ((aciertos - errores / (alternativas - 1)) * 10) / preguntas;
  return Math.max(0, nota);
}

// `claves` son los índices correctos; null marca una pregunta que no puntúa.
export function corregir(respuestas, claves, alternativas) {
  const cuenta = { aciertos: 0, errores: 0, blancos: 0, preguntas: 0 };
  claves.forEach((clave, i) => {
    if (clave === null) return;
    cuenta.preguntas++;
    const respuesta = respuestas[i] ?? null;
    if (respuesta === null) cuenta.blancos++;
    else if (respuesta === clave) cuenta.aciertos++;
    else cuenta.errores++;
  });
  return { ...cuenta, nota: calcularNota({ ...cuenta, alternativas }) };
}

export const escribirNota = (nota) => nota.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
