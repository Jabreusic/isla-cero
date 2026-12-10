# Seguimiento — ISLA CERO

Registro de verificación, incidencias corregidas y hoja de ruta para las próximas iteraciones del proyecto.

## Estado actual

- **Sintaxis JS (`node --check`)**: ✅ Sin errores de sintaxis en los módulos cargados por el juego.
- **Arquitectura Modular (`index.html` + `css/` + `js/`)**: ✅ `index.html` enlaza `css/styles.css` y los módulos numerados sin necesidad de bundler (compatible con `serve.mjs`, `file://` y Capacitor/Android). La arquitectura actual incluye sistemas principales, expansión mundial, infraestructura, inteligencia de NPC, instituciones y herramientas de edición:
  - `css/styles.css` — Tema Oscuro/Claro, HUD glassmorphism, CERO-TEL y controles táctiles.
  - `js/01-state.js` — Estado inicial `D0`/`S`, `ITEMS`, `OUTFITS`, inventario, mochilas y máscaras.
  - `js/02-world.js` — `bld()`, 23 interiores + 2 viviendas, vehículos `VH` y economía base.
  - `js/03-systems.js` — Salud, Policía, Empeño/Delitos/Cámaras/Hackeo, Red CERO/UBOX, Educación/Trabajos, Apuestas/Casino y Ayuntamiento.
  - `js/04-floors.js` — 10 plantas expandidas `FLOORS`, encargos, generación `gen(n)` y 11 NPCs principales `NP`.
  - `js/05-city.js` — 53 NPCs ambientales `AM`, 23 bahías `PK`, 25 cajas `UBOX`, tráfico `TR`, 8 semáforos `TL`, manzanas de fondo y 16 hitos 3D `LM`.
  - `js/06-ui.js` — Ciclo diario `newDay`/`faint`/`tick`, diálogos `show`/`sellerHere`, CERO-TEL/Mapa, controles, `near`, `navStep` y horarios.
  - `js/07-render.js` — Suelo Mode 7, personajes Cartoon 3D, física vehicular/leyes, accidentes, clima/apagones y fachadas/hitos 3D.
  - `js/08-main.js` — Modelos 3D de cartón, interiores/muebles/cajas `UBOX`, `draw()`, bucle `loop()` e intro.
- **Pruebas automatizadas y sistemas verificables**: ✅ El proyecto mantiene suites históricas de campaña, epílogos, controles CQC, CERO-TEL, economía, tráfico, vehículos, policía, vivienda, interiores, 4 distritos principales y expansión regional. La estructura actual incluye módulos adicionales de vida autónoma, infraestructura, transporte NPC, servicios públicos y puestos callejeros.
- **📖 Campaña Completa (Fases 4–8), Controles Táctiles CQC, Cámaras Dinámicas ECO y Timers Pausables ([js/13-campaign-full.js](./js/13-campaign-full.js))**: ✅
  - **33 Misiones totales**: 6 principales en Cap. 1, 6 en Cap. 2 (*La deuda*), 6 en Cap. 3 (*La reputación*), final del Cap. 4 (*República de Cero*) + **14 misiones secundarias** repartidas en los 4 distritos.
  - **4 Epílogos Jugables persistentes (`S.camp.epilogue`)**: *Exponer* (`fairMode` 10 días + reformas), *Negociar* (concesiones y plusvalía), *Vender* (`+$750` + enemistad vecinal/prensa) y *Destruir* (libertad total), mostrados en el Diario del CERO-TEL con eventos dinámicos post-campaña (`MD.dynamicTick()`).
  - **Cola de temporizadores pausables por tiempo de juego (`GTQ` / `afterGame` / `gtTick`)**: `tumble`, `argue`, `knock`, `openAcc`, `exitCars`, `resolveNPC`, `finishAcc` y `evn` ahora se pausan automáticamente cuando hay un diálogo o el CERO-TEL abierto (`cur`).
  - **Barra táctil contextual CQC (`#cqcBar`)** en móvil (`👊`, `💥`, `🛡️`, `💨`) visible automáticamente durante combate activo y **renderizado 3D de cámaras ECO** instaladas dinámicamente en comercios (`S.eco.bizSec[id].cam`).
- **🏗️ CIUDAD VIVA — Evolución Urbana y Periódico de Isla Cero ([js/12-city-alive.js](./js/12-city-alive.js))**: ✅
  - **8 Parcelas Evolutivas fijas (`LOT_01..LOT_08`, 2 por distrito)** sin crecimiento infinito de geometría: solares vacíos, casas deterioradas/abandonadas, remodelaciones, obras en **8 fases reales** (*Preparación → Cimentación → Estructura → Paredes → Techo → Instalaciones → Acabados → Inauguración*), obras detenidas por falta de fondos/materiales, apertura y cierre de negocios por pérdidas/cortes/inseguridad (`ECO.heat`), y plusvalía dinámica por distrito (`S.city.distVal`).
  - **Representación 3D en vivo (`house()`)**: altura progresiva por fase, andamios/cinta amarilla en obras activas, grietas en fachadas deterioradas y rótulos dinámicos.
  - **Participación del jugador**: trabajar como obrero (`+$48`, avanza obra + `HUELLA.const`), instalar electricidad en Fase 6 (`+$72`), financiar obras detenidas (`$60`), comprar solares/casas, remodelar, alquilar por ingreso pasivo o vender con plusvalía.
  - **📰 Periódico de Isla Cero (`S.city.paper`)** en CERO-TEL Internet: titulares generados exclusivamente a partir de cambios urbanos y eventos reales.
- **🌐 ECO — Sistema de Consecuencias y Memoria del Mundo ([js/11-eco.js](./js/11-eco.js))**: ✅
  - **Memoria, Sospecha ≠ Reconocimiento**: diferencia sospecha gradual (`suspicion`) de identificación confirmada (`recognized`, solo con testigo o cámara sin máscara — sin omnisciencia policial).
  - **Seguridad dinámica de comercios (Prueba de los 7 Días)**: tras incidentes, los locales instalan cámara real (`camActive`), alarma, reducen efectivo (`cashCap`), cambian actitud (`alertMode`), difunden rumores y generan investigaciones policiales diferidas.
  - **Anti-explotación eléctrica (`UBOX`)**: cortar luz y cobrar reparaciones repetidas provoca sospecha, candado (`lockBox`), cámara en el contador, negativa de pago (`refusePay`) y trampa.
  - **Maleteros contextuales de vehículos aparcados (`TR`)**: 6 perfiles (*Motoconcho, Familiar, Comercial, Mecánico, Sospechoso, Abandonado*) con contenido generado al abrir, testigos diferenciados y consecuencias diferidas por documentos secretos.
  - **Mundo autónomo (`autonomousTick`)** y persistencia completa en `S.eco`.
- **🧬 HUELLA — Sistema de Desarrollo Personal ([js/10-huella.js](./js/10-huella.js))**: ✅
  - Sin nivel global ni barra de XP RPG: **5 dimensiones independientes** (**10 oficios** con 5 grados *Novato → Especialista* + especializaciones naturales, **6 aptitudes** descriptivas, **8 conocimientos concretos** desbloqueables, **reputación en 5 ejes** y **contactos/mentores**).
  - **Aprendizaje por Experiencia Real**: rendimientos decrecientes por repetición (`repLog`), bonos por dificultad/novedad/herramientas, **6 mentores NPC** (`Chino`, `Doña Rosa`, `Ing. Valdés`, `Doña Milagros`, `Sofía`, `Camila`) condicionados por confianza (`R ≥ 18–20`), oportunidades dinámicas diarias según tu perfil y consecuencias reales (Fuerza sube peso máximo `maxW()`, Conducción cuida gomas, Comercio aumenta margen de tu negocio, Autocontrol reduce daño CQC).
  - **App «🧬 Mi Perfil (HUELLA)»** en la pantalla de inicio del CERO-TEL con resumen del estilo de vida, 10 oficios, conocimientos `[✓]/[ ]`, entrenamiento físico y registro de aprendizajes.
- **Campaña Narrativa — Fases 1, 2 y 3 (Director de Misiones + Cap. 1 Completo + 10 Personajes Recurrentes)**: ✅
  - Módulo independiente [js/09-missions.js](./js/09-missions.js) (`MD`, `MISSIONS`, `CAST`, `CAST_SYS`, `journalDlg`, `castDlg`) y documento maestro [CAMPANA.md](./CAMPANA.md).
  - Estado persistente retrocompatible `S.camp` (`active`, `done`, `flags`, `decisions`, `clues`, `docs`, `pending`, `cast`) y **Diario de Campaña + Panel de 10 Personajes Clave** en CERO-TEL.
  - **6 Misiones Principales del Capítulo 1 (*Nadie te conoce*)** + **10 Personajes Recurrentes** con vínculos entre NPCs, opiniones dinámicas, confidencias desbloqueables por confianza y disponibilidad real según eventos/decisiones (ej. Mikey se esconde en redada si lo expusiste, Sofía pasa a clandestinidad si vendes los archivos, Rosa prospera si la ayudas).
- **Negocios Propios, Personalización Total y Relaciones Profundas (2.1)**: ✅
  - **🏪 Negocios Propios (`mybiz`, Barrio Sur `(-26, -24)`)**: compra/expansión en 3 niveles (**🍔 Puesto de Chimi `$260`**, **🛒 Colmado Propio `$780`**, **🚿 Lavadero y Taller Exprés `$1,350`**), stock, ingresos pasivos diarios, empleado NPC contratable (**Júnior**, `+35%` ventas), dependencia real de luz/agua del sector, arbitrio municipal y decisión sobre cuota de protección a Mikey.
  - **💈 Barbería «Corte Cero» (`barber`, `(13, 24)`) + 🎨 Taller de Pintura y Mejoras Vehiculares (Taller de Chino)**: 8 peinados, 6 colores de pelo, 6 estilos de barba y 4 accesorios/lentes aplicados en vivo en 3D (`LO[9]`), más 8 pinturas 3D para moto/carro, **🔥 Motor Turbo (`+25%` velocidad)** y **🚨 Alarma Antirrobo**.
  - **❤️ Relaciones Profundas (Panas, Pareja y Enemigos)**: llamadas/invitaciones y favores personales por CERO-TEL (`R ≥ 22`), **🤝 Panas/Aliados (`R ≥ 35`)** con `-15%` descuento, aviso temprano de redadas y apoyo en peleas CQC, **❤️ Pareja (`R ≥ 50`)** con citas románticas, y **💀 Enemigos (`R ≤ -20`)** que cierran mostradores y mandan amenazas hasta reconciliarte.
- **Actualización 2.0 — Simulación Profunda, Economía y Smartphone CERO-TEL**: ✅
  - **Módulo 1 (IA y Navegación de NPC)**: puntos semánticos por establecimiento (`approach`, `entry`, `interior`, `exit`, `street`), cola de puertas (`DOOR_OCC`) que aparta a quienes esperan de la entrada, historial de posiciones y detección/recuperación escalonada de estancamiento con `NAV_LOG`; tras 5–7 segundos bloqueado, recalcula la ruta y atraviesa temporalmente obstáculos persistentes, con abandono inteligente solo si tampoco progresa después de varios intentos.
  - **Módulo 2 (Documentación Ciudadana)**: Registro Civil en Ayuntamiento (`$15` Cédula), examen de tránsito de 3 preguntas para Licencia de Conducir en Comisaría Metropolitana (`$40`), app **Identidad** en el teléfono, guías de navegación en Mapa e Internet y multas policiales por conducir sin licencia.
  - **Módulos 3, 4 y 5 (CERO-TEL 2.0, Batería y Datos Móviles)**: pantalla de inicio con fondo de pantalla y 9 iconos de apps independientes (`Identidad`, `Banco`, `Internet`, `Mensajes`, `Mapa`, `Inventario`, `Diario`, `Facciones`, `Ajustes`), batería funcional (5 estados, bloqueo de apps en `0%`, recarga en casa con luz, negocios `$2` o Powerbank) y 4 paquetes de datos móviles (`Pequeña`, `Diario`, `Semanal`, `Mensual`) con uso real en navegador (Noticias/16 sectores, Empleos, Precios, Trámites) y modo sin conexión.
  - **Módulo 6 (Red Eléctrica de 16 Sectores)**: 4 bloques independientes por distrito (`barrio_1..4`, `ciudad_1..4`, `puerto_1..4`, `playa_1..4`) con averías localizadas que no apagan los otros bloques, pérdidas comerciales y reparación escalonada en 8 fases (máx. 2 cuadrillas simultáneas).
  - **Módulo 7 (Alimentación e Inventario de Comida)**: opciones «Para llevar» al inventario, deterioro gradual de perecederos y **Nevera/Despensa** en viviendas (4× más lento con luz activa).
  - **Módulo 8 (Ropa y Propiedad)**: `ownedOutfits` y `closet`; ya no se puede equipar ropa no comprada; compra física en Empeño El Gato / Boutique Sol Dorado o catálogo digital con efectivo o tarjeta.
  - **Módulo 9 (2 Bancos Diferenciados y Dinero Físico)**: **Banco de Cero** (3% retiro, 2% transferencia, `Cero-Card`, mantenimiento `$5/sem`) y nueva **🏛️ Cooperativa Popular del Sur** en Barrio Sur `(26, 22)` con Doña Elsa (1% retiro, `$0` transferencia, `Coop-Card`, sin mantenimiento), pagos con tarjeta y efectivo escondido con riesgo.
  - **Módulo 10 (Seguridad en Cajas Eléctricas `UBOX`)**: requiere `Alicate electricista`, `Destornillador aislado` o curso de Electricidad para abrir/cortar breakers, con reacciones de propietarios/testigos y reportes policiales.
  - **Módulo 11 (Combate Cuerpo a Cuerpo CQC)**: golpe rápido (`F`), golpe fuerte con aturdimiento (`G`), bloqueo (`V`), esquiva (`C`), alcance real, perfiles de IA NPC (`coward`, `civil`, `fighter`) e integración con salud, lesiones, honor y policía.
  - **Módulo 12 (Profundidad 3D y Colisiones)**: orden de profundidad consistente para vehículos (`vehZ`) y colisión física sólida en `col()` contra vehículos estacionados.
- **Ayuntamiento Corrupto y Expansión Viva de los 4 Distritos**: ✅
  - **🏛️ Ayuntamiento de Isla Cero (`ayuntamiento` + 2.ª Planta `ayuntamiento_p2`)** en Distrito Central `(20, -48)`: atendido en planta baja por **Secretaria Magaly** (arbitrios, ayuda social comunitaria `+$35`, tablón de obras fantasma y turnos de **Inspector Municipal honesto `$86+` o «flexible» `$118+`**) y en 2.ª planta por el **Alcalde Don Aurelio** y el **Contratista Tapia** («aporte de campaña» `$120` para borrar todo expediente policial, presión comunitaria para forzar 3 días de luz/agua justa en Barrio Sur, comisiones por obras fantasma `+$140` y archivo de pruebas de corrupción filtrables a **Sofía, periodista** `+$160, +20 Barrio` o vendibles al Alcalde `+$220`).
  - **Escenarios cotidianos, suelo detallado y 16 hitos 3D por distrito**:
    - *Barrio Sur*: cancha comunitaria de baloncesto pintada + aro 3D (`hoop`), valla electoral satírica **`AURELIO 2041 · ¡OBRAS!`** (`billboard`), puesto de **Chimi callejero con humo** (`kiosk`, atendido por **Chimi-Man Wilkin**), **tinacos azules comunitarios**, **tendederos de ropa**, **Doña Mela** y **Brayan**.
    - *Distrito Central*: **Parque/Plaza Cívica verde**, explanada de mármol frente al Ayuntamiento, **Estatua Dorada del Fundador** (`statue`), **Parada moderna Cero-Metro** con neón (`busstop`), farolas ornamentales dobles, **Manifestante Lucía** y **Don Chucho (lustrabotas)**.
    - *Zona Industrial*: patio de carga con franjas de seguridad, **silos y chimenea industrial con humo** (`silo`), tambores/conos de obra y **Vigilante Portuario**.
    - *Costa Dorada*: **Paseo del Malecón de madera**, **piscina turquesa del resort**, **Torre de Salvavidas** (`lifeguard` con **Salvavidas Karla**), **Tarima Caribeña con luces nocturnas** (`stage`) y maceteros iluminados.
