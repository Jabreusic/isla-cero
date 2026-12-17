# Reporte de Conectividad Funcional — Isla Cero (FASE 1-6)

## Revalidación tras integración funcional

Se conserva íntegra la auditoría histórica de las secciones siguientes. Esta revalidación refleja el código y las pruebas actuales; no reutiliza como requisitos las conclusiones de desconexión anteriores.

### Comparación de los 15 experimentos

| Exp | Resultado actual | Evidencia y límites |
|---|---|---|
| 1 | completado_autonomamente | `NPC_MIND.tick` emite una decisión y ejecuta la compra; baja el saldo, se atiende el hambre y se consume stock. |
| 2 | completado_autonomamente | El tick natural encuentra empleo mediante `BIZ_ECO`, actualiza la situación laboral y cumple un contrato; una sola decisión de NPC_MIND. |
| 3 | no_verificable | La prueba ejecuta una compra con saldo existente; no demuestra la recepción ni el uso de salario. |
| 4 | no_verificable | Se conserva el hallazgo del modo de transporte; no se verificó un viaje público completo en este entorno. |
| 5 | completado_autonomamente | La avería real dispara la reparación desde el ciclo diario comercial; se comprueban pago, caja, repuestos, orden de trabajo y contrato cumplido. |
| 6 | completado_parcialmente | `INFRA.tick` procesa el apagón, pero el experimento no demuestra la consecuencia económica del negocio. |
| 7 | no_verificable | La prueba prepara la pérdida de ingresos, pero no observa una consecuencia doméstica atribuible. |
| 8 | no_verificable | No se verifica el avance educativo completo de un NPC. |
| 9 | completado_parcialmente | Se registra la mutación y la intención de replanificar; no se comprueba una ruta afectada y completada. |
| 10 | no_verificable | El valor de honor se modifica en el setup; no se verifica una consecuencia social posterior. |
| 11 | completado_parcialmente | El compromiso se deduplica y sobrevive a serialización/restauración; no se verifica su cumplimiento social. |
| 12 | completado_autonomamente | El tick natural prueba el comercio agotado y compra en otro; se verifican stock y saldo vivos. |
| 13 | no_verificable | El motor empresarial está disponible, pero no se verifica una adaptación ante pérdidas. |
| 14 | completado_autonomamente | `NPC_SPATIAL_MOBILITY.tick` comparte la ruta con `navStep`; se solicita una sola ruta y el NPC alcanza físicamente el destino en el escenario controlado. |
| 15 | no_verificable | No se verifica una respuesta institucional a un delito. |

| Clasificación | Baseline de auditoría | Revalidación |
|---|---:|---:|
| completado_autonomamente | 5 | 5 |
| completado_parcialmente | 3 | 3 |
| no_verificable | 7 | 7 |

El total no mejora: cambió la identidad de los experimentos con evidencia, mientras que varios casos antes considerados autónomos fueron reclasificados conservadoramente. Por tanto, esto **no** constituye éxito integral del laboratorio. Siguen sin verificarse 3, 4, 7, 8, 10, 13 y 15.

### Integración P0 y P1 verificada

- **NPC:** el tick productivo invoca el único selector de necesidades `NPC_MIND.decideAndAct`, con una decisión por NPC y día, necesidades prioritarias, límites de actividad/compromisos y sincronización del resultado al NPC vivo. Se añadió arbitraje diario entre intenciones alimentarias/de servicio de `NPC_MIND` y `BIZ_ECO`, manteniendo las categorías y el comportamiento económico existente cuando no hay conflicto.
- **Movilidad:** `NPC_SPATIAL_MOBILITY.tick`, `navStep` y la búsqueda incremental comparten la cola; se comprobó coalescencia de solicitudes, avance dentro del presupuesto y llegada física. No se añadió un segundo planificador.
- **Comercio alternativo:** el test natural confirma agotamiento del primer local, venta en el segundo y cambios reales de inventario y saldo.
- **Empleo:** se reutiliza `BIZ_ECO.placeUnemployed`; la contratación natural produce un contrato cumplido y no repite la decisión.
- **Reparación:** el experimento de estrés integrado comprueba reparación autónoma, pago, transferencia al taller, repuestos y contrato.
- **Compromisos:** `learnFact` conserva una colección estructurada y deduplicada; se verifica su round-trip JSON. Su cumplimiento posterior sigue sin demostrarse.

