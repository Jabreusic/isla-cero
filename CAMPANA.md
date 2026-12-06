# ISLA CERO — Documento Maestro de Campaña Narrativa

Guía técnica y de diseño para construir la campaña de 4 capítulos, misiones secundarias y eventos dinámicos sobre los sistemas existentes sin duplicar mecánicas.

## 1. Principio rector
- **Pregunta central:** *¿Quién controla realmente la República de Cero y cuánto cuesta enfrentarse a ese poder?*
- **Libertad total:** historia principal, misiones secundarias y sandbox económico conviven sin obligar a un único estilo de juego (ni forzar ser criminal ni héroe).
- **Múltiples soluciones:** cada misión se apoya en los sistemas ya implementados (red eléctrica de 16 sectores, UBOX + herramientas, CERO-TEL/datos, trabajos, 2 bancos, relaciones/panas/enemigos, vehículos, combate CQC y documentación).

## 2. Arquitectura del Director de Misiones ([js/09-missions.js](./js/09-missions.js))
- **Estado persistente (`S.camp` en `localStorage`):**
  - `active`: `{ [missionId]: { startedD, clues: [] } }`
  - `done`: `{ [missionId]: { res, d } }`
  - `flags`: banderas persistentes de decisiones (`luz_expuesta`, `luz_reparada`, `luz_negociada`, `luz_ignorada`, etc.)
  - `decisions`: historial de decisiones mostradas en el Diario del CERO-TEL
  - `clues`, `docs`, `pending`: pistas, documentos encontrados y consecuencias pendientes
- **API modular (`MD`):**
  - `MD.canStart(id)` — verifica capítulo, flags, horarios (`morning`/`afternoon`/`night`) y requisitos.
  - `MD.start(id)` — activa misión sin bloquear el resto del mundo.
  - `MD.clue(id, key)` — registra avances multi-vía (conversación, UBOX, Internet CERO-NET, pago por info).
  - `MD.resolve(id, resId)` — aplica efectos (`money`, `hon`, `rel`, `flags`, `doc`, `pending`, `restoreSec`, `news`) y guarda.
  - `MD.onEvent(ev, payload)` — escucha acciones reales del mundo (`ubox_inspect`, `phone_net`, etc.).
  - `MD.npcOpts(npc)` — inyecta opciones narrativas en los NPCs relevantes sin ensuciar `08-main.js`.

## 3. Mapa de los 10 personajes recurrentes (sobre el canon actual)
| Rol narrativo | Personaje en Isla Cero | Distrito |
|---|---|---|
| Comerciante de Barrio Sur | **Doña Rosa** | Barrio Sur |
| Mecánico | **Chino, mecánico** | Barrio Sur |
| Representante barrial | **Vecina Carmen** | Barrio Sur |
| Poder informal / protección | **Mikey** | Barrio Sur |
| Periodista clandestino | **Sofía, periodista** | Distrito Central |
| Contacto legal / corporativo | **Lic. Vargas** | Distrito Central |
| Funcionaria municipal | **Secretaria Magaly** / **Alcalde Don Aurelio** | Distrito Central |
| Contacto policial | **Sargento Ortiz** | Distrito Central |
| Representante sindical / puerto | **Mateo, sindicalista** / **El Capitán** | Zona Industrial |
| Sector turístico / hotel | **Camila, hotel** | Costa Dorada |

## 4. Plan de implementación por fases
- [x] **Fase 1:** Director de Misiones modular (`09-missions.js`), estado persistente `S.camp`, Diario Narrativo en CERO-TEL, misión piloto del Cap. 1 (**«La cuenta de la luz»**) y secundaria piloto (**«La libreta de fiado»**).
- [x] **Fase 2:** Capítulo 1 completo (*Llegada a Cero*, *Un favor pendiente*, *La cuenta de la luz*, *El precio del barrio*, *Gente de confianza*, *Una isla de oportunidades* + transición orgánica a Cap. 2).
- [x] **Fase 3:** Arcos y reacciones dinámicas de los 10 personajes recurrentes (`CAST` + `CAST_SYS` con opiniones, vínculos, confidencias, estados, disponibilidad real y panel en Diario).
- [x] **Fase 4:** Misiones secundarias completas de Barrio Sur (*El vecino de arriba*, *La planta del callejón*, *La última guagua*) en [js/13-campaign-full.js](./js/13-campaign-full.js).
- [x] **Fase 5:** Misiones secundarias de Ciudad Central, Costa Dorada y Zona Industrial (10 misiones; 14 secundarias totales en los 4 distritos).
- [x] **Fase 6:** Capítulos 2 (*La deuda*, 6 misiones) y 3 (*La reputación*, 6 misiones) con ramificaciones basadas en `S.camp.flags`.
- [x] **Fase 7:** Capítulo 4 (*República de Cero*, `ch4_verdad`) y los **4 epílogos jugables** (*Exponer*, *Negociar*, *Vender*, *Destruir*) con consecuencias permanentes en el mundo y banner en el Diario.
- [x] **Fase 8:** Generador de acontecimientos dinámicos post-campaña (`MD.dynamicTick()` integrado en `newDay()`).