- **Cajas Exteriores de Conexiones, Vendedores con Vida Propia y Sistema de Estudios/Carrera**: ✅
  - **24 Cajas de Conexiones físicas 3D (`UBOX`)** montadas en el muro exterior de cada edificio y vivienda (se eliminó todo control de conexiones de los mostradores, que quedan solo para ventas). Desde cada caja exterior puedes inspeccionar luz/agua/red, **cortar el breaker** por 2 minutos (apaga luz, máquinas y cámara del local), conectar el inversor de Rosa, dar mantenimiento técnico por `+$32` si tienes curso de Electricidad, o abrir el panel de servicios de tu vivienda.
  - **Vendedores vivos y mostradores bloqueados sin vendedor**: todos los vendedores (`clerk`) tienen hambre, energía, dinero y diligencias periódicas (salen caminando al colmado, banco, café o botica y regresan a su puesto). Si abres un mostrador cuando su vendedor salió o está fuera de horario, **las ventas quedan bloqueadas** indicando por qué salió (manteniendo solo el hurto en sigilo donde aplica).
  - **Educación, Cursos Técnicos y Escalera Salarial**: nuevo interior `#22` **🎓 Instituto Técnico Cero** `(-18, -48)` en Distrito Central (atendido por **Prof. Elena Ríos**, marcado en índigo en el minimapa) + aula virtual online desde tu casa si tienes Internet Cero-Net. Permite cursar **Bachillerato (`+15%`)**, **Título Técnico Universitario (`+30%`)** y **6 cursos certificados** (*Mecánica*, *Electricidad y Redes*, *Hotelería e Idiomas*, *Primeros Auxilios*, *Contabilidad y Finanzas* e *Informática*) que desbloquean mejores salarios y nuevos puestos: **Analista Bancario (`$96+`)**, **Analista de Sistemas (`$104+`)**, **Técnico Red CERO (`$88+`)**, **Crupier VIP (`$92+`)**, **Concierge (`$84+`)**, **Paramédico (`$92+`)** y **Mecánico Certificado (`+$20`)**.
- **Apuestas, Minijuegos, Casino, Red CERO (Luz/Agua/Internet) y Viviendas Mejorables**: ✅
  - **Apuestas en 3 niveles sociales con minijuegos visuales (`#dv`)**:
    - *Calle*: **🎲 Dados Callejeros (7-11)** con Don Pancho, Nando, El Flaco y Pelao; **🥤 3 Vasitos / Trileros** con Yeyo y Pelao (bono de lectura callejera si `Calle ≥ 15`).
    - *Colmados y Banca*: **🎰 Tragamonedas 3D** físicas en Colmado de Rosa, Colmado El Nuevo, Banca de Lotería y Cantina del Muelle (se apagan si el local pierde la luz; hackeables con USB Cero-OS).
    - *Costa Dorada*: nuevo interior `#20` **🎰 Casino Sol Dorado** `(60, -64)` (`🩷` en el minimapa) con **Crupier Renata**, código de vestimenta/higiene VIP, **🃏 Blackjack 21** (Pedir/Plantarse/Doblar), **🎡 Ruleta Sol Dorado** (Rojo/Negro/Par/Docena/Cero x14) y **🎰 Tragamonedas VIP High-Roller**.
  - **Sistema «Red CERO» de Luz, Agua e Internet + Cortes Controlados por las Élites**:
    - Nuevo interior `#21` **⚡💧 Planta Cero-Agua y Luz** `(48, 13)` en Zona Industrial (`🩵` en el minimapa) junto a la **Torre de Agua 3D `CERO-AGUA`** `(41.5, 13)` y el **Ing. Valdés**.
    - Cada local tiene sus propias conexiones **legales o ilegales** (`BIZ_UTIL`, consultables desde sus mostradores). Las altas esferas ejecutan **apagones selectivos en Barrio Sur** (`eliteCut`) para alimentar el Casino Sol Dorado y **escasez de agua** (`watCut`) desviando presión a Costa Dorada; el jugador puede infiltrarse en la **Planta CERO** o en **Torre Consorcio P18** para **redirigir agua, luz e internet a Barrio Sur** (`fairMode`).
  - **Viviendas progresivas, conexiones y mejoras**:
    - **Nivel 1 — Cuarto alquilado (`cuarto_p2`)**: sufre cortes reales de luz (oscurece el cuarto y baja recuperación al dormir a `76%`) y escasez de agua (sin ducha corriente). Desde el **🔌 Panel de Servicios** puedes elegir conexiones **legales** (recibo periódico) o **ilegales** (engancharte del poste / tubo madre / Wi-Fi vecino con riesgo de multa) y comprar mejoras: **🔋 Inversor**, **🛢️ Tinaco/Cisterna**, **🚀 Fibra** y **🛏️ Colchón Ortopédico**, además de **💻 trabajo remoto freelance** si tienes luz + internet.
    - **Nivel 2 — 🏡 Casa Propia en Barrio Sur (`casa_barrio`, `(28, 11)`, \$850)**: sin alquiler semanal, baño privado, baúl de 14 espacios, mejoras completas y trabajo remoto `+$58`.
    - **Nivel 3 — 🏢 Residencial Mirador VIP (`apto_ciudad`, `(-28, -88)`, \$160/7d o \$2,200)**: planta eléctrica y agua 24/7 garantizadas por la zona VIP, Fibra Cero-Net incluida, caja fuerte de 20 espacios y trabajo remoto corporativo `+$75 + bonos`.
- **Inventario, Mochilas, Empeño El Gato, Delitos, Cámaras, Hackeo y Vía Legal**: ✅
  - **Capacidad por espacios y peso (kg)**: bolsillos base (`4 esp / 6 kg`), **Mochila urbana** (`8 esp / 14 kg`) y **Mochila XL** (`12 esp / 24 kg`, visibles en la espalda del personaje), sincronizados con cajuela/parrilla, guantera y baúl del cuarto. Menú dedicado `🎒 Inventario, Ropa, Máscara y Licencias` desde el Teléfono (`Hoy`).
  - **Casa de Empeño «El Gato» (`pawn`)**: nuevo local transitable `#19` en Barrio Sur `(26, -10)` con **El Gato, empeñero** (`🟣` en el minimapa), **Perchero de Ropa** (5 atuendos que reducen tu nivel de búsqueda al cambiarte fuera de vista), venta de mochilas, pañuelo/máscara facial (renderizada sobre el rostro), ganzúa y **USB Hackeador Cero-OS** según tu nivel de reputación callejera (**Nv.1 55%**, **Nv.2 Calle ≥10 75%**, **Nv.3 VIP Calle ≥25 95%**).
  - **Bolsillos NPC, Delitos, Cámaras 3D y Hackeo**: cada NPC humano tiene bolsillos (`cash` + objetos por distrito/clase); puedes **bolsillear en sigilo**, intentar **estafas callejeras** (mejor tasa con ropa ejecutiva), **hurtar en tiendas**, **asaltar locales y el Banco de Cero (Nv.3)** o usar el **USB Cero-OS** para hackear la red de **cámaras 3D** desde Torre Consorcio P18 (3 min ciegas, también caen en apagón) o hackear cajeros ATM.
  - **Contraparte 100% legal y cívica**: tramitación en Comisaría de **Cédula Insular** (`+$10` bono ciudadano verificado en trabajos formales), **Licencia de Conducir** (retenes AMET 100% legales con `+3 Policía`) y **Permiso de Comercio Legal** (`+25%` margen en arbitraje de **Café artesanal** y **Artesanía caribeña** comprados donde Doña Rosa y vendidos en Café Cristal / Hotel Sol Dorado / Bar Playa Oasis), además de **entregar objetos robados en Comisaría** por recompensa cívica (`+$20`, `+5 Policía`, `+4 Barrio`).
- **Red Vial, Cruces Peatonales y Leyes de Tránsito**: ✅ Límites de velocidad por categoría de vía; **12 cruces señalizados** (4 del núcleo y 8 regionales) con semáforos de ciclo verde/amarillo/rojo y destello ámbar durante apagones `BLK`. Los pasos peatonales están marcados; el tráfico cede el paso a peatones y los autos no pueden entrar a los parques de Barrio Sur, Plaza Cívica y Paseo Costero (las bicicletas sí). El jugador recibe fotomulta por cruzar en rojo o exceder el límite de la vía; el examen de licencia enseña límites variables, no una cifra única.
- **Sistema Policial y Judicial (Roleplay)**: ✅ Presencia desigual por distrito (alta vigilancia en Ciudad/Playa, baja en Barrio Sur salvo redadas), **3 patrullas 3D** con balizas roja/azul, retenes AMET en cruces principales y regionales y en la caseta norte; pase legal al presentar **Licencia + papeles y seguro**. Si falta documentación, el retén registra la infracción; siguen disponibles la multa formal o la «tarifa oficial». Incluye expediente, persecución, incautación de vehículos y **Comisaría Metropolitana** con Celdas y Depósito (`comisaria_p2`).
- **Sistema Sanitario (Roleplay)**: ✅ Lesiones reales (`golpe`, `fractura`) que impiden correr y hacen cojear, enfermedades (`fiebre`, `intox`), **ambulancias 3D** con paramédicos que acuden a atropellos/choques/desmayos/corrientazos y decisión real al desmayarte (subir a la ambulancia con factura o negarte y llegar cojeando al barrio). Contraste entre **🏥 Clínica Consorcio Cero** (con interior + **Sala de Emergencias `clinica_p2`**, factura satírica con recargo de apagón, Seguro Médico semanal y turno de camillero `+$62`) y **🌿 Botica Doña Milagros** en Barrio Sur (remedios caseros baratos, fiado comunitario y repartos de medicinas `+$26`).
- **Interiores Híbridos (dolly-zoom óptico + 5 plantas expandidas + lluvia/luz interior)**: ✅ Dolly-zoom óptico sin saltos de escala (`camK = D / 9`), cero lluvia dentro de locales (`clip('evenodd')`), iluminación cálida/LED interior y linterna en apagón, más **5 plantas expandidas** con tabiques y escaleras (**Casa de cuartos 2.º Piso**, **Trastienda de Rosa**, **Altillo de Chino**, **Torre Consorcio Piso 18** y **Hotel Sol Dorado Suites**).
- **Interfaz, HUD y Menús rediseñados**: ✅ HUD glassmorphism con pastillas de efectivo/reloj+clima/ubicación+deuda, barras de supervivencia con iconos y alerta pulsante `< 25%`, notificaciones toast en cápsula, botón Acción con halo interactivo, barra de atajos en escritorio (`WASD`, `E`, `M`, `Shift`, `K/Q/R`), backdrop `#scrim`, smartphone **CERO-TEL** con barra de señal/batería, tarjetas visuales en `Hoy`/`Vehículos`, burbujas de chat en `Msg`, medidores de facciones en `Gente`, ayuda de controles y selector de **tema Oscuro / Claro**.
- **Los 4 distritos conectados sin cortes ni teleports**: ✅
  - **Barrio Sur (La Zona Olvidada)** *(suroeste)*: 6 interiores transitables, colmados, taller, cuartos, banca y ducha.
  - **Distrito Central (La Ciudad)** *(norte)*: rascacielos de cristal/neón, **Torre Consorcio Cero** (oficina + archivos Cap. 4), **Banco de Cero** (depósitos/retiros), **Café Cristal**, **Comisaría Metropolitana**, Sofía (periodista) y Lic. Vargas.
  - **Zona Industrial (El Puerto)** *(este)*: muelles sobre el Mar Caribe, **Almacén del Puerto** (estibador + transporte), **Cantina del Muelle**, **Depósito de Combustible** al por mayor, Mateo (sindicalista) y El Capitán.
  - **Costa Dorada (La Playa)** *(noreste)*: malecón, palmeras, sombrillas y arena dorada junto al mar turquesa, **Hotel Sol Dorado** (turnos + suite), **Bar Playa Oasis** (socorrista), Camila y Turista Leo.
- **Perímetro urbano sin corte de mapa**: ✅ Norte, Oeste y Sur continúan con manzanas, avenidas y 121 edificios de fondo no transitables + barricadas viales de obra (sin borde de agua artificial); **solo el Este** abre al Mar Caribe (playa y muelles).
- **Loop de supervivencia, Teléfono (`📱`) y NPCs vivos**: ✅ Higiene/fatiga/hambre con impacto físico, calendario `Lun–Dom`, recibo del Consorcio, fiado de Rosa, cobro de viernes de Mikey, encargos locales e inter-distrito, **pestaña Mapa** en el Teléfono y rutinas horarias con navegación `navStep()`.
- **Personajes Cartoon 3D y animaciones mejoradas**: ✅ Tres vistas reales (`f` frente simétrico en perspectiva sin brazos cruzando el pecho, `b` espalda, `s` perfil 3/4 con rodillas articuladas), ciclistas/motoristas rediseñados en estilo Cartoon 3D (con atuendo real, rodillas, casco con visor y manubrio al frente), efectos visuales y perro callejero animado.
- **15 negocios con personal real y tráfico con destino/parqueo**: ✅ Cada uno de los 15 locales (incluyendo **Bomba Cero-Oil** y **Estación Sol-Gas**) tiene su encargado propio con horario y atuendo; **15 bahías de parqueo (`PK`)** señalizadas en los 4 distritos donde los vehículos **ceden el paso en cruces**, estacionan, sus conductores **se bajan y entran a los locales**, y en choques NPC-NPC se separan físicamente con humo y chispas.
- **Mecánica vehicular, maletero, guantera y bombas de gasolina**: ✅ Motor, ruedas, aceite y gasolina se desgastan al conducir (sin aceite el motor se funde; motor `< 25%` echa humo; gomas bajas reducen velocidad y estabilidad). Maletero/parrilla para repuestos (`bidón`, `aceite`, `kit de goma`, `botiquín`, `agua`), **guantera** en el carro con guardado de efectivo y **papeles/seguro** que evitan la mordida de la AMET, más **2 bombas de gasolina** reales (`Bomba Cero-Oil` en Puerto y `Estación Sol-Gas` en Ciudad, marcadas en rojo 🔴 en el minimapa).
- **Lluvia dinámica, apagones con transformador y cuadrillas de reparación**: ✅ Lloviznas pasajeras y aguaceros tropicales con gotas, salpicaduras en el suelo, relámpagos y desaceleración del tráfico. En apagones, explota un transformador de poste con chispas eléctricas y aparece **«Tito Voltaje» (El Loco del Poste)** pidiendo \$10 para empatar el cable (70%/85% éxito, 30% corrientazo) o la **Brigada del Consorcio Cero** (camión con baliza ámbar + 2 técnicos con chaleco reflectante que reparan la avería y suben la tarifa +15%).
- **Más vida y detalles en Distrito Central, Zona Industrial y Costa Dorada**: ✅ +17 nuevos NPCs con atuendos y rutinas (oficinistas, seguridad privada, activista, estibadores, camionero, inspector aduanal, turistas, coquero ambulante, DJ, bomberos) y **7 hitos 3D**: fuente animada y jardineras en Distrito Central, contenedores apilados, grúa portuaria y carguero fondeado en el Puerto, y camastros/tablas de surf + yate de lujo en Costa Dorada.

