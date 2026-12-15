# Territorio experimental de Los Alcarrizos

El export OSM conserva metros UTM transformados a coordenadas de juego `(x, z)`. Cada archivo de `sectores/` cubre hasta 512 × 512 m. `js/alcarrizos-territory.js` consulta celdas lógicas de 2 × 2 m según las vías, huellas y parcelas del sector cargado; no guarda los aproximadamente siete millones de celdas posibles.

## Parcelas

- Una huella OSM se registra como parcela ocupada con ID estable `alc_osm_building_*`.
- Las parcelas ficticias se sitúan junto a vías residenciales, de servicio o terciarias. Sus límites se ajustan a múltiplos de 2 m, evitan calzadas y huellas existentes, y reciben un ID estable por sector y segmento vial.
- Algunas parcelas ficticias quedan disponibles; otras generan una vivienda dentro del lote. `canBuildOnParcel` comprueba ocupación, acceso vial, uso permitido, alineación y límites antes de aprobar una huella.
- El guardado admite `S.alcarrizos.zoningOverrides[parcelId] = zona` para corregir una clasificación sin cambiar los datos OSM.

## Zonas inferidas

La clasificación prioriza usos industriales explícitos y su entorno, hospitales y ayuntamiento, nombres de edificios y jerarquía vial. Las calles residenciales se clasifican principalmente como residenciales; las terciarias pueden ser mixtas y las principales favorecen comercio. Las zonas son una propuesta de juego, no un catastro oficial.

En `alcarrizos-experimental.html`, `P` muestra los límites de parcelas en el mundo 3D y el minimapa. El HUD indica celda, superficie, zona y parcela bajo el jugador.
