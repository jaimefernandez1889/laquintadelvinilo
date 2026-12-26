// El código personal: nombre, apellido y cuatro cifras. Puede venir en la dirección,
// detrás de «#» (…/psicotecnicos/#lucia-perez-4827), que es la parte que el
// navegador no envía a ningún servidor.

const sinAdornos = (texto) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Igual para «Lucía  Pérez» que para «lucia perez». */
export const normalizar = ({ nombre, numero }) => `${sinAdornos(nombre)} ${numero}`;

export const direccionDe = (codigo) => `#${normalizar(codigo).replaceAll(' ', '-')}`;

/** El código que lleva la dirección, o null si no lleva ninguno. */
export function leerDireccion(hash) {
  let texto;
  try {
    texto = decodeURIComponent(hash.slice(1));
  } catch {
    return null;
  }
  const [, nombre, numero] = texto.match(/^(.*\S)[-\s+]+(\d{4})$/) ?? [];
  if (!nombre || !sinAdornos(nombre).includes(' ')) return null;
  const palabras = nombre.split(/[-\s+]+/).filter(Boolean);
  return { nombre: palabras.map((p) => p[0].toUpperCase() + p.slice(1)).join(' '), numero };
}
