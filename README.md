# Psicotécnicos de Policía Local

Página para practicar los psicotécnicos: https://jaimefernandez1889.github.io/laquintadelvinilo/psicotecnicos/

Todo está en `psicotecnicos/`. El repositorio se llama así por un proyecto anterior: si se cambia el nombre, cambia la dirección.

## Cómo está organizado

- Los ejercicios son propios. No hay psicotécnicos oficiales de Policía Local publicados.
- Los simulacros (`PARTES_DEL_SIMULACRO` en `js/pruebas.js`) siguen las pruebas y los tiempos del BAT-7. El número de preguntas es una elección nuestra.
- `js/entrenamiento/vocabulario.js`: listas cerradas de sinónimos, antónimos y ortografía. Antes de añadir una palabra hay que comprobarla en el diccionario, y también que ninguna de las falsas valga.
- `js/entrenamiento/analogias.js`: en cada relación, a cada palabra le corresponde una sola pareja.
- `js/entrenamiento/`: generadores de ejercicios. La respuesta se calcula y los ejercicios ambiguos se descartan.
- `js/dibujos.js`: pasa a SVG las figuras, los símbolos y las tablas. Los generadores solo guardan los datos.
- `js/historial.js`: tipo de cada nota, corte orientativo del aprobado y resúmenes.
- `sw.js`: hace que salga siempre la última versión y guarda una copia para abrir la página sin conexión. Solo afecta a esta carpeta.
- `js/codigo.js`: el código personal (nombre, apellido y cuatro cifras), que también puede venir en la dirección: `psicotecnicos/#lucia-perez-4827`.
- `js/sincronizar.js` junta las notas de varios dispositivos y `js/nube.js` es lo único que habla con Firebase. Usa la rama `psicotecnicos` de la base de datos.
- `firebase/`: las librerías de Firebase y los datos del proyecto. Se descargan solo si se usa el código personal.
- `js/pruebas.js` prepara y corrige, `js/nota.js` tiene la fórmula, `js/pantallas.js` el HTML y `js/estado.js` lo que recuerda el navegador.

Para añadir un entrenamiento: su generador y una línea en `js/entrenamiento/indice.js`. Después, pasar las pruebas:

    node --test 'psicotecnicos/pruebas/*.test.mjs'

## Probarlo en local

No hay que compilar nada, pero los módulos necesitan un servidor:

    npx serve

Usa la base de datos real. Si el acceso falla, hay que añadir `localhost` en Firebase, en Authentication > Settings > Authorized domains.

Si cambia `reglas-firebase.json`, hay que pegarlo a mano en Firebase, en Realtime Database > Reglas.
