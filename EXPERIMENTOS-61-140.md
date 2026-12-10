# Isla Cero: ciudadano impredecible, experimentos 61–140

Fecha: 9 de diciembre de 2026. Continuación de [los experimentos 16–60](./EXPERIMENTOS-16-60.md).

## Avance de implementación posterior a la primera bitácora

La tabla de abajo conserva el diagnóstico inicial. Después de ese diagnóstico se implementaron reglas compartidas y se verificaron con la suite automatizada:

- **101–102:** reportes por tipo, distrito y denunciante; un aviso repetido conserva la misma orden. La cuadrilla comprueba la infraestructura al día siguiente, cancela el aviso falso y escala una falla central sin simular una reparación local.
- **70 y 75:** un contacto con suficiente confianza pregunta por el jugador tras siete días de silencio; los vínculos se enfrían gradualmente si no hay respuesta.
- **81–83 y 138:** el jugador puede vender a PC$1 o a precio triple y pagar salario triple; un competidor NPC baja su precio al perder clientes frente a un rival más barato. Falta reacción de catálogo, plantilla y horario.
- **115:** una compra online llega dos días después a la vivienda elegida al hacer el pedido, aunque el jugador haya adquirido otra vivienda entretanto.
- **124:** cuando se agota la capacidad diaria, el comercio conserva una lista de clientes en espera; un cliente puede volver a comprar al día siguiente. Todavía no se ve una fila física en la calle.
- **107 y 130:** la clínica principal tiene seis cupos diarios y las demás tres. Una urgencia sin efectivo puede atenderse y dejar deuda médica, que se descuenta parcialmente de turnos posteriores; la cola prioriza gravedad y conserva la espera entre días. Falta representar pacientes y espera dentro del edificio.
- **127 y 137:** una parte del beneficio comercial pasa al saldo de la propietaria NPC y puede volver a circular. La economía doméstica ya no presume ingresos para un NPC sin salario o ingreso registrado. La compra de comida o bebida cambia hambre, sed y dinero de la misma persona; además, esa persona reserva efectivo para el alquiler antes de gastos no urgentes.
- **137 y 139, trayectorias largas:** en un barrio de una sola compradora, el empleo y la vivienda se pierden al agotarse la demanda. Con 45 compradores que empiezan con ahorros finitos y los propietarios de los locales como NPC activos, una trabajadora termina el día 30 empleada, alojada y con más efectivo que al inicio. Al prolongar ese mismo ensayo hasta el día 90, todos los comercios cierran antes del día 60 y la trabajadora vuelve a quedarse sin empleo, dinero y vivienda. Ningún ensayo añade dinero diariamente. La recuperación **es posible a corto plazo en el alcance de esos subsistemas**; la economía todavía no se sostiene a largo plazo.

La fila física en comercios y hospitales, la entrega por repartidor visible y un mundo económico autosuficiente durante 90 días siguen pendientes. No se añadieron eventos guionizados para 136–140.

## Método y límites

Ejecuté `node --test tests/*.test.mjs` y añadí ensayos directos en `tests/citizen-unpredictable.test.mjs`. Los ensayos cargan los módulos reales en contextos aislados, avanzan acciones o estados y observan resultados. Revisé además las rutas de interfaz y las pruebas existentes. **No jugué 90 días en un navegador ni observé una isla completa en tiempo real**. Las pruebas de módulos no demuestran por sí solas que una cadena social ocurra naturalmente en la partida.

Estados: **V** = resultado concreto ensayado; **P** = existe una parte comprobable, pero falta la cadena solicitada; **F** = el ensayo reveló una respuesta incoherente; **N** = no encontré un recorrido ejecutable o evidencia suficiente para afirmar el resultado. V puede cubrir solo el tramo indicado, nunca el experimento completo si lo digo expresamente.

## Bitácora 61–135

