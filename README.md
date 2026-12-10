# ISLA CERO

Juego de simulación y supervivencia urbana en navegador ambientado en **Barrio Sur (República de Cero, 2041)**. Su sátira caribeña toma referencias dominicanas sin copiar el mapa, partidos ni personas reales; el gentilicio ficticio es **ceroño/ceroña** y la moneda de la ficción es **PC$ (peso cero)**, distinta del RD$. Los precios y salarios se muestran en cientos y miles de PC$; los saldos guardados se conservan sin conversión cambiaria ni alteración. Son parámetros de diseño ficticios, no precios dominicanos vigentes. Construido en un único archivo HTML autocontenido con terreno experimental 3D por celdas o suelo estilo Mode 7, sprites de cartón animados, tráfico autónomo, vida propia para los NPCs y guardado local.

## Archivo principal

- `index.html`

## Sistemas incluidos

- **Supervivencia y tiempo**: ciclo día/noche de 24h, hambre, energía, higiene, salud, apagones y alzas de precios.
- **Economía del barrio**: trabajo por turnos en el Taller de Chino, colmados, ducha pública, alquiler semanal de cuarto, banca de lotería (quiniela), recados ilegales y deuda con intereses con Mikey.
- **Reputación**: honor general, policía y calle con impacto en precios y rumores.
- **Vehículos y conducción**: bicicleta, moto usada y sedán usado con encendido de motor, caja de marchas (`R`, `N`, `1`–`4`), frenos, gasolina y caídas.
- **Tránsito y seguridad vial**: límites de velocidad según la vía, 12 cruces con semáforos y pasos peatonales, prioridad a peatones y parques protegidos de autos; controles AMET en cruces principales y en la caseta norte.
- **Barrio vivo**: NPCs con perfiles persistentes, hambre, sed, sueño, higiene, salud, temperatura, entretenimiento y necesidades sociales; buscan comida, agua, baños, duchas, lavanderías y espacios de ocio reales. La ropa acumula suciedad y la necesidad de ir al baño se satisface por tres días.
- **Director de actividad del mundo**: NPCs cercanos o visibles mantienen navegación y colisiones completas; los más lejanos actualizan sus desplazamientos a menor frecuencia. Las rutas evitan recálculos redundantes y necesidades, horarios y sistemas globales continúan activos.
- **Aseo y cuidado personal**: baños con inodoros, lavanderías autoservicio en la Ducha pública, Clínica Consorcio Cero, Dispensario Obrero y Hotel Sol Dorado, más locales en Bahía Esmeralda y Parque Industrial Sur; cada lavado consume un jabón que también se vende en las lavadoras. Incluye barbería y salón de belleza con servicios de corte, peinado y cuidado facial.
- **Interacciones cotidianas de NPCs**: al comprar se acercan al mostrador, eligen un producto, pagan y descuentan una unidad del inventario del negocio; cuando tienen sueño vuelven a su vivienda y descansan en una cama asignada.
- **Puestos nocturnos**: puestos reales de empanadas, hot dogs y chimi en Barrio Sur abren de 18:00 a 02:00 con vendedores rotativos elegidos entre los NPCs existentes que buscan ingresos extra. Las ventas consumen inventario y se suman al pago del turno; sin personal presente, el puesto permanece cerrado.
- **Servicios públicos con personal existente**: cuadrillas rotativas de recolección de basura y reparación eléctrica, asignadas a conductores y trabajadores del mundo según sus habilidades, sin generar NPCs adicionales.
- **4 distritos principales + 6 zonas de expansión**: el núcleo conecta sin cortes **Barrio Sur** (suroeste), **Distrito Central** (norte), **Zona Industrial / El Puerto** (este) y **Costa Dorada / La Playa** (noreste), y se amplía con Lomas Oeste, Valle Verde, Centro Norte, Bahía Norte, Ensanche Sur y Parque Industrial Sur. El perímetro de ciudad no es transitable al Norte/Oeste/Sur y el Mar Caribe limita al Este.
- **Interiores transitables sin cortes (diorama de cartón)**: colmados, taller, viviendas, banca, ducha, servicios públicos, bancos, comercio, hotel, casino y locales industriales cuentan con pisos, fachada abatible, zoom suave y muebles 3D interactivos.
- **Teléfono (`📱`) con Minimapa**: pestañas Hoy, Mensajes, Mapa en vivo de la isla, Gente/Facciones y Radio.
- **Mi Camino en CERO-TEL**: objetivos opcionales basados en condiciones verificables, aspiraciones múltiples, sugerencias contextuales y biografía de hechos reales. Familia y participación comunitaria colectiva aparecen como pendientes cuando aún no hay sistemas que permitan verificarlas.
- **Director estratégico de NPCs**: los diez personajes recurrentes conservan sus perfiles y sistemas; el director planifica semanalmente con objetivos a corto, medio y largo plazo, observa información que ya conoce cada personaje y utiliza las cajas reales de negocios o cargos autorizados. Las ampliaciones elegibles del taller pasan por un proyecto de siete días que vuelve a validar las dependencias antes de gastar. Registra alternativas, recursos, sistema ejecutor y resultados con identificadores de causalidad solo en modo desarrollador (`?npc-debug=1`), deriva estados de condiciones observables, reutiliza instituciones y sucesión comercial existentes y publica hechos emergentes en LIFE/Mi Camino. No se crean personajes institucionales duplicados ni presupuestos, patrimonios o inventarios paralelos.
- **Recibo CERO en el teléfono**: detalle de servicios, consumo, recargos y multas del Consorcio, saldo pendiente, pagos recientes y abonos en efectivo o desde cuentas bancarias.
- **Transferencias NPC desde Banco Móvil**: enviar o recibir dinero con NPCs según sus fondos disponibles, pagar la deuda con Mikey desde una cuenta y elegir transferencia bancaria en comercios compatibles; los movimientos quedan en el historial.
- **Guardado automático**: persistencia local en `localStorage` bajo la clave `islacero2`.

