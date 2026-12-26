// ISLA CERO — 04: 10 plantas expandidas, misiones, diálogos y 11 NPCs principales
const FLOORS={
  pension_palma_p2:{id:'pension_palma_p2',n:'🏡 Pensión La Palma · 2.º Piso',w:16,d:10,h:3.4,wc:'#ccfbf1',sp:[0,2.3],win:'#99f6e4',
    zones:[{x:-8,z:-5,w:5.8,d:6.6,c:'#99f6e4',lb:'Cuarto Palma 1'},{x:-2.2,z:-5,w:4.6,d:6.6,c:'#bae6fd',lb:'Baño Limpio'},{x:2.4,z:-5,w:5.6,d:6.6,c:'#fef3c7',lb:'Cuarto Palma 2'},{x:-8,z:1.6,w:16,d:3.4,c:'#cbd5e1',lb:'Pasillo'}],
    walls:[
      [-2.35,-5,-2.05,1.7,2.7,'#94a3b8'],[2.25,-5,2.55,1.7,2.7,'#94a3b8'],
      [-8,1.45,-5.8,1.7,2.7,'#94a3b8'],[-4.4,1.45,-2.05,1.7,2.7,'#94a3b8'],
      [-2.05,1.45,-0.6,1.7,2.7,'#94a3b8'],[0.8,1.45,2.55,1.7,2.7,'#94a3b8'],
      [2.55,1.45,4.5,1.7,2.7,'#94a3b8'],[5.9,1.45,8,1.7,2.7,'#94a3b8']
    ],
    st:[
      {k:'bed',n:'Cama Pensión Palma 1',i:'Cama ventilada y económica para inquilinos.',x:-6.2,z:-3.5,w:2.2,d:1.5,h:.65,c:'#0d9488',sol:1,o:()=>[['Dormir en Pensión La Palma',()=>sleepHome('cuarto_p2')]]},
      {k:'wardrobe',n:'Armario Pensión',i:'Guarda y cambia tu ropa.',x:-3.3,z:-4.1,w:1.1,d:.8,h:1.85,c:'#0f766e',sol:1,o:()=>[['👕 Armario de Ropa',()=>{closetDlg();return ''}]]},
      {k:'chest',n:'Baúl Pensión',i:'Guarda pertenencias bajo llave.',x:-4.45,z:-4.1,w:.9,d:.7,h:.65,c:'#115e59',sol:1,o:()=>[['🧰 Abrir baúl (8 esp)',()=>{stashDlg(8,'pension_palma_p2');return ''}]]},
      {k:'shower',n:'Ducha Pensión Palma',i:'Agua fresca para inquilinos.',x:-.9,z:-3.7,w:1.6,d:1.2,h:2.2,c:'#38bdf8',sol:1,o:()=>[['Ducharte en Pensión La Palma',()=>washHome('cuarto_p2')]]},
      {k:'toilet',n:'Inodoro Pensión Palma',i:'Baño funcional compartido.',x:1.2,z:-3.7,w:.85,d:1.0,h:.82,c:'#f8fafc',sol:1,o:()=>[typeof PERSONAL_CARE!=='undefined'&&PERSONAL_CARE.toiletOption?PERSONAL_CARE.toiletOption():['🚽 Usar inodoro',()=>{adv(5);return 'Usaste el baño de Pensión La Palma.'}]]},
      {k:'bed',n:'Cama Pensión Palma 2',x:6.2,z:-3.5,w:2.2,d:1.5,h:.65,c:'#14b8a6',sol:1},
      {k:'table',n:'Mesa comunitaria',i:'Mesa del piso; puedes colocar aquí tu botellón de agua.',x:4.2,z:-3.8,w:1.2,d:.85,h:.72,c:'#a47148',sol:1,o:()=>[...(S.inv.includes('botellon_agua')?[['💧 Colocar Botellón de Agua aquí',()=>placeBotellonAtHome('pension_palma_p2')]]:[]),...(S.water&&S.water.containers&&S.water.containers.botellon&&S.water.containers.botellon.placedAt==='pension_palma_p2'?[[`💧 Beber del Botellón (${(S.water.containers.botellon.level||0).toFixed(1)}/${S.water.containers.botellon.capacity||18.9} L)`,()=>drinkHomeBotellon('pension_palma_p2')],['📦 Recoger Botellón al inventario',()=>pickUpBotellonFromHome('pension_palma_p2')]]:[])]},
      {k:'door',down:1,n:'🚪 Puerta · Bajar a Recepción',i:'Regresa a la planta baja de Pensión La Palma.',x:0,z:4.65,w:1.4,d:.5,h:2.1,c:'#0f766e',sol:0,o:()=>[['🚪 Bajar a Pensión La Palma',()=>{exitFloor();return ''}]]}
    ],
    npcs:[]},
  cuarto_p2:{id:'cuarto_p2',n:'🏠 Casa de cuartos · 2.º Piso',w:16,d:10,h:3.4,wc:'#f3e2c3',sp:[0,2.3],win:'#8fd3ff',
    zones:[{x:-8,z:-5,w:5.8,d:6.6,c:'#b38052',lb:'Tu Cuarto'},{x:-2.2,z:-5,w:4.6,d:6.6,c:'#bfeaf5',lb:'Baño'},{x:2.4,z:-5,w:5.6,d:6.6,c:'#e8d5b7',lb:'Cuarto de Pablo'},{x:-8,z:1.6,w:16,d:3.4,c:'#9c6b43',lb:'Pasillo'}],
    walls:[
      [-2.35,-5,-2.05,1.7,2.7,'#d9c5a0'],[2.25,-5,2.55,1.7,2.7,'#d9c5a0'],
      [-8,1.45,-5.8,1.7,2.7,'#d9c5a0'],[-4.4,1.45,-2.05,1.7,2.7,'#d9c5a0'],
      [-2.05,1.45,-0.6,1.7,2.7,'#d9c5a0'],[0.8,1.45,2.55,1.7,2.7,'#d9c5a0'],
      [2.55,1.45,4.5,1.7,2.7,'#d9c5a0'],[5.9,1.45,8,1.7,2.7,'#d9c5a0']
    ],
    st:[
      {k:'bed',n:'Tu cama privada',i:'Colchón con ventana al barrio y más paz.',x:-6.2,z:-3.5,w:2.2,d:1.5,h:.65,c:'#3a86ff',sol:1,o:()=>[['Dormir en tu cuarto',()=>sleepHome('cuarto_p2')]]},
      {k:'wardrobe',n:'Armario de Ropa',i:'Guarda y cambia tu vestimenta.',x:-3.3,z:-4.1,w:1.1,d:.8,h:1.85,c:'#8d5524',sol:1,o:()=>[['👕 Armario de Ropa',()=>{closetDlg();return ''}]]},
      {k:'chest',n:'Baúl y Colchón',i:'Guarda objetos y ahorros bajo llave.',x:-4.45,z:-4.1,w:.9,d:.7,h:.65,c:'#78350f',sol:1,o:()=>[['🧰 Abrir baúl y colchón (8 esp)',()=>{stashDlg(8,'cuarto_p2');return ''}]]},
      {k:'fridge',n:'Nevera y Congelador',i:'Conserva alimentos en frío (requiere electricidad).',x:-3.1,z:-2.1,w:.9,d:.78,h:1.65,c:'#dbeafe',sol:1,o:()=>[['🧊 Abrir Nevera y Congelador',()=>{fridgeDlg('cuarto_p2');return ''}]]},
      {k:'stove',n:'Estufa Compacta',i:'Cocina comidas y gestiona electrodomésticos.',x:-3.1,z:-1.0,w:.9,d:.75,h:.92,c:'#94a3b8',sol:1,o:()=>[['🍳 Estufa / Cocina Física (Preparar comidas)',()=>{craftDlg('cook','cocina');return ''}],['🏠 Electrodomésticos del Hogar',()=>{homeApplianceDlg('cuarto_p2');return ''}],...(S.inv.includes('tanque_gas')?[['🔥 Conectar Tanque de Gas GLP 3D aquí',()=>placeGasTankAtHome('cuarto_p2')]]:[])]},
      {k:'shelf',n:'Despensa / Alacena',i:'Almacenamiento seco de víveres (sin electricidad).',x:-3.1,z:.1,w:.9,d:.7,h:1.4,c:'#b45309',sol:1,o:()=>[['🥫 Abrir Despensa / Alacena',()=>{pantryDlg('cuarto_p2');return ''}],...(S.inv.includes('botellon_agua')?[['💧 Colocar Botellón de Agua 3D aquí',()=>placeBotellonAtHome('cuarto_p2')]]:[]),...(S.water&&S.water.containers&&S.water.containers.botellon&&S.water.containers.botellon.placedAt==='cuarto_p2'?[[`💧 Beber del Botellón (${(S.water.containers.botellon.level||0).toFixed(1)}/${S.water.containers.botellon.capacity||18.9} L)`,()=>drinkHomeBotellon('cuarto_p2')]]:[])]},
      {k:'desk',n:'Escritorio, Enchufe y Servicios',i:'Requiere cuarto alquilado y un Portátil CeroBook para trabajo remoto o cursos online.',x:-6.7,z:-.1,w:1.4,d:.9,h:.85,c:'#475569',sol:1,o:()=>S.rent<S.d?[['🔒 Cuarto sin alquilar (alquila en recepción de Casa de Cuartos · $45)',()=>'No puedes usar el escritorio ni servicios de un cuarto que aún no has alquilado.']]:[['🔌 Servicios CERO y Mejoras (Luz/Agua/Red)',()=>{utilDlg('cuarto_p2');return ''}],['🔋 Cargar CERO-TEL en el enchufe (gratis con luz)',()=>chargePhone(0,'cuarto_p2')],['💻 Trabajo remoto freelance (req. Portátil + Luz + Red)',()=>remoteWork('cuarto_p2')],['🎓 Estudiar cursos online (req. Portátil + Red)',()=>{if(!S.inv.includes('laptop')&&!(S.appliances&&S.appliances.laptop))return '💻 Necesitas comprar un Portátil CeroBook (en CeroShop o Empeño El Gato) para estudiar cursos online.';eduDlg(true);return ''}]]},
      {k:'shower',n:'Ducha compartida',i:'Agua incluida para inquilinos al día (si hay presión de Cero-Agua).',x:-.9,z:-3.7,w:1.6,d:1.2,h:2.2,c:'#48cae4',sol:1,o:()=>[[S.rent>=S.d?'Ducharte gratis (inquilino al día)':'Ducharte $2 (si no pagas cuarto)',()=>washHome('cuarto_p2')]]},
      {k:'toilet',n:'Inodoro compartido',i:'Baño funcional compartido para los inquilinos del 2.º piso.',x:1.2,z:-3.7,w:.85,d:1.0,h:.82,c:'#f8fafc',sol:1,o:()=>[typeof PERSONAL_CARE!=='undefined'&&PERSONAL_CARE.toiletOption?PERSONAL_CARE.toiletOption():['🚽 Usar inodoro',()=>{adv(5);return 'Usaste el baño compartido.'}]]},
      {k:'sink',n:'Lavamanos y Espejo',i:'Lávate la cara y refréscate antes de salir.',x:1.35,z:-1.0,w:.95,d:.7,h:.95,c:'#e0f2fe',sol:1,o:()=>[['🧼 Lavarte la cara (+20 higiene · 5m)',()=>{if(!hasWater('barrio',true))return '💧 No hay presión de agua en el lavamanos.';S.y=Math.min(100,S.y+20);adv(5);return 'Te lavas la cara y las manos en el lavamanos (+20 higiene).'}]]},
      {k:'bed',n:'Cama de Pablo',x:6.2,z:-3.5,w:2.2,d:1.5,h:.65,c:'#2a9d8f',sol:1},
      {k:'table',n:'Mesa de estudio',x:3.7,z:-3.8,w:1.2,d:.85,h:.72,c:'#c68642',sol:1},
      {k:'wardrobe',n:'Ropero de Pablo',x:7.0,z:-.3,w:1.0,d:.8,h:1.8,c:'#6f4e37',sol:1},
      {k:'door',down:1,n:'🚪 Puerta · Bajar al 1.er Piso',i:'Regresa a la planta baja de Casa de cuartos.',x:0,z:4.65,w:1.4,d:.5,h:2.1,c:'#8d5524',sol:0,o:()=>{const po=typeof PHYS!=='undefined'?PHYS.pendingDoorOrder('cuarto_p2'):null;return [...(po?[[`🛵 Recibir delivery en la puerta (${po.bizName})`,()=>PHYS.collectFoodOrder(po.id).msg]]:[]),['Bajar a Casa de cuartos',()=>{exitFloor();return ''}]]}}],
    npcs:[{n:'Inquilino Pablo',k:360,c:'#2a9d8f',x:4.7,z:-.6,fx:-1,d:'Pablo estudia a la luz de una bombilla que parpadea.',o:()=>[['Hablar con Pablo',()=>'Pablo suspira: «El cuarto cuesta $45 por semana y el Consorcio nos corta el agua y la luz para dársela al Casino. Si ahorras, cómprate un tinaco o tu propia casa en Barrio Sur.»'],['Compartir agua (+Confianza)',()=>{const i=S.inv.indexOf('agua');if(i<0)return 'No llevas agua fría encima.';S.inv.splice(i,1);H('g',3);addR('Inquilino Pablo',8);return 'Pablo te sonríe: «¡Qué detalle, mano! Si algún día necesitas un dato del barrio, cuenta conmigo.»'}]]}]},
  casa_barrio:{id:'casa_barrio',n:'🏡 Tu Casa Propia · Barrio Sur',w:16,d:10,h:3.5,wc:'#fef3c7',sp:[0,2.2],win:'#93c5fd',
    zones:[{x:-8,z:-5,w:6.2,d:6.6,c:'#c28b5b',lb:'Dormitorio'},{x:-1.8,z:-5,w:4.2,d:6.6,c:'#bae6fd',lb:'Baño Privado'},{x:2.4,z:-5,w:5.6,d:6.6,c:'#fde68a',lb:'Sala y Oficina'},{x:-8,z:1.6,w:16,d:3.4,c:'#d6a77a',lb:'Galería'}],
    walls:[
      [-1.95,-5,-1.65,1.7,2.8,'#e5cfa8'],[2.25,-5,2.55,1.7,2.8,'#e5cfa8'],
      [-8,1.45,-5.6,1.7,2.8,'#e5cfa8'],[-4.2,1.45,-1.65,1.7,2.8,'#e5cfa8'],
      [-1.65,1.45,-0.4,1.7,2.8,'#e5cfa8'],[1.0,1.45,2.55,1.7,2.8,'#e5cfa8']
    ],
    st:[
      {k:'bed',n:'Tu Cama Propia',i:'Sin casera ni alquiler semanal.',x:-5.6,z:-3.2,w:2.4,d:1.6,h:.68,c:'#2563eb',sol:1,o:()=>[['Dormir en Tu Casa Propia',()=>sleepHome('casa_barrio')]]},
      {k:'wardrobe',n:'Armario de Ropa',i:'Guarda y cambia tu vestimenta.',x:-3.1,z:-3.9,w:1.2,d:.85,h:1.85,c:'#78350f',sol:1,o:()=>[['👕 Armario de Ropa',()=>{closetDlg();return ''}]]},
      {k:'chest',n:'Baúl Doméstico',i:'Guarda objetos y ahorros bajo llave.',x:-6.9,z:-.9,w:1.1,d:.75,h:.68,c:'#92400e',sol:1,o:()=>[['🧰 Abrir baúl (14 esp) y colchón',()=>{stashDlg(14,'casa_barrio');return ''}]]},
      {k:'bench',n:'Mesa de Trabajo Doméstica',i:'Fabrica herramientas y gestiona electrodomésticos.',x:-3.2,z:-.9,w:1.15,d:.75,h:.88,c:'#64748b',sol:1,o:()=>[['🛠️ Mesa de Trabajo Doméstica (Herramientas)',()=>{craftDlg('tool','mesa_trabajo');return ''}],['🏠 Electrodomésticos del Hogar',()=>{homeApplianceDlg('casa_barrio');return ''}]]},
      {k:'shower',n:'Ducha Privada',i:'Ducha privada (instala Cisterna para ser inmune a cortes).',x:-.6,z:-3.7,w:1.6,d:1.2,h:2.2,c:'#0ea5e9',sol:1,o:()=>[['Ducharte en tu baño privado',()=>washHome('casa_barrio')]]},
      {k:'toilet',n:'Inodoro Privado',i:'Baño privado de Tu Casa Propia.',x:1.4,z:-3.7,w:.85,d:1.0,h:.82,c:'#f8fafc',sol:1,o:()=>[typeof PERSONAL_CARE!=='undefined'&&PERSONAL_CARE.toiletOption?PERSONAL_CARE.toiletOption():['🚽 Usar inodoro',()=>{adv(5);return 'Usaste tu baño privado.'}]]},
      {k:'sink',n:'Lavamanos y Espejo',i:'Lávate la cara y refréscate antes de salir.',x:1.4,z:-1.1,w:.95,d:.7,h:.95,c:'#e0f2fe',sol:1,o:()=>[['🧼 Lavarte la cara (+25 higiene · 5m)',()=>{if(!hasWater('barrio',true))return '💧 No hay presión de agua en el lavamanos.';S.y=Math.min(100,S.y+25);adv(5);return 'Te refrescas en tu lavamanos (+25 higiene).'}]]},
      {k:'fridge',n:'Nevera y Congelador',i:'Conserva alimentos en frío (requiere electricidad).',x:3.25,z:-3.0,w:.95,d:.8,h:1.65,c:'#dbeafe',sol:1,o:()=>[['🧊 Abrir Nevera y Congelador',()=>{fridgeDlg('casa_barrio');return ''}]]},
      {k:'stove',n:'Estufa / Cocina',i:'Prepara comidas caseras con gas o electricidad.',x:3.25,z:-1.7,w:1.0,d:.8,h:.95,c:'#94a3b8',sol:1,o:()=>[['🍳 Estufa / Cocina Física (Preparar comidas)',()=>{craftDlg('cook','cocina');return ''}],...(S.inv.includes('tanque_gas')?[['🔥 Conectar Tanque de Gas GLP 3D aquí',()=>placeGasTankAtHome('casa_barrio')]]:[])]},
      {k:'shelf',n:'Despensa / Alacena',i:'Almacenamiento seco de víveres (sin electricidad).',x:3.25,z:-.4,w:.95,d:.75,h:1.45,c:'#b45309',sol:1,o:()=>[['🥫 Abrir Despensa / Alacena',()=>{pantryDlg('casa_barrio');return ''}],...(S.inv.includes('botellon_agua')?[['💧 Colocar Botellón de Agua 3D aquí',()=>placeBotellonAtHome('casa_barrio')]]:[])]},
      {k:'desk',n:'Oficina PC, Cargador y Servicios',i:'Panel de Luz/Agua/Internet, carga tu móvil, estudio online y trabajo remoto (+$58).',x:5.6,z:-3.5,w:2.4,d:1,h:.95,c:'#1e3a8a',sol:1,o:()=>[['🔌 Panel de Servicios y Mejoras (Inversor/Cisterna/Fibra)',()=>{utilDlg('casa_barrio');return ''}],['🔋 Cargar CERO-TEL (gratis con luz)',()=>chargePhone(0,'casa_barrio')],['💻 Trabajo remoto freelance (+$58 + bonos)',()=>remoteWork('casa_barrio')],['🎓 Estudiar cursos online (Cero-Net)',()=>{eduDlg(true);return ''}]]},
      {k:'sofa',n:'Sofá familiar',x:5.4,z:.4,w:2.4,d:1,h:.5,c:'#ea580c',sol:1},
      {k:'door',down:1,n:'Salir a Barrio Sur',i:'Puerta principal hacia tu calle.',x:0,z:4.65,w:1.4,d:.5,h:2.1,c:'#7f5539',sol:0,o:()=>{const po=typeof PHYS!=='undefined'?PHYS.pendingDoorOrder('casa_barrio'):null;return [...(po?[[`🛵 Abrir puerta y recibir delivery (${po.bizName})`,()=>PHYS.collectFoodOrder(po.id).msg]]:[]),['Salir a Barrio Sur',()=>{if(typeof HOME!=='undefined')HOME.exitProperty();else exitFloor();return ''}]]}}],
    npcs:[]},
  casa_bano:{id:'casa_bano',n:'🚿 Baño Privado · Tu Casa',w:10,d:8,h:3.2,wc:'#e0f2fe',sp:[0,2.1],win:'#bae6fd',
    zones:[{x:-5,z:-4,w:10,d:8,c:'#cffafe',lb:'Baño Privado'}],walls:[],
    st:[
      {k:'shower',n:'Ducha Privada 24/7',i:'Agua limpia para recuperar higiene y frescura.',x:-2.6,z:-2.4,w:1.9,d:1.4,h:2.2,c:'#0ea5e9',sol:1,o:()=>[['🚿 Ducharte (+higiene y frescura)',()=>washHome('casa_barrio')]]},
      {k:'sink',n:'Lavamanos y Botiquín',i:'Lávate la cara o usa remedios guardados.',x:2.4,z:-2.5,w:1.5,d:.85,h:.95,c:'#38bdf8',sol:1,o:()=>[['🧼 Lavarte la cara (+25 higiene · 5m)',()=>{S.y=Math.min(100,S.y+25);adv(5);return 'Te refrescas en tu lavamanos (+25 higiene).'}]]},
      {k:'door',down:1,n:'Volver a la Sala',i:'Camina hacia la puerta para salir sin menú.',x:0,z:3.65,w:1.5,d:.5,h:2.1,c:'#7f5539',sol:0,o:()=>[['🚪 Volver a la sala',()=>{exitFloor();return ''}]]}],
    npcs:[]},
  casa_extra:{id:'casa_extra',n:'🛏️ Cuarto Extra · Ampliación de Tu Casa',w:12,d:8,h:3.3,wc:'#fef3c7',sp:[0,2.1],win:'#fde68a',
    zones:[{x:-6,z:-4,w:6,d:8,c:'#d6a77a',lb:'Habitación Extra'},{x:0,z:-4,w:6,d:8,c:'#e2e8f0',lb:'Estudio / Vestidor'}],walls:[],
    st:[
      {k:'bed',n:'Cama Extra / Invitados',i:'Habitación adicional construida con tu ampliación.',x:-3.5,z:-2.2,w:2.3,d:1.5,h:.68,c:'#0d9488',sol:1,o:()=>[['🛌 Descansar en el Cuarto Extra',()=>sleepHome('casa_barrio')]]},
      {k:'desk',n:'Escritorio Privado Ampliado',i:'Espacio tranquilo para trabajo remoto (+bono) y estudio.',x:2.6,z:-2.3,w:2.0,d:.95,h:.9,c:'#1e3a8a',sol:1,o:()=>[['💻 Trabajo remoto tranquilo (pago a banco)',()=>remoteWork('casa_barrio')],['🎓 Estudiar cursos online',()=>{eduDlg(true);return ''}]]},
      {k:'wardrobe',n:'Armario Extendido',i:'Vestidor privado de tu cuarto ampliado.',x:4.6,z:-2.3,w:1.1,d:.85,h:1.85,c:'#78350f',sol:1,o:()=>[['👕 Armario Extendido',()=>{closetDlg();return ''}]]},
      {k:'door',down:1,n:'Volver a la Sala',i:'Camina hacia la puerta para salir sin menú.',x:0,z:3.65,w:1.5,d:.5,h:2.1,c:'#7f5539',sol:0,o:()=>[['🚪 Volver a la sala principal',()=>{exitFloor();return ''}]]}],
    npcs:[]},
  apto_ciudad:{id:'apto_ciudad',n:'🏢 Residencial Mirador · Apartamento VIP',w:18,d:11,h:3.8,wc:'#e0f2fe',sp:[0,2.3],win:'#38bdf8',
    zones:[{x:-9,z:-5.5,w:6.8,d:7.2,c:'#334155',lb:'Suite Principal'},{x:-2.2,z:-5.5,w:4.4,d:7.2,c:'#cffafe',lb:'Baño Spa'},{x:2.2,z:-5.5,w:6.8,d:7.2,c:'#e2e8f0',lb:'Estudio Fibra'},{x:-9,z:1.7,w:18,d:3.8,c:'#cbd5e1',lb:'Recibidor VIP'}],
    walls:[
      [-2.35,-5.5,-2.05,1.8,3.1,'#94a3b8'],[2.05,-5.5,2.35,1.8,3.1,'#94a3b8'],
      [-9,1.55,-6.2,1.8,3.1,'#94a3b8'],[-4.8,1.55,-2.05,1.8,3.1,'#94a3b8'],
      [-2.05,1.55,-0.7,1.8,3.1,'#94a3b8'],[0.7,1.55,2.35,1.8,3.1,'#94a3b8']
    ],
    st:[
      {k:'bed',n:'Cama King VIP',i:'Aire acondicionado 24/7 con planta del edificio.',x:-6.4,z:-3.5,w:2.8,d:1.8,h:.72,c:'#0284c7',sol:1,o:()=>[['Dormir en Apartamento VIP (100% + 30 salud)',()=>sleepHome('apto_ciudad')]]},
      {k:'wardrobe',n:'Armario VIP',i:'Guardarropa de lujo de tu apartamento.',x:-3.3,z:-4.1,w:1.3,d:.85,h:1.95,c:'#0f172a',sol:1,o:()=>[['👕 Armario de Ropa',()=>{closetDlg();return ''}]]},
      {k:'vault',n:'Caja Fuerte VIP',i:'Caja fuerte blindada de 20 espacios.',x:-7.6,z:-1.0,w:1.0,d:.8,h:1.15,c:'#334155',sol:1,o:()=>[['🧰 Abrir caja fuerte (20 esp)',()=>{stashDlg(20,'apto_ciudad');return ''}]]},
      {k:'shower',n:'Ducha Spa 24/7',i:'Agua caliente con presión VIP sin cortes jamás.',x:-.9,z:-3.9,w:1.7,d:1.3,h:2.3,c:'#22d3ee',sol:1,o:()=>[['Ducharte (presión VIP +95 higiene)',()=>washHome('apto_ciudad')]]},
      {k:'toilet',n:'Inodoro Spa',i:'Baño privado de lujo en Residencial Mirador.',x:1.2,z:-3.9,w:.85,d:1.0,h:.82,c:'#f8fafc',sol:1,o:()=>[typeof PERSONAL_CARE!=='undefined'&&PERSONAL_CARE.toiletOption?PERSONAL_CARE.toiletOption():['🚽 Usar inodoro',()=>{adv(5);return 'Usaste el baño Spa.'}]]},
      {k:'sink',n:'Lavamanos Spa',i:'Lavamanos de mármol con espejo iluminado.',x:1.2,z:-1.2,w:.95,d:.7,h:.95,c:'#e0f2fe',sol:1,o:()=>[['🧼 Lavarte la cara (+25 higiene · 5m)',()=>{S.y=Math.min(100,S.y+25);adv(5);return 'Te refrescas en tu baño Spa (+25 higiene).'}]]},
      {k:'fridge',n:'Nevera y Congelador VIP',i:'Nevera y congelador VIP 24/7 con respaldo del edificio.',x:3.2,z:-3.0,w:.95,d:.82,h:1.75,c:'#dbeafe',sol:1,o:()=>[['🧊 Nevera y Congelador VIP 24/7',()=>{fridgeDlg('apto_ciudad');return ''}]]},
      {k:'stove',n:'Cocina VIP',i:'Estufa equipada 24/7 y gestión de electrodomésticos.',x:3.2,z:-1.65,w:1.05,d:.8,h:1.0,c:'#334155',sol:1,o:()=>[['🍳 Cocina VIP (Preparar comidas)',()=>{craftDlg('cook','cocina');return ''}],['🏠 Electrodomésticos del Hogar',()=>{homeApplianceDlg('apto_ciudad');return ''}],...(S.inv.includes('tanque_gas')?[['🔥 Conectar Tanque de Gas GLP 3D aquí',()=>placeGasTankAtHome('apto_ciudad')]]:[])]},
      {k:'shelf',n:'Despensa VIP',i:'Alacena seca de víveres y bebidas.',x:3.2,z:-.35,w:.95,d:.75,h:1.5,c:'#92400e',sol:1,o:()=>[['🥫 Abrir Despensa VIP',()=>{pantryDlg('apto_ciudad');return ''}],...(S.inv.includes('botellon_agua')?[['💧 Colocar Botellón de Agua 3D aquí',()=>placeBotellonAtHome('apto_ciudad')]]:[])]},
      {k:'desk',n:'Estación Fibra y Cargador',i:'Trabajo remoto corporativo (+$75 + bonos), aula virtual, carga rápida y servicios VIP.',x:6.2,z:-3.6,w:2.6,d:1,h:1,c:'#1e3a8a',sol:1,o:()=>[['🔋 Cargar CERO-TEL (gratis 24/7)',()=>chargePhone(0,'apto_ciudad')],['💻 Trabajo remoto VIP (+$75 + bonos)',()=>remoteWork('apto_ciudad')],['🎓 Estudiar cursos online (Fibra VIP)',()=>{eduDlg(true);return ''}],['🔌 Ver servicios VIP 24/7',()=>{utilDlg('apto_ciudad');return ''}]]},
      {k:'sofa',n:'Sala panorámica',x:6.2,z:.4,w:2.6,d:1.1,h:.52,c:'#0284c7',sol:1},
      {k:'door',down:1,n:'🚪 Puerta · Bajar al Lobby',i:'Ascensor privado a Distrito Central.',x:0,z:5.15,w:1.4,d:.5,h:2.1,c:'#0284c7',sol:0,o:()=>{const po=typeof PHYS!=='undefined'?PHYS.pendingDoorOrder('apto_ciudad'):null;return [...(po?[[`🛵 Recibir delivery en recepción (${po.bizName})`,()=>PHYS.collectFoodOrder(po.id).msg]]:[]),['Salir a Distrito Central',()=>{exitFloor();return ''}]]}}],
    npcs:[]},
  rosa_back:{id:'rosa_back',n:'🛒 Colmado de Rosa · Trastienda',w:14,d:9,h:3.2,wc:'#f5e6cc',sp:[-4.6,1.8],win:'#d9b689',
    zones:[{x:-7,z:-4.5,w:7.5,d:9,c:'#9ca3af',lb:'Almacén'},{x:.5,z:-4.5,w:6.5,d:9,c:'#f3e4c6',lb:'Oficina de Rosa'}],
    walls:[[.35,-4.5,.65,1.2,2.5,'#e2caa6']],
    st:[
      {k:'tires',n:'Cajas de mercancía',i:'Sacos de arroz, aceite y botellones para ordenar.',x:-4.8,z:-2.6,w:1.8,d:1.3,h:1.2,c:'#c68642',sol:1,o:()=>[['Ayudar a ordenar almacén (+$18, +Rosa)',()=>{if(S.st.rosaHelp===S.d)return 'Ya ordenaste el almacén hoy. Rosa te lo agradece.';if(S.e<15)return 'Estás muy cansado para cargar sacos.';return timedJob('Almacén de Rosa',45,()=>{S.st.rosaHelp=S.d;S.m+=18;S.e=Math.max(0,S.e-14);addR('Doña Rosa',6);H('m',3);H('g',2);return 'Acomodas los sacos y cajas de Rosa. Te da $18 y una sonrisa cansada.'})}]]},
      {k:'fridge',n:'Congelador trasero',x:-1.8,z:-3.2,w:1.5,d:1,h:1.7,c:'#dbeafe',sol:1},
      {k:'desk',n:'Libreta de Gastos de Rosa',i:'Cuentas del colmado, recibos eléctricos y cuota semanal.',x:3.8,z:-2.8,w:2.2,d:1,h:.95,c:'#8d5524',sol:1,o:()=>[['Revisar libreta de protección y gastos',()=>{S.st.sawProt=1;checkCh();return 'En la libreta ves los números reales: $65 semanales a Mikey por «protección», $95 al Consorcio Cero por luz que se va tres veces a la semana, y una lista larga de vecinos a los que Rosa sigue fiando aunque apenas le alcance.'}]]},
      {k:'sofa',n:'Sofá viejo',i:'Un sillón gastado donde Rosa descansa a ratos.',x:4.4,z:.6,w:2.2,d:1,h:.48,c:'#e76f51',sol:1,o:()=>[['Sentarte a descansar 30m (+18 energía)',()=>{adv(30,'sleep');S.e=Math.min(100,S.e+18);return 'Respiras un rato lejos del ruido de la calle (+18 energía).'}]]},
      {k:'door',down:1,n:'Salir al Colmado',i:'Vuelve al mostrador principal de Rosa.',x:-4.8,z:4.15,w:1.3,d:.5,h:2.1,c:'#7f5539',sol:0,o:()=>[['Volver al Colmado de Rosa',()=>{exitFloor();return ''}]]}],
    npcs:[]},
  taller_back:{id:'taller_back',n:'🔧 Taller de Chino · Altillo y Repuestos',w:15,d:9.5,h:3.3,wc:'#cbd5e1',sp:[-5.2,1.8],win:'#94a3b8',
    zones:[{x:-7.5,z:-4.75,w:8,d:9.5,c:'#7c838d',lb:'Emisores y repuestos'},{x:.5,z:-4.75,w:7,d:9.5,c:'#9c6b43',lb:'Oficina de Chino'}],
    walls:[[.35,-4.75,.65,1.2,2.6,'#94a3b8']],
    st:[
      {k:'bench',n:'Estante de piezas usadas',i:'Repuestos recuperados con descuento para gente de confianza.',x:-4.2,z:-3.2,w:3.2,d:1,h:1,c:'#475569',sol:1,o:()=>[
        [`Aceite de taller $${R('Chino, mecánico')>=10?10:14}`,()=>{const c=R('Chino, mecánico')>=10?10:14;if(S.m<c)return `No tienes $${c}.`;const err=addItem('aceite');if(err)return err;S.m-=c;return `Te llevas un cuarto de aceite por $${c}.`}],
        [`Kit de emisores recuperados $${R('Chino, mecánico')>=10?12:18}`,()=>{const c=R('Chino, mecánico')>=10?12:18;if(S.m<c)return `No tienes $${c}.`;const err=addItem('parche');if(err)return err;S.m-=c;return `Te llevas un kit de calibración por $${c}.`}],
        ['Diagnóstico completo de mis vehículos',()=>{const r=[];if(S.moto)r.push(`Moto: Motor ${Math.round(S.vs.moto.eng)}% · Emisores ${Math.round(S.vs.moto.tir)}% · Aceite ${Math.round(S.vs.moto.oil)}% · Gas ${Math.round(S.fuel)}%`);if(S.car)r.push(`Carro: Motor ${Math.round(S.vs.car.eng)}% · Emisores ${Math.round(S.vs.car.tir)}% · Aceite ${Math.round(S.vs.car.oil)}% · Gas ${Math.round(S.fuel2)}%`);return r.length?r.join('\n'):'Todavía no tienes moto ni carro propio.'}]]},
      {k:'hover_parts',n:'Bobinas y emisores usados',x:-1.2,z:-3.1,w:1.3,d:1.2,h:1.2,c:'#334155',sol:1},
      {k:'desk',n:'Catálogo de usados',i:'Precios de vehículos y notas del taller.',x:4.2,z:-3.1,w:2.2,d:1,h:.95,c:'#64748b',sol:1,o:()=>[['Leer notas del taller',()=>'«Nota de Chino: La moto usada sale en $650 y el sedán usado en $2400. Si el motor o los emisores fallan, el vehículo aterriza. Revisa aceite y calibración antes de salir; lleva los papeles en la guantera.»']]},
      {k:'sofa',n:'Sofá del altillo',i:'Huele a grasa, pero sirve para estirar las piernas.',x:4.5,z:.8,w:2.4,d:1,h:.48,c:'#2a9d8f',sol:1,o:()=>[['Descansar 30m (+20 energía)',()=>{adv(30,'sleep');S.e=Math.min(100,S.e+20);return 'Te echas un sueñito rápido en el altillo (+20 energía).'}]]},
      {k:'door',down:1,n:'🚪 Puerta · Bajar al Taller',i:'Vuelve al área principal del taller.',x:-5.4,z:4.4,w:1.4,d:.5,h:2.1,c:'#64748b',sol:0,o:()=>[['Bajar al Taller de Chino',()=>{exitFloor();return ''}]]}],
    npcs:[]},
  consorcio_p2:{id:'consorcio_p2',n:'🏢 Torre Consorcio Cero · Piso 18',w:18,d:11,h:3.8,wc:'#dbeafe',sp:[-6.6,2.1],win:'#38bdf8',
    zones:[{x:-9,z:-5.5,w:9,d:11,c:'#e2e8f0',lb:'Oficinas Ejecutivas'},{x:0,z:-5.5,w:9,d:11,c:'#334155',lb:'Sala de Servidores'}],
    walls:[[-.15,-5.5,.15,1.8,3.2,'#64748b']],
    st:[
      {k:'desk',n:'Terminal Ejecutiva',i:'Memorandos internos del Consorcio Cero.',x:-5.6,z:-3.6,w:2.6,d:1,h:1,c:'#1e3a8a',sol:1,o:()=>[['Leer memorando interno',()=>'MEMORANDO #412 — CONSORCIO CERO:\n«Aprobar aumento del 15% por "estabilidad térmica" tras cada apagón en Barrio Sur. Recordar a prensa aliada repetir el lema: Un futuro mejor para todos.»'],['Turno administrativo 4h (+$68)',workCorp]]},
      {k:'sofa',n:'Sala de espera VIP',x:-2.2,z:-3.5,w:2.3,d:1,h:.5,c:'#0284c7',sol:1},
      {k:'server',n:'Consola Red Eléctrica',i:'Control maestro de subestaciones, acueducto y cámaras de Isla Cero.',x:3.2,z:-3.8,w:1.6,d:1.1,h:2.3,c:'#0f172a',sol:1,o:()=>[
        ['🌐 Abrir Panel Central Red CERO (Luz/Agua/Internet)',()=>{gridPanelDlg('consorcio');return ''}],
        ...(BLK?[['⚡ Reiniciar red eléctrica manualmente (+8 Barrio)',()=>{BLK=false;if(BLK_EV){BLK_EV.peds.forEach(p2=>p2.gone=1);BLK_EV=null}H('g',8);H('k',-5);news('Alguien reinició la red desde la Torre y devolvió la luz a la isla.');return '¡Reinicias el disyuntor maestro! La luz vuelve a toda Isla Cero (+8 Barrio, -5 Consorcio).'}]]:[]),
        ['💻 Hackear red de cámaras de Isla Cero (USB · 3m)',()=>hackTarget('cams','consorcio')],
        ['Ver estado de la red',()=>BLK?'⚠️ Subestación caída: apagón activo en la isla.':`✅ Red operando con margen tarifario óptimo. Cámaras: ${tm<camOff?'⚠️ DESCONECTADAS':'🔴 Activas'}.`]]},
      {k:'server',n:'Archivo Maestro Cifrado',i:'Respaldo central de contratos del Consorcio.',x:6.4,z:-3.8,w:1.6,d:1.1,h:2.3,c:'#0f172a',sol:1,o:()=>[['Descargar documentos del Consorcio',consDocs]]},
      {k:'door',down:1,n:'🚪 Puerta · Bajar al Lobby',i:'Ascensor de regreso a planta baja.',x:-6.8,z:5.15,w:1.4,d:.5,h:2.1,c:'#0284c7',sol:0,o:()=>[['Bajar a Recepción Consorcio',()=>{exitFloor();return ''}]]}],
    npcs:[{n:'Ing. Morales',k:361,c:'#1e3a8a',x:-4.2,z:-.4,fx:1,d:'Morales mira gráficos de tarifas eléctricas en su tableta.',o:()=>[['Hablar con Ing. Morales',()=>'Morales ajusta sus lentes: «Técnicamente no hay apagones, ciudadano. Son "pausas programadas de monetización energética".»']]}]},
  hotel_p2:{id:'hotel_p2',n:'🌴 Hotel Sol Dorado · Planta de Suites',w:18,d:11,h:3.6,wc:'#fef9c3',sp:[0,2.2],win:'#22d3ee',
    zones:[{x:-9,z:-5.5,w:11,d:7.5,c:'#991b1b',lb:'Suite Presidencial'},{x:-9,z:2,w:11,d:3.5,c:'#fde68a',lb:'Pasillo Suites'},{x:2,z:-5.5,w:7,d:11,c:'#cbd5e1',lb:'Cuarto de Servicio'}],
    walls:[[1.85,-5.5,2.15,1.8,3.0,'#f5deb3']],
    st:[
      {k:'bed',n:'Cama King Presidencial',i:'Sábanas importadas frente al Mar Caribe.',x:-4.8,z:-3.4,w:2.8,d:1.8,h:.7,c:'#f59e0b',sol:1,o:()=>[['Dormir en Suite de lujo ($110, todo 100%)',hotelSleep]]},
      {k:'bed',n:'Cama Unidad 101',x:-7.1,z:.1,w:2.4,d:1.5,h:.68,c:'#0284c7',sol:1},
      {k:'bed',n:'Cama Unidad 102',x:-1.1,z:.1,w:2.4,d:1.5,h:.68,c:'#0f766e',sol:1},
      {k:'sofa',n:'Salón con vista al mar',x:-1,z:-3.5,w:2.3,d:1,h:.5,c:'#0891b2',sol:1},
      {k:'shower',n:'Jacuzzi / Ducha VIP',i:'Aguas termales artificiales de hotel.',x:-7.6,z:-3.4,w:1.6,d:1.3,h:2.2,c:'#38bdf8',sol:1,o:()=>[['Ducha rápida de cortesía $12 (+85 higiene)',()=>buy(12,'y',85,'Jabón de coco importado y toalla tibia.')]]},
      {k:'table',n:'Mesa de lavandería',i:'Sábanas amontonadas y un cartel: «Sonría: las cámaras graban».',x:5.6,z:-3.4,w:2.4,d:1,h:.85,c:'#94a3b8',sol:1,o:()=>[['Ayudar en lavandería (+$24)',()=>{if(S.st.hotHelp===S.d)return 'Ya cubriste el apoyo de lavandería hoy.';if(S.e<16)return 'Estás agotado.';return timedJob('Lavandería',60,()=>{S.st.hotHelp=S.d;S.m+=24;S.e=Math.max(0,S.e-15);S.y=Math.max(0,S.y-6);H('g',2);H('m',1);return 'Doblas montañas de sábanas mientras el aire acondicionado no llega a este cuarto. +$24.'})}]]},
      {k:'door',down:1,n:'🚪 Puerta · Bajar al Lobby',i:'Ascensor dorado de regreso a recepción.',x:0,z:5.15,w:1.4,d:.5,h:2.1,c:'#d97706',sol:0,o:()=>[['Bajar a Hotel Sol Dorado',()=>{exitFloor();return ''}]]}],
    npcs:[
      {n:'Huésped VIP',k:363,c:'#eab308',x:-2.6,z:2.7,fx:-1,d:'Un turista adinerado toma fotos desde la suite.',o:()=>[['Ofrecer tour «auténtico» por la isla (+$45)',()=>{if(S.st.vipTour===S.d)return 'Ya le vendiste un tour hoy.';if(S.e<15)return 'Estás demasiado cansado.';return timedJob('Tour privado',45,()=>{S.st.vipTour=S.d;S.m+=45;S.e=Math.max(0,S.e-12);H('m',2);return 'Queda fascinado con tus historias de Barrio Sur y te suelta $45 en efectivo.'})}]]},
      {n:'Mozo Andrés',k:362,c:'#475569',x:5.4,z:-.8,fx:-1,d:'Andrés descansa cinco minutos escondido en el cuarto de servicio.',o:()=>[['Hablar con Mozo Andrés',()=>'Andrés baja la voz: «Una noche aquí cuesta $110 y a nosotros nos pagan menos de la mitad por todo el turno. Pero no lo digas en recepción.»']]}]},
  comisaria_p2:{id:'comisaria_p2',n:'🚔 Comisaría · Celdas y Depósito',w:18,d:11,h:3.5,wc:'#cbd5e1',sp:[5.2,2.2],win:'#64748b',
    zones:[{x:-9,z:-5.5,w:9,d:7.2,c:'#64748b',lb:'Celda A'},{x:0,z:-5.5,w:9,d:7.2,c:'#94a3b8',lb:'Fianza y Depósito'},{x:-9,z:1.7,w:18,d:3.8,c:'#475569',lb:'Pasillo Policial'}],
    walls:[[-.15,-5.5,.15,1.7,3.1,'#334155']],
    st:[
      {k:'bed',n:'Camastro de celda',x:-7.2,z:-3.6,w:2.2,d:1.4,h:.6,c:'#475569',sol:1},
      {k:'bench',n:'Mesa penitenciaria',i:'El Consorcio te paga $8 por armar regletas mientras reduces condena.',x:-3.2,z:-3.6,w:2.8,d:1,h:.95,c:'#334155',sol:1,o:()=>[['🔧 Trabajar 2h (-2h condena, +$8)',jailWork]]},
      {k:'grille',n:'Reja · Fianza y Llamadas',i:'Habla con el oficial de guardia para pagar fianza o llamar a un contacto.',x:-4.5,z:1.4,w:3.4,d:.7,h:1.05,c:'#334155',sol:1,o:()=>[
        [`Pagar fianza oficial ($${Math.max(35,S.fines||0)})`,payFines],
        [`Pagar «tarifa oficial» ($${Math.round(Math.max(25,(S.fines||40)*.6))})`,bribeStation],
        ['📞 Llamar a Lic. Vargas (abogado)',()=>bailContact('vargas')],
        ['📞 Llamar a Mikey (+$70 deuda)',()=>bailContact('mikey')],
        ['📞 Colecta vecinal de Barrio Sur (Honor ≥18)',()=>bailContact('barrio')]]},
      {k:'desk',n:'Depósito de Vehículos',i:'Retira tu moto o carro incautado pagando grúa y multa.',x:4.6,z:-3.2,w:3.2,d:1,h:1,c:'#1e3a8a',sol:1,o:()=>[
        ...(S.impound.moto?[['🛵 Retirar moto incautada ($45)',()=>unimpound('moto')]]:[]),
        ...(S.impound.car?[['🚘 Retirar carro incautado ($75)',()=>unimpound('car')]]:[]),
        ...(!S.impound.moto&&!S.impound.car?[['Consultar vehículos incautados',()=>'No tienes ningún vehículo en el depósito policial.']]:[])]},
      {k:'door',down:1,n:'Salir a Recepción',i:'Regresa a la recepción de la Comisaría.',x:5.2,z:5.15,w:1.3,d:.5,h:2.1,c:'#1e3a8a',sol:0,o:()=>[['Salir a la Comisaría',()=>{if(S.jail>0)return `Sigues bajo custodia (${S.jail}h restantes). Paga fianza, llama a un contacto o cumple condena en la mesa penitenciaria.`;exitFloor();return ''}]]}],
    npcs:[{n:'Preso Ramón',k:364,c:'#ea580c',x:-6.6,z:-.5,fx:1,d:'Ramón lleva dos días aquí por no pagar una multa de la AMET.',o:()=>[['Hablar con Ramón',()=>'Ramón se ríe sin ganas: «Me metieron aquí por no tener seguro en la moto. Si puedes, llama a Vargas o a tu barrio.»']]}]},
  clinica_p2:{id:'clinica_p2',n:'🏥 Clínica Consorcio · Emergencias',w:18,d:11,h:3.6,wc:'#f0fdfa',sp:[5.2,2.2],win:'#99f6e4',
    zones:[{x:-9,z:-5.5,w:11,d:7.3,c:'#e0f2fe',lb:'Sala de Emergencias'},{x:2,z:-5.5,w:7,d:7.3,c:'#f1f5f9',lb:'Caja y Seguros'},{x:-9,z:1.8,w:18,d:3.7,c:'#cbd5e1',lb:'Pasillo Clínico'}],
    walls:[[1.85,-5.5,2.15,1.8,3,'#99f6e4']],
    st:[
      {k:'bed',n:'Camilla 1 (Observación)',i:'Camilla estéril con monitor de signos vitales.',x:-6.6,z:-3.4,w:2.4,d:1.5,h:.72,c:'#0d9488',sol:1,o:()=>[[`Tratamiento completo $${S.ins>=S.d?8:p(55+(BLK?15:0))}`,treatClinic]]},
      {k:'bed',n:'Camilla 2',x:-3.2,z:-3.4,w:2.4,d:1.5,h:.72,c:'#0d9488',sol:1},
      {k:'bench',n:'Estación de Camilleros',i:'Turnos de 4h apoyando emergencias en la clínica.',x:-.2,z:-3.5,w:2.4,d:1,h:1,c:'#0284c7',sol:1,o:()=>[['🩺 Turno de camillero 4h (+$62)',workMedic]]},
      {k:'desk',n:'Caja de Facturación',i:'Paga facturas médicas o contrata el Seguro Médico Cero.',x:5.4,z:-3.3,w:3,d:1,h:1,c:'#0f766e',sol:1,o:()=>[
        [S.ins>=S.d?`Seguro activo hasta día ${S.ins}`:'Contratar Seguro Médico Cero ($45 / 7d)',buyIns],
        ...(S.medBill>0?[[`Pagar factura médica ($${S.medBill})`,payMedBill]]:[])]},
      {k:'door',down:1,n:'🚪 Puerta · Bajar a Admisión',i:'Regresa a la planta baja de la Clínica.',x:5.2,z:5.15,w:1.4,d:.5,h:2.1,c:'#0d9488',sol:0,o:()=>[['Bajar a Clínica Consorcio Cero',()=>{exitFloor();return ''}]]}],
    npcs:[{n:'Enfermero Luis',k:365,c:'#f8fafc',x:-1.8,z:-.4,fx:1,d:'Luis revisa una tabla de costos con cara de agotamiento.',o:()=>[['Hablar con Luis',()=>`Luis niega con la cabeza: «Aquí la consulta y el tratamiento cuestan $${p(55+(BLK?15:0))} sin seguro; con el Seguro Médico Cero, $8. Para golpes, Doña Milagros te atiende en Barrio Sur por $${p(12)}. Si es una fractura, ven acá.»`]]}]},
  ayuntamiento_p2:{id:'ayuntamiento_p2',n:'🏛️ Ayuntamiento · Despacho del Alcalde',w:18,d:11,h:3.8,wc:'#fef3c7',sp:[0,2.3],win:'#bae6fd',
    zones:[{x:-9,z:-5.5,w:10,d:7.2,c:'#7f1d1d',lb:'Despacho Alcalde'},{x:1,z:-5.5,w:8,d:7.2,c:'#e2e8f0',lb:'Licitaciones y Archivo'},{x:-9,z:1.7,w:18,d:3.8,c:'#d6c7a9',lb:'Galería de Retratos'}],
    walls:[[.85,-5.5,1.15,1.6,3.2,'#d9c5a0']],
    st:[
      {k:'desk',n:'Escritorio del Alcalde',i:'Banderas, placas de inauguración y sobres de «aportes de campaña».',x:-5,z:-3.5,w:3.2,d:1.1,h:1,c:'#78350f',sol:1,o:()=>[
        ['🤝 «Aporte de Campaña» ($120 · borra TODO expediente policial)',()=>mayorDeal('clean')],
        ['⚖️ Exigir agua y luz justa para Barrio Sur (Honor Barrio ≥20 o Prensa)',()=>mayorDeal('obra')],
        ...(S.st.muniDocs&&!S.st.muniSold?[['💼 Vender pruebas de desvíos al Alcalde (+$220 · silencio)',()=>mayorDeal('sell')]]:[])]},
      {k:'sofa',n:'Sillón de Visitas VIP',x:-1.6,z:-3.4,w:2,d:1,h:.5,c:'#991b1b',sol:1},
      {k:'chest',n:'Archivo de Licitaciones Amañadas',i:'Carpetas de obras fantasma, sobreprecios y desvíos de Cero-Agua.',x:5.4,z:-3.6,w:2.4,d:1,h:1.05,c:'#334155',sol:1,o:()=>[
        ...(!S.st.muniDocs?[['📸 Fotografiar pruebas de corrupción municipal',()=>{S.st.muniDocs=1;H('c',2);toast('📸 Pruebas municipales guardadas: llévalas a Sofía (Prensa) o negocia con el Alcalde.');return 'Fotografías cheques a empresas fantasma y desvíos del acueducto. Puedes entregárselas a Sofía, periodista (+$160, +20 Barrio) o vendérselas al Alcalde (+$220).'}]]:[['Ver estado de pruebas',()=>S.st.muniSold?'Ya decidiste el destino de las pruebas municipales.':'Tienes las fotos de corrupción municipal: llévalas a Sofía, periodista o negocia con Don Aurelio.']]),
        ['🗳️ Firmar acta de «obra fantasma» (+$140 · -12 Barrio)',()=>mayorDeal('kickback')]]},
      {k:'door',down:1,n:'🚪 Puerta · Bajar a Ventanilla Municipal',i:'Escalinata de mármol hacia planta baja.',x:0,z:5.15,w:1.5,d:.5,h:2.1,c:'#92400e',sol:0,o:()=>[['Bajar a Planta Baja del Ayuntamiento',()=>{exitFloor();return ''}]]}],
    npcs:[
      {n:'Escolta Municipal',k:368,c:'#0f172a',x:-1.2,z:2.6,fx:1,d:'El escolta vigila cada movimiento junto a la puerta del despacho con auricular táctico.',o:()=>[['Saludar al Escolta',()=>'Escolta Municipal mantiene la vista al frente: «Mantenga distancia prudente del escritorio del Señor Alcalde y diríjase a él de usted. Tres minutos máximo.»']]},
      {n:'Alcalde Don Aurelio',k:366,c:'#1e293b',x:-5,z:-1.6,fx:1,d:'Don Aurelio ajusta su corbata de seda bajo el aire acondicionado a 18 °C, ajeno a los apagones de la calle.',o:()=>[
        ['🎩 «Buenos días, Señor Alcalde» (trato formal · usted)',()=>{
          const evLine=(typeof DIALOGUE_WORLD!=='undefined'&&S.ev)?DIALOGUE_WORLD.eventReactionFor('Alcalde Don Aurelio',S.ev):'';
          const base=(S.hon.k>=15||S.hon.m>=20)
            ?'Don Aurelio asiente con sonrisa calculada desde su sillón: «Ah, me alegra recibir a alguien que entiende cómo se mueve República de Cero. Aquí arriba, con planta propia y presupuesto, uno ve el panorama completo. ¿Qué negocio nos trae hoy?»'
            :'Don Aurelio te mira por encima de los lentes sin levantarse: «Agradezco la cortesía. Mi agenda es apretada: hoy inauguramos la foto de un puente en Barrio Sur y luego tengo cena en Costa Dorada. Sea breve.»';
          return evLine?`${base}\n\n«${evLine}»`:base;
        }],
        ['😤 Tutearlo («Oye Aurelio, la gente en Barrio Sur está sin luz»)',()=>{
          if((S.hon.g||0)>=25){
            H('g',3);H('k',-4);
            return 'Don Aurelio frunce el ceño con frialdad: «Guarde ese tono, por favor. Sé que tiene respaldo en Barrio Sur, por eso no llamo a la escolta ahora mismo. Si quiere concesiones reales, hablemos en términos políticos.» (+3 Barrio, -4 Consorcio)';
          }
          H('k',-5);addR('Alcalde Don Aurelio',-6);
          if(typeof exitFloor==='function')exitFloor();
          return '🛑 Don Aurelio golpea el escritorio indignado: «¿Cómo se atreve a tutearme en mi despacho? ¡A mí se me trata de Señor Alcalde! ¡Escolta, acompañe a este ciudadano a la salida de inmediato!»\n\nLa Escolta Municipal te retira a la planta baja (-5 Consorcio).';
        }],
        ['🤝 «Aporte de Campaña» ($120 · limpia expediente)',()=>mayorDeal('clean')],
        ['⚖️ Exigir agua y luz para Barrio Sur',()=>mayorDeal('obra')]
      ]},
      {n:'Contratista Tapia',k:367,c:'#475569',x:4.4,z:-.9,fx:-1,d:'Tapia sostiene planos en blanco valorados en cuatro millones, con reloj de oro y cero preocupaciones por la canasta básica.',o:()=>[['🎩 Tratar de usted al Ingeniero Tapia',()=>'Tapia sonríe con cinismo elegante: «¿Asfalto duradero? No, estimado: el negocio del Estado no es resolver el bache, sino presupuestarlo tres veces al año. Nosotros no sufrimos las calles, nosotros las facturamos.»'],['🗳️ Firmar obra fantasma (+$140)',()=>mayorDeal('kickback')]]}]},
  torres_sur:{id:'torres_sur',n:'🏢 Torres del Sur · Pasillo de Apartamentos',w:18,d:10,h:3.4,wc:'#e2e8f0',sp:[0,2.4],win:'#cbd5e1',
    zones:[{x:-9,z:-5,w:6,d:6.2,c:'#fde68a',lb:'Apto 101 · Luis'},{x:-3,z:-5,w:6,d:6.2,c:'#bae6fd',lb:'Apto 102 · Elena'},{x:3,z:-5,w:6,d:6.2,c:'#dcfce7',lb:'Apto 103 · Alquiler'},{x:-9,z:1.2,w:18,d:3.8,c:'#cbd5e1',lb:'Pasillo Común'}],
    walls:[
      [-3.1,-5,-2.9,1.3,2.8,'#94a3b8'],[2.9,-5,3.1,1.3,2.8,'#94a3b8'],
      [-9,1.05,-6.65,1.3,2.8,'#94a3b8'],[-5.35,1.05,-2.9,1.3,2.8,'#94a3b8'],
      [-2.9,1.05,-0.65,1.3,2.8,'#94a3b8'],[0.65,1.05,3.1,1.3,2.8,'#94a3b8'],
      [3.1,1.05,5.35,1.3,2.8,'#94a3b8'],[6.65,1.05,9,1.3,2.8,'#94a3b8']
    ],
    st:[
      {k:'bed',n:'Cama Apto 101',i:'Cama del apartamento 101.',x:-6,z:-2.2,w:2.2,d:1.5,h:.68,c:'#2563eb',sol:1},
      {k:'bed',n:'Cama Apto 102',i:'Cama del apartamento 102.',x:0,z:-2.2,w:2.2,d:1.5,h:.68,c:'#0f766e',sol:1},
      {k:'door',n:'🚪 Apto 101 (Panadero Don Luis)',i:'Vivienda privada del Panadero Don Luis.',x:-6,z:1.2,w:1.3,d:.6,h:2.1,c:'#b45309',sol:0,o:()=>[['🚪 Tocar puerta Apto 101',()=>R('Panadero Don Luis')>=10?'Don Luis te invita un café y conversan sobre el barrio (+5 energía).':'Don Luis responde desde adentro: «Ahora estoy descansando, nos vemos en la panadería.»']]},
      {k:'door',n:'🚪 Apto 102 (Elena, recepción)',i:'Vivienda privada de Elena.',x:0,z:1.2,w:1.3,d:.6,h:2.1,c:'#0284c7',sol:0,o:()=>[['🚪 Tocar puerta Apto 102',()=>R('Elena, recepción')>=12?'Elena te recibe brevemente y comparte consejos sobre empleos en Distrito Central.':'Nadie abre en el Apto 102 (requiere confianza con Elena).']]},
      {k:'bed',n:'🛏️ Apto 103 (Disponible · $95/7d)',i:'Apartamento independiente en Barrio Sur con cama y cocina.',x:6,z:-2.2,w:2.2,d:1.5,h:.68,c:'#059669',sol:1,o:()=>[S.st.torresRent>=S.d?['🛌 Dormir en Apto 103',()=>sleepHome('cuarto_p2')]:['🔑 Alquilar Apto 103 ($95 / 7 días)',()=>{if(S.m<95)return 'Necesitas $95 para alquilar el Apto 103.';S.m-=95;S.st.torresRent=Math.max(S.st.torresRent||0,S.d)+7;return `✅ Alquilaste Apto 103 en Torres del Sur hasta el día ${S.st.torresRent}.`}]]},
      {k:'door',down:1,n:'🚪 Puerta · Bajar al Lobby',i:'Escaleras hacia la entrada de Torres del Sur.',x:0,z:4.65,w:1.4,d:.5,h:2.1,c:'#475569',sol:0,o:()=>[['🚪 Bajar al Lobby',()=>{exitFloor();return ''}]]}],
    npcs:[{n:'Administradora Lucía',k:368,c:'#64748b',x:-7.2,z:2.5,fx:1,d:'Lucía revisa los contratos de alquiler de Torres del Sur.',o:()=>[['Hablar con Lucía',()=>'Lucía: «Aquí cada inquilino tiene su apartamento y privacidad. El Apto 103 está disponible por $95 a la semana.»']]}]},
  casa_carmen:{id:'casa_carmen',n:'🏡 Casa de Doña Carmen · Barrio Sur',w:12,d:8,h:3.2,wc:'#ffedd5',sp:[0,2.1],win:'#fde68a',
    zones:[{x:-6,z:-4,w:6,d:8,c:'#fed7aa',lb:'Sala'},{x:0,z:-4,w:6,d:8,c:'#fef3c7',lb:'Cocina de Carmen'}],walls:[],
    st:[
      {k:'bed',n:'Cama de hogar familiar',i:'Cama de la vivienda de Doña Carmen.',x:-4.8,z:-3.1,w:2.0,d:1.4,h:.65,c:'#be123c',sol:1},
      {k:'sofa',n:'Sofá de Doña Carmen',x:-3.2,z:-1.5,w:2.2,d:1.0,h:.55,c:'#ea580c',sol:1},
      {k:'table',n:'Mesa con café colado',i:'Doña Carmen siempre tiene café recién hecho para sus amigos.',x:2.6,z:-1.8,w:1.6,d:1.0,h:.78,c:'#92400e',sol:1,o:()=>[['☕ Aceptar tacita de café (+15 energía)',()=>{S.e=Math.min(100,S.e+15);adv(10);return 'Doña Carmen te sirve un cafecito colado bien bueno (+15 energía).'}]]},
      {k:'door',down:1,n:'Salir a Barrio Sur',x:0,z:3.65,w:1.4,d:.5,h:2.1,c:'#7f5539',sol:0,o:()=>[['🚪 Salir a la calle',()=>{exitFloor();return ''}]]}],
    npcs:[{n:'Vecina Carmen',k:369,c:'#f97316',x:-1.2,z:-.8,fx:1,d:'Doña Carmen te recibe con una sonrisa.',o:()=>[['Conversar con Doña Carmen',()=>{addR('Vecina Carmen',2);return 'Doña Carmen: «Esta es tu casa también cuando necesites un consejo, muchacho.»'}]]}]},
  cine_sala:{id:'cine_sala',n:'🎬 Sala de Proyección · Cine-Teatro Cero',w:16,d:14,h:4.4,wc:'#1e1b4b',sp:[0,5.2],win:'#312e81',
    zones:[
      {x:-8,z:-7,w:16,d:3,c:'#0f172a',lb:'Pantalla y Escenario'},
      {x:-8,z:-4,w:16,d:8,c:'#312e81',lb:'Platea y Butacas'},
      {x:-8,z:4,w:16,d:3,c:'#1e293b',lb:'Cabina de Proyección'}
    ],
    walls:[[-8,3.9,-1.8,4.15,2.6,'#334155'],[1.8,3.9,8,4.15,2.6,'#334155']],
    st:[
      {k:'tv',screenMedia:'cinema',n:'Pantalla de Cine',i:'Pantalla panorámica de proyección caribeña.',x:0,z:-6.2,w:7.6,d:.45,h:3.1,c:'#e2e8f0',sol:1,o:()=>[['🎬 Disfrutar la función ($14 · +32 energía)',()=>{const c=p(14);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;S.e=Math.min(100,S.e+32);S.hp=Math.min(100,S.hp+10);adv(110);return 'Disfrutas la película en pantalla grande (+32 energía, +10 salud).'}]]},
      {k:'sofa',n:'Butacas Fila A (Izquierda)',x:-4.4,z:-2.2,w:3.4,d:.9,h:.85,c:'#991b1b',sol:1},
      {k:'sofa',n:'Butacas Fila A (Derecha)',x:4.4,z:-2.2,w:3.4,d:.9,h:.85,c:'#991b1b',sol:1},
      {k:'sofa',n:'Butacas Fila B (Izquierda)',x:-4.4,z:0,w:3.4,d:.9,h:.85,c:'#991b1b',sol:1},
      {k:'sofa',n:'Butacas Fila B (Derecha)',x:4.4,z:0,w:3.4,d:.9,h:.85,c:'#991b1b',sol:1},
      {k:'sofa',n:'Butacas Fila C (Izquierda)',x:-4.4,z:2.2,w:3.4,d:.9,h:.85,c:'#991b1b',sol:1},
      {k:'sofa',n:'Butacas Fila C (Derecha)',x:4.4,z:2.2,w:3.4,d:.9,h:.85,c:'#991b1b',sol:1},
      {k:'desk',n:'Consola de Proyección',i:'Proyector digital y controles de sonido de la sala.',x:-5.4,z:5.6,w:2.2,d:.9,h:1.05,c:'#475569',sol:1},
      {k:'door',down:1,n:'🚪 Puerta · Salir al Vestíbulo',x:0,z:6.65,w:1.5,d:.5,h:2.1,c:'#4c1d95',sol:0,o:()=>[['🚪 Volver al Vestíbulo',()=>{exitFloor();return ''}]]}],
    npcs:[]}
};
function enterFloor(id,forceBypass){
  const fl=FLOORS[id];if(!fl)return;
  if(id&&String(id).startsWith('proc_')){
    fl.sp=[0,(Number(fl.d)||10)/2-1.2];
  }
  if(!Array.isArray(fl.npcs))fl.npcs=[];
  if(!Array.isArray(fl.zones)||fl.zones.length===0){
    const w=Number(fl.w)||12,d=Number(fl.d)||10;
    fl.zones=[
      {x:-w/2,z:-d/2,w:w/2,d:d,c:'#d6a77a',lb:'Dormitorio'},
      {x:0,z:-d/2,w:w/2,d:d,c:'#cbd5e1',lb:'Sala'},
      {x:-w/2,z:0,w:w,d:d/2,c:'#bae6fd',lb:'Servicios'}
    ];
  }
  if(!forceBypass&&typeof PHYS!=='undefined'){
    const chk=PHYS.checkRestrictedFloor(id);
    if(!chk.allowed){PHYS.openRestrictedDlg(id,chk);return}
  }
  closeDlg();retPos={x:pl.x,z:pl.z};upFloor=fl;pl.x=fl.sp[0];pl.z=fl.sp[1];draw.cx=pl.x;draw.cz=pl.z;fadeA=1;if(typeof AUDIO!=='undefined')AUDIO.play('door_open');toast(`📍 ${fl.n}`)
}
function exitFloor(){if(!upFloor)return;if(upFloor.id==='comisaria_p2'&&S.jail>0){toast(`🚔 Sigues bajo custodia (${S.jail}h restantes).`);return}const fromHomeRoom=upFloor.id==='casa_bano'||upFloor.id==='casa_extra';closeDlg();upFloor=null;if(retPos){pl.x=retPos.x;pl.z=retPos.z;draw.cx=pl.x;draw.cz=pl.z;retPos=null}if(fromHomeRoom)homeExitCooldown=tm+1.2;fadeA=1;if(typeof AUDIO!=='undefined')AUDIO.play('door_close')}
function colFloor(q,R=.38){const fl=upFloor,hw=fl.w/2-.25,hd=fl.d/2-.25;
  const walls=fl.id==='comisaria_p2'&&S.jail>0?fl.walls.concat([[-9,1.55,.15,1.85,3.1,'#1e293b']]):fl.walls;
  for(const w of walls){const nx=clamp(q.x,w[0],w[2]),nz=clamp(q.z,w[1],w[3]),dx=q.x-nx,dz=q.z-nz,l=Math.hypot(dx,dz);if(l<R){if(l>1e-4){q.x+=dx/l*(R-l);q.z+=dz/l*(R-l)}else q.z=w[3]+R}}
  for(const s of fl.st.concat(typeof HOME!=='undefined'?HOME.floorObjects(fl.id):[])){if(!s.sol)continue;const a=s.x-s.w/2,b=s.k==='stairs'&&!s.rot?s.z+s.d/2-.08:s.z-s.d/2,c=s.x+s.w/2,d=s.z+s.d/2,nx=clamp(q.x,a,c),nz=clamp(q.z,b,d),dx=q.x-nx,dz=q.z-nz,l=Math.hypot(dx,dz);if(l<R){if(l>1e-4){q.x+=dx/l*(R-l);q.z+=dz/l*(R-l)}else q.z=d+R}}
  q.x=clamp(q.x,-hw+R,hw-R);q.z=clamp(q.z,-hd+R,hd-R);
  if(fl.id==='comisaria_p2'&&S.jail>0){q.x=clamp(q.x,-hw+R,-.35);q.z=clamp(q.z,-hd+R,1.02)}}