---

## Checklist de bugs y mejoras

### Prioridad alta (jugabilidad)
- [x] **Dormir en tu cuarto (`sleepHome`) y en la calle (`sleepStreet`)**: `adv(m, 'sleep')` ahora avanza el tiempo con desgaste reducido de hambre y sin penalizar energía/higiene ni salud durante el sueño; después restaura la energía al despertar.
- [x] **Trabajar (`work`) y recados (`recado`)**: se evita el doble drenaje de energía/higiene durante `adv(..., 'work')`, se exige energía mínima en `recado()` y se acotan energía e higiene con `Math.max(0, ...)`.
- [x] **Vehículos atrapados al bajar o caer (`dismount2`, `fall`, `col`)**: ahora pasan por `col(v, ...)`, y además se corrigió `col()` para expulsar correctamente por la cara más cercana cuando un objeto cae por completo dentro de un edificio.
- [x] **Diálogo de accidente (`accDlg`)**: mientras el accidente siga abierto (`!acc.fin`) no muestra `Cerrar` ni se cierra con `Escape`, obligando a elegir una resolución (o darse a la fuga). Al resolverse, aparece `Cerrar`.

### Prioridad media (cámara, simulación y consistencia)
- [x] **Cámara con salto cuando `pl.x === 0`**: corregido a `draw.cx === undefined`.
- [x] **Estado inicial completo en `D0` y carga segura**: añadidos `car`, `fuel2`, `bet`, `prize` a `D0` y merge seguro de `S.hon`.
- [x] **HUD superior de gasolina**: muestra `⛽` tanto para moto como para carro.
- [x] **Relación de aspecto en escritorio/horizontal**: `rs()` ajusta `SW` y `SH` manteniendo píxeles cuadrados 1:1 sin estirar en pantallas 16:9.
- [x] **Timers en tiempo real con diálogos abiertos**: migrados `tumble`, `argue`, `knock`, `openAcc`, `exitCars`, `resolveNPC`, `finishAcc` y `evn` a la cola de tiempo de juego pausable `GTQ` / `afterGame()` / `gtTick()`, pausándose automáticamente mientras `cur` está abierto.
- [x] **NPCs y peatones atraviesan edificios**: en `loop()`, NPCs principales y ambientales usan ahora `navStep()` (salen/entran por puertas y avenidas aplicando `col()`). *(Pendiente extender a `pedTick()` de accidentes.)*

### Prioridad baja (limpieza y textos)
- [x] **Código muerto eliminado (7 funciones)**: removidas `mount`, `dismount`, `ride`, `crash`, `tcrash`, `veh`, `dTR`.
- [x] **Condición redundante en `life()`**: simplificada a `lt < a.wd / 2 + 1`.
- [x] **Erratas de texto**: corregidos `¡Cállate y juega!`, `Quedas aturdido` y `¡Dame...`.
- [x] **UX de escritorio básica**: añadida tecla `Escape` para cerrar diálogos y `cursor: pointer` en botones.
- [x] **Accesibilidad**: añadidos `role="button"`, `role="dialog"`, `role="slider"` y `aria-label` en todos los controles táctiles y modales.

---

## Próximos pasos sugeridos (alineados a [LORE.md](./LORE.md))

> **Meta actual:** Hacer que **Barrio Sur** sea profundo, rejugable y entretenido durante una hora completa (sin necesidad de disparar un arma) antes de expandir a Distrito Central, Costa Dorada y Zona Industrial.

1. **Fase 2 — Teléfono, narrativa (Caps. 1–2) y reputación por facción**:
   - **Teléfono del jugador** (reemplaza/amplía el menú `☰`): Contactos, Mensajes, Bolsa de trabajos/encargos, Radio/Noticias y Estado de facciones (**Consorcio Cero**, **Gobierno Insular**, **Policía Metropolitana**, **Organizaciones de Barrio** + **Comerciantes**).
   - **Progresión narrativa ligera**: hitos del **Capítulo 1 (*Nadie te conoce*)** y **Capítulo 2 (*La deuda*)** integrados orgánicamente vía mensajes, rumores y conversaciones (ej. descubrir quién te prestó los \$200 y el cobro de protección a Doña Rosa).
   - **Rutas 100% legales y emprendimiento en Barrio Sur**: entregas/motoconcho (taxi en moto), ayudante de colmado, compra/mejora de tu cuarto o pequeño puesto propio.
2. **Fase 3 — Barrio vivo y estabilidad técnica**:
   - Evitar que NPCs/peatones crucen edificios (colisión / navegación básica hacia puertas y aceras).
   - Migrar `setTimeout` de eventos/accidentes a cola basada en tiempo de juego pausable.
   - Más eventos del lore: **tormenta tropical** (lluvia/viento visual), **huelga de transporte** (menos tráfico, sube demanda de motoconcho) y **redada policial**.
   - ~~Modularizar `styles.css` y scripts cuando el archivo crezca.~~ ✅ Completado (`css/styles.css` + `js/01-state.js`..`js/08-main.js`).
3. **Fase 4 — Expansión y Android**:
   - Empaquetado Android con Capacitor (controles táctiles, safe-area y guardado local) siguiendo el patrón de las otras microapps del workspace.
   - Nuevos distritos (**Zona Industrial / El Puerto**, **Costa Dorada** y **Distrito Central**) y Capítulos 3–4.

## Reestructuración de Educación y Progresión Profesional (Módulo 16 — `js/16-education.js`)
- **Auditoría previa**: se eliminaron los exploits de graduación en 2 clics (`takeClass`), cursos instantáneos en 1 clic (`takeCourse`), farmeo infinito de `HUELLA.practice()` en un solo día (sin tope diario ni techo por dificultad) y entrenamiento físico ilimitado.
- **6 niveles educativos temporales**: Educación Básica (6 clases), Bachillerato (10), Técnico Superior (12), Carrera Universitaria (18), Especialización (8) y Maestría (12), con matrícula + materiales, modalidades **Diurno / Nocturno / Fin de Semana**, control diario de asistencia/tardanzas, evaluaciones parciales, exámenes finales interactivos, reprobación, recuperación (`payRetake`), retiro (`dropEnrollment`) y certificados verificables con folio (`IC-2041-...`).
- **Certificaciones técnicas independientes (5 niveles)**: Mecánica, Electricidad, Fontanería, Construcción, Informática, Administración, Cocina, Seguridad, Electrodomésticos (+ Hotelería y Paramédico), con niveles *Principiante → Auxiliar → Técnico → Profesional Certificado → Especialista* exigiendo clases presenciales, teoría y experiencia práctica real (`HUELLA`).
- **Separación de dimensiones y empleos**: diferencia teoría (`S.edu.theory`), práctica (`HUELLA.trades`), experiencia laboral (`S.edu.workExp`), reputación laboral (`S.edu.laborRep`) y títulos oficiales; los empleadores valoran tanto certificación como práctica demostrada.
- **Institución viva y compatibilidad**: 5 nuevos NPCs académicos con rutinas/horarios en Instituto Técnico Cero (`Prof. Morales`, `Estudiante Karla`, `Estudiante Mateo`, `Estudiante Raysa`, `Decano Vargas`), compañeros de clase y migración automática de partidas guardadas (`islacero2`).
- **Verificación**: `verify_education_v3.js` (8/8 escenarios), `verify_modules.js` (16 módulos), `verify_phase1.js`, `verify_ubox_clerks_edu.js`, `verify_huella.js`, `verify_campaign_full.js`, `verify_v2_update.js`, `verify_v21_social_biz.js` — todo en verde.

## ISLA CERO — LIFE NETWORK (Módulo 17 — `js/17-life-network.js`)
- **Perfiles profundos persistentes (`S.life.profiles`)**: cada habitante (`NP` + `AM`) posee un perfil determinístico y persistente (rasgos continuos de personalidad, gustos de música/comida/lugares/aficiones/disgustos, forma de hablar, situación económica, aspiraciones, información privada/secretos y nivel de actividad digital).
- **Descubrimiento social progresivo (`S.life.knowledge`)**: los perfiles digitales muestran información pública y ocultan la privada; el jugador desbloquea rasgos, gustos, problemas y secretos poco a poco mediante conversaciones, favores, salidas y rumores (con posibles malentendidos).
- **Relaciones bidireccionales (`S.life.rels`)**: 9 dimensiones (`know, aff, trust, respect, attract, rival, resent, admire, debt`) tanto `Jugador↔NPC` como `NPC↔NPC` (amistades, familia, compañeros, rivales, enemigos, parejas) con red social inicial coherente y evolución autónoma.
- **Memoria social y rumores multi-salto (`S.life.memories`, `S.life.rumors`)**: recuerdos con fecha, participantes, importancia, carga emocional y conocedores; rumores que se propagan gradualmente salto a salto, se distorsionan, generan indirectas en redes y modifican la reputación por ámbitos (`barrio, trabajo, comercio, amigos, digital`).
- **CeroRed, Diario Cero y Cero-Chat**: red social visual con publicaciones, likes, comentarios, perfiles con privacidad, publicaciones del jugador (fotos, logros universitarios, promociones de negocio) y tendencias; portal de noticias por secciones generado desde el estado real del mundo; mensajería bidireccional privada y en grupos con respuestas diferidas, bloqueos e iniciativa propia de NPCs.
- **Diálogos contextuales no repetitivos**: `LIFE.converse(npc)` integra personalidad, relación, memoria reciente, hora, distrito y rumores.
- **Verificación**: `verify_life_network.js` (10/10 escenarios), `verify_modules.js` (17 módulos), `verify_phase1.js`, `verify_education_v3.js`, `verify_ubox_clerks_edu.js`, `verify_huella.js`, `verify_campaign_full.js` — todo en verde.

## ISLA CERO — BUSINESS ECOSYSTEM (Módulo 18 — `js/18-business-ecosystem.js`)
- **Clasificación comercial (Categorías A–F)**: 17 arquetipos funcionales en alimentación/cotidiano (*Ventorrillo → Colmado → Mini Market → Supermercado*, *Pica Pollo → Restaurante*, *Cafetería*), construcción (*Ferretería → Depósito/Constructora*), tecnología (*Centro Tecnológico → Tienda/Distribuidora*, *Electrodomésticos*), automoción (*Taller Mecánico → Centro Automotriz/Repuestos*), comercio general (*Farmacia*, *Ropa y Hogar*) y empresas profesionales (*Servicios y Logística*).
- **Equipamiento y matriz de 6 clases (`BIZ_EQUIPMENT`, `checkEquipCompat`)**: clasifica cada equipo en *obligatorio, recomendado, opcional, restringido, incompatible* o *no adquirible sin obra previa* (ej. bloquea freidora industrial en ventorrillo o cuarto frío sin obra/energía) y exige cumplir el equipamiento obligatorio para operar (`canOperate`).
- **Expansión física y cadenas (`BIZ_EXPANSIONS`, `expandBusiness`, `evolveBusiness`)**: ampliación de local, segundo nivel, almacén trasero, obra de cuarto frío, área de carga, cocina grande, segunda caja, oficina administrativa (habilita sucursales/cadenas) y estacionamiento, modificando espacio, potencia eléctrica y capacidad real.
- **Ciclo operativo, caja registradora, proveedores y empleados**: inventario almacenado/exhibido/caducado, caja con ventas en efectivo/tarjeta, gastos, libro diario (`ledger`), 5 proveedores mayoristas con entregas diferidas, 10 roles de empleados con asistencia real (las ausencias reducen la capacidad de atención y generan ventas perdidas).
- **Consumo autónomo de población NPC real (`NP` + `AM`, cero clientes artificiales)**: cada habitante genera necesidades reales (*alimentos, bebidas, comida preparada, materiales, reparación tech, auto, farmacia, ropa*) y evalúa entre negocios competidores por distancia, precio, presupuesto, stock, reputación, calidad y confianza social; los locales con pérdidas sostenidas cierran y generan noticias/rumores en `LIFE NETWORK`.
- **Verificación**: `verify_business_ecosystem.js` (12/12 pruebas obligatorias), `verify_modules.js` (18 módulos), `verify_phase1.js`, `verify_life_network.js` (10/10), `verify_education_v3.js` (8/8) y `verify_v21_social_biz.js` — todo en verde.

## ISLA CERO — CRIMINAL ECOSYSTEM (Módulo 19 — `js/19-criminal-ecosystem.js`)
- **Clasificación criminal (`CRIM_CATS`)**: robos menores, robos a establecimientos, delitos contra propiedades, delitos económicos y golpes organizados, escalados por experiencia y contactos reales (sin niveles RPG artificiales).
- **Seguridad dinámica conectada (`securityRating`)**: evalúa cámaras, alarmas, cajas fuertes, personal activo y `ECO.bizSec`, incluyendo probabilidad real de fallos y desgaste (ningún sistema es infalible).
- **Robos emergentes y jugador como víctima (`simulateNpcBusinessTheft`, `victimizePlayer`)**: NPCs con inclinación/necesidad pueden robar mercancía y efectivo de comercios reales, causando faltantes de inventario, aumento de precios o instalación reactiva de cámaras/alarmas; el jugador también puede sufrir robos con denuncia real.
- **Golpes organizados de 9 fases (`planHeist`, `advanceHeist`)**: oportunidad, información, equipo (confianza, habilidad, lealtad, nerviosismo, ambición), preparación, objetivo, ejecución, resolución, reparto (con disputas reales y posible traición) y consecuencias.
- **Investigación policial basada en evidencias (`openCase`, `advanceInvestigations`)**: cero conocimiento mágico; solo avanza con testigos y pruebas reales, y archiva casos como `unsolved` si no existen evidencias tras 3 días.
- **Trazabilidad de objetos robados, cárcel y reinserción (`registerStolenItem`, `fenceStolenItem`, `serveSentence`, `reinsertionActivity`)**: los objetos conservan propietario y denuncia (evitando dinero infinito), la condena avanza días en el calendario y permite reinserción comunitaria/laboral para recuperar reputación (`respetado`).
- **Verificación**: `verify_criminal_ecosystem.js` (12/12 pruebas obligatorias), `verify_modules.js` (19 módulos), `verify_phase1.js`, `verify_business_ecosystem.js` (12/12), `verify_life_network.js` (10/10) y `verify_education_v3.js` (8/8) — todo en verde.