## Controles

### Mando estándar (PC)
- Stick izquierdo: mover al personaje o girar el vehículo. Gatillo derecho: correr a pie o acelerar. Gatillo izquierdo: frenar o dar marcha atrás.
- `A`: interactuar o bajar del vehículo. `X`: mochila. `Y`: acciones del personaje. `Start`: teléfono. `LB` / `RB`: bajar / subir marcha. `Select`: encender o apagar el motor.
- En tiendas, inventario, teléfono y diálogos: cruceta o stick izquierdo para elegir, `A` para confirmar y `B` para volver. `LB` / `RB` cambia de sección en tiendas e inventario.

### Móvil / táctil
- **A pie**: joystick izquierdo para moverte, **Correr** para acelerar, botón amarillo (**Acción**) para interactuar o subir a vehículos, **☰** para abrir estado y noticias.
- **En vehículo**: **◀ / ▶** dirección, **Acelerar**, **Frenar**, **🔑** encender/apagar motor, **▲ / ▼** subir/bajar marcha, **Bajar** para desmontar.

### Teclado (escritorio)
- `W A S D` o flechas: moverte / conducir.
- `Shift`: correr.
- `E` o `Enter`: interactuar / subir / bajar.
- `K`: encender/apagar motor.
- `R` / `Q`: subir / bajar marcha.
- `F3`: mostrar u ocultar la cuadrícula espacial (cada celda contiene 16 subceldas 4×4).
- `F4`: alternar entre terreno Mode 7 y terreno 3D por celdas.

## Uso

Abrir `index.html` directamente en un navegador moderno o servir la carpeta `isla-cero/` con `node serve.mjs`.
La vista piloto Three.js es una herramienta de desarrollo: se carga solo en `sandbox.html` o al abrir `index.html?pilot3d=1` desde `node serve.mjs`. La partida normal mantiene Mode 7 y no carga el módulo 3D.

## Herramientas de pruebas

- `sandbox.html`: observador separado para probar terreno 3D/Mode 7, cuadrícula 4×4, teletransporte por distrito o coordenadas e interrupciones de servicios. El modo de selección inspecciona objetos, edificios, vehículos y NPCs; permite abrir sus interacciones reales, editar el modelo y aplicar pruebas temporales de dinero, necesidades, fiebre o fractura. En NPCs también muestra perfil, intereses, condición y decisión actual. El estado del Sandbox no se guarda en la partida principal.
- En el Sandbox, `F5` alterna la vista piloto Three.js de Barrio Sur y `F6` cambia su cámara superior. La vista vuelve a Mode 7 al entrar en un interior o salir del distrito.
- `ciudad-3d.html`: experimento isométrico 3D que genera desde cero un plano urbano nuevo por semilla —forma del terreno, costa, posición de barrios, trazado de calles, manzanas y edificios— dentro del universo de Isla Cero.
- `model-editor.html`: editor visual de vehículos, edificios, muebles, props del mapa e hitos. La vista «Original del juego» llama a los mismos renderizadores procedurales del juego; las vistas de órbita 3D y cámara del juego muestran la geometría personalizada editable. Cambia el frente de los vehículos, selecciona caras y muestra colisionadores. También guarda apariencia y proporciones visuales de NPCs con el sprite articulado original, y permite previsualizar poses sin cambiar colisiones ni IA. Usa `serve.mjs` para guardar geometría o apariencia en `js/36-model-editor-data.js`; recarga el juego para aplicarlos.
- `index.html`: juego normal, sin acceso al modo Sandbox.

## Documentación

- [LORE.md](./LORE.md) — Biblia oficial del universo, facciones, capítulos y dirección creativa.
- El apartado «Referente dominicano y límites de la sátira» en `LORE.md` documenta las referencias regionales, políticas, educativas, económicas y de seguridad, y distingue datos reales de ficción.
- [SEGUIMIENTO.md](./SEGUIMIENTO.md) — Resultados de verificación, bugs resueltos y hoja de ruta alineada al lore.