| ID | Estado | Lo que puede observar hoy un ciudadano; límite pendiente |
| --- | --- | --- |
| 61 | P | Puede regalar comida y el NPC registra el objeto; las peticiones espontáneas se basan en hambre. La transferencia de regalo no comprueba aceptación por necesidad o personalidad. |
| 62 | N | No hay evidencia de que seguir físicamente a alguien por días genere incomodidad o reconocimiento. |
| 63 | N | Comprar y conversar pueden dejar memoria; entrar al colmado sin comprar no tiene una reacción longitudinal comprobada de Rosa. |
| 64 | N | La ayuda económica entre NPC altera saldo y economía doméstica; no hay regalo arbitrario de PC$100,000 del jugador con seguimiento de vivienda, consumo y trabajo. |
| 65 | N | La bicicleta es un vehículo persistente, pero no se probó abandonarla siete días ni apropiación por NPC. |
| 66 | N | Hay sueño y espacios públicos, pero no reacción vecinal o institucional al dormir allí varios días. |
| 67 | P | El mostrador puede quedar sin vendedor o fuera de horario; no se probó la entrada segundos antes del cierre y su atención final. |
| 68 | N | No se comprobó una visita domiciliaria nocturna con memoria de la interrupción. |
| 69 | P | La vivienda y su mantenimiento persisten; no se comprobó deterioro por desocupación ni ocupación ajena. |
| 70 | N | La memoria de conversación guarda el último día; no se observó que un conocido busque al jugador tras una semana de silencio. |
| 71 | N | Hay vínculos y enemistades, pero no conflicto de lealtad entre dos amistades del jugador. |
| 72 | P | Ayudar modifica relación y memoria; falta demostrar reciprocidad autónoma posterior. |
| 73 | P | Un enemigo rechaza intercambios; falta seguir el insulto específico, el paso del tiempo y la siguiente compra. |
| 74 | N | No encontré un préstamo personal jugador→NPC con vencimiento y devolución al cobrar. |
| 75 | N | Hay último día de conversación, pero no se probó deterioro por treinta días de ausencia. |
| 76 | N | Pareja y trabajo existen; no se comprobó que perder el empleo altere la conducta de la pareja. |
| 77 | P | Defensa, relaciones y rumores tienen piezas separadas; falta una cadena pelea→recuerdo→relato a terceros. |
| 78 | P | La memoria social registra ayuda; falta una petición posterior cuya decisión use ese historial. |
| 79 | P | Existe propagación parcial de rumores; falta observar reconocimiento de desconocidos por referencias concretas. |
| 80 | N | Hay facciones y relaciones; no se probó una consecuencia social por amistades simultáneas con policía y delincuencia. |
| 81 | P | Un colmado barato atrae clientes y puede perder rentabilidad. El control de precios del jugador cambia por escalones, sin venta de todo a PC$1. |
| 82 | P | Los NPC comparan precio, presupuesto y alternativas; falta un extremo de precio configurable y seguimiento de la clientela. |
| 83 | N | Los salarios de roles son fijos al contratar; no se probó pagar el triple ni aspirantes atraídos por ello. |
| 84 | P | Contratar personas reales suma salarios y capacidad; no se probó exceso de plantilla con efecto distrital en desempleo. |
| 85 | N | No hay ensayo de cierre voluntario durante pico de demanda y cambio persistente de clientes. |
| 86 | P | Hay abanicos y confort térmico; falta una demanda NPC de abanicos ligada a una ola de calor y reventa de diez unidades. |
| 87 | P | Hay compra y renta de propiedades; falta demanda y ocupación legal de NPC según precio. |
| 88 | P | Los comercios consumen demanda de NPC y pagan gastos; no se ejecutó la supervivencia de uno en un distrito casi vacío. |
| 89 | P | Despedir libera un puesto y la quiebra deja desempleados que buscan otra plaza; falta seguir a todos los empleados despedidos y sus hogares. |
| 90 | N | No se probó una decisión de empleo que pondere mala relación frente a necesidad económica. |
| 91 | V | Una nevera comprada se coloca, no enciende sin luz, consume 280 W cuando vuelve la electricidad. |
| 92 | P | Hay inventario refrigerado y deterioro; no se comprobó la misma comida tras catorce días de ausencia. |
| 93 | P | Cada televisor encendido suma 110 W; se ensayó uno adicional, no cinco simultáneos ni su factura final. |
| 94 | P | Agua comprada y servicios públicos existen; falta supervivencia prolongada sin contrato domiciliario. |
| 95 | V | Un abanico instalado y encendido aumenta el índice de confort térmico de la vivienda. Falta medir el descanso durante una ola de calor. |
| 96 | N | No se comprobó comida abandonada como objeto de suelo con deterioro y recogida. |
| 97 | P | La colocación usa dimensiones y espacio libre; falta ensayar un aparato concreto demasiado grande para una vivienda concreta. |
| 98 | P | Los muebles tienen propiedad y colocación persistente por casa; falta una mudanza completa con inventario que permanece atrás. |
| 99 | P | Existen baños y agua de vivienda; falta una secuencia viviendo sin agua que use repetidamente un baño público. |
| 100 | P | Se listan varias propiedades y muebles por inmueble; falta un ciclo de gastos y suministros independientes entre distritos. |
| 101 | F | `reportPublicFault` crea una orden sin consultar el estado de la red. Se pudo reportar electricidad sin avería comprobada. |
| 102 | F | Repetir el mismo aviso creó dos reportes y dos órdenes pendientes. No hay consolidación al recibirlos. |
| 103 | P | Los antecedentes bloquean empleos sensibles; falta contrastar solicitudes sin cédula en empleadores formales e informales. |
| 104 | P | Conducir sin licencia puede generar multa; falta la observación de varios días y controles con frecuencia coherente. |
| 105 | N | Hay préstamos, pero no se ensayaron varias solicitudes sin ingreso y evaluación conjunta de capacidad. |
| 106 | N | Falta una prueba de prepago total y evolución verificable de puntuación crediticia. |
| 107 | P | Hay clínica, seguro y factura médica; falta seguir atención, deuda y opciones cuando el jugador tiene cero dinero. |
| 108 | N | No se probó una apertura sin permiso con inspección o consecuencia administrativa. |
| 109 | P | Un delito NPC→NPC puede crear caso e investigación; falta un reporte del jugador que exija evidencia independiente. |
| 110 | P | Muchos mostradores dependen de horario y personal; falta visitar una oficina gubernamental concreta fuera de servicio. |
| 111 | P | Se puede caminar e interactuar con el teléfono agotado; falta progresar treinta días por alternativas presenciales. |
| 112 | N | No hay cadena de reparto a jugador en curso con batería que se agota y entrega física. |
| 113 | N | No se comprobó espera, contacto o cancelación si el jugador se aleja de una entrega. |
| 114 | N | Los pedidos a proveedor tienen fecha; no se comprobó pedido de comida al comercio cerca del cierre. |
| 115 | N | Los pedidos domésticos existen; falta probar cambio de domicilio antes de entrega y destino fijo del paquete. |
| 116 | N | Cero-Chat tiene mensajes y grupos; no se comprobó una oferta laboral publicada y respuesta NPC. |
| 117 | P | Sin datos se bloquea el aviso digital y quedan interacciones presenciales; falta emergencia concreta y comunicación alternativa efectiva. |
| 118 | P | Algunos titulares se generan desde eventos reales de infraestructura o ciudad; falta comparar una noticia específica con su escena física. |
| 119 | N | No se probó capacidad de repartidores ante pedidos simultáneos de varios comercios. |
| 120 | P | Hay comercio físico y catálogo online; falta una elección de canal por NPC y efecto económico entre ambos. |
| 121 | P | El stock y la capacidad de atención se descuentan por compra NPC; no se observó negociación por la última unidad entre dos NPC. |
| 122 | P | Vehículos tienen combustible y reposición; falta asistencia autónoma al conductor varado y recuperación del tráfico. |
| 123 | P | El empleado enfermo puede faltar y reducir atención; no se observó que se quede dormido y el dueño reaccione. |
| 124 | P | La capacidad de personal limita compras y contabiliza clientes perdidos; no se visualizó una fila ni espera física. |
| 125 | N | No se comprobó pérdida autónoma del teléfono por un NPC. |
| 126 | P | Hay ofertas mejores y movilidad laboral parcial; falta renuncia espontánea, vacante y reemplazo en una sola trayectoria. |
| 127 | P | Un NPC con capital puede abrir un negocio; falta observar inversiones o estilo de vida tras acumular riqueza. |
| 128 | N | No se comprobó pedido equivocado del comerciante con pérdidas, oferta o devolución. |
| 129 | P | Una familia puede perder vivienda por mora y recuperarla al pagar; faltan búsqueda de alojamiento y ayuda social sostenida. |
| 130 | N | No se comprobó saturación hospitalaria, cola y traslado de pacientes. |
| 131 | P | Un accidente puede retrasar trabajador y afectar paga; falta accidente entre dos vehículos con autoridades y reparación completa. |
| 132 | P | Una muerte puede dejar vacante y traspasar un comercio; faltan duelo y gestión general de bienes. |
| 133 | P | Rosa puede dejar el colmado a una heredera; faltan decisiones posteriores de precio, personal y servicios. |
| 134 | P | Lluvia y movilidad existen; falta observar refugio, paraguas y cambio de ventas causado por lluvia intensa. |
| 135 | P | Hay transporte público NPC; falta pérdida espontánea de vehículo y adaptación de ruta, gasto y horario. |

