# AUDITORÍA INDIVIDUAL — CRUCES DE CERO (`CERO_ENCOUNTER_DIRECTOR`)

Rediseño integral del sistema de encuentros narrativos de Isla Cero.

- **Total de personajes auditados y migrados:** 64 (100% de IDs preservados para compatibilidad con partidas antiguas)
- **Categorías narrativas:** 12
- **Estados de persistencia:** `no_descubierto`, `descubierto`, `disponible`, `conversado`, `aceptado`, `en_desarrollo`, `aplazado`, `rechazado`, `abandonado`, `fallido`, `resuelto`, `reencuentro_disponible`, `historia_concluida`

## Resumen por Categoría

| Categoría | Cantidad | Personajes |
|---|---:|---|
| Historias humanas (`historia_humana`) | 6 | Don Cholo, Doña Aleluya, Capitán Marea, Doña Milagros Té, Wilber el Camionero, Don Colmadón |
| Misterios (`misterio`) | 5 | El Técnico Fugitivo, El Radioaficionado, Doña Norma 5G, Tobías del Megáfono, Cabo Ramírez |
| Retos y competencias (`reto_competencia`) | 6 | Papo Tranca-Doble, Yoni Turbo, Tyson del Muelle, Músculo Costero, El Tiguerón del Grabul, Chicho el Motoconcho |
| Recados (`recado`) | 6 | Flash de Barrio Sur, Compai Espuela, Mike el Visitante, Doña Michi, El Pastor Urbano, Click del Caribe |
| Oportunidades comerciales (`oportunidad_comercial`) | 6 | Tío Botella, El Tigre del Especial, Don Inversor, Don Paraguas, Rosa Cayena, Ingeñero Tuerca |
| Estafas (`estafa`) | 5 | El Rey del Oro 24K, CeroCoin Bro, Aroma Pirata, Soñador del 47, El Banquero Ambulante |
| Solidaridad (`solidaridad`) | 5 | Hermano Brisa, Doña Mela, Tijera Express, Brillo Express, Técnico Chispazo |
| Humor (`humor`) | 5 | El Mimo del Centro, Chispita de Isla Mágica, MC A Capella, El Parqueador Fantasma, El Pelotero |
| Problemas personales (`problema_personal`) | 5 | Ernesto "Tío Grabul", Kelvin "El Amargue", DJ Bajo-Roto, Papá Candelo, Sandy el Bailador |
| Encuentros recurrentes (`encuentro_recurrente`) | 6 | El Rey del Frío-Frío, El Aguacatero, El Machetero Feliz, Chef Caldo, Maestro Harina, Chicharrón Caliente |
| Historias por capítulos (`historia_capitulos`) | 5 | Don Ramón, el Filósofo, Lucía "Verso del Cruce", El Vloguero Cero, Brocha Caribeña, DJ Merengue |
| Acontecimientos ambientales (`acontecimiento_ambiental`) | 4 | El Dulcero, El Rey del Mabí, Gafas 3000, Don Termo 24h |

---

## Auditoría Detallada de los 64 Personajes

### 1. Don Cholo (`abuelo_radio`) — *Historias humanas*
- **Identidad:** Rodolfo "Don Cholo" Méndez · *Jubilado, ex técnico de radio AM* · Personalidad: Sereno, memorioso y orgulloso de su oficio antiguo.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 7:00–13:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 85% · Enfriamiento: 2d / 18h · Motivo de presencia: Sale temprano a tomar aire en la esquina con su radio AM portátil buscando señal de noticias.
- **Motivación:** Mantener viva la memoria de cómo funcionaba la isla antes del monopolio eléctrico. (Problema/deseo: Su radio AM vieja se quedó sin pilas buenas y no puede grabar el boletín comunitario.)
- **Inicio:** Un hombre mayor ajusta con paciencia la antena metálica de una radio portátil en la acera. → «Buenos días, joven. Soy Rodolfo, aquí todos me dicen Don Cholo. Esta radio vio caer tres huracanes y todavía aguanta.» Detonante: La radio chisporrotea y se apaga: las pilas que tenía ya se sulfataron y hoy transmiten un reporte antiguo sobre los sectores eléctricos.
- **Desarrollo (`item_delivery`):** Llevarle un paquete de pilas AA (pilas) reales a Don Cholo para revivir su radio AM.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: La radio cobra vida con estática cálida. Don Cholo te comparte una grabación histórica sobre el origen del Consorcio y te recomienda ante Sofía. | Parcial: Compartieron un rato de conversación y café; la radio sigue apagada, pero ganaste su aprecio. | Fallo: El boletín pasó sin grabarse; Don Cholo guarda su radio con tristeza serena.
- **Recompensas:** Hasta $8 (desde presupuesto verificable de $12) · Reputación: {"g":4} · Información: Dato real: los sectores con cableado aéreo fallan primero cuando sube la demanda nocturna. · Contacto: Sofía, periodista
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si le trajiste las pilas, en futuros encuentros te alerta antes de apagones sectoriales.
- **Sistemas utilizados:** ITEMS, NPC_MIND, LIFE, S.news

### 2. Doña Aleluya (`cantora_iglesia`) — *Historias humanas*
- **Identidad:** Altagracia Peña · *Líder comunitaria y directora de coro vecinal* · Personalidad: Firme pero afectuosa, directa y cero hipócrita.
- **Condiciones de aparición:** Distrito: Ensanche Sur (ensanche_sur) · Horario: 8:00–18:00 · Días: 0, 2, 4, 6 · Clima: no_storm · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Reparte caldos y acompaña a familias de Ensanche Sur cuando termina el ensayo del coro.
- **Motivación:** Evitar que los jóvenes del sur se destruyan con alcohol barato y soledad. (Problema/deseo: Necesita entregar una funda de agua potable y comida caliente a un vecino convaleciente cerca del Ensanche.)
- **Inicio:** Una mujer con una canasta de tela acomoda botellones mientras tararea un himno suave. → «Dios te bendiga, muchacho. Soy Altagracia. Si andas oliendo a Ron Grabul no me digas mentiras, que yo huelo eso a media cuadra.» Detonante: Tiene las manos llenas y un vecino mayor del Ensanche lleva desde ayer sin agua potable por el corte del sector.
- **Desarrollo (`item_delivery`):** Llevar agua potable o comida (botella_agua o plato_criollo) al punto de apoyo vecinal en Ensanche Sur.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: El vecino recibe el agua a tiempo. Altagracia te agradece con un plato caliente y reduce tu antojo de alcohol si tenías. | Parcial: Aportaste agua para la canasta; Altagracia valora el gesto sincero. | Fallo: El reparto se retrasó y Altagracia tuvo que resolver sola.
- **Recompensas:** Objetos: plato_criollo · Reputación: {"g":5} · Servicio: infusion_sobriedad
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si la ayudaste, te recibe con consejo honesto y reduce resaca cuando pasas por Ensanche Sur.
- **Sistemas utilizados:** ITEMS, S.vices, NPC_MIND, LIFE, WORLD_NEXUS

### 3. Capitán Marea (`pescador_tiburon`) — *Historias humanas*
- **Identidad:** Braulio "Capitán Marea" Rosario · *Pescador artesanal* · Personalidad: Nostálgico, exagerado al contar anécdotas pero honesto en el trato.
- **Condiciones de aparición:** Distrito: Bahía Esmeralda (bahia_norte) · Horario: 6:00–14:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 80% · Enfriamiento: 2d / 18h · Motivo de presencia: Regresa al amanecer de revisar sus nasas en Bahía Esmeralda y repara redes antes del calor fuerte.
- **Motivación:** Demostrar que todavía queda vida marina en el norte si se cuida la bahía. (Problema/deseo: Una mancha de residuos flotantes cerca del malecón norte está ahuyentando los peces y quiere verificar si viene del puerto.)
- **Inicio:** Un pescador curtido por el salitre desenreda una red azul junto al muelle norte. → «¡Eh, camarada! Soy Braulio, me dicen Capitán Marea. La gente se ríe de mis cuentos del tiburón, pero el mar no miente.» Detonante: Hoy sacó las redes manchadas de aceite sintético; necesita que alguien con piernas jóvenes verifique la orilla norte y el borde del puerto.
- **Desarrollo (`investigation_clues`):** Inspeccionar dos puntos costeros (Muelle de Bahía Norte y borde portuario) para verificar el origen del vertido.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Confirmas el rastro del puerto; Braulio alerta a Mateo el sindicalista y te comparte pescado fresco de su captura. | Parcial: Con la muestra de Bahía Norte ya tiene prueba para advertir a otros pescadores. | Fallo: La marea borró el rastro antes de poder documentarlo.
- **Recompensas:** Hasta $10 (desde presupuesto verificable de $18) · Objetos: pescado · Reputación: {"g":4,"m":2} · Información: Confirmado: los barcos logísticos descargan restos cuando hay poca vigilancia en Zona Industrial. · Contacto: Mateo, sindicalista
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Recuerda tu ayuda en el muelle y te guarda pescado a precio justo o gratis en días de buena pesca.
- **Sistemas utilizados:** ITEMS, WORLD_NEXUS, NPC_MIND, LIFE

### 4. Doña Milagros Té (`abuela_remedios`) — *Historias humanas*
- **Identidad:** Milagros "Doña Té" Santana · *Herbolaria y enfermera retirada* · Personalidad: Tranquila, práctica, observadora de la salud ajena.
- **Condiciones de aparición:** Distrito: Mirador del Oeste (mirador_oeste) · Horario: 7:00–17:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 82% · Enfriamiento: 2d / 18h · Motivo de presencia: Recoge hojas de limoncillo y jengibre en las laderas de Mirador del Oeste para preparar infusiones.
- **Motivación:** Ayudar a que los vecinos del oeste no caigan en la clínica carísima del Consorcio por gripes evitables. (Problema/deseo: Se quedó sin agua potable limpia para hervir un lote de infusiones para niños con tos en el sector.)
- **Inicio:** Una señora mayor selecciona manojos de limoncillo fresco sobre una mesita de madera. → «Acércate, hijo. Soy Milagros. A ti se te nota en la cara cuando te falta descanso o te mojó el sereno.» Detonante: Hoy el agua del oeste vino turbia y no puede hervir sus tés medicinales sin agua potable sellada.
- **Desarrollo (`item_delivery`):** Llevar agua potable (botella_agua o galon_agua) a Doña Milagros en Mirador del Oeste.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Prepara el té de limoncillo para el vecindario y te da una taza caliente (+salud/energía) y un suero oral. | Parcial: Agradece la funda de agua y te ofrece un poco de té caliente. | Fallo: Tuvo que cerrar la mesa temprano sin poder atender a los vecinos.
- **Recompensas:** Objetos: suero_oral · Reputación: {"g":4} · Servicio: te_limoncillo
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si la ayudaste, en futuros encuentros te prepara infusiones curativas al costo real.
- **Sistemas utilizados:** ITEMS, S.medical, NPC_MIND, LIFE

### 5. Wilber el Camionero (`camionero_cuentero`) — *Historias humanas*
- **Identidad:** Wilber Guzmán · *Chofer de camión de materiales* · Personalidad: Bromeador de carretera, trabajador incansable, leal con quien le ayuda.
- **Condiciones de aparición:** Distrito: Complejo Industrial Sur (parque_ind_sur) · Horario: 6:00–16:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 76% · Enfriamiento: 2d / 18h · Motivo de presencia: Espera turno de descarga de bloques en el Complejo Industrial Sur revisando la presión de su camión.
- **Motivación:** Entregar a tiempo sin fundir el motor viejo que su patrón se niega a cambiar. (Problema/deseo: El motor de su camión está bajo de aceite y perdió presión antes de subir la pendiente hacia Ensanche Sur.)
- **Inicio:** Un camionero con franela manchada de grasa mira con preocupación bajo la cabina levantada. → «¡Qué lo qué! Soy Wilber. Treinta viajes sin fallo y hoy justo con carga completa se me queja el motor.» Detonante: Tiene el aceite por el suelo y sin herramienta ni cuarto de aceite no puede salir del parque industrial sin fundirlo.
- **Desarrollo (`vehicle_repair`):** Llevar un cuarto de aceite (aceite) o llave inglesa (llave_inglesa) y revisar el motor del camión en Parque Industrial Sur.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: El motor vuelve a sonar parejo. Wilber te paga de su viático ($18), te da un café camionero y te recomienda con Chino. | Parcial: Aseguraste la carga para evitar accidentes; Wilber te agradece con café camionero. | Fallo: El motor recalentó y Wilber perdió el flete del día.
- **Recompensas:** Hasta $18 (desde presupuesto verificable de $24) · Objetos: cafe_camionero · Reputación: {"g":3,"m":3} · Contacto: Chino, mecánico
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Cuando lo cruces de nuevo te saluda desde la cabina y te comparte oportunidades de carga.
- **Sistemas utilizados:** ITEMS, VH, NPC_MIND, LIFE

### 6. Don Colmadón (`viejo_del_colmadon`) — *Historias humanas*
- **Identidad:** Eugenio "Don Colmadón" Alcántara · *Comerciante retirado y cronista informal del barrio* · Personalidad: Sabio de barrio, hospitalario, conoce a todo el mundo.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 16:00–23:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 82% · Enfriamiento: 2d / 18h · Motivo de presencia: Se sienta en su silla plástica al caer la tarde donde fundó el primer colmado de Barrio Sur.
- **Motivación:** Ver que la juventud del barrio se respete y no deje morir la comunidad. (Problema/deseo: Quiere saber si Doña Rosa recibió el último pedido o si los precios del Consorcio volvieron a subirle el hielo.)
- **Inicio:** Un anciano con guayabera limpia observa el tráfico vespertino desde la acera del colmadón. → «Siéntate un segundo, muchacho. Aquí se bebe Gobernador desde que el agua llegaba en cubeta. Soy Eugenio.» Detonante: Con la rodilla mala hoy no pudo caminar hasta donde Doña Rosa para confirmar si le cortaron la luz o le subieron el despacho.
- **Desarrollo (`investigation_clues`):** Hablar o pasar por el Colmado de Doña Rosa y revisar el precio/estado del suministro para contarle a Don Colmadón.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Le llevas el reporte real del Colmado; Don Colmadón te agradece, te ofrece bebida y te revela pistas de otros vecinos de Barrio Sur. | Parcial: Agradece tu comentario y te desea buena tarde. | Fallo: Se enteró tarde por otro vecino y se preocupa más.
- **Recompensas:** Objetos: agua · Reputación: {"g":4} · Información: Don Colmadón te da pistas de vecinos que necesitan ayuda en Barrio Sur.
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Cada vez que vuelvas a verlo te suelta rumores orgánicos sobre otros Cruces de Cero.
- **Sistemas utilizados:** B, NPC_MIND, LIFE, WORLD_NEXUS