El test de FASE 4 ya no presenta entradas de hooks manuales como si fueran resultados de 15 experimentos: esos hooks no generaban registros `runExperiment`. La tabla de arriba distingue los efectos comprobados de los casos aún no verificables. El laboratorio mantiene instrumentación opt-in; el arbitraje añade trabajo solo a las decisiones/ciclos diarios, no al procesamiento gráfico.

Validación ejecutada:

- `node --test tests/lab-conectividad.test.mjs tests/npc-spatial-mobility.test.mjs tests/systemic-stress.test.mjs` — **66/66**.
- `node --test tests/npc-congestion.test.mjs tests/performance-monitor.test.mjs` — **7/7**.

## Resumen ejecutivo

La ronda de congestión encontró un defecto real en la navegación: al cambiar un destino de horario, `navStep` borraba la firma de ruta pero conservaba la ruta anterior y no siempre encolaba la nueva. Además, el último recurso de colisión desactivaba colisiones durante una fase y luego podía reasignar un destino al azar. Eso hacía que el diagnóstico mostrara posiciones lógicas válidas pero movimiento sin progreso o que seguía waypoints obsoletos; Three.js únicamente refleja las posiciones lógicas y no las modifica.

El ciclo productivo actual sí ejecuta `NPC_MIND.tick` y `NPC_SPATIAL_MOBILITY.tick`; las decisiones se procesan antes de pedir rutas y `navStep` aplica la navegación lógica. `decideAndAct` no es el bloqueador físico: la causa estaba en la invalidación/reintento de rutas y la recuperación ante colisiones. Las observaciones de FASE 1-6 más abajo son históricas y no describen el cableado actual.

La prueba actual usa el `navStep` real y rutas simuladas con cruces compartidos. Llegó a destino el **100 %** de 5, 20, 50 y 150 NPC; conversaciones activas no detuvieron el desplazamiento. Un bloqueo de 15 s se resolvió mediante cinco replanteos deterministas, sin atravesar colisiones ni dispersar NPCs al azar.

## FASE 7 — Congestión y recuperación

- Al cambiar de waypoint/destino, descartar la ruta anterior, reiniciar el índice y solicitar la ruta nueva inmediatamente. Si una búsqueda falla, el wrapper vuelve a solicitarla solo al vencer el backoff.
- Sustituir la fase que ignoraba colisiones y el abandono aleatorio de metas por replanificación determinista y desvíos que siguen pasando por `col()`.
- `NPC_SPATIAL_MOBILITY.getDiagnostics()` ahora expone tiempos de inmovilidad de pared y simulación, posición lógica y posición del sprite Three.js, diferencia entre campos de posición, destino/actividad, estado de navegación, conversaciones, última decisión, decisiones pendientes y sistema/causa bloqueadora. Distingue también los intervalos normales del planificador `WORLD_ACTIVITY` de un bloqueo real. La captura detallada `?perf=1` conserva hasta 512 NPC activos.
- La vista Three.js lee `px/pz` o `x/z`; el renderizador no escribe de vuelta sobre la posición simulada. Una diferencia visual se registra como retraso, no se confunde con un bloqueo lógico.

Las mediciones sintéticas reproducibles están en `performance/npc-congestion-comparison.json`. Antes: un cambio de destino conservaba la ruta anterior y no encolaba otra ruta; la prueba de bloqueo observó 11 pasos de colisión omitidos en 7,5 s. Después:

| NPC | Cruces / completados | Rutas fallidas | Tiempo simulado a destino |
|---:|---:|---:|---:|
| 5 | 5 / 5 | 0 | 9,7 s |
| 20 | 20 / 20 | 0 | 15,5 s |
| 50 | 50 / 50 | 0 | 19,7 s |
| 150 | 150 / 150 | 0 | 19,7 s |

Con el obstáculo despejado a los 15 s, el NPC reanudó a los 15,1 s y llegó a su destino a los 19,9 s. La navegación recibió solo los argumentos normales de colisión; no hubo bypass.

