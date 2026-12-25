const CARACOL = `<svg viewBox="0 0 160 130" role="img" aria-label="Caracol con un vinilo por concha"><ellipse cx="80" cy="121" rx="72" ry="6" fill="#18323f" opacity=".2"/><path d="M8 118Q30 98 70 100Q108 104 112 70Q114 48 130 48Q149 50 147 72Q146 118 104 119Z" fill="#ff8f6b"/><path d="M8 118Q60 110 104 113Q136 110 147 76Q146 118 104 119Z" fill="#d3263f" opacity=".45"/><path d="M127 50L120 24M139 51L146 26" stroke="#ff8f6b" stroke-width="6" stroke-linecap="round"/><circle cx="120" cy="22" r="8" fill="#fff"/><circle cx="146" cy="24" r="8" fill="#fff"/><circle cx="122" cy="23" r="3.5" fill="#18323f"/><circle cx="148" cy="25" r="3.5" fill="#18323f"/><path d="M126 77Q134 85 141 75" fill="none" stroke="#18323f" stroke-width="3" stroke-linecap="round"/><circle cx="62" cy="62" r="49" fill="#18323f"/><g fill="none" stroke="#4d7180" stroke-width="1.5"><circle cx="62" cy="62" r="42"/><circle cx="62" cy="62" r="35"/><circle cx="62" cy="62" r="28"/></g><path d="M62 62L29 29A47 47 0 0 1 50 17Z" fill="#fff" opacity=".18"/><circle cx="62" cy="62" r="19" fill="#08707c"/><circle cx="62" cy="62" r="4" fill="#ffc83a"/></svg>`;

const COLORES_BANDERIN = ['#d3263f', '#08707c', '#fff'];
const ALTURAS_CUERDA = [8, 12, 15, 17, 17, 16, 13, 11, 9, 8, 8, 9, 9, 8];

/** Caracol con un vinilo por concha. Sin ancho, ocupa todo el hueco disponible. */
export function dibujarCaracol(ancho) {
  return ancho ? CARACOL.replace('<svg', `<svg width="${ancho}"`) : CARACOL;
}

export function dibujarFarolillo(encendido) {
  const relleno = encendido ? '#d3263f' : 'none';
  const brillo = encendido ? '<ellipse cx="10" cy="14" rx="3.5" ry="9" fill="#ff8f6b"/>' : '';
  return `
    <svg viewBox="0 0 20 28" aria-hidden="true">
      <path d="M10 0v5" stroke="var(--tinta)" stroke-width="2"/>
      <ellipse cx="10" cy="14" rx="8.5" ry="9" fill="${relleno}" stroke="var(--tinta)" stroke-width="1.5"/>
      ${brillo}
      <path d="M7 24h6" stroke="var(--tinta)" stroke-width="2.5"/>
    </svg>`;
}

/** Banderines que cuelgan de la cuerda de la cabecera. */
export function dibujarBanderines() {
  return ALTURAS_CUERDA.map((altura, indice) => {
    const izquierda = indice * 29 + 4;
    const largo = indice % 2 ? 26 : 30;
    const color = COLORES_BANDERIN[indice % COLORES_BANDERIN.length];
    return `<path d="M${izquierda} ${altura}h23l-11.5 ${largo}z" fill="${color}"/>`;
  }).join('');
}
