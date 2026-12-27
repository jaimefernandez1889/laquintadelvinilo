// Lo que recuerda este navegador: la prueba en marcha, las notas y el código personal.
// Solo salen de aquí las notas, y solo si se usa el código (ver sincronizar.js).

const CLAVE_PRUEBA = 'psicotecnicos.prueba';
const CLAVE_NOTAS = 'psicotecnicos.notas';
const CLAVE_CODIGO = 'psicotecnicos.codigo';
export const MAXIMO_DE_NOTAS = 500;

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
  // Filtro del historial mientras se está viendo; null si no.
  historial: null,
  // { nombre, numero, clave } si las notas se comparten entre dispositivos.
  codigo: leer(CLAVE_CODIGO, null),
  sincro: { fase: 'reposo' },
  // Lo escrito en la pantalla del código y lo que ha pasado con él.
  formulario: { nombre: '', numero: '', aviso: null },
};

estado.notas = Array.isArray(estado.notas) ? estado.notas.filter((n) => Number.isFinite(n?.nota) && Number.isFinite(n.fecha)) : [];

// Una prueba a medias de cuando había exámenes de Policía Nacional ya no se puede seguir.
if (!estado.prueba?.partes?.every((parte) => parte.preguntas)) estado.prueba = null;

export const guardarPrueba = () => escribir(CLAVE_PRUEBA, estado.prueba);

export function guardarNotas(notas) {
  estado.notas = notas;
  escribir(CLAVE_NOTAS, notas);
}

export function guardarCodigo(codigo) {
  estado.codigo = codigo;
  escribir(CLAVE_CODIGO, codigo);
}

// Empieza por la fecha para poder ordenar, y acaba en azar para no repetirse.
const crearId = (fecha) => `${String(Math.trunc(fecha)).padStart(13, '0')}-${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}`;

export const apuntarNota = (nota) => guardarNotas([{ id: crearId(nota.fecha), ...nota }, ...estado.notas].slice(0, MAXIMO_DE_NOTAS));

// Las primeras notas se guardaron sin id.
if (estado.notas.some((nota) => !nota.id)) guardarNotas(estado.notas.map((nota) => ({ id: crearId(nota.fecha), ...nota })));