function startPortRun(){if(S.task)return 'Ya tienes un encargo activo. Revisa 📱.';const dests=[{n:'Torre Consorcio Cero',x:-15,z:-83.5},{n:'Hotel Sol Dorado',x:60,z:-84.5},{n:'Colmado de Rosa',x:-13,z:-5.8}],d=dests[Math.random()*dests.length|0],pay=Math.round((48+(S.moto||S.car?12:0))*(S.ev==='huelga'?1.5:1));S.task={k:'taxi',t:`Carga portuaria a ${d.n}`,to:null,destN:d.n,x:d.x,z:d.z,pay,d:`Transporta el manifiesto del puerto hasta ${d.n}. Paga $${pay}.`};toast(`📦 Carga del puerto hacia ${d.n}`);return `Te entregan la guía de carga hacia ${d.n}. Al llegar cobras $${pay}.`}
function findNpc(name){return NP.concat(AM).find(o=>o.n===name)||null}
function taskPos(){if(!S.task)return null;if(S.task.to){const o=findNpc(S.task.to);if(o)return pp(o)}return S.task.x!==undefined?[S.task.x,S.task.z]:null}
function startDeliv(){if(S.task)return 'Ya tienes un encargo activo. Revisa tu teléfono 📱.';const pool=[AM[2],AM[3],AM[10],NP[4],AM[0]].filter(o=>o&&o.vis);if(!pool.length)return 'Ahora mismo casi todos duermen. Vuelve mañana.';const dest=pool[Math.random()*pool.length|0],pay=Math.round((18+Math.random()*8)*(S.ev==='huelga'?1.5:1));S.task={k:'deliv',t:`Reparto a ${dest.n}`,to:dest.n,from:'Doña Rosa',pay,d:`Lleva la funda del colmado a ${dest.n}. Paga $${pay}.`};toast(`📦 Nuevo encargo: lleva compra a ${dest.n}`);return `Rosa te pasa una funda pesada: «Llévasela a ${dest.n}. Te doy $${pay} cuando se la entregues.»`}
function startParts(){if(S.task)return 'Ya tienes un encargo activo. Revisa tu teléfono 📱.';const pay=Math.round(28*(S.ev==='huelga'?1.5:1));S.task={k:'parts1',t:'Buscar repuesto donde Yeyo',to:'Yeyo, ambulante',from:'Chino, mecánico',pay,d:`Encuentra a Yeyo en la calle, recoge la bujía y tráela a Chino ($${pay}).`};toast('🔧 Busca a Yeyo para recoger el repuesto de Chino');return `Chino se limpia las manos: «Búscame a Yeyo en su ruta, pídele la bujía y tráemela. Te pago $${pay}.»`}
function startTaxi(){if(S.task)return 'Ya tienes un encargo activo. Revisa tu teléfono 📱.';const pts=[{n:'Banca de Lotería',x:13,z:-21},{n:'Colmado El Nuevo',x:-12,z:-18.8},{n:'Ducha pública',x:13,z:14.8},{n:'Café Cristal (Ciudad)',x:-15,z:-60},{n:'Cantina del Muelle (Puerto)',x:61,z:-8},{n:'Bar Playa Oasis (Playa)',x:84,z:-60},{n:'Supermercado Lomas Express (Lomas)',x:-72,z:-7.5},{n:'Finca Don Tobías (Valle Verde)',x:-72,z:-61.5},{n:'Terminal Regional Norte',x:-12,z:-137.5},{n:'Eco-Resort Bahía Esmeralda',x:64,z:-137.5},{n:'Colmado El Ensanche (Sur)',x:-12,z:74.5},{n:'Fábrica CeroTex (Ind. Sur)',x:64,z:74.5}],d=pts[Math.random()*pts.length|0],distId=distAt(d.x,d.z),far=distId!=='barrio',isExp=!['barrio','ciudad','puerto','playa'].includes(distId),hasV=S.moto||S.car,pay=Math.round(((hasV?34:24)+(far?22:0)+(isExp?16:0))*(S.ev==='huelga'?2:1));S.task={k:'taxi',t:`Carrera a ${d.n}`,to:null,destN:d.n,x:d.x,z:d.z,pay,d:`Lleva el envío/pasajero hasta ${d.n}. Paga $${pay}${S.ev==='huelga'?' (¡tarifa doble por huelga!)':''}.`};toast(`🛵 Carrera aceptada: ve hasta ${d.n}`);return `Te pasan un paquete urgente para ${d.n}. Paga $${pay}${S.ev==='huelga'?' (tarifa doble por la huelga de transporte)':''}.`}
function startDrop(forced){if(S.task&&!forced)return 'Ya tienes un encargo activo. Revisa tu teléfono 📱.';const pay=forced?25:65;S.task={k:'drop',t:'Paquete al Callejón Norte',to:'El Flaco',from:'Mikey',pay,forced:!!forced,d:`Entrega el paquete discreto a El Flaco en el callejón norte.${forced?' Cubre tu cuota del viernes +$25.':` Paga $${pay}.`}`};toast('💼 Encargo de Mikey: busca a El Flaco en el callejón norte');return forced?'Mikey te mete una bolsa en las manos: «Llévale esto a El Flaco en el callejón norte y quedamos a mano esta semana.»':'Mikey baja la voz: «Llévale este paquete a El Flaco en el callejón norte sin hacer preguntas. Son $65.»'}
function taskOpts(name){const tk=S.task;if(!tk)return[];
if(tk.k==='deliv'&&tk.to===name)return[[`📦 Entregar compra de Rosa (+$${tk.pay})`,()=>{S.m+=tk.pay;S.e=Math.max(0,S.e-6);S.gigs++;addR('Doña Rosa',5);addR(name,6);H('m',3);H('g',2);S.task=null;anm(pl,'wave',1.2);news(`Entregaste una compra a ${name}.`);checkCh();return `${name} recibe la funda feliz: «¡Gracias, mano! Toma tus $${tk.pay} y dile a Rosa que todo llegó bien.»`}]];
if(tk.k==='parts1'&&tk.to===name)return[['🔧 Recoger repuesto para Chino',()=>{tk.k='parts2';tk.t='Llevar repuesto a Chino';tk.to='Chino, mecánico';tk.d=`Devuelve la bujía a Chino en el taller o donde esté ($${tk.pay}).`;addR('Yeyo, ambulante',3);toast('🔧 Repuesto recogido: llévaselo a Chino');return 'Yeyo saca una cajita grasosa: «Dile a Chino que esto es calidad de exportación... bueno, casi.»'}]];
if(tk.k==='parts2'&&tk.to===name)return[[`🔧 Entregar repuesto (+$${tk.pay})`,()=>{S.m+=tk.pay;S.e=Math.max(0,S.e-8);S.gigs++;addR('Chino, mecánico',6);H('g',3);H('m',2);S.task=null;anm(pl,'cheer',1.5);news('Ayudaste en el taller de Chino con los repuestos.');checkCh();return `Chino revisa la pieza: «¡Nítido! Toma tus $${tk.pay}, así sí se trabaja.»`}]];
if(tk.k==='med'&&tk.to===name)return[[`🌿 Entregar medicina de Doña Milagros (+$${tk.pay})`,()=>{S.m+=tk.pay;S.e=Math.max(0,S.e-5);S.gigs++;addR('Doña Milagros',5);addR(name,6);H('g',4);S.task=null;anm(pl,'wave',1.2);news(`Entregaste medicinas comunitarias a ${name}.`);checkCh();return `${name} recibe el frasco aliviado: «¡Dios te bendiga! Toma $${tk.pay} y dale las gracias a Milagros.»`}]];
if(tk.k==='drop'&&tk.to===name)return[[`💼 Entregar paquete de Mikey (+$${tk.pay})`,()=>{S.e=Math.max(0,S.e-8);S.m+=tk.pay;S.gigs++;H('c',8);H('p',-4);H('g',-2);addR('Mikey',6);addR(name,4);if(tk.forced){S.paidW+=40;S.friDone=1}S.task=null;const risk=S.ev==='redada'?.5:.22;checkCh();if(Math.random()<risk){addCrime(2,'Transporte ilegal en redada',45,true);return `Entregas el paquete (+$${tk.pay}), pero una patrulla te fichó al doblar la esquina. ¡Corre o escóndete!`}news('Alguien anda moviendo paquetes en el callejón norte.');return `El Flaco asiente en silencio y guarda el paquete. +$${tk.pay}. La calle te respeta más.`}]];
return[]}
const RUM=[
  'Subieron el ITBIS-Cero al 22% y ahora quieren cobrar impuesto hasta por tener inversor.',
  'El Alcalde inauguró ayer un puente que todavía no tiene ni planos, pero la foto quedó nítida.',
  'Dicen en la tele que tenemos 24 horas de luz... ¡24 horas a la semana será!',
  'Me llegó el recibo de luz al doble este mes y pasamos cuatro días completos a oscuras.',
  'En el Ayuntamiento hay 400 botellas cobrando sueldo de ingeniero y ni un bombillo en la calle.',
  'Pusieron un peaje nuevo disque para tapar los hoyos... y lo único nuevo es la caseta del peaje.',
  'La policía cobra «tarifa oficial» por mirar a otro lado, pero si no tienes cédula te trancan.',
  'El agua llega los martes a las 3 de la mañana y si no tienes tinaco te quedas seco.',
  'Anunciaron reforma fiscal «para el pueblo» y al otro día subió el plátano, el gas y el pasaje.',
  'Mi primo trabaja en el puerto: paga poco, descuenta el uniforme y le deben dos quincenas.',
  'El alquiler sube más rápido que los rumores y los sueldos siguen congelados desde 2035.',
  'En Costa Dorada un café cuesta lo que aquí cuesta hacer la compra de tres días.'
];
const RUM_DIST={
  barrio:['Los menores del callejón están tirando dembow con un radio a ver si se pegan y salen del barrio.','En la cancha de básquet siempre se arma un 2 pa 2 caliente por las tardes.','Si no fuera por el fiado de Doña Rosa y la Cooperativa, aquí nos comía el Consorcio.'],
  ciudad:['Aquí todo es corbata y edificio de cristal, pero si te atrasas un día el banco te traga.','El metro y las torres nunca se quedan sin luz; los apagones son exportación exclusiva pa Barrio Sur.','Escuché que en el Ayuntamiento están cobrando comisiones por asfaltar la misma calle tres veces.'],
  puerto:['Los contenedores de noche salen sin sello aduanal directo a las empresas del Consorcio.','El humo de la chimenea enferma a los obreros y la clínica privada nos cobra hasta el aire.','La Ferretería del Muelle y la Cantina son lo único que mantiene vivo este puerto.'],
  playa:[()=>`Los turistas pagan $${p(8)} por un coco frío mientras a las camareras les descuentan hasta el agua fría.`,'Hoy hay coro duro en la arena con música y fría, ¡pásate a compartir!','Desvían el agua de Barrio Sur para llenar las piscinas del hotel y las fuentes del malecón.']
};
function rumor(n){const p0=pp(n),di=distAt(p0[0],p0[1]),a=RUM.concat((RUM_DIST[di]||[]).map(line=>typeof line==='function'?line():line));if(S.eco&&S.eco.rumors&&S.eco.rumors.length)a.push(S.eco.rumors[0]);if(S.y<25)return `${n.n} se aparta un poco: «Mano, sin ofender... pasa por la ducha pública.»`;if(n.L){if(n.L.h<30)a.push('Tengo un hambre que no veo y todo está carísimo con el nuevo impuesto.');if(n.L.d>100)a.push(`Le debo $${Math.round(n.L.d)} a Mikey y no tengo cómo pagar.`);if(n.L.m>150)a.push('Hoy resolví bien, mano, antes de que el Consorcio invente otro cobro.');if(n.L.hp<50)a.push('Me siento mal, mano, y en la clínica cobran un ojo de la cara.');if(n.L.e<25)a.push('Llevo días sin dormir bien por el calor y los apagones.')}if(R(n.n)>=20)a.push('Contigo se puede contar, mano. Aquí en el barrio eso vale oro.');if(S.hon.c>10)a.push('Dicen que andas haciendo recados pesados para los muchachos.');if(S.hon.m>10)a.push('Los comerciantes hablan bien de ti; dicen que eres gente seria.');if(S.hon.g>10)a.push('Todo el mundo dice que eres buena gente en esta isla.');if(S.hon.g<-5)a.push('Dicen por ahí que no se puede confiar en ti.');const filt=a.filter(x=>x!==n._lastRum);const pick=(filt.length?filt:a)[Math.floor(Math.random()*(filt.length?filt.length:a.length))];n._lastRum=pick;return `${n.n} (${relTag(R(n.n))}): «${pick}»`}
function gen(n){return taskOpts(n.n).concat([
  ...(typeof MD!=='undefined'?MD.npcOpts(n):[]),
  ...(typeof HUELLA!=='undefined'?HUELLA.mentorOpts(n):[]),
  ...(typeof keyNpcBenefitsFor==='function'&&keyNpcBenefitsFor(n.n).length?[[`🎁 Beneficios de confianza (${keyNpcBenefitsFor(n.n).filter(b=>R(n.n)>=b.minRel).length}/${keyNpcBenefitsFor(n.n).length})`,()=>{npcBenefitsDlg(n);return ''}]] : []),
  ...(S.social&&S.social.favor&&S.social.favor.who===n.n?[[`📞 Completar favor personal (+$${S.social.favor.pay}, +12 confianza)`,()=>completeFavor(n)]]:[]),
  ...(isEnemy(n.n)?[['🕊️ Disculparte y hacer las paces ($25 · quita enemistad)',()=>{if(S.m<25)return 'Necesitas $25 para compensar el daño.';S.m-=25;addR(n.n,22);return `${n.n} acepta tus disculpas a regañadientes. Ya no son enemigos.`}]]:[]),
  ...(R(n.n)>=35&&!isAlly(n.n)&&!isEnemy(n.n)?[['🤝 Hacerse Pana / Aliado (descuentos, avisos redada, apoyo CQC)',()=>makeAlly(n)]]:[]),
  ...(R(n.n)>=50&&S.social&&S.social.partner!==n.n&&!isEnemy(n.n)?[['❤️ Proponer ser Pareja',()=>proposePartner(n)]]:[]),
  ...(R(n.n)>=22&&!isEnemy(n.n)?[[S.social&&S.social.partner===n.n?'❤️ Salir en Cita Romántica ($15 · +25 energía, +15 salud)':'🍻 Salir a pasar el rato ($15 · +25 energía, +8 confianza)',()=>dateNpc(n)]]:[]),
  ['Saludar',()=>{anm(pl,'wave',1.5);anm(n,'wave',1.5);if(S.y<25)return `${n.n} te saluda de lejos: «¡Ey! Date un bañito cuando puedas, mano.»`;if(S.met[n.n]){addR(n.n,1);if(typeof LIFE!=='undefined')LIFE.adjustRel(n.n,'Jugador',{know:2,aff:1});return `${n.n} (${relTag(R(n.n))}) te saluda con una sonrisa.`}S.met[n.n]=1;addR(n.n,4);H('g',1);if(typeof LIFE!=='undefined'){LIFE.adjustRel(n.n,'Jugador',{know:8,aff:4});LIFE.revealClue(n.n,8,'saludo')}return `Te presentas. ${n.n} te mira con curiosidad. +Confianza`}],['Hablar',()=>typeof LIFE!=='undefined'?LIFE.converse(n):rumor(n)],...(typeof NPC_MIND!=='undefined'?[['👁️ Estado de visión / cámaras',()=>NPC_MIND.formatPerception(n)]]:[]),...(typeof LIFE!=='undefined'?[['👤 Ver perfil digital (CeroRed)',()=>{LIFE.openSocialApp('perfil',n.n);return ''}],['💬 Escribir por Cero-Chat',()=>{LIFE.ensureThread('dm_'+n.n,n.n,false,[n.n]);LIFE.openChatApp('dm_'+n.n);return ''}]]:[]),...(/Lil Jey|Yei-B|DJ Menor/i.test(n.n)?[['🎤 Tirar freestyle con el coro y apoyar ($5 · +10 Barrio, +15 energía)',()=>{if(S.m<5)return 'Necesitas $5 para apoyar las pilas del radio.';S.m-=5;S.e=Math.min(100,S.e+15);H('g',10);addR(n.n,12);anm(pl,'cheer',2);anm(n,'cheer',2);shout(n,'¡Eeeeey! ¡Esa rima partió el bloque!',3);return `${n.n} sube el volumen del radio: «¡Duro, mano! Con este dembow salimos de Barrio Sur y ponemos a sonar República de Cero.»`}]] : []),['Ayudar (cargar cajas)',()=>{if(S.e<15)return 'Estás agotado.';return timedJob('Cargando cajas',30,()=>{S.e=Math.max(0,S.e-10);S.m+=6;addR(n.n,5);H('g',2);H('m',1);if(typeof LIFE!=='undefined')LIFE.onPlayerAction('help',n.n,`Ayudaste a ${n.n} cargando cajas.`);news(`Alguien ayudó a ${n.n}.`);return `Ayudas con unas cajas. Propina $6. ${n.n} te toma más confianza.`})}],...(/Wilkin/i.test(n.n)?[[`🍔 Comprar Chimi callejero $${p(7)} (+36 hambre)`,()=>buy(7,'h',36,'Pan tibio con repollo, salsa rosa y carne bien sazonada. Gloria de Barrio Sur.')],[`Para llevar: Chimi callejero $${p(7)}`,()=>buyItemAtPrice('chimi',p(7))]]:[]),...(/Don Pancho|Nando|El Flaco|Pelao/i.test(n.n)?[['🎲 Apostar en Dados Callejeros (7-11)',()=>{diceDlg(n.n);return ''}]]:[]),...(/Yeyo|Pelao/i.test(n.n)?[['🥤 Jugar 3 Vasitos Callejeros (Trileros)',()=>{cupsDlg(10);return ''}]]:[]),...(!n.clerk&&n.t!=='dog'?[['🤏 Bolsillear (sigilo)',()=>pickpocket(n)]]:[]),...(!n.clerk&&n.t!=='dog'&&(n.rich||/Turista|Ejecutiva|Lic\.|Vargas/i.test(n.n))?[['🎭 Intentar estafa callejera',()=>scamNpc(n)]]:[]),['Amenazar',()=>{anm(pl,'punch',1.2);anm(n,'hit',1.6);addR(n.n,-18);H('g',-5);H('c',2);if(typeof LIFE!=='undefined')LIFE.onPlayerAction('threat',n.n,`Amenazaste a ${n.n} en la calle.`);return `${n.n} retrocede. Esto se va a saber.`}],['Pelear',()=>{if(typeof LIFE!=='undefined')LIFE.onPlayerAction('fight',n.n,`Peleaste públicamente con ${n.n}.`);return fight(n)}],['Dar $10',()=>{if(!n.L)return 'No lo aceptan.';if(S.m<10)return 'No tienes $10.';S.m-=10;n.L.m+=10;addR(n.n,10);H('g',3);if(typeof LIFE!=='undefined')LIFE.onPlayerAction('gift',n.n,`Le regalaste $10 a ${n.n} cuando los necesitaba.`);return `${n.n} te lo agradece de corazón. +Mucha confianza.`}]])}
