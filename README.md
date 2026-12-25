# Juegos en familia

Web de juegos para jugar desde el móvil: https://jaimefernandez1889.github.io/laquintadelvinilo/

## Carpetas

- `index.html`: portada donde se elige el juego.
- `comun/`: Firebase y su configuración, compartidos por todos los juegos.
- `reglas-firebase.json`: reglas de seguridad. Se pegan en Firebase, en Realtime Database > Reglas.
- `vinilo/`: La Quinta del Vinilo.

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

## Añadir un juego

Crear su carpeta con su `index.html` y añadir su tarjeta en la portada. Si guarda datos, usa su propia rama en Firebase y sus propias reglas.
