// Analogías: «A es a B como C es a …».
//
// En cada relación, a cada palabra le corresponde una sola pareja de la lista,
// así que las parejas de las demás nunca valen. La tercera palabra, si la hay, es
// una trampa: tiene que ver con la primera, pero por otro motivo.

import { conOpciones, elegir, insistir, muestra } from './azar.js';

const relacion = (nombre, frase, texto) => ({ nombre, frase, parejas: texto.trim().split('\n').map((linea) => linea.trim().split(', ')) });

export const RELACIONES = [
  relacion('animal y cría', (a, b) => `la cría de ${a} es ${b}`, `vaca, ternero, establo
    yegua, potro, silla
    oveja, cordero, lana
    cabra, cabrito, queso
    cerda, lechón, jamón
    ballena, ballenato, océano
    ciervo, cervato, cuerno
    jabalí, jabato, colmillo
    conejo, gazapo, madriguera
    rana, renacuajo, charca`),
  relacion('macho y hembra', (a, b) => `la hembra de ${a} es ${b}`, `caballo, yegua, potro
    toro, vaca, ternero
    carnero, oveja, cordero
    gallo, gallina, huevo`),
  relacion('masculino y femenino', (a, b) => `el femenino de ${a} es ${b}`, `padre, madre, hijo
    yerno, nuera, suegro
    padrino, madrina, ahijado
    actor, actriz, teatro
    rey, reina, corona
    héroe, heroína, hazaña`),
  relacion('país y capital', (a, b) => `la capital de ${a} es ${b}`, `Francia, París, Marsella
    Italia, Roma, Milán
    Portugal, Lisboa, Oporto
    Alemania, Berlín, Múnich
    Grecia, Atenas, Salónica
    Austria, Viena, Salzburgo
    Polonia, Varsovia, Cracovia
    Suecia, Estocolmo, Gotemburgo
    Noruega, Oslo, Bergen
    Japón, Tokio, Osaka
    Egipto, El Cairo, Alejandría
    Marruecos, Rabat, Casablanca
    Turquía, Ankara, Estambul
    Canadá, Ottawa, Toronto
    Australia, Canberra, Sídney
    Perú, Lima, Cuzco`),
  relacion('ciudad y habitante', (a, b) => `quien es de ${a} es ${b}`, `Huelva, onubense
    Cádiz, gaditano
    Jaén, jiennense
    Málaga, malagueño
    Almería, almeriense
    Granada, granadino
    Salamanca, salmantino
    Ávila, abulense
    Badajoz, pacense
    Cuenca, conquense
    Teruel, turolense
    Huesca, oscense`),
  relacion('profesional y herramienta', (a, b) => `la herramienta propia de ${a} es ${b}`, `carpintero, garlopa, madera
    herrero, yunque, hierro
    cirujano, bisturí, hospital
    agricultor, azada, cosecha
    pintor, pincel, cuadro
    fotógrafo, cámara, retrato
    sastre, dedal, traje
    pescador, caña, pez
    barrendero, escoba, calle
    árbitro, silbato, partido`),
  relacion('profesional y lugar de trabajo', (a, b) => `el lugar de trabajo de ${a} es ${b}`, `maestro, escuela, alumno
    juez, juzgado, sentencia
    farmacéutico, farmacia, medicamento
    cirujano, quirófano, bisturí
    actor, teatro, guion
    minero, mina, carbón
    marinero, barco, ancla
    mecánico, taller, motor
    camarero, bar, bandeja
    sacerdote, iglesia, misa`),
  relacion('uno y su conjunto', (a, b) => `un conjunto de elementos como ${a} es ${b}`, `abeja, enjambre, miel
    oveja, rebaño, lana
    perro, jauría, hueso
    estrella, constelación, cielo
    isla, archipiélago, mar
    soldado, ejército, fusil
    músico, orquesta, partitura
    árbol, bosque, hoja
    barco, flota, puerto
    montaña, cordillera, cima`),
  relacion('animal y su voz', (a, b) => `la voz propia de ${a} es ${b}`, `perro, ladrar, hueso
    gato, maullar, ratón
    vaca, mugir, leche
    oveja, balar, lana
    caballo, relinchar, establo
    león, rugir, melena
    rana, croar, charca
    burro, rebuznar, carga
    elefante, barritar, trompa
    cuervo, graznar, pluma
    gallina, cacarear, huevo`),
  relacion('todo y parte', (a, b) => `una parte de ${a} es ${b}`, `flor, pétalo, jardín
    libro, página, biblioteca
    casa, tejado, vecino
    árbol, rama, bosque
    ave, pluma, nido
    bicicleta, pedal, carretera
    guitarra, clavijero, concierto
    reloj, manecilla, hora
    zapato, suela, calcetín
    barco, quilla, puerto`),
  relacion('ciencia y lo que estudia', (a, b) => `lo que estudia la ${a} son ${b}`, `botánica, plantas
    astronomía, astros
    ornitología, aves
    entomología, insectos
    geología, rocas
    cartografía, mapas
    toxicología, venenos`),
  relacion('lo que se mide y su aparato', (a, b) => `el aparato que mide ${a} es ${b}`, `temperatura, termómetro, calor
    presión, barómetro, atmósfera
    duración, cronómetro, minuto
    peso, báscula, kilo
    velocidad, velocímetro, carretera
    humedad, higrómetro, lluvia`),
  relacion('fruto y planta', (a, b) => `la planta que da ${a} es ${b}`, `uva, vid, vino
    aceituna, olivo, aceite
    dátil, palmera, desierto
    bellota, encina, cerdo
    nuez, nogal, cáscara
    higo, higuera, mermelada
    cereza, cerezo, hueso`),
  relacion('material y lo que se hace con él', (a, b) => `con ${a} se hace ${b}`, `harina, pan, trigo
    uva, vino, vid
    leche, queso, vaca
    aceituna, aceite, olivo
    madera, mueble, árbol
    algodón, camiseta, planta
    barro, vasija, tierra`),
];

// Los niveles suben la dificultad de la pregunta, no la de las palabras:
// 1, solo parejas de otras; 2, con trampa; 3, faltan la primera y la última.
export function analogia(nivel) {
  return insistir(() => {
    const { nombre, frase, parejas } = elegir(RELACIONES);
    if (parejas.length < 4) return null;
    const [[a, b], [c, d, trampa], ...otras] = muestra(parejas, parejas.length);
    if (nivel === 2 && !trampa) return null;
    const usadas = [a, b, c];
    const deOtras = otras.map(([, pareja]) => pareja).filter((palabra) => !usadas.includes(palabra));
    const explicacion = `La relación es «${nombre}»: ${frase(`«${a}»`, `«${b}»`)}, y ${frase(`«${c}»`, `«${d}»`)}.`;
    if (nivel < 3) {
      const falsas = nivel === 2 ? [trampa, ...deOtras] : deOtras.filter((palabra) => palabra !== trampa);
      if (falsas.some((palabra) => usadas.includes(palabra))) return null;
      return conOpciones({ tipo: 'analogias', enunciado: `«${a}» es a «${b}» como «${c}» es a…`, explicacion }, d, falsas);
    }
    // En cada opción falsa, una de las dos mitades cumple la relación y la otra no.
    const [[e, f], [g, h]] = otras;
    return conOpciones(
      { tipo: 'analogias', enunciado: `«…» es a «${b}» como «${c}» es a «…». ¿Qué dos palabras faltan, en ese orden?`, explicacion },
      `${a} – ${d}`,
      muestra([`${a} – ${f}`, `${e} – ${d}`, `${a} – ${h}`, `${g} – ${d}`], 4),
    );
  });
}
