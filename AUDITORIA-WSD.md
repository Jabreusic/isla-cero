# Auditoria de dependencias espaciales WSD

## Clasificacion

| Modulo | Estado | Observacion |
|---|---|---|
| `js/27-spatial-director.js` | Migrada | Autoridad central de distritos, parcelas, edificios, vias, aceras, topologia, infraestructura y direcciones. |
| `js/28-world-expansion.js` | Parcialmente migrada | Las regiones se registran en WSD y las vias regionales pasan por `WSD.registerRoad`; conserva listas regionales como catalogo de expansion. |
| `js/22-vehicles-world.js` | Parcialmente migrada | `roadAt()` consulta WSD primero. `ROAD_SEGMENTS` sigue existiendo para la seleccion de simulacion de flota y debe dejar de ser geografia independiente. |
| `js/07-render.js` | Heredada | Pintado Mode 7 y listas interiores visuales pueden dibujar superficies distintas si no se deriva de WSD. |
| `js/48-world-3d-grid-textures.js` | Heredada | Genera patrones visuales, no geometria; debe clasificarse como textura derivada, no fuente territorial. |
| `js/59-pilot-3d-source.js` | Migrada | Obtiene vias y aceras mediante WSD para el mundo piloto. |
| `js/60-pilot-3d.mjs` / `60-pilot-3d-details.mjs` | Parcialmente migrada | Consumen el mundo del piloto; detalles ambientales todavia realizan consultas locales para calles/aceras. |
| `js/32-npc-mind.js` | Parcialmente migrada | Los destinos usan edificios reales, pero resolucion de lugares todavia combina listas semanticas con posiciones; ya incorpora direccion WSD cuando existe entidad. |
| `js/30-infra-economy.js` | Parcialmente migrada | Electricidad, agua y telecom incorporan estados WSD para propiedades/conexiones; los estados globales de red siguen siendo simulacion economica valida. |
| `js/65-animalia.js` | Heredada | Usa distrito y edificios locales; debe migrar ocupacion de superficies y rutas animales a WSD. |
| `js/71-narrative-director.js` | Parcialmente migrada | Recibe hechos emergentes; los destinos narrativos deben resolver direccion y coordenadas WSD. |
| `js/50-grid-world.js` | Incompatible | Es laboratorio antiguo con un segundo catalogo de calles y lotes; no debe usarse para crear territorio jugable. |
| `js/51-property-grid-system.js` | Incompatible | Sistema experimental independiente con calles propias; conserva funcionamiento de laboratorio, no autoridad del mundo. |

## Auditoría transversal del motor

La clasificación indica quién produce actualmente la representación o el comportamiento, no si existe una malla Three.js. «Dependiente de adaptadores» significa que se copian o reinterpretan datos de la simulación/renderer previo. «Nativo 3D» requiere consumir el contrato espacial vigente sin reconstruir el mundo antiguo. La lógica económica, social y de necesidades se conserva si no depende del renderer.