## Cinco pruebas de trayectoria 136–140

| ID | Estado | Resultado y ruptura de la cadena |
| --- | --- | --- |
| 136, benefactor | N | Regalos, empleo, negocio y ayuda económica existen por separado. Falta una partida en la que el jugador intervenga, se retire 30 días y el distrito sostenga mejoras sin ingresos inyectados desde fuera. El ensayo 58 anterior mostró una intervención comercial débil. |
| 137, crisis laboral | P | Quiebra→desempleo→búsqueda de vacante y mora→pérdida/recuperación de hogar funcionan por separado. No se observó a una misma persona atravesar todos los eslabones ni recuperarse de forma autónoma. En el ensayo 57 anterior, el NPC acumuló dinero pero terminó con comida 97/100 y agua 100/100 de necesidad. |
| 138, guerra comercial | P | Un colmado barato desvía clientes y existe ajuste parcial de precios NPC por costos. No se observó al rival cambiar catálogo, horario, plantilla o ubicación en respuesta a ese competidor concreto durante semanas. |
| 139, desaparición | N | Estados de vivienda, vínculos, empleo, negocio y deudas persisten por separado. No se construyó una vida completa ni se dejó correr una partida integrada durante 90 días para medir memoria, sustituciones y pérdidas. |
| 140, mal día | N | Infraestructura, clima, tráfico, tiendas, noticias y quejas ofrecen piezas de la secuencia. No se observó su coincidencia espontánea ni propagación completa sin guion o intervención. |