## ISLA CERO — HOME & PROPERTY SYSTEM (Módulo 20 — `js/20-home-system.js`)
- **Corrección de propiedad y acceso sin bloqueos**: comprar una vivienda (`HOME.buyProperty`) registra propietario, llaves y desbloqueo permanente (`role: 'owner'`, `unlocked: true`), habilitando entrada automática al caminar a la puerta principal de tu casa propia o apartamento (`08-main.js` con cooldown al salir `homeExitCooldown`) y acceso directo en puerta sin volver a pedir compra ni desbloqueo.
- **Catálogo residencial de 8 categorías (`HOME_CATALOG`, 34 artículos)**: climatización (abanicos de pedestal/techo/pared, aire acondicionado Inverter, extractor), entretenimiento (TV Smart con canales, equipo de sonido, bocinas, consola), cocina (nevera, estufa, microondas, licuadora, freidora de aire, cafetera, congelador), limpieza (lavadora, secadora, aspiradora, plancha), mobiliario (camas, sofá, comedor, armario, escritorio, estantería), iluminación, baño y seguridad.
- **Electrodomésticos realmente funcionales y servicios**: abanico con 3 velocidades y consumo en vatios, aire con temperatura 18–26°C y desgaste/mantenimiento, TV con canales conectados a Diario Cero, nevera con almacenamiento real (`S.fridge`), lavadora con luz+agua+detergente y simulador de corte eléctrico (`simulatePowerOutage`) que apaga e impide encender equipos eléctricos.
- **Colocación con colisiones (`checkPlacementCollision`)**: impide atravesar paredes, chocar con muebles existentes o bloquear zonas de puertas/accesos (`doorZone`), con soporte de rotación (`rotateItem`).
- **Expansiones interiores y exteriores con obra multi-día (`HOME_EXPANSIONS`, `startExpansion`, `advanceConstruction`)**: 15 ampliaciones reales (sala, cocina, nueva habitación alquilable, segundo baño, lavandería, almacén, oficina, entretenimiento, galería, balcón, patio, terraza, marquesina/garaje, cocina exterior y segundo nivel) que añaden habitaciones persistentes y aumentan el valor de la propiedad.
- **Mantenimiento, comodidad real y Mi Vivienda**: averías y reparaciones (`addIssue`, `repairIssue`), indicadores reales de comodidad (`comfortReport`) y menú **🏠 Mi Vivienda** + **📍 Directorio Residencial** en el teléfono.
- **Verificación**: `verify_home_system.js` (14/14 pruebas obligatorias), `verify_modules.js` (20 módulos), `verify_phase1.js`, `verify_criminal_ecosystem.js` (12/12), `verify_business_ecosystem.js` (12/12), `verify_life_network.js` (10/10) y `verify_education_v3.js` (8/8) — todo en verde.

## ISLA CERO — INTERIOR WORLD SYSTEM (Módulo 21 — `js/21-interior-world.js`)
- **Arquitectura interior diferenciada (`INTERIOR_ARCHETYPES`)**: elimina las distribuciones genéricas compartidas creando planos únicos y coherentes con la actividad para 3 categorías de vivienda (*Estudio, Casa Tradicional Caribeña, Residencia de Lujo 2 Niveles*), 3 variaciones distintas de colmado (*Pequeño frontal, Amplio en pasillos, Familiar en esquina*), *Ferretería*, *Pica Pollo*, *Restaurante*, *Centro Tecnológico*, *Oficina Pequeña*, *Empresa Corporativa 2 Niveles*, *Almacén Logístico*, *Taller Mecánico* e *Instituto Educativo*.
- **10 estilos arquitectónicos y decorativos (`INTERIOR_STYLES`)**: *Moderno, Tradicional, Económico, Industrial, Comercial, Familiar, Minimalista, Deteriorado, Remodelado y Lujo* (materiales, colores, iluminación, desgaste y nivel de orden).
- **Validación de circulación y personalización (`validateCirculation`, `demolishWall`, `paintWalls`, `addExpansionRoom`, `addSecondLevel`)**: verifica mediante grafo BFS que todas las habitaciones sean accesibles y ningún mueble salga de su sala; protege paredes estructurales de carga frente a demoliciones; conecta expansiones de `HOME` y evolución comercial de `BIZ_ECO` con persistencia en `S.interiors` (`islacero2`) y sincronía visual con `FLOORS`.
- **Verificación**: `verify_interior_world.js` (14 edificios en las 10 categorías con firmas 100% únicas, circulación válida, protección estructural y persistencia), `verify_modules.js` (21 módulos), `verify_phase1.js`, `verify_home_system.js` (14/14), `verify_criminal_ecosystem.js` (12/12), `verify_business_ecosystem.js` (12/12), `verify_life_network.js` (10/10) y `verify_education_v3.js` (8/8) — todo en verde.

## ISLA CERO — SISTEMA VEHICULAR, RED VIAL Y MUNDO CONDUCIBLE (Módulo 22 — `js/22-vehicles-world.js`)
- **Fase 1 (Infraestructura y red vial)**: 9 tipos de vía (`ROAD_TYPES`: autopista, avenida, interurbana, industrial, comercial, barrio, residencial, peatonal, carga) y 8 corredores con rutas alternativas entre distritos (`ROAD_SEGMENTS`), superficies con adherencia/desgaste (`asfalto, tierra, deteriorada, mojada`) y 6 zonas de estacionamiento (`PARKING_ZONES`).
- **Fase 2 (Catálogo escalable y física diferenciada)**: 14 modelos en 4 categorías (`VEH_CATALOG`: particulares, comerciales, públicos y especiales) con velocidad máxima, aceleración, frenado, peso, radio de giro, capacidad de carga y consumo propio.
- **Fase 3 (Unidades persistentes, combustible, mecánica y mercado)**: matrícula (`IC-XXXX`), propietario, estado legal (`legitimo, robado, denunciado, recuperado, abandonado`), 9 componentes mecánicos (`motor, transmision, frenos, neumaticos, suspension, bateria, electrico, radiador, carroceria`), averías funcionales, compra/venta (`buyVehicle`, `sellVehicle`), repostaje (`refuelUnit`) y reparación en taller (`repairUnit`).
- **Fase 4 (Tráfico NPC y accidentes)**: conducción autónoma diaria de la flota NPC con estilos de conducción (`DRIVER_STYLES`), accidentes (`triggerAccident`) que retrasan el tráfico y generan noticias en Diario Cero.
- **Fase 5 (Camiones y logística comercial)**: `dispatchLogisticsTruck` y `advanceLogistics` conectados con `BIZ_ECO.orderSupplies` para transportar y entregar físicamente el stock a los negocios.
- **Fase 6 (Robo de vehículos e investigación policial)**: `stealVehicle` respeta alarmas/testigos, mantiene la diferencia entre posesión física y propietario legal, y abre expediente real en `CRIM`.
- **Verificación**: `verify_vehicles_world.js` (18/18 pruebas obligatorias, 20 días simulados en 18ms, migración de partidas antiguas), `verify_modules.js` (22 módulos), `verify_phase1.js`, `verify_interior_world.js`, `verify_home_system.js` (14/14), `verify_criminal_ecosystem.js` (12/12), `verify_business_ecosystem.js` (12/12), `verify_life_network.js` (10/10) y `verify_education_v3.js` (8/8) — todo en verde.

## ISLA CERO — SISTEMA DE AUDIO, AMBIENTE, SONIDO ESPACIAL E INTERACCIONES (Módulo 23 — `js/23-audio-world.js`)
- **Arquitectura central y síntesis procedural Web Audio API (`AUDIO`, `AUDIO_CATALOG`)**: mezclador maestro de 7 buses independientes (`master, music, ambient, sfx, voices, ui, radio`) + preferencia de audio espacial, desbloqueo seguro al primer gesto del usuario y persistencia en `S.audioCfg` + `islacero_audio`.
- **Identidad acústica por distrito, ciclo día/noche y clima**: capas dinámicas diferenciadas para *Barrio Sur, Distrito Central, Costa Dorada (Playa)* y *Puerto Industrial*, intensidad modulada por franja horaria (*mañana, mediodía, tarde, noche, madrugada*) y lluvia/tormentas/truenos reactivos al clima real.
- **Audio espacial, oclusión y prioridades**: atenuación por distancia, paneo estéreo, filtro pasa-bajos por oclusión de paredes/puertas/cabina vehicular, reverberación interior vs exterior, límite estricto anti-saturación (`MAX_VOICES = 14` con prioridades) y limpieza automática de emisores al cambiar de zona (`syncZoneEmitters`).
- **Conexión con el mundo vivo**: voces contextuales de NPC con timbre por personalidad (`playNpcVoice`), perfiles acústicos de negocios (`biz_colmado, biz_fryer, biz_workshop, biz_office`), electrodomésticos de `HOME` que solo suenan si están encendidos y con luz, motores diferenciados de vehículos, radio con 4 emisoras ficticias conectadas a noticias reales (`radioBroadcast`) y eventos emergentes (`emitEvent`).
- **Verificación**: `verify_audio_world.js` (17/17 pruebas obligatorias, 500 ticks en 0ms), `verify_modules.js` (23 módulos), `verify_phase1.js` y toda la regresión (`verify_vehicles_world.js`, `verify_interior_world.js`, `verify_home_system.js`, `verify_criminal_ecosystem.js`, `verify_business_ecosystem.js`, `verify_life_network.js`, `verify_education_v3.js`) — todo en verde.

## Corrección de Géneros, Apariencia, Natación y Estados de NPC (Módulo 24 — `js/24-npc-coherence.js`)
- **Causa raíz #1 (NPC femeninos con barba)**: `look(k)` en `07-render.js` no separaba género y asignaba `BD[r(3)]` (62.5% de probabilidad de barba) a todo NPC con `k > 352` (ej. Doña Elsa, Bañista Sofía, Bañista Lucía, Turista Maya, Hostess Luna, Estudiante Karla/Raysa). Resuelto con `NPC_COH.generateAppearance`, `inferGender` y `validateAppearance` (0 barbas accidentales en perfiles femeninos convencionales, conservando diversidad y soporte explícito `allowAtypical`).
- **Causa raíz #2 (Turistas nadando en el pavimento)**: los bañistas tenían `t:'swim'` estático sin detección geográfica de agua (`x >= 102.0 && z ∈ [-114, -32]`) ni transición al salir hacia tierra/ciudad. Resuelto con máquina de 8 estados (`en_tierra → acercandose_agua → entrando_agua → nadando → saliendo_agua → transicion_caminar → caminando`) + doble protección en `dAM()` (`07-render.js`) y corrección de `sit + mv`.
- **Verificación**: `verify_npc_coherence.js` (100F con 0 barbas, 100M equilibrados, todos los `NP+AM` validados, transición mar→orilla→ciudad sin natación en pavimento, persistencia en `islacero2`), `verify_modules.js` (24 módulos), `verify_phase1.js`, `verify_audio_world.js` y `verify_vehicles_world.js` — todo en verde.

## Presencia Física, Animaciones, ATMs 3D, Expansión Urbana, Parques y Celda Cerrada
- **Cajeros ATM físicos 3D**: 4 quioscos ATM exteriores (`k: 'atm'`) distribuidos en *Distrito Central, Barrio Sur, Costa Dorada* y *Puerto Industrial*, con pantalla 3D iluminada, depósitos/retiros/recargas/hackeo y animación + sonido al usarlos.
- **Expansión territorial, parqueos laterales, aceras y parques**: mapa ampliado (`WSIZE = 224`, `WX0 = -76`, `WZ0 = -148`), aceras más anchas con bordillos, bahías pintadas de estacionamiento paralelo a ambos lados de las avenidas, y 3 parques verdes (*Parque Comunitario Barrio Sur*, *Parque Cívico ampliado con fuente* y *Parque Paseo Costero*) con bancos 3D interactivos (`k: 'bench_park'`).
- **Celda de cárcel cerrada (`comisaria_p2`)**: rejas verticales de hierro renderizadas en `drawFloor()` y colisión estricta en `colFloor()` cuando `S.jail > 0`, encerrando físicamente al jugador dentro de Celda A hasta quedar en libertad.
- **Más objetos, herramientas, electrodomésticos y animaciones**: 10 nuevas herramientas/insumos (`taladro, sierra, multimetro, soldador, cinta_metrica, candado, detergente, jabon, pilas, termo_cafe`), 5 nuevos electrodomésticos funcionales (`microondas, licuadora, freidora_aire, purificador, tostadora`) y animaciones físicas (`anm(pl, ...)`) + audio en electrodomésticos, reparaciones, clases e instalación de equipos.
- **Verificación**: `verify_city_expansion_atm_jail.js`, `verify_modules.js` (24 módulos), `verify_phase1.js`, `verify_npc_coherence.js`, `verify_home_system.js` y `verify_audio_world.js` — todo en verde.

## ISLA CERO — RECONSTRUCCIÓN DEL SISTEMA DE COMBATE LIVE ACTION, ARMAS, APUNTADO Y MERCADO ARMAMENTÍSTICO (Módulo 25 — `js/25-combat-weapons.js`)
- **Fase 1 (Combate Live Action en tiempo real)**: eliminado el menú bloqueante `cqcDlg()` de `07-render.js`; `fight(n)` y controles directos (`F` golpe ligero, `G` golpe fuerte, `Q` empujón, `V` bloqueo, `C` esquiva, `Tab` fijar/cambiar objetivo + barra `#cqcBar`) operan en tiempo real dentro del mundo abierto con verificación de distancia real, combos, retroceso físico (knockback), interrupciones, fatiga y escalado `HUELLA`.
- **Fase 2 (Armas modulares, apuntado y disparo real)**: catálogo `WEAPON_CATALOG` (cortas, largas, deportivas, colección, policiales restringidas, improvisadas) con instancias únicas persistentes en `S.combatSys.weapons` (serie única, propietario, estado legal, desgaste, munición, precisión, retroceso, estabilidad); apuntado en tiempo real (`T`), retícula y dispersión dinámica en `COMBAT.drawOverlay(ctx)`, detección real por rayo-segmento (`Espacio` / botón `🔫`), recarga (`R`), enfundado (`H`), audio procedural (`AUDIO_CATALOG`: `gun_pistol, gun_rifle, gun_shotgun, melee_*`) y propagación acústica que dispara reacciones NPC (`flee, cover, call_police, surrender, defend`), expedientes en `CRIM` e impacto en `LIFE.rep`.
- **Fase 3 (Licencias ficticias, Armería Oficial y almacenamiento seguro)**: edificio físico **Armería Oficial Isla Cero** en Distrito Central (`-29, -64`, horario 09:00–18:00, stock estrictamente limitado y reposición lenta cada 7 días) + ventanilla de **Licencias Civiles** en Comisaría Metropolitana (requiere Cédula, día ≥ 7, sin antecedentes, tasa $180 y **5 días de espera/evaluación**). Almacenamiento seguro en viviendas propias/alquiladas (`HOME`).
- **Fase 4 (Mercado clandestino escaso y principio de dificultad)**: el dinero por sí solo NO otorga acceso a armas; el circuito clandestino exige día ≥ 10, reputación criminal (`S.hon.c >= 25`) y confianza con contactos (`>= 25`), con ofertas escasas, temporales y riesgo legal.
- **Fase 5 (NPCs armados justificados y confiscación policial real)**: solo policía, seguridad y criminales de alto riesgo portan armas (0 civiles comunes armados). Al ser arrestado (`arrestPlayer()`), `COMBAT.confiscateCarriedWeapons()` elimina efectivamente las armas ilegales/usadas del inventario del jugador, las marca como `incautada` y revoca la licencia.
- **Verificación**: `verify_combat_weapons.js` (18 pilares verificados), `verify_modules.js` (25 módulos, `node --check` limpio), `verify_phase1.js` (0 funciones sin uso), `verify_criminal_ecosystem.js` (12/12), `verify_home_system.js` (14/14), `verify_audio_world.js` (17/17) y `verify_city_expansion_atm_jail.js` — todo en verde.