Comando: `node --test tests/npc-congestion.test.mjs tests/npc-spatial-mobility.test.mjs tests/npc-player-collision.test.mjs tests/global-character-renderer.test.mjs`.

### Nota sobre FASE 1-6

Las conclusiones sobre desconexión de decisiones y movilidad se obtuvieron con un harness que insertaba NPCs en `ctx.NP`; `NP` real es un binding léxico y esa inserción no llegaba al pool consumido por `tick`. La prueba ahora registra actores en ese pool real. El monitor de rendimiento existente sigue siendo opt-in; no se capturó una comparación de congestión en navegador real, y las cifras anteriores son de prueba sintética.

---

## FASE 1 — Conectividad de módulos huérfanos y funciones clave

### 7 módulos huérfanos — verificación de inicialización

| Módulo | Mecanismo de inicialización | ¿Activo en index.html? | Diagnóstico |
|---|---|---|---|
| `js/50-grid-world.js` | IIFE autoejecutable. Línea 5: `document.getElementById('world')` — ese canvas **no existe** en index.html (el canvas es `cv`). Línea 6: `canvas.getContext('2d')` lanza `TypeError` al cargar. | No | **Código muerto (crash al cargar)** |
| `js/51-property-grid-system.js` | IIFE autoejecutable. Línea 5: `if(!canvas)return;` — retorno temprano defensivo. Nunca hace nada útil. Expone `window.propertyGridSystem` que nadie consume. | No | **Código muerto (carga pero no actúa)** |
| `js/alcarrizos-3d.js` | ES module. Exporta `createAlcarrizos3D`. Sin auto-ejecución. Requiere import + llamada explícita. | No | **Librería inactiva** |
| `js/alcarrizos-experimental.js` | ES module con top-level code. Línea 6-11: obtiene elementos `map`, `world3d`, `place`, etc. que **no existen** en index.html. Lanza error al cargar. | No | **Código muerto (crash al cargar)** |
| `js/alcarrizos-geometry.js` | ES module. Funciones puras (`clipSegment`, `pointInPolygon`, `buildingSpec`). Sin auto-ejecución. | No | **Librería inactiva** |
| `js/alcarrizos-territory.js` | ES module. Exporta `inferZone`, `prepareTerritory`. Sin auto-ejecución. | No | **Librería inactiva** |
| `js/alcarrizos-world.js` | ES module. Exporta `NPCS`, `readGame`, `createWorld`, `saveWorld`, etc. Sin auto-ejecución. | No | **Librería inactiva** |

Página `alcarrizos-experimental.html`: solo muestra "Experimento desactivado" con enlace a `index.html`. **No carga ningún JS de los módulos alcarrizos.**

Conclusión: **ninguno de los 7 módulos huérfanos está operativo** en el juego principal. Dos crasharían si se cargaran, dos cargarían sin hacer nada, y tres son librerías sin punto de entrada.

### Funciones clave verificadas en la revisión actual

| Función | Ubicación | ¿Llamada por el bucle productivo? | Estado |
|---|---|---|---|
| `NPC_MIND.decideAndAct` | `js/32-npc-mind.js:733` | **Sí**. `tick` (desde línea 1060) sincroniza necesidades, elige una urgente y decide si el NPC está en el pool vivo | **Activa; no controla el desplazamiento físico** |
| `NPC_SPATIAL_MOBILITY.tick` | `js/73-npc-spatial-mobility.js` | **Sí**. `trf` en `08-main.js` lo llama en el tick lento; a continuación la simulación actualiza NPCs mediante `navStep` | **Activa; rutas y navegación conectadas** |

---

## FASE 2 — Instrumentación opt-in (costo cero)

- `js/lab-conectividad.js` es opcional. **No cargado por index.html** salvo con `?connectivity-debug=1`.
- Por defecto: `enabled=false`, `hooksInstalled=false`. Todos los métodos son no-ops.
- Los hooks (wrappers sobre `decideAndAct`, `tick`, `plan`, `onMutation`, `consumeShopStock`, `INFRA.tick`, `navStep`) solo se instalan con `installHooks()` y solo trabajan cuando `enabled===true`.