| Dominio / archivos | Clasificación | Simulación reutilizable | Dependencia heredada y riesgo | Prioridad |
|---|---|---|---|---|
| Territorio: `js/27-spatial-director.js` | Parcialmente migrado | Parcelas, edificios, direcciones, reservas, redes, topología, índice y mutaciones WSD | Es autoridad de construcción y consulta, pero la población inicial todavía se importa de `B`/`FLOORS`; el volumen Y no autoriza aún obras elevadas | P0 |
| Expansión y editor: `js/28-world-expansion.js`, `js/35-world-sandbox.js`, `js/72-interior-editor.js` | Dependientes de adaptadores | Reglas de expansión, herramientas y edición | Persisten estructuras/listas regionales y editor 2D; riesgo de actualizar la vista sin transacción territorial WSD | P1 |
| Edificios: `js/02-world.js`, `js/04-floors.js`, `js/21-interior-world.js` | Dependientes de adaptadores | Horarios, callbacks de objetos, acceso a servicios, estado de habitaciones | `B[].int.st`, `FLOORS` y sus coordenadas siguen siendo contratos de juego fuente; WSD los registra como una segunda colección | P0 |
| Mobiliario/modelos: `js/31-objects-3d.js`, `js/36-*-models.js`, `js/37-model-editor-runtime.js`, `js/38-model-editor.js`, `js/64-surface-tables.js` | Parcialmente migrado | Interacciones, inventarios y estado funcional de los muebles | Catálogo visual/modelos y geometría física no comparten todavía un descriptor tipado único; varios muebles heredan dimensiones/claves del mundo 2D | P0 |
| Personajes/NPC: `js/24-npc-coherence.js`, `js/32-npc-mind.js`, `js/39-npc-settlements.js`, `js/40-npc-transport.js`, `js/41-npc-public-services.js`, `js/62-strategic-npc-director.js` | Dependientes de adaptadores | Identidad, necesidades, ocupaciones, decisiones, horarios y economía | Movimiento y colisiones existentes continúan siendo X/Z; la malla no demuestra navegación 3D | P1 |
| Movilidad/render de actores: `js/58-npc-public-transit.js`, `js/73-npc-spatial-mobility.js`, `js/73-global-character-renderer.mjs` | Parcialmente migrado / dependiente de adaptadores | Tránsito y simulación de NPC permanecen fuera del renderer | WSD ya recibe consultas/rutas en la movilidad nueva; el renderer global compone tarjetas 2D en Three.js y no sustituye oclusión ni colisión | P1 |
| Vehículos: `js/22-vehicles-world.js`, `js/36-vehicle-models.js`, `js/60-pilot-3d-vehicles.mjs` | Dependientes de adaptadores | Flota, estado, conducción y tránsito | `ROAD_SEGMENTS` coexiste con vías WSD y las posiciones/orientaciones vienen de la simulación; riesgo de geografía duplicada | P0 |
| Vías/terreno: `js/07-render.js`, `js/48-world-3d-grid-textures.js`, `js/59-pilot-3d-source.js`, `js/60-pilot-3d-terrain.mjs` | Dependientes de adaptadores | WSD aporta vías/aceras al piloto | El suelo del piloto aún rasteriza una textura derivada del canvas/Mode 7; la elevación visual no tiene pendiente, física ni colisión correspondientes | P0 |
| Colisión/navegación: `js/02-world.js`, `js/27-spatial-director.js`, `js/32-npc-mind.js`, `js/73-npc-spatial-mobility.js` | Parcialmente migrado | Reglas de ruta/ocupación se pueden conservar | Rectángulos X/Z y rutas locales no equivalen a volúmenes 3D; falta contrato común jugador/NPC/vehículo/puerta/planta | P0 |
| Interacción: `js/06-ui.js`, `js/74-contextual-interactions.mjs`, `js/75-contextual-interaction-runtime.mjs` | Dependiente de adaptadores | Los callbacks actuales siguen realizando operaciones económicas y de necesidades | El registro nuevo obtiene entidades por `ISLA_LEGACY_INTERACTION`; las acciones todavía llaman a `act()`/`show()` heredados. La oclusión en plantas bajas no es equivalente a una consulta volumétrica | P0 |
| Cámara/render: `js/07-render.js`, `js/08-main.js`, `js/59-pilot-3d-source.js`, `js/60-pilot-3d*.mjs` | Adaptador + renderer 3D nativo de presentación | El bucle y estado del juego permanecen en el motor principal | Three.js del piloto es una vista de Barrio Sur, no propietario del mundo ni del estado; varios fallbacks vuelven a Canvas/Mode 7 | P1 |
| Iluminación/animación: `js/03-systems.js`, `js/25-combat-weapons.js`, `js/60-pilot-3d-atmosphere.mjs`, `js/60-pilot-3d-character-visuals.mjs`, `js/61-pilot-protagonist.mjs` | Dependiente de adaptadores | Tiempo, acciones y poses del juego se pueden reutilizar | Iluminación Three.js sólo visual; la mayoría de los actores conservan animación/sprite 2D rasterizado | P2 |
| Mutaciones/infraestructura: `js/27-spatial-director.js`, `js/28-world-expansion.js`, `js/30-infra-economy.js`, `js/67-patrimonio-vivo.js` | Parcialmente migrado | Economía, suministros, historia y estados persistentes | WSD registra parcelas/obras y servicios, pero no todos los muebles y cambios de actividad pasan por el mismo ciclo de mutación | P0 |
| Laboratorios: `js/50-grid-world.js`, `js/51-property-grid-system.js`, `js/alcarrizos-*.js`, `ciudad-3d.html` | Obsoleto para producción / pendiente de rediseño | Algunos escenarios conservan valor de prueba | No usar sus catálogos de calles, solares ni estado como autoridad del mundo jugable | P2 |

