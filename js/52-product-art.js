// Ilustraciones compactas compartidas por tienda, venta y mochila.
const PRODUCT_ART_TYPES = {
  bidon:'fuel', aceite:'bottle', parche:'kit', botiquin:'kit', suero_oral:'bottle',
  antipiretico:'medicine', jarabe_tos:'bottle', vendaje:'medicine', antibioticos:'medicine',
  posima_energia:'bottle', posima_inmunidad:'bottle', posima_nutricion:'bottle',
  agua:'bottle', funda_agua:'pouch', botella_agua:'bottle', cubeta_agua:'bucket',
  galon_agua:'jug', botellon_agua:'jug', tanque_gas:'fuel',
  empanada:'pastry', hotdog:'sandwich', fritura:'plate', chimi:'sandwich',
  mangu:'plate', plato_criollo:'plate', pescado:'plate', coco:'fruit', coco_fresco:'fruit',
  refresco:'can', cafe_taza:'cup', cafe_especialidad:'cup', cafe_valle:'cup',
  cafe_carretera:'cup', cafe_camionero:'cup', cafe_espeso:'cup', cafe_expresso:'cup',
  empanada_casera:'pastry', empanada_horneada:'pastry', almuerzo_ejecutivo:'plate',
  almuerzo_dia:'plate', plato_obrero:'plate', plato_obrero_sur:'plate', plato_dia:'plate',
  comida_carretera:'plate', helado_tropical:'dessert', coctel_tropical:'glass',
  coctel_neon:'glass', cerveza_bar:'glass', ron_bar:'glass',
  destornillador:'tool', alicate:'tool', llave_inglesa:'tool', linterna:'flashlight',
  paraguas:'umbrella', cinta_aislante:'roll', powerbank:'battery', laptop:'laptop',
  papeles:'paper', pasamontanas:'cloth', ganzua:'tool', usb:'usb',
  cafe_grano:'bag', artesania:'craft', cartera:'wallet', licor:'bottle',
  perfume:'bottle', celular:'phone', reloj:'watch', cadena:'jewel', tablet:'tablet', joya:'jewel',
  taladro:'tool', sierra:'tool', multimetro:'meter', soldador:'tool', cinta_metrica:'roll',
  candado:'lock', detergente:'bottle', jabon:'bar', pilas:'battery', termo_cafe:'bottle',
  comida_mascota:'bag', golosina_mascota:'bag', juguete_mascota:'toy',
  champu_mascota:'bottle', botiquin_vet:'kit', collar_mascota:'collar'
};
const PRODUCT_ART_PALETTE = {
  bottle:['#38bdf8','#0e7490'], pouch:['#67e8f9','#0891b2'], bucket:['#67e8f9','#0e7490'],
  jug:['#7dd3fc','#0284c7'], fuel:['#fb923c','#9a3412'], kit:['#f87171','#991b1b'],
  medicine:['#fda4af','#be123c'], pastry:['#fbbf24','#b45309'], sandwich:['#fb923c','#c2410c'],
  plate:['#fbbf24','#b45309'], fruit:['#86efac','#15803d'], can:['#f87171','#b91c1c'],
  cup:['#d6a572','#78350f'], dessert:['#f9a8d4','#be185d'], glass:['#c084fc','#7e22ce'],
  tool:['#94a3b8','#334155'], flashlight:['#facc15','#475569'], umbrella:['#38bdf8','#0369a1'],
  roll:['#fbbf24','#92400e'], battery:['#4ade80','#166534'], laptop:['#93c5fd','#1e3a8a'],
  paper:['#f8fafc','#64748b'], cloth:['#a78bfa','#5b21b6'], usb:['#a78bfa','#4c1d95'],
  bag:['#d6a572','#92400e'], craft:['#fbbf24','#92400e'], wallet:['#a78bfa','#581c87'],
  phone:['#93c5fd','#1e3a8a'], watch:['#fcd34d','#92400e'], jewel:['#fcd34d','#a16207'],
  tablet:['#93c5fd','#1e3a8a'], meter:['#facc15','#475569'], lock:['#fcd34d','#92400e'],
  bar:['#f8fafc','#94a3b8'], toy:['#f472b6','#9d174d'], collar:['#f472b6','#9d174d']
};
const PRODUCT_ART_SHAPES = {
  bottle:'<path d="M22 9h20v7l-4 5v5c5 3 8 7 8 13v13H18V39c0-6 3-10 8-13v-5l-4-5z"/><path d="M21 38h22v9H21z" class="art-light"/>',
  pouch:'<path d="M18 12h28l-4 9 3 26-8 6H27l-8-6 3-26z"/><path d="M23 29h18v14H23z" class="art-light"/>',
  bucket:'<path d="M16 22h32l-4 30H20z"/><path d="M20 22c0-18 24-18 24 0" class="art-stroke"/><path d="M22 31h20" class="art-stroke"/>',
  jug:'<path d="M24 11h16v8l6 6v26H18V25l6-6z"/><path d="M23 31h18v14H23z" class="art-light"/>',
  fuel:'<path d="M19 15h25v38H19z"/><path d="M24 10h16v5H24zM44 22l5 5v9h-5" class="art-stroke"/><path d="M31 29l-5 10h7l-3 8 11-14h-8l4-8z" class="art-light"/>',
  kit:'<rect x="11" y="22" width="42" height="30" rx="5"/><path d="M24 22v-8h16v8M29 30h6v6h6v6h-6v6h-6v-6h-6v-6h6z" class="art-light"/>',
  medicine:'<rect x="13" y="25" width="38" height="19" rx="9" transform="rotate(-25 32 34)"/><path d="M32 17l12 30" class="art-stroke"/>',
  pastry:'<path d="M11 44c5-27 33-34 43 0-10 10-32 12-43 0z"/><path d="M18 38c9 5 20 5 29 0" class="art-stroke"/>',
  sandwich:'<path d="M10 37c0-19 44-19 44 0zM11 39h42v8H11zM14 49h36"/><path d="M13 40h38" class="art-stroke"/>',
  plate:'<ellipse cx="32" cy="43" rx="25" ry="12"/><ellipse cx="32" cy="40" rx="17" ry="8" class="art-light"/><path d="M22 32c5-8 12-8 17 0M29 28c4-5 10-4 13 2" class="art-stroke"/>',
  fruit:'<circle cx="32" cy="35" r="19"/><path d="M30 17c3-6 8-8 15-6-2 6-7 9-15 9" class="art-light"/>',
  can:'<rect x="20" y="14" width="24" height="38" rx="4"/><path d="M23 17h18M23 49h18" class="art-stroke"/><path d="M22 28h20v13H22z" class="art-light"/>',
  cup:'<path d="M15 25h32l-4 22H19zM47 29h5c6 0 6 10-1 10h-6"/><path d="M15 50h35" class="art-stroke"/>',
  dessert:'<path d="M21 29c-2-8 5-11 11-10 7-7 17 1 12 10zM19 31h26l-4 23H23z"/><path d="M24 37h16" class="art-stroke"/>',
  glass:'<path d="M16 17h32l-6 23H22zM32 40v11M22 52h20"/><path d="M21 28h22" class="art-stroke"/>',
  tool:'<path d="M39 9a12 12 0 0 0-11 17L12 43a7 7 0 0 0 10 10l17-17A12 12 0 0 0 54 22l-8 8-8-4-4-8z"/>',
  flashlight:'<path d="M17 28h25v15H17zM42 24h8v23h-8zM17 31H9v9h8z"/>',
  umbrella:'<path d="M8 31c4-25 44-25 48 0zM32 30v19c0 8 11 8 11 0" class="art-stroke"/>',
  roll:'<circle cx="32" cy="33" r="21"/><circle cx="32" cy="33" r="9" class="art-light"/>',
  battery:'<rect x="13" y="22" width="38" height="28" rx="4"/><path d="M25 17h14v5" class="art-stroke"/><path d="M33 27l-8 12h7l-2 8 10-13h-7l3-7z" class="art-light"/>',
  laptop:'<path d="M17 13h30v29H17zM11 47h42l-4 6H15z"/><path d="M21 18h22v19H21z" class="art-light"/>',
  paper:'<path d="M18 10h23l7 8v36H18z"/><path d="M24 27h18M24 34h18M24 41h13" class="art-stroke"/>',
  cloth:'<path d="M20 12l12 6 12-6 9 9-7 9-5-4v28H23V26l-5 4-7-9z"/>',
  usb:'<path d="M18 26h29v23H18zM24 18h17v8H24z"/><path d="M28 20v4m8-4v4" class="art-stroke"/>',
  bag:'<path d="M15 20h34l4 34H11zM23 20c0-15 18-15 18 0"/><path d="M17 29h30" class="art-stroke"/>',
  craft:'<path d="M16 51l6-27 10-11 10 11 6 27z"/><path d="M23 39h18M28 31h8" class="art-stroke"/>',
  wallet:'<rect x="10" y="21" width="44" height="31" rx="5"/><path d="M34 31h20v12H34z" class="art-light"/>',
  phone:'<rect x="20" y="8" width="24" height="48" rx="5"/><path d="M24 15h16v31H24z" class="art-light"/><circle cx="32" cy="51" r="2"/>',
  watch:'<path d="M25 7h14l3 15-3 20-3 15H28l-3-15-3-20z"/><circle cx="32" cy="32" r="15" class="art-light"/><path d="M32 23v10l7 4" class="art-stroke"/>',
  jewel:'<path d="M20 18h24l10 12-22 25L10 30z"/><path d="M10 30h44M20 18l12 12 12-12M32 30v25" class="art-stroke"/>',
  tablet:'<rect x="11" y="13" width="42" height="38" rx="4"/><path d="M16 18h32v28H16z" class="art-light"/>',
  meter:'<rect x="18" y="10" width="28" height="45" rx="4"/><path d="M23 16h18v16H23z" class="art-light"/><circle cx="32" cy="43" r="5"/>',
  lock:'<rect x="16" y="27" width="32" height="27" rx="4"/><path d="M22 27V18a10 10 0 0 1 20 0v9" class="art-stroke"/>',
  bar:'<rect x="11" y="24" width="42" height="23" rx="5"/><path d="M20 29h24" class="art-stroke"/>',
  toy:'<circle cx="32" cy="33" r="20"/><path d="M17 19l30 28M16 44l30-27" class="art-stroke"/>',
  collar:'<circle cx="32" cy="31" r="20" class="art-stroke"/><path d="M26 47h12v11H26z"/>'
};
// 8 columnas de 96 px. La primera hoja tiene 8 filas y las siguientes tienen 6.
const GAME_ICON_CELLS = new Map(`
casa colmado taller clinica empanada hotdog chimi fritura
salud energia hambre sed mangu plato_criollo pescado coco_fresco
agua jabon botiquin efectivo refresco cafe_taza helado_tropical coctel_tropical
telefono mochila mapa ajustes cafe_grano termo_cafe cerveza_bar ron_bar
destornillador alicate llave_inglesa linterna banco comisaria hotel gasolinera
taladro sierra multimetro cinta_metrica barberia lavanderia cafeteria heladeria
bidon aceite cinta_aislante candado trabajo misiones contactos mensajes
pilas powerbank usb laptop cartera reloj vehiculos vivienda
identidad perfil multijugador appstore consorcio internet tienda recetas
infraestructura prestamos camino animalia facciones legado radio agenda
suero_oral antipiretico jarabe_tos vendaje antibioticos posima_energia posima_inmunidad posima_nutricion
comida_mascota golosina_mascota juguete_mascota collar_mascota champu_mascota botiquin_vet perfume paraguas
funda_agua cubeta_agua galon_agua botellon_agua escoba suape recogedor detergente
olla sarten aceite_cocina pan_agua rueda_repuesto bateria_auto gato_hidraulico cables_arranque
botica panaderia ferreteria boutique academia planta puerto cerotech
banca ducha comedor casino cantina mercado_playa club_vip glp1
martillo clavos tornillos pintura piezas_fontaneria soldador tanque_gas ganzua
caja_mercancia paquete_envio recibo_compra bolsa_reutilizable esponja platos vasos cubiertos
llaves_casa cartera_propia audifonos cargador_cel cadena joya tablet papeles
pasamontanas artesania licor ron_grabul azucar vegetales cerveza_gobernador coctel_neon
grafiti_faro grafiti_ola grafiti_corona grafiti_calavera grafiti_tigre grafiti_pitbull grafiti_cobra grafiti_tiburon
grafiti_murcielago grafiti_gallo grafiti_pulpo grafiti_iguana grafiti_buho grafiti_pantera grafiti_cangrejo grafiti_rana
grafiti_spray grafiti_tornamesa grafiti_parlante grafiti_patineta grafiti_domino grafiti_dado grafiti_guante grafiti_tenis
grafiti_casco grafiti_moto grafiti_palmera grafiti_sol grafiti_ojo grafiti_fantasma grafiti_corazon_roto grafiti_trueno
niebla_luna niebla_semillas niebla_cosecha niebla_paquete niebla_neon niebla_eclipse niebla_brote niebla_flor
niebla_cira niebla_nelo niebla_rubi niebla_contrato niebla_calor niebla_frio niebla_riesgo niebla_historial
spray_pintura parche chatarra cable_cobre bateria_celda tubo_metal platano arroz
pollo salami huevo mangu_3golpes bandera_rd sancocho cigarrillo vape
pawn coop mybiz pension_palma torres_sur armeria minimarket_centro galeria
dispensario oasis drink_sur casa_barrio rosa nuevo colmado_esquina colmado_puerto
accion_pintar accion_personaje vital_wc vital_social vital_fun golpe_izq golpe_der guardia
esquivar apuntar disparar encendido bocina salir_auto vehicle_moto accion_correr
nevera estufa microondas licuadora freidora_aire cafetera congelador tostadora
purificador fregadero_trastes lavadora secadora aspiradora plancha estacion_limpieza_hogar zafacon_hogar
cama_basica cama_ortopedica sofa mesa_comedor mesa_hogar armario escritorio estanteria
cama_infantil mesa_dibujo_kids estante_peluches alfombra_arcoiris lampara_luna casita_juegos lampara_pie lampara_techo
abanico_pedestal abanico_techo abanico_pared aire_ac extractor tv_smart equipo_sonido bocinas_bt
consola calentador_agua espejo_bano inversor_hogar cerradura_ref camara_hogar alarma_hogar detector_humo
`.trim().split(/\s+/).map((name,i)=>[name,i]));