### 7. El Técnico Fugitivo (`ex_consorcio`) — *Misterios*
- **Identidad:** Ing. Darío Salcedo · *Ex ingeniero de red eléctrica* · Personalidad: Paranoico con motivo, analítico, habla en voz baja.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 19:00–4:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 72% · Enfriamiento: 3d / 18h · Eventos: {"anyOf":["apagon","alza","blackout"]} · Motivo de presencia: Aprovecha la oscuridad y los apagones para revisar logs de la subestación sin ser grabado.
- **Motivación:** Reunir pruebas técnicas verificables sin que la seguridad privada lo atrape. (Problema/deseo: Necesita confirmar lecturas de dos cajas de conexión (UBOX) durante un apagón o jornada nocturna.)
- **Inicio:** Un hombre con capucha gris revisa un multímetro a la sombra de un poste en Distrito Central. → «Baja la voz. Soy Darío. Trabajé seis años en la sala de control del Consorcio hasta que vi las órdenes de corte manual.» Detonante: Si se acerca a los paneles lo reconocen las cámaras; necesita que alguien verifique dos nodos eléctricos y confirme si el corte es artificial.
- **Desarrollo (`investigation_clues`):** Inspeccionar dos puntos de la red eléctrica en Distrito Central (Subestación y Caja Central) y volver con Darío.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Las lecturas confirman manipulación remota. Darío te paga $20 o envía el expediente a Sofía y se dispara noticia en Isla Cero. | Parcial: Con un solo nodo no basta para prensa, pero Darío confirma su sospecha y te lo agradece. | Fallo: La vigilancia obligó a Darío a esconderse sin pruebas.
- **Recompensas:** Hasta $20 (desde presupuesto verificable de $25) · Reputación: {"g":6,"m":-2} · Información: Pruebas técnicas de cortes inducidos en la red del Consorcio Cero. · Contacto: Sofía, periodista
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si lo ayudaste, puede contactarte por CERO-TEL cuando haya un nuevo apagón.
- **Sistemas utilizados:** UBOX, WORLD_NEXUS, S.news, NPC_MIND, LIFE

### 8. El Radioaficionado (`conspiranoico_isla`) — *Misterios*
- **Identidad:** Héctor "Onda Corta" Peguero · *Operador de radio aficionado* · Personalidad: Intenso, curioso, mezcla verdades comprobables con teorías exageradas.
- **Condiciones de aparición:** Distrito: Mirador del Oeste (mirador_oeste) · Horario: 18:00–3:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 70% · Enfriamiento: 3d / 18h · Motivo de presencia: De noche hay menos interferencia electromagnética para captar señales marítimas desde Mirador del Oeste.
- **Motivación:** Descubrir qué barcos apagan su radar frente a Costa Dorada y Puerto. (Problema/deseo: Una frecuencia marítima extraña aparece cerca del puerto y necesita que alguien confirme si hay movimiento real en el muelle.)
- **Inicio:** Un hombre con audífonos grandes anota números en una libreta junto a una antena plegable. → «¡Shh! Escucha esa portadora en 148 MHz. Soy Héctor. No estoy loco: hay barcos entrando al puerto con el transpondedor apagado.» Detonante: Necesita verificación visual en el puerto y el malecón para saber si es contrabando de repuestos o un simple fallo de baliza.
- **Desarrollo (`investigation_clues`):** Confirmar actividad en el muelle de Zona Industrial y en el borde de Costa Dorada para contrastar las señales de Héctor.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Confirmas actividad nocturna no declarada en el puerto; Héctor te entrega pilas y te da acceso a alertas tempranas. | Parcial: Con un punto verificado descarta la teoría más loca y se queda con el dato real. | Fallo: Se perdió la ventana de transmisión y no hubo pruebas.
- **Recompensas:** Hasta $12 (desde presupuesto verificable de $12) · Objetos: pilas · Reputación: {"g":3} · Información: Frecuencia marítima verificada: hay descargas nocturnas fuera de registro en el puerto.
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si lo ayudaste, te saluda con respeto y comparte alertas de clima y redadas.
- **Sistemas utilizados:** WORLD_NEXUS, S.news, NPC_MIND, LIFE

### 9. Doña Norma 5G (`dona_chisme_5g`) — *Misterios*
- **Identidad:** Norma "Doña Chisme" Castillo · *Administradora informal de edificios y red vecinal* · Personalidad: Perspicaz, lenguaraz, sorprendentemente precisa cuando quiere ayudar.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 9:00–20:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 85% · Enfriamiento: 1d / 18h · Motivo de presencia: Controla el movimiento de la cuadra mientras barre el frente y revisa grupos vecinales en su CERO-TEL.
- **Motivación:** Saber primero todo lo que afecta la seguridad y los precios de Barrio Sur. (Problema/deseo: Alguien dejó una nota sin firma amenazando a un comerciante del barrio y quiere contrastar quién la vio.)
- **Inicio:** Una mujer atenta teclea rápido en su teléfono mientras observa quién entra y sale del bloque. → «¡Ay mi hijo, ven acá! Me dicen Doña Chisme 5G pero yo lo que manejo es inteligencia comunitaria.» Detonante: Tiene tres pistas sobre personas pasando apuros en la isla y un dato del Consorcio, pero lleva toda la mañana sin probar café.
- **Desarrollo (`item_delivery`):** Llevarle un café cargado (cafe_taza) o investigar el movimiento cerca de la esquina de Mikey/Colmado y contrastar el chisme.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Disfruta el café y te comparte rumores orgánicos verificados que descubren pistas en tu diario de Cruces de Cero. | Parcial: Intercambiaron un dato rápido; queda abierta la puerta para conversar luego. | Fallo: Perdió el hilo del chisme y te responde seca.
- **Recompensas:** Reputación: {"g":3} · Información: Red de rumores desbloqueada: Doña Norma te revela ubicaciones aproximadas y rutinas de otros vecinos.
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Al volver a hablar con ella te revela nuevos rumores orgánicos de personajes aún no descubiertos.
- **Sistemas utilizados:** ITEMS, NPC_MIND, LIFE, DIALOGUE_WORLD

### 10. Tobías del Megáfono (`loco_megafono`) — *Misterios*
- **Identidad:** Tobías Alcántara · *Activista cívico e impresor* · Personalidad: Apasionado, teatral, más informado de lo que parece a primera vista.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 10:00–21:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 74% · Enfriamiento: 2d / 18h · Eventos: {"anyOf":["apagon","alza","huelga","blackout"]} · Motivo de presencia: Protesta en la Plaza Cívica cuando el Consorcio sube tarifas o corta la luz.
- **Motivación:** Despertar a los ciudadanos antes de que el Consorcio controle también el agua. (Problema/deseo: Necesita entregar un paquete de volantes/informe ciudadano cerca del Ayuntamiento y de la Plaza sin que seguridad lo confisque.)
- **Inicio:** Un activista sostiene un megáfono desgastado y una pila de volantes frente a la Plaza Cívica. → «¡Escuchen bien! Soy Tobías. Me dicen loco porque hablo duro, pero aquí están las facturas que el Consorcio esconde.» Detonante: Te reta a no creerle a ciegas: ve al Ayuntamiento y a la Plaza, comprueba si el recargo es real y decide si apoyas su denuncia.
- **Desarrollo (`investigation_clues`):** Contrastar sus denuncias revisando el tablero del Ayuntamiento y la Plaza Cívica antes de respaldar o cuestionar sus volantes.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Verificas los avisos y ayudas a encauzar una denuncia seria; sube tu reputación cívica y se publica nota local. | Parcial: Le diste retroalimentación honesta; Tobías modera su discurso. | Fallo: Seguridad dispersó la protesta antes de comprobar nada.
- **Recompensas:** Reputación: {"g":5,"m":-1} · Información: Confirmado: los recargos por reconexión suben tras cada apagón prolongado. · Contacto: Lic. Vargas
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Recuerda si verificaste sus datos o si lo trataste como a un loco.
- **Sistemas utilizados:** S.bill, S.news, WORLD_NEXUS, NPC_MIND

### 11. Cabo Ramírez (`guardia_dormido`) — *Misterios*
- **Identidad:** Cabo Luis Ramírez · *Vigilante de seguridad portuaria* · Personalidad: Agotado, honesto en el fondo, avergonzado de quedarse dormido de pie.
- **Condiciones de aparición:** Distrito: Zona Industrial (puerto) · Horario: 22:00–6:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Hace turnos dobles nocturnos vigilando contenedores en el puerto sin relevo.
- **Motivación:** No perder su empleo ni permitir que roben un contenedor bajo su guardia. (Problema/deseo: Está cabeceando de cansancio y sospecha que alguien forzó un candado en el patio de carga mientras parpadeó.)
- **Inicio:** Un vigilante con uniforme azul se frota los ojos con fuerza apoyado junto a la garita. → «¡Eh! ¡Despierto estoy! Perdona... soy Ramírez. Llevo dieciséis horas seguidas porque el relevo no apareció.» Detonante: Escuchó un golpe metálico detrás de los contenedores hace diez minutos, pero si deja la garita sola lo sancionan.
- **Desarrollo (`investigation_clues`):** Llevarle café o agua si puedes y revisar dos puntos del patio portuario para confirmar que no haya intrusos.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Haces la ronda, encuentras un candado flojo a tiempo y se lo reportas. Ramírez evita el despido y te paga $14 de su bono. | Parcial: Le llevaste ánimo/café para aguantar el turno; queda agradecido. | Fallo: Un hurto menor ocurrió en el patio y Ramírez recibió amonestación.
- **Recompensas:** Hasta $14 (desde presupuesto verificable de $14) · Objetos: cafe_taza · Reputación: {"p":4,"g":2} · Información: Ramírez te advierte cuándo refuerzan vigilancia en Zona Industrial.
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si lo ayudaste, te saluda con respeto en el puerto y te avisa de operativos policiales.
- **Sistemas utilizados:** WORLD_NEXUS, NPC_MIND, LIFE

### 12. Papo Tranca-Doble (`campeon_domino`) — *Retos y competencias*
- **Identidad:** Rafael "Papo" Domínguez · *Tornero y jugador veterano de dominó* · Personalidad: Competitivo, elegante al jugar, respeta a quien piensa las jugadas.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 15:00–23:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 84% · Enfriamiento: 1d / 18h · Motivo de presencia: Monta la mesa de dominó todas las tardes cuando baja el sol en Barrio Sur.
- **Motivación:** Encontrar un rival que juegue con cabeza y no a lo loco. (Problema/deseo: Busca una partida seria de dominó (con o sin apuesta moderada) donde haya que leer las fichas.)
- **Inicio:** Un hombre baraja fichas de dominó con un sonido seco y rítmico sobre una mesa de esquina. → «¡Qué lo qué! Soy Papo. Aquí no se juega adivinando: se cuentan las fichas y se lee la mesa.» Detonante: Te reta a una mano real de lectura táctica: puedes jugar amistoso por respeto o apostar $15 de su bolsillo real.
- **Desarrollo (`skill_challenge`):** Jugar una mano táctica de dominó contra Papo eligiendo la jugada correcta según las fichas en mesa.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: ¡Leíste su cierre y le trancaste la mano! Papo aplaude serio, paga de su bolsillo y sube tu respeto en Barrio Sur. | Parcial: Empataron en mano amistosa; Papo reconoce que sabes jugar. | Fallo: Papo te dio capicúa con el doble seis; pierdes la apuesta pero aprendes su estilo.
- **Recompensas:** Hasta $15 (desde presupuesto verificable de $40) · Reputación: {"g":5}
- **Consecuencias:** Si apuestas y pierdes, pierdes los $15 de forma real.
- **Posibilidad de reencuentro:** Recuerda el marcador entre ambos y ajusta su actitud cuando vuelves a la mesa.
- **Sistemas utilizados:** S.m, S.e, PLAYER_LIFE, NPC_MIND

### 13. Yoni Turbo (`patinador_loco`) — *Retos y competencias*
- **Identidad:** Jonathan "Yoni" Reyes · *Mensajero urbano de alta velocidad* · Personalidad: Enérgico, impaciente, fanático de la velocidad urbana.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 14:00–22:00 · Días: Todos los días · Clima: clear · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Entrena rutas urbanas cronometradas por el Distrito Central cuando el asfalto está seco.
- **Motivación:** Batir su propio récord de recorrido urbano sin chocar con nadie. (Problema/deseo: Quiere medir tiempos contra alguien en un circuito real por 3 puntos del Distrito Central.)
- **Inicio:** Un joven con casco deportivo ajusta los rodamientos de su patineta eléctrica en la acera. → «¡Epa! Soy Yoni Turbo. Si crees que conoces el Centro, vamos a ver cuánto haces del Parque al Mini Market y vuelta.» Detonante: Propone un circuito real con 3 puntos de control y cronómetro: nada de hablar, hay que correr o rodar el trayecto.
- **Desarrollo (`race_route`):** Completar un circuito real por 3 puntos de control del Distrito Central antes de 75 segundos.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: ¡Cruzaste los 3 puntos de control antes del límite! Yoni te paga $12 de su fondo y reconoce tu velocidad. | Parcial: Completaste la ruta fuera de tiempo; Yoni valora que no te rindieras. | Fallo: El reloj se agotó antes de llegar a la meta.
- **Recompensas:** Hasta $12 (desde presupuesto verificable de $25) · Reputación: {"g":4} · Información: Yoni te enseña a cortar tráfico por las aceras laterales del Distrito Central.
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te reta a mejorar tu propio récord cuando vuelves con vehículo o mejor condición física.
- **Sistemas utilizados:** VH, pl, S.e, NPC_MIND

### 14. Tyson del Muelle (`boxeador_retirado`) — *Retos y competencias*
- **Identidad:** Héctor "Tyson" Valerio · *Estibador y entrenador amateur de boxeo* · Personalidad: Disciplinado, exigente, mentor nato.
- **Condiciones de aparición:** Distrito: Zona Industrial (puerto) · Horario: 6:00–12:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 80% · Enfriamiento: 2d / 18h · Motivo de presencia: Hace sombra y salto de cuerda temprano junto al muelle antes de que arranque el movimiento fuerte.
- **Motivación:** Enseñar disciplina física y defensa propia real a los jóvenes del barrio y el puerto. (Problema/deseo: Quiere poner a prueba tu resistencia y reflejos en una sesión real de entrenamiento físico.)
- **Inicio:** Un hombre corpulento con vendas en las manos lanza combinaciones al aire con precisión. → «¡Ey! Soy Valerio, aquí me dicen Tyson del Muelle. En la calle no gana el más guapo, gana el que guarda el aire.» Detonante: Te propone una sesión real de 3 asaltos de guardia y reflejos; no regala nada, hay que aguantar el ritmo físico.
- **Desarrollo (`skill_challenge`):** Completar una sesión de 3 asaltos de defensa y reflejos con Tyson (requiere energía >= 25).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Aguantaste los 3 asaltos con buena guardia. Tyson te entrega agua fría y sube tu reputación física en la isla. | Parcial: Practicaron guardia básica; Tyson te aconseja mejorar tu resistencia. | Fallo: Te quedaste sin aire a mitad del entrenamiento; necesitas recuperar energía.
- **Recompensas:** Objetos: agua · Reputación: {"g":5,"c":2} · Servicio: tecnica_defensa
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te reconoce como alumno y te da consejos para defensa personal.
- **Sistemas utilizados:** S.e, S.hp, PLAYER_LIFE, NPC_MIND

