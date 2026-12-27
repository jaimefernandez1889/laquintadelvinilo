// Cuentas del historial: de qué tipo es cada nota, si llega al corte y los resúmenes.

// El mínimo real lo decide el tribunal en cada convocatoria. Este es orientativo.
export const CORTE = 5;

export const TIPOS_DE_PRUEBA = {
  entrenamiento: { uno: 'Entrenamiento', varios: 'Entrenamientos' },
  simulacro: { uno: 'Simulacro', varios: 'Simulacros' },
  examen: { uno: 'Examen', varios: 'Exámenes' },
};

// Las primeras notas se guardaron sin `clase`: se deduce de lo demás.
export function claseDe({ clase, ajustes, titulo }) {
  if (clase in TIPOS_DE_PRUEBA) return clase;
  if (ajustes) return 'entrenamiento';
  return String(titulo).startsWith('Simulacro') ? 'simulacro' : 'examen';
}

// Se compara la nota tal como se ve, con dos decimales.
export const aprobada = ({ nota }) => Math.round(nota * 100) / 100 >= CORTE;

export const filtrarNotas = (notas, clase) => (clase in TIPOS_DE_PRUEBA ? notas.filter((n) => claseDe(n) === clase) : notas);

export function resumir(notas) {
  const aprobados = notas.filter(aprobada).length;
  return {
    total: notas.length,
    aprobados,
    suspensos: notas.length - aprobados,
    media: notas.length ? notas.reduce((suma, { nota }) => suma + nota, 0) / notas.length : 0,
    mejor: Math.max(0, ...notas.map(({ nota }) => nota)),
  };
}