## ISLA CERO — SISTEMAS FÍSICOS DE CRAFTING, COCINA, NEVERAS, DELIVERY, TIENDA ONLINE, ESTACIONAMIENTO, ATM Y PERSISTENCIA (Módulo 26 — `js/26-physical-life.js`)
- **Fase 1 (Correcciones críticas)**:
  - **Persistencia exacta de posición y migración (`S.saveVersion = 2`, `S.playerPos`, `islacero2_bak`)**: `save()` captura posición exacta `(x, z, fx, fm, dist, upFloorId, retPos)` y al recargar/actualizar `PHYS.restorePlayerPosition()` restaura la ubicación válida con chequeo de colisiones y migración automática de partidas v1 (incluyendo `S.fridge` legado) sin reiniciar al spawn inicial.
  - **Pagos bancarios de trabajo remoto**: `remoteWork()` en `03-systems.js` ahora deposita el salario directamente en `S.banks.cero` vía `PHYS.payToBank()` con `txId` único anti-duplicación en `S.txLog` (0 efectivo duplicado).
  - **ATMs físicos 100% interactivos**: corregido el filtro `if(!s.outdoor && (!s.b || s.b.open < .2))` en `near()` (`06-ui.js`), habilitando los 4 ATMs exteriores y los 3 bancos de parque.
  - **Estacionamiento inteligente (`PARKING_SPOTS`, `PHYS.findBestParking`)**: plazas clasificadas por dimensiones (`len, wd`) y categorías (`residencial, auto, moto, comercial, carga_descarga, reparto, ambulancia, servicios, bus, camion, patio_industrial`), integrado con `spawnAmb()` y repartidores.
- **Fase 2 (Crafting físico, cocina, neveras y talleres)**: el teléfono (`invDlg` / `craftDlg('cook','phone')`) pasa a **solo consulta de planos/recetas**; `craftItem(id, stationType)` exige estación física compatible (`cocina`, `mesa_trabajo`, `taller_mecanico`), ingredientes frescos y taller para modificaciones mayores de vehículos. Nevera/Congelador/Despensa con capacidad limitada, fechas de compra y deterioro/caducidad diferenciados (`fresco / maduro / vencido`).
- **Fase 3 (CeroEats — Delivery y trabajos de repartidor)**: pedidos a negocios reales (`Colmado de Rosa`, `Comedor Ejecutivo`, `Café Cristal`, `Bar Playa Oasis`), entrega en minutos de juego con repartidor NPC que estaciona y llega físicamente a la puerta (`en_puerta`), más trabajos de repartidor (`restaurante / independiente / paquetes`).
- **Fase 4 (CeroShop — Tienda en línea multi-día)**: compras de electrodomésticos, muebles, herramientas y canastas con entrega en **1–4 días de juego**, seguimiento de estados persistente por calendario y entrega sin duplicados (`deliveriesDone`).
- **Fase 5 (ATMs funcionales, seguridad y tinta)**: operaciones bancarias reales sin duplicación (`saldo, retirar, depositar, transferir`), reservas físicas por ATM, interacción criminal abstracta, alarma, daño persistente, investigación en `CRIM` y **sistema de tinta de seguridad** en cajeros protegidos (`atm_ciudad`, `atm_playa`) que marca al personaje e inutiliza los billetes manchados.
- **Verificación**: `verify_physical_life.js` (25/25 pruebas obligatorias), `verify_modules.js` (26 módulos, `node --check` limpio), `verify_phase1.js`, `verify_combat_weapons.js`, `verify_criminal_ecosystem.js` (12/12), `verify_home_system.js` (14/14), `verify_audio_world.js` (17/17) y `verify_city_expansion_atm_jail.js` — todo en verde.

## ISLA CERO — WORLD SPATIAL DIRECTOR (WSD): PLANIFICACIÓN URBANA, DISTRITOS, PARCELAS Y CONTROL ESPACIAL (Módulo 27 — `js/27-spatial-director.js`)
- **Diagnóstico de causa raíz**: la Armería Oficial (`-29, -64`) había quedado sobre el Parque Cívico (`-33..-19, -71..-57`), Torres del Sur (`-28, 24`) tocaba la Cancha Comunitaria y Casa de Doña Carmen (`-2, 24`) tocaba la Avenida Oeste porque los parques, canchas y carreteras no tenían registro espacial centralizado.
- **Mapa Maestro y Parcelas (`WSD.DISTRICTS`, `WSD.PROTECTED`, `WSD.ROADS`, `WSD.parcels`)**: registro espacial de los distritos, zonas protegidas, calzadas y aceras de 2 m derivadas de la red vial central y regional; las parcelas afectadas por infraestructura pública quedan protegidas.
- **Motor de validación (`WSD.validatePlacement`, `WSD.requestBuild`, `WSD.reserveSpace`, `WSD.expandBuilding`)**: la huella de cada construcción nueva debe coincidir con límites de celdas globales de 2 m, quedar enteramente dentro de una parcela disponible y evitar celdas ocupadas, reservas, calzadas, aceras, hitos y zonas protegidas.
- **Acceso peatonal y contador exterior**: una construcción nueva requiere frente conectado a una acera, entrada orientada a ese frente, corredor transitable de 2 m y ruta despejada hasta la acera. El contador de 1×1 m se ancla a una pared lateral, mantiene 1 m libre para servicio y reserva sus celdas junto con las del camino. `UBOX` se consolida por propiedad; la expansión regional también utiliza `WSD.requestBuild`.
- **Diagnóstico**: los rechazos informan parcela, coordenadas, celdas del edificio y del acceso, celda/objeto en conflicto y candidatos de contador cuando no cabe. La depuración muestra aceras, rutas, contadores y zonas de mantenimiento.
- **Sin recolocación automática**: `requestBuild` no busca una ubicación alternativa ni acepta `autoRelocate` como permiso para mover una construcción. El mundo existente se registra sin desplazar ni eliminar sus edificios; las huellas heredadas fuera de cuadrícula y las celdas compartidas aparecen en `WSD.auditWorld()` para corrección explícita.
- **Parcelas y manzanas**: los límites deben caer en líneas de 2 m. Una parcela personalizada válida sustituye las celdas de parcela base que cubre; no se permiten superposiciones entre parcelas personalizadas ni con terreno ocupado. El tamaño de la cuadrícula maestra es fijo.
- **Extensión Interior (`WSD.INT` + `S.spatial.interiors`)**: conserva la cuadrícula espacial local de 1 m y además valida las nuevas huellas de mobiliario con subceldas exclusivas de 0.5 m, límites interiores, paredes, puertas, colisiones y zonas de interacción. Los muebles heredados se conservan; las colocaciones nuevas desalineadas o que compartan subceldas se rechazan.
- **Límite de migración**: las construcciones heredadas se conservan sin desplazarlas. Las cajas existentes se reanclan solo cuando el espacio de pared y mantenimiento supera validación; edificios sin una parcela/acceso válidos quedan señalados en `WSD.auditWorld()` y no reciben una ruta ficticia. No se generó en esta continuación una nueva manzana visual de prueba.
- **Verificación actual**: `node --check` y `git diff --check` pasan. Un harness aislado de WSD confirmó construcción válida, rechazo por huella desalineada, puerta mal orientada, ruta obstruida y duplicado; también verificó que el contador queda anclado y que ruta/contador reservan celdas. La auditoría del mundo real debe seguir revisándose en el juego, pues los edificios heredados no se han reorganizado.

## ISLA CERO — EXPANSIÓN DEL MUNDO, ESCALA GEOGRÁFICA Y CRECIMIENTO DEL MAPA JUGABLE (Módulo 28 — `js/28-world-expansion.js`)
- **Ampliación física real sin mover los 4 distritos originales**: terreno ampliado a `WSIZE = 384` (`WX0 = -160, WZ0 = -220`, límites jugables `[-136..105.5] × [-196..124]`), manteniendo exactas las coordenadas del núcleo urbano (`Barrio Sur`, `Distrito Central`, `Zona Industrial`, `Costa Dorada`) para 100% compatibilidad con partidas guardadas.
- **Jerarquía geográfica expandible (`ISLA → REGIONES → DISTRITOS → SECTORES → MANZANAS → PARCELAS`)**: 4 regiones (`reg_urbana`, `reg_oeste`, `reg_norte`, `reg_sur`) y 6 nuevos distritos explorables (*Lomas del Oeste, Valle Verde, Parque Logístico Norte, Bahía Esmeralda, Ensanche Sur, Complejo Industrial Sur*) + APIs `addRegion / addDistrict / addSector` integradas directamente en `WSD`.
- **Carreteras regionales, áreas protegidas, crecimiento urbano y streaming LOD**: Autopista Periférica Norte, Carretera Periférica Sur y Carretera Rural del Oeste; Reserva Forestal Valle Verde y Playa Virgen Bahía Esmeralda protegidas en `WSD.PROTECTED`; tiempos reales de viaje (`estimateTravel`), crecimiento urbano progresivo vía `WSD.requestBuild()` (`urbanGrowthTick`), carga/descarga LOD por región (`streamRegions / unloadRegion / loadRegion`) preservando datos y persistencia en `S.worldExp`.
- **Mapa general multi-zoom (`WORLD_EXP.drawIslandMap`)**: 6 niveles de zoom (*Isla → Región → Distrito → Sector → Manzana → Parcela*) con controles `🔍 Acercar / 🔎 Alejar` en CERO-TEL.
- **Verificación**: `verify_world_expansion.js` (15/15 pruebas obligatorias), `verify_spatial_director.js` (13/13), `verify_interior_spatial.js` (12/12), `verify_physical_life.js` (29/29), `verify_modules.js` (28 módulos) y `verify_phase1.js` — todo en verde.

## ISLA CERO — SISTEMA DE CUADRÍCULA MAESTRA, PARCELAS VARIABLES Y ALINEACIÓN ESPACIAL MODE 7 (`WSD.GRID`, v3.0)
- **Separación Mundo Lógico vs Representación Mode 7**: `WSD.GRID` en `js/27-spatial-director.js` implementa conversiones bidireccionales exactas `worldToScreen(x,y,z)` ↔ `screenToWorld(sx,sy)` y `worldToCell` ↔ `cellToWorld` (<0.05m de error) manteniendo 100% independientes las coordenadas reales respecto al zoom, horizonte o perspectiva de cámara.
- **Cuadrícula Maestra, Manzanas, Parcelas Variables, Snap y Rotación**: cuadrícula fija (`cellSize = 2m`), ocupación por identificador de celda, parcelas de tamaños/formas variadas (`createParcel`), ajuste de huella a límites de celda (`snapToGrid`), rotación real `0/90/180/270°` (`rotatedDims`) y colocación estricta en parcela (`placeOnParcel`) sin desbordes ni recolocación para resolver conflictos.
- **Depuración Mode 7 en Vivo (`F3` o botón en Mapa) y Colocación Manual**: `WSD.GRID.drawDebugOverlay(ctx)` proyecta sobre el terreno real con la misma matemática Mode 7 la cuadrícula, parcelas por estado, zonas protegidas, huellas de edificios, previsualización manual (`startManualPlace / rotateManualPreview / confirmManualAt`) e inspector de celda (`inspectAt`). Persistencia en `S.spatial` (`blocks`, `customParcels`, `gridCellSize`).
- **Verificación**: `verify_mode7_grid.js` (13/13 pruebas obligatorias), `verify_spatial_director.js` (13/13), `verify_interior_spatial.js` (12/12), `verify_world_expansion.js` (16/16), `verify_modules.js` (28 módulos) y `verify_phase1.js` — todo en verde.

## 2026-12-06 — Vida Cotidiana, Edificios, Negocios, NPCs, Tránsito y Problemas en la Expansión (`EXP_LIFE`, v3.1)
- Nuevo módulo [js/29-expansion-life.js](./js/29-expansion-life.js) (`EXP_LIFE`) poblando y conectando los **6 distritos expandidos** (`lomas_oeste`, `valle_verde`, `centro_norte`, `bahia_norte`, `ensanche_sur`, `parque_ind_sur`):
  - **18 edificios transitables y funcionales** (supermercado, clínica comunitaria, residenciales alquilables/comprables, cafetería, finca agrícola, cooperativa campesina, cabaña ecoturística, terminal regional de guaguas, centro logístico, estación de autopista, eco-resort, chiringuito, escuela de surf, colmado-ferretería, condominio, centro comunitario/escuela nocturna, fábrica textil, taller pesado y comedor obrero) + **23 viviendas/naves secundarias** validadas por `WSD`.
  - **31 nuevos NPCs regionales** (dueños con horarios + vecinos, campesinos, camioneros, pescadores, turistas y obreros con rutas y rumores propios en `RUM_DIST`).
  - **20 vehículos regionales** (`TR`, incluyendo guaguas, camiones, motos, 2 patrullas y 1 ambulancia) + **15 bahías de parqueo** (`PK`) y red de transporte público ampliada a los **10 distritos** (`TRANSIT_STOPS`).
  - **6 problemas regionales dinámicos** rotativos integrados en la Agenda (`PHYS.getAgenda()`), noticias y diálogos de los locales.
  - Limpieza de bloques skyline obsoletos en los antiguos bordes (`05-city.js`) y función `rebakeGround()` (`07-render.js`) para pisos interiores y parqueos Mode 7.

## 2026-12-06 — Reestructuración Espacial, 10 Distritos Completos, Semáforos, ATMs, Economía y Misiones (`v3.2`)
- **Fase 1 (Base Espacial)**: Parcelas regionales reconstruidas a **8×8 m** con intersección geométrica real ([js/28-world-expansion.js](./js/28-world-expansion.js)), prioridades de ocupación `WSD.PRIORITY`, validación contra hitos `LM` y auditoría `WSD.INT.auditAllFloors()` ([js/27-spatial-director.js](./js/27-spatial-director.js)).
- **Fase 2–3 (6 Distritos + Infraestructura)**: 143 edificios totales (`66` transitables), **16 plantas `FLOORS`** (`lomas_home` y `ensanche_apto`), **24 semáforos 3D (`TL`)** cubriendo los 8 cruces regionales, **34 hitos 3D (`LM`)**, **10 cajeros ATM físicos** conectados a `PHYS` ([js/26-physical-life.js](./js/26-physical-life.js)) y **10 obras evolutivas `URBAN`** (`LOT_09` y `LOT_10` en Ensanche Sur, [js/12-city-alive.js](./js/12-city-alive.js)).
- **Fase 4–8 (Vida Autónoma, Economía, Misiones, Núcleo y Audio)**: `150` NPCs (`isWaterZone` ampliado a Bahía Esmeralda en [js/24-npc-coherence.js](./js/24-npc-coherence.js)), eventos urbanos autónomos, economía agrícola por oferta/demanda (`EXP_LIFE.AGRO`), CeroEats/CeroShop conectados a viviendas de expansión, **6 misiones regionales** en `MISSIONS`, **10 problemas dinámicos**, mejoras del núcleo (*Cine-Teatro Cero*, *Farmacia del Malecón*, parqueos en Costa Dorada, props/viviendas en El Puerto), paisajes sonoros para los 10 distritos ([js/23-audio-world.js](./js/23-audio-world.js)) y persistencia completa de `S.worldExp` ([js/01-state.js](./js/01-state.js)).
- **Fase 9 (Validación)**: 8 suites superadas al 100% (`verify_v32_full.js` 10/10, `verify_modules.js`, `verify_phase1.js`, `verify_expansion_life.js` 9/9, `verify_mode7_grid.js` 13/13, `verify_spatial_director.js` 13/13, `verify_interior_spatial.js` 12/12, `verify_world_expansion.js` 16/16).

