# ISLA CERO

Juego de simulación y supervivencia urbana en navegador ambientado en **Barrio Sur (República de Cero, 2041)**. Construido en un único archivo HTML autocontenido con suelo pseudo-3D estilo Mode 7, sprites de cartón animados, tráfico autónomo, vida propia para los NPCs y guardado local.

## Archivo principal

- `index.html`

## Sistemas incluidos

- **Supervivencia y tiempo**: ciclo día/noche de 24h, hambre, energía, higiene, salud, apagones y alzas de precios.
- **Economía del barrio**: trabajo por turnos en el Taller de Chino, colmados, ducha pública, alquiler semanal de cuarto, banca de lotería (quiniela), recados ilegales y deuda con intereses con Mikey.
- **Reputación**: honor general, policía y calle con impacto en precios y rumores.
- **Vehículos y conducción**: bicicleta, moto usada y sedán usado con encendido de motor, caja de marchas (`R`, `N`, `1`–`4`), frenos, gasolina y caídas.
- **Barrio vivo**: 5 NPCs principales, 12 personajes ambientales, 16 vehículos de tráfico, necesidades/deudas autónomas de vecinos y resolución de accidentes (acuerdo, pelea, fuga o agente de la AMET).
- **Los 4 distritos conectados sin cortes**: **Barrio Sur** (suroeste), **Distrito Central** (norte), **Zona Industrial / El Puerto** (este) y **Costa Dorada / La Playa** (noreste), con perímetro de ciudad no transitable al Norte/Oeste/Sur y costa del Mar Caribe al Este.
- **13 interiores sin cortes (diorama de cartón)**: colmados, taller, cuartos, banca, ducha, Torre Consorcio Cero, Banco de Cero, Café Cristal, Almacén del Puerto, Cantina del Muelle, Hotel Sol Dorado y Bar Playa Oasis con pisos en `TD`, fachada abatible, zoom suave y muebles 3D interactivos.
- **Teléfono (`📱`) con Minimapa**: pestañas Hoy, Mensajes, Mapa en vivo de la isla, Gente/Facciones y Radio.
- **Guardado automático**: persistencia local en `localStorage` bajo la clave `islacero2`.

## Controles

### Móvil / táctil
- **A pie**: joystick izquierdo para moverte, **Correr** para acelerar, botón amarillo (**Acción**) para interactuar o subir a vehículos, **☰** para abrir estado y noticias.
- **En vehículo**: **◀ / ▶** dirección, **Acelerar**, **Frenar**, **🔑** encender/apagar motor, **▲ / ▼** subir/bajar marcha, **Bajar** para desmontar.

### Teclado (escritorio)
- `W A S D` o flechas: moverte / conducir.
- `Shift`: correr.
- `E` o `Enter`: interactuar / subir / bajar.
- `K`: encender/apagar motor.
- `R` / `Q`: subir / bajar marcha.

## Uso

Abrir `index.html` directamente en un navegador moderno o servir la carpeta `isla-cero/` con cualquier servidor estático.

## Documentación

- [LORE.md](./LORE.md) — Biblia oficial del universo, facciones, capítulos y dirección creativa.
- [SEGUIMIENTO.md](./SEGUIMIENTO.md) — Resultados de verificación, bugs resueltos y hoja de ruta alineada al lore.