function gameIcon(name,extra=''){
  const cell=GAME_ICON_CELLS.get(name);
  if(cell===undefined)return '';
  const sheet=cell<64?'':' game-icon-'+(2+Math.floor((cell-64)/48));
  const local=cell<64?cell:(cell-64)%48;
  return `<span aria-hidden="true" class="game-icon${sheet} ${extra}" style="--ix:${local%8};--iy:${Math.floor(local/8)}"></span>`;
}

const PRODUCT_ICON_ALIASES = new Map(Object.entries({
  botellon_3d:'botellon_agua',tanque_gas_3d:'tanque_gas',
  botella_agua:'agua',celular:'telefono',coco:'coco_fresco',
  empanada_casera:'empanada',empanada_horneada:'empanada',
  cafe_especialidad:'cafe_taza',cafe_valle:'cafe_taza',cafe_carretera:'cafe_taza',
  cafe_camionero:'cafe_taza',cafe_espeso:'cafe_taza',cafe_expresso:'cafe_taza'
}));

function placeIcon(id){
  const places={
    cuarto:'casa',gas1:'gasolinera',gas2:'gasolinera',
    barber:'barberia',cafe:'cafeteria',vehicle_car:'vehiculos',ayuntamiento:'infraestructura',glp2:'glp1'};
  return gameIcon(String(id).startsWith('home_')?'vivienda':places[id]||id);
}

