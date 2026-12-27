# Guía para agentes

Lee antes el [README](README.md): explica qué hace cada archivo y cómo pasar las pruebas. Aquí solo está lo que no se ve en el código.

## Publicar

- Enviar `main` a GitHub publica la web al momento (GitHub Pages). No hagas commit ni push si no te lo piden.
- El repositorio es público: no subas los PDF de academia ni nada privado.
- No cambies la dirección de la página (repositorio y carpeta): las notas se guardan en cada navegador por dirección.
- `psicotecnicos/sw.js` evita la caché de diez minutos de GitHub Pages. No lo muevas ni lo borres sin más: seguiría activo en los móviles que ya lo tienen.
- `reglas-firebase.json` no se publica solo: hay que pegarlo a mano en Firebase. Si lo cambias, avisa.
- En local se usa la base de datos real. Si creas un código de prueba, borra sus notas al acabar.

## Lo que más importa

- La respuesta correcta tiene que ser segura siempre, aunque el ejercicio sea inventado.

## Estilo

- Todo en español: código, comentarios, textos y commits.
- JavaScript sin compilar y sin dependencias. No añadas ninguna sin preguntar.
- Primero se diseña para el móvil.

## Antes de dar algo por hecho

- Pasa las pruebas: `node --test 'psicotecnicos/pruebas/*.test.mjs'`
- Las pruebas no abren la página. Si la tocas, pruébala en el navegador.
- Si cambia cómo está montado el proyecto, actualiza el README y esta guía.