const npcOptionsWithItemTransfers=gen;
function npcHelpOptions(n){
  if(!n||!n.L||n.t==='dog')return [];
  const L=n.L,done=S.st.npcHelpDays||(S.st.npcHelpDays={});
  if(done[n.n]===S.d)return [];
  let kind,label,pay=0,energy=0;
  if(L.thirst<30&&S.inv.includes('agua')){kind='agua';label='Ayudar: compartir agua';}
  else if(L.h<30&&S.inv.some(id=>ITEMS[id]&&ITEMS[id].food)){kind='comida';label='Ayudar: compartir comida';}
  else if(L.hp<45&&S.inv.includes('botiquin')){kind='salud';label='Ayudar: usar botiquín';}
  else if(n.clerk&&L.e<40){kind='turno';label='Ayudar: cubrir un rato el mostrador';pay=8;energy=10;}
  else return [];
  return [[label,()=>{
    if(done[n.n]===S.d)return `Ya ayudaste a ${n.n} hoy.`;
    if(energy&&S.e<energy)return 'Estás demasiado cansado para ayudar.';
    if(kind==='agua'||kind==='salud'){const id=kind==='agua'?'agua':'botiquin',index=S.inv.indexOf(id);if(index<0)return `Necesitas ${id}.`;S.inv.splice(index,1);if(kind==='agua')L.thirst=Math.min(100,L.thirst+45);else L.hp=Math.min(100,L.hp+35);}
    if(kind==='comida'){const index=S.inv.findIndex(id=>ITEMS[id]&&ITEMS[id].food);if(index<0)return 'Necesitas comida para compartir.';S.inv.splice(index,1);L.h=Math.min(100,L.h+40);}
    const finish=()=>{
    if(kind==='turno'){S.e-=energy;L.e=Math.min(100,L.e+25);S.m+=pay;}
    done[n.n]=S.d;addR(n.n,5);H('g',2);
    if(typeof LIFE!=='undefined')LIFE.onPlayerAction('help',n.n,`Ayudaste a ${n.n}: ${kind}.`);
    return `Ayudaste a ${n.n}${pay?` y recibiste $${pay}`:''}.`;
    };
    return kind==='turno'?timedJob('Cubriendo mostrador',30,finish,n.n):finish();
  }]];
}
function openNpcChoiceList(npc,title,choices,emptyMessage){
  const back=()=>{show(npc);return ''};
  const options=choices.length?choices.concat([['← Volver',back,'cls']]):[['← Volver',()=>emptyMessage,'cls']];
  show({n:npc.n,pts:npc.pts,x:npc.x,z:npc.z,_pieNav:1,o:()=>options},title);
}
function isNpcDialogueBlocked(n,intent){
  if(!n)return {blocked:false,reply:''};
  if(typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.validateDialogueContext==='function'){
    const res=DIALOGUE_WORLD.validateDialogueContext(n,{intent:intent||'casual'});
    if(!res.ok)return {blocked:true,reason:res.reason,inBathroom:!!res.inBathroom,reply:res.reply};
  }
  const fid=String(n.floorId||n.interiorId||'').toLowerCase();
  const act=String(n.sAct||(n.L&&n.L.gl&&n.L.gl.act)||'').toLowerCase();
  const curF=String((typeof upFloor!=='undefined'&&upFloor&&upFloor.id)||(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id)||'').toLowerCase();
  if(/bano|baño|restroom|toilet|ducha/.test(fid)||/bano|baño|restroom|toilet|ducha/.test(curF)||act==='toilet'||act==='shower'){
    return {blocked:true,reason:'in_bathroom',inBathroom:true,reply:`${n.n} niega incómodo/a: «Ahora mismo estoy en el baño. Hablamos afuera cuando salga.»`};
  }
  if(typeof tm==='number'&&n._raidShockUntil&&tm<n._raidShockUntil&&(intent==='commercial'||intent==='training')){
    return {blocked:true,reason:'raid_shock',inBathroom:false,reply:`${n.n} todavía está nervioso/a por el asalto y no está atendiendo ahora mismo.`};
  }
  return {blocked:false,reply:''};
}
gen=function(n){
  const ctxGate=isNpcDialogueBlocked(n,'casual');
  if(ctxGate.blocked&&ctxGate.inBathroom){
    return [['💬 Disculparme y esperar afuera',()=>ctxGate.reply]];
  }
  const commercialGate=isNpcDialogueBlocked(n,'commercial');
  const options=npcOptionsWithItemTransfers(n).filter(([label])=>{
    if(label==='Ayudar (cargar cajas)')return false;
    if(commercialGate.blocked&&/inventario|mentor|enseñ|formaci|trabajo|encargo|fiado|comprar/i.test(String(label||'')))return false;
    return true;
  });
  const crimeMemory=S.npcMind?.agents?.[n.n];
  const recognizesRobber=()=>!S.mask&&crimeMemory?.lastRobbery?.masked===false;
  if(crimeMemory?.lastRobbery||crimeMemory?.bankRobberyDay){
    options.unshift(['🚨 Hablar del asalto',()=>{
      const afraid=(crimeMemory.crimeFearUntil||crimeMemory.bankFearUntil||0)>(S.d||1)*1440+(S.t||0);
      const place=crimeMemory.lastRobbery?.placeName||'Banco de Cero';
      if(!recognizesRobber())return afraid
        ?`${n.n} tiembla. «Acaban de robar en ${place}. Necesito un momento.»`
        :crimeMemory.lastRobbery?.masked
          ?`${n.n} recuerda el asalto a ${place}. «Tenía la cara tapada. No sé quién era.»`
          :`${n.n} recuerda el asalto a ${place}. «Desde entonces ando con más cuidado.»`;
      return afraid?`${n.n} tiembla y se aparta: «Vi el asalto a ${place}. Déjame en paz.»`
        :`${n.n} mantiene la distancia: «Recuerdo lo que pasó en ${place}. No vuelvo a confiar en ti.»`;
    }]);
  }
  options.push(...npcHelpOptions(n));
  if(n&&n.L&&n.t!=='dog'&&n.t!=='kid'&&n.n!=='Chino, mecánico'&&typeof BIZ_ECO!=='undefined'&&typeof BIZ_ECO.askForJobAt==='function'){
    const ownsOpen=Object.values(BIZ_ECO.ensure().businesses||{}).some(b=>b&&b.status==='open'&&b.owner===n.n);
    if(ownsOpen||n.clerk){
      options.push(['💼 Preguntar si necesitan empleados',()=>BIZ_ECO.askForJobAt(n)]);
    }
  }
  if(n&&n.L&&n.t!=='dog'&&n.t!=='kid'&&typeof NPC_SOCIAL!=='undefined'&&typeof NPC_SOCIAL.activeLoanWith==='function'){
    const activeLoan=NPC_SOCIAL.activeLoanWith(n.n);
    if(activeLoan){
      options.unshift([`💵 Devolver préstamo a ${n.n} ($${activeLoan.remaining} · vence día ${activeLoan.dueDay})`,()=>NPC_SOCIAL.repayNpcLoan(n)]);
    }else if(!isEnemy(n.n)&&R(n.n)>=18){
      options.push(['🤝 Pedir dinero prestado (confianza)',()=>NPC_SOCIAL.requestLoanFromNpc(n)]);
    }
  }
  if(n&&n.L&&n.t!=='dog'&&typeof LIFE!=='undefined'){
    const apology=options.find(([label])=>label.startsWith('🕊️'));
    if(apology)apology[1]=()=>{
      if(S.m<25)return 'Necesitas $25 para compensar el daño.';
      S.m-=25;
      LIFE.onPlayerAction('apology',n.n,`Te disculpaste con ${n.n} y compensaste el daño.`);
      return `${n.n} acepta tus disculpas a regañadientes. Ya no son enemigos.`;
    };
    const greeting=options.find(([label])=>label==='Saludar');
    if(greeting)greeting[1]=()=>{
      if(recognizesRobber())return `${n.n} retrocede: «No voy a fingir que olvidé el asalto.»`;
      anm(pl,'wave',1.5);anm(n,'wave',1.5);
      if(S.y<25)return `${n.n} te saluda de lejos: «¡Ey! Date un bañito cuando puedas, mano.»`;
      if(LIFE.socialState(n).guarded)return `${n.n} evita el saludo. Aún recuerda lo que pasó entre ustedes.`;
      if(!LIFE.canProgressSocial(n.n,'saludo',15))return `${n.n} ya te saludó hace poco.`;
      const first=!S.met[n.n];
      LIFE.onPlayerAction('greet',n.n,`Saludaste a ${n.n}.`);
      const reaction=typeof PLAYER_LIFE!=='undefined'&&!first?PLAYER_LIFE.greeting(n.n):'';
      if(reaction)return `${n.n} te saluda. ${reaction}`;
      return first?`Te presentas. ${n.n} te mira con curiosidad.`:`${n.n} (${relTag(R(n.n))}) te saluda con una sonrisa.`;
    };
    const kn=LIFE.getKnowledge(n.n);
    const pendingPromise=(kn&&kn.conversation&&kn.conversation.commitments||[]).find(c=>c&&c.status==='pendiente');
    if(pendingPromise){
      options.unshift([`✅ Cumplir promesa (${pendingPromise.concern||pendingPromise.topic})`,()=>LIFE.respondDeep(n,'cumplir_promesa',pendingPromise.topic||'general',false)]);
    }
    const topContext=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.contextualTopics==='function'
      ?(DIALOGUE_WORLD.contextualTopics(n)||[]).find(t=>t&&t.priority>=70):null;
    options.push(
      ['Escuchar cómo se siente',()=>LIFE.listen(n)],
      ['💬 Conversación profunda',()=>LIFE.openDeepConversation(n)],
      ...(topContext?[[`✨ ${topContext.label}`,()=>LIFE.converse(n,topContext.id)]]:[]),
      ['Hablar del barrio',()=>LIFE.converse(n,'barrio')],
      ['Hablar de trabajo y dinero',()=>LIFE.converse(n,'trabajo')],
      ['Hablar de música y el coro',()=>LIFE.converse(n,'musica')],
      ['Hablar de comida',()=>LIFE.converse(n,'comida')],
      ['Hablar de familia',()=>LIFE.converse(n,'familia')],
      ['Hablar de planes',()=>LIFE.converse(n,'planes')],
      ['Preguntar por las noticias',()=>LIFE.converse(n,'noticias')],
      ['Preguntar por objetos y servicios',()=>LIFE.converse(n,'objetos')],
      ['🔎 Preguntar dónde conseguir (producto, servicio o empleo)',()=>{
        const choices=[
          ['💧 Dónde comprar agua potable',()=>DIALOGUE_WORLD.askForProduct(n,'agua')],
          ['🍽️ Dónde comprar comida',()=>DIALOGUE_WORLD.askForProduct(n,'comida')],
          ['💊 Dónde conseguir medicinas',()=>DIALOGUE_WORLD.askForProduct(n,'medicina')],
          ['🔧 Dónde comprar herramientas / gasolina',()=>DIALOGUE_WORLD.askForProduct(n,'herramientas')],
          ['🏥 Dónde hay atención médica',()=>DIALOGUE_WORLD.askForService(n,'salud')],
          ['📡 Dónde hay internet / recargas',()=>DIALOGUE_WORLD.askForService(n,'internet')],
          ['🧼 Dónde hay aseo / lavandería',()=>DIALOGUE_WORLD.askForService(n,'lavanderia')],
          ['💼 Dónde conseguir empleo / vacantes',()=>DIALOGUE_WORLD.askForJobLeads(n)]
        ];
        openNpcChoiceList(n,'¿Qué quieres preguntarle?',choices,`${n.n} no tiene información sobre eso.`);
        return '';
      }],
      ['Preguntar por un lugar',()=>{
        const places=typeof DIALOGUE_WORLD!=='undefined'?DIALOGUE_WORLD.knownPlaces(n):[];
        const choices=places.map(place=>[place.n,()=>DIALOGUE_WORLD.askAboutPlace(n,place.id)]);
        openNpcChoiceList(n,'¿Qué lugar quieres preguntarle?',choices,`${n.n} no conoce ningún lugar concreto para recomendarte.`);
        return '';
      }],
      ['Preguntar por alguien',()=>{
        const people=typeof DIALOGUE_WORLD!=='undefined'?DIALOGUE_WORLD.knownPeople(n):[];
        const choices=people.map(person=>[person.n,()=>DIALOGUE_WORLD.askAboutPerson(n,person.n)]);
        openNpcChoiceList(n,'¿Por quién quieres preguntar?',choices,`${n.n} no conoce a nadie sobre quien pueda contarte.`);
        return '';
      }],
      ['Vender un objeto',()=>{
        const itemIds=Array.from(new Set(S.inv));
        const choices=itemIds.map(itemId=>{
          const item=ITEMS[itemId];
          return item?[`💱 ${item.n}`,()=>{LIFE.openItemOffer(n.n,itemId);return ''}]:null;
        }).filter(Boolean);
        openNpcChoiceList(n,'¿Qué objeto quieres ofrecer?',choices,'No llevas ningún objeto que puedas vender.');
        return '';
      }],
      ['🔄 Trueque directo',()=>{
        const res=LIFE.openBarterDlg(n.n);
        return res||'';
      }]
    );
    const itemIds=Array.from(new Set(S.inv));
    itemIds.forEach(itemId=>{
      const item=ITEMS[itemId];
      if(!item)return;
      options.push([`🎁 Regalar ${item.n}`,()=>LIFE.transferItem(n.n,itemId,'gift')]);
    });
  }
  return options;
};
const NP=[
{n:'Doña Rosa',c:'#e76f51',pts:[[-13.2,-11.5]],clerk:1,h0:6,h1:22,d:'Rosa atiende el colmado desde las 6.',x:()=>[...(!S.task?[['Pedir encargo (reparto)',startDeliv]]:[]),...(S.fiado>0?[[`Pagar fiado ($${S.fiado})`,payFiado]]:[])]},
{n:'Chino, mecánico',c:'#2a9d8f',clerk:1,h0:6,h1:19,pts:[[14.2,-10.3]],d:'Chino te mira con aceite hasta los codos.',x:()=>[['Pedir trabajo',()=>{if(S.job)return 'Ya trabajas con él.';S.jobTrack=Object.assign({lastWorkDay:0,hiredDay:0,missedDays:0,lateDays:0,warnings:0,firedCount:0,firedDay:0},S.jobTrack||{});if(S.jobTrack.firedDay&&S.d-S.jobTrack.firedDay<3)return `Chino niega con la cabeza: «Todavía estoy molesto por tus faltas. Vuelve en ${3-(S.d-S.jobTrack.firedDay)} día(s) si de verdad quieres cumplir.»`;S.job=1;S.jobTrack.hiredDay=S.d;S.jobTrack.lastWorkDay=S.d;S.jobTrack.missedDays=0;S.jobTrack.lateDays=0;S.jobTrack.warnings=0;addR('Chino, mecánico',6);H('g',2);news('Chino te dio trabajo en el taller.');msg('Chino','Ya estás en nómina. Ven al banco del taller antes de las 10:00 (cierre de turnos a las 14:00, descanso los domingos). Si llegas tarde o faltas, te busco reemplazo.');return '«Desde las 6 hasta las 10 te espero puntual (después descuenta). Si vienes sucio o faltas varios días, te busco reemplazo.» Ya puedes trabajar en el banco del taller.'}],...(!S.task?[['Pedir mandado de repuestos',startParts]]:[])]},
{n:'Mikey',c:'#6a4c93',pts:[[7.8,-29.2],[11.5,-29.2]],d:'Mikey vigila la esquina. «Alguien pregunta por ti.»',x:()=>[...(!S.task?[['Encargo discreto (+$65)',()=>startDrop(false)]]:[]),[`Pagar deuda $50 (debes $${typeof mikeyTotalDebt==='function'?mikeyTotalDebt():S.debt})`,()=>payDebt(50)]]},
{n:'Yeyo, ambulante',c:'#f4a261',pts:[[4.5,6.4],[-6.8,-5.2],[7.2,-16.2]],d:'Yeyo vende de todo en la calle, menos garantías.',x:()=>[[`Jabón y colonia rápida $${p(4)} (+35 higiene)`,()=>buy(4,'y',35,'Te aseas rápido en una esquina. Hueles decente.')],[`Empanada tibia $${p(4)} (+18 hambre)`,()=>buy(4,'h',18,'No preguntes de qué es, pero llena.')],[`Para llevar: Empanada tibia $${p(4)}`,()=>buyItemAtPrice('empanada',p(4))],[`Chisme útil del barrio $${p(5)}`,()=>{const c=p(5);if(S.m<c)return 'Sin $'+c+' no suelto prenda.';S.m-=c;addR('Yeyo, ambulante',4);return S.ev==='huelga'?'Yeyo susurra: «Hoy hay huelga de transporte: las carreras desde la parada pagan el doble.»':S.debt>0?'Yeyo baja la voz: «Los viernes después de las 15:00 Mikey sale a cobrar. Si le abonas antes te evitas líos.»':'Yeyo guiña: «Si te ganas la confianza de Rosa, ella fía comida en su libreta.»'}]]},
{n:'Vecina Carmen',c:'#e63946',pts:[[-11.2,7.2],[-13.2,15.2],[4.2,7.8]],d:'Carmen lo sabe todo del barrio.',x:()=>[...(!S.task?[['¿Quién necesita un envío hoy?',startTaxi]]:[])]},
{n:'Sofía, periodista',c:'#06b6d4',pts:[[-14.5,-62],[-8,-80]],d:'Sofía investiga los contratos ocultos del Consorcio Cero.',x:()=>[...(S.st.muniDocs&&!S.st.muniSold?[['📰 Entregar pruebas de corrupción del Ayuntamiento (+$160, +20 Barrio)',()=>{S.st.muniSold=2;S.m+=160;H('g',20);H('k',-15);addR('Sofía, periodista',20);news('¡BOMBA EN RADIO 98.5! Publican los desvíos millonarios del Alcalde Aurelio.');return 'Sofía publica el reportaje al instante: «¡Esto le va a doler al Ayuntamiento!» Recibes +$160 de fondo periodístico y +20 Barrio.'}]]:[]),...(S.ch>=4&&!S.docs?[['Exponer los archivos del Consorcio (Prensa)',()=>{S.docs=1;H('g',35);H('m',15);H('k',-40);addR('Sofía, periodista',35);S.m+=180;news('¡ESCÁNDALO! Filtran los contratos secretos del Consorcio Cero.');msg('Sofía, periodista','¡Lo publicamos! Toda la isla está leyendo esto. Gracias por no callarte.');return 'Publican los documentos en redes clandestinas. La isla hierve, el Consorcio te odia y el barrio te respeta (+$180 donación comunitaria).'}]]:[]),...(!S.task?[['Llevar copia a Barrio Sur (+$38)',()=>{S.task={k:'deliv',t:'Entregar sobre a Vecina Carmen',to:'Vecina Carmen',from:'Sofía, periodista',pay:38,d:'Lleva el sobre periodístico a Vecina Carmen en Barrio Sur ($38).'};return 'Sofía te pasa un sobre sellado: «Llévaselo a Carmen en Barrio Sur. $38 al entregarlo.»'}]]:[])]},
{n:'Lic. Vargas',c:'#1e293b',pts:[[12,-82],[8,-66]],d:'Vargas sonríe como quien ya compró al juez.',x:()=>[...(S.ch>=4&&!S.docs?[['Vender archivos del Consorcio (+$600)',()=>{S.docs=2;S.m+=600;H('k',35);H('p',15);H('g',-25);addR('Lic. Vargas',25);news('Un acuerdo silencioso selló el escándalo del Consorcio.');return 'Vargas te transfiere $600 con una sonrisa helada: «Bienvenido al lado que gana, socio.»'}]]:[]),['Pagar «gestión exprés» deuda Consorcio ($10)',()=>{if(!S.bill)return 'No tienes facturas del Consorcio.';if(S.m<10)return 'Necesitas $10.';S.m-=10;settleCeroBill(S.bill);H('k',4);return 'Vargas hace una llamada y tu recibo desaparece mágicamente.'}]]},
{n:'Mateo, sindicalista',c:'#dc2626',pts:[[62,-9],[84,-10]],d:'Mateo defiende a los obreros del puerto.',x:()=>[['Pedir turno en el Almacén del Puerto',workPort],...(!S.task?[['Transporte portuario',startPortRun]]:[])]},
{n:'El Capitán',c:'#475569',pts:[[98,-6],[96,8]],d:'El Capitán sabe qué contenedor no pasa por aduana.',x:()=>[...(!S.task?[['Mover caja sin sello al Callejón (+$85)',()=>{S.task={k:'drop',t:'Carga sin sello a El Flaco',to:'El Flaco',from:'El Capitán',pay:85,d:'Lleva la caja portuaria sin sello a El Flaco en Barrio Sur ($85).'};return 'El Capitán señala un bulto: «Llévalo a El Flaco en el callejón de Barrio Sur. $85 en mano.»'}]]:[])]},
{n:'Camila, hotel',c:'#f43f5e',pts:[[61,-87],[68,-79]],d:'Camila organiza turnos en Sol Dorado entre sonrisas agotadas.',x:()=>[['Trabajar en Hotel Sol Dorado',workHotel],...(!S.task?[['Envío VIP al Banco Central (+$46)',()=>{S.task={k:'taxi',t:'Sobre VIP al Banco de Cero',to:null,destN:'Banco de Cero',x:15,z:-84,pay:46,d:'Entrega el sobre VIP en Banco de Cero ($46).'};return 'Camila te pasa un sobre dorado para el Banco de Cero. Paga $46 al llegar.'}]]:[])]},
{n:'Turista Leo',c:'#eab308',pts:[[96,-64],[95,-82]],d:'«¡Wow, qué auténtico todo aquí, bro!»',x:()=>[['Vender artesanía/tour del barrio (+$30)',()=>{if(S.e<12)return 'Estás muy cansado para guiar turistas.';return timedJob('Guía turístico',45,()=>{S.e=Math.max(0,S.e-12);S.m+=30;addR('Turista Leo',6);H('m',2);return 'Le cuentas tres historias exageradas de la isla. ¡Te suelta $30 de propina!'})}]]}];
NP.forEach((n,i)=>{n.x0=n.x;n.idx=i;n.k=i<5?i:i+40;n.px=n.pts[0][0];n.pz=n.pts[0][1];n.vis=1;n.fx=1;n.mv=0;n.o=()=>{
  const gate=isNpcDialogueBlocked(n,'commercial');
  if(gate.blocked&&gate.inBathroom)return gen(n);
  if(gate.blocked)return gen(n);
  return gen(n).concat(n.x0());
}});
