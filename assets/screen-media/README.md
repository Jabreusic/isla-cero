# Pantallas de Isla Cero
Animaciones originales sin audio ni recursos externos, 160×90 y cuatro segundos por bucle: película caribeña, noticias, deportes, novela y clima. Son programas ficticios; el clima y los marcadores no son telemetría del juego.

Los GIF sirven para previsualizar y editar. El motor Three.js usa los mismos fotogramas en un atlas WebP, cargado al encender la primera pantalla visible. Solo se actualizan las coordenadas de textura, a 8 FPS. El atlas se guarda para uso offline después de la primera reproducción en línea en una instalación ya controlada por el service worker.

Para regenerar: `python tools/generate-screen-media.py` con Pillow 13, desde la raíz. Prueba local: `node --test tests/screen-media.test.mjs`. En el juego, entra a la Sala de Proyección; en casa, usa la Smart TV CERO para cambiar de canal o apagarla.