## 2026-12-06 — Infraestructura y Economía Sistémica (`INFRA`, v3.3 · Fases A–L)
- Nuevo módulo [js/30-infra-economy.js](./js/30-infra-economy.js) (`INFRA`) persistido en `S.infra` ([js/01-state.js](./js/01-state.js)):
  - **14 recursos finitos** con origen, productor, capacidad, demanda, pérdidas, precio dinámico y estado (`normal / tenso / escaso / critico`).
  - **CEROENERGÍA**: Central Termoeléctrica (consume diésel real), Parque Solar con baterías, excedente industrial, 10 subestaciones distritales y generadores privados con tanque/ruido/averías, conectados a `hasPower()`/`homePower()`/`uboxDlg()` ([js/03-systems.js](./js/03-systems.js)).
  - **CEROAGUA**: Planta de Tratamiento dependiente de electricidad de la subestación Puerto, pozos de Valle Verde, 10 depósitos distritales, presión, fugas, contaminación y cisterna doméstica con nivel real conectados a `hasWater()`.
  - **CERORED**: Centro de Datos y 10 nodos distritales (`activo / lento / respaldo / caido`) conectados a `homeNet()` y transferencias ATM en [js/26-physical-life.js](./js/26-physical-life.js) (manteniendo efectivo local operativo).
  - **CERO PETRÓLEO**: Gasolina, Diésel y GLP diferenciados, terminal portuaria, cisternas y 5 estaciones.
  - **Alimentos, Bebidas y Refrigeración**: marcas ficticias, inventarios finitos en 12 comercios, camiones de `CEROLOGÍSTICA` y temperatura de neveras (`fridgeTemp`) con deterioro real en apagones prolongados y sabotajes `UBOX`.
  - **Puerto (Import/Export)**, **9 Empresas** (públicas, privadas y mixtas), **5 Crisis Sistémicas Encadenadas**, jugabilidad emergente (vender respaldo eléctrico, repartir agua, reparar averías, importar/exportar) y **App «🌐 Redes» en CERO-TEL** con mapa visual de 4 capas ([js/06-ui.js](./js/06-ui.js)).
- **Verificación**: `verify_infra_economy.js` (**18/18** pruebas obligatorias) + 7 suites de regresión superadas (30 módulos ordenados).

## 2026-12-06 — Catálogo de Objetos 3D Funcionales (`OBJ3D`, v3.4)
- Nuevo módulo [js/31-objects-3d.js](./js/31-objects-3d.js) (`OBJ3D`) persistido en `S.obj3d` ([js/01-state.js](./js/01-state.js)):
  - **54 objetos 3D funcionales en 8 categorías** (*Hogar, Baño, Mobiliario, Tecnología, Comercio, Infraestructura, Industria, Ciudad*) con consumo eléctrico (`powerW`), consumo de agua (`waterL`), conectividad (`needsNet`), capacidad, desgaste, averías, reparación y temperatura real.
  - **11 nuevos renderizadores cartoon 3D** en `furn(it)` ([js/08-main.js](./js/08-main.js)): `stove`, `washer`, `ac_unit`, `fan`, `tv`, `toilet`, `sink`, `router`/`pos`, `vending`, `hydrant`, `generator`/`compressor`/`boiler`/`solar_panel`/`forklift`.
  - **Efectos sistémicos reales** conectados a `INFRA`: neveras/congeladores pierden conservación al cortarse la luz; inodoro/lavamanos/ducha consumen agua real (ducha detecta `calentador` para agua caliente); lavadora exige electricidad + agua + detergente; aire acondicionado/abanico modifican temperatura interior; router y terminal POS responden a CERORED; NPCs usan objetos sin atravesarlos (`OBJ3D.npcUseObject`).
- **Verificación**: `verify_objects_3d.js` (**11/11** pruebas obligatorias) + `verify_infra_economy.js` (18/18) + `verify_v32_full.js` (10/10) + `verify_modules.js` (31 módulos) + `verify_phase1.js`.

## 2026-12-06 — Inteligencia, Conocimiento Semántico y Comportamiento de NPCs (`NPC_MIND`, v3.5)
- Nuevo módulo [js/32-npc-mind.js](./js/32-npc-mind.js) (`NPC_MIND`) persistido en `S.npcMind` ([js/01-state.js](./js/01-state.js)):
  - **Conocimiento semántico de objetos (`OBJECT_SEMANTICS`)**: relaciona 16 familias de objetos 3D con función, necesidades satisfechas, requisitos (`electricidad`, `agua`, `internet`, `combustible`, `detergente`), tiendas donde comprarlos y alternativas reales.
  - **Necesidades, personalidad, conocimiento parcial y memoria compacta**: cada NPC conoce solo lugares de su distrito y ocupación, conserva hasta 12 recuerdos y 10 hechos aprendidos que guían decisiones futuras (evitando comercios con mala experiencia o stock agotado).
  - **Adquisición y planificación real (`decideAndAct`)**: compras que reducen stock real de `INFRA.shops` y dinero del NPC, alternativas sin dinero (trabajar o pedir prestado), detección de nevera averiada + contratación de técnico (`hireTechnician`), adaptación a cortes de agua, apagones y caída de `CERORED`.
  - **Comunicación contextual y aprendizaje social**: `npcToNpcTalk()` transmite hechos/lugares reales entre NPCs, `merchantStockReport()` informa stock agotado y `contextualDialogue()` está integrado en `LIFE.converse()` ([js/17-life-network.js](./js/17-life-network.js)).
- **Verificación**: `verify_npc_mind.js` (**12/12** escenarios obligatorios) + `verify_objects_3d.js` (11/11) + `verify_infra_economy.js` (18/18) + `verify_v32_full.js` (10/10) + `verify_modules.js` (32 módulos) + `verify_phase1.js`.

## 2026-12-06 — Arquitectura de Información, Instituciones y Acceso a Datos (`INFO_GOV`, v3.6)
- Nuevo módulo [js/33-info-institutions.js](./js/33-info-institutions.js) (`INFO_GOV`) persistido en `S.infoGov` ([js/01-state.js](./js/01-state.js)):
  - **6 capas formales de acceso**: `estado_real`, `conocimiento_npc`, `institucional`, `publica`, `privada` y `confidencial`.
  - **9 instituciones y dominios**: *CEROENERGÍA*, *CEROAGUA*, *CERORED*, *Gobierno Municipal*, *Policía Metropolitana*, *Sistema de Salud*, *Puerto y Aduanas*, *Empresas Privadas* y *Organizaciones Comunitarias* (reutilizando `INFRA`, `URBAN`, `S.charges` y `B` sin duplicar entidades).
  - **Control de acceso estricto (`canAccess`)**: un ciudadano no puede ver inventarios privados de supermercados ni telemetría interna; los propietarios ven solo su local y proveedores; los técnicos ven averías asignadas; el Puerto ve sus contenedores; y el jugador desbloquea terminales autorizadas al obtener empleo en una institución ([js/03-systems.js](./js/03-systems.js)).
  - **Teléfono CERO-TEL ciudadano** ([js/06-ui.js](./js/06-ui.js)): muestra avisos públicos generales, reportes ciudadanos y solo las terminales donde el jugador tiene autorización real.
  - **Propagación social diferenciada**: noticias confirmadas, rumores, opiniones y noticias falsas que no llegan automáticamente a todos los NPCs hasta propagarse (`spreadToNpc`).
- **Verificación**: `verify_info_institutions.js` (**10/10** pruebas obligatorias) + `verify_npc_mind.js` (12/12) + `verify_objects_3d.js` (11/11) + `verify_infra_economy.js` (18/18) + `verify_v32_full.js` (10/10) + `verify_modules.js` (33 módulos) + `verify_phase1.js`.


## 2026-12-06 — Rediseño UX: Mochila Visual Independiente, Interacciones Vivas 3D y Animaciones (`v3.7`)
- **Mochila visual fuera del teléfono CERO-TEL** ([index.html](./index.html), [css/styles.css](./css/styles.css), [js/01-state.js](./js/01-state.js), [js/06-ui.js](./js/06-ui.js), [js/08-main.js](./js/08-main.js)):
  - Se retiró la app «Inventario» de la pantalla principal de **CERO-TEL** y se añadió el botón dedicado `🎒` (`#bI`) en el HUD inferior derecho con contador en vivo (`#ibdg`) y atajo de teclado `I`.
  - Nuevo diseño de **Mochila en cuadrícula visual** (`invDlg(cat)` + `invAction()`): barra de peso/espacio, pestañas de filtro (`Todo`, `Comida`, `Equipo`, `Docs y Ropa`) y tarjetas con botones directos (`Comer`/`Beber`/`Consumir`/`Equipar`/`Soltar`) que ejecutan animaciones 3D inmediatas.
- **Interacciones modernas no bloqueantes (`#dlg.live-dock`)**:
  - Las interacciones del mundo (NPCs, comercios, electrodomésticos, muebles, `UBOX`) ahora usan un dock flotante inferior con píldoras horizontales, atajos `1–6` y sin velo oscuro (`#scrim`), manteniendo la escena 3D 100% visible en tiempo real.
- **Animaciones físicas 3D y diálogos vivos sobre los personajes**:
  - `triggerActionVisuals()` orienta cara a cara al jugador y al NPC (`fx`/`fm`), reproduce animaciones acordes a cada acción (`talk`, `eat`, `drink`, `smoke`, `hammer`, `wave`, `cheer`, `punch`, `argue`) y proyecta lo que dice el NPC en globos de diálogo 3D multilínea (`bub()` mejorado con cola y ajuste de línea) sobre su cabeza en tiempo real.
- **Verificación**: `verify_ux_v37.js` + suites de regresión (`verify_info_institutions.js`, `verify_npc_mind.js`, `verify_objects_3d.js`, `verify_infra_economy.js`, `verify_v32_full.js`, `verify_modules.js`, `verify_phase1.js`).

## 2026-12-06 — Menú Radial Contextual tipo Los Sims 4 y Clic Directo 3D (`v3.8`)
- **Menú radial contextual (`#pie`, `#pieHub`, `#pieRing`)** ([index.html](./index.html), [css/styles.css](./css/styles.css), [js/06-ui.js](./js/06-ui.js)):
  - Reemplaza los recuadros de diálogo invasivos en interacciones del mundo (NPCs, muebles, electrodomésticos, tiendas, vehículos, `UBOX` y menú propio `🧍 Yo`) por un **anillo radial flotante anclado a la posición 3D proyectada (`PJ`) del objetivo**, sin velo oscuro (`#scrim`) ni paneles que tapen la escena.
  - Priorización contextual inteligente (acciones rápidas/urgentes y «Hablar» directamente en el anillo raíz + categorías desplegables y paginación `Más ⋯` hasta 6 pétalos por anillo, con atajos `1–6`).
  - Al elegir una acción real, el anillo se cierra inmediatamente para observar la **animación 3D física** (`talk`, `eat`, `drink`, `smoke`, `hammer`, `wave`, `cheer`, `punch`, `argue`), el **globo 3D vivo sobre el NPC** (`bub()`) y un **subtítulo flotante no bloqueante (`#sub`)** durante 5 segundos.
  - **Clic/toque directo en el lienzo 3D (`#cv`)**: tocar un NPC u objeto cercano abre el menú radial directamente sobre él; tocar fuera lo cierra.
- **Verificación**: `verify_ux_v38.js` (9/9) + suites de regresión completas.

## 2026-12-06 — Expansión Total del Menú Radial 3D y Eliminación de Residuos Clásicos (`v3.9`)
- **Unificación radial completa (`#pie` + `#pieChip`)** ([index.html](./index.html), [css/styles.css](./css/styles.css), [js/02-world.js](./js/02-world.js), [js/03-systems.js](./js/03-systems.js), [js/06-ui.js](./js/06-ui.js), [js/08-main.js](./js/08-main.js)):
  - **Vehículos (`vehDlg` + Maletero/Guantera)**, **Cajas exteriores (`uboxDlg`)**, **Puertas cerradas (`closedDoorDlg`)**, **Submenús de comida en tiendas (`collapseShopItems`)**, **Mostradores sin vendedor / enemistad**, paradas de bus, tiendas de insumos y electrodomésticos abren ahora directamente en el **menú radial flotante `#pie`** (sin residuos de ventanas modales RPG).
  - Nuevo **chip de estado contextual `#pieChip`** encima del núcleo radial (`❤️ Pana (+42)`, `⛽85% · 🔧92% · 🛞88%`, `⚡OK · 💧OK · 📡OK`, `🔒 Cerrado · Horario`).
  - Los avisos sin acciones (`0` opciones) ya no abren ventanas `#dlg` vacías: se muestran directamente en el subtítulo flotante no bloqueante `#sub`.
  - **Seguimiento en vivo (`updatePiePos`)**: en `loop()`, el anillo radial acompaña en tiempo real la posición proyectada de NPCs en movimiento.
- **Verificación**: `verify_ux_v39.js` (10/10) + suites de regresión completas.

## 2026-12-06 — Vida Caribeña, Equipamiento Comercial, Basura/Zafacones, Betas, Dominó y Conchos (`CARIB`, v4.2)
- Nuevo módulo [js/34-caribbean-life.js](./js/34-caribbean-life.js) (`CARIB`) persistido en `S.carib`:
  - **Anti-inundación visual en pantalla** ([js/08-main.js](./js/08-main.js), [js/06-ui.js](./js/06-ui.js)): límite estricto de **máximo 2 globos 3D simultáneos** priorizados por conversación activa y proximidad (`<10m`), eliminación del botón innecesario «Catálogo de Objetos 3D» en [js/31-objects-3d.js](./js/31-objects-3d.js) y sujeción segura de pétalos del anillo radial `#pie` en pantallas móviles.
  - **Cajas de Fusibles (`UBOX`) funcionales en TODOS los edificios transitables y casas** + tablero eléctrico interior (`fusebox`) en viviendas.
  - **Equipamiento comercial 3D y habitaciones extra (`FLOORS`)**: **Cajas Registradoras** (`register`), **Vitrinas** (`vitrina`), **Bóvedas/Cajas Fuertes** (`vault`), **Neveras comerciales** y **5 habitaciones extra de negocios** (`banco_boveda`, `pawn_trastienda`, `casino_oficina`, `colmado_almacen`, `cafe_cocina`).
  - **Acumulación de Basura, 12 Zafacones 3D y Camiones de Basura (`Aseo Urbano`)**: acumulación progresiva con bolsas desbordadas y moscas, reciclaje/limpieza remunerada, camiones que se detienen en el carril causando **tapones reales** al recoger y retrasos realistas de días en pasar.
  - **Crianza y Jugadas de Peces Beta (`betta_tank`)**: 4 razas, alimentación, cambio de agua real (`hasWater`), entrenamiento con espejo, cruce/crianza genética y apuestas en jugadas.
  - **Dominó Caribeño jugable (`CARIB.openDomino`)**: 28 fichas reales, mano de 7 fichas, pase, tranca, apuestas y animación `slam`.
  - **Guaguas Concho y Carros Concho con 3 Sindicatos (`FENATRACERO`, `Ruta Sur`, `Puerto`)**: cobradores voceando la ruta, abordables/usables (`¡Parada!`), afiliación sindical, turnos de chofer/cobrador y paros.
- **Verificación**: `verify_carib_v42.js` (10/10) + todas las suites de regresión (34 módulos).

