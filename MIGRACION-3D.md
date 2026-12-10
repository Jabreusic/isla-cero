# Migración del mundo de Isla Cero a 3D

## Estado técnico

El juego principal usa Canvas 2D (`js/07-render.js` y `js/08-main.js`). Su modo de terreno por celdas (`WORLD3D_MODE`) proyecta geometría con el renderizador actual. La vista piloto Three.js se activa solo en Barrio Sur; `ciudad-3d.html` es otro experimento independiente y no comparte el estado de la partida.

La fuente actual para construcciones nuevas es `WSD` (`js/27-spatial-director.js`): registra edificios, distritos, parcelas, huellas de 2 m, reservas, accesos y contadores. `PROC_WORLD` (`js/52-procedural-world.js`) solicita los edificios mediante `WSD.requestBuild`. El juego guarda su estado en `localStorage` bajo `islacero2`; los identificadores de edificios y parcelas ya aparecen en ese estado.

## Primera garantía aplicada

`requestBuild` conserva la reserva hasta que la comprobación posterior del edificio termina. Si falla, restaura el estado de las parcelas afectadas, retira el edificio creado y deja la reserva disponible para corregir o reintentar la obra. La validación rechaza un ID de reserva inexistente o asignado a otra huella. Las pruebas están en `tests/spatial-build-transaction.test.mjs`.

`WSD.VOLUME` permite consultar celdas `(x, y, z)` sin guardar una segunda copia del territorio. Usa los 2 m horizontales de la cuadrícula vigente, niveles verticales de 1 m e identificadores de sector de 32 m. Su consulta devuelve parcela, dueño registrado, edificios que intersectan ese nivel, reservas y tipo de superficie. `WSD.GRID.inspectAt` expone este resultado al inspector del Sandbox, donde se puede elegir la altura Y. La elevación todavía no interviene en la autorización de obras: la consulta 3D es de lectura hasta que las reglas de suelo elevado, puentes y subsuelo estén completas.

Las parcelas personalizadas pueden declarar `owner`. El director rechaza una obra de otra persona sobre esa parcela y conserva la titularidad después de demoler el edificio. Las parcelas antiguas sin dueño explícito mantienen su comportamiento previo.

## Vista piloto de Barrio Sur

`js/59-pilot-3d-source.js` expone una lectura del mundo existente a `js/60-pilot-3d.mjs`. La vista toma edificios de `WSD.entities`, posiciones de `pl`, `NP` y `VH`, carreteras y aceras del director espacial, y la hora de `S`. No crea NPC, propiedades ni edificios. Three.js 0.187.0 está empaquetado localmente en `vendor/three/package/build`, junto con su licencia.

La vista piloto se carga solo en el Sandbox o con `index.html?pilot3d=1` servido localmente. En esas sesiones, F5 alterna renderizadores y F6 cambia entre cámara de seguimiento y cámara superior. No hay control 3D en la interfaz normal del jugador y la partida normal no descarga Three.js. La simulación continúa en el bucle actual. El piloto se apaga al salir de Barrio Sur o entrar en un interior, donde todavía se usa la vista clásica. El objetivo de esta fase es comprobar que ambas vistas leen la misma partida, no dar por migrados interiores, desniveles ni todos los distritos.

La cámara de seguimiento usa el eje frontal del juego: se sitúa detrás del protagonista y mira hacia el fondo de la calle. El protagonista y los NPC se dibujan con la función `sprite` original, se convierten en texturas transparentes y se presentan como cartones 2D orientados a la cámara. Sus poses, ropa y rasgos siguen saliendo de los datos existentes; la vista limita la actualización de texturas a personajes cercanos.

## Secuencia de integración

1. **Contrato territorial:** ampliar la consulta `(x, y, z)` existente con registros de terreno y reservas para subsuelo, espacio aéreo y niveles interiores. Mantener las posiciones decimales de NPC y vehículos. Versionar la migración de `S.spatial` y conservar los ID persistentes.
2. **Autoridad única:** hacer que toda creación, ampliación y demolición pase por una transacción de `WSD`. La parcela completa, incluidos jardines, entradas, servicios y espacio reservado, debe bloquear obras ajenas. Validar antes de alterar `B`, colisionadores, interiores o el guardado.
3. **Adaptador de escena:** leer las entidades aprobadas por `WSD`, el terreno y los estados existentes para construir mallas. El adaptador no debe asignar parcelas ni cambiar coordenadas lógicas. Integrar Three.js con una copia local del módulo para que `index.html` siga funcionando sin conexión; medir tamaño, memoria y compatibilidad móvil antes de hacerlo predeterminado.
4. **Distrito piloto:** renderizar Barrio Sur desde el estado actual, conservando el interruptor F4 y el modo anterior. Probar entradas, interiores, NPC, vehículos, colisiones, servicios y guardado con la misma partida en ambas vistas.
5. **Escalado:** incorporar sectores, instancias y niveles de detalle después de medir el distrito piloto. La simulación distante debe seguir actualizándose mediante `js/44-world-activity.js`, aunque no haya mallas cargadas.

La migración de los demás distritos queda condicionada a que el piloto conserve los ID, los accesos y la persistencia, y a que sus pruebas de navegación y rendimiento pasen en escritorio y móvil.