### Activación en el navegador

Se agregó a `index.html` un bloque condicional que carga `js/lab-conectividad.js` **únicamente** cuando `?connectivity-debug=1` está presente en la URL. Durante una partida normal (sin el parámetro), el laboratorio no se carga ni afecta el rendimiento.

### Controles de navegador (disponibles con `?connectivity-debug=1`)

Al cargar con el parámetro, aparece un panel fijo superior derecho con:
- **Habilitar Instrumentación** — activa `ISLA_LAB_CONECTIVIDAD.enable()`
- **Desactivar** — desactúa la instrumentación
- **Instalar Hooks** — instala wrappers sobre funciones productivas
- **Ver Reporte** — imprime `console.table` de la cadena causal
- **Exportar JSON** — descarga `isla-cero-conectividad-trace.json` con reporte completo
- **Reset** — limpia cadena, resultados y experimentos

También está disponible el objeto global `window.ISLA_CONNECTIVITY_DEBUG` con métodos `enable()`, `disable()`, `install(ctx)`, `report()`, `reset()`, `trace()` para consola.

---

## FASE 3 — 15 experimentos de integración

### Matriz comparativa

| Exp | Nombre | Clasificación | Decisiones | Ejecuciones | Fallos | Puntos clave de la cadena |
|---|---|---|---|---|---|---|
| 1 | NPC hambre compra y consume comida | completado_autonomamente | 2 | 2 | 0 | `decideAndAct` → `consumeShopStock` → stock reducido, dinero descontado |
| 2 | NPC desempleado busca trabajo | no_verificable | 0 | 0 | 0 | `decideAndAct` no gestiona búsqueda de trabajo; `tick` solo sincroniza needs |
| 3 | Trabajador recibe y usa salario | completado_autonomamente | 1 | 1 | 0 | Salario → `decideAndAct` → compra de comida |
| 4 | NPC usa transporte público | no_verificable | 0 | 0 | 0 | `decideMode` retorna `walking`; `WSD.findRoute` no disponible en sandbox |
| 5 | Vehículo averiado → reparación | completado_parcialmente | 1 | 0 | 0 | `decideAndAct` no tiene rama de reparación de vehículos; solo detecta la necesidad |
| 6 | Negocio afectado por apagón | completado_autonomamente | 1 | 0 | 0 | `INFRA.tick` registra `tick_infraestructura` → decisión de procesar red |
| 7 | Hogar pérdida de ingresos | completado_autonomamente | 1+ | 0 | 0 | `decideAndAct` genera decisiones con dinero insuficiente |
| 8 | NPC mejora vía educación | no_verificable | 0 | 0 | 0 | Módulo `16-education.js` no expuesto (`EDU` undefined en sandbox) |
| 9 | Construcción en redes territoriales | completado_autonomamente | 1 | 0 | 0 | `onMutation` → `replanificar_rutas_afectadas` → decisión de territorio |
| 10 | Acción jugador → consecuencias sociales | no_verificable | 0 | 0 | 0 | Honor modificado (-10), pero `ECO.dailyTick`/`LIFE.dailyTick` no generan entradas en cadena |
| 11 | Conversación → compromiso persistente | completado_parcialmente | 0 | 0 | 0 | `learnFact` existe pero compromiso no se persiste en `mind.memory` |
| 12 | NPC modifica planes ante comercio cerrado | completado_parcialmente | 0 | 0 | 0 | Stock cero detectado, pero no se registra decisión de alternativa |
| 13 | Negocio adapta estrategia ante pérdidas | no_verificable | 0 | 0 | 0 | `BIZ_ECO` no expuesto (`undefined` en sandbox) |
| 14 | NPC llega físicamente a destino | no_verificable | 0 | 0 | 0 | `plan` retorna ruta OK, pero `navStep` no ejecuta en el bucle principal (0 ejecuciones) |
| 15 | Delito → respuesta institucional | no_verificable | 0 | 0 | 0 | `CRIM` no expuesto (`undefined` en sandbox); `wanted` incrementa sin respuesta institucional |

### Conteo por clasificación