### 15. Músculo Costero (`entrenador_playa`) — *Retos y competencias*
- **Identidad:** Kelvin "Músculo" Soriano · *Entrenador de calistenia playera* · Personalidad: Entusiasta, disciplinado, motivador sin ser pesado.
- **Condiciones de aparición:** Distrito: Costa Dorada (playa) · Horario: 6:00–11:00 · Días: Todos los días · Clima: clear · Probabilidad contextual: 82% · Enfriamiento: 2d / 18h · Motivo de presencia: Da clases matutinas de calistenia en la arena de Costa Dorada aprovechando el sol suave.
- **Motivación:** Reunir clientes fijos para abrir un espacio de entrenamiento comunitario. (Problema/deseo: Organiza un circuito de arena + carrera corta por la orilla para promocionar su clase.)
- **Inicio:** Un entrenador marca conos improvisados sobre la arena húmeda mirando su cronómetro. → «¡Buenos días! Soy Kelvin. Si haces mi circuito de ida y vuelta por la orilla antes de 45 segundos, te invito el coco y te pago $12 por el reto promocional.» Detonante: El reto exige correr de verdad hasta el extremo sur de la playa y volver con energía suficiente.
- **Desarrollo (`race_route`):** Completar el sprint de calentamiento por la arena de Costa Dorada (2 puntos en la orilla) en menos de 45 segundos.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Completaste el sprint playero en tiempo. Kelvin cumple su palabra: $12 del reto, agua de coco y aplauso del grupo. | Parcial: Terminaste fuera de tiempo pero con buena actitud; te invita un trago de agua. | Fallo: El cansancio te frenó a mitad de la arena.
- **Recompensas:** Hasta $12 (desde presupuesto verificable de $15) · Objetos: coco_fresco · Reputación: {"g":3}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Recuerda tu tiempo en la playa y te invita a entrenar de nuevo.
- **Sistemas utilizados:** pl, S.e, PLAYER_LIFE, NPC_MIND

### 16. El Tiguerón del Grabul (`el_tigueron_grabul`) — *Retos y competencias*
- **Identidad:** Júnior "El Tiguerón" Feliz · *Vendedor de repuestos menores* · Personalidad: Fanfarrón, fiestero, pero con código de palabra si se le enfrenta sereno.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 18:00–2:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Sale al caer la noche al coro del Colmadón a presumir su aguante con el Ron Grabul.
- **Motivación:** Sentirse respetado por el coro del barrio aunque sea a punta de bravatas. (Problema/deseo: Reta a recién llegados a una ronda de aguante con Ron Grabul, pero en realidad también busca compañía.)
- **Inicio:** Un joven con gorra ladeada agita una botella de Ron Grabul frente a la acera nocturna. → «¡Klk! Soy El Tiguerón. Todo el mundo dice que aguanta, pero al primer trago seco de Grabul ponen cara de limón.» Detonante: Te reta por $15 reales de su bolsillo a aguantar la prueba de pulso tras un trago, aunque puedes proponerle bajarle al alcohol.
- **Desarrollo (`skill_challenge`):** Enfrentar el reto de Ron Grabul (afecta alcoholismo real en S.vices) o cambiar el reto por una prueba de pulso sereno.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Ganaste el reto con temple (o lo convenciste de bajarle al romo con respeto). Cumple su apuesta de $15 y ganas respeto. | Parcial: Compartieron el momento sin apuesta; el ambiente queda tranquilo. | Fallo: El Ron Grabul te golpeó duro (+alcohol real) y perdiste la apuesta.
- **Recompensas:** Hasta $15 (desde presupuesto verificable de $20) · Reputación: {"g":3,"c":1}
- **Consecuencias:** Sube embriaguez y dependencia alcohólica real en S.vices si bebes.
- **Posibilidad de reencuentro:** Si lo frenaste a tiempo, la próxima vez te agradece que no lo dejaras amanecer tirado.
- **Sistemas utilizados:** S.vices, S.m, NPC_MIND, DOMINICAN_LIFE

### 17. Chicho el Motoconcho (`motoconcho_loco`) — *Retos y competencias*
- **Identidad:** Narciso "Chicho" Polanco · *Motoconchista independiente* · Personalidad: Temerario al hablar, solidario con otros motoristas, orgulloso de sus atajos.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 7:00–21:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 80% · Enfriamiento: 2d / 18h · Motivo de presencia: Espera pasajeros en la esquina principal de Barrio Sur revisando su moto.
- **Motivación:** Demostrar que conoce la ruta más rápida entre Barrio Sur y el Centro sin chocar. (Problema/deseo: Te reta a una carrera real de velocidad/ruta hasta la entrada del Distrito Central (requiere vehículo o ir rápido).)
- **Inicio:** Un motoconchista con chaleco amarillo acelera en vacío mirando hacia la avenida norte. → «¡Él no es loco pa' chocarme! Soy Chicho. Si tienes piernas o motor, vamos a probar quién baja y sube del Centro más rápido.» Detonante: Marca una prueba real de ruta hasta el cruce de Distrito Central y vuelta contra reloj.
- **Desarrollo (`race_route`):** Llegar desde Barrio Sur hasta la entrada del Parque Cívico (Distrito Central) y volver en menos de 95 segundos.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: ¡Hiciste el recorrido en tiempo récord! Chicho te paga $12 de su caja y te respeta como piloto del barrio. | Parcial: Terminaste el trayecto pero fuera de tiempo; Chicho te reconoce el esfuerzo. | Fallo: El tráfico te retrasó y perdiste la marca.
- **Recompensas:** Hasta $12 (desde presupuesto verificable de $18) · Reputación: {"g":4} · Contacto: Chino, mecánico
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te saluda cuando pasas en moto o carro y recuerda quién ganó la carrera.
- **Sistemas utilizados:** VH, TR, pl, NPC_MIND

### 18. Flash de Barrio Sur (`repartidor_sin_frenos`) — *Recados*
- **Identidad:** Brayan "Flash" Mateo · *Repartidor de comida a domicilio* · Personalidad: Nervioso, responsable con sus entregas, agradecido.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 11:00–21:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 82% · Enfriamiento: 1d / 18h · Motivo de presencia: Se le rompió el cable de freno de su bicicleta justo con un pedido caliente en la mochila.
- **Motivación:** No perder su calificación ni el pago del día por una avería mecánica. (Problema/deseo: Necesita que entregues un pedido real (empanada) en Distrito Central mientras él arregla la cadena/freno.)
- **Inicio:** Un repartidor con mochila térmica revisa frenéticamente la rueda trasera de su bicicleta. → «¡Hermano, menos mal! Soy Brayan, me dicen Flash. Se me partió el freno y tengo este pedido que se enfría.» Detonante: Te entrega el paquete real (una empanada) para llevarlo al cliente en Distrito Central; si te lo comes o no llegas, le descuentan el turno.
- **Desarrollo (`item_delivery`):** Recibir la empanada caliente de Brayan y entregarla al cliente frente al Mini Market Central.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Entregaste el pedido real en Distrito Central. Brayan te paga $14 de su comisión y te agradece de corazón. | Parcial: Le ayudaste a estabilizar la bici; perdió la propina pero salvó el turno. | Fallo: El pedido no llegó (o te lo comiste); Brayan pierde confianza en ti.
- **Recompensas:** Hasta $14 (desde presupuesto verificable de $16) · Reputación: {"g":3,"m":2}
- **Consecuencias:** Si te comes el pedido o abandonas, pierdes confianza con Brayan y reputación comercial.
- **Posibilidad de reencuentro:** Recuerda si entregaste el pedido o si lo dejaste colgado.
- **Sistemas utilizados:** ITEMS, S.inv, NPC_MIND, LIFE

### 19. Compai Espuela (`caza_gallos`) — *Recados*
- **Identidad:** Fermín "Compai Espuela" Díaz · *Criador rural en Valle Verde* · Personalidad: Campesino noble, bromista, muy apegado a sus animales de patio.
- **Condiciones de aparición:** Distrito: Valle Verde (valle_verde) · Horario: 7:00–17:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Busca un ave/animal de patio que se escapó de su parcela en Valle Verde.
- **Motivación:** Recuperar su animal escapado antes de que se meta a la carretera periférica. (Problema/deseo: Su animal consentido se soltó hacia los árboles de Valle Verde y necesita que alguien lo localice y calme.)
- **Inicio:** Un campesino con sombrero de cana mira entre los arbustos llamando a silbidos. → «¡Compai, échame una mano! Soy Fermín. Se me soltó Espuelita por dejar el portón mal cerrado.» Detonante: El animal está suelto de verdad por Valle Verde (puedes verlo e interactuar con él en el mundo). Si lo encuentras y lo calmas, vuelve sano.
- **Desarrollo (`animal_search`):** Localizar y calmar al animal real escapado de Fermín en Valle Verde (registrado en ANIMALIA) y regresar con él.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Encontraste y calmaste al animal real en Valle Verde. Fermín te paga $16 de su bolsillo y te regala víveres. | Parcial: Le diste la ubicación aproximada; tardó más pero logró recuperarlo. | Fallo: El animal se alejó demasiado antes de encontrarlo.
- **Recompensas:** Hasta $16 (desde presupuesto verificable de $18) · Objetos: mangu · Reputación: {"g":4}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Cuando vuelvas por Valle Verde verás al animal tranquilo junto a Fermín.
- **Sistemas utilizados:** ANIMALIA, ITEMS, NPC_MIND, LIFE

### 20. Mike el Visitante (`turista_perdido`) — *Recados*
- **Identidad:** Michael "Mike" Dawson · *Visitante / fotógrafo de viajes* · Personalidad: Educado, despistado, respetuoso con la cultura local.
- **Condiciones de aparición:** Distrito: Costa Dorada (playa) · Horario: 9:00–19:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 75% · Enfriamiento: 3d / 18h · Motivo de presencia: Se desorientó buscando el Hotel Sol Dorado tras quedarse sin datos móviles en Costa Dorada.
- **Motivación:** Llegar al Hotel Sol Dorado sin ser estafado y probar comida auténtica local. (Problema/deseo: Se le murió el roaming y necesita que lo guíes físicamente hasta la entrada del Hotel Sol Dorado o le consigas agua.)
- **Inicio:** Un turista con cámara colgada gira un mapa de papel buscando señales de calle. → «Excuse me, amigo... soy Mike. Me quedé sin señal y no encuentro la entrada del Hotel Sol Dorado.» Detonante: Tiene calor y no quiere meterse por una calle equivocada; te pide verificar el acceso al hotel o conseguirle agua fría.
- **Desarrollo (`investigation_clues`):** Confirmar la ruta despejada hasta la entrada del Hotel Sol Dorado y volver con Mike (o llevarle agua fría si está deshidratado).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Lo guiaste con precisión al Hotel Sol Dorado. Mike te agradece con $18 de su presupuesto y te recomienda con Camila. | Parcial: Le diste una orientación básica; te agradece con cortesía. | Fallo: Un buscón lo desvió y terminó pagando de más.
- **Recompensas:** Hasta $18 (desde presupuesto verificable de $25) · Reputación: {"g":3,"m":3} · Contacto: Camila, hotel
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si lo ayudaste, al verlo en la playa te saluda como amigo y te cuenta qué fotografió.
- **Sistemas utilizados:** B, NPC_MIND, LIFE

### 21. Doña Michi (`gato_loco_lady`) — *Recados*
- **Identidad:** Marisol "Doña Michi" Ureña · *Rescatista vecinal de gatos* · Personalidad: Tierna, protectora con los animales, firme con quien los maltrata.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 8:00–19:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 82% · Enfriamiento: 2d / 18h · Motivo de presencia: Alimenta a los gatos callejeros del Parque Comunitario de Barrio Sur.
- **Motivación:** Asegurarse de que ningún gato del parque pase hambre ni se pierda en la avenida. (Problema/deseo: Uno de sus gatos rescatados («Tigre») se asustó con un motor y se escondió cerca de la cancha; necesita encontrarlo y darle comida.)
- **Inicio:** Una mujer con una bolsita de croquetas llama suavemente «¡Tigre, ven mi niño!» junto al parque. → «¡Ay, qué bueno ver una cara amable! Soy Marisol, todos me dicen Doña Michi. Se me asustó Tigre y salió corriendo.» Detonante: Tigre existe de verdad en el vecindario (sistema ANIMALIA). Si lo encuentras, lo calmas y vuelves a avisarle, le quitas un peso enorme.
- **Desarrollo (`animal_search`):** Encontrar al gato real «Tigre» (en ANIMALIA) escondido cerca de la Cancha de Barrio Sur, acariciarlo o alimentarlo y avisar a Doña Michi.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Encontraste y calmaste a Tigre en ANIMALIA. Doña Michi te entrega $10 de su ahorro y premios para mascotas. | Parcial: Aportaste comida para sus callejeros; Doña Michi te lo agradece muchísimo. | Fallo: Tigre pasó la noche escondido; Doña Michi queda preocupada.
- **Recompensas:** Hasta $10 (desde presupuesto verificable de $12) · Objetos: golosina_mascota · Reputación: {"g":4}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si ayudaste con Tigre, los animales de Barrio Sur te reciben mejor y Doña Michi te saluda con alegría.
- **Sistemas utilizados:** ANIMALIA, ITEMS, NPC_MIND, LIFE

### 22. El Pastor Urbano (`paseador_chivos`) — *Recados*
- **Identidad:** Silvio "El Pastor" Batista · *Cuidador de solar y pequeño ganadero* · Personalidad: Tranquilo, humor seco, conoce cada solar baldío del oeste.
- **Condiciones de aparición:** Distrito: Lomas del Oeste (lomas_oeste) · Horario: 7:00–16:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 76% · Enfriamiento: 2d / 18h · Motivo de presencia: Saca a pastar animales en los solares verdes de Lomas del Oeste evitando la carretera.
- **Motivación:** Evitar que los inspectores lo multen si sus animales cruzan hacia la avenida. (Problema/deseo: Se le separó un perrito pastor que cuida el rebaño y necesita ubicarlo en el solar oeste antes de que baje a la pista.)
- **Inicio:** Un hombre con vara de madera vigila la ladera mirando hacia las calles del oeste. → «¡Dime to! Soy Silvio. Mis animales son más educados que medio barrio, pero Canelo salió detrás de un gato.» Detonante: Sin Canelo no puede mover el lote de regreso al corral sin que se le crucen a la calle.
- **Desarrollo (`animal_search`):** Encontrar y calmar al perro pastor «Canelo» (en ANIMALIA) en Lomas del Oeste y regresar con Silvio.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Encontraste a Canelo y lo devolviste al cuidado de Silvio. Te paga $12 y te enseña pasos cortos del oeste. | Parcial: Ayudaste a mantener la calma en la acera; Silvio te agradece. | Fallo: Tuvo que encerrar los animales tarde y recibió una advertencia.
- **Recompensas:** Hasta $12 (desde presupuesto verificable de $12) · Objetos: agua · Reputación: {"g":3}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te saluda desde la ladera y Canelo mueve la cola al verte.
- **Sistemas utilizados:** ANIMALIA, NPC_MIND, LIFE

