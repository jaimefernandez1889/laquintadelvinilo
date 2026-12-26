// El HTML de cada pantalla.

import { dibujar } from './dibujos.js';
import { ENTRENAMIENTOS, NIVELES } from './entrenamiento/indice.js';
import { estado } from './estado.js';
import { EXAMENES } from './examenes.js';
import { escribirNota } from './nota.js';
import { corregirPrueba, letra, SIMULACRO, verPregunta } from './pruebas.js';

const esc = (texto) =>
  String(texto).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const boton = (accion, texto, { valor = '', clase = '', extra = '' } = {}) =>
  `<button type="button" data-accion="${accion}" data-valor="${esc(valor)}" class="${clase}" ${extra}>${texto}</button>`;

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export function escribirTiempo(segundos) {
  const s = Math.max(0, Math.ceil(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// --- Portada -------------------------------------------------------------------

const sumar = (lista, contar) => lista.reduce((total, uno) => total + contar(uno), 0);

const tarjetaExamen = (examen) => `
  <details class="caja examen">
    <summary>
      <h3>${examen.titulo}</h3>
      <span class="suave">${examen.detalle}<br>${plural(examen.ejercicios.length, 'ejercicio', 'ejercicios')}, ${sumar(examen.ejercicios, (e) => e.claves.length)} preguntas, ${sumar(examen.ejercicios, (e) => e.minutos)} minutos</span>
    </summary>
    <ul class="lista">
      ${examen.ejercicios
        .map(
          (e) => `<li>
            <span>${e.id}. ${e.titulo}<br><span class="suave dato">${e.claves.length} preguntas, ${e.minutos} minutos</span></span>
            ${examen.ejercicios.length > 1 ? boton('examen', 'Hacer solo este', { valor: `${examen.id}/${e.id}`, clase: 'enlace', extra: `aria-label="Hacer solo el ejercicio ${e.id} de ${examen.id}"` }) : ''}
          </li>`,
        )
        .join('')}
    </ul>
    <div class="fila">${boton('examen', examen.ejercicios.length > 1 ? 'Hacer el examen completo' : 'Hacer el examen', { valor: examen.id, clase: 'principal', extra: `aria-label="Hacer completo el ${examen.titulo.toLowerCase()}"` })}</div>
    <p class="suave">${examen.fuente}</p>
  </details>`;

const tarjetaSimulacro = () => `
  <div class="caja">
    <h3>Simulacro con el formato de 2025</h3>
    <p>${SIMULACRO.preguntas} preguntas en ${SIMULACRO.minutos} minutos. Son preguntas reales de otros años mezcladas, distintas cada vez. No es el examen de 2025, que no se ha publicado.</p>
    <div class="fila">${boton('simulacro', 'Hacer un simulacro', { clase: 'principal' })}</div>
  </div>`;

const eleccion = (nombre, titulo, opciones, elegida) => `
  <fieldset>
    <legend>${titulo}</legend>
    <div class="elecciones">
      ${opciones
        .map(
          ([valor, texto]) =>
            `<label><input type="radio" name="${nombre}" value="${valor}" ${String(valor) === String(elegida) ? 'checked' : ''}><span>${texto}</span></label>`,
        )
        .join('')}
    </div>
  </fieldset>`;

function portada() {
  const ultimo = estado.notas.find((n) => n.ajustes)?.ajustes;
  const ajustes = ultimo || { tipo: 'mezcla', nivel: 1, cuantas: 10, modo: 'calma' };
  return `
    <h1 tabindex="-1">Psicotécnicos de Policía Nacional</h1>
    <p>Ejercicios nuevos para entrenar y exámenes reales de la Escala Básica con su tiempo.</p>

    <section>
      <h2 class="franja">Entrenamiento</h2>
      <form class="caja" id="entrenar">
        <p>Ejercicios creados para practicar los mismos tipos de pregunta. No son oficiales.</p>
        ${eleccion('tipo', 'Qué quieres practicar', [['mezcla', 'Mezcla de todo'], ...Object.entries(ENTRENAMIENTOS).map(([id, e]) => [id, e.nombre])], ajustes.tipo)}
        ${eleccion('nivel', 'Nivel', Object.entries(NIVELES), ajustes.nivel)}
        ${eleccion('cuantas', 'Preguntas', [10, 20, 40].map((n) => [n, n]), ajustes.cuantas)}
        ${eleccion('modo', 'Cómo', [['calma', 'Sin tiempo, corrigiendo cada pregunta'], ['reloj', 'Con tiempo y corrigiendo al final']], ajustes.modo)}
        <div class="fila"><button class="principal">Empezar a entrenar</button></div>
      </form>
    </section>

    <section>
      <h2 class="franja">Exámenes oficiales</h2>
      ${tarjetaSimulacro()}
      ${EXAMENES.map(tarjetaExamen).join('')}
    </section>

    ${
      estado.notas.length
        ? `<section>
            <h2 class="franja">Tus notas</h2>
            <div class="caja"><ul class="lista" style="margin:0">
              ${estado.notas
                .slice(0, 15)
                .map(
                  (n) => `<li><span>${esc(n.titulo)}<br><span class="suave">${new Date(n.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}. ${plural(n.aciertos, 'acierto', 'aciertos')} de ${n.preguntas}</span></span><b class="dato">${escribirNota(n.nota)}</b></li>`,
                )
                .join('')}
            </ul></div>
            <p class="suave">Se guardan solo en este dispositivo.</p>
          </section>`
        : ''
    }`;
}

// --- Antes de cada ejercicio -----------------------------------------------------

function instrucciones(prueba) {
  const parte = prueba.partes[prueba.parte];
  const resta = ['', '', 'un acierto', 'medio acierto', 'un tercio de acierto'][parte.alternativas];
  const tiempo = parte.segundos ? `${escribirTiempo(parte.segundos)} minutos` : 'Sin límite de tiempo';
  const imagen = prueba.examen
    ? `<div class="lienzo"><img class="recorte" alt="Instrucciones originales del ejercicio" src="examenes/${prueba.examen}/i${parte.ejercicio}.png"></div>`
    : '';
  return `
    <h1 tabindex="-1">${esc(parte.titulo)}</h1>
    <p>${prueba.partes.length > 1 ? `Parte ${prueba.parte + 1} de ${prueba.partes.length}. ` : ''}${plural(parte.respuestas.length, 'pregunta', 'preguntas')}. ${tiempo}.</p>
    <div class="caja">
      ${imagen}
      <p>Cada error resta ${resta}. Dejar una pregunta en blanco no resta.</p>
      ${parte.segundos ? '<p>El tiempo no se para aunque cierres la página. Al agotarse, el ejercicio se entrega solo.</p>' : ''}
      ${prueba.clase === 'simulacro' ? '<p>Cada pregunta conserva en la imagen el número que tenía en su examen.</p>' : ''}
      ${prueba.clase !== 'entrenamiento' ? '<p class="girar">En el móvil se lee mejor girándolo en horizontal. También puedes tocar «Ampliar».</p>' : ''}
      ${prueba.parte < prueba.partes.length - 1 ? '<p>Cuando entregues este ejercicio no podrás volver a él.</p>' : ''}
    </div>
    <div class="fila">${boton('comenzar', 'Comenzar', { clase: 'principal' })}${boton('salir', 'Volver al inicio')}</div>`;
}

// --- Una pregunta ------------------------------------------------------------------

// 1.9x hace que el texto del cuadernillo se vea a un tamaño parecido al de la web.
const recorte = (src, alt) => `<div class="lienzo ${estado.prueba.grande ? 'grande' : ''}"><img class="recorte" src="${src}" srcset="${src} 1.9x" alt="${esc(alt)}"></div>`;

function contenido(pregunta) {
  if (pregunta.imagen) {
    return `${pregunta.contexto ? recorte(pregunta.contexto, 'Tabla que acompaña a la pregunta') : ''}
      ${recorte(pregunta.imagen, `Pregunta ${pregunta.numero} del cuadernillo original`)}
      ${pregunta.procedencia ? `<p class="suave">${pregunta.procedencia}</p>` : ''}`;
  }
  return `<p class="enunciado">${esc(pregunta.enunciado)}</p>
    ${pregunta.cuerpo ? `<p class="cuerpo">${esc(pregunta.cuerpo)}</p>` : ''}
    ${pregunta.dibujo ? `<div class="modelo">${dibujar(pregunta.dibujo)}</div>` : ''}`;
}

function opciones(pregunta, parte, marcada, corregida) {
  if (pregunta.imagen) {
    return `<div class="casillas" role="group" aria-label="Respuesta">
      ${Array.from({ length: parte.alternativas }, (_, i) =>
        boton('marcar', letra(i), { valor: i, extra: `aria-pressed="${marcada === i}"` }),
      ).join('')}
    </div>`;
  }
  return `<div role="group" aria-label="Respuesta" class="${pregunta.dibujo ? 'dibujadas' : ''}">${pregunta.opciones
    .map((texto, i) => {
      const clase = corregida ? (i === pregunta.correcta ? 'buena' : i === marcada ? 'mala' : '') : '';
      return boton('marcar', `<span class="letra">${letra(i)}</span>${typeof texto === 'string' ? `<span>${esc(texto)}</span>` : dibujar(texto)}`, {
        valor: i,
        clase: `opcion ${clase}`,
        extra: `aria-pressed="${marcada === i}" ${corregida ? 'disabled' : ''}`,
      });
    })
    .join('')}</div>`;
}

function solucion(pregunta, marcada) {
  if (pregunta.noPuntua) return `<p class="veredicto aviso">Esta pregunta no puntúa.</p><p>${esc(pregunta.noPuntua)}</p>`;
  const acierto = marcada === pregunta.correcta;
  const veredicto =
    marcada === null
      ? `<p class="veredicto aviso">En blanco. La correcta es la ${letra(pregunta.correcta)}.</p>`
      : acierto
        ? `<p class="veredicto bien">Correcta: ${letra(marcada)}.</p>`
        : `<p class="veredicto mal">Has marcado ${letra(marcada)}. La correcta es la ${letra(pregunta.correcta)}.</p>`;
  return `${veredicto}<p>${esc(pregunta.explicacion || 'Es la solución publicada. No hay una explicación verificada.')}</p>`;
}

function haciendo(prueba) {
  const parte = prueba.partes[prueba.parte];
  const total = parte.respuestas.length;
  const indice = prueba.actual;
  const pregunta = verPregunta(prueba, parte, indice);
  const marcada = parte.respuestas[indice];
  const corregida = prueba.alMomento && marcada !== null;
  const hechas = parte.respuestas.filter((r) => r !== null).length;
  const ultima = indice === total - 1;
  return `
    <div class="barra">
      <span>${pregunta.numero === indice + 1 ? `Pregunta ${pregunta.numero} de ${total}` : `Pregunta ${pregunta.numero} (${indice + 1} de ${total})`}</span>
      ${parte.segundos ? '<span class="reloj" role="timer" id="reloj"></span>' : ''}
    </div>
    <h1 tabindex="-1" style="position:absolute;clip-path:inset(50%)">Pregunta ${pregunta.numero}</h1>
    <div class="caja ${pregunta.imagen ? 'cuadernillo' : ''}" style="margin-top:0">
      ${contenido(pregunta)}
      ${opciones(pregunta, parte, marcada, corregida)}
      <div aria-live="polite">${corregida ? solucion(pregunta, marcada) : ''}</div>
    </div>
    <div class="fila separa">
      ${boton('ir', 'Anterior', { valor: indice - 1, extra: indice ? '' : 'disabled' })}
      ${pregunta.imagen ? boton('ampliar', prueba.grande ? 'Reducir' : 'Ampliar', { clase: 'enlace' }) : ''}
      ${ultima ? boton('entregar', prueba.alMomento ? 'Ver resultado' : 'Entregar', { clase: 'principal' }) : boton('ir', 'Siguiente', { valor: indice + 1, clase: 'principal' })}
    </div>
    <details ${prueba.hojaAbierta ? 'open' : ''}>
      <summary>Hoja de respuestas: ${hechas} de ${total}</summary>
      <div class="hoja">
        ${parte.respuestas
          .map((r, i) => {
            const { numero } = verPregunta(prueba, parte, i);
            return boton('ir', `${numero}<b>${r === null ? '' : letra(r)}</b>`, {
              valor: i,
              clase: r === null ? '' : 'marcada',
              extra: `aria-label="Pregunta ${numero}, ${r === null ? 'en blanco' : `marcada ${letra(r)}`}" ${i === indice ? 'aria-current="true"' : ''}`,
            });
          })
          .join('')}
      </div>
      <div class="fila">${boton('entregar', prueba.alMomento ? 'Terminar ya' : 'Entregar ya')}${boton('salir', 'Abandonar')}</div>
    </details>`;
}

// --- Resultado ---------------------------------------------------------------------

function resultado(prueba) {
  const cuenta = corregirPrueba(prueba);
  const filtro = prueba.filtro || 'fallos';
  const elegidas = [];
  let seRepasan = 0;
  prueba.partes.forEach((parte) =>
    parte.respuestas.forEach((marcada, i) => {
      const pregunta = verPregunta(prueba, parte, i);
      const estadoPregunta = marcada === null ? 'blancos' : marcada === pregunta.correcta ? 'aciertos' : 'fallos';
      if (filtro !== 'todas' && (pregunta.noPuntua || estadoPregunta !== filtro)) return;
      seRepasan++;
      elegidas.push(`<article class="caja ${pregunta.imagen ? 'cuadernillo' : ''}">
        <h3>${prueba.partes.length > 1 ? `Ejercicio ${parte.ejercicio}, p` : 'P'}regunta ${pregunta.numero} <span class="suave">${pregunta.nombreTipo}</span></h3>
        ${contenido(pregunta)}
        ${pregunta.opciones ? opciones(pregunta, parte, marcada, true) : ''}
        ${solucion(pregunta, marcada)}
      </article>`);
    }),
  );
  const anuladas = prueba.partes.some((parte) => parte.respuestas.some((_, i) => verPregunta(prueba, parte, i).noPuntua));
  const filas = Object.entries(cuenta.porTipo).sort((a, b) => a[1].aciertos / a[1].total - b[1].aciertos / b[1].total);
  return `
    <h1 tabindex="-1">${esc(prueba.titulo)}</h1>
    <div class="caja">
      <p class="suave" style="margin:0">Nota sobre 10</p>
      <div class="nota">${escribirNota(cuenta.nota)}</div>
      <p>${plural(cuenta.aciertos, 'acierto', 'aciertos')}, ${plural(cuenta.errores, 'error', 'errores')} y ${cuenta.blancos} en blanco, de ${cuenta.preguntas} preguntas.</p>
      ${prueba.sinTiempo ? '<p>Se acabó el tiempo antes de entregar.</p>' : ''}
      ${
        prueba.partes.length > 1
          ? `<table><thead><tr><th>Ejercicio</th><th>Bien</th><th>Mal</th><th>Blanco</th><th>Nota</th></tr></thead><tbody>
              ${cuenta.partes.map((p, i) => `<tr><td>${prueba.partes[i].ejercicio}</td><td>${p.aciertos}</td><td>${p.errores}</td><td>${p.blancos}</td><td>${escribirNota(p.nota)}</td></tr>`).join('')}
            </tbody></table>`
          : ''
      }
      ${filas.length > 1 ? `<table><thead><tr><th>Tipo de pregunta</th><th>Aciertos</th></tr></thead><tbody>${filas.map(([nombre, t]) => `<tr><td>${nombre}</td><td>${t.aciertos} de ${t.total}</td></tr>`).join('')}</tbody></table>` : ''}
      <details>
        <summary>Cómo se calcula la nota</summary>
        <p>Con la fórmula de las bases de 2026: aciertos menos errores ÷ (opciones − 1), y el resultado sobre 10. Si hay varios ejercicios, se hace la media.</p>
        ${prueba.clase !== 'entrenamiento' ? '<p>El mínimo para ser apto lo decide el tribunal en cada convocatoria, así que aquí no se indica.</p>' : ''}
        ${anuladas ? '<p>Las preguntas sin una respuesta segura se ven, pero no cuentan.</p>' : ''}
      </details>
    </div>
    <div class="fila">${boton('repetir', prueba.examen ? 'Repetir' : 'Otro igual', { clase: 'principal' })}${boton('salir', 'Volver al inicio')}</div>
    <section>
      <h2 class="franja">Repaso</h2>
      <div class="fila" role="group" aria-label="Preguntas que se muestran">
        ${[
          ['fallos', `Fallos (${cuenta.errores})`],
          ['blancos', `En blanco (${cuenta.blancos})`],
          ['aciertos', `Aciertos (${cuenta.aciertos})`],
          ['todas', 'Todas'],
        ]
          .map(([valor, texto]) => boton('filtrar', texto, { valor, clase: valor === filtro ? 'principal' : '', extra: `aria-pressed="${valor === filtro}"` }))
          .join('')}
      </div>
      ${seRepasan ? elegidas.join('') : '<p>No hay ninguna en este grupo.</p>'}
    </section>`;
}

export function pantallaActual() {
  const { prueba } = estado;
  if (!prueba) return portada();
  return { instrucciones, haciendo, resultado }[prueba.fase](prueba);
}