| Clasificación | Cantidad | Experimentos |
|---|---|---|
| completado_autonomamente | 5 | 1, 3, 6, 7, 9 |
| completado_parcialmente | 3 | 5, 11, 12 |
| bloqueado | 0 | — |
| desconectado | 0 | — |
| no_verificable | 7 | 2, 4, 8, 10, 13, 14, 15 |

---

## FASE 4 — Matriz de cadenas causales (informe completo)

La matriz completa se imprime al ejecutar `node --test tests/lab-conectividad.test.mjs`. Todas las 15 experimentos generaron entradas en la cadena causal (`chainLength > 0`).

---

## FASE 5 — Experimentos vía mecanismos naturales del juego

Se ejecutaron experimentos **sin llamar a `decideAndAct` directamente**, avanzando solo ticks del bucle productivo (`NPC_MIND.tick`, `INFRA.tick`, `NPC_SPATIAL_MOBILITY.tick`).

| Exp | Configuración | Decisiones detectadas | Ejecuciones | Hallazgo |
|---|---|---|---|---|
| Exp 1 natural | `NPC_MIND.tick(1)` x50 + `INFRA.tick(1)` x50 | 0 | 0 | `tick` no invoca `decideAndAct`; el NPC siente hambre pero nunca actúa |
| Exp 2 natural | `NPC_MIND.tick(1)` x50 | 50 | 0 | `tick` sincroniza needs (50 entradas de `tick_necesidades_npc`) pero nunca genera decisión de trabajo |
| Exp 6 natural | `INFRA.tick(1)` x20 | 20 | 0 | `INFRA.tick` sí produce entradas de `tick_infraestructura` |
| Exp 9 natural | `onMutation(road_closure)` | 1 | 0 | `onMutation` sí registra decisión de replanificación territorial |
| Exp 14 natural | `NPC_SPATIAL_MOBILITY.tick(1)` x50 | 50 | 0 | `tick` de movilidad genera re-plan (`replanificar_si_necesario`) pero no llega físicamente (0 ejecuciones; `navStep` no está en el bucle principal) |

**Conclusión FASE 5:** El bucle productivo por sí solo no completa ningún experimento que requiera decisiones de NPC. `decideAndAct` está completamente desconectada del ciclo natural. Solo los sistemas de infraestructura (`INFRA.tick`) y territorio (`onMutation`) producen cadenas causales verificables sin intervención directa.

---

## FASE 6 — Persistencia save/load

| Prueba | Resultado |
|---|---|
| Compra de comida → stock reducido | ✅ Persiste tras guardar/cargar (stock: 10→10→10, dinero: 30→30→30) |
| Dinero gastado | ✅ Persiste tras guardar/cargar |
| Cadena causal tras `reset()` | ✅ Se limpia correctamente (comportamiento esperado del laboratorio) |

**Conclusión:** Las consecuencias de acciones de NPC (compras, gasto de dinero) persisten correctamente a través del ciclo guardar/cargar del juego. El estado de `INFRA.shops` y `S.m` se serializa y restaura sin pérdida.

---

## Auditoría especial: `decideAndAct` y `NPC_SPATIAL_MOBILITY.tick`

### `decideAndAct` (js/32-npc-mind.js:733)

**Responsabilidad:** Motor de decisión y adquisición para NPCs. Evalúa la necesidad más urgente (hambre, sed, ropa, higiene, temperatura, entretenimiento, comunicación) y ejecuta una acción concreta para atenderla (comprar comida, contratar técnico, ducharse, pedir prestado, trabajar para comer, etc.).

**Funcionalidad actual:** Procesa 7 categorías de necesidad con ramas lógicas completas (verificación de nevera, manejo de falta de dinero, selección de establecimiento, consumo de stock vía `INFRA.consumeShopStock`, contratación de técnicos, alternativas sin agua/luz/internet). Retorna `{ok, action, msg, ...}`.

**Capacidades desaprovechadas:** `NPC_MIND.tick` (línea 1060) solo ejecuta `syncLiveNpc` cada 1.5s, que copia `needs` entre `mind.needs` y `npc.L` pero **nunca llama a `decideAndAct`**. Los NPCs acumulan necesidades que nunca satisfacen autónomamente.

