# Juegos en familia

Web de juegos para jugar desde el móvil: https://jaimefernandez1889.github.io/laquintadelvinilo/

## Carpetas

- `index.html`: portada donde se elige el juego.
- `comun/`: Firebase y su configuración, compartidos por todos los juegos.
- `reglas-firebase.json`: reglas de seguridad. Se pegan en Firebase, en Realtime Database > Reglas.
- `vinilo/`: La Quinta del Vinilo.
- `psicotecnicos/`: psicotécnicos de Policía Nacional. No es un juego, solo usa Firebase para compartir las notas entre dispositivos y no se enlaza desde la portada.

## Cómo está organizado `vinilo/js`

| Archivo          | Qué hace                                                      |
| ---------------- | ------------------------------------------------------------- |
| `principal.js`   | Arranca el juego y atiende los toques y lo que se escribe     |
| `acciones.js`    | Lo que ocurre al pulsar cada botón                            |
| `reglas.js`      | Reglas del juego: turnos, puntos y final. Sin pantalla ni red |
| `partidas.js`    | Lo único que habla con Firebase                               |
| `estado.js`      | Lo que sabe y recuerda este móvil                             |
| `pantallas.js`   | El HTML de cada pantalla y cuál toca                          |
| `componentes.js` | Trozos de HTML que se repiten                                 |
| `pintor.js`      | Pasa el HTML a la página cambiando solo lo necesario          |
| `canciones.js`   | Listas de canciones                                           |
| `dibujos.js`     | Caracol, farolillos y banderines                              |

El recorrido es siempre el mismo: botón → `acciones` → `reglas` → `partidas` (Firebase) → aviso a todos los móviles → `pintor`.

## Probarlo en local

No hay que compilar nada, pero los módulos necesitan un servidor:

    npx serve

Usa la base de datos real. Si el acceso falla, hay que añadir `localhost` en Firebase, en Authentication > Settings > Authorized domains.

Si cambia `reglas-firebase.json`, hay que pegarlo a mano en Firebase, en Realtime Database > Reglas.

## Añadir un juego

Crear su carpeta con su `index.html` y añadir su tarjeta en la portada. Si guarda datos, usa su propia rama en Firebase y sus propias reglas.

## Psicotécnicos

- `examenes/`: cada pregunta de los exámenes reales es una imagen recortada del cuadernillo original.
- `js/examenes.js`: claves, tiempos y explicaciones de esos exámenes. Una pregunta con `noPuntuan` se ve pero no cuenta.
- El simulacro (`crearSimulacro` en `js/pruebas.js`) saca 40 preguntas al azar de los ejercicios ómnibus de cuatro opciones que sí puntúan.
- `js/entrenamiento/`: generadores de ejercicios. La respuesta se calcula y los ejercicios ambiguos se descartan.
- `js/dibujos.js`: pasa a SVG las figuras giradas, los cubos y los dominós. Los generadores solo guardan los datos.
- `js/historial.js`: tipo de cada nota, corte orientativo del aprobado y resúmenes.
- `sw.js`: hace que salga siempre la última versión y guarda una copia para abrir la página sin conexión. Solo afecta a esta carpeta.
- `js/codigo.js`: el código personal (nombre, apellido y cuatro cifras), que también puede venir en la dirección: `psicotecnicos/#lucia-perez-4827`.
- `js/sincronizar.js` junta las notas de varios dispositivos y `js/nube.js` es lo único que habla con Firebase. Usa la rama `psicotecnicos`, aparte de la del vinilo.
- `js/pruebas.js` prepara y corrige, `js/nota.js` tiene la fórmula, `js/pantallas.js` el HTML y `js/estado.js` lo que recuerda el navegador.

Para añadir un entrenamiento: su generador y una línea en `js/entrenamiento/indice.js`. Después, pasar las pruebas:

    node --test 'psicotecnicos/pruebas/*.test.mjs'