### 23. Click del Caribe (`fotografo_turistas`) — *Recados*
- **Identidad:** Lázaro "Click" Medrano · *Fotógrafo editorial y turístico* · Personalidad: Creativo, detallista, obsesionado con la buena luz.
- **Condiciones de aparición:** Distrito: Bahía Esmeralda (bahia_norte) · Horario: 8:00–18:00 · Días: Todos los días · Clima: clear · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Aprovecha la luz despejada de Bahía Esmeralda para fotografiar postales turísticas.
- **Motivación:** Entregar una serie de fotos auténticas de la isla, no solo hoteles vacíos. (Problema/deseo: Necesita que alguien revise dos encuadres reales en Bahía Norte y Costa Dorada (o pose con buena presentación/higiene).)
- **Inicio:** Un fotógrafo con trípode ligero mide la luz del mar en Bahía Esmeralda. → «¡Perfecto! Soy Lázaro. Estoy armando una serie real sobre la gente de Isla Cero para el folleto del norte.» Detonante: Necesita una toma real en el borde panorámico con buena higiene/presencia; no paga por una foto descuidada.
- **Desarrollo (`skill_challenge`):** Comprobar que tienes buena presentación (higiene >= 55) y visitar el punto de encuadre en Bahía Esmeralda para la sesión.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: La toma en Bahía Esmeralda salió nítida. Lázaro te paga $14 de su presupuesto y mejora tu imagen pública. | Parcial: Le echaste una mano con el equipo; te da las gracias y te recuerda. | Fallo: La toma no sirvió por mala presentación o falta de tiempo.
- **Recompensas:** Hasta $16 (desde presupuesto verificable de $18) · Reputación: {"m":3,"g":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te enseña la postal impresa cuando vuelves a cruzarlo en el norte.
- **Sistemas utilizados:** S.y, pl, PLAYER_LIFE, NPC_MIND

### 24. Tío Botella (`coleccionista_botellas`) — *Oportunidades comerciales*
- **Identidad:** Ramón "Tío Botella" Cabrera · *Comprador de vidrio y reciclaje* · Personalidad: Práctico, ecologista a su manera, buen negociante.
- **Condiciones de aparición:** Distrito: Zona Industrial (puerto) · Horario: 7:00–19:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 88% · Enfriamiento: 1d / 18h · Motivo de presencia: Compra vidrio reciclable y botellas vacías de Gobernador y Grabul para llevarlas al centro de acopio.
- **Motivación:** Limpiar las calles de vidrio roto y ganar margen honesto en el acopio. (Problema/deseo: Necesita al menos 3 botellas vacías recogidas de la calle (sistema real de botellas de Isla Cero) para completar su caja.)
- **Inicio:** Un hombre ordena cajas plásticas llenas de botellas verdes y ámbar junto a una carretilla. → «¡Coñaso, no pises ese vidrio! Soy Ramón, Tío Botella. Si recoges botellas tiradas en la calle, yo te las compro a $4 cada una.» Detonante: Tiene un lote casi listo y necesita 3 botellas vacías reales recogidas del suelo para cerrar su entrega.
- **Desarrollo (`collection_task`):** Recoger al menos 3 botellas vacías reales tiradas por los coros/calles de Isla Cero y entregárselas a Tío Botella.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Entregaste el lote de botellas reales; recibes pago proporcional desde su fondo y limpiaste la isla. | Parcial: Vendiste unas pocas botellas; queda relación comercial activa. | Fallo: No lograste juntar botellas antes del cierre.
- **Recompensas:** Hasta $25 (desde presupuesto verificable de $60) · Reputación: {"g":3,"m":2} · Servicio: acopio_vidrio
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Funciona como comprador recurrente legítimo cada vez que recoges botellas reales en la calle.
- **Sistemas utilizados:** DOMINICAN_LIFE, S.m, NPC_MIND

### 25. El Tigre del Especial (`cazador_ofertas`) — *Oportunidades comerciales*
- **Identidad:** Orlando "El Especial" Núñez · *Corredor de ofertas y precios* · Personalidad: Astuto, calculador, siempre lleva libreta de precios.
- **Condiciones de aparición:** Distrito: Parque Logístico Norte (centro_norte) · Horario: 9:00–18:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Compara listas de precios mayoristas en Parque Logístico Norte buscando márgenes legales.
- **Motivación:** Hacer arbitraje comercial inteligente sin depender del Consorcio. (Problema/deseo: Busca café artesanal (cafe_grano) o artesanía (artesania) para cerrar una reventa en el norte.)
- **Inicio:** Un hombre con carpeta y calculadora compara boletas frente a los almacenes del norte. → «¡Klk! Soy Orlando. Si sabes mover mercancía legal entre distritos, aquí hay margen limpio.» Detonante: Tiene un comprador esperando hoy mismo por café artesanal o artesanía y paga por encima del costo base si se lo traes.
- **Desarrollo (`item_delivery`):** Conseguir y entregar 1 unidad de Café artesanal (cafe_grano) o Artesanía caribeña (artesania) a Orlando en Parque Logístico Norte.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Entregaste mercancía legal real y cobraste ganancia justa desde el capital de Orlando. | Parcial: Intercambiaron datos de precios útiles para tu economía. | Fallo: Se perdió la ventana de venta del día.
- **Recompensas:** Hasta $38 (desde presupuesto verificable de $45) · Reputación: {"m":5} · Información: Dato comercial: café artesanal y artesanía rinden mejor en Distrito Central y Costa Dorada.
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te avisa cuando aparecen nuevos márgenes entre distritos.
- **Sistemas utilizados:** ITEMS, S.m, BIZ_ECO, NPC_MIND

### 26. Don Inversor (`vendedor_pilas`) — *Oportunidades comerciales*
- **Identidad:** Gregorio "Don Inversor" Paredes · *Técnico de respaldo eléctrico y vendedor de insumos* · Personalidad: Ingenioso, práctico, obsesionado con la independencia energética.
- **Condiciones de aparición:** Distrito: Lomas del Oeste (lomas_oeste) · Horario: 10:00–21:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 80% · Enfriamiento: 2d / 18h · Eventos: {"anyOf":["apagon","alza","blackout","tormenta"]} · Motivo de presencia: Ofrece pilas, linternas y consejos de respaldo eléctrico cuando fallan los sectores.
- **Motivación:** Que las familias no pierdan su comida ni queden a oscuras en los apagones. (Problema/deseo: Vende pilas/cinta aislante a buen precio y busca cinta aislante o pilas cuando escasean para ayudar a un vecino.)
- **Inicio:** Un técnico con caja de herramientas portátil prueba baterías con un voltímetro en la acera. → «¡Ya se fue la maldita luz otra vez! Soy Gregorio, aquí me dicen Don Inversor. Si necesitas pilas o cinta, tengo a precio justo.» Detonante: Opera como vendedor real de insumos eléctricos, y si conversas durante un apagón te comparte cómo optimizar el inversor de tu casa.
- **Desarrollo (`recurring_merchant`):** Comprar insumos eléctricos reales (pilas $6, cinta aislante $10) o ayudarle a revisar el estado eléctrico de Lomas del Oeste.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Adquiriste insumos reales o aprendiste a optimizar tu respaldo doméstico. | Parcial: Te llevaste información útil sobre consumo de inversor. | Fallo: No había efectivo suficiente para los insumos.
- **Recompensas:** Reputación: {"g":2,"m":2} · Información: Consejo técnico: mejorar tu inversor residencial multiplica las horas de respaldo durante apagones. · Descuento: 15% en insumos eléctricos con Gregorio
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** En apagones futuros te guarda existencias con descuento.
- **Sistemas utilizados:** ITEMS, S.util, INFRA, NPC_MIND

### 27. Don Paraguas (`vendedor_sombrillas`) — *Oportunidades comerciales*
- **Identidad:** Anselmo "Don Paraguas" Vargas · *Vendedor estacional de paraguas* · Personalidad: Oportunista honesto, simpático, excelente leyendo el cielo.
- **Condiciones de aparición:** Distrito: Parque Logístico Norte (centro_norte) · Horario: 8:00–20:00 · Días: Todos los días · Clima: rain · Probabilidad contextual: 92% · Enfriamiento: 1d / 18h · Eventos: {"anyOf":["tormenta"]} · Motivo de presencia: Solo despliega su mercancía de paraguas cuando llueve o se anuncia tormenta tropical.
- **Motivación:** Aprovechar cada aguacero para pagar la renta sin endeudarse. (Problema/deseo: Vende paraguas reales (paraguas) durante la lluvia y comparte alertas reales de clima.)
- **Inicio:** Un vendedor con impermeable amarillo sostiene varios paraguas abiertos bajo la lluvia. → «¡Cuando cae el aguacero todo el mundo se acuerda de mí! Soy Anselmo. Paraguas plegable real a $14 antes de que cojas gripe.» Detonante: Vende paraguas reales funcionales en 3D que evitan fiebre y desgaste; si ya tienes uno, puedes ayudarle a sujetar la lona.
- **Desarrollo (`recurring_merchant`):** Comprar un paraguas real ($14, más barato que tienda) o ayudarle a resguardar su mercancía del viento.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Conseguiste un paraguas real a buen precio o lo ayudaste a proteger su puesto en la tormenta. | Parcial: Intercambiaron consejos de clima y refugio. | Fallo: Te mojaste sin paraguas.
- **Recompensas:** Reputación: {"g":2,"m":2} · Información: Dato médico: caminar bajo lluvia sin paraguas aumenta riesgo de gripe y baja energía.
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te reconoce en futuras lluvias y te saluda con descuento.
- **Sistemas utilizados:** ITEMS, RAIN, S.medical, NPC_MIND

### 28. Rosa Cayena (`vendedora_flores`) — *Oportunidades comerciales*
- **Identidad:** Claribel "Rosa Cayena" Mota · *Florista independiente* · Personalidad: Amable, detallista, orgullosa del cultivo de su familia.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 8:00–18:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 82% · Enfriamiento: 2d / 18h · Motivo de presencia: Vende ramos frescos traídos cada mañana desde Valle Verde en el borde del Parque Cívico.
- **Motivación:** Mantener el negocio familiar vivo frente a los altos costos de transporte. (Problema/deseo: Necesita llevar un encargo floral urgente a Camila en el Hotel Sol Dorado o vender sus últimos ramos antes del calor.)
- **Inicio:** Una joven rocía con agua fresca cubetas de flores rojas y amarillas en la acera. → «¡Buenos días! Soy Claribel. Traigo estas flores desde Valle Verde todas las mañanas.» Detonante: Tiene un arreglo listo para el Hotel Sol Dorado, pero si cierra el puesto pierde la venta del mediodía.
- **Desarrollo (`item_delivery`):** Llevar el arreglo artesanal de Claribel desde Parque Cívico hasta la entrada del Hotel Sol Dorado en Costa Dorada.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Entregaste el arreglo a tiempo en Costa Dorada. Claribel te paga $15 y Camila mejora su opinión de ti. | Parcial: Apoyaste su puesto comprando un detalle; te lo agradece. | Fallo: El encargo no llegó y Claribel perdió la venta del día.
- **Recompensas:** Hasta $15 (desde presupuesto verificable de $16) · Reputación: {"m":4,"g":2} · Contacto: Camila, hotel
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Recuerda tu puntualidad y te ofrece nuevos encargos comerciales legítimos.
- **Sistemas utilizados:** ITEMS, B, NPC_MIND, LIFE

### 29. Ingeñero Tuerca (`mecanico_volador`) — *Oportunidades comerciales*
- **Identidad:** Esteban "Tuerca" Peralta · *Técnico de emisores de levitación* · Personalidad: Inventivo, excéntrico solo en sus prototipos, técnicamente brillante.
- **Condiciones de aparición:** Distrito: Zona Industrial (puerto) · Horario: 9:00–19:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 76% · Enfriamiento: 2d / 18h · Motivo de presencia: Recicla bobinas de emisores de levitación en la Zona Industrial buscando piezas compatibles.
- **Motivación:** Crear calibradores baratos para que los choferes humildes no paguen precios abusivos. (Problema/deseo: Necesita 1 unidad de chatarra o cinta aislante para terminar un kit de calibración de emisores (parche) real.)
- **Inicio:** Un técnico con gafas de soldar ajusta un pequeño emisor zumbante sobre una mesa metálica. → «¡Coñaso, cuidado con el campo magnético! Soy Esteban. Estoy calibrando un emisor económico con bobinas recicladas.» Detonante: Le falta cinta aislante o chatarra metálica para cerrar la carcasa; si se la traes, te entrega el primer kit funcional.
- **Desarrollo (`item_delivery`):** Llevarle cinta aislante (cinta_aislante) o cable/chatarra a Esteban para que arme un Kit de calibración de emisores (parche).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Armó el kit con tus piezas y te entrega un Kit de calibración de emisores (parche) real para tu mochila. | Parcial: Te llevaste un consejo técnico útil sobre desgaste de levitación. | Fallo: El prototipo hizo corto sin las piezas adecuadas.
- **Recompensas:** Objetos: parche · Reputación: {"m":3,"g":2} · Servicio: calibracion_hover
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si le ayudaste, te saluda como socio técnico y te orienta con mejoras hover.
- **Sistemas utilizados:** ITEMS, S.vs, NPC_MIND

### 30. El Rey del Oro 24K (`cadenas_24k`) — *Estafas*
- **Identidad:** Kelvin "24K" Soriano · *Vendedor callejero de bisutería fraudulenta* · Personalidad: Labioso, encantador al principio, evasivo si le haces preguntas técnicas.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 12:00–21:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 72% · Enfriamiento: 3d / 18h · Economía: {"minCash":18} · Motivo de presencia: Busca compradores con efectivo en mano en las esquinas más transitadas de Barrio Sur.
- **Motivación:** Sacar dinero rápido sin trabajar horario fijo. (Problema/deseo: Quiere venderte una supuesta cadena de oro en $18 (que en realidad vale $2 de latón).)
- **Inicio:** Un vendedor bien vestido abre un paño negro lleno de cadenas brillantes mirando alrededor. → «¡Dime to, patrón! Cadena de oro 24K fina, liquidación de emergencia, solo $18 hoy mismo.» Detonante: Te presiona para que pagues sin mirar de cerca. Puedes investigar la pieza, negociar, rechazar o caer en la compra.
- **Desarrollo (`skill_challenge`):** Inspeccionar la cadena antes de pagar $18 para descubrir si es oro real o latón barato, y decidir cómo responder.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: ¡Desenmascaraste la estafa! Ahorraste tus $18, evitaste el engaño y ganaste reputación de calle. | Parcial: Le compraste la cadena a precio real de bisutería ($4) sin dejarte estafar. | Fallo: Pagaste $18 por latón que se mancha al sudar. Pérdida real de dinero.
- **Recompensas:** Reputación: {"g":4,"c":2}
- **Consecuencias:** Si aceptas sin investigar, pierdes $18 reales en una cadena falsa.
- **Posibilidad de reencuentro:** Si lo descubriste, ya no intenta estafarte y hasta te avisa de otros timadores.
- **Sistemas utilizados:** S.m, NPC_MIND, LIFE

### 31. CeroCoin Bro (`estafador_cripto`) — *Estafas*
- **Identidad:** Kevin "CeroCoin" Lluberes · *Promotor de esquema piramidal* · Personalidad: Arrogante, verborreico, lleno de palabras en inglés financiero.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 10:00–20:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 70% · Enfriamiento: 3d / 18h · Economía: {"minCash":25} · Motivo de presencia: Aborda a trabajadores frente a los bancos del Distrito Central prometiendo duplicar dinero en 24 horas.
- **Motivación:** Captar $25 por víctima para pagar su estilo de vida aparentado. (Problema/deseo: Intenta convencerte de invertir $25 en una supuesta moneda digital sin respaldo.)
- **Inicio:** Un joven con lentes espejo enseña gráficos verdes en su teléfono frente a las oficinas centrales. → «¡Bro, mentalidad de tiburón! Mete $25 en CeroCoin ahora y mañana te ríes del Consorcio.» Detonante: Te exige transferencia o efectivo inmediato sin recibo. Investigar revela la pirámide; aceptar a ciegas te hace perder dinero real.
- **Desarrollo (`skill_challenge`):** Auditar la supuesta inversión CeroCoin (puedes pedir registro bancario o investigar) antes de arriesgar $25.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Expusiste el gráfico falso delante de transeúntes. Protegiste tu dinero y subió tu reputación ciudadana. | Parcial: Rechazaste la trampa con calma sin perder un peso. | Fallo: Caíste en CeroCoin y perdiste $25 reales; al día siguiente el enlace ni abre.
- **Recompensas:** Reputación: {"g":4,"m":3}
- **Consecuencias:** Si inviertes sin verificar, pierdes $25 reales.
- **Posibilidad de reencuentro:** Si caíste, puedes confrontarlo en un reencuentro para recuperar parte del dinero.
- **Sistemas utilizados:** S.m, S.news, NPC_MIND

### 32. Aroma Pirata (`vendedor_perfume`) — *Estafas*
- **Identidad:** Jairo "Aroma" Batista · *Vendedor de imitaciones* · Personalidad: Simpático, ocurrente, medio pícaro pero no violento.
- **Condiciones de aparición:** Distrito: Parque Logístico Norte (centro_norte) · Horario: 11:00–20:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 72% · Enfriamiento: 2d / 18h · Motivo de presencia: Ofrece frascos rellenados con alcohol perfumado como si fueran importados de París.
- **Motivación:** Sacarse el día vendiendo fragancias caseras como lujo. (Problema/deseo: Quiere venderte un «perfume de París» por $9 que apenas dura diez minutos y puede irritar.)
- **Inicio:** Un vendedor agita frascos de vidrio reciclado dentro de un maletín abierto. → «¡Oye, fragancia original de París recién bajada del contenedor! Solo $9 para ti.» Detonante: Te rocía un cartón rápido para que no huelas el alcohol puro. Puedes revisar la etiqueta, negociar o comprar.
- **Desarrollo (`skill_challenge`):** Probar y revisar el frasco antes de pagar $9; puedes desenmascarar la imitación o negociar un jabón real.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Detectaste la imitación y conseguiste que admitiera el truco (o compraste jabón real a $4). | Parcial: Evitaste el gasto inútil con buen humor. | Fallo: Pagaste $9 por alcohol diluido que te deja el olor raro.
- **Recompensas:** Reputación: {"g":2}
- **Consecuencias:** Pagar $9 por perfume falso desperdicia dinero sin beneficio duradero.
- **Posibilidad de reencuentro:** Si lo trataste con humor tras descubrirlo, ya no te intenta colar imitaciones.
- **Sistemas utilizados:** ITEMS, S.m, S.y, NPC_MIND

### 33. Soñador del 47 (`loco_loteria`) — *Estafas*
- **Identidad:** Lino "El 47" Perdomo · *Vendedor de números y supersticiones* · Personalidad: Supersticioso, elocuente, vive convencido de sus propios cuentos.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 9:00–19:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 74% · Enfriamiento: 2d / 18h · Motivo de presencia: Ronda las esquinas de Barrio Sur vendiendo «números soñados seguros» a $10.
- **Motivación:** Pagar su comida diaria vendiendo esperanza en papelitos. (Problema/deseo: Te ofrece un «número seguro» (el 47) por $10 garantizando que sale hoy.)
- **Inicio:** Un hombre anota números en papelitos amarillos murmurando sobre sueños de culebras. → «¡Klk! Soñé con una culebra en un poste: hoy sale el 47 seguro. Dame $10 y te anoto el palé ganador.» Detonante: Te cobra $10 solo por el dato del número, sin boleto oficial ni garantía real.
- **Desarrollo (`skill_challenge`):** Cuestionar el «número seguro» de $10 antes de soltar tu dinero.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Evitaste caer en la venta de números falsos y mantuviste tu bolsillo intacto. | Parcial: Le escuchaste el cuento sin perder dinero. | Fallo: Soltaste $10 por un papelito sin valor real.
- **Recompensas:** Reputación: {"g":2}
- **Consecuencias:** Pagar $10 resulta en pérdida real de dinero.
- **Posibilidad de reencuentro:** Al día siguiente, el 47 nunca salió y te pone una excusa nueva.
- **Sistemas utilizados:** S.m, NPC_MIND

### 34. El Banquero Ambulante (`corredor_apuestas`) — *Estafas*
- **Identidad:** Moisés "Moneda" Tapia · *Corredor de apuestas clandestinas* · Personalidad: Frío, rápido de manos, siempre sonríe cuando gana.
- **Condiciones de aparición:** Distrito: Zona Industrial (puerto) · Horario: 13:00–22:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 72% · Enfriamiento: 2d / 18h · Economía: {"minCash":20} · Motivo de presencia: Monta apuestas rápidas de moneda en los descansos del puerto usando una moneda trucada.
- **Motivación:** Sacarle parte del jornal a trabajadores distraídos. (Problema/deseo: Propone cara o cruz por $20, pero su moneda está cargada a su favor.)
- **Inicio:** Un hombre hace girar una moneda plateada entre los dedos junto a la pared del puerto. → «¡Klk! Cara o cruz limpio por $20, sin Consorcio ni impuestos. ¿Le entras?» Detonante: Te apura a poner $20 en la mano antes de ver la moneda.
- **Desarrollo (`skill_challenge`):** Revisar la moneda antes de apostar $20; si la inspeccionas descubres el truco y evitas el robo.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: ¡Descubriste la moneda trucada! Evitaste perder $20 y los estibadores te agradecen el aviso. | Parcial: Te retiraste a tiempo sin apostar. | Fallo: Apostaste sin revisar y perdiste $20 reales contra la moneda cargada.
- **Recompensas:** Reputación: {"g":4,"c":2}
- **Consecuencias:** Apostar a ciegas cuesta $20 reales.
- **Posibilidad de reencuentro:** Si lo expusiste, te evita en el puerto con respeto tenso.
- **Sistemas utilizados:** S.m, NPC_MIND, LIFE

### 35. Hermano Brisa (`predicador_malecon`) — *Solidaridad*
- **Identidad:** Mateo "Hermano Brisa" Solís · *Voluntario comunitario del malecón* · Personalidad: Sereno, compasivo, sin fanatismo ni cobros ocultos.
- **Condiciones de aparición:** Distrito: Costa Dorada (playa) · Horario: 7:00–19:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 80% · Enfriamiento: 2d / 18h · Necesidades: {"maxEnergy":65} · Motivo de presencia: Camina por el malecón repartiendo agua fría y escucha a quien atraviesa un mal día.
- **Motivación:** Recordarle a la gente agotada que no está sola en la isla. (Problema/deseo: Está juntando agua o comida ligera para un trabajador sin techo cerca de la playa.)
- **Inicio:** Un hombre de camisa blanca mira el horizonte del Caribe junto a una neverita pequeña. → «Paz para tu camino, amigo. Soy Mateo, aquí me dicen Hermano Brisa. Si traes sed o cansancio, siéntate un momento.» Detonante: Hoy la neverita se le vació rápido con el calor y está reuniendo algo de agua o merienda para los limpiadores de playa.
- **Desarrollo (`item_delivery`):** Compartir una comida ligera (empanada, mangu o agua) con la canasta solidaria de Hermano Brisa o acompañarlo a conversar.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Aportaste a la canasta solidaria; sube tu reputación comunitaria y tu bienestar emocional. | Parcial: Compartieron una charla serena y agua fresca frente al mar. | Fallo: Seguiste de largo con prisa.
- **Recompensas:** Objetos: agua · Reputación: {"g":5}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te recibe siempre con una palabra serena y te ayuda si llegas agotado.
- **Sistemas utilizados:** ITEMS, S.e, PLAYER_LIFE, WORLD_NEXUS

### 36. Doña Mela (`senora_empanadas`) — *Solidaridad*
- **Identidad:** Carmela "Doña Mela" Jiménez · *Vendedora de empanadas caseras* · Personalidad: Madrugadora, generosa, guerrera silenciosa.
- **Condiciones de aparición:** Distrito: Ensanche Sur (ensanche_sur) · Horario: 7:00–15:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 85% · Enfriamiento: 1d / 18h · Motivo de presencia: Fríe empanadas recién hechas cada mañana para los obreros y escolares de Ensanche Sur.
- **Motivación:** Mantener su puesto sin caer en manos de prestamistas abusivos. (Problema/deseo: Se le está agotando el gas/aceite para terminar la tanda del mediodía y le faltan $14 verificables para la recarga.)
- **Inicio:** Una mujer con delantal limpio envuelve empanadas calientes mirando preocupada su cilindro de gas. → «¡Buenos días, mi amor! Soy Carmela, Doña Mela. Hoy las empanadas salieron buenísimas, pero la llama ya está bajita.» Detonante: Tiene $8 en la lata y la recarga del tanque cuesta $22; le faltan $14 reales para no cerrar el resto de la semana.
- **Desarrollo (`financial_verify`):** Verificar la factura de gas de Doña Mela ($22 total, ella tiene $8, déficit real $14) y decidir si aportas total, parcial o compras empanadas.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Cubriste el déficit real del gas. Doña Mela salva su semana, te da empanadas caseras y te guarda descuento permanente. | Parcial: Le ayudaste con parte del gasto; logra terminar la tanda de hoy y te queda agradecida. | Fallo: Tuvo que apagar el caldero temprano.
- **Recompensas:** Objetos: empanada_casera, empanada · Reputación: {"g":6} · Descuento: 25% en empanadas con Doña Mela
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si la ayudaste, te saluda con alegría y te vende empanadas con descuento.
- **Sistemas utilizados:** ITEMS, S.m, S.gas, NPC_MIND, LIFE

### 37. Tijera Express (`barbero_callejero`) — *Solidaridad*
- **Identidad:** Wilkin "Tijera" Alcántara · *Barbero ambulante* · Personalidad: Sociable, habilidoso con la navaja, gran oyente.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 9:00–19:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 82% · Enfriamiento: 1d / 18h · Motivo de presencia: Corta pelo y hace cerquillos en una silla plegable para vecinos que no pueden pagar barbería cara.
- **Motivación:** Ahorrar para su propia barbería sin dejar de atender barato a la gente del barrio. (Problema/deseo: Se le rompió el cargador de su máquina y necesita pilas AA o una mano mientras junta clientes.)
- **Inicio:** Un joven limpia sus tijeras y peines junto a una silla plegable bajo la sombra. → «¡Dime to! Soy Wilkin, Tijera Express. Aquí dejamos a la gente nítida pa' entrevista de trabajo sin arrancarle la cabeza.» Detonante: Su máquina inalámbrica se quedó sin pilas justo antes de atender a dos muchachos que van a entrevista.
- **Desarrollo (`item_delivery`):** Llevarle un paquete de pilas (pilas) para su recortadora portátil, o contratar un servicio real de aseo ($6).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Le trajiste las pilas reales; atendió a los jóvenes y te dejó nítido (+30 higiene) gratis. | Parcial: Pagaste tu servicio ($6) y subiste tu higiene real (+28). | Fallo: Se quedó sin poder terminar los cortes del día.
- **Recompensas:** Reputación: {"g":4} · Servicio: aseo_cerquillo · Descuento: Cerquillo solidario con Wilkin
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Funciona como barbero solidario recurrente y te avisa de chismes positivos del barrio.
- **Sistemas utilizados:** ITEMS, S.y, NPC_MIND

### 38. Brillo Express (`limpiabotas_vip`) — *Solidaridad*
- **Identidad:** Manuel "Brillo" Peña · *Limpiabotas profesional* · Personalidad: Orgulloso de su trabajo, observador, respetuoso.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 8:00–17:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 84% · Enfriamiento: 1d / 18h · Motivo de presencia: Lustra zapatos a oficinistas y transeúntes del Distrito Central desde temprano.
- **Motivación:** Pagar la escuela técnica de su hijo con trabajo honesto. (Problema/deseo: Necesita ayuda para cubrir $10 verificables de útiles escolares o simplemente clientes honestos hoy.)
- **Inicio:** Un hombre con caja de madera lustrada ordena cepillos y betún en la esquina. → «Buenos días, jefe. Soy Manuel. Un brillo rápido por $5 y sales como nuevo pa' cualquier oficina.» Detonante: Si conversas con él notas que hoy anda preocupado porque le faltan $10 para completar los cuadernos de su hijo, pero no pide limosna.
- **Desarrollo (`financial_verify`):** Verificar la lista escolar de su hijo ($16 total, tiene $6, déficit $10) o pagar su servicio honesto de limpieza ($5).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Ayudaste con dignidad (servicio + aporte verificado). Manuel te deja impecable (+28 higiene) y comparte un dato útil de trámites. | Parcial: Pagaste el lustre ($5) y mejoraste tu higiene. | Fallo: Tuvo que quedarse horas extra bajo el sol.
- **Recompensas:** Reputación: {"g":4,"m":2} · Información: Dato de trámites: Lic. Vargas atiende mejor si llegas limpio y con buena reputación. · Servicio: lustre_calzado
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te saluda siempre por tu nombre y te mantiene al tanto de lo que pasa en el Centro.
- **Sistemas utilizados:** S.m, S.y, NPC_MIND, LIFE

### 39. Técnico Chispazo (`electricista_loco`) — *Solidaridad*
- **Identidad:** Félix "Chispazo" Terrero · *Electricista comunitario* · Personalidad: Valiente hasta la imprudencia, generoso con talleres pequeños.
- **Condiciones de aparición:** Distrito: Complejo Industrial Sur (parque_ind_sur) · Horario: 8:00–20:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Eventos: {"anyOf":["apagon","blackout","tormenta"]} · Motivo de presencia: Revisa fusibles y cajas eléctricas en el sur cuando los apagones dejan talleres parados.
- **Motivación:** Evitar que los pequeños talleres del sur pierdan equipos por picos de voltaje. (Problema/deseo: Necesita cinta aislante (cinta_aislante) o alicate (alicate) para reparar una caja floja sin riesgo.)
- **Inicio:** Un electricista con botas de goma observa una caja de distribución chispeando suavemente. → «¡Coñaso, no toques eso mojado! Soy Félix, me dicen Chispazo. Esta caja está haciendo falso contacto y va a quemar dos talleres.» Detonante: Necesita cinta aislante o herramienta aislada real para fijar el empalme de forma segura.
- **Desarrollo (`item_delivery`):** Llevarle cinta aislante (cinta_aislante) o prestarle alicate/destornillador (alicate/destornillador) para asegurar la caja.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Aseguró la caja con herramienta real. Los talleres no perdieron equipo y Félix te da $12 de la colecta. | Parcial: Avisaste a los vecinos para bajar breakers; evitaste daños mayores. | Fallo: Un pico de voltaje afectó el bloque.
- **Recompensas:** Hasta $12 (desde presupuesto verificable de $15) · Reputación: {"g":4,"m":3}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te respeta como alguien que cuida la infraestructura del barrio.
- **Sistemas utilizados:** ITEMS, UBOX, INFRA, WORLD_NEXUS, NPC_MIND

### 40. El Mimo del Centro (`mimo_parque`) — *Humor*
- **Identidad:** Andrés "Silencio" Lora · *Artista callejero / mimo* · Personalidad: Observador, bromista mudo, muy expresivo.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 10:00–19:00 · Días: Todos los días · Clima: clear · Probabilidad contextual: 80% · Enfriamiento: 2d / 18h · Motivo de presencia: Actúa en el Parque Cívico cuando hace buen tiempo para pagar sus clases de teatro.
- **Motivación:** Hacer reír a oficinistas estresados y reunir para su matrícula teatral. (Problema/deseo: Te involucra en una escena cómica de mímica donde debes adivinar qué imita para divertir al público.)
- **Inicio:** Un mimo con camisa de rayas finge empujar un muro invisible frente a una banca del parque. → *(Te señala los zapatos fingiendo susto, luego imita a alguien esquivando un carro concho sin frenos y te invita a participar)* Detonante: El público alrededor sonríe esperando ver si le sigues la improvisación o te enfadas.
- **Desarrollo (`skill_challenge`):** Seguirle el juego en una escena de pantomima en el Parque Cívico y decidir si le dejas propina voluntaria ($5).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Improvisaste con él y la plaza rompió en risas (+ocio, +social, +reputación positiva). | Parcial: Le dejaste un gesto amable y seguiste más relajado. | Fallo: Te pusiste serio y el chiste se enfrió.
- **Recompensas:** Reputación: {"g":3}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te reconoce en el parque e inventa un saludo cómico exclusivo para ti.
- **Sistemas utilizados:** PLAYER_LIFE, NPC_MIND

### 41. Chispita de Isla Mágica (`payaso_parque`) — *Humor*
- **Identidad:** Damián "Chispita" Castro · *Animador de parque* · Personalidad: Alegre, empático, agotado por dentro pero siempre profesional.
- **Condiciones de aparición:** Distrito: Isla Mágica (parque_magico) · Horario: 10:00–19:00 · Días: 0, 5, 6 · Clima: no_storm · Probabilidad contextual: 85% · Enfriamiento: 2d / 18h · Motivo de presencia: Anima a familias y niños los fines de semana en la entrada de Isla Mágica.
- **Motivación:** Que los niños de barrios humildes también puedan reír en Isla Mágica. (Problema/deseo: Se le rompió el inflador y se quedó sin agua fría tras tres horas bajo el sol animando.)
- **Inicio:** Un animador con chaleco colorido reparte globos mientras se seca el sudor a escondidas. → «¡Hola campeón! Soy Chispita. Hoy el sol está fuerte, pero aquí nadie se va sin reír.» Detonante: Detrás de la sonrisa notas que tiene la garganta seca y no puede dejar la fila de niños para comprar agua.
- **Desarrollo (`item_delivery`):** Llevarle agua fría (agua o botella_agua) a Damián en Isla Mágica y participar en un chiste rápido para el público.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Le trajiste agua fría real; Damián recupera la voz, te regala un helado tropical y mejora tu reputación. | Parcial: Animaste un momento con él (+ocio y +social). | Fallo: Tuvo que cortar su función antes de tiempo por el calor.
- **Recompensas:** Objetos: helado_tropical · Reputación: {"g":4}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te recibe siempre con cariño en Isla Mágica.
- **Sistemas utilizados:** ITEMS, PLAYER_LIFE, NPC_MIND

### 42. MC A Capella (`dj_sin_bocina`) — *Humor*
- **Identidad:** Jordy "A Capella" Santana · *Rapero y beatboxer callejero* · Personalidad: Creativo, optimista, convierte cualquier problema en verso.
- **Condiciones de aparición:** Distrito: Ensanche Sur (ensanche_sur) · Horario: 16:00–23:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 80% · Enfriamiento: 2d / 18h · Motivo de presencia: Improvisa rimas y beatbox en la esquina de Ensanche Sur cuando se va la luz o se daña su planta.
- **Motivación:** Mantener el ánimo del barrio arriba aunque no haya electricidad. (Problema/deseo: Quiere armar una ronda de improvisación contigo (reto creativo) para grabar un clip corto.)
- **Inicio:** Un joven marca el ritmo con palmas y beatbox mientras dos vecinos se ríen en la acera. → «¡Klk! Soy Jordy, MC A Capella. Me quemaron la planta, pero el ritmo no depende del Consorcio.» Detonante: Te invita a tirar dos líneas reales en su ronda de improvisación para levantar el ambiente.
- **Desarrollo (`skill_challenge`):** Completar 2 versos de improvisación con Jordy en Ensanche Sur eligiendo rimas coherentes con Isla Cero.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: ¡Metiste dos versos redondos! El bloque aplaude, sube tu ocio, reputación de barrio y Jordy te conecta con El Vloguero. | Parcial: Acompañaste el ritmo con buen humor (+ocio). | Fallo: Te trabaste en la rima, pero todos se rieron sin maldad.
- **Recompensas:** Reputación: {"g":4}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te improvisa un saludo personalizado cuando pasas por Ensanche Sur.
- **Sistemas utilizados:** PLAYER_LIFE, NPC_MIND

### 43. El Parqueador Fantasma (`buscon_parqueo`) — *Humor*
- **Identidad:** Cholo "Dale-Dale" Ramírez · *Cuidador informal de parqueos* · Personalidad: Teatral, picaresco, inofensivo si le hablas claro.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 9:00–20:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Hace señas dramáticas a carros que ya están estacionados esperando propina.
- **Motivación:** Ganarse unos pesos cuidando espejos y avisando de grúas o multas AMET. (Problema/deseo: Te pide $5 por «cuidarte el parqueo» incluso si llegas a pie; si tienes humor o vehículo, realmente vigila tu nave.)
- **Inicio:** Un hombre con paño rojo agita las manos gritando «¡Dale, dale, suavito ahí!» hacia la acera. → «¡Ahí quedaste nítido! Soy El Parqueador. Te cuido el vehículo, la sombra y hasta el buen humor por $5.» Detonante: Te cobra $5 con cara seria aunque vengas a pie o en bici. Puedes seguirle la broma, negociar vigilancia real si tienes carro/moto o rechazar.
- **Desarrollo (`skill_challenge`):** Responder con ingenio a su «cuidado de parqueo» (negociar precio justo si tienes vehículo o reírte con él si vas a pie).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Armaste un trato sensato con humor; te avisa de zonas seguras de parqueo en el Centro. | Parcial: Buena risa en el Centro (+ocio) sin gastar dinero. | Fallo: Pagaste $5 de más sin tener vehículo cerca.
- **Recompensas:** Reputación: {"g":2} · Información: Dato vial: estacionar en las bahías marcadas evita multas de tránsito.
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te saluda haciendo señas de parqueo cada vez que cruzas el Centro.
- **Sistemas utilizados:** VH, PLAYER_LIFE, NPC_MIND

### 44. El Pelotero (`fanatico_beisbol`) — *Humor*
- **Identidad:** Sandy "Jonrón" Almonte · *Entrenador voluntario de béisbol* · Personalidad: Apasionado, chistoso, enciclopedia viviente de béisbol.
- **Condiciones de aparición:** Distrito: Ensanche Sur (ensanche_sur) · Horario: 15:00–22:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Escucha y narra partidos de pelota en voz alta con gorra y guante viejo en Ensanche Sur.
- **Motivación:** Mantener a los muchachos del Ensanche jugando pelota en vez de perder el tiempo. (Problema/deseo: Te reta a una trivia rápida de pelota/vida isleña o a compartir un rato hablando deportes.)
- **Inicio:** Un hombre con gorra roja y guante de cuero hace gestos de bateo frente a la esquina. → «¡Se fue por encima de la Torre Consorcio! ¡Klk, soy Sandy! ¿Tú sí sabes de pelota o solo ves el marcador?» Detonante: Te lanza una pregunta rápida de cultura deportiva e historia de Isla Cero antes de invitarte al coro deportivo.
- **Desarrollo (`skill_challenge`):** Responder correctamente el reto deportivo/cultural de Sandy en Ensanche Sur.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Acertaste su reto deportivo. Sandy celebra, te brinda agua fría y sube tu ocio y respeto en el Ensanche. | Parcial: Pasaron un rato divertido hablando de pelota (+ocio). | Fallo: Fallaste la pregunta y Sandy se ríe con cariño.
- **Recompensas:** Objetos: agua · Reputación: {"g":3}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te recibe siempre con una nueva anécdota deportiva.
- **Sistemas utilizados:** PLAYER_LIFE, NPC_MIND

### 45. Ernesto "Tío Grabul" (`borracho_poeta`) — *Problemas personales*
- **Identidad:** Ernesto "Tío Grabul" Paredes · *Ex profesor de literatura* · Personalidad: Sensible, culto, atrapado entre la nostalgia y el alcohol.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 17:00–2:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Ronda cerca del coro de Barrio Sur escribiendo versos en servilletas mientras lucha contra la bebida.
- **Motivación:** Recuperar la lucidez suficiente para volver a dar clases particulares. (Problema/deseo: Está a punto de abrir otra botella de Ron Grabul; si le traes café cargado o agua y lo escuchas, puede frenar hoy.)
- **Inicio:** Un hombre de camisa arrugada escribe versos en una servilleta con una botella a su lado. → «Buenas noches... soy Ernesto. Antes enseñaba poesía; ahora dicen que solo enseño a beber Grabul.» Detonante: Te ofrece un trago para no beber solo, pero en su mirada ves que en realidad quiere alguien que lo escuche sin juzgarlo.
- **Desarrollo (`item_delivery`):** Decidir cómo ayudar a Ernesto: llevarle café cargado (cafe_taza) o agua potable (botella_agua) para ayudarle a sobrellevar la noche sin beber.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Aceptó el café y cerró la botella por esta noche. Te regala un poema y promete hablar con Doña Aleluya. | Parcial: Lo escuchaste con respeto; al menos hoy no bebió solo. | Fallo: Si le seguiste la bebida, ambos terminaron mareados (+alcohol) y Ernesto amaneció peor.
- **Recompensas:** Reputación: {"g":5} · Información: Ernesto te comparte historia literaria de la isla y mejora tu relación con Doña Aleluya.
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si lo ayudaste con café/agua, en el reencuentro lo verás más sereno y limpio.
- **Sistemas utilizados:** ITEMS, S.vices, NPC_MIND, LIFE

### 46. Kelvin "El Amargue" (`cantante_bachata`) — *Problemas personales*
- **Identidad:** Kelvin "El Amargue" Batista · *Músico de bachata* · Personalidad: Romántico, dramático pero sincero, talentoso con la guitarra.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 18:00–2:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 76% · Enfriamiento: 2d / 18h · Motivo de presencia: Toca su guitarra acústica de noche en Barrio Sur intentando superar un desamor y pagar su cuarto.
- **Motivación:** Conseguir un toque real en Costa Dorada o el Club Neón en vez de quedarse lamentándose. (Problema/deseo: Necesita llevar su propuesta musical (o confirmar horario) frente al Hotel Sol Dorado o el Club Neón.)
- **Inicio:** Un guitarrista sentado en un escalón afina cuerdas viejas cantando bajito. → «Ella me dejó por uno con inversor y planta... Soy Kelvin. No es solo el desamor, es que no consigo un toque fijo.» Detonante: Le da vergüenza presentarse en el Club Neón sin saber si buscan músico en vivo; te pide verificar la cartelera por él.
- **Desarrollo (`investigation_clues`):** Preguntar/verificar disponibilidad de música en vivo en Club Nocturno Neón Cero (Distrito Central) o Hotel Sol Dorado y volver con Kelvin.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Confirmaste horario de audición en Club Neón. Kelvin deja el amargue, prepara su repertorio y te agradece de corazón. | Parcial: Le diste aliento sincero; decide buscar audición mañana. | Fallo: Se cerró la convocatoria de la semana.
- **Recompensas:** Hasta $10 (desde presupuesto verificable de $10) · Reputación: {"g":4}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si lo ayudaste, en el reencuentro te cuenta cómo le fue en su primer toque.
- **Sistemas utilizados:** B, PLAYER_LIFE, NPC_MIND, LIFE

### 47. DJ Bajo-Roto (`chipeador_clandestino`) — *Problemas personales*
- **Identidad:** Héctor "Bajo-Roto" Nova · *Técnico de sonido urbano* · Personalidad: Apasionado del sonido, terco, pero escucha si le hablan con respeto.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 17:00–1:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 75% · Enfriamiento: 2d / 18h · Motivo de presencia: Prueba un equipo de sonido modificado que tiene a los vecinos divididos por el volumen.
- **Motivación:** Sonar limpio sin que la policía le decomise los parlantes. (Problema/deseo: Necesita ayuda técnica (destornillador o cinta aislante) o mediación honesta para regular los bajos antes de que llamen a la patrulla.)
- **Inicio:** Un joven agachado junto a un cajón de parlantes golpea un cable que produce zumbido. → «¡Klk! Soy DJ Bajo-Roto. El filtro está metiendo ruido y los vecinos ya me tienen amenazado con la policía.» Detonante: Si no aísla el cable y regula la ganancia hoy, le van a multar y quitar la planta.
- **Desarrollo (`item_delivery`):** Llevarle cinta aislante o destornillador (cinta_aislante / destornillador) para ajustar el crossover y evitar que distorsione.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Ajustaste el filtro; el sonido quedó limpio, los vecinos agradecen la paz y Héctor te paga $10. | Parcial: Lograste que bajara el volumen esta noche (+reputación vecinal). | Fallo: La patrulla intervino y hubo tensión en la cuadra.
- **Recompensas:** Hasta $10 (desde presupuesto verificable de $12) · Reputación: {"g":4}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Recuerda tu consejo técnico y ya no molesta a los vecinos de madrugada.
- **Sistemas utilizados:** ITEMS, WORLD_NEXUS, NPC_MIND

### 48. Papá Candelo (`brujo_patio`) — *Problemas personales*
- **Identidad:** Cándido "Papá Candelo" Mejía · *Curandero y consejero tradicional* · Personalidad: Enigmático, buen psicólogo intuitivo, respetuoso de las tradiciones.
- **Condiciones de aparición:** Distrito: Valle Verde (valle_verde) · Horario: 14:00–22:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 72% · Enfriamiento: 3d / 18h · Motivo de presencia: Atiende consultas tradicionales en su patio de Valle Verde entre hierbas y velones.
- **Motivación:** Ayudar a quien carga estrés sin estafar a nadie. (Problema/deseo: Necesita conseguir agua fresca y velones/pilas porque el apagón dejó su patio a oscuras para una reunión vecinal.)
- **Inicio:** Un hombre mayor organiza hojas aromáticas y un farol apagado bajo un árbol de Valle Verde. → «Pasa sin miedo. Soy Cándido. La gente viene pidiendo despojos, pero la verdadera salación es andar sin cabeza fría.» Detonante: Su farol se quedó sin pilas y no tiene agua limpia para recibir a dos vecinos angustiados esta noche.
- **Desarrollo (`item_delivery`):** Llevarle agua potable (botella_agua) o pilas (pilas) a Cándido en Valle Verde para su reunión nocturna.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Le trajiste lo necesario; Cándido agradece con una pócima de energía/ánimo y consejos lúcidos. | Parcial: Tuvieron una charla honesta que despejó tu mente. | Fallo: Tuvo que suspender la visita vecinal a oscuras.
- **Recompensas:** Objetos: agua · Reputación: {"g":3}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Recuerda qué te preocupaba la primera vez y te pregunta cómo avanzaste.
- **Sistemas utilizados:** ITEMS, PLAYER_LIFE, NPC_MIND

### 49. Sandy el Bailador (`bailador_247`) — *Problemas personales*
- **Identidad:** Alexander "Sandy" Lora · *Ex animador turístico y bailarín* · Personalidad: Alegre por fuera, agotado por dentro, muy buen bailarín.
- **Condiciones de aparición:** Distrito: Costa Dorada (playa) · Horario: 16:00–2:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 76% · Enfriamiento: 2d / 18h · Motivo de presencia: Baila sin parar frente al malecón intentando olvidar que perdió su trabajo en el hotel.
- **Motivación:** Mantenerse en pie y volver a conseguir trabajo digno en la costa. (Problema/deseo: Lleva horas bailando sin hidratarse ni comer; necesita agua fría o comida ligera y alguien que le recuerde parar.)
- **Inicio:** Un joven suda a mares bailando junto a una bocina pequeña con paso cansado. → «¡Dime to! Soy Sandy. Si paro de bailar me pongo a pensar en el alquiler, así que mejor sigo el ritmo.» Detonante: Está visiblemente deshidratado tras horas en la costa; necesita agua fría y un respiro real.
- **Desarrollo (`item_delivery`):** Llevarle agua fría (agua o coco) a Sandy para que descanse un minuto y conversar sobre volver a postularse en la costa.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Se hidrató, descansó y decidió retomar su búsqueda laboral. Ganas su amistad sincera y +ocio. | Parcial: Compartieron un baile breve (+ocio y +social). | Fallo: Siguió hasta marearse del agotamiento.
- **Recompensas:** Reputación: {"g":4}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Si lo ayudaste, la próxima vez lo ves más descansado y enfocado.
- **Sistemas utilizados:** ITEMS, PLAYER_LIFE, NPC_MIND, LIFE

### 50. El Rey del Frío-Frío (`tigre_frio_frio`) — *Encuentros recurrentes*
- **Identidad:** Marcos "Frío-Frío" Tejeda · *Vendedor ambulante de frío-frío* · Personalidad: Alegre, trabajador, orgullo por sus jarabes naturales de chinola y tamarindo.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 10:00–18:00 · Días: Todos los días · Clima: clear · Probabilidad contextual: 88% · Enfriamiento: 1d / 18h · Motivo de presencia: Empuja su carrito de frío-frío por el Parque Cívico durante las horas de más sol.
- **Motivación:** Mantener la tradición y ahorrar para un congelador propio en casa. (Problema/deseo: Vende frío-frío refrescante ($4) de forma habitual; cuando lo visitas varias veces te cuenta que los apagones le derriten el hielo.)
- **Inicio:** Un vendedor raspa hielo con maestría detrás de un carrito azul brillante. → «¡Frío-frío de chinola, frambuesa y limón! Soy Marcos. Pasa por tu vaso bien frío.» Detonante: No necesita inventarte una misión: vende bebida fría real, y cuando ganan confianza te cuenta cómo lidia con los apagones.
- **Desarrollo (`recurring_merchant`):** Funciona como comerciante recurrente real (frío-frío/refresco $4) y desbloquea su historia personal al tratarlo en varios encuentros.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Transacción comercial real y vínculo vecinal creciente con Marcos. | Parcial: Buena conversación cotidiana. | Fallo: Sin efectivo suficiente.
- **Recompensas:** Reputación: {"g":2} · Descuento: Cliente frecuente de Marcos
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Recuerda que eres cliente frecuente y en días de apagón te cuenta sus apuros con la fábrica de hielo.
- **Sistemas utilizados:** ITEMS, S.m, NPC_MIND

### 51. El Aguacatero (`vendedor_aguacates`) — *Encuentros recurrentes*
- **Identidad:** Néstor "Aguacate" Frías · *Vendedor de víveres y aguacates* · Personalidad: Campechano, honesto con la madurez del producto, muy madrugador.
- **Condiciones de aparición:** Distrito: Lomas del Oeste (lomas_oeste) · Horario: 7:00–15:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 86% · Enfriamiento: 1d / 18h · Motivo de presencia: Baja desde Valle Verde con sacos de aguacates y víveres frescos para vender en Lomas del Oeste.
- **Motivación:** Vender su cosecha fresca el mismo día sin perder producto. (Problema/deseo: Vende víveres/mangú reales ($4-$5) habitualmente; en su segunda visita te cuenta los problemas de transporte desde Valle Verde.)
- **Inicio:** Un vendedor organiza pilas de aguacates verdes y plátanos sobre un cajón de madera. → «¡Aguacate mantequilla, maduro pa' hoy mismo! Soy Néstor, recién bajado de Valle Verde.» Detonante: Ofrece víveres reales más frescos y económicos que en el centro; si conversas, te cuenta cómo las lluvias afectan los caminos.
- **Desarrollo (`recurring_merchant`):** Comerciante recurrente de víveres criollos reales ($4-$5) cuya historia de agricultor se abre al conocerlo.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Compraste víveres reales directo al productor y fortaleciste tu red en el oeste. | Parcial: Buen intercambio cotidiano. | Fallo: Sin efectivo suficiente.
- **Recompensas:** Reputación: {"g":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te guarda mercancía fresca y te recomienda con otros vecinos de Valle Verde.
- **Sistemas utilizados:** ITEMS, S.m, NPC_MIND

### 52. El Machetero Feliz (`vendedor_agua_coco`) — *Encuentros recurrentes*
- **Identidad:** Braulio "Coco" Paredes · *Coquero ambulante* · Personalidad: Sonriente, hábil con el machete, gran conocedor de la costa.
- **Condiciones de aparición:** Distrito: Costa Dorada (playa) · Horario: 8:00–18:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 88% · Enfriamiento: 1d / 18h · Motivo de presencia: Corta cocos fríos en su carretilla junto a la playa de Costa Dorada.
- **Motivación:** Mantener su puesto limpio y ahorrar para mejorar su vivienda. (Problema/deseo: Comerciante recurrente de coco frío real ($4-$5); tras ganar confianza te cuenta sobre los precios abusivos de los permisos costeros.)
- **Inicio:** Un coquero pela un coco verde en tres cortes precisos sobre su carretilla. → «¡Agua de coco fría que revive al más cansado! Soy Braulio, a la orden en la costa.» Detonante: Vende agua de coco real que recupera hambre y energía; cuando vuelves varias veces te confía cómo se organizan los vendedores de playa.
- **Desarrollo (`recurring_merchant`):** Vendedor recurrente de agua de coco real ($4-$5) con historia progresiva sobre la vida costera.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Compraste coco real refrescante y ganaste un amigo en Costa Dorada. | Parcial: Charla cordial en la playa. | Fallo: Sin efectivo suficiente.
- **Recompensas:** Reputación: {"g":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te comparte rumores de Costa Dorada y te guarda cocos helados.
- **Sistemas utilizados:** ITEMS, S.m, NPC_MIND

### 53. Chef Caldo (`maestro_sancocho`) — *Encuentros recurrentes*
- **Identidad:** Modesto "Chef Caldo" Guzmán · *Cocinero de comida criolla* · Personalidad: Cálido, orgulloso de su sazón, estricto con la higiene de su caldero.
- **Condiciones de aparición:** Distrito: Ensanche Sur (ensanche_sur) · Horario: 11:00–16:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 85% · Enfriamiento: 1d / 18h · Motivo de presencia: Sirve sancocho y comida criolla caliente al mediodía para trabajadores del sur, incluso bajo lluvia.
- **Motivación:** Servir comida de verdad que rinda a los trabajadores por precio justo. (Problema/deseo: Vende plato criollo/obrero real ($6-$8); en días de lluvia o tras varias visitas te comparte recetas y datos del sur.)
- **Inicio:** Un cocinero remueve un caldero humeante bajo una carpa pequeña en Ensanche Sur. → «¡Un sancocho a 35 grados es lo que da fuerza de verdad! Soy Modesto, pasa por tu plato caliente.» Detonante: Funciona como cocinero real con platos nutritivos; si vuelves en lluvia te cuenta cómo empezó el fogón.
- **Desarrollo (`recurring_merchant`):** Comedor callejero recurrente de platos criollos reales ($6-$8) con historia que crece con las visitas.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Comida criolla real adquirida y relación establecida en Ensanche Sur. | Parcial: Buena charla culinaria. | Fallo: Sin efectivo suficiente.
- **Recompensas:** Reputación: {"g":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te guarda porción buena incluso cuando queda poco en el caldero.
- **Sistemas utilizados:** ITEMS, S.h, S.m, NPC_MIND

### 54. Maestro Harina (`vendedor_yaniqueque`) — *Encuentros recurrentes*
- **Identidad:** Julio "Harina" Rosario · *Vendedor de yaniqueques* · Personalidad: Tranquilo, bromista, manos rápidas con el rodillo.
- **Condiciones de aparición:** Distrito: Costa Dorada (playa) · Horario: 12:00–21:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 86% · Enfriamiento: 1d / 18h · Motivo de presencia: Estira masa y fríe yaniqueques crujientes junto a la playa de Costa Dorada.
- **Motivación:** Sostener a su familia con meriendas económicas en la playa. (Problema/deseo: Vende frituras/yaniqueques reales ($3-$4) de forma recurrente; tras conocerte te cuenta historias viejas de la costa.)
- **Inicio:** Un vendedor estira discos finos de masa sobre una mesa enharinada junto al paseo costero. → «¡Yaniqueque crujiente recién salido del aceite! Soy Julio, Maestro Harina.» Detonante: Vende merienda costera real; sin misiones artificiales, solo comercio vivo y conversación que evoluciona.
- **Desarrollo (`recurring_merchant`):** Vendedor playero recurrente de frituras/yaniqueques reales ($3-$4).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Merienda real adquirida y trato cercano con Julio. | Parcial: Buen saludo en la playa. | Fallo: Sin efectivo suficiente.
- **Recompensas:** Reputación: {"g":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te saluda como cliente de la casa.
- **Sistemas utilizados:** ITEMS, S.h, S.m, NPC_MIND

### 55. Chicharrón Caliente (`vendedor_chicharron`) — *Encuentros recurrentes*
- **Identidad:** Félix "Chicharrón" Morillo · *Vendedor de chicharrón y yuca* · Personalidad: Ruidoso de buena manera, generoso con la prueba, orgulloso de su sazón.
- **Condiciones de aparición:** Distrito: Lomas del Oeste (lomas_oeste) · Horario: 12:00–20:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 84% · Enfriamiento: 1d / 18h · Motivo de presencia: Monta su paila de chicharrón con yuca y limón en Lomas del Oeste desde el mediodía.
- **Motivación:** Hacer famoso su puesto sin perder la calidad. (Problema/deseo: Vende comida criolla/fritura real ($5-$7) de forma recurrente; con confianza te cuenta por qué dejó la fábrica.)
- **Inicio:** Un vendedor pica chicharrón crujiente sobre un tronco de madera con limones partidos. → «¡Chicharrón crujiente con yuca y limón! Soy Félix, ven que esto acaba de salir.» Detonante: Ofrece comida real contundente; si vuelves y conversas te comparte su historia dejando la zona industrial.
- **Desarrollo (`recurring_merchant`):** Vendedor recurrente de chicharrón y frituras reales ($5-$7) en Lomas del Oeste.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Compraste comida real y estableciste relación con Félix. | Parcial: Charla cordial en el oeste. | Fallo: Sin efectivo suficiente.
- **Recompensas:** Reputación: {"g":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te reconoce y te cuenta novedades del oeste.
- **Sistemas utilizados:** ITEMS, S.h, S.m, NPC_MIND

### 56. Don Ramón, el Filósofo (`filosofo_esquina`) — *Historias por capítulos*
- **Identidad:** Ramón "El Filósofo" Ventura · *Escritor de crónicas urbanas* · Personalidad: Lúcido, irónico, profundo sin ser pretencioso.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 14:00–22:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 82% · Enfriamiento: 2d / 18h · Motivo de presencia: Observa el paso del barrio sentado con su cuaderno de ensayos sobre la vida cotidiana.
- **Motivación:** Terminar un libro honesto sobre la gente común de Isla Cero. (Problema/deseo: Historia en 2 capítulos: Cap. 1 necesita recopilar una observación real de otro distrito; Cap. 2 busca entregar su manuscrito a Sofía.)
- **Inicio:** Un hombre con lentes finos escribe en un cuaderno gastado mirando pasar a los vecinos. → «¡Dime to! Soy Ramón. La vida en la isla es como una Gobernador: si la dejas calentarse en el olvido, pierde el sentido.» Detonante: Está cerrando el primer capítulo de sus crónicas y quiere un testimonio directo de cómo se vive hoy en el Distrito Central.
- **Desarrollo (`chapter_arc`):** Cap. 1: Observar la vida del Puerto o Distrito Central y traerle un testimonio real. Cap. 2: Llevarle un café y validar la publicación con Sofía.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Capítulo completado: tu observación enriqueció la crónica de Don Ramón y abre el siguiente capítulo en el reencuentro. | Parcial: Le diste una buena idea para sus notas. | Fallo: El capítulo quedó inconcluso.
- **Recompensas:** Reputación: {"g":5,"m":2} · Contacto: Sofía, periodista
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Al volver a verlo desbloquea el Capítulo 2: preparar la publicación con Sofía.
- **Sistemas utilizados:** ITEMS, S.news, NPC_MIND, LIFE

### 57. Lucía "Verso del Cruce" (`poeta_semaforo`) — *Historias por capítulos*
- **Identidad:** Lucía "Verso" Morales · *Poeta urbana y docente* · Personalidad: Sensible, valiente, decidida a abrir un espacio cultural.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 11:00–19:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Recita poesía urbana en las pausas del semáforo central y reparte fanzines hechos a mano.
- **Motivación:** Montar una lectura abierta en el Parque Cívico sin que la desalojen. (Problema/deseo: Cap. 1: Verificar el permiso o ambiente en la Plaza Cívica. Cap. 2: Reunir apoyo vecinal para su recital.)
- **Inicio:** Una joven con libreta roja recita con voz firme desde la acera junto al cruce. → «¡Él no es loco pa' cruzarse en rojo mientras digo mi verso! Soy Lucía. Estoy preparando una lectura abierta en el parque.» Detonante: Quiere saber si el Parque Cívico está tranquilo hoy para montar su primera lectura sin ser molestada.
- **Desarrollo (`chapter_arc`):** Cap. 1: Revisar el espacio del Parque Cívico para su lectura abierta. Cap. 2: Llevarle agua fría antes del recital.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Confirmaste el lugar para su recital; Lucía prepara el Capítulo 2 y sube tu prestigio cultural. | Parcial: Escuchaste su verso y le diste ánimo (+ocio). | Fallo: El horario pasó sin poder organizar la lectura.
- **Recompensas:** Reputación: {"g":4}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Al volver a verla ya está preparando el recital del Capítulo 2.
- **Sistemas utilizados:** ITEMS, PLAYER_LIFE, NPC_MIND

### 58. El Vloguero Cero (`influencer_barrio`) — *Historias por capítulos*
- **Identidad:** Dante "Vlog" Figueroa · *Creador de contenido urbano* · Personalidad: Carismático, curioso, al principio superficial pero capaz de crecer.
- **Condiciones de aparición:** Distrito: Distrito Central (ciudad) · Horario: 12:00–21:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 76% · Enfriamiento: 2d / 18h · Motivo de presencia: Graba entrevistas callejeras sobre la vida real en Isla Cero con su estabilizador de teléfono.
- **Motivación:** Hacer un mini documental honesto que le dé voz a la gente trabajadora. (Problema/deseo: Cap. 1: Entrevista y recorrido real por una zona viva. Cap. 2: Grabar un segundo segmento tras ver tu progreso en la isla.)
- **Inicio:** Un joven con micrófono de solapa y teléfono en trípode busca a quién entrevistar. → «¡Klk mi gente! Soy Dante, El Vloguero Cero. Estoy cansado de videos falsos: quiero grabar a alguien que de verdad se la busca aquí.» Detonante: Te pide ir hasta la Plaza Cívica para una toma documental real y responder con honestidad cómo se vive en la isla.
- **Desarrollo (`chapter_arc`):** Cap. 1: Acompañarlo a documentar la Plaza Cívica y dar una entrevista honesta. Cap. 2: Mostrarle un avance real (negocio, empleo o reputación).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: El clip se volvió popular en Cero-Net (+reputación real y noticia). Abre Capítulo 2 en el reencuentro. | Parcial: Saliste brevemente en su transmisión (+algo de visibilidad). | Fallo: La toma quedó vacía y sin impacto.
- **Recompensas:** Reputación: {"g":4,"m":3}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Vuelve a buscarte para grabar la segunda parte viendo cómo cambió tu vida.
- **Sistemas utilizados:** S.news, PLAYER_LIFE, NPC_MIND

### 59. Brocha Caribeña (`pintor_malecon`) — *Historias por capítulos*
- **Identidad:** Mateo "Brocha" Almonte · *Pintor callejero* · Personalidad: Apacible, observador, perfeccionista con los colores.
- **Condiciones de aparición:** Distrito: Bahía Esmeralda (bahia_norte) · Horario: 9:00–18:00 · Días: Todos los días · Clima: clear · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Pinta acuarelas del mar y retratos rápidos en Bahía Esmeralda aprovechando la luz limpia.
- **Motivación:** Completar su serie de paisajes y ganar reconocimiento sin venderse barato. (Problema/deseo: Cap. 1: Observar el encuadre del muelle norte para su lienzo. Cap. 2: Conseguir agua limpia para sus acuarelas.)
- **Inicio:** Un pintor con delantal manchado de azul turquesa trabaja frente a un caballete de madera. → «¡Buenos días! Soy Mateo, Brocha Caribeña. Estoy pintando la luz de Bahía Esmeralda antes de que cambie la temporada.» Detonante: Quiere comprobar cómo cae la luz junto al muelle de los pescadores antes de mover su caballete pesado.
- **Desarrollo (`chapter_arc`):** Cap. 1: Confirmar la vista del muelle de Bahía Norte para su serie. Cap. 2: Llevarle agua potable (botella_agua) para sus acuarelas.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Ayudaste a definir su serie en Bahía Esmeralda; Mateo te regala una artesanía real y prepara el Capítulo 2. | Parcial: Apoyaste su trabajo artístico (+ocio y confianza). | Fallo: Cambió la luz antes de poder pintar.
- **Recompensas:** Objetos: artesania · Reputación: {"g":3,"m":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** En el Capítulo 2 te muestra el cuadro avanzado y te pide agua limpia para terminar las acuarelas.
- **Sistemas utilizados:** ITEMS, PLAYER_LIFE, NPC_MIND

### 60. DJ Merengue (`coleccionista_vinilos`) — *Historias por capítulos*
- **Identidad:** Rafa "Vinilo" Cedeño · *Coleccionista y selector musical* · Personalidad: Melómano, caballeroso, defensor de la música clásica caribeña.
- **Condiciones de aparición:** Distrito: Costa Dorada (playa) · Horario: 16:00–23:00 · Días: Todos los días · Clima: no_storm · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Pone discos de merengue clásico en vinilo al atardecer frente al mar.
- **Motivación:** Que las nuevas generaciones no olviden el merengue clásico de orquesta. (Problema/deseo: Cap. 1: Buscar referencia de un viejo disco cerca del Hotel/Malecón. Cap. 2: Traer pilas para su preamplificador portátil.)
- **Inicio:** Un hombre limpia suavemente un disco de vinilo negro junto a un tocadiscos portátil. → «¡Qué clase de brisa! Soy Rafa, DJ Merengue. Nada como un merengue clásico bien sonado frente al Caribe.» Detonante: Quiere armar una sesión abierta en el Paseo Costero pero primero necesita saber si el paseo está despejado hoy.
- **Desarrollo (`chapter_arc`):** Cap. 1: Verificar el ambiente del Paseo Costero para una noche de vinilos. Cap. 2: Traer pilas AA (pilas) para su consola portátil.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: La sesión en Costa Dorada fue un éxito (+ocio, +social, +reputación). Abre Capítulo 2 en el reencuentro. | Parcial: Disfrutaste un tema clásico frente al mar (+ocio). | Fallo: La noche cayó sin armar la sesión.
- **Recompensas:** Reputación: {"g":4}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** En el Capítulo 2 te pide pilas para su preamplificador y armar la noche grande.
- **Sistemas utilizados:** ITEMS, PLAYER_LIFE, NPC_MIND

### 61. El Dulcero (`vendedor_habichuelas`) — *Acontecimientos ambientales*
- **Identidad:** Pedro "Dulce" Almonte · *Dulcero tradicional* · Personalidad: Amable, tradicional, conversador pausado.
- **Condiciones de aparición:** Distrito: Barrio Sur (barrio) · Horario: 14:00–20:00 · Días: 0, 3, 5, 6 · Clima: no_storm · Probabilidad contextual: 80% · Enfriamiento: 2d / 18h · Motivo de presencia: Sale ciertas tardes de la semana con su olla tradicional de habichuelas con dulce y galleticas.
- **Motivación:** Compartir tradición gastronómica accesible en Barrio Sur. (Problema/deseo: Acontecimiento estacional de barrio: vende vasitos de habichuelas con dulce ($5) y reparte una muestra si estás cansado.)
- **Inicio:** Un dulcero destapa una olla tibia con olor a canela y clavo dulce en la acera. → «¡Habichuelas con dulce con galleticas de leche! Soy Pedro, hoy salieron en su punto.» Detonante: Acontecimiento vivo del barrio: puedes comprar un vaso real ($5) para recuperar hambre y energía o charlar un rato.
- **Desarrollo (`recurring_merchant`):** Encuentro ambiental tradicional: comprar postre criollo real ($5) o compartir conversación vecinal.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Disfrutaste el dulce tradicional (+hambre, +energía, +ocio). | Parcial: Compartiste un buen momento ambiental en el barrio. | Fallo: Sin efectivo suficiente.
- **Recompensas:** Reputación: {"g":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te reconoce en futuras tardes dulces en Barrio Sur.
- **Sistemas utilizados:** ITEMS, S.h, S.e, NPC_MIND

### 62. El Rey del Mabí (`vendedor_mabi`) — *Acontecimientos ambientales*
- **Identidad:** Isidro "Mabí" Cuevas · *Elaborador artesanal de mabí* · Personalidad: Tranquilo, conocedor de hierbas y raíces, hospitalario.
- **Condiciones de aparición:** Distrito: Valle Verde (valle_verde) · Horario: 10:00–17:00 · Días: Todos los días · Clima: clear · Probabilidad contextual: 82% · Enfriamiento: 2d / 18h · Motivo de presencia: Fermenta mabí artesanal de bejuco indio y lo sirve helado en los días calurosos de Valle Verde.
- **Motivación:** Preservar una bebida criolla refrescante frente a los refrescos industriales. (Problema/deseo: Sirve mabí helado ($4) en días soleados y comparte conocimientos sobre plantas locales.)
- **Inicio:** Un hombre sirve espuma dorada desde un garrafón de vidrio frío bajo la sombra. → «¡Mabí de bejuco indio bien frío pa' quitar el calor! Soy Isidro.» Detonante: Acontecimiento ambiental refrescante en Valle Verde: bebida real ($4) y sabiduría botánica.
- **Desarrollo (`recurring_merchant`):** Encuentro ambiental en Valle Verde: comprar mabí artesanal ($4) o aprender sobre el bejuco indio.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Te refrescaste con mabí artesanal (+energía/hambre) y conociste a Isidro. | Parcial: Aprendiste de la tradición local. | Fallo: Sin efectivo suficiente.
- **Recompensas:** Reputación: {"g":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te guarda vaso bien frío cuando vuelves por Valle Verde.
- **Sistemas utilizados:** ITEMS, S.e, NPC_MIND

### 63. Gafas 3000 (`vendedor_lentes`) — *Acontecimientos ambientales*
- **Identidad:** Leo "Gafas" Méndez · *Vendedor de accesorios y gafas* · Personalidad: Estiloso, bromista, gran observador de tendencias.
- **Condiciones de aparición:** Distrito: Isla Mágica (parque_magico) · Horario: 10:00–18:00 · Días: Todos los días · Clima: clear · Probabilidad contextual: 78% · Enfriamiento: 2d / 18h · Motivo de presencia: Monta su exhibidor de gafas oscuras frente a Isla Mágica en días de sol intenso.
- **Motivación:** Darle estilo accesible a los visitantes del norte. (Problema/deseo: Encuentro ambiental en días soleados: vende accesorios/gafas ($8) o comenta sobre el ambiente de Isla Mágica.)
- **Inicio:** Un joven limpia lentes espejados sobre un exhibidor giratorio bajo el sol del norte. → «¡Lentes oscuros pa' que el sol no te ciegue! Soy Leo. Lo del Consorcio es relajo, pero el estilo es en serio.» Detonante: Acontecimiento ambiental soleado: puedes charlar, probar estilo (+social/reputación) o seguir explorando.
- **Desarrollo (`skill_challenge`):** Conversar con Leo sobre el ambiente del norte o adquirir un accesorio/refresco ($6) para subir tu presencia social.
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: Buen trato y presencia renovada en Isla Mágica (+social y reputación). | Parcial: Te llevaste información del ambiente del norte. | Fallo: Seguiste de largo.
- **Recompensas:** Reputación: {"g":2,"m":2}
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te reconoce al volver por Isla Mágica.
- **Sistemas utilizados:** PLAYER_LIFE, NPC_MIND

### 64. Don Termo 24h (`vendedor_cafe_termo`) — *Acontecimientos ambientales*
- **Identidad:** Serafín "Termo" Altagracia · *Vendedor nocturno de café* · Personalidad: Madrugador incansable, discreto, salvavidas de quienes trabajan de noche.
- **Condiciones de aparición:** Distrito: Parque Logístico Norte (centro_norte) · Horario: 21:00–6:00 · Días: Todos los días · Clima: any · Probabilidad contextual: 88% · Enfriamiento: 1d / 18h · Motivo de presencia: Recorre Parque Logístico Norte toda la madrugada sirviendo café negro caliente a guardias, choferes y trasnochados.
- **Motivación:** Mantener despiertos a quienes sostienen la ciudad mientras los demás duermen. (Problema/deseo: Encuentro ambiental nocturno: sirve café colado real ($3) que baja la borrachera y sube energía de verdad.)
- **Inicio:** Un hombre mayor con dos termos grandes sirve vapor de café en vasos pequeños bajo una farola nocturna. → «Buenas madrugadas, caminante. Soy Serafín, Don Termo. Café colado bien negro a $3 pa' aclarar la cabeza.» Detonante: Acontecimiento nocturno real: un café cargado aquí baja de verdad el alcohol en sangre y levanta la energía.
- **Desarrollo (`recurring_merchant`):** Encuentro ambiental nocturno: comprar café negro real ($3) que reduce borrachera (-40%) y recarga energía (+25).
- **Decisiones:** Ignorar, Conversar, Investigar, Negociar, Aceptar (objetivo real), Ayudar parcialmente, Aplazar, Rechazar, Abandonar.
- **Desenlaces:** Éxito: El café negro de Don Serafín te despejó por completo (-alcohol, +energía) y fortaleciste tu amistad nocturna. | Parcial: Buena compañía en la madrugada. | Fallo: Seguiste cansado por la calle.
- **Recompensas:** Reputación: {"g":2} · Servicio: cafe_sobriedad
- **Consecuencias:** Abandonar o rechazar reduce confianza (-4 a -12) y queda registrado en NPC_MIND y LIFE.
- **Posibilidad de reencuentro:** Te saluda como viejo conocido de los turnos nocturnos.
- **Sistemas utilizados:** ITEMS, S.vices, S.e, NPC_MIND