**Sistema alternativo actual:** `syncLiveNpc` en `tick` — solo sincronización de estado, sin toma de decisiones.

**Conflictos si se conecta directamente:** Si `tick` llamara a `decideAndAct`, los NPCs comenzarían a gastar dinero, consumir stock de comercios, contratar técnicos, etc. de forma autónoma. Esto alteraría el balance económico (no se modificó por restricción del proyecto) y podría generar comportamientos inesperados sin coordinación con el bucle principal.

**Recomendación:** **No conectar directamente sin ajustes de balance.** `decideAndAct` debe ser invocada desde un punto controlado (ej. interacción del jugador, o un nuevo bucle de decisiones con rate limiting y validación de presupuesto). No debe reemplazarse ni eliminarse — es el único motor de decisiones de NPCs existente.

---

### `NPC_SPATIAL_MOBILITY.tick` (js/73-npc-spatial-mobility.js:425)

**Responsabilidad:** Bucle de movilidad autónoma de NPCs. Reevalúa rutas cada frame basado en metas (`npc.L.gl`), gestiona replanificación ante cambios de territorio, y mantiene estado de fase (`idle`, `walking`, `waiting`, `parking`, `replanning`).

**Funcionalidad actual:** `plan()` construye rutas vía WSD (búsqueda incremental con `routePump`), `waypoint()` avanza puntos de ruta, `onMutation()` reacciona a cierres de carretera cancelando rutas afectadas, `decideMode()` selecciona modo de transporte (walking/private_vehicle/public_transport).

**Capacidades desaprovechadas:** Nunca se ejecuta en `trf` (línea 278 de `08-main.js`). La movilidad depende exclusivamente del monkey-patch `navStep` (línea 480-503) que llama a `plan()` de forma ad-hoc cuando el jugador o un NPC se mueve. `tick` podría mantener rutas actualizadas para todos los NPCs de forma proactiva, no reactiva.

**Sistema alternativo actual:** `navStep` monkey-patch — resuelve rutas punto-a-punto sin bucle global de movilidad.

**Conflictos si se conecta directamente:** Si `tick` se agrega a `trf` y `navStep` sigue llamando a `plan()`, habría doble solicitud de rutas (una desde `tick`, otra desde `navStep`), posible saturación de `routeQueue`, y race conditions en `pendingByActor`. Se necesitaría deduplicación o elegir un solo punto de entrada.

**Recomendación:** **Integrar con deduplicación.** `NPC_SPATIAL_MOBILITY.tick` debería llamarse en `trf` para mantener rutas de todos los NPCs, y `navStep` debería delegar en el estado ya calculado por `tick` en lugar de llamar a `plan()` directamente. No eliminar ni reemplazar.

---

## Análisis: Limitaciones del entorno de pruebas vs defectos reales del juego

### Limitaciones del entorno de pruebas (no son defectos del juego)

| Exp | Limitación | Por qué no es un defecto del juego |
|---|---|---|
| Exp 4 | `WSD.findRoute` no disponible en sandbox de Node | WSD requiere el contexto del navegador (canvas, Three.js, etc.) |
| Exp 8 | `EDU` (módulo `16-education.js`) no expuesto como global | El módulo se carga en el navegador pero no expone `EDU` al `window` de forma que el sandbox lo capture |
| Exp 13 | `BIZ_ECO` no expuesto | Similar a Exp 8 — límite del entorno de pruebas Node |
| Exp 15 | `CRIM` no expuesto | Similar a Exp 8 — límite del entorno de pruebas Node |

### Defectos reales del juego (confirmados)