## Diagnóstico sistémico

La isla ya tiene **propiedad física local** de muebles, **necesidades individuales**, **competencia comercial por precio**, **memoria parcial**, **servicios con fallos** y **NPC que pueden buscar empleo o reabrir negocios**. Esos sistemas producen variación local. Todavía hay decisiones sin validación del mundo (reportes), vínculos que no usan el historial de forma suficiente (ausencia, reciprocidad, lealtad) y procesos abstractos que no se manifiestan como objetos o trayectorias observables (repartos, filas, compras digitales).

Las siguientes reglas generales tendrían mayor alcance que programar 80 respuestas especiales:

1. **Percepción con evidencia y memoria temporal.** Toda denuncia, visita, seguimiento o noticia debe registrar quién percibió qué, dónde, cuándo y con qué confianza. La institución verifica antes de reparar o sancionar; relaciones y comercios usan el mismo historial para reconocer hábitos y ausencias.
2. **Objetos y compromisos persistentes.** Comida, vehículo, pedido, deuda, préstamo y vivienda necesitan propietario, ubicación, condición y plazos. El mismo ciclo diario aplica deterioro, vencimientos, pagos y pérdida de utilidad.
3. **Decisión NPC con recursos limitados.** Cada persona elige entre satisfacer necesidades, trabajar, ahorrar, ayudar, comprar, mudarse o descansar según dinero real, tiempo, vínculos, alternativas conocidas y disponibilidad física. Un fallo debe conducir a otra opción, no solo aumentar una necesidad.
4. **Capacidad y competencia con retroalimentación.** Locales, hospitales, servicios y reparto necesitan colas, cupos y costos. Las decisiones de precio, salario, horario y plantilla deben afectar resultados y permitir respuesta del rival.
5. **Auditoría de mundo cerrado.** Correr días con varias semillas sin ingreso externo artificial y registrar balances de dinero, alimentos, empleo, vivienda, servicios y mortalidad. Comparar los eventos con lo que los ciudadanos realmente pueden ver y hacer.

La prioridad inmediata es corregir **101–102** porque hoy una afirmación del jugador puede crear trabajo ficticio y duplicado. Después conviene unir **137** en una trayectoria individual y **138** en una respuesta competitiva; ambos exponen si la simulación aprende de consecuencias o solo actualiza contadores.
