# Sonido y FX de Isla Cero

## Inventario

- `Free Fantasy SFX Pack By TomMusic/OGG Files/`: 183 efectos y 21 ambientes en OGG. Las copias WAV del mismo paquete se conservan localmente, pero `.gitignore` las excluye del proyecto.
- `RPG Sound Pack/`: 96 efectos WAV. Las notas del autor de TomMusic están en `Free Fantasy SFX Pack By TomMusic/ReadMe.txt`.

`js/23-audio-world.js` conecta 105 referencias de efectos y 18 rutas de ambiente. `tests/audio-assets.test.mjs` comprueba que cada ruta usada existe. El primer gesto del jugador habilita la reproducción en el navegador.

## Integración actual

- Los pasos del jugador se activan después de moverlo, según tierra, pavimento, madera o agua. Puertas, inventario, dinero, combate y algunas interacciones usan efectos puntuales.
- Costa, bosque e interiores usan un ambiente continuo que cambia con la hora y el clima. La lluvia y la tormenta forman parte de ese ambiente; no se disparan cada segundo como efectos nuevos.
- Abanicos, aire acondicionado y nevera colocados en la vivienda mantienen un bucle mientras estén encendidos y haya electricidad. Al salir, apagar el aparato o perder luz, el bucle se detiene.
- El ambiente de cada zona usa el bucle continuo. Los efectos de criaturas, golpes y herramientas no se disparan al azar por distrito o al entrar en un negocio; quedan ligados a acciones concretas.

## Pendiente de recursos adecuados

La biblioteca disponible es principalmente fantástica. Los motores, bocinas, sirenas, tráfico, disparos y voces todavía usan efectos provisionales. Conviene reemplazarlos por grabaciones urbanas y caribeñas apropiadas antes de ajustar su mezcla final. También faltan ambientes propios de ciudad e industria; el fondo actual procede del paquete de TomMusic.