## Continuación — Manzana de prueba geométrica
- La vista independiente [isla-cero-grid.html](./isla-cero-grid.html) muestra una manzana de validación sin alterar ni reubicar edificios del mundo principal.
- [js/51-property-grid-system.js](./js/51-property-grid-system.js) genera y audita **8 viviendas, 4 negocios y 1 edificio público**; comprueba límites y separaciones de parcelas, calzadas/aceras protegidas, huellas, reserva exclusiva de subceldas de 0.5 m, rutas continuas de puerta a acera y contadores de 1 × 1 m anclados con área de mantenimiento.
- La manzana supera la auditoría visual (**8/8, 4/4, 1/1; 0 fallos**) y prueba orientaciones de entrada hacia calles distintas. Las comprobaciones negativas rechazan caminos desconectados o sobre calzadas, posiciones desalineadas y contadores desanclados.
- **Límite pendiente del mundo existente**: la última auditoría de WSD registró 69 edificios sin ruta/acceso validado, 69 huellas desalineadas y 32 incidencias de contador. Se conservan para diagnóstico; no se recolocan ni corrigen automáticamente.

## Generación procedimental al iniciar partida
- [js/52-procedural-world.js](./js/52-procedural-world.js) genera construcciones al comenzar una partida nueva, tanto desde el creador de personaje como desde «Jugar rápido»; continuar una partida guardada no vuelve a generar el mundo.
- Cada construcción se asigna a una parcela disponible con frente peatonal y pasa por `WSD.validatePlacement()` y `WSD.requestBuild()`. La distribución usa semilla guardada, cuadrícula de 2 m y tamaños compatibles con las parcelas existentes.
- Objetivo por mundo: **10 viviendas, 8 comercios, 2 edificios públicos y 4 talleres/almacenes**. La partida conserva el informe y los IDs creados; un reinicio retira solo construcciones personalizadas anteriores y reconstruye los índices de los 10 distritos antes de validar.
- Se difiere la actualización de la textura del suelo durante las colocaciones y se restaura la base visual antes de regenerar, evitando acumulación de huellas al iniciar varias partidas en la misma sesión.

## Fase II-B — Auditoría económica y supervivencia empresarial
- Se incorporó una auditoría diaria persistente por negocio en [js/18-business-ecosystem.js](./js/18-business-ecosystem.js): capital inicial, caja antes/después, caja bancaria, ventas, clientes, demanda potencial, mercancías, transporte, salarios, alquiler, electricidad, agua, internet, impuestos, mantenimiento, deuda, intereses, pérdidas, beneficio neto, inventario y capacidad.
- Se incorporó un ledger de circulación económica con origen, destino, cuenta, importe y causalidad; los movimientos comerciales, compras y salarios quedan registrados en lugar de tratarlos como valores sin fuente.
- Los indicadores derivados están disponibles en `healthIndicators()` y no se muestran como omnisciencia en el teléfono normal: liquidez, rentabilidad, endeudamiento, abastecimiento, demanda, productividad, competitividad, riesgo y días estimados de supervivencia.
- Los propietarios evalúan alternativas antes del cierre; las acciones solo afectan recursos reales y quedan registradas. La reducción de compras, el precio, la promoción y la suspensión temporal no crean dinero ni inventario.
- El protocolo contractual de [js/18-business-ecosystem.js](./js/18-business-ecosystem.js) admite solicitud, propuesta, contraoferta, aceptación, rechazo, vencimiento e incumplimiento para abastecimiento, arrendamiento, empleo, financiación, servicios, asociación, compraventa y distribución.

### Evidencia reproducible de cierres tempranos
- Semilla 17: el Taller de Chino cerró el día 6. En el ledger de cierre no registró ventas ni demanda potencial en ese día; acumuló $68 de gastos netos frente a $0 de ventas y terminó con caja $-88. Los costos fueron $28 de salarios, $22 de alquiler, $6 de electricidad y $12 de mantenimiento.
- Semilla 29: el Taller de Chino cerró el mismo día 6 con el mismo resultado económico: $0 de ventas, $68 de pérdida neta y caja $-88.
- Semilla 17: el Colmado de Rosa cerró el día 33. Tenía demanda potencial registrada (24) pero inventario agotado y $0 de ventas en el cierre; el costo fue $58 netos por $36 de salarios, $14 de alquiler, $1 de electricidad y $7 de mantenimiento, con pérdidas de 16 unidades.
- Semilla 29: el Colmado de Rosa cerró el día 39. Tenía demanda potencial registrada (24), inventario agotado y $0 de ventas en el cierre; el costo fue $58 netos por $36 de salarios, $14 de alquiler, $1 de electricidad y $7 de mantenimiento, con pérdidas de 18 unidades.
- Las cifras identifican las causas económicas verificables: falta de ventas/demanda satisfecha en el taller y agotamiento sin caja para reabastecer en el colmado. No hay evidencia de cobro duplicado ni creación gratuita de caja en estos cierres.

### Verificación actual
- La suite completa pasó con 303 pruebas y 0 fallos.
- Las simulaciones autónomas de 365 días con semillas 17 y 29 finalizaron sin excepciones.
- Se mantiene el cierre como resultado posible, no como tasa artificial impuesta. Los propietarios pueden aplicar decisiones preventivas reales y conservar su propiedad, patrimonio personal y capacidad de reabrir, recuperar empleo o emprender.

## Fase III — Ciclos productivos y cierre funcional
- Se añadió auditoría de ciclos económicos por negocio en `BIZ_ECO.auditEconomicCycles()`, consultando demanda, consumidores, capacidad, inventario, proveedores, pedidos, entregas, transacciones, pagos y residuos sin estados paralelos.
- Se añadió trazabilidad de ciclo por negocio mediante `cycleLedger`; el colmado registra stock bajo, demanda futura, cotización, negociación, pedido, pago, recepción, reposición y consumo.
- El taller distingue ahora demanda de reparaciones reales de venta de mercancía. Una avería vehicular genera orden de trabajo, diagnóstico, reparación mediante `VEH_WORLD.repairUnit()`, pago real del propietario del vehículo y actualización de caja del taller.
- Los vehículos autónomos acumulan desgaste verificable en motor, neumáticos, frenos y batería, sin crear averías artificiales para garantizar ventas.
- La migración persistente de `01-state.js` conserva contratos, ledger de circulación, eventos económicos y secuencias del ecosistema empresarial.
- Validación real en navegador normal: se creó una partida independiente, se guardó un contrato y un ciclo de stock bajo, se recargó la página y ambos registros permanecieron disponibles; en `?sandbox=1` el guardado sigue deshabilitado por diseño.

## Fase IV — Reevaluación autónoma de la economía

### Método
- Simulaciones deterministas de 365 días con semillas **17 y 29**, ejecutando negocio, vehículos, infraestructura y director estratégico en el orden diario del juego.
- Se usaron 12 NPC reales del reparto estratégico con $600 iniciales, sin estipendios añadidos ni cambios de precios base o balance. El diagnóstico instrumenta ventas, costos, pedidos, recepciones, cierres, reaperturas, vehículos y decisiones.
- La comparación histórica disponible procede de las simulaciones previas: Chino cerró el día 6 en ambas semillas; Rosa cerró los días 33 y 39. Esos registros no guardaban ventas acumuladas ni pedidos, así que no se inventan cifras históricas para esas columnas.

### Resultados registrados
| Semilla / negocio | Cierres y reaperturas | Ventas acumuladas | Pedidos / mercancía recibida | Compras / transporte | Beneficio neto acumulado | Caja al cierre final |
|---|---|---:|---:|---:|---:|---:|
| 17 · Taller de Chino | Cerró día 6; sin reapertura | $0 | 0 / 0 | $0 / $0 | -$380 | -$60 |
| 17 · Colmado de Rosa | Cerró días 23, 48 y 68; reabrió 40 y 60 | $2,363 | 10 / 180 uds. | $1,134 / $120 | -$973 | -$102 |
| 29 · Taller de Chino | Cerró día 6; sin reapertura | $0 | 0 / 0 | $0 / $0 | -$380 | -$60 |
| 29 · Colmado de Rosa | Cerró días 20, 30, 50, 70, 90 y 110; reabrió 20, 40, 60, 80 y 100 | $3,291 | 20 / 360 uds. | $1,530 / $240 | -$2,179 | -$147 |

- En las dos semillas Rosa volvió a abrir con capital propio de $250 por reapertura, sin garantía de supervivencia. El día 100 de la semilla 29 Chino invirtió $250 y asumió el colmado; volvió a cerrar el día 110.
- El indicador de patrimonio líquido al día 365 por negocio —efectivo personal del propietario más caja, reserva, banco e inventario a costo, menos deuda e impuestos; excluye inmueble y equipo— fue $678 para el taller de Chino y $365 para el colmado en semilla 17; en semilla 29 fue $623 para el taller y $200 para el colmado. En esta última semilla Chino es propietario de ambos, así que su efectivo personal aparece en las dos estimaciones y no deben sumarse ni interpretarse como patrimonio total personal. En el primer cierre del taller, Chino conservaba $596/$594 personales, 24 unidades de inventario y caja empresarial de -$60.
- La primera quiebra de Rosa ocurrió antes que en el registro histórico (día 23/20 frente a 33/39), pero hubo recapitalizaciones posteriores. El último cierre fue más tarde (día 68/110), no una recuperación estable. El reparto estratégico y los sistemas integrados difieren de la simulación histórica con vecinos genéricos, por lo que la diferencia de fechas no mide únicamente el efecto del abastecimiento.
- Se registraron reducciones preventivas de precio aplicadas cinco veces por semilla para Rosa y una para Chino. No se modificaron balances monetarios; las acciones y su aplicación quedan en `preventiveLog`.

### Integración comprobada y límites
- **Abastecimiento:** todos los pedidos medidos se recibieron y quedaron pagados; no había pedidos pendientes al día 365. Se detectó una duplicación: `orderSupplies()` ya despachaba un camión y `VEH_WORLD.dailyTick()` volvía a despachar mercancía sin pedido pagado. Un pedido de 18 unidades podía dejar 34 en inventario. Ahora la entrega logística referencia el pedido persistente, el inventario lo actualiza solo `BIZ_ECO` y los pedidos antiguos en tránsito se enlazan al cargar. Pruebas cubren ambos casos.
- **Reparaciones:** cero reparaciones completadas en ambas semillas; tres vehículos tenían desgaste suficiente al día 63 y los tres talleres existentes estaban cerrados. Los propietarios tenían efectivo para los costos estimados ($28–$29), así que el bloqueo observado fue falta de un taller operativo, no falta de dinero. Los intentos anteriores al desgaste real se rechazaron como `sin_averia_detectada`.
- **Prevención:** los propietarios evaluaron el cierre y ajustaron precios, pero esas acciones no evitaron las quiebras. El registro preventivo ahora incluye las modificaciones y distingue las acciones aplicadas; alcanzar el precio mínimo ya no se registra como cambio exitoso.
- **Contratos:** cero contratos negociados o ejecutados espontáneamente en las dos simulaciones. El protocolo existe y sus operaciones aisladas pasan pruebas, pero todavía no está conectado a decisiones autónomas de compra, financiación o empleo.
- **Conclusión:** la sociedad sí registra consumo, abastecimiento pagado, cierres, reinversiones y cambios de propietario con recursos existentes. No se demuestra aún un ciclo autónomo completo de reparación ni negociación contractual; por tanto, la Fase IV no debe declararse completada ni las dificultades empresariales resueltas.

## Auditoría de iniciativa, decisiones y ejecución autónoma

### Flujo real de activación

| Sistema | Necesidad y detección | Selección, validación y frecuencia | Bloqueos y consecuencia |
|---|---|---|---|
| Reparaciones | `BIZ_ECO.dailyTick()` detecta vehículo propio del NPC con daños o componente bajo 85 y crea `auto_serv`; no se incrementa por tiempo sin avería. | La decisión operativa es diaria; `chooseBusinessForNeed()` filtra talleres, avería, cotización, presupuesto y stock. `executeNpcPurchase()` vuelve a validar operación, mecánico, liquidez y contrato; `VEH_WORLD` ejecuta la reparación y consume repuesto. | Taller cerrado/no operativo, sin mecánico, repuesto o fondos. Se conserva el vehículo y el dinero ante rechazo; no se crea venta. El servicio real externo propone, acepta y cumple un contrato tras repararse. |
| Compras de consumo | Necesidades de alimentos, bebidas y otros bienes aumentan por consumo diario; se detectan junto al hambre/sed real. | Se consideran hasta dos necesidades por NPC y día, escogen entre negocios compatibles y pasan por presupuesto, operación, capacidad, stock y caja reales. Se intenta un segundo comercio si el primero rechaza. | Precio, negocio cerrado, agua/stock, personal o capacidad. El NPC conserva el dinero si no compra; el motivo queda en estadísticas/colas. |
| Abastecimiento | Stock bajo y demanda futura del comercio activan pedido. | La compra usa proveedor y condiciones disponibles; pedido pagado queda enlazado a transporte y recepción. | Sin capital, proveedor/condiciones o transporte no hay reposición. El pedido ya pagado no se modifica al aplicar prevención. |
| Prevención y cierre | El ledger y la caja detectan pérdidas; la operación diaria evalúa medidas antes del cierre irreversible. | El director registra el análisis semanal, pero caja, ventas y cierre se revisan a diario. En cierre se intentan únicamente medidas implementadas y se registran sus resultados. | Precio mínimo, falta de pedidos futuros o alternativas que necesitan una contraparte/protocolo. La evaluación no garantiza supervivencia y la quiebra sigue permitida. |
| Reapertura NPC | El propietario/inversor revisa locales cerrados en su ciclo periódico. | Exige siete días desde el cierre, siete registros recientes, beneficio y clientes medios positivos, obligaciones liquidadas, proveedor activo y reserva de operación/abastecimiento. El capital se transfiere de un inversor real. | Sin rentabilidad, datos, capital o proveedor no reabre; el déficit anterior no se reemplaza ni se borra. |
| Contratos | El protocolo soporta propuesta, contraoferta, aceptación, rechazo, vencimiento, incumplimiento y cumplimiento. | En código de partida, la única iniciativa NPC conectada observada es servicio de reparación ya cotizado y con taller disponible. | No hay llamadores NPC autónomos para abastecimiento, alquiler, financiación, empleo o apoyo institucional. Las APIs aprobadas por pruebas no equivalen a iniciativas espontáneas. Solicitudes institucionales requieren cargo autorizado y llamada explícita. |

### Causa de la ausencia de reparaciones

La auditoría inicial identificó una falla de prioridad: el motor generaba una necesidad real de reparación, pero las necesidades de consumo empataban o superaban su urgencia y ocupaban las dos plazas diarias. La reparación quedaba fuera del selector, aunque fuera necesaria. Se prioriza ahora `auto_serv` por encima de necesidades no críticas cuando existe una avería real; hambre o sed críticas conservan prioridad superior. No se crean averías ni clientes.

Con esta corrección, en cada simulación integrada de 365 días (semillas 17 y 29) el embudo de reparación registró **942 necesidades generadas y detectadas; 3 búsquedas de alternativas; 6 talleres comprobados y descartados como `negocio_cerrado`; 939 evaluaciones pospuestas porque las condiciones no habían cambiado; y 3 decisiones sin alternativa viable**. Hubo cero selecciones, solicitudes, rechazos de orden, ejecuciones o reparaciones completadas porque ya no quedaba un taller operativo. La firma de disponibilidad vuelve a habilitar la búsqueda en cuanto cambia la avería, operación, personal, stock o capacidad de pago, evitando repetir la misma búsqueda diaria. El resultado previo solo contaba 22/25 intentos, todos `sin_averia_detectada`; la instrumentación antigua no guardó etapas comparables de generación/selección.