### Fuente espacial: diagnóstico y límites actuales

- `WSD` ya centraliza el registro de territorio, edificios, parcelas, puertas, interiores, superficies, infraestructuras y rutas consultables. Construcciones procedurales nuevas ya usan transacciones WSD.
- La inicialización de edificios/interiores todavía convierte `B` y `FLOORS` a `WSD.INT`; el renderer piloto vuelve a consultar esas estructuras para obtener el detalle y las acciones. Por tanto hay duplicación/derivación, no una fuente espacial única consumida de extremo a extremo.
- La textura del terreno de Three.js proviene de `ISLA_GROUND_TEXTURE_DATA`, horneada por el renderer anterior. Es dependencia exclusivamente visual, pero impide desactivar ese renderer sin sustituir el terreno.
- Los objetos de `WSD.INT` heredan dimensiones y tipo de `int.st`/`FLOORS`; soporte/altura y accesos no están suficientemente normalizados para certificar muebles flotantes/enterrados o interacción volumétrica.
- WSD dispone de auditoría de solapamiento, muros y dimensiones básicas; no informa actualmente de vacíos semánticos, falta de muebles obligatorios, zonas de paso, acceso vertical, soporte/altura, puertas obstruidas para todo el contenido, ni oclusión real entre plantas. Un resultado sin conflictos no certifica un interior funcional.
- La prueba de integración existente exige al menos 100 interiores, 400 objetos y cero conflictos según las comprobaciones actuales de `WSD.INT.auditAllInteriors()`. No constituye el catálogo semántico solicitado ni valida todos los defectos espaciales de la lista.

### Piloto: Barbería Corte Cero

Edificio existente: `barber`, en `js/02-world.js`; local de 7 × 5,2 m. El sillón reutiliza el modelo `barber-chair` de 1 × 1,15 × 1 m y el servicio existente `barberDlg()`, con apariencia/cobro persistidos por los sistemas del juego. El establecimiento abre de 08:00 a 21:00; el servicio sigue siendo simulación heredada reutilizada.

La auditoría detectó que el runtime contextual no incluía `inBld.int.st`: el mueble era visible en la vista 3D pero no seleccionable desde el interior. Se incorporó su descubrimiento como candidato por proximidad, se respetan puntos/zonas de acceso declarados y se acotó el radio por defecto a 1,35 m. La acción apunta al objeto original para preservar el callback de barbería; no crea una segunda implementación del servicio. La revisión visual halló que el sillón se había declarado como una pieza de 3,4 × 0,9 m pese a existir un modelo de silla de 1 × 1,15 m. Se corrigieron huella y posición para despejar la circulación y evitar que el protagonista lo cubriera desde la cámara de seguimiento; se conservó el ID lógico y el callback.

**Aceptación alcanzada:** descubrimiento desde interior de planta baja, etiqueta/identidad del mueble, coherencia del ID, dimensiones de modelo/colisión alineadas y despacho del callback. En navegador se verificó tras recargar la partida desechable: sillón visible y separado del protagonista, selección por proximidad y apertura del menú de barbería sin ejecutar una compra. Cubierto por `tests/contextual-interior-integration.test.mjs`.

**Validación de navegador en origen desechable:** el juego cargó con Three.js r187; se accedió a `barber` a las 08:00, se seleccionó «Sillón de Barbería» desde proximidad y el botón contextual abrió el panel comercial «Barbería Corte Cero» con sus acciones actuales. No se ejecutó una compra ni se cambió la apariencia. F7 + giro de cámara cambió el encuadre orbital sin abrir un diálogo ni ejecutar el objetivo seleccionado. Se capturaron la escena exterior 3D, la vista clásica equivalente y dos ángulos del interior; son capturas de inspección en la sesión, no PNG versionados. El segundo ángulo deja ver el local completo, pero revela que el protagonista y el sillón se solapan parcialmente en proyección y que el corte de paredes/cubierta requiere revisión artística.

**Pendiente antes de certificar el piloto end-to-end:** comprobar una compra/servicio y guardar/cargar `S.look`; validar colisión y línea de visión interior contra paredes; comprobar interacción NPC y concurrencia; revisar la distribución semántica/accesibilidad desde más ángulos. No se midió rendimiento en Android ni se verificó persistencia del servicio. Por tanto no se declara completada la migración del local.

### Inventario de migración priorizado

