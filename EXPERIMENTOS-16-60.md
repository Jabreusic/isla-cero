# Isla Cero: estrés sistémico, experimentos 16–60

Fecha: 9 de diciembre de 2026. Ejecutar `node --test tests/*.test.mjs` (162 pruebas aprobadas). Los ensayos usan contextos deterministas de Node y avanzan subsistemas sin render; no constituyen dos partidas completas de navegador. «Parcial» indica que se observó solo una parte de la cadena solicitada.

## Resultados relevantes

En la escala 0–6 del encargo, los ensayos autónomos de comercio y justicia alcanzan al menos **3**; los cortes que afectan agua, red y alimentos alcanzan **4**. La contratación por cola de averías y el cambio de tienda por precio muestran adaptación localizada (**5**). No hay evidencia suficiente para asignar **6** a la isla completa.

| ID | Observación | Estado |
| --- | --- | --- |
| 16, 56 | Una falla de central cortó 8 de 10 distritos; paró el bombeo, cayó el nodo de Barrio Sur, el colmado perdió 27.9 unidades perecederas y la clínica usó generador. | Parcial: no se siguió hasta salarios y alquileres. |
| 18 | Una vecina sin agua registra búsqueda y destino en otro distrito. | Parcial: viaje abstracto, sin ruta física. |
| 19 | Dos averías quedan pendientes con los técnicos ocupados; tras tres días la eléctrica contrata y empieza a repararlas. | Parcial: plantilla agregada, sin técnicos individuales. |
| 20 | Un negocio con generador atiende durante un corte y otro sin él no. | Verificado en comercio aislado. |
| 22 | Cuatro días de mora suspenden luz, agua y red de la vivienda; un acuerdo restablece los servicios. | Verificado en ciclo diario aislado. |
| 23 | La estación averiada impide repostar en el distrito y un vehículo sin combustible no avanza; reparada, entrega 10 L de su inventario. | Parcial: falta efecto en entregas. |
| 24 | Siete días de cierre portuario retienen llegadas, agotan importados y elevan su precio. | Parcial: falta precio minorista. |
| 25, 29, 30 | Insumos caros elevan costo mayorista; diésel caro sube transporte; menos empleados y retraso portuario añaden nueve días a la entrega ensayada. | Parcial: faltan pedidos perdidos. |
| 28 | Un salario de $100 con deuda de $30 aparta $30 para deuda, $8 para ahorro y $62 para consumo urgente; sin urgencia ahorra $20. | Parcial: las compras reales se prueban por separado. |
| 26, 49 | Excedente baja producción y precio industrial; cierre reduce plantilla. | Parcial: faltan locales abandonados derivados. |
| 32, 39 | Un empleado enfermo falta; el dueño enfermo cierra si no hay sustituto sano. | Parcial: falta visita médica real. |
| 35, 37, 45 | Estudiante graduado busca mejor salario; comprador recuerda tienda y cambia por precio; antecedentes bloquean puestos sensibles. | Verificado en comercio aislado. |
| 40, 47 | Delincuencia reduce visitantes y valor; reapertura en zona segura mejora valor. | Parcial: no cambian horarios ni vigilancia distrital. |
| 41 | Robo NPC→NPC transfiere dinero, abre caso y termina con investigación resuelta y antecedente. | Verificado en justicia aislada. |
| 42, 43 | Cámara reduce riesgo con energía; de noche sin luz deja de funcionar y aumenta riesgo. | Parcial: riesgo, no tasa observada de delitos. |
| 48 | Más NPC en un distrito elevan demanda eléctrica y de agua. | Parcial: vivienda, comida y transporte pendientes. |
| 52, 53 | Tres quejas hacen que la institución contrate, repare y publique; la noticia llega a NPCs individualmente. | Parcial: falta conversación posterior. |
| 55 | La deuda de servicios del jugador se acumula sin acción. | Parcial: no hay 60 días completos de vivienda y negocio. |
| 57 | Un NPC rastreado durante 30 días acumula dinero, pero termina con necesidad de comida 97/100 y agua 100/100. | Parcial: sin rutina integral. |
| 58 | En 60 días, el comercio nuevo en Barrio Sur logra 20 ventas frente a 428 del comercio original y 360 del control en Ciudad. | Parcial: intervención débil; no demuestra mejora distrital. |
| 59 | Un rumor pasa de una persona a dos y luego a tres; otro NPC aún lo ignora. | Parcial: faltan consecuencias de conducta. |

## Experimento 60: dos semillas durante 365 ciclos

El ejecutor conjunto avanza infraestructura, comercios, crimen, instituciones y ciudad con 100 NPC sintéticos. Les asigna un ingreso diario externo de $43 para aproximar trabajo, por lo que su dinero acumulado no prueba una economía cerrada. Tampoco ejecuta el reloj, vivienda, movilidad física ni justicia completos del navegador.

| Semilla | Negocios abiertos día 1 → 365 | Cerrados día 365 | Casos día 365 | Alimentos día 365 | Construcciones día 365 |
| --- | ---: | ---: | ---: | --- | ---: |
| 11 | 9 → 3 | 13 | 30 | Crítico | 0 |
| 29 | 9 → 7 | 9 | 40 | Crítico | 0 |

El sistema ya permite reabrir locales con capital NPC y las semillas divergen, pero la escasez alimentaria y los cierres impiden concluir que la sociedad sea funcional un año sin jugador. El experimento 60 sigue **parcial**.

## Cobertura y trabajo pendiente

**Verificados en el alcance indicado arriba:** 20, 22, 35, 37, 41, 45. **Parciales:** 16, 18, 19, 21, 23–30, 32, 33, 36, 39, 40, 42, 43, 47–49, 52, 53, 55–60. **Aún sin cadena probada:** 17 (48 horas y demanda de respaldo), 31 (crédito bancario e informal), 34 (conflicto persistente), 38 (ayuda familiar autónoma), 44 (pandillas tras detenciones), 46 (decisión de testigos), 50 (renovación y alquileres), 51 (tormenta multisistema), 54 (retirada del transporte). Los parciales también requieren completar los tramos señalados en la tabla.

Los cambios principales están en `js/18-business-ecosystem.js`, `js/19-criminal-ecosystem.js`, `js/22-vehicles-world.js`, `js/30-infra-economy.js`, `js/33-info-institutions.js` y el ciclo diario de `js/06-ui.js`. Las pruebas nuevas están en `tests/business-dynamics.test.mjs` y `tests/systemic-stress.test.mjs`. Se corrigió además la condición invertida que impedía llamar `INFRA.dailyTick()` desde `newDay()`.