El orden temporal explica el bloqueo estructural: el Taller de Chino cierra el día 6 tras vender $0 y perder $380 en seis días de operación; conserva 24 unidades de inventario, pero la flota todavía no necesita reparaciones. La primera necesidad de reparación aparece el día 52. Al día 63 había tres vehículos de NPC bajo el umbral; sus propietarios tenían $310–$653 frente a cotizaciones estimadas de $28–$29, pero los dos talleres existentes estaban cerrados. No había una oportunidad de reparación que pudiera sostener el taller antes de que venciera su capital operativo. No se alteró el balance para mantenerlo abierto.

El contrafactual controlado modifica solo condiciones del escenario: un NPC tiene un vehículo realmente dañado, efectivo suficiente y un taller abierto con repuestos. Un tick ordinario de `BIZ_ECO` selecciona el taller, cobra al propietario, consume una unidad, completa la orden mediante `VEH_WORLD` y cumple el contrato. Casos adicionales comprueban que falta de dinero o repuestos rechaza la orden sin reparar, cobrar ni alterar componentes. Por tanto, la ejecución está conectada; lo que falla en partidas normales es que la ventana de demanda aparece después del cierre de los talleres.

### Causa de las pérdidas del colmado

| Semilla | Cierre | Ventas / clientes reales (potenciales) | Compras / transporte | Unidades vendidas / deterioradas / demanda perdida por stock | Margen después de mercancía | Gastos operativos | Resultado / caja |
|---|---:|---:|---:|---:|---:|---:|---:|
| 17 | Día 19 | $1.129 / 94 (197) | $432 / $48 | 94 / 12 / 103 | $697 | $958 | -$309 / -$94 |
| 29 | Día 20 | $1.212 / 112 (182) | $450 / $60 | 112 / 12 / 86 | $762 | $1.052 | -$350 / -$134 |

Rosa sí encuentra clientes solventes y vende con margen bruto positivo. El problema no es ausencia total de clientes: pierde ventas por falta de existencias y las reposiciones sucesivas junto con el transporte, deterioro y gastos fijos superan el margen bruto. La frecuencia/cantidad de compra no sostiene los costos diarios: por ejemplo, en semilla 17 $697 de margen quedan frente a $958 de gastos operativos y $48 de transporte. La caja final es negativa y el inventario final es cero. Las ventas brutas no son rentabilidad. Frente a la última línea base integrada anotada (cierres en días 23/20), Rosa cierra ahora en 19/20; la semilla 17 empeora cuatro días y la 29 no cambia. No se atribuye esa diferencia a una sola variable porque también cambió la elegibilidad de reapertura y el orden de decisiones.

La simulación diaria de 30 días en diez semillas (1, 3, 5, 7, 11, 17, 19, 23, 29 y 31) terminó sin reparaciones ni contratos cumplidos en ninguna; Rosa acumuló ventas, pero todos los comercios simulados estaban cerrados al día 30. Esto confirma la posibilidad de quiebra y que no se ha resuelto la economía estructural del taller o del colmado. Las simulaciones de 7/30 días registran los snapshots diarios en la prueba integrada; para las semillas 17 y 29, Chino ya está cerrado al día 7, Rosa cierra en los días 19/20 y no hay reparaciones en los primeros 30 días.

### Negociaciones, alternativas y frecuencia

- En las simulaciones normales 17/29 hubo cero llamadas a `proposeContract`, `counterOffer`, `acceptContract` y `rejectContract`; la inspección de call sites confirma que la ruta de servicio es la única iniciativa NPC conectada al protocolo. Las demás operaciones solo están ejercitadas directamente en pruebas. La reparación controlada sí propone, acepta y cumple el contrato a través de ese protocolo.
- Antes del cierre se aplican reducciones de precio con efecto real, pero no revierten la falta de ventas del taller ni el déficit del colmado. El registro estratégico ahora distingue lo intentado de lo no ejecutable: negociar requiere iniciador NPC y contraparte; promoción/búsqueda de clientes requieren campaña del propietario; horarios, productos, traslado o venta de activos carecen de ejecutor. No se registran como éxitos ficticios.
- Las reaperturas de esta simulación no ocurrieron: no se halló una ventana de siete días con rentabilidad y demanda recientes tras los cierres. Esto corrige los reinicios de caja anteriores sin prohibir una reapertura que demuestre viabilidad.
- La economía y detección de necesidades son diarias; el plan estratégico general permanece semanal. La cola diaria ordena las necesidades existentes, conserva hambre/sed críticas por encima de reparaciones y no repite una búsqueda bloqueada hasta que cambie su firma de disponibilidad. La oportunidad de contratación del taller se evalúa ahora diariamente, no espera a la siguiente revisión semanal. Las solicitudes institucionales siguen sujetas a autoridad y al sistema dueño del recurso.
- Se probaron oportunidades diagnósticas separadas: reparación solvente y con repuesto mediante tick autónomo; rechazo por falta de efectivo/repuesto; compras reales de clientes solventes; cambios de costo/transporte del proveedor; detección de pérdidas y medidas preventivas; y autorización institucional. Los tests demuestran conexiones y bloqueos, no que un actor espontáneamente inicie toda negociación posible. No hay un decisor autónomo de selección entre proveedores ni disparadores NPC de negociación institucional.

### Verificación y estado

- `node --test`: **318 pruebas aprobadas, 0 fallidas**; se conservan las 309 previamente aprobadas y se añaden regresiones focalizadas.
- Validación detallada de 365 días para semillas 17 y 29, con snapshots de días 1–7 y 30 y embudo completo de reparación/contratos.
- Validación integrada de 30 días para diez semillas; todos los ticks de negocio, vehículos y director alcanzan el día 30 con cajas e inventarios finitos.
- Se mantienen posibles el cierre y la quiebra. No se añadieron ingresos, mercancías, clientes, averías ni acuerdos artificiales. No se declara resuelta la falta estructural de demanda ni completada la activación general de contratos; quedan documentadas como brechas reales, no como defectos que deban ocultarse cambiando el balance.

## Fase V — Inicio contractual autónomo para abastecimiento

### Bloque comparativo 7/15/30 días
- Se añadió un laboratorio reproducible con las semillas 1, 3, 5, 7, 11, 17, 19, 23, 29 y 31.
- Sin intervención del jugador, las diez semillas conservaban actividad al día 7; al día 15 la mayoría conservaba 2–5 locales y al día 30 persistían actividades comerciales en al menos dos semillas.
- El cierre sigue permitido. Los locales pueden suspender temporalmente ante dos días consecutivos con cero ventas, reducir pedidos futuros y conservar activos y obligaciones.
- El taller puede recibir demanda real de mantenimiento sin crear averías específicas. La flota inicial ahora conserva edad, kilometraje y componentes derivados de historiales de uso.

### Causa identificada
- El cierre general no provenía de ausencia total de población ni de salarios sin fuente: los 12 actores reales tenían efectivo inicial y existían compras reales.
- La quiebra se produjo por la combinación de población insuficiente para sostener nueve establecimientos, costos fijos diarios y agotamiento de inventario sin adaptación temporal.
- El ahorro doméstico y el gasto limitaban la demanda efectiva; varios negocios positivos en ventas brutas seguían con caja negativa tras alquiler, electricidad, mantenimiento, salarios y reposición.

### Correcciones verificadas
- Se evaluó excluir la remuneración de propietarios que ya aparecen como empleados. Se retiró esa medida porque no resolvía aislada la viabilidad ni conservaba las trayectorias domésticas verificadas.
- Se conectó el abastecimiento autónomo al protocolo: necesidad real de stock bajo, propuesta, aceptación por proveedor activo, pago en caja, transporte existente, recepción e `cumplido` al entregar.
- Las contrataciones reales pueden emitir contrato de empleo antes de asignar una plaza disponible y cumplen al vincular al trabajador.
- Se añadió suspensión temporal empresarial ante pérdidas con cero ventas, sin liquidar activos ni cancelar obligaciones.
- Se añadieron historiales vehiculares coherentes sin crear averías concretas para talleres.

### Limitaciones
- La Fase V no debe declararse completada con estas correcciones: persiste la posibilidad de que todas las empresas cierren en determinadas semillas a 30 días.
- No se conectaron iniciadores autónomos completos de financiación, arrendamiento, transporte separado, servicios institucionales y negociación laboral más allá de empleo/abastecimiento básicos.
- La validación prolongada de 365 días y una fase histórica determinista siguen pendientes después de demostrar actividad estable por 30 días.

### Verificación final de esta continuidad
- Suite completa: **323 pruebas aprobadas, 0 fallidas**.
- Laboratorio comparativo: **30 ejecuciones** (10 semillas × 7/15/30 días).

### Cambio aplicado
- Se conectó un iniciador autónomo al protocolo contractual existente: un negocio NPC abierto propone abastecimiento a su proveedor real cuando su inventario disponible cae por debajo de 12 unidades y no tiene pedidos pendientes.
- La propuesta conserva la caja, el stock y los pedidos existentes. Expira al día 7, puede ser rechazada o vencida y no acepta una duplicación de propuestas activas para el mismo negocio.
- No se crean proveedores, mercancías, clientes ni financiación; el origen es la relación y el inventario persistidos.

### Criterio y límite
- Esta corrección demuestra una iniciativa autónoma real de abastecimiento. No transforma todos los contratos en éxito: el taller todavía puede cerrar si no existe demanda en su ventana real, y los modelos que sean estructuralmente deficitarios pueden quebrar.
- La viabilidad general sigue requiriendo la simulación comparativa de 7, 30, 90, 180 y 365 días antes de declarar la fase económica completada.

## Fase VI — Calibración económica

### Centralización aplicada
- Se añadió `economicConfig` al estado inicial persistente con perfil `normal`.
- Las partidas existentes sin configuración conservan el perfil `legacy` con escalas 1.0; no reciben automáticamente el ajuste nuevo.
- Las nuevas partidas o escenarios sin configuración usan alquiler, mantenimiento y electricidad al 20% de sus valores base históricos.
- Los salarios permanecen al 100% durante la calibración. No se introdujeron subsidios ni dinero externo.

### Experimentos controlados
| Grupo probado | Alquiler | Mantenimiento | Electricidad | Salarios | Resultado al día 30 |
|---|---:|---:|---:|---:|---|
| Histórico | 100% | 100% | 100% | 100% | Todas las semillas colapsaban o quedaban en crisis |
| Corrección 75% | 75% | 75% | 75% | 100% | Crisis general, algunas semillas conservaban 1 local |
| Corrección 50% | 50% | 50% | 50% | 100% | Más actividad, pero todavía colapsos |
| Corrección 35% | 35% | 35% | 35% | 100% | Ninguna colapsa; mezcla vulnerable/crisis |
| Perfil normal seleccionado: 20% | 20% | 20% | 20% | 100% | Las diez semillas mantienen 3–4 locales y quedan vulnerables |

- La separación contable del propietario como empleado se probó y retiró: no resolvió el balance y alteró trayectorias laborales existentes.
- La reducción salarial al 80% se probó y retiró: redujo efectivo doméstico y falló la trayectoria aprobada de 90 días.

### Límites de la calibración actual
- Una simulación integrada de 100 residentes conservó ventas reales durante 365 días, pero los nueve establecimientos cerraron al final de la trayectoria.
- Las simulaciones reducidas de 12 residentes tampoco mantienen actividad estable a 90/365 días con el perfil normal.
- Por tanto, Fase VI todavía no se considera completada: el perfil 20% mejora el día 30 sin demostrar recuperación estructural prolongada.
- Sí quedan demostrados: actividad inicial robusta, ausencia de colapso sistemático a día 30, contratos reales, circulación laboral y reparaciones.

### Verificación Fase VI
- Suite completa: **327 pruebas aprobadas, 0 fallidas**.
- Perfil normal seleccionado: alquiler, mantenimiento y electricidad al 20% de su escala histórica; salarios al 100%.
- Las diez semillas conocidas mantienen entre 3 y 4 establecimientos al día 30 con el perfil normal.
- Las semillas de reserva 37, 41, 43, 47 y 53 mantienen entre 3 y 4 establecimientos al día 30.
- La simulación ampliada de 100 residentes registró ventas reales y circulación contractual durante 365 días, pero cerró sus nueve establecimientos al final de la trayectoria.
- Se conserva la compatibilidad: partidas existentes sin `economicConfig` reciben perfil `legacy` con escalas 1.0 y no son rebalanceadas automáticamente.

## Fase V-C — Resiliencia y sociedades divergentes

### Criterios de clasificación al día 30
- **Economía operativa:** 6–9 negocios abiertos, máximo 2 desempleados y liquidez empresarial no negativa.
- **Economía vulnerable:** 3–5 negocios abiertos o 3–5 desempleados, sin colapso inmediato pero con pérdida de margen.
- **Economía en crisis:** 1–2 negocios abiertos o al menos 7 desempleados, con liquidez o consumo deteriorado.
- **Colapso económico:** 0 negocios abiertos.

### Resultado de las diez semillas
Las diez comienzan con nueve establecimientos y doce residentes en el laboratorio integrado. El primer cierre común aparece el día 6. La semilla 1 mantiene un colmado al día 30 y se clasifica en crisis; las semillas 3, 5, 7, 11, 17, 19, 23, 29 y 31 quedan en colapso económico al día 30 en la trayectoria actual.

Las semillas demuestran divergencia porque el orden del generador y las decisiones diarias alteran qué locales mantienen inventario y caja al alcanzar pérdidas sostenidas. No se modificaron necesidades, averías ni precios para favorecer una semilla concreta.

### Efecto aislado de las correcciones
- **Abastecimiento contractual:** efecto positivo en reposición y cumplimiento, con contratos reales pagados y recibidos. En la semilla 17 conservó los movimientos sin crear caja; retirar el iniciador redujo los contratos cumplidos y empeoró la caja empresarial.
- **Contratación autónoma:** efecto positivo en circulación salarial. Comparado sin empleo, la semilla 17 conservó menos efectivo doméstico y más caja empresarial sin mejorar el número de locales abiertos. Por sí sola no evita el cierre estructural.
- **Suspensión temporal:** neutral en el contrafactual de semilla 17; evita actividad diaria en pérdidas sin ventas y conserva los activos, pero no genera demanda ni recupera un modelo deficitario.
- **Historial vehicular:** neutral en supervivencia empresarial y positivo en actividad real del taller. Neutralizarlo produjo cero reparaciones completadas en lugar de una reparación y contrato cumplido en semilla 17.

### Hogares y circulación
En el laboratorio integrado de 12 residentes, las poblaciones pierden empleo a medida que cierran establecimientos. Los ahorros aumentan parcialmente durante las fases laborales, pero la liquidación de plazas reduce ingresos y consumo. El cierre crea un ciclo: menos salarios → menos gasto efectivo → más pérdidas de comercios → nuevos cierres.

Los registros disponibles separan efectivo doméstico, caja empresarial, ahorros laborales, deuda laboral, salarios acumulados y consumo registrado. Los bancos, impuestos y proveedor aparecen solo donde el sistema integrado mantiene un ledger correspondiente; no se inventaron fondos externos para completar el balance.

### Resiliencia y límites
Las suspensiones permiten diferir operaciones y reducir pedidos, pero una reapertura sigue condicionada a demanda, caja, personal, proveedor e inventario. No se permitió validar reapertura como éxito repetitivo sin mejoras observables.

Las simulaciones de 90, 180 y 365 días permanecen bloqueadas porque el criterio básico aún no demuestra economía estable al día 30: no existe una categoría operativa en las diez semillas conocidas. Se conservarán semillas adicionales y no se declara cerrada la fase.