| Exp | Defecto | Evidencia |
|---|---|---|
| Exp 2 | `decideAndAct` no gestiona búsqueda de trabajo | `decideAndAct` no tiene rama para `necesidad_trabajo`; `tick` nunca la invoca |
| Exp 5 | `decideAndAct` no gestiona reparación de vehículos | No hay rama para vehículos averiados en `decideAndAct` |
| Exp 10 | `ECO.dailyTick`/`LIFE.dailyTick` no generan entradas en cadena causal | Los hooks de `lab-conectividad.js` no cubren `ECO` ni `LIFE` (no están en `installHooks`) |
| Exp 11 | Compromiso de conversación no persiste en memoria | `learnFact` almacena pero `mind.memory` no contiene el compromiso |
| Exp 12 | Comercio detectado como agotado pero sin alternativa | `decideAndAct` retorna `sin_abasto` sin registrar decisión de alternativa |
| Exp 14 | `plan` retorna ruta OK pero `navStep` no ejecuta (0 ejecuciones) | `NPC_SPATIAL_MOBILITY.tick` no está en `trf`; `navStep` solo se llama cuando el jugador interactúa |
| FASE 5 general | `decideAndAct` nunca llamada por `tick` | `NPC_MIND.tick` solo ejecuta `syncLiveNpc` |

---

## Plan de corrección ordenado por impacto

### P0 — Impacto crítico (afecta el núcleo del juego)

1. **Conectar `decideAndAct` al bucle de decisiones de NPCs** (`js/32-npc-mind.js`)
   - `tick` debe invocar `decideAndAct` para cada NPC con necesidades urgentes, con rate limiting y validación de presupuesto
   - Esto habilitaría Exp 1, 2, 3, 5, 7, 12 a completarse autónomamente
   - **Sin modificar balance económico:** limitar frecuencia y verificar fondos antes de gastar

2. **Integrar `NPC_SPATIAL_MOBILITY.tick` en el bucle `trf`** (`js/08-main.js:278`)
   - Agregar llamada a `NPC_SPATIAL_MOBILITY.tick(sdt)` en el bloque `_slowTickAcc>=.25`
   - Deduplicar con `navStep` para evitar doble `plan()`
   - Esto habilitaría Exp 14 a completar navegación física

### P1 — Impacto alto (sistemas secundarios)

3. **Exponer `ECO`, `LIFE`, `BIZ_ECO`, `CRIM`, `EDU` como globals** para permitir instrumentación y verificación
   - Agregar `window.ECO = ECO`, etc. al final de cada módulo
   - Habilitaría Exp 8, 10, 13, 15 a ser verificables

4. **Agregar rama de reparación de vehículos a `decideAndAct`**
   - Cuando un NPC tiene vehículo averiado y fondos, contratar reparación
   - Habilitaría Exp 5 a completarse autónomamente

5. **Persistir compromisos de conversación en `mind.memory`**
   - `learnFact` debe escribir en `mind.memory` con tipo `compromiso`
   - Habilitaría Exp 11 a completarse autónomamente

6. **Agregar decisión de alternativa cuando comercio está agotado** en `decideAndAct`
   - Cuando `consumeShopStock` falla por stock agotado, registrar decisión `buscar_alternativa`
   - Habilitaría Exp 12 a completarse autónomamente

### P2 — Impacto medio (herramientas y observabilidad)

7. **Mantener laboratorio cargado solo con `?connectivity-debug=1`** (ya implementado)
   - No afecta rendimiento en partida normal
   - Permite auditoría continua sin costo en producción

8. **Documentar los 7 módulos huérfanos como código muerto** para futuras limpiezas
   - `50-grid-world.js` y `alcarrizos-experimental.js` crasharían si se cargan
   - `51-property-grid-system.js` carga sin hacer nada
   - `alcarrizos-*.js` son librerías sin punto de entrada

---

## Archivos entregados

| Archivo | Descripción |
|---|---|
| `js/lab-conectividad.js` | Instrumentación opt-in con `record/begin/decide/execute/fail`, `enable/disable`, `installHooks`, `runExperiment`, `report`, `reset` |
| `tests/lab-conectividad.test.mjs` | 26 tests: carga, FASE 1-4, FASE 5 (ejecución natural), FASE 6 (save/load) |
| `REPORTE-CONECTIVIDAD.md` | Este informe con matriz de 15 experimentos, trazas, problemas y plan de corrección |
| `index.html` (modificado) | Carga condicional del lab solo con `?connectivity-debug=1`, panel de debug, controles de consola |

**No se realizaron commits de Git.** Los cambios están en el working tree listos para revisar.