function phoneAppIcon(id,fallback){
  const apps={msg:'mensajes',map:'mapa',hoy:'misiones',bank:'banco',cfg:'ajustes',
    vivienda:'vivienda',familia:'casa',eats:'chimi',agenda:'agenda',
    id:'identidad',perfil:'perfil',mp:'multijugador',appstore:'appstore',
    consorcio:'consorcio',net:'internet',shop:'tienda',recipes:'recetas',
    infra:'infraestructura',loans:'prestamos',miCamino:'camino',animalia:'animalia',
    gente:'facciones',patrimonio:'legado',radio:'radio'};
  return gameIcon(apps[id])||fallback;
}

function productArt(id){
  const icon=gameIcon(PRODUCT_ICON_ALIASES.get(id)||id,'product-art');
  if(icon)return icon;
  const type=PRODUCT_ART_TYPES[id]||'bag';
  const [fill,dark]=PRODUCT_ART_PALETTE[type];
  return `<svg class="product-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="--art-fill:${fill};--art-dark:${dark}"><circle cx="32" cy="33" r="29" fill="${dark}" opacity=".22"/><g fill="${fill}" stroke="${dark}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${PRODUCT_ART_SHAPES[type]}</g></svg>`;
}
function productArtIdFromLabel(label){
  if(typeof ITEMS==='undefined')return '';
  const text=String(label||'').toLocaleLowerCase('es');
  return Object.keys(ITEMS).filter(id=>text.includes(ITEMS[id].n.toLocaleLowerCase('es').replace(/^\p{Extended_Pictographic}\s*/u,''))).sort((a,b)=>ITEMS[b].n.length-ITEMS[a].n.length)[0]||'';
}
