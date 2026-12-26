// Lo que recuerda este navegador: la prueba en marcha y las notas anteriores.
// No se envía a ningún sitio.

const CLAVE_PRUEBA = 'psicotecnicos.prueba';
const CLAVE_NOTAS = 'psicotecnicos.notas';
const MAXIMO_DE_NOTAS = 100;

function leer(clave, porDefecto) {
  try {
    return JSON.parse(localStorage.getItem(clave)) ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribir(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // Sin espacio o en navegación privada: se puede seguir, pero no se guarda.
  }
}

export const estado = {
  // null en la portada. Si no: { clase, titulo, fase, partes, parte, actual... }
  prueba: leer(CLAVE_PRUEBA, null),
  notas: leer(CLAVE_NOTAS, []),
};
if (!Array.isArray(estado.notas)) estado.notas = [];

export const guardarPrueba = () => escribir(CLAVE_PRUEBA, estado.prueba);

export function apuntarNota(nota) {
  estado.notas = [nota, ...estado.notas].slice(0, MAXIMO_DE_NOTAS);
  escribir(CLAVE_NOTAS, estado.notas);
}
