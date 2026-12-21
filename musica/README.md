# Música de Isla Cero

Organización de las piezas de las emisoras del juego. Cada carpeta corresponde a una emisora; conserva los nombres de archivo de los audios.

| Carpeta | Emisora | Inventario inicial | Disponible |
| --- | --- | --- | --- |
| `radio-isla-985/` | Radio Isla 98.5 FM | 3 canciones + 2 identificadores | 3 canciones |
| `caribe-hits-1013/` | Caribe Hits 101.3 | 4 canciones + 2 identificadores | 4 canciones |
| `salsa-bachata-941/` | Salsa & Bachata Clásica 94.1 | 4 canciones + 2 identificadores | 2 canciones |
| `cero-informa/` | Cero Informa | 12 boletines + 8 reportes en vivo + 1 cortinilla | 21 pistas |

`Uniforme_afuera_pop_dorada.mp3` está en Caribe Hits como fusión pop caribeña. Al agregar pistas, registra también sus rutas en `RADIO_STATIONS` dentro de `js/23-audio-world.js`.

## Reproducción en el juego

- La radio personal del CERO-TEL reproduce la lista de la emisora sintonizada y tiene control de encendido y volumen propio.
- Colmado de Rosa y Taller de Chino suenan con Radio Isla; Colmado El Nuevo, Bar Playa Oasis y los locales nocturnos usan Caribe Hits. La Cantina del Muelle reproduce las dos pistas disponibles de Salsa & Bachata Clásica.
- Las bocinas de negocios se atenúan con la distancia, las paredes, el horario y los cortes de luz. Las emisoras de barrio siguen el distrito: Radio Isla en Barrio Sur y zonas residenciales; Caribe Hits en Distrito Central y Costa Dorada; Salsa & Bachata en El Puerto.
- El equipo de chipeo del jugador emite la emisora sintonizada; el coro nocturno usa Caribe Hits. Los niveles 1–4 cubren hasta 6, 12, 22 y 36 metros; el bus de Música controla el volumen ambiental y el de Radio el volumen personal.
- Cero Informa reproduce su cortinilla, 12 boletines narrados y 8 reportes en vivo con Sofía en la calle en rotación (Packs 01 y 02, 21 dic 2026), además del titular en vivo en pantalla.
