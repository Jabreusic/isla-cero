// ISLA CERO — 05: 53 NPCs ambientales, bahías, tráfico, semáforos, ciudad procedural, hitos y props
// ---------- Barrio denso: casas, cables, regueros, vida ----------
const AM=[{t:'sit',x:-6.3,z:-16,c:'#8338ec',fx:1,say:'¡Cierro! Dominó.',night:1},{t:'sit',x:-3.9,z:-16,c:'#fb5607',fx:-1,say:'Tú siempre haces trampa.',night:1},{t:'sit',x:5.2,z:14,c:'#ff006e',fx:-1,say:'¿Y la luz, otra vez?'},{t:'sit',x:5.2,z:21,c:'#3a86ff',fx:-1,say:'Ta caro todo, compadre.'},{t:'stand',x:-5.4,z:20,c:'#ffbe0b',fx:1,say:'Esa ropa no se seca nunca.'},{t:'cart',x:-20,z:4.4,pts:[[-20,4.4],[20,4.4]],sp:.7,int:240,c:'#06d6a0',say:'¡Frío frío, hay fría!'},{t:'kid',x:10,z:-18,pts:[[8,-18],[14,-17],[10,-20.5]],sp:2,int:30,c:'#ffd166',say:'¡Pásala!'},{t:'stand',x:13,z:-25.2,c:'#d00000',fx:-1,say:'¡Hoy sale el 27, mi amor!',clerk:1,h0:8,h1:20},{t:'stand',x:-20.7,z:-22,c:'#14213d',fx:1,say:'Aquí se resuelve todo, mano.',night:1},{t:'stand',x:-20.2,z:-19.5,c:'#ef233c',fx:-1,say:'Ssst... ¿qué buscas?',night:1},{t:'sit',x:20.3,z:22,c:'#4361ee',fx:1,say:'Esta calle no sale en el mapa.',night:1},{t:'dog',x:-6,z:6,pts:[[-6,6],[-9,18],[6,10],[-2,-12],[-8,-4]],sp:1.4,int:45,c:'#a47148',night:1},
{t:'stand',x:-10.3,z:9.4,c:'#b56576',fx:-1,say:'Alquiler puntual: $45 la semana.',clerk:1,h0:6,h1:22},
{t:'stand',x:-12.4,z:-23.7,c:'#f77f00',fx:1,say:'¡Hay mangú caliente y fría!',clerk:1,h0:6,h1:23},
{t:'stand',x:10.95,z:10.96,c:'#0096c7',fx:1,say:'Tres pesos y agua tibia.',clerk:1,h0:5.5,h1:22},
{t:'stand',x:-15,z:-90.6,c:'#1e3a8a',fx:1,say:'Consorcio Cero: un futuro mejor.',clerk:1,h0:7,h1:19},
{t:'stand',x:15,z:-90.5,c:'#334155',fx:1,say:'Siguiente en la fila, por favor.',clerk:1,h0:7.5,h1:18},
{t:'stand',x:-15,z:-66.3,c:'#0369a1',fx:1,say:'Latte de autor a veintidós pesos.',clerk:1,h0:7,h1:21},
{t:'stand',x:89,z:-15.8,c:'#c2410c',fx:1,say:'Mueve esas cajas que zarpa el barco.',clerk:1,h0:5,h1:19},
{t:'stand',x:61,z:-14.3,c:'#9a3412',fx:1,say:'Plato obrero bien servido.',clerk:1,h0:5.5,h1:21},
{t:'stand',x:84,z:-66.1,c:'#0891b2',fx:1,say:'¡Coco frío y música frente al mar!',clerk:1,h0:9,h1:23.5},
{t:'stand',x:50,z:-15.3,c:'#dc2626',fx:1,say:'¿Regular, premium o calibración de emisores?',clerk:1,h0:6,h1:23},
{t:'stand',x:32,z:-89.3,c:'#0284c7',fx:1,say:'Aceite, bidón y calibración de emisores aquí mismo.',clerk:1,h0:6,h1:23},
{t:'stand',x:-10,z:-82,pts:[[-10,-82],[-11,-61]],sp:1.5,int:90,c:'#1e293b',fx:1,say:'Si llego tarde me descuentan el día.'},
{t:'stand',x:-11,z:-83.5,c:'#0f172a',fx:1,say:'Zona monitoreada por Consorcio Cero.'},
{t:'stand',x:-11,z:-60,pts:[[-11,-60],[8,-61]],sp:1.4,int:110,c:'#334155',fx:1,say:'Un café $22 y todavía tengo sueño.'},
{t:'stand',x:-7,z:-70,pts:[[-7,-70],[17,-70]],sp:1.9,int:80,c:'#0284c7',fx:1,say:'Sobres urgentes para la Torre.'},
{t:'stand',x:-24,z:-60.5,c:'#e11d48',fx:1,say:'¡El agua y la luz no son un lujo!'},
{t:'stand',x:84,z:-9,pts:[[84,-9],[95,-9]],sp:1.4,int:85,c:'#ea580c',fx:1,say:'Otro contenedor sin manifiesto.'},
{t:'stand',x:95,z:-19,pts:[[95,-19],[95,5]],sp:1.5,int:100,c:'#d97706',fx:-1,say:'Este puerto no para ni de noche.'},
{t:'stand',x:58,z:-7,pts:[[58,-7],[63,8]],sp:1.3,int:95,c:'#57534e',fx:1,say:'La gasolina subió otra vez.'},
{t:'stand',x:92,z:10,c:'#1d4ed8',fx:-1,say:'El carguero trae piezas atrasadas.'},
{t:'stand',x:83,z:-20,pts:[[83,-20],[93,-20]],sp:1.3,int:105,c:'#334155',fx:1,say:'Todo tiene su sello... o su precio.'},
{t:'stand',x:95,z:-54,pts:[[95,-54],[95,-72]],sp:1.2,int:95,c:'#fb7185',fx:-1,say:'OMG, this beach is paradise!'},
{t:'stand',x:94,z:-88,pts:[[94,-88],[94,-102]],sp:1.2,int:95,c:'#38bdf8',fx:-1,say:'Where is the VIP yacht?'},
{t:'cart',x:90,z:-52,pts:[[90,-52],[90,-94]],sp:.85,int:150,c:'#10b981',fx:1,say:'¡Coco frío, agua de coco!'},
{t:'stand',x:56,z:-83,pts:[[56,-83],[66,-83]],sp:1.4,int:90,c:'#f59e0b',fx:1,say:'Doce horas de pie y sin propina.'},
{t:'stand',x:80,z:-60,pts:[[80,-60],[88,-60]],sp:1.3,int:85,c:'#a855f7',fx:1,say:'¡Esta noche revienta Playa Oasis!',night:1},
{t:'stand',x:15,z:-66.3,c:'#1e3a8a',fx:1,say:'Orden, vigilancia y tarifas oficiales.',clerk:1,h0:0,h1:24},
{t:'stand',x:30.2,z:-66.3,c:'#f8fafc',fx:1,say:'¿Seguro médico o tarjeta de crédito?',clerk:1,h0:0,h1:24},
{t:'stand',x:-25,z:8.9,c:'#059669',fx:1,say:'Aquí se cura con hierbas, sin deudas.',clerk:1,h0:6.5,h1:22},
{t:'stand',x:26,z:-11.5,c:'#5b21b6',fx:1,say:'Trae mercancía y no hagas preguntas.',clerk:1,h0:8,h1:23},
{t:'stand',x:60,z:-66,c:'#be185d',fx:1,say:'Hagan juego, señores. La casa nunca pierde.',clerk:1,h0:10,h1:24},
{t:'stand',x:48,z:11.6,c:'#0284c7',fx:1,say:'Presión VIP para Costa Dorada, órdenes de arriba.',clerk:1,h0:0,h1:24},
{t:'stand',x:-18,z:-50.2,c:'#4338ca',fx:1,say:'Sin título y cursos, el Consorcio paga migajas.',clerk:1,h0:7,h1:21},
{t:'stand',x:19.4,z:-50.3,c:'#92400e',fx:1,say:'Falta un sello azul, vuelva el jueves.',clerk:1,h0:8,h1:18},
{t:'stand',x:8.2,z:23.4,c:'#ea580c',fx:-1,say:'¡Chimi caliente, con todo menos rebaja!',night:1},
{t:'stand',x:-22,z:16,c:'#0284c7',fx:1,say:'Otro día cargando agua en cubetas...'},
{t:'kid',x:-26,z:26.5,pts:[[-27.5,26],[-24.5,27],[-26,28.5]],sp:1.9,int:25,c:'#f97316',say:'¡Tira de tres, mano!'},
{t:'stand',x:15,z:-43.5,c:'#e11d48',fx:1,say:'¡Alcalde, basta de obras fantasma!'},
{t:'sit',x:-22,z:-62,c:'#78350f',fx:1,say:'¡Brillo de zapatos a cinco pesos!'},
{t:'stand',x:80.5,z:16,pts:[[80.5,16],[85,16]],sp:1.3,int:90,c:'#1e293b',fx:1,say:'Zona industrial: casco obligatorio.'},
{t:'stand',x:95,z:-70,pts:[[94,-70],[95,-76]],sp:1.2,int:85,c:'#ef4444',fx:-1,say:'Mar calmado hoy en Costa Dorada.'},
{t:'stand',x:26,z:20.2,c:'#0f766e',fx:1,say:'Aquí en la Cooperativa no te ahogamos con comisiones.',clerk:1,h0:7.5,h1:18.5},
{t:'stand',x:13,z:22.1,c:'#db2777',fx:1,say:'¡Corte limpio, barba perfilada y lentes finos!',clerk:1,h0:8,h1:21},
{t:'stand',x:-26,z:-25.9,c:'#ea580c',fx:1,say:'¡Aquí cuidando tu negocio, jefe!',clerk:1,h0:7,h1:22,bizEmp:1},
{t:'stand',x:-30,z:-48.8,c:'#f8fafc',fx:1,say:'¡Almuerzo ejecutivo recién hecho!',clerk:1,h0:7,h1:21},
{t:'stand',x:28,z:-102.8,c:'#6366f1',fx:1,say:'Pasa al probador cuando gustes.',clerk:1,h0:8,h1:20},
{t:'stand',x:50,z:25.2,c:'#ca8a04',fx:1,say:'Alicates, cables y repuestos al mejor precio.',clerk:1,h0:6,h1:19},
{t:'stand',x:88,z:12.2,c:'#14b8a6',fx:1,say:'Atención rápida para trabajadores del puerto.',clerk:1,h0:0,h1:24},
{t:'stand',x:60,z:-48.8,c:'#ec4899',fx:1,say:'¡Moda caribeña frente a la playa!',clerk:1,h0:8,h1:21},
{t:'stand',x:84,z:-48.8,c:'#06b6d4',fx:1,say:'¡Helado de mango y chinola bien frío!',clerk:1,h0:8,h1:22},
{t:'stand',x:94.5,z:-86.5,c:'#f43f5e',fx:1,say:'¡Sube la música que hoy hay coro en Costa Dorada!'},
{t:'stand',x:96.2,z:-87.2,c:'#facc15',fx:-1,say:'¡Pásame otra fría, que el sol está rico!'},
{t:'stand',x:95.2,z:-85.2,c:'#38bdf8',fx:1,say:'¡Así se goza en la playa, cero estrés!'},
{t:'stand',x:96.8,z:-85.6,c:'#a855f7',fx:-1,say:'¡Brindemos con ron y brisa marina!'},
{t:'swim',x:106.2,z:-96,c:'#ef4444',fx:-1,say:'¡El agua está riquísima!'},
{t:'swim',x:106.8,z:-85,c:'#06b6d4',fx:-1,say:'¡Ven a darte un chapuzón!'},
{t:'swim',x:106.0,z:-62,c:'#f59e0b',fx:-1,say:'¡Qué olas más buenas hoy!'},
{t:'swim',x:106.6,z:-52,c:'#10b981',fx:-1,say:'¡Nada como el Caribe!'},
{t:'stand',x:48,z:13.8,c:'#1e293b',fx:1,say:'Área restringida de Red CERO. Sin permiso no se toca nada.',clerk:1,h0:0,h1:24},
{t:'stand',x:-16.5,z:20.2,c:'#ef4444',fx:1,say:'♪ Barrio Sur en la casa, sin luz pero con flow ♪'},
{t:'stand',x:-15.2,z:20.4,c:'#facc15',fx:-1,say:'♪ Súbele al radio que mañana firmamos disquera ♪'},
{t:'stand',x:-15.8,z:19.4,c:'#38bdf8',fx:1,say:'¡Tira el beat, DJ Menor, que hoy nos pegamos!'},
{t:'kid',x:-24.2,z:25.8,pts:[[-24.2,25.8],[-27.5,27.2],[-25.5,25.2]],sp:2.1,int:20,c:'#2563eb',say:'¡Pásala que estoy solo pa el triple!'},
{t:'kid',x:-27.8,z:27.2,pts:[[-27.8,27.2],[-25.2,26.2],[-26.5,28]],sp:2.0,int:22,c:'#10b981',say:'¡Defensa dura en la cancha del sur!'},
{t:'stand',x:93.5,z:-64,c:'#f97316',fx:-1,say:'¡Yaniqueques calientitos y empanadas de mariscos!'},
{t:'stand',x:103.5,z:-18,c:'#0284c7',fx:-1,say:'Tirando el anzuelo antes de que lleguen los cargueros.'},
{t:'stand',x:88,z:-7,pts:[[86,-7],[93,-7]],sp:1.4,int:60,c:'#a16207',fx:1,say:'Cargando sacos desde las 5 y el sueldo igualito.'},
{t:'stand',x:90.5,z:-98,pts:[[90.5,-98],[90.5,-84]],sp:1.3,int:75,c:'#ec4899',fx:1,say:'¡Qué lindo el malecón de Costa Dorada!'},
{t:'stand',x:90.5,z:-58,pts:[[90.5,-58],[90.5,-46]],sp:1.3,int:75,c:'#8b5cf6',fx:1,say:'¡Vamos al coro de la playa a beber algo frío!'},
{t:'stand',x:26,z:29.2,c:'#a855f7',fx:1,say:'¡Bienvenido a La Esquina Caliente! Abiertos hasta las 4 AM.',clerk:1,h0:18,h1:28},
{t:'stand',x:-15,z:-102.8,c:'#ec4899',fx:1,say:'Música, aire frío y tragos hasta el amanecer en Neón Cero.',clerk:1,h0:19,h1:28},
{t:'stand',x:-20.6,z:-47.5,pts:[[-20.6,-47.5],[-15.8,-47.5],[-18,-44.2]],sp:1.2,int:55,c:'#1d4ed8',fx:1,say:'Sin práctica real en la calle, el título es solo papel.',h0:8,h1:21},
{t:'stand',x:-16.2,z:-46.6,pts:[[-16.2,-46.6],[-19.5,-46.2],[-16.5,-43.8]],sp:1.4,int:50,c:'#0d9488',fx:1,say:'Trabajo de día y estudio Administración nocturno. Cuesta, pero vale la pena.',h0:17,h1:22},
{t:'stand',x:-19.4,z:-43.5,pts:[[-19.4,-43.5],[-15.2,-43.5],[-18,-46.4]],sp:1.5,int:50,c:'#d97706',fx:1,say:'Vine al taller de Mecánica Nivel 2. El examen práctico no perdona.',h0:8,h1:16},
{t:'stand',x:-15.4,z:-44.0,pts:[[-15.4,-44.0],[-19.8,-44.2],[-17.2,-47.2]],sp:1.4,int:55,c:'#7c3aed',fx:1,say:'Con mi certificación de Electricidad por fin me pagan decente en la Planta.',h0:9,h1:21},
{t:'stand',x:-21.2,z:-49.2,c:'#334155',fx:1,say:'La Facultad Universitaria Cero exige asistencia y exámenes reales. Aquí no se regalan títulos.',h0:8,h1:20},
{t:'stand',x:38.5,z:-13.6,c:'#ea580c',fx:1,say:'¡Gas GLP bien pesado! Tanques de estufa y vehículos a gas.',clerk:1,h0:6,h1:22},
{t:'stand',x:-29.5,z:-101.6,c:'#d97706',fx:1,say:'Envasadora Caribe-Gas: recarga tu tanque de 25 lb o llena con GLP.',clerk:1,h0:6,h1:22},
{t:'stand',x:13,z:-104.3,c:'#475569',fx:1,say:'Te ayudo con la licencia y el catálogo civil.',clerk:1,h0:9,h1:18}];
const AMN=['Don Pancho','Nando','Tía Nena','Compay Luis','Doña Ñeña','Heladero','Junior','Doña Mireya','El Flaco','Pelao','Abuela Chela','Perro callejero','Doña Lourdes, casera','Tito, colmadero','Don Félix','Elena, recepción','Rubén, cajero','Nico, barista','Capataz Ramón','Doña Clara','Beto, bartender','Don Nico, bombero','Jairo, bombero','Lic. Méndez','Guardia Consorcio','Valeria, ejecutiva','Braulio, mensajero','Activista Marisol','Estibador Cheo','Estibador Kiko','Camionero Papo','Mecánico Naval','Inspector Aduana','Turista Sarah','Turista Hans','Coquero Chicho','Mesero Ricky','DJ Sammy','Sargento Ortiz','Dra. Salcedo','Doña Milagros','El Gato, empeñero','Crupier Renata','Ing. Valdés','Prof. Elena Ríos','Secretaria Magaly','Chimi-Man Wilkin','Doña Mela','Brayan','Manifestante Lucía','Don Chucho, lustrabotas','Vigilante Portuario','Salvavidas Karla','Doña Elsa, cajera','Barbero Eddy','Júnior, tu empleado','Chef Marcos','Vendedora Sofi','Don Ernesto','Enf. Carla','Estilista Valeria','Heladero Nico','Coro: Braulio DJ','Coro: Nati','Coro: Yandel','Coro: Kenia','Bañista Carlos','Bañista Sofía','Bañista Diego','Bañista Lucía','Guardia Planta CERO','Lil Jey, rapero','Yei-B, dembow','DJ Menor','Kobe del Sur','El Pivot','Vendedora Yaniqueques','Pescador Don Polo','Estibador Junior','Turista Maya','Turista Marco','DJ Chulo','Hostess Luna','Prof. Morales','Estudiante Karla','Estudiante Mateo','Estudiante Raysa','Decano Vargas','Don Cheo, despachador GLP','Ramón, despachador GLP','Inspector Vega'];
AM.forEach((a,i)=>{a.k=i<21?i+20:300+i;a.vis=1;a.mv=0;a.fx=a.fx||1;a.fm='f';a.n=AMN[i]||'Vecino';a.d=a.t==='dog'?'Un perro flaco te olfatea.':`${a.n} te mira. «${a.say}»`;a.o=a.t==='dog'?()=>[['Acariciar',()=>{H('g',1);return 'El perro mueve la cola. Hoy tiene un amigo.'}]]:()=>gen(a)});
const KC=[[-4,7],[9,-5]],PR=[{x:-5.1,z:-16,t:5,r:0}],PO=[],WR=[];
NP.forEach(n=>n.pts.forEach(q=>KC.push(q)));AM.forEach(a=>{KC.push([a.x,a.z]);(a.pts||[]).forEach(q=>KC.push(q))});PALM.forEach(q=>KC.push(q));
B.filter(b=>b.o||b.int).forEach(b=>{const fz=b.z+b.d/2+2.5;KC.push([b.x,fz],[b.x-b.w/2,fz],[b.x+b.w/2,fz])});
const ALY=[[-22,-34,-19.4,-12],[19,10,21.6,35],[-34,17,-15,19.6],[16,-35,35,-32.4]];
ALY.forEach(a=>{for(let i=0;i<14;i++)PR.push({x:a[0]+RN()*(a[2]-a[0]),z:a[1]+RN()*(a[3]-a[1]),t:RN()*5|0,r:RN()});const hz=a[2]-a[0]>a[3]-a[1];for(let i=0;i<4;i++){if(hz){const t=a[0]+(i+.5)*(a[2]-a[0])/4;WR.push([t,3.4,a[1]-.2,t,3.4,a[3]+.2,.5,1])}else{const t=a[1]+(i+.5)*(a[3]-a[1])/4;WR.push([a[0]-.2,3.4,t,a[2]+.2,3.4,t,.5,1])}}});
const PK=[
{x:-8.2,z:-2.2,ax:'x',dir:-1,lane:{ax:'x',c:0},bId:'rosa',door:[-13,-8.8],n:'Colmado de Rosa'},
{x:10.5,z:-2.2,ax:'x',dir:1,lane:{ax:'x',c:0},bId:'taller',door:[13,-8.8],n:'Taller de Chino'},
{x:-8.2,z:2.2,ax:'x',dir:-1,lane:{ax:'x',c:0},bId:'cuarto',door:[-13,12.2],n:'Casa de cuartos'},
{x:8.5,z:2.2,ax:'x',dir:1,lane:{ax:'x',c:0},bId:'ducha',door:[13,7.6],n:'Ducha pública'},
{x:2.2,z:-22,ax:'z',dir:-1,lane:{ax:'z',c:0},bId:'banca',door:[13,-23.2],n:'Banca de Lotería'},
{x:-9.5,z:-78.2,ax:'x',dir:-1,lane:{ax:'x',c:-76},bId:'consorcio',door:[-15,-86.5],n:'Torre Consorcio Cero'},
{x:9.5,z:-78.2,ax:'x',dir:1,lane:{ax:'x',c:-76},bId:'banco',door:[15,-86.5],n:'Banco de Cero'},
{x:-9.5,z:-73.8,ax:'x',dir:-1,lane:{ax:'x',c:-76},bId:'cafe',door:[-15,-63.2],n:'Café Cristal'},
{x:84,z:-2.2,ax:'x',dir:1,lane:{ax:'x',c:0},bId:'puerto',door:[89,-11.5],n:'Almacén del Puerto'},
{x:64,z:-2.2,ax:'x',dir:-1,lane:{ax:'x',c:0},bId:'cantina',door:[61,-11],n:'Cantina del Muelle'},
{x:66,z:2.2,ax:'x',dir:-1,lane:{ax:'x',c:0},bId:null,door:[62,16.5],n:'Depósito de Combustible'},
{x:64,z:-78.2,ax:'x',dir:-1,lane:{ax:'x',c:-76},bId:'hotel',door:[60,-87.5],n:'Hotel Sol Dorado'},
{x:84,z:-73.8,ax:'x',dir:1,lane:{ax:'x',c:-76},bId:'oasis',door:[85.6,-63],n:'Bar Playa Oasis'},
{x:50,z:-2.2,ax:'x',dir:1,lane:{ax:'x',c:0},bId:'gas1',door:[50,-11],n:'Bomba Cero-Oil'},
{x:43,z:-2.2,ax:'x',dir:1,lane:{ax:'x',c:0},bId:'glp1',door:[43,-19],n:'Planta de Gas Cero-GLP'},
{x:32,z:-78.2,ax:'x',dir:1,lane:{ax:'x',c:-76},bId:'gas2',door:[32,-85],n:'Estación Sol-Gas'},
{x:-30,z:-94,ax:'x',dir:-1,lane:{ax:'x',c:-76},bId:'glp2',door:[-30,-99],n:'Envasadora Caribe-Gas GLP'},
{x:15,z:-73.8,ax:'x',dir:1,lane:{ax:'x',c:-76},bId:'comisaria',door:[15,-62.5],n:'Comisaría Metropolitana'},
{x:31,z:-73.8,ax:'x',dir:1,lane:{ax:'x',c:-76},bId:'clinica',door:[31,-62.5],n:'Clínica Consorcio Cero'},
{x:-24,z:2.2,ax:'x',dir:-1,lane:{ax:'x',c:0},bId:'botica',door:[-25,12.5],n:'Botica Doña Milagros'},
{x:26,z:-2.2,ax:'x',dir:1,lane:{ax:'x',c:0},bId:'pawn',door:[26,-7.5],n:'Empeño El Gato'},
{x:60,z:-73.8,ax:'x',dir:1,lane:{ax:'x',c:-76},bId:'casino',door:[60,-60.8],n:'Casino Sol Dorado'},
{x:48,z:2.2,ax:'x',dir:1,lane:{ax:'x',c:0},bId:'planta',door:[48,16.2],n:'Planta Cero-Agua y Luz'},
{x:-2.2,z:-48,ax:'z',dir:1,lane:{ax:'z',c:0},bId:'academia',door:[-18,-44.8],n:'Instituto Técnico Cero'},
{x:2.2,z:-48,ax:'z',dir:-1,lane:{ax:'z',c:0},bId:'ayuntamiento',door:[20,-44.8],n:'Ayuntamiento de Isla Cero'},
{x:2.2,z:22,ax:'z',dir:1,lane:{ax:'z',c:0},bId:'coop',door:[26,25.2],n:'Cooperativa Popular del Sur'},
{x:-2.2,z:-24,ax:'z',dir:-1,lane:{ax:'z',c:0},bId:'mybiz',door:[-26,-21],n:'Local Emprendimiento'},
{x:2.2,z:24,ax:'z',dir:1,lane:{ax:'z',c:0},bId:'barber',door:[13,27],n:'Barbería Corte Cero'}];
function applyBarrioLayoutDependents(){
  if(typeof WSD!=='undefined'&&WSD._barrioLayoutDependentsSynced)return;
  const moves=typeof BARRIO_LAYOUT_MOVES==='undefined'?[]:BARRIO_LAYOUT_MOVES;
  const movedActors=new Set();
  for(const move of moves){
    const b=B.find(item=>item.int&&item.int.id===move.id);
    if(!b)continue;
    const oldBounds={x0:move.from.x-move.w/2,x1:move.from.x+move.w/2,z0:move.from.z-move.d/2,z1:move.from.z+move.d/2};
    const staffNames=new Set(move.staffNames);
    const actors=[...AM,...NP];
    for(const actor of actors){
      const actorName=actor.n||actor.name||'';
      const isStaff=staffNames.has(actorName);
      if(movedActors.has(actor)&&!isStaff)continue;
      const nearOldSite=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&
        x>=oldBounds.x0-2.5&&x<=oldBounds.x1+2.5&&z>=oldBounds.z0-2.5&&z<=oldBounds.z1+2.5;
      const isNearbyClerk=actor.clerk&&nearOldSite(actor.x,actor.z);
      if(!isStaff&&!isNearbyClerk)continue;
      const side=b.int.entrySide||'north';
      const front=side==='north'?{x:b.x,z:b.z+b.d/2+1.6}
        :side==='south'?{x:b.x,z:b.z-b.d/2-1.6}
        :side==='east'?{x:b.x+b.w/2+1.6,z:b.z}
        :{x:b.x-b.w/2-1.6,z:b.z};
      const anchor=Number.isFinite(actor.x)&&Number.isFinite(actor.z)
        ?{x:actor.x,z:actor.z}
        :Array.isArray(actor.pts)&&actor.pts.length?{x:actor.pts[0][0],z:actor.pts[0][1]}:null;
      const shift=isStaff&&anchor?{x:front.x-anchor.x,z:front.z-anchor.z}:{x:move.dx,z:move.dz};
      if(Number.isFinite(actor.x))actor.x+=shift.x;
      if(Number.isFinite(actor.z))actor.z+=shift.z;
      if(Array.isArray(actor.pts)){
        for(const point of actor.pts){
          if(isStaff||nearOldSite(point[0],point[1])){
            point[0]+=shift.x;point[1]+=shift.z;
          }
        }
      }
      movedActors.add(actor);
    }
  }
  if(typeof WSD!=='undefined')WSD._barrioLayoutDependentsSynced=true;
}
buildUBoxes();
function placeParkingBay(pk,placed,obstacles,alternate=false){
  const b=B.find(b=>b.int&&b.int.id===pk.bId);
  if(!alternate&&b&&BARRIO_LAYOUT_MOVES.some(m=>m.id===pk.bId)){
    const {x,z,w,d,int}=b,side=int.entrySide||'north';
    pk.door=side==='north'?[x,z+d/2+.8]:side==='south'?[x,z-d/2-.8]:side==='east'?[x+w/2+.8,z]:[x-w/2-.8,z];
    pk.ax=Math.abs(x)<Math.abs(z)?'z':'x';
    pk.lane={ax:pk.ax,c:0};pk.x=x;pk.z=z;
  }
  const vertical=pk.ax==='z',cross=vertical?'x':'z',side=Math.sign(pk[cross]-pk.lane.c)||1;
  pk.dir=vertical?-side:side;
  pk.len=['hotel','banco','cuarto'].includes(pk.bId)?7.6:
    ['puerto','rosa','cantina',null].includes(pk.bId)?6.6:4.8;
  pk.wd=2.6;
  // Bahía al borde exterior de la acera. Conservar el paso peatonal.
  pk[cross]=pk.lane.c+side*7.05;
  const origin=pk[pk.ax],hx=(vertical?pk.wd:pk.len)/2,hz=(vertical?pk.len:pk.wd)/2;
  const limit=({'-152':87.5,'-76':89,84:100})[pk.lane.c]||104;
  for(let i=0;i<=40;i++){
    const p=origin+(i%2?1:-1)*Math.ceil(i/2);
    if((vertical?[-152,-76,0,84]:[-88,0,76]).some(c=>Math.abs(p-c)<5+pk.len/2))continue;
    if(!vertical&&(p+hx>limit||p-hx< -136))continue;
    pk[pk.ax]=p;
    const hits=(b,w,d)=>Math.abs(b.x-pk.x)<hx+w/2+.25&&Math.abs(b.z-pk.z)<hz+d/2+.25;
    if(B.some(b=>hits(b,b.w,b.d))||placed.some(b=>hits(b,b.ax==='x'?b.len:b.wd,b.ax==='z'?b.len:b.wd)))continue;
    if(obstacles.some(r=>pk.x+hx>r.x0&&pk.x-hx<r.x1&&pk.z+hz>r.z0&&pk.z-hz<r.z1))continue;
    return true;
  }
  if(!alternate&&b&&Math.abs(b.x)<36&&Math.abs(b.z)<36){
    pk.ax=vertical?'x':'z';pk.lane={ax:pk.ax,c:0};pk.x=b.x;pk.z=b.z;
    return placeParkingBay(pk,placed,obstacles,true);
  }
  return false;
}
function finalizeParkingBays(){
  const candidates=PK.splice(0),obstacles=[...WSD.roadNetwork(),...WSD.sidewalks(),...WSD.PROTECTED];
  for(const pk of candidates)if(placeParkingBay(pk,PK,obstacles))PK.push(pk);
  for(const v of TR)if(v.pkGoal)v.pkGoal=pickPk(v);
  for(const pk of PK)paintPkToGround(pk);
  rebakeGround();
}
function pickPk(v){
  const free=PK.filter(q=>!q.occ&&q!==v.lastPk&&(q.len||7.6)>=v.len&&
    (v.reg||(q.ax==='z'?q.z>=-110&&q.z<=36:[0,-76].includes(q.lane.c)&&q.x>=-36&&q.x<=100)));
  return free[Math.random()*free.length|0]
}
const TR=[];
// +Z apunta al sur. La derecha cambia de signo al cambiar de eje.
function trafficLaneOffset(v,dir=v.dir,ax=v.ax){
  return (ax==='z'?-dir:dir)*(v.t==='moto'?2.25:1.65)
}
// Busca un hueco libre antes de incorporar un vehículo a la circulación.
function addTrafficVehicle(v){
  if(v.ax==='x'){
    const edge=({'-152':87.5,'-76':89,84:100})[v.laneC]||104;
    v.mx=Math.min(v.mx,edge-v.len/2-.25);
  }
  const along=v.ax==='z'?'z':'x',across=v.ax==='z'?'x':'z';
  const half=q=>(q.len||3.8)/2;
  const clear=pos=>TR.every(q=>{
    const x=v.ax==='z'?v.off:pos,z=v.ax==='z'?pos:v.off;
    if(q.ax!==v.ax)return Math.abs(x-q.x)>(v.len+q.len)/2+2||Math.abs(z-q.z)>(v.len+q.len)/2+2;
    if(Math.abs(v.off-q[across])>=(v.wd+q.wd)/2+.35)return true;
    return Math.abs(pos-q[along])>=half(v)+half(q)+3.2;
  });
  const start=Math.max(v.mn+half(v),Math.min(v.mx-half(v),v.pos));
  let spot=null;
  for(let n=0;n<Math.ceil((v.mx-v.mn)/2.5)&&spot===null;n++)for(const sign of n?[1,-1]:[1]){
    const candidate=start+sign*n*2.5;
    if(candidate>=v.mn+half(v)&&candidate<=v.mx-half(v)&&clear(candidate)){spot=candidate;break}
  }
  if(spot===null)return false;
  v.pos=spot;v[along]=spot;v[across]=v.off;TR.push(v);return true;
}
[[0,1,-108,36],[0,-1,-108,36],[76,1,-108,36],[76,-1,-108,36]].forEach(([laneX,dir],k)=>{for(let j=0;j<4;j++){const mo=j%2===1,t=mo?(j===3&&k%2===0?'bici':'moto'):k===0&&j===2?'bus':k===2&&j===2?'truck':'car',v={ax:'z',dir,t,c:['#e63946','#ffbe0b','#06d6a0','#3a86ff','#fb5607','#8338ec','#f8fafc'][RN()*7|0],laneC:laneX,off:laneX+trafficLaneOffset({t,ax:'z'},dir),pos:-104+j*36+RN()*8,mn:-110,mx:36,v:0,sp:t==='bici'?6:mo?9.5:7,len:t==='bus'?7:t==='truck'?6:mo?(t==='bici'?1.8:2.2):3.8,wd:t==='bus'?2.3:t==='truck'?2.1:mo?.6:1.7,hold:0,wait:0,st:'drive',k:60+TR.length};v.x=v.off;v.z=v.pos;v.pkGoal=pickPk(v);addTrafficVehicle(v)}});
[[0,1,-36,102],[0,-1,-36,102],[-76,1,-36,102],[-76,-1,-36,102]].forEach(([laneZ,dir],k)=>{for(let j=0;j<4;j++){const mo=j%2===1,t=mo?(j===3&&k%2===0?'bici':'moto'):k===1&&j===2?'truck':k===2&&j===2?'bus':'car',v={ax:'x',dir,t,c:['#e63946','#ffbe0b','#06d6a0','#3a86ff','#fb5607','#0284c7','#e2e8f0'][RN()*7|0],laneC:laneZ,off:laneZ+trafficLaneOffset({t,ax:'x'},dir),pos:-32+j*34+RN()*8,mn:-36,mx:102,v:0,sp:t==='bici'?6:mo?9.5:7,len:t==='bus'?7:t==='truck'?6:mo?(t==='bici'?1.8:2.2):3.8,wd:t==='bus'?2.3:t==='truck'?2.1:mo?.6:1.7,hold:0,wait:0,st:'drive',k:60+TR.length};v.z=v.off;v.x=v.pos;v.pkGoal=pickPk(v);addTrafficVehicle(v)}});
// Patrullas de la Policía Metropolitana y Ambulancia Consorcio en circulación + conductores locos (~12%)
TR.forEach(v=>{v.loco=(v.t==='moto'?RN()<.22:RN()<.08)?1:0});
[TR[0],TR[8],TR[24]].forEach(v=>{if(v){v.cop=1;v.loco=0;v.t='car';v.len=3.9;v.wd=1.75;v.c='#f8fafc';v.sp=8}});
if(TR[28]){TR[28].amb=1;TR[28].loco=0;TR[28].t='truck';TR[28].len=5.2;TR[28].wd=2;TR[28].c='#f8fafc';TR[28].sp=7.6}
// Semáforos 3D en los 4 cruces principales
const ICS=[[0,0,0],[0,-76,5],[76,0,10],[76,-76,15]],TL=[];
function addIntersectionSignals(ix,iz,off){
  for(const dir of [-1,1]){
    TL.push({x:ix-dir*4.3,z:iz-dir*4.3,ix,iz,ax:'z',dir,off},
      {x:ix-dir*4.3,z:iz+dir*4.3,ix,iz,ax:'x',dir,off});
  }
}
ICS.forEach(([ix,iz,off])=>addIntersectionSignals(ix,iz,off));
function tlPhase(ix,iz,ax){if(BLK)return 'off';const ic=ICS.find(q=>q[0]===ix&&q[1]===iz),off=ic?ic[2]:0,cy=(tm+off)%20;
  if(ax==='z')return cy<8?'g':cy<10?'y':'r';return cy>=10&&cy<18?'g':cy>=18?'y':'r'}
