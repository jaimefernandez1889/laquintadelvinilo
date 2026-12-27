// El HTML de cada pantalla.

import { dibujar } from './dibujos.js';
import { ENTRENAMIENTOS, GRUPOS, NIVELES } from './entrenamiento/indice.js';
import { estado, MAXIMO_DE_NOTAS } from './estado.js';
import { aprobada, CORTE, filtrarNotas, resumir, TIPOS_DE_PRUEBA } from './historial.js';
import { escribirNota } from './nota.js';
import { corregirPrueba, letra, PARTES_DEL_SIMULACRO } from './pruebas.js';

const esc = (texto) =>
  String(texto).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const boton = (accion, texto, { valor = '', clase = '', extra = '' } = {}) =>
  `<button type="button" data-accion="${accion}" data-valor="${esc(valor)}" class="${clase}" ${extra}>${texto}</button>`;

const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export function escribirTiempo(segundos) {
  const s = Math.max(0, Math.ceil(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// --- Entrada con el código personal ------------------------------------------------

function entrada() {
  const { nombre, numero, aviso } = estado.formulario;
  const buscando = aviso === 'buscando';
  const mensaje = {
    buscando: '<p role="status">Buscando tu historial…</p>',
    fallo: '<p class="veredicto mal" role="alert">Ahora no se ha podido conectar.</p><p>Comprueba que tienes internet y vuelve a pulsar «Entrar».</p>',
    noExiste: `<p class="veredicto aviso" role="alert">No hay ningún historial de «${esc(nombre)}» con el número ${esc(numero)}.</p>
      <p>Si es la primera vez, créalo. Si ya lo usas en otro dispositivo, revisa cómo lo escribiste allí.</p>
      <div class="fila">${boton('crearCodigo', 'Es la primera vez: crear mi historial', { clase: 'principal' })}</div>`,
  }[aviso];
  return `
    <h1 tabindex="-1">Psicotécnicos de Policía Local</h1>
    <form class="caja" id="codigo">
      <h2>Entra con tu código</h2>
      <p>Es tu nombre y un número que recuerdes. Con los mismos datos verás tus notas en cualquier dispositivo.${estado.notas.length ? ' Las notas que ya hay en este se añadirán a tu historial.' : ''}</p>
      <div class="campos">
        <label>Nombre y apellido<input name="nombre" required maxlength="60" pattern=".*\\S+\\s+\\S+.*" title="Escribe tu nombre y un apellido" autocomplete="off" value="${esc(nombre)}"></label>
        <label>Número de cuatro cifras<input name="numero" required inputmode="numeric" pattern="[0-9]{4}" maxlength="4" title="Cuatro cifras" autocomplete="off" value="${esc(numero)}"></label>
      </div>
      <p class="suave">Mejor que no sea tu año de nacimiento: quien sepa los dos datos podría ver tus notas.</p>
      ${mensaje || ''}
      <div class="fila"><button class="${aviso === 'noExiste' ? '' : 'principal'}" ${buscando ? 'disabled' : ''}>${aviso === 'noExiste' ? 'Buscar otra vez' : 'Entrar'}</button></div>
    </form>`;
}

// --- Portada ------------------------------------------------------------------------

const sumar = (lista, valor) => lista.reduce((total, x) => total + valor(x), 0);

function simulacros() {
  const partes = Object.entries(PARTES_DEL_SIMULACRO);
  const todas = Object.values(PARTES_DEL_SIMULACRO);
  return `<div class="caja">
    <p>${partes.length} pruebas cortas, cada una con su tiempo. Las preguntas son nuestras y cambian cada vez: <b>no son exámenes oficiales</b>.</p>
    <ul class="lista">
      ${partes
        .map(
          ([id, p]) => `<li>
            <span>${p.nombre}. ${p.detalle}<br><span class="suave">${p.preguntas} preguntas, ${p.minutos} minutos</span></span>
            ${boton('simulacro', 'Hacer solo esta', { valor: id, clase: 'enlace', extra: `aria-label="Hacer solo la prueba de ${p.nombre.toLowerCase()}"` })}
          </li>`,
        )
        .join('')}
    </ul>
    <div class="fila">${boton('simulacro', 'Hacer el simulacro completo', { clase: 'principal' })}</div>
    <p class="suave">Completo son ${sumar(todas, (p) => p.preguntas)} preguntas en ${sumar(todas, (p) => p.minutos)} minutos. Los tiempos son los del BAT-7, un test de aptitudes parecido al que puede salir. Cada convocatoria decide el suyo.</p>
  </div>`;
}

const opcionDeRadio = (nombre, elegida) => ([valor, texto]) =>
  `<label><input type="radio" name="${nombre}" value="${valor}" ${String(valor) === String(elegida) ? 'checked' : ''}><span>${texto}</span></label>`;

const eleccionDeTipo = (elegido) => `
  <fieldset>
    <legend>Qué quieres practicar</legend>
    <div class="elecciones">${opcionDeRadio('tipo', elegido)(['mezcla', 'Mezcla de todo'])}</div>
    ${GRUPOS.map(
      (grupo) => `<p class="grupo">${grupo}</p>
        <div class="elecciones">${Object.entries(ENTRENAMIENTOS)
          .filter(([, e]) => e.grupo === grupo)
          .map(([id, e]) => opcionDeRadio('tipo', elegido)([id, e.nombre]))
          .join('')}</div>`,
    ).join('')}
  </fieldset>`;

const eleccion = (nombre, titulo, opciones, elegida) => `
  <fieldset>
    <legend>${titulo}</legend>
    <div class="elecciones">
      ${opciones.map(opcionDeRadio(nombre, elegida)).join('')}
    </div>
  </fieldset>`;

function portada() {
  const ultimo = estado.notas.find(({ ajustes }) => ajustes && (ajustes.tipo === 'mezcla' || ajustes.tipo in ENTRENAMIENTOS))?.ajustes;
  const ajustes = ultimo || { tipo: 'mezcla', nivel: 1, cuantas: 10, modo: 'calma' };
  return `
    <h1 tabindex="-1">Psicotécnicos de Policía Local</h1>
    <p>Ejercicios para entrenar y simulacros con tiempo, pensados para Andalucía.</p>
    ${boton('historial', 'Ver tu historial de notas', { valor: 'todo', clase: 'enlace' })}

    <section>
      <h2 class="franja">Entrenamiento</h2>
      <form class="caja" id="entrenar">
        <p>Ejercicios creados para practicar los mismos tipos de pregunta. No son oficiales.</p>
        ${eleccionDeTipo(ajustes.tipo)}
        ${eleccion('nivel', 'Nivel', Object.entries(NIVELES), ajustes.nivel)}
        ${eleccion('cuantas', 'Preguntas', [10, 20, 40].map((n) => [n, n]), ajustes.cuantas)}
        ${eleccion('modo', 'Cómo', [['calma', 'Sin tiempo, corrigiendo cada pregunta'], ['reloj', 'Con tiempo y corrigiendo al final']], ajustes.modo)}
        <div class="fila"><button class="principal">Empezar a entrenar</button></div>
      </form>
    </section>

    <section>
      <h2 class="franja">Simulacros de Policía Local</h2>
      ${simulacros()}
    </section>

    <section id="ultimas">${ultimasNotas()}</section>`;
}

// Va aparte para poder actualizarla sola cuando llegan notas de otro dispositivo.
export const ultimasNotas = () =>
  estado.notas.length
    ? `<h2 class="franja">Historial</h2>
      <div class="caja">
        ${listaDeNotas(estado.notas.slice(0, 5))}
        <div class="fila">${boton('historial', `Ver todo el historial (${estado.notas.length})`, { valor: 'todo', clase: 'principal' })}</div>
      </div>`
    : '';

// --- Historial -----------------------------------------------------------------

const escribirFecha = (fecha) => new Date(fecha).toLocaleString('es-ES', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const listaDeNotas = (notas) => `<ul class="lista notas">
  ${notas
    .map((n) => {
      const errores = n.errores === undefined ? '' : `, ${plural(n.errores, 'error', 'errores')}`;
      return `<li>
        <span>${esc(n.titulo)}<br><span class="suave">${escribirFecha(n.fecha)}<br>${plural(n.aciertos, 'acierto', 'aciertos')}${errores}, de ${n.preguntas} preguntas</span></span>
        <span class="marcador"><b class="dato">${escribirNota(n.nota)}</b><span class="${aprobada(n) ? 'aprobado' : 'suspenso'}">${aprobada(n) ? 'Aprobado' : 'Suspenso'}</span></span>
      </li>`;
    })
    .join('')}
</ul>`;

const NOTAS_EN_LA_GRAFICA = 30;

// Las últimas notas, de la más antigua a la más reciente, con la línea del corte.
function evolucion(notas) {
  if (notas.length < 3) return '';
  const ultimas = notas.slice(0, NOTAS_EN_LA_GRAFICA).reverse();
  const x = (i) => ((i + 0.5) * 100) / ultimas.length;
  const y = (nota) => 100 - nota * 10;
  return `<div class="caja">
    <h2>Evolución</h2>
    <p class="suave">${ultimas.length < notas.length ? `Las últimas ${ultimas.length} notas` : 'Todas las notas'}, de la más antigua a la más reciente.</p>
    <div class="grafica" role="img" aria-label="Evolución de la nota: empieza en ${escribirNota(ultimas[0].nota)} y termina en ${escribirNota(ultimas.at(-1).nota)}">
      <span class="eje" style="top:0">10</span><span class="eje" style="top:50%">5</span><span class="eje" style="top:100%">0</span>
      <div class="lienzo-grafica">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path class="guia" d="M0 0H100M0 100H100"/><path class="guia corte" d="M0 50H100"/>
          <polyline points="${ultimas.map((n, i) => `${x(i)},${y(n.nota)}`).join(' ')}"/>
        </svg>
        ${ultimas
          .map(
            (n, i) =>
              `<span class="toque" style="left:${(i * 100) / ultimas.length}%;width:${100 / ultimas.length}%" title="${escribirNota(n.nota)} · ${esc(n.titulo)} · ${escribirFecha(n.fecha)}"><i style="top:${y(n.nota)}%"></i></span>`,
          )
          .join('')}
      </div>
    </div>
  </div>`;
}

// El código personal, dentro del historial.
function codigoPersonal() {
  const { codigo, sincro } = estado;
  const como = {
    reposo: '',
    trabajando: 'Sincronizando…',
    hecho: `Sincronizado a las ${new Date(sincro.hora).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}.`,
    fallo: 'Ahora no se ha podido sincronizar. Tus notas siguen guardadas aquí y se volverá a intentar.',
  }[sincro.fase];
  return `<div class="caja">
    <h2>En varios dispositivos</h2>
    <p>Has entrado como <b>${esc(codigo.nombre)}</b>, número <b>${esc(codigo.numero)}</b>. Escribe lo mismo en otro dispositivo para ver allí tus notas.</p>
    <p>La dirección de esta página ya lleva tu código: si la guardas en favoritos o en la pantalla de inicio, entrarás directamente. No la compartas, porque quien la tenga verá tus notas.</p>
    <p class="suave" role="status">${como}</p>
    <div class="fila">
      ${boton('sincronizar', 'Sincronizar ahora', { extra: sincro.fase === 'trabajando' ? 'disabled' : '' })}
      ${boton('soltarCodigo', 'Salir de este código', { clase: 'enlace' })}
    </div>
  </div>`;
}

function historial() {
  const filtro = estado.historial;
  const notas = filtrarNotas(estado.notas, filtro);
  const cuenta = resumir(notas);
  const cifra = (nombre, valor) => `<div><span class="suave">${nombre}</span><b>${valor}</b></div>`;
  return `
    <h1 tabindex="-1">Historial</h1>
    <div class="fila filtros" role="group" aria-label="Qué se muestra">
      ${[['todo', 'Todo'], ...Object.entries(TIPOS_DE_PRUEBA).map(([clase, { varios }]) => [clase, varios])]
        .filter(([valor]) => valor !== 'examen' || filtrarNotas(estado.notas, valor).length)
        .map(([valor, texto]) =>
          boton('historial', `${texto} (${filtrarNotas(estado.notas, valor).length})`, { valor, clase: valor === filtro ? 'principal' : '', extra: `aria-pressed="${valor === filtro}"` }),
        )
        .join('')}
    </div>
    ${
      notas.length
        ? `<div class="caja cifras">
            ${cifra('Nota media', escribirNota(cuenta.media))}
            ${cifra('Mejor nota', escribirNota(cuenta.mejor))}
            ${cifra('Aprobados', cuenta.aprobados)}
            ${cifra('Suspensos', cuenta.suspensos)}
          </div>
          <p class="suave">Aprobado a partir de ${CORTE}. Es orientativo: en la oposición se es apto o no apto, comparando con la media del test que se use.</p>
          ${evolucion(notas)}
          <div class="caja"><h2>Todas las notas</h2>${listaDeNotas(notas)}</div>`
        : `<div class="caja"><p>${estado.notas.length ? 'Todavía no hay ninguna nota de este tipo.' : 'Todavía no hay ninguna nota.'}</p></div>`
    }
    ${codigoPersonal()}
    <p class="suave">Se guardan las últimas ${MAXIMO_DE_NOTAS} notas. Lo que se abandona sin terminar no se apunta.</p>
    <div class="fila">${boton('inicio', 'Volver al inicio')}</div>`;
}

// --- Antes de cada ejercicio -----------------------------------------------------

function instrucciones(prueba) {
  const parte = prueba.partes[prueba.parte];
  const resta = ['', '', 'un acierto', 'medio acierto', 'un tercio de acierto'][parte.alternativas];
  const tiempo = parte.segundos ? `${escribirTiempo(parte.segundos)} minutos` : 'Sin límite de tiempo';
  return `
    <h1 tabindex="-1">${esc(parte.titulo)}</h1>
    <p>${prueba.partes.length > 1 ? `Parte ${prueba.parte + 1} de ${prueba.partes.length}. ` : ''}${plural(parte.respuestas.length, 'pregunta', 'preguntas')}. ${tiempo}.</p>
    <div class="caja">
      <p>Cada error resta ${resta}. Dejar una pregunta en blanco no resta.</p>
      ${parte.segundos ? '<p>El tiempo no se para aunque cierres la página. Al agotarse, el ejercicio se entrega solo.</p>' : ''}
      ${parte.seguida ? '<p>Al marcar una respuesta se pasa sola a la siguiente. Con «Anterior» puedes volver.</p>' : ''}
      ${prueba.parte < prueba.partes.length - 1 ? '<p>Cuando entregues esta prueba no podrás volver a ella.</p>' : ''}
    </div>
    <div class="fila">${boton('comenzar', 'Comenzar', { clase: 'principal' })}${boton('salir', 'Volver al inicio')}</div>`;
}

// --- Una pregunta ------------------------------------------------------------------

function contenido(pregunta) {
  return `<p class="enunciado">${esc(pregunta.enunciado)}</p>
    ${pregunta.cuerpo ? `<p class="cuerpo">${esc(pregunta.cuerpo)}</p>` : ''}
    ${pregunta.dibujo ? `<div class="modelo">${dibujar(pregunta.dibujo)}</div>` : ''}`;
}

function opciones(pregunta, marcada, corregida) {
  return `<div role="group" aria-label="Respuesta" class="${typeof pregunta.opciones[0] === 'string' ? '' : 'dibujadas'}">${pregunta.opciones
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
  const acierto = marcada === pregunta.correcta;
  const veredicto =
    marcada === null
      ? `<p class="veredicto aviso">En blanco. La correcta es la ${letra(pregunta.correcta)}.</p>`
      : acierto
        ? `<p class="veredicto bien">Correcta: ${letra(marcada)}.</p>`
        : `<p class="veredicto mal">Has marcado ${letra(marcada)}. La correcta es la ${letra(pregunta.correcta)}.</p>`;
  return `${veredicto}<p>${esc(pregunta.explicacion)}</p>`;
}

function haciendo(prueba) {
  const parte = prueba.partes[prueba.parte];
  const total = parte.respuestas.length;
  const indice = prueba.actual;
  const pregunta = parte.preguntas[indice];
  const marcada = parte.respuestas[indice];
  const corregida = prueba.alMomento && marcada !== null;
  const hechas = parte.respuestas.filter((r) => r !== null).length;
  const ultima = indice === total - 1;
  return `
    <div class="barra">
      <span>Pregunta ${indice + 1} de ${total}</span>
      ${parte.segundos ? '<span class="reloj" role="timer" id="reloj"></span>' : ''}
    </div>
    <h1 tabindex="-1" style="position:absolute;clip-path:inset(50%)">Pregunta ${indice + 1}</h1>
    <div class="caja" style="margin-top:0">
      ${contenido(pregunta)}
      ${opciones(pregunta, marcada, corregida)}
      <div aria-live="polite">${corregida ? solucion(pregunta, marcada) : ''}</div>
    </div>
    <div class="fila separa">
      ${boton('ir', 'Anterior', { valor: indice - 1, extra: indice ? '' : 'disabled' })}
      ${ultima ? boton('entregar', prueba.alMomento ? 'Ver resultado' : 'Entregar', { clase: 'principal' }) : boton('ir', 'Siguiente', { valor: indice + 1, clase: 'principal' })}
    </div>
    <details ${prueba.hojaAbierta ? 'open' : ''}>
      <summary>Hoja de respuestas: ${hechas} de ${total}</summary>
      <div class="hoja">
        ${parte.respuestas
          .map((r, i) =>
            boton('ir', `${i + 1}<b>${r === null ? '' : letra(r)}</b>`, {
              valor: i,
              clase: r === null ? '' : 'marcada',
              extra: `aria-label="Pregunta ${i + 1}, ${r === null ? 'en blanco' : `marcada ${letra(r)}`}" ${i === indice ? 'aria-current="true"' : ''}`,
            }),
          )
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
  prueba.partes.forEach((parte) =>
    parte.respuestas.forEach((marcada, i) => {
      const pregunta = parte.preguntas[i];
      const estadoPregunta = marcada === null ? 'blancos' : marcada === pregunta.correcta ? 'aciertos' : 'fallos';
      if (filtro !== 'todas' && estadoPregunta !== filtro) return;
      elegidas.push(`<article class="caja">
        <h3>${prueba.partes.length > 1 ? `${parte.titulo}, p` : 'P'}regunta ${i + 1} <span class="suave">${ENTRENAMIENTOS[pregunta.tipo].nombre}</span></h3>
        ${contenido(pregunta)}
        ${opciones(pregunta, marcada, true)}
        ${solucion(pregunta, marcada)}
      </article>`);
    }),
  );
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
          ? `<table><thead><tr><th>Prueba</th><th>Bien</th><th>Mal</th><th>Blanco</th><th>Nota</th></tr></thead><tbody>
              ${cuenta.partes.map((p, i) => `<tr><td>${prueba.partes[i].titulo}</td><td>${p.aciertos}</td><td>${p.errores}</td><td>${p.blancos}</td><td>${escribirNota(p.nota)}</td></tr>`).join('')}
            </tbody></table>`
          : ''
      }
      ${filas.length > 1 ? `<table><thead><tr><th>Tipo de pregunta</th><th>Aciertos</th></tr></thead><tbody>${filas.map(([nombre, t]) => `<tr><td>${nombre}</td><td>${t.aciertos} de ${t.total}</td></tr>`).join('')}</tbody></table>` : ''}
      <details>
        <summary>Cómo se calcula la nota</summary>
        <p>Aciertos menos errores ÷ (opciones − 1), y el resultado sobre 10. Así, contestar al azar no sube la nota. Si hay varias pruebas, se hace la media.</p>
        ${prueba.clase !== 'entrenamiento' ? '<p>En la oposición no hay una nota: se es apto o no apto, comparando con la media del test que se use. Esta nota sirve para ver cómo avanzas.</p>' : ''}
      </details>
    </div>
    <div class="fila">${boton('repetir', 'Otro igual', { clase: 'principal' })}${boton('salir', 'Volver al inicio')}</div>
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
      ${elegidas.length ? elegidas.join('') : '<p>No hay ninguna en este grupo.</p>'}
    </section>`;
}

export function pantallaActual() {
  const { prueba } = estado;
  if (!prueba) {
    if (!estado.codigo) return entrada();
    return estado.historial === null ? portada() : historial();
  }
  return { instrucciones, haciendo, resultado }[prueba.fase](prueba);
}