| Prioridad | Archivos/grupo | Trabajo requerido | Riesgo de migración |
|---|---|---|---|
| P0 | `27`, `02`, `04`, `21`, `36-*`, `64` | Contrato espacial versionado para edificio/planta/habitación/puerta/objeto/acceso/volumen; adaptar `B` y `FLOORS` como entrada transitoria única, no segunda autoridad | Cambios de unidades, rotaciones, IDs y save de partidas existentes |
| P0 | `06`, `74`, `75`, `60-pilot-3d-interior.mjs` | Llevar selección y oclusión a puntos 3D del contrato WSD; mantener IDs y callbacks durante el puente | Interacciones a través de muros, entre plantas o en posiciones imposibles |
| P0 | `22`, `28`, `27`, `59`, `60-pilot-3d-source.js` | Derivar geometría de vías, navegación y colisión de WSD; retirar listas geométricas paralelas sólo después de equivalencia | Desincronización de tráfico, expansión y rutas guardadas |
| P1 | `32`, `39`–`41`, `58`, `73-npc-spatial-mobility.js` | Consumir nodos/accesos WSD para jugadores y NPC con permisos y ocupación | Congestión, cambios de habitación, IA inactiva y costes de búsqueda |
| P1 | `31`, `36-*`, `37`, `38`, `64` | Registro de descriptor nativo separado de instancia persistente; dimensiones, anclaje, materiales, colisión, acceso y funciones | Instancias con estado visual compartido o geometría distinta de la colisión |
| P1 | `59`, `60-pilot-3d*.mjs`, `07`, `48` | Sustituir textura rasterizada heredada por terreno derivado de datos WSD antes de retirar Mode 7 | Divergencia visual, carga en Android y pérdida de suelo al apagar legacy |
| P2 | `03`, `25`, `61`, `73-global-character-renderer.mjs` | Migrar presentación/animaciones sin mover reglas de simulación al renderer | Regresiones de fidelidad, oclusión y rendimiento móvil |
| P2 | `50`, `51`, `alcarrizos-*.js`, `ciudad-3d.html` | Marcar laboratorios como no productivos; extraer pruebas útiles o aislarlos del save territorial | Contaminación de datos territoriales y falsa cobertura de migración |

### Métricas y estado de salida de esta fase inicial

- **Migración nativa 3D completa y verificada:** 0% certificada para las entidades existentes; esto no significa que no haya presentación Three.js. No se cuenta una malla visible como migración completa.
- **Edificios/interiores auditados automáticamente:** al menos 100 interiores y 400 objetos bajo la prueba de integración existente. No hay aún un catálogo semántico descargable edificio por edificio.
- **Interiores reorganizados / objetos migrados end-to-end:** 0 certificados en esta fase. El sillón de barbería se hizo seleccionable en el contexto 3D, pero conserva render/colisión/estado/adaptadores heredados y no satisface el criterio estricto de migración.
- **Dependencias heredadas principales:** Canvas/Mode 7 para hornear el suelo; `B`/`FLOORS` como fuentes iniciales de construcción y muebles; `ISLA_LEGACY_INTERACTION` + `act()`/`show()`; colisión y navegación X/Z; `ROAD_SEGMENTS`.
- **Pruebas de esta implementación:** 42 pruebas dirigidas pasan: interacción contextual, huella/modelo de la barbería, inventario WSD de interiores, coherencia interior y variantes de modelos. La auditoría WSD existente reporta cero conflictos según las comprobaciones que implementa.
- **Regresiones/rendimiento/capturas:** navegador local verificado en escritorio con recarga y partida desechable; capturas de la barbería antes/después del ajuste y de cámara orbital se mostraron durante la sesión, pero no se guardaron PNG en el repositorio. No se midió rendimiento; faltan Android, carga/guardado de servicio y recorrido visual multiángulo completo. Sin esos datos no se certifica rendimiento ni compatibilidad visual.

## Reglas

- No se permite que un sistema trate una posicion como calle si WSD no la reconoce.
- Las listas locales solo pueden representar simulacion, semantica o rendering derivado, nunca geometria territorial independiente.
- Toda via modificada debe reconstruir topologia, redes, indice espacial y caché de rutas.
- Toda construccion, expansion o demolicion debe notificar una mutacion WSD.
- Las direcciones no reemplazan coordenadas ni geometria: enlazan propiedad, calle, parcela, edificio y acceso.