const PAL=['#e76f51','#f4a261','#2a9d8f','#e9c46a','#9b5de5','#00bbf9','#f15bb5','#8ac926','#ff924c','#c1121f','#48cae4','#fee440'];
const PALC=['#1e293b','#334155','#1e3a5f','#0f4c81','#475569','#64748b','#0284c7','#38bdf8'];
const PALI=['#78716c','#57534e','#9a3412','#b45309','#52525b','#64748b','#7f1d1d'];
const PALP=['#f59e0b','#fbbf24','#06b6d4','#22d3ee','#fb7185','#fde047','#f97316','#38bdf8'];
const SCENIC_BLOCKS=[[-32,16,-20,22.2],[-31,23.5,-21,30],[-33,-71,-19,-57],[48,-99,55,-94],[86,-86,89.5,-70]];
function sceneOverlap(x,z,w,d,pad=.8){return SCENIC_BLOCKS.some(([x0,z0,x1,z1])=>x-w/2-pad<x1&&x+w/2+pad>x0&&z-d/2-pad<z1&&z+d/2+pad>z0)}
// Barrio Sur procedural houses
for(let gx=-35;gx<=35;gx+=4.2)for(let gz=-35;gz<=35;gz+=4.2){const w=3+RN()*2.2,d=2.8+RN()*2,h=2+RN()*2.3,x=gx+(RN()-.5)*1.2,z=gz+(RN()-.5)*1.2;
if(Math.abs(x)-w/2<5.4||Math.abs(z)-d/2<5.4||Math.abs(x)+w/2>37||Math.abs(z)+d/2>37)continue;
if(sceneOverlap(x,z,w,d)||ALY.some(a=>x-w/2<a[2]+.3&&x+w/2>a[0]-.3&&z-d/2<a[3]+.3&&z+d/2>a[1]-.3)||FP.some(c=>x-w/2-1<c[2]&&x+w/2+1>c[0]&&z-d/2-1<c[3]&&z+d/2+1>c[1])||KC.some(q=>Math.abs(q[0]-x)<w/2+1.6&&Math.abs(q[1]-z)<d/2+1.6))continue;bld(x,z,w,d,h,PAL[RN()*PAL.length|0]);const q=B[B.length-1];if(RN()<.45){q.f2=1;q.h+=2.3}if(RN()<.2)q.sg=['Se alquila','Hielo','Peluquería','Dulces','Recargas','Se vende','Yuca y ñame','Pica pollo'][RN()*8|0]}
// Hitos 3D por distrito (fuente central, contenedores, grúa, carguero, yate)
const LM=[
  {t:'fountain',x:-26,z:-64,w:4.4,d:4.4,sol:1},
  {t:'cont',x:99,z:-26,w:3.2,d:6.2,c1:'#dc2626',c2:'#2563eb',sol:1},
  {t:'cont',x:99,z:-19,w:3.2,d:6.2,c1:'#d97706',c2:'#059669',sol:1},
  {t:'cont',x:99,z:12,w:3.2,d:6.2,c1:'#2563eb',c2:'#dc2626',sol:1},
  {t:'crane',x:102,z:-15.5,w:2.6,d:2.6,sol:1},
  {t:'ship',x:114,z:-18,w:7,d:18,sol:0},
  {t:'yacht',x:114,z:-76,w:4.8,d:11,sol:0},
  {t:'watertower',x:41.5,z:13,w:3.2,d:3.2,sol:1},
  {t:'hoop',x:-26,z:24,w:1.8,d:1.2,sol:1},
  {t:'billboard',x:-9,z:-34,w:5.6,d:1.2,sol:1},
  {t:'kiosk',x:8,z:22,w:2.8,d:1.8,sol:1},
  {t:'statue',x:11.5,z:-48,w:2.4,d:2.4,sol:1},
  {t:'busstop',x:-5.5,z:-70,w:1.6,d:3.8,sol:1},
  {t:'silo',x:85,z:24,w:5.4,d:3.4,sol:1},
  {t:'lifeguard',x:96,z:-68,w:2.4,d:2.4,sol:1},
  {t:'stage',x:88,z:-82,w:5.2,d:3.6,sol:1},
  {t:'kiosk',x:-18,z:-56,w:2.6,d:1.8,sol:1},
  {t:'cont',x:99,z:7,w:3.2,d:6.2,c1:'#059669',c2:'#f59e0b',sol:1},
  {t:'cont',x:99,z:20,w:3.2,d:6.2,c1:'#7c3aed',c2:'#0284c7',sol:1}
];
LM.forEach(m=>{if(m.sol){const r=[m.x-m.w/2,m.z-m.d/2,m.x+m.w/2,m.z+m.d/2];r.modelOwner=m;m._collisionRect=r;FP.push(r);CO.push(r);MOBJ.push(m)}});
// Escenas cotidianas y mobiliario por distrito (tinacos, tendederos, farolas, tambores, malecón)
[[-22,-64],[-30,-64],[-26,-60],[-26,-68],[-6,-58],[6,-58],[-6,-92],[6,-92],[-20,-96],[20,-96],[-10,-82],[10,-82]].forEach(([bx,bz])=>PR.push({x:bx,z:bz,t:8,r:RN()}));
for(let z=-103;z<=-45;z+=8.5)if(Math.abs(z+76)>4.5)PR.push({x:99.2+(RN()-.5)*2.2,z,t:9,r:RN()});
[[-21,15],[-17,-12],[18,-15],[-7,24],[16,18]].forEach(([tx,tz])=>PR.push({x:tx,z:tz,t:10,r:RN()})); // Tinacos azules comunitarios en Barrio Sur
[[-24,20],[-16,26],[24,20]].forEach(([cx2,cz2])=>PR.push({x:cx2,z:cz2,t:11,r:RN()})); // Tendederos de ropa en patios
[[10,-52],[26,-52],[-10,-52],[-22,-70],[8,-70],[24,-70],[-10,-96],[10,-96],[26,-84],[-24,-84]].forEach(([lx,lz])=>PR.push({x:lx,z:lz,t:12,r:RN()})); // Farolas LED 2041 en Ciudad
[[-7.2,-64],[7.2,-64],[-7.2,-86],[7.2,-86],[-19,-64],[17,-54]].forEach(([hx,hz])=>PR.push({x:hx,z:hz,t:15,r:RN()})); // Tótems holográficos Consorcio Cero 2041 en Distrito Central
[[68,16],[86,20],[94,-10],[68,-14],[56,16],[62,26],[82,-6],[92,6]].forEach(([dx,dz])=>PR.push({x:dx,z:dz,t:13,r:RN()})); // Tambores y conos industriales
[[91,-56],[91,-68],[91,-82],[91,-92],[52,-96],[68,-54],[81.5,-54],[68,-84],[52,-70]].forEach(([mx,mz])=>PR.push({x:mx,z:mz,t:14,r:RN()})); // Maceteros iluminados Costa Dorada
// Distrito Central towers
for(let gx=-34;gx<=34;gx+=9.5)for(let gz=-108;gz<=-42;gz+=9.5){const w=5.2+RN()*2.8,d=4.4+RN()*2.2,h=6+RN()*6.5,x=gx+(RN()-.5)*1.5,z=gz+(RN()-.5)*1.5;
if(Math.abs(x)-w/2<5.6||Math.abs(z+76)-d/2<5.6||x-w/2<-36.5||x+w/2>36.5||z-d/2<-110.5||z+d/2>-39.5)continue;
if(sceneOverlap(x,z,w,d)||FP.some(c=>x-w/2-.8<c[2]&&x+w/2+.8>c[0]&&z-d/2-.8<c[3]&&z+d/2+.8>c[1])||KC.some(q=>Math.abs(q[0]-x)<w/2+1.2&&Math.abs(q[1]-z)<d/2+1.2))continue;bld(x,z,w,d,h,PALC[RN()*PALC.length|0],null,null,null,null,'ciudad')}
// Zona Industrial warehouses & port containers
for(let gx=42;gx<=98;gx+=10)for(let gz=-34;gz<=34;gz+=10){const w=5.5+RN()*2.8,d=4.4+RN()*2,h=3.2+RN()*2.8,x=gx+(RN()-.5)*1.4,z=gz+(RN()-.5)*1.4;
if(Math.abs(x-76)-w/2<5.6||Math.abs(z)-d/2<5.6||x-w/2<39.5||x+w/2>95.5||z-d/2<-36.5||z+d/2>36.5)continue;
if(sceneOverlap(x,z,w,d)||FP.some(c=>x-w/2-.8<c[2]&&x+w/2+.8>c[0]&&z-d/2-.8<c[3]&&z+d/2+.8>c[1])||KC.some(q=>Math.abs(q[0]-x)<w/2+1.2&&Math.abs(q[1]-z)<d/2+1.2))continue;bld(x,z,w,d,h,PALI[RN()*PALI.length|0],null,null,null,null,'puerto')}
// Costa Dorada resorts & beach umbrellas (beach sand at x:92..106)
for(let gx=42;gx<=86;gx+=9.5)for(let gz=-108;gz<=-42;gz+=9.5){const w=5.2+RN()*2.8,d=4.4+RN()*2.2,h=4.5+RN()*5,x=gx+(RN()-.5)*1.4,z=gz+(RN()-.5)*1.4;
if(Math.abs(x-76)-w/2<5.6||Math.abs(z+76)-d/2<5.6||x-w/2<39.5||x+w/2>88.5||z-d/2<-110.5||z+d/2>-39.5)continue;
if(sceneOverlap(x,z,w,d)||FP.some(c=>x-w/2-.8<c[2]&&x+w/2+.8>c[0]&&z-d/2-.8<c[3]&&z+d/2+.8>c[1])||KC.some(q=>Math.abs(q[0]-x)<w/2+1.2&&Math.abs(q[1]-z)<d/2+1.2))continue;bld(x,z,w,d,h,PALP[RN()*PALP.length|0],null,null,null,null,'playa')}
for(let z=-106;z<=-44;z+=6.5){if(Math.abs(z+76)>4.5)PR.push({x:96.5+(RN()-.5)*3,z,t:7,r:RN()})}
// Limpiar cualquier prop decorativo que haya caído en las 4 avenidas
for(let i=PR.length-1;i>=0;i--){const p=PR[i];if(p.t===6)continue;if(Math.abs(p.x)<4.5||Math.abs(p.x-76)<4.5||Math.abs(p.z)<4.5||Math.abs(p.z+76)<4.5)PR.splice(i,1)}
// Outer island skyline blocks far outside playable bounds (keeps horizon rich without invading expansion districts)
for(let z=-205;z<=132;z+=14){bld(-144-(RN()*4),z,6+RN()*3,5+RN()*2,4+RN()*4,PAL[RN()*6|0],null,null,null,null,'barrio',1)}
for(let x=-136;x<=98;x+=14){bld(x,-204-(RN()*4),6.5+RN()*2.5,5.5,5+RN()*5,PALC[RN()*6|0],null,null,null,null,'ciudad',1)}
for(let x=-136;x<=98;x+=14){bld(x,130+(RN()*4),6.5+RN()*2.5,5.5,4+RN()*4,PALI[RN()*6|0],null,null,null,null,'puerto',1)}
// Barricadas solo en los extremos reales de la isla expandida
[[-135,0],[-135,-76],[0,-195],[0,123],[76,-195],[76,123]].forEach(([bx,bz])=>{PR.push({x:bx,z:bz,t:6,r:0})});
const ts=[-33,-25,-17,-9,7,15,23,31];
for(const s of[-3.85,3.85])ts.forEach((t,i)=>{PO.push([s,t,RN()],[t,s,RN()]);if(i){const u=ts[i-1];for(const hh of[5.7,5.2])WR.push([s,hh,u,s,hh,t,.35],[u,hh,s,t,hh,s,.35])}});
for(const t of[-25,-9,15,31])WR.push([-3.85,5.4,t,3.85,5.4,t,.5],[t,5.4,-3.85,t,5.4,3.85,.5]);
for(let z=-106;z<=-44;z+=14){if(Math.abs(z+76)<5.5)continue;PO.push([-3.85,z,.2],[3.85,z,.2],[72.15,z,.2],[79.85,z,.2])}
for(let x=44;x<=98;x+=14){if(Math.abs(x-76)<5.5)continue;PO.push([x,-3.85,.2],[x,3.85,.2],[x,-79.85,.2],[x,-72.15,.2])}
// Alumbrado coherente en corredores regionales (Norte, Sur y Oeste)
for(let z=-186;z<=-118;z+=22)PO.push([-3.85,z,.2],[3.85,z,.2],[72.15,z,.2],[79.85,z,.2]);
for(let z=46;z<=116;z+=22)PO.push([-3.85,z,.2],[3.85,z,.2],[72.15,z,.2],[79.85,z,.2]);
for(let x=-126;x<=-44;x+=22)PO.push([x,-3.85,.2],[x,3.85,.2]);
for(let x=-32;x<=82;x+=24){PO.push([x,-156.2,.2],[x,88.2,.2])}
for(let z=-140;z<=72;z+=24){if(Math.abs(z)>8&&Math.abs(z+76)>8)PO.push([-92.2,z,.2])}
for(let i=0;i<110;i++){let x,z;const b=B[RN()*Math.min(57,B.length)|0];if(RN()<.65){x=b.x+(RN()-.5)*(b.w+2);z=b.z+b.d/2+.7+RN()*1.5}else{x=(RN()-.5)*72;z=(RN()-.5)*72}
if(Math.abs(x)>37||Math.abs(z)>37||FP.some(c=>x>c[0]-.3&&x<c[2]+.3&&z>c[1]-.3&&z<c[3]+.3))continue;if(Math.abs(x)<4.5||Math.abs(z)<4.5)continue;PR.push({x,z,t:RN()*5|0,r:RN()})}
// Keep loose alley decorations out of the landing on every facade.
for(let i=PR.length-1;i>=0;i--){
  const p=PR[i];
  if(p.t>4)continue;
  const atDoor=B.some(b=>{
    if(!b.int||b.int.openAir)return false;
    const dx=Math.abs(p.x-b.x),dz=Math.abs(p.z-b.z),half=(b.int.dw||1.8)/2+.6;
    return dx<half&&Math.abs(dz-b.d/2)<2||dz<half&&Math.abs(dx-b.w/2)<2;
  });
  if(atDoor)PR.splice(i,1);
}

