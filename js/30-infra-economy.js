// ISLA CERO — 30: INFRAESTRUCTURA Y ECONOMÍA SISTÉMICA (INFRA · Fases A–L)
// Ecosistema interdependiente: CEROENERGÍA, CEROAGUA, CERORED, CERO PETRÓLEO, CEROLOGÍSTICA,
// 14 recursos finitos, refrigeración/deterioro, importaciones/exportaciones portuarias,
// empresas públicas/privadas/mixtas, 5 crisis encadenadas, jugabilidad emergente y Monitor CERO-TEL.

var INFRA={
  _inited:false,
  _accDt:0,
  _mapLayer:'power',

  // FASE A: Catálogo de los 14 recursos centrales de Isla Cero
  RESOURCE_DEFS:{
    electricidad:{id:'electricidad',n:'⚡ Electricidad',unit:'kW',origin:'puerto',producer:'CEROENERGÍA',basePrice:1.0,cap:1500,init:1100,loss:0.08},
    agua_potable:{id:'agua_potable',n:'💧 Agua Potable',unit:'m³',origin:'puerto',producer:'CEROAGUA',basePrice:1.0,cap:2000,init:1450,loss:0.10},
    agua_no_potable:{id:'agua_no_potable',n:'🌊 Agua Industrial/Riego',unit:'m³',origin:'valle_verde',producer:'CEROAGUA',basePrice:0.5,cap:1600,init:1200,loss:0.06},
    combustibles:{id:'combustibles',n:'⛽ Combustibles',unit:'L',origin:'puerto',producer:'CERO PETRÓLEO',basePrice:1.2,cap:6000,init:3800,loss:0.03},
    internet:{id:'internet',n:'📡 Telecom / Internet',unit:'Gbps',origin:'ciudad',producer:'CERORED',basePrice:1.0,cap:100,init:92,loss:0.04},
    alimentos:{id:'alimentos',n:'🍛 Alimentos Básicos',unit:'u',origin:'valle_verde',producer:'Cooperativa Valle Verde',basePrice:10,cap:1200,init:780,loss:0.05},
    bebidas:{id:'bebidas',n:'🥤 Bebidas y Refrescos',unit:'u',origin:'puerto',producer:'CEROLOGÍSTICA',basePrice:5,cap:1400,init:900,loss:0.02},
    medicamentos:{id:'medicamentos',n:'💊 Medicamentos',unit:'u',origin:'puerto',producer:'CeroMed Import',basePrice:18,cap:500,init:320,loss:0.02},
    materiales:{id:'materiales',n:'🧱 Materiales de Construcción',unit:'u',origin:'parque_ind_sur',producer:'Constructora Sur',basePrice:14,cap:1000,init:640,loss:0.03},
    repuestos:{id:'repuestos',n:'🔧 Repuestos y Piezas',unit:'u',origin:'puerto',producer:'CEROLOGÍSTICA',basePrice:22,cap:600,init:380,loss:0.02},
    industriales:{id:'industriales',n:'🏭 Productos Industriales',unit:'u',origin:'parque_ind_sur',producer:'CeroTex Industrial',basePrice:24,cap:900,init:540,loss:0.03},
    agricolas:{id:'agricolas',n:'🌾 Productos Agrícolas',unit:'u',origin:'valle_verde',producer:'Cooperativa Valle Verde',basePrice:12,cap:1200,init:820,loss:0.06},
    pesqueros:{id:'pesqueros',n:'🐟 Productos Pesqueros',unit:'u',origin:'bahia_norte',producer:'Pesquera Bahía Esmeralda',basePrice:16,cap:700,init:460,loss:0.08},
    importados:{id:'importados',n:'📦 Bienes Importados',unit:'u',origin:'puerto',producer:'Puerto de Isla Cero',basePrice:26,cap:1000,init:620,loss:0.04}
  },

  // Marcas ficticias de bebidas, víveres y proveedores (Fase F)
  BRAND_CATALOG:[
    {id:'cero_cola',n:'Refresco Cero-Cola',cat:'bebidas',wholesale:2,retail:5,provider:'CEROLOGÍSTICA',perishable:0},
    {id:'sol_tropical',n:'Jugo Sol Tropical',cat:'bebidas',wholesale:3,retail:6,provider:'Cooperativa Valle Verde',perishable:1},
    {id:'agua_pura',n:'Agua Pura Cero (Botella)',cat:'bebidas',wholesale:1,retail:3,provider:'CEROAGUA',perishable:0},
    {id:'botellon_cero',n:'Botellón CeroAgua 20L',cat:'bebidas',wholesale:4,retail:9,provider:'CEROAGUA',perishable:0},
    {id:'rayo_energy',n:'Energizante Rayo',cat:'bebidas',wholesale:4,retail:9,provider:'Puerto de Isla Cero',perishable:0},
    {id:'leche_valle',n:'Leche Fresca del Valle',cat:'alimentos',wholesale:3,retail:7,provider:'Cooperativa Valle Verde',perishable:1},
    {id:'arroz_criollo',n:'Arroz y Habichuelas del Valle',cat:'agricolas',wholesale:6,retail:13,provider:'Cooperativa Valle Verde',perishable:0},
    {id:'pescado_esm',n:'Filete Fresco Esmeralda',cat:'pesqueros',wholesale:10,retail:22,provider:'Pesquera Bahía Esmeralda',perishable:1}
  ],

  DIST_IDS:['barrio','ciudad','puerto','playa','lomas_oeste','valle_verde','centro_norte','bahia_norte','ensanche_sur','parque_ind_sur'],

  // Perfil de demanda eléctrica/hídrica por distrito (agregado para rendimiento óptimo)
  DIST_PROFILE:{
    barrio:{baseKw:115,baseWater:110,role:'Consumo residencial, colmados y distribución minorista',prio:3},
    ciudad:{baseKw:195,baseWater:145,role:'Administración, bancos, oficinas y centro CERORED',prio:1},
    puerto:{baseKw:150,baseWater:130,role:'Importaciones, combustible, termoeléctrica y mayoristas',prio:1},
    playa:{baseKw:165,baseWater:155,role:'Hoteles, turismo, restaurantes y alto consumo VIP',prio:2},
    lomas_oeste:{baseKw:85,baseWater:90,role:'Urbanizaciones residenciales y comercios vecinales',prio:3},
    valle_verde:{baseKw:55,baseWater:135,role:'Agricultura, pozos, riego y producción rural',prio:2},
    centro_norte:{baseKw:110,baseWater:75,role:'Almacenes, flotas, terminal y logística regional',prio:2},
    bahia_norte:{baseKw:75,baseWater:85,role:'Pesca artesanal, ecoturismo y comercio costero',prio:3},
    ensanche_sur:{baseKw:80,baseWater:85,role:'Viviendas nuevas, construcción y comercios locales',prio:3},
    parque_ind_sur:{baseKw:160,baseWater:125,role:'Fábricas, reciclaje, generación industrial y materiales',prio:2}
  },

  populationCounts(){
    const counts=Object.fromEntries(this.DIST_IDS.map(d=>[d,0]));
    const people=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
    people.filter(n=>n&&n.n&&n.t!=='dog'&&!n.dead).forEach(n=>{
      const d=typeof distAt==='function'?distAt(n.x||0,n.z||0):'barrio';
      if(counts[d]!==undefined)counts[d]++;
    });
    return counts;
  },

  ensure(){
    if(!S.infra||typeof S.infra!=='object')S.infra=typeof defaultInfra==='function'?defaultInfra():{inited:0,resources:{},crises:[]};
    const inf=S.infra;
    if(!inf.inited||!inf.power||!inf.water||!inf.net||!inf.fuel||!inf.port||!inf.companies||!Object.keys(inf.resources||{}).length){
      this.initState(inf);
    }
    if(!inf.populationBaseline||!Object.keys(inf.populationBaseline).length)inf.populationBaseline=this.populationCounts();
    return inf;
  },

  initState(inf){
    inf.inited=1;
    inf.version=1;
    inf.lastTickD=S.d||1;
    inf.nextSeq=inf.nextSeq||1;
    // 1. Recursos (14)
    inf.resources=inf.resources||{};
    for(const [id,def] of Object.entries(this.RESOURCE_DEFS)){
      if(!inf.resources[id]){
        inf.resources[id]={
          id,n:def.n,unit:def.unit,origin:def.origin,producer:def.producer,
          stock:def.init,cap:def.cap,prod:Math.round(def.cap*0.18),demand:Math.round(def.cap*0.16),
          loss:def.loss,basePrice:def.basePrice,price:def.basePrice,status:'normal'
        };
      }
    }
    // 2. Electricidad (CEROENERGÍA)
    if(!inf.power){
      const subs={};
      this.DIST_IDS.forEach(d=>{
        subs[d]={id:`sub_${d}`,district:d,status:'ok',health:92,demandKw:this.DIST_PROFILE[d].baseKw,suppliedKw:this.DIST_PROFILE[d].baseKw,outageReason:'',repairEta:0};
      });
      inf.power={
        thermo:{name:'Central Termoeléctrica del Puerto',online:1,maxKw:1100,outKw:900,health:88,dieselPerHr:18,fault:0},
        solar:{name:'Parque Solar y Paneles Isla Cero',online:1,maxKw:260,outKw:140,batLevel:75,batCap:200},
        industrial:{name:'Excedente Planta CeroTex Sur',online:1,maxKw:160,outKw:110,health:90},
        totalGenKw:1150,totalDemandKw:1190,reservePct:96,
        substations:subs,
        generators:{
          rosa:{bId:'rosa',on:0,fuel:24,maxFuel:40,fuelType:'gasolina',kw:22,health:88,noise:0.6,running:0},
          clinica:{bId:'clinica',on:1,fuel:80,maxFuel:100,fuelType:'diesel',kw:70,health:95,noise:0.5,running:0},
          banco:{bId:'banco',on:1,fuel:70,maxFuel:90,fuelType:'diesel',kw:55,health:94,noise:0.5,running:0},
          hotel:{bId:'hotel',on:1,fuel:85,maxFuel:120,fuelType:'diesel',kw:95,health:92,noise:0.55,running:0},
          super_lomas:{bId:'super_lomas',on:1,fuel:50,maxFuel:70,fuelType:'diesel',kw:45,health:90,noise:0.55,running:0},
          cerologistica:{bId:'cerologistica',on:1,fuel:65,maxFuel:90,fuelType:'diesel',kw:65,health:90,noise:0.6,running:0},
          fabrica_sur:{bId:'fabrica_sur',on:1,fuel:90,maxFuel:130,fuelType:'diesel',kw:110,health:86,noise:0.75,running:0}
        }
      };
    }
    // 3. Agua (CEROAGUA)
    if(!inf.water){
      const resv={};
      this.DIST_IDS.forEach(d=>{
        resv[d]={id:`dep_${d}`,district:d,level:780,cap:1000,pressure:85,quality:92,leak:0,contaminated:0,demandLpm:this.DIST_PROFILE[d].baseWater};
      });
      inf.water={
        plant:{name:'Planta de Tratamiento CeroAgua',online:1,needsPower:1,powered:1,health:90,prodLpm:950,quality:94,fault:0},
        wells:{name:'Pozos Subterráneos Valle Verde',online:1,health:92,prodLpm:340},
        reservoirs:resv,
        homeTank:{level:85,cap:100,pumpOn:1}
      };
    }
    // 4. Internet / Telecom (CERORED)
    if(!inf.net){
      const nodes={};
      this.DIST_IDS.forEach(d=>{
        nodes[d]={id:`net_${d}`,district:d,status:'activo',health:94,latencyMs:d==='ciudad'?14:28,coverage:d==='valle_verde'?78:95,backup:d==='ciudad'||d==='playa'||d==='centro_norte'?1:0};
      });
      inf.net={
        dataCenter:{name:'Centro de Datos CERORED · Distrito Central',online:1,powered:1,backupBat:90,health:95,fault:0},
        nodes
      };
    }
    // 5. Combustibles (CERO PETRÓLEO)
    if(!inf.fuel){
      inf.fuel={
        terminal:{
          gasolina:{stock:1800,cap:2800,price:1.25},
          diesel:{stock:2100,cap:3200,price:1.10},
          glp:{stock:950,cap:1600,price:0.95}
        },
        stations:{
          gas1:{id:'gas1',n:'Bomba Cero-Oil (Puerto)',district:'puerto',gasolina:420,diesel:480,glp:180,cap:600},
          gas2:{id:'gas2',n:'Estación Sol-Gas (Ciudad)',district:'ciudad',gasolina:380,diesel:320,glp:160,cap:600},
          gas_norte:{id:'gas_norte',n:'Estación Autopista Norte',district:'centro_norte',gasolina:400,diesel:460,glp:200,cap:600},
          taller:{id:'taller',n:'Taller de Chino (Barrio Sur)',district:'barrio',gasolina:220,diesel:160,glp:80,cap:350},
          taller_sur:{id:'taller_sur',n:'Taller Pesado del Sur',district:'parque_ind_sur',gasolina:280,diesel:390,glp:140,cap:500}
        },
        tankersInTransit:[]
      };
    }
    // 6. Inventarios Finitos y Refrigeración de Comercios (Fase F)
    if(!inf.shops||!Object.keys(inf.shops).length){
      const shopDefs=[
        {id:'rosa',n:'Colmado de Rosa',district:'barrio',cold:1},
        {id:'nuevo',n:'Colmado El Nuevo',district:'barrio',cold:1},
        {id:'comedor',n:'Comedor Ejecutivo',district:'ciudad',cold:1},
        {id:'cafe',n:'Café Cristal',district:'ciudad',cold:1},
        {id:'cantina',n:'Cantina del Muelle',district:'puerto',cold:1},
        {id:'oasis',n:'Bar Playa Oasis',district:'playa',cold:1},
        {id:'super_lomas',n:'Supermercado Lomas Express',district:'lomas_oeste',cold:1},
        {id:'finca_valle',n:'Finca Don Tobías',district:'valle_verde',cold:0},
        {id:'mercado_valle',n:'Mercadillo Campesino',district:'valle_verde',cold:0},
        {id:'chiringuito_bahia',n:'Chiringuito El Pescador',district:'bahia_norte',cold:1},
        {id:'colmado_ensanche',n:'Colmado El Ensanche',district:'ensanche_sur',cold:1},
        {id:'comedor_sur',n:'Comedor Industrial El Obrero',district:'parque_ind_sur',cold:1}
      ];
      inf.shops={};
      shopDefs.forEach(sd=>{
        inf.shops[sd.id]={
          id:sd.id,n:sd.n,district:sd.district,hasColdChain:sd.cold,
          stock:{alimentos:36,bebidas:44,perecederos:28,limpieza:18},
          cap:60,fridgeTemp:4.0,spoiledTotal:0,priceMult:1.0,lastRestockDay:S.d||1
        };
      });
    }
    // 7. Puerto: Importaciones y Exportaciones (Fase G)
    if(!inf.port){
      inf.port={
        capacity:100,congestion:18,tariffRate:0.12,delayedDays:0,
        imports:[
          {id:'imp_1',resource:'combustibles',fuelType:'diesel',qty:600,etaDay:(S.d||1)+1,cost:540,status:'en_mar',orderedBy:'CERO PETRÓLEO'},
          {id:'imp_2',resource:'bebidas',qty:240,etaDay:(S.d||1)+2,cost:480,status:'en_mar',orderedBy:'CEROLOGÍSTICA'}
        ],
        exports:[],
        history:[]
      };
    }
    // 8. Registro Central de Empresas (Fase H — públicas, privadas y mixtas)
    if(!inf.companies||!Object.keys(inf.companies).length){
      inf.companies={
        ceroenergia:{id:'ceroenergia',n:'CEROENERGÍA',sector:'Electricidad',ownership:'mixta',owner:'Consorcio Cero / Estado',budget:48000,employees:42,fleet:6,facilities:['Central Termoeléctrica','10 Subestaciones','Parque Solar'],status:'operativa',rev:0,exp:0},
        ceroagua:{id:'ceroagua',n:'CEROAGUA',sector:'Agua Potable',ownership:'publica',owner:'República de Cero',budget:31000,employees:34,fleet:5,facilities:['Planta CeroAgua','Pozos Valle Verde','10 Depósitos'],status:'operativa',rev:0,exp:0},
        cerored:{id:'cerored',n:'CERORED',sector:'Telecomunicaciones',ownership:'privada',owner:'Consorcio Cero',budget:42000,employees:26,fleet:4,facilities:['Centro de Datos Central','10 Nodos Fibra/Antenas'],status:'operativa',rev:0,exp:0},
        ceropetroleo:{id:'ceropetroleo',n:'CERO PETRÓLEO',sector:'Combustibles',ownership:'mixta',owner:'Consorcio / Importadores',budget:56000,employees:28,fleet:7,facilities:['Terminal Portuaria','Depósitos','5 Estaciones'],status:'operativa',rev:0,exp:0},
        cerologistica:{id:'cerologistica',n:'CEROLOGÍSTICA',sector:'Transporte y Mayorista',ownership:'privada',owner:'Grupo Norte S.A.',budget:36000,employees:38,fleet:10,facilities:['Centro Parque Norte','Almacén Puerto'],status:'operativa',rev:0,exp:0},
        coop_valle:{id:'coop_valle',n:'Cooperativa Valle Verde',sector:'Agricultura',ownership:'privada',owner:'Agricultores Asociados',budget:18500,employees:24,fleet:4,facilities:['Finca Don Tobías','Granero y Mercadillo'],status:'operativa',rev:0,exp:0},
        pesquera_bahia:{id:'pesquera_bahia',n:'Pesquera Bahía Esmeralda',sector:'Pesca',ownership:'privada',owner:'Cooperativa Pesquera Norte',budget:14200,employees:16,fleet:4,facilities:['Muelle Pesquero','Chiringuito El Pescador'],status:'operativa',rev:0,exp:0},
        cerotex:{id:'cerotex',n:'CeroTex Industrial',sector:'Industria y Reciclaje',ownership:'privada',owner:'Inversiones Sur',budget:39000,employees:48,fleet:5,facilities:['Fábrica CeroTex Sur','Planta de Reciclaje'],status:'operativa',rev:0,exp:0},
        constructora_sur:{id:'constructora_sur',n:'Constructora Sur',sector:'Construcción',ownership:'privada',owner:'Fideicomiso Ensanche',budget:24000,employees:22,fleet:4,facilities:['Obras Ensanche Sur','Ferretería Muelle'],status:'operativa',rev:0,exp:0}
      };
    }
    if(!inf.playerOps)inf.playerOps={hasGen:0,genFuel:20,hasCisterna:0,cisternaWater:100,contracts:[],profit:0};
    if(!inf.ceroDirector||typeof inf.ceroDirector!=='object'){
      inf.ceroDirector={inited:1,activeStrategy:'beneficio',strategyUntil:0,activeEvent:null,lastDecisionDay:0,publicApproval:35,corporateProfit:0,unpopularActions:0,history:[]};
    }
    if(!Array.isArray(inf.crises))inf.crises=[];
  },

  // =========================================================================
  // FASE B: MOTOR ELÉCTRICO (CEROENERGÍA)
  // =========================================================================
  updatePower(hoursDt){
    const inf=this.ensure();
    const pw=inf.power,fl=inf.fuel.terminal;
    const h=((typeof S!=='undefined'?S.t:420)||420)/60;
    const sun=clamp(Math.sin(((h-6)/12)*Math.PI),0,1)*(1-(typeof RAIN==='number'?RAIN:0)*0.65);

    // 1. Generación Termoeléctrica (consume diésel real!)
    let thermoKw=0;
    if(pw.thermo.online&&!pw.thermo.fault&&fl.diesel.stock>0.5){
      const needDiesel=pw.thermo.dieselPerHr*hoursDt;
      const used=Math.min(fl.diesel.stock,needDiesel);
      fl.diesel.stock=+(fl.diesel.stock-used).toFixed(2);
      const fuelRatio=needDiesel>0?clamp(used/needDiesel,0,1):1;
      thermoKw=Math.round(pw.thermo.maxKw*(pw.thermo.health/100)*fuelRatio);
    }
    pw.thermo.outKw=thermoKw;

    // 2. Generación Solar + Baterías
    const solarRaw=Math.round(pw.solar.maxKw*sun);
    let solarOut=solarRaw;
    if(solarRaw>120&&pw.solar.batLevel<pw.solar.batCap){
      const charge=Math.min(pw.solar.batCap-pw.solar.batLevel,(solarRaw-100)*0.25*hoursDt);
      pw.solar.batLevel=+(pw.solar.batLevel+charge).toFixed(1);
    }else if(solarRaw<40&&pw.solar.batLevel>5){
      const dis=Math.min(pw.solar.batLevel,45*hoursDt);
      pw.solar.batLevel=+(pw.solar.batLevel-dis).toFixed(1);
      solarOut+=Math.round(dis*2.2);
    }
    pw.solar.outKw=solarOut;

    // 3. Excedente Industrial
    const indKw=(pw.industrial.online&&pw.industrial.health>25)?Math.round(pw.industrial.maxKw*(pw.industrial.health/100)):0;
    pw.industrial.outKw=indKw;

    const totalGen=Math.round((thermoKw+solarOut+indKw)*(1-this.RESOURCE_DEFS.electricidad.loss));
    pw.totalGenKw=totalGen;

    // 4. Demanda eléctrica por distrito según horario (pico nocturno 18:00-23:00 y laboral 09:00-17:00)
    const timeMult=(h>=18&&h<=23)?1.22:(h>=9&&h<=17)?1.08:0.74;
    let totalDem=0;
    const population=this.populationCounts();
    const ordered=[...this.DIST_IDS].sort((a,b)=>(this.DIST_PROFILE[a].prio||3)-(this.DIST_PROFILE[b].prio||3));
    ordered.forEach(d=>{
      const sub=pw.substations[d];
      const base=this.DIST_PROFILE[d].baseKw;
      const grown=Math.max(base*.6,base+((population[d]||0)-(inf.populationBaseline[d]||0))*2);
      sub.demandKw=Math.round(grown*timeMult);
      totalDem+=sub.demandKw;
    });
    pw.totalDemandKw=totalDem;
    pw.reservePct=totalDem>0?Math.round((totalGen/totalDem)*100):100;

    // 5. Reparto de carga a las 10 subestaciones (si hay déficit, cortes rotativos en distritos de menor prioridad)
    let remKw=totalGen;
    ordered.forEach(d=>{
      const sub=pw.substations[d];
      const civic=typeof PATRIMONIO!=='undefined'?PATRIMONIO.districtBoosts(d):null;
      const localSolar=civic?civic.powerKw:0;
      if(sub.status==='averia'){
        sub.suppliedKw=localSolar;
        if(localSolar>=sub.demandKw*0.5){sub.status='sobrecarga';sub.outageReason='Respaldo solar comunitario activo'}
        return;
      }
      const needFromGrid=Math.max(0,sub.demandKw-localSolar);
      if(remKw>=needFromGrid){
        sub.suppliedKw=sub.demandKw;
        remKw-=needFromGrid;
        sub.status='ok';sub.outageReason='';
      }else if(remKw+localSolar>=sub.demandKw*0.55){
        sub.suppliedKw=remKw+localSolar;
        remKw=0;
        sub.status='sobrecarga';sub.outageReason=localSolar?'Respaldo solar comunitario (déficit red)':'Déficit de generación CEROENERGÍA';
      }else if(civic&&civic.preventsRollingCut){
        sub.suppliedKw=Math.max(localSolar,Math.round(sub.demandKw*0.6));
        sub.status='ok';sub.outageReason='Blindaje solar comunitario activo';
      }else{
        sub.suppliedKw=0;
        sub.status='corte_rotativo';sub.outageReason='Apagón por déficit de generación';
      }
    });

    // 6. Generadores privados: se activan automáticamente en cortes y consumen combustible real
    for(const g of Object.values(pw.generators)){
      const b=typeof B!=='undefined'?B.find(x=>x.int&&x.int.id===g.bId):null;
      const d=b?(b.expDistrict||b.sty||'barrio'):'barrio';
      const gridDown=(typeof BLK!=='undefined'&&BLK)||pw.substations[d].status==='averia'||pw.substations[d].status==='corte_rotativo';
      if(g.on&&gridDown&&g.health>15&&g.fuel>0.1){
        g.running=1;
        g.fuel=Math.max(0,+(g.fuel-1.8*hoursDt).toFixed(2));
        g.health=Math.max(10,+(g.health-0.35*hoursDt).toFixed(1));
      }else{
        g.running=0;
      }
    }

    // Actualizar recurso central electricidad
    const rEl=inf.resources.electricidad;
    rEl.prod=totalGen;rEl.demand=totalDem;rEl.stock=totalGen;
    rEl.status=pw.reservePct<65?'critico':pw.reservePct<90?'escaso':pw.reservePct<102?'tenso':'normal';
    rEl.price=+(1.0+(rEl.status==='critico'?0.45:rEl.status==='escaso'?0.22:0)).toFixed(2);
  },

  getBuildingPowerState(bId,distId){
    const inf=this.ensure();
    const d=distId||'barrio';
    if(typeof WSD!=='undefined'){
      WSD.ensure();
      const entity=Object.values(WSD.entities||{}).find(item=>item.id===bId||item.ref&&item.ref.int&&item.ref.int.id===bId);
      const parcelId=entity&&entity.parcelId;
      if(parcelId&&WSD.infrastructure&&WSD.infrastructure.electricity){
        const node=WSD.infrastructure.electricity.nodes[`electricity_${parcelId}`];
        if(node&&!node.available)return {hasPower:false,mode:'wsd_desconectado',kw:0,reason:node.reason||'Conexion espacial cerrada'};
      }
    }
    const ub=typeof UBOX!=='undefined'?UBOX.find(u=>u.bId===bId):null;
    if(ub&&ub.cutUntil>(typeof tm==='number'?tm:0))return {hasPower:false,mode:'desconectado',kw:0,reason:'Breaker exterior cortado'};
    const g=inf.power.generators[bId];
    const sub=inf.power.substations[d]||inf.power.substations.barrio;
    const gridOk=sub&&sub.status!=='averia'&&sub.status!=='corte_rotativo'&&!(typeof BLK!=='undefined'&&BLK);
    if(gridOk)return {hasPower:true,mode:sub.status==='sobrecarga'?'inestable':'conectado',kw:sub.suppliedKw,reason:sub.outageReason||'Red CEROENERGÍA'};
    if(g&&g.on&&g.fuel>0.1&&g.health>15){
      g.running=1;
      return {hasPower:true,mode:'generador',kw:g.kw,reason:`Generador privado (${Math.round(g.fuel)}L)`};
    }
    const u=typeof BIZ_UTIL!=='undefined'&&BIZ_UTIL[bId];
    if(u&&u.gen&&!g)return {hasPower:true,mode:'bateria',kw:15,reason:'Inversor/batería de respaldo'};
    return {hasPower:false,mode:'sin_suministro',kw:0,reason:(sub&&sub.outageReason)||'Sin suministro eléctrico'};
  },

  // =========================================================================
  // FASE C: MOTOR DE AGUA (CEROAGUA — bombas dependen de electricidad!)
  // =========================================================================
  updateWater(hoursDt){
    const inf=this.ensure();
    const wa=inf.water;
    const population=this.populationCounts();
    // La planta de tratamiento en Puerto REQUIERE electricidad real de la red (subestación Puerto) para bombear!
    const subP=inf.power.substations.puerto;
    wa.plant.powered=(subP&&(subP.status==='ok'||subP.status==='sobrecarga')&&!(typeof BLK!=='undefined'&&BLK))?1:0;
    const plantOut=(wa.plant.online&&!wa.plant.fault&&wa.plant.powered)?Math.round(wa.plant.prodLpm*(wa.plant.health/100)):0;
    const wellOut=wa.wells.online?Math.round(wa.wells.prodLpm*(wa.wells.health/100)):0;
    const totalProd=plantOut+wellOut;

    let totalLevel=0,totalCap=0,totalDem=0;
    const share=totalProd/this.DIST_IDS.length;
    this.DIST_IDS.forEach(d=>{
      const r=wa.reservoirs[d];
      const civic=typeof PATRIMONIO!=='undefined'?PATRIMONIO.districtBoosts(d):null;
      const base=this.DIST_PROFILE[d].baseWater;
      r.demandLpm=Math.round(Math.max(base*.6,base+((population[d]||0)-(inf.populationBaseline[d]||0))*1.5));
      const dem=r.demandLpm*(r.leak?1.45:1.0);
      totalDem+=dem;
      const netFlow=(share+(civic?civic.waterLpm:0)-dem)*hoursDt*0.45;
      r.level=clamp(+(r.level+netFlow).toFixed(1),0,r.cap);
      const rawPressure=Math.round(clamp((r.level/r.cap)*100*(wa.plant.powered?1:0.55)*(r.leak?0.6:1),0,100));
      r.pressure=civic&&civic.minPressure?Math.max(rawPressure,civic.minPressure):rawPressure;
      const baseQ=r.contaminated?Math.max(20,r.quality-5):Math.min(96,wa.plant.quality);
      r.quality=civic&&civic.qualityBoost?Math.min(100,baseQ+civic.qualityBoost):baseQ;
      totalLevel+=r.level;totalCap+=r.cap;
    });

    // Tinaco/cisterna doméstico del jugador
    const curD=typeof pl!=='undefined'&&typeof distAt==='function'?distAt(pl.x,pl.z):'barrio';
    const localR=wa.reservoirs[curD]||wa.reservoirs.barrio;
    if(localR.pressure>=30&&wa.homeTank.level<wa.homeTank.cap){
      wa.homeTank.level=Math.min(wa.homeTank.cap,+(wa.homeTank.level+8*hoursDt).toFixed(1));
    }else if(localR.pressure<20&&wa.homeTank.level>0){
      wa.homeTank.level=Math.max(0,+(wa.homeTank.level-4*hoursDt).toFixed(1));
    }
    if(typeof tickHomeUtilities==='function')tickHomeUtilities(hoursDt);

    const rWa=inf.resources.agua_potable;
    rWa.prod=totalProd;rWa.demand=Math.round(totalDem);rWa.stock=Math.round(totalLevel/5);
    const pct=totalCap>0?(totalLevel/totalCap)*100:0;
    rWa.status=pct<22?'critico':pct<45?'escaso':pct<65?'tenso':'normal';
    rWa.price=+(1.0+(rWa.status==='critico'?0.6:rWa.status==='escaso'?0.25:0)).toFixed(2);
  },

  getBuildingWaterState(distId,isHome){
    const inf=this.ensure();
    const d=distId||'barrio';
    if(typeof WSD!=='undefined'){
      WSD.ensure();
      const districtParcels=Object.values(WSD.parcels||{}).filter(parcel=>parcel.district===d);
      const isolated=districtParcels.length&&districtParcels.every(parcel=>{
        const node=WSD.infrastructure&&WSD.infrastructure.water&&WSD.infrastructure.water.nodes[`water_${parcel.id}`];
        return node&&!node.available;
      });
      if(isolated)return {hasWater:false,pressure:0,quality:0,source:'wsd_sin_conexion',reason:'Conexiones WSD de agua desconectadas'};
    }
    const r=inf.water.reservoirs[d]||inf.water.reservoirs.barrio;
    if(r.pressure>=20&&!r.contaminated)return {hasWater:true,pressure:r.pressure,quality:r.quality,source:'red',reason:'Red CEROAGUA'};
    if(isHome&&S.util&&S.util.tinaco&&(inf.water.homeTank.level>2||(S.water&&S.water.storage&&S.water.storage.tinaco&&S.water.storage.tinacoLevel>0)||(S.water&&S.water.storage.cisterna&&S.water.storage.cisternaLevel>0))){
      const src=(S.water&&S.water.storage&&S.water.storage.tinaco&&S.water.storage.tinacoLevel>0)?'tinaco':(S.water&&S.water.storage.cisterna&&S.water.storage.cisternaLevel>0)?'cisterna':'hogar';
      const lvl=src==='tinaco'?S.water.storage.tinacoLevel:(src==='cisterna'?S.water.storage.cisternaLevel:inf.water.homeTank.level);
      return {hasWater:true,pressure:45,quality:88,source:src,reason:`Reserva propia · ${src} (${Math.round(lvl)}%)`};
    }
    return {hasWater:false,pressure:r.pressure,quality:r.quality,source:'sin_agua',reason:r.contaminated?'Agua contaminada en sector':!inf.water.plant.powered?'Bombas CEROAGUA sin electricidad':'Baja presión / depósito vacío'};
  },

  // =========================================================================
  // FASE D: MOTOR DE TELECOMUNICACIONES (CERORED)
  // =========================================================================
  updateTelecom(hoursDt){
    const inf=this.ensure();
    const nt=inf.net;
    const dcPwr=this.getBuildingPowerState('consorcio','ciudad');
    nt.dataCenter.powered=dcPwr.hasPower?1:0;
    if(!nt.dataCenter.powered&&nt.dataCenter.backupBat>0){
      nt.dataCenter.backupBat=Math.max(0,+(nt.dataCenter.backupBat-6*hoursDt).toFixed(1));
    }else if(nt.dataCenter.powered){
      nt.dataCenter.backupBat=Math.min(100,+(nt.dataCenter.backupBat+10*hoursDt).toFixed(1));
    }
    const dcUp=nt.dataCenter.online&&!nt.dataCenter.fault&&(nt.dataCenter.powered||nt.dataCenter.backupBat>2);
    let upCount=0;
    this.DIST_IDS.forEach(d=>{
      const nd=nt.nodes[d];
      const sub=inf.power.substations[d];
      const dPwr=sub&&sub.status!=='averia'&&sub.status!=='corte_rotativo';
      if(!dcUp||nd.health<20){nd.status='caido';nd.latencyMs=999}
      else if(!dPwr){nd.status=nd.backup?'respaldo':'caido';nd.latencyMs=nd.backup?95:999}
      else if(nd.health<65||(typeof RAIN==='number'&&RAIN>0.75)){nd.status='lento';nd.latencyMs=120}
      else{nd.status='activo';nd.latencyMs=d==='ciudad'?14:26}
      if(nd.status!=='caido')upCount++;
    });
    const rNet=inf.resources.internet;
    rNet.stock=Math.round((upCount/this.DIST_IDS.length)*100);
    rNet.status=rNet.stock<40?'critico':rNet.stock<70?'escaso':rNet.stock<90?'tenso':'normal';
  },

  getDistrictNetState(distId){
    const inf=this.ensure();
    if(typeof WSD!=='undefined'){
      WSD.ensure();
      const districtParcels=Object.values(WSD.parcels||{}).filter(parcel=>parcel.district===distId);
      if(districtParcels.length){
        const connected=districtParcels.some(parcel=>{
          const node=WSD.infrastructure&&WSD.infrastructure.telecom&&WSD.infrastructure.telecom.nodes[`telecom_${parcel.id}`];
          return node&&node.available;
        });
        if(!connected)return {id:`net_${distId}`,district:distId,status:'caido',health:0,latencyMs:999,coverage:0,backup:0,wsdConnected:false};
      }
    }
    return (inf.net.nodes[distId]||inf.net.nodes.barrio);
  },

  // =========================================================================
  // FASE E & F: COMBUSTIBLES (CERO PETRÓLEO), INVENTARIOS FINITOS Y REFRIGERACIÓN
  // =========================================================================
  updateFuelAndShops(hoursDt){
    const inf=this.ensure();
    const term=inf.fuel.terminal;
    // Consumo vehicular agregado de la isla + actualización de precios
    const vBurn=2.4*hoursDt;
    term.gasolina.stock=Math.max(0,+(term.gasolina.stock-vBurn).toFixed(2));
    term.glp.stock=Math.max(0,+(term.glp.stock-1.1*hoursDt).toFixed(2));
    const totalFuel=term.gasolina.stock+term.diesel.stock+term.glp.stock;
    const rF=inf.resources.combustibles;
    rF.stock=Math.round(totalFuel);
    rF.status=totalFuel<1200?'critico':totalFuel<2400?'escaso':totalFuel<3600?'tenso':'normal';
    const fMult=rF.status==='critico'?1.55:rF.status==='escaso'?1.25:1.0;
    term.gasolina.price=+(1.25*fMult).toFixed(2);
    term.diesel.price=+(1.10*fMult).toFixed(2);
    term.glp.price=+(0.95*fMult).toFixed(2);

    // Inventarios finitos y refrigeración en comercios
    let totalFood=0,totalBev=0;
    for(const sh of Object.values(inf.shops)){
      const pwr=this.getBuildingPowerState(sh.id,sh.district);
      // Refrigeración real: si no hay luz, la nevera se calienta y deteriora perecederos!
      if(sh.hasColdChain){
        if(pwr.hasPower){
          sh.fridgeTemp=Math.max(3.5,+(sh.fridgeTemp-3.5*hoursDt).toFixed(1));
        }else{
          sh.fridgeTemp=Math.min(26,+(sh.fridgeTemp+4.2*hoursDt).toFixed(1));
          if(sh.fridgeTemp>=12&&sh.stock.perecederos>0){
            const lost=Math.min(sh.stock.perecederos,Math.max(1,Math.round(2.5*hoursDt)));
            sh.stock.perecederos-=lost;
            sh.spoiledTotal+=lost;
          }
        }
      }
      // Consumo normal de clientes NPC
      const cons=0.9*hoursDt;
      sh.stock.alimentos=Math.max(0,+(sh.stock.alimentos-cons).toFixed(1));
      sh.stock.bebidas=Math.max(0,+(sh.stock.bebidas-cons*1.1).toFixed(1));
      sh.stock.perecederos=Math.max(0,+(sh.stock.perecederos-cons*0.7).toFixed(1));
      const fillRatio=(sh.stock.alimentos+sh.stock.bebidas+sh.stock.perecederos)/(sh.cap*3);
      sh.priceMult=fillRatio<0.2?1.45:fillRatio<0.45?1.2:1.0;
      totalFood+=sh.stock.alimentos+sh.stock.perecederos;
      totalBev+=sh.stock.bebidas;
    }
    inf.resources.alimentos.stock=Math.round(totalFood*2.2);
    inf.resources.bebidas.stock=Math.round(totalBev*2.5);
    inf.resources.alimentos.status=totalFood<180?'critico':totalFood<340?'escaso':'normal';
    inf.resources.bebidas.status=totalBev<160?'critico':totalBev<300?'escaso':'normal';
  },

  dispatchFuelTanker(stationId,fuelType,liters){
    const inf=this.ensure();
    const st=inf.fuel.stations[stationId];
    const term=inf.fuel.terminal[fuelType||'gasolina'];
    if(!st||!term)return {ok:false,msg:'Estación o tipo de combustible inválido.'};
    const qty=Math.min(liters||120,term.stock,st.cap-(st[fuelType]||0));
    if(qty<=0)return {ok:false,msg:'Sin combustible disponible en terminal o tanque lleno.'};
    term.stock=+(term.stock-qty).toFixed(1);
    st[fuelType]=+((st[fuelType]||0)+qty).toFixed(1);
    if(typeof VEH_WORLD!=='undefined'&&VEH_WORLD.dispatchLogisticsTruck)VEH_WORLD.dispatchLogisticsTruck(stationId,Math.round(qty/10));
    return {ok:true,qty,msg:`🚛 Cisterna CERO PETRÓLEO entregó ${Math.round(qty)}L de ${fuelType} en ${st.n}.`};
  },

  servicePowerFaults(){
    const inf=this.ensure(),company=inf.companies.ceroenergia;
    const faults=Object.values(inf.power.substations).filter(sub=>sub.status==='averia');
    if(inf.power.thermo.fault)faults.unshift(inf.power.thermo);
    company.repairBacklog=faults.length;
    if(!faults.length){company.backlogDays=0;return}
    const technicians=company.technicians??Math.max(1,Math.floor(company.employees/8));
    if((company.busyTechnicians||0)>=technicians){
      company.backlogDays=(company.backlogDays||0)+1;
      if(company.backlogDays>=3&&company.budget>=250){
        company.budget-=250;company.employees++;company.technicians=technicians+1;
        company.backlogDays=0;
      }
      return;
    }
    const fault=faults[0];
    if(fault===inf.power.thermo){fault.fault=0;fault.health=Math.max(fault.health,82)}
    else{fault.status='ok';fault.health=Math.max(fault.health,75);fault.outageReason=''}
    company.repairBacklog=faults.length-1;
    company.backlogDays=0;
  },

  dispatchSupplyTruck(shopId,cat,qty){
    const inf=this.ensure();
    const sh=inf.shops[shopId];
    if(!sh)return {ok:false,msg:'Comercio no encontrado.'};
    const k=cat||'alimentos';
    const add=Math.min(qty||18,Math.max(0,sh.cap-sh.stock[k]));
    if(add<=0)return {ok:false,msg:`${sh.n} ya tiene su almacén de ${k} lleno.`};
    sh.stock[k]=+(sh.stock[k]+add).toFixed(1);
    sh.lastRestockDay=S.d||1;
    if(typeof VEH_WORLD!=='undefined'&&VEH_WORLD.dispatchLogisticsTruck)VEH_WORLD.dispatchLogisticsTruck(shopId,Math.round(add));
    return {ok:true,qty:add,msg:`🚛 Camión CEROLOGÍSTICA abasteció +${Math.round(add)}u de ${k} en ${sh.n}.`};
  },

  consumeShopStock(shopId,cat,qty){
    const inf=this.ensure();
    const sh=inf.shops[shopId];
    if(!sh)return {ok:true,priceMult:1};
    const k=cat||'alimentos';
    const need=qty||1;
    if((sh.stock[k]||0)<need)return {ok:false,msg:`📦 ${sh.n} está sin stock de ${k} (esperando camión de reparto).`};
    sh.stock[k]=Math.max(0,+(sh.stock[k]-need).toFixed(1));
    return {ok:true,priceMult:sh.priceMult||1,remaining:sh.stock[k]};
  },

  // =========================================================================
  // FASE G: IMPORTACIONES Y EXPORTACIONES PORTUARIAS
  // =========================================================================
  orderImport(resId,qty,byPlayer){
    const inf=this.ensure();
    const def=this.RESOURCE_DEFS[resId];
    if(!def)return {ok:false,msg:'Recurso inválido.'};
    const q=Math.max(10,Number(qty)||100);
    const baseCost=Math.round(q*def.basePrice*(1+inf.port.tariffRate)*0.65);
    if(byPlayer){
      if(S.m<baseCost)return {ok:false,msg:`Necesitas $${baseCost} (incluye arancel portuario ${Math.round(inf.port.tariffRate*100)}%).`};
      S.m-=baseCost;
    }
    const ord={
      id:`imp_${inf.nextSeq++}`,resource:resId,fuelType:resId==='combustibles'?'diesel':null,
      qty:q,etaDay:(S.d||1)+1+inf.port.delayedDays,cost:baseCost,status:'en_mar',orderedBy:byPlayer?'Jugador':'CEROLOGÍSTICA'
    };
    inf.port.imports.push(ord);
    return {ok:true,order:ord,msg:`🚢 Importación #${ord.id} (${q} ${def.unit} de ${def.n}) llegará al Puerto el día ${ord.etaDay} ($${baseCost}).`};
  },

  exportGoods(resId,qty,byPlayer){
    const inf=this.ensure();
    const r=inf.resources[resId];
    if(!r||r.stock<qty)return {ok:false,msg:'Inventario insular insuficiente para exportar.'};
    const q=Math.max(10,Number(qty)||40);
    r.stock=Math.max(0,r.stock-q);
    const rev=Math.round(q*r.basePrice*(1-inf.port.tariffRate)*1.25);
    if(byPlayer){S.m+=rev;H('m',4);inf.playerOps.profit+=rev}
    const exp={id:`exp_${inf.nextSeq++}`,resource:resId,qty:q,day:S.d||1,revenue:rev,by:byPlayer?'Jugador':'Puerto'};
    inf.port.exports.unshift(exp);
    inf.port.exports=inf.port.exports.slice(0,15);
    news(`🚢 Exportación desde el Puerto: ${q} ${r.unit} de ${r.n} (+$${rev}).`);
    return {ok:true,revenue:rev,msg:`🚢 Exportaste ${q} ${r.unit} de ${r.n} por +$${rev}.`};
  },

  processPortArrivals(){
    const inf=this.ensure();
    const today=S.d||1;
    if((inf.port.closedUntilD||0)>=today)return;
    for(const imp of inf.port.imports){
      if(imp.status==='en_mar'&&today>=imp.etaDay){
        imp.status='recibido';
        if(imp.resource==='combustibles'){
          inf.fuel.terminal.diesel.stock=Math.min(inf.fuel.terminal.diesel.cap,inf.fuel.terminal.diesel.stock+imp.qty*0.6);
          inf.fuel.terminal.gasolina.stock=Math.min(inf.fuel.terminal.gasolina.cap,inf.fuel.terminal.gasolina.stock+imp.qty*0.4);
        }else if(inf.resources[imp.resource]){
          const r=inf.resources[imp.resource];
          r.stock=Math.min(r.cap,r.stock+imp.qty);
        }
        if(imp.orderedBy==='Jugador'){
          const gain=Math.round(imp.cost*1.32);
          S.m+=gain;inf.playerOps.profit+=(gain-imp.cost);
          toast(`🚢 Llegó tu importación #${imp.id}: venta mayorista +$${gain}`);
        }
        inf.port.history.unshift({d:today,txt:`Recibida importación ${imp.qty} ${imp.resource} (${imp.orderedBy})`});
      }
    }
    inf.port.imports=inf.port.imports.filter(i=>i.status==='en_mar');
    inf.port.history=inf.port.history.slice(0,15);
  },

  updateIndustrialProduction(){
    const inf=this.ensure(),r=inf.resources.industriales,company=inf.companies.cerotex;
    const demand=Math.max(0,r.demand||0);
    const ratio=r.stock/Math.max(1,r.cap);
    const stopped=company.status!=='operativa';
    const output=stopped?0:ratio>.8?Math.max(12,Math.round(demand*.25)):
      ratio<.25?Math.max(110,Math.round(demand*.8)):85;
    const sold=Math.min(r.stock+output,Math.round(demand*.35));
    r.prod=output;
    r.stock=Math.max(0,Math.min(r.cap,r.stock+output-sold));
    r.price=+(r.basePrice*(ratio>.8?.85:ratio<.25?1.2:1)).toFixed(2);
    r.status=ratio<.2?'escaso':ratio>.8?'excedente':'normal';
    company.rev=(company.rev||0)+Math.round(sold*r.price);
    if(stopped)company.employees=Math.max(0,company.employees-2);
    else if((S.d||1)%7===0&&ratio>.8)company.employees=Math.max(20,company.employees-1);
    else if((S.d||1)%7===0&&ratio<.25&&company.budget>1000)company.employees=Math.min(60,company.employees+1);
  },

  updateImportMarket(){
    const inf=this.ensure(),r=inf.resources.importados;
    r.stock=Math.max(0,r.stock-Math.max(0,Math.round((r.demand||0)*.35)));
    const ratio=r.stock/Math.max(1,r.cap);
    r.status=ratio<.12?'critico':ratio<.3?'escaso':ratio<.55?'tenso':'normal';
    r.price=+(r.basePrice*(ratio<.12?1.8:ratio<.3?1.45:ratio<.55?1.18:1)).toFixed(2);
    if(r.stock<250&&!inf.port.imports.some(i=>i.resource==='importados'&&i.status==='en_mar')){
      this.orderImport('importados',500,false);
    }
  },

  // =========================================================================
  // FASE I: INTERACCIONES FÍSICAS Y JUGABILIDAD EMERGENTE
  // =========================================================================
  toggleGenerator(bId){
    const inf=this.ensure();
    const g=inf.power.generators[bId];
    if(!g)return 'Este edificio no tiene generador privado instalado.';
    g.on=g.on?0:1;
    if(!g.on)g.running=0;
    return `🔋 Generador de ${bId} ${g.on?'ACTIVADO (listo para respaldo)':'APAGADO'}. Combustible: ${Math.round(g.fuel)}/${g.maxFuel}L.`;
  },

  refuelGenerator(bId){
    const inf=this.ensure();
    const g=inf.power.generators[bId];
    if(!g)return 'Sin generador.';
    const need=Math.round(g.maxFuel-g.fuel);
    if(need<2)return 'El tanque del generador ya está lleno.';
    const cost=Math.max(8,Math.round(need*0.8));
    if(S.m<cost)return `Necesitas $${cost} para repostar ${need}L.`;
    S.m-=cost;g.fuel=g.maxFuel;
    return `⛽ Repostaste el generador de ${bId} (+${need}L por $${cost}).`;
  },

  onUboxSabotage(bId,distId){
    const inf=this.ensure();
    const sh=inf.shops[bId];
    if(sh&&sh.hasColdChain){
      sh.fridgeTemp=Math.min(22,sh.fridgeTemp+7);
      const lost=Math.min(sh.stock.perecederos,4);
      sh.stock.perecederos=Math.max(0,sh.stock.perecederos-lost);
      sh.spoiledTotal+=lost;
      return `⚠️ Al cortar la luz de ${sh.n}, sus neveras subieron a ${sh.fridgeTemp}°C y perdió ${lost}u de mercancía.`;
    }
    return '';
  },

  playerSellBackupPower(){
    const inf=this.ensure();
    if(!inf.playerOps.hasGen){
      if(S.m<180)return 'Necesitas $180 para comprar tu generador portátil comercial.';
      S.m-=180;inf.playerOps.hasGen=1;inf.playerOps.genFuel=30;
      return '🔋 ¡Compraste tu propio Generador Portátil ($180)! Ahora puedes vender respaldo eléctrico a vecinos durante apagones.';
    }
    if(inf.playerOps.genFuel<6)return 'Tu generador está sin gasolina. Repóstalo por $12 primero.';
    const anyCut=Object.values(inf.power.substations).some(s=>s.status!=='ok')||(typeof BLK!=='undefined'&&BLK);
    const pay=anyCut?68:36;
    inf.playerOps.genFuel-=6;S.m+=pay;inf.playerOps.profit+=pay;H('g',4);adv(60,'work');
    return `⚡ Vendiste energía de respaldo a comercios vecinos (+$${pay}${anyCut?' · tarifa de emergencia por apagón':''}).`;
  },

  playerDeliverWater(){
    const inf=this.ensure();
    if(!inf.playerOps.hasCisterna){
      if(S.m<140)return 'Necesitas $140 para equipar tanque cisterna portátil.';
      S.m-=140;inf.playerOps.hasCisterna=1;inf.playerOps.cisternaWater=100;
      return '💧 ¡Equipaste tanque cisterna ($140)! Ya puedes repartir agua en sectores con baja presión.';
    }
    const lowW=Object.values(inf.water.reservoirs).some(r=>r.pressure<50);
    const pay=lowW?64:34;
    S.m+=pay;inf.playerOps.profit+=pay;H('g',4);adv(60,'work');
    return `💧 Entregaste agua potable a hogares y negocios (+$${pay}${lowW?' · alta demanda por escasez':''}).`;
  },

  playerRepairFault(kind,distId,opts){
    const inf=this.ensure();
    if(S.e<15)return 'Estás demasiado cansado para reparar infraestructura.';
    let plan=null;
    if(kind==='power'){
      const sub=inf.power.substations[distId];
      if(inf.power.thermo.fault){
        plan={title:'⚡ Reparar Central Termoeléctrica',mins:90,energy:14,minigame:'electric',apply:()=>{inf.power.thermo.fault=0;inf.power.thermo.health=85;S.m+=95;H('g',6);return '⚡ Reparaste la avería en la Central Termoeléctrica (+$95).'}};
      }else if(sub&&sub.status!=='ok'){
        plan={title:`⚡ Reparar subestación (${DINFO[distId]?DINFO[distId].n:distId})`,mins:60,energy:14,minigame:'electric',apply:()=>{sub.status='ok';sub.health=90;sub.outageReason='';S.m+=62;H('g',5);if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('relief_event',{district:distId||'barrio',sourceId:'substation',playerInvolved:true,summary:`Subestación reparada en ${distId}`,data:{kind:'power'},cooldown:6});return `⚡ Reparaste transformador/subestación en ${DINFO[distId]?DINFO[distId].n:distId} (+$62).`}};
      }else return 'La red eléctrica de ese sector está operando normal.';
    }else if(kind==='water'){
      const r=inf.water.reservoirs[distId];
      if(inf.water.plant.fault){
        plan={title:'💧 Reparar bombas Planta CeroAgua',mins:90,energy:14,apply:()=>{inf.water.plant.fault=0;inf.water.plant.health=88;S.m+=90;H('g',6);return '💧 Reparaste las bombas de Planta CeroAgua (+$90).'}};
      }else if(r&&(r.leak||r.contaminated)){
        plan={title:`💧 Reparar fuga en ${DINFO[distId]?DINFO[distId].n:distId}`,mins:60,energy:14,apply:()=>{r.leak=0;r.contaminated=0;r.pressure=Math.max(r.pressure,65);S.m+=58;H('g',5);return `💧 Reparaste fuga/tubería en ${DINFO[distId]?DINFO[distId].n:distId} (+$58).`}};
      }else return 'No hay fugas activas en ese sector.';
    }else if(kind==='net'){
      const nd=inf.net.nodes[distId];
      if(inf.net.dataCenter.fault){
        plan={title:'📡 Restablecer Centro de Datos CERORED',mins:75,energy:14,minigame:'electric',apply:()=>{inf.net.dataCenter.fault=0;inf.net.dataCenter.health=92;S.m+=85;H('m',5);return '📡 Restableciste el Centro de Datos CERORED (+$85).'}};
      }else if(nd&&nd.status!=='activo'){
        plan={title:`📡 Reparar nodo CERORED (${DINFO[distId]?DINFO[distId].n:distId})`,mins:50,energy:14,minigame:'electric',apply:()=>{nd.health=95;nd.status='activo';S.m+=54;H('m',4);return `📡 Reiniciaste y reparaste el nodo CERORED en ${DINFO[distId]?DINFO[distId].n:distId} (+$54).`}};
      }else return 'El nodo de internet de ese sector está activo.';
    }else return 'Tipo de reparación desconocido.';

    const liveBrowser=!opts?.instant&&typeof document!=='undefined'&&document.body;
    if(liveBrowser&&plan.minigame&&typeof ACTIVITIES!=='undefined'&&ACTIVITIES.run){
      return ACTIVITIES.run(plan.minigame,{title:plan.title,energy:plan.energy,minutes:plan.mins,work:true,settle(win){
        if(!win)return 'No lograste cerrar el circuito. La avería sigue activa.';
        const msg=plan.apply();
        if(typeof save==='function')save();
        return msg;
      }});
    }
    if(liveBrowser&&typeof WORK_SHIFT!=='undefined'&&WORK_SHIFT.start){
      return WORK_SHIFT.start({title:plan.title,subtitle:'Intervención técnica presencial',timed:true,durationSec:5,gameMinutes:plan.mins,anim:'hammer',maxRadius:2.8,onComplete:()=>{
        S.e=Math.max(0,S.e-plan.energy);
        const msg=plan.apply();
        if(typeof save==='function')save();
        return msg;
      }});
    }
    S.e=Math.max(0,S.e-plan.energy);
    const msg=plan.apply();
    adv(plan.mins,'work');
    if(typeof save==='function')save();
    return msg;
  },

  // =========================================================================
  // FASE J: 5 CRISIS SISTÉMICAS ENCADENADAS (A, B, C, D, E)
  // =========================================================================
  triggerCrisis(kind,days){
    const inf=this.ensure();
    const id=`crs_${kind}_${S.d||1}`;
    if(inf.crises.some(c=>c.kind===kind&&c.active))return {ok:false,msg:'Esa crisis ya está activa.'};
    let title='',desc='';
    if(kind==='apagon_general'){
      title='⚡ Crisis A: Apagón General por Avería Termoeléctrica';
      desc='Fallo en la Central Termoeléctrica: cortes rotativos, generadores quemando combustible, neveras calentándose y bombas CEROAGUA sin presión.';
      inf.power.thermo.fault=1;
      inf.power.substations.barrio.status='averia';
      inf.power.substations.ensanche_sur.status='corte_rotativo';
      if(typeof BLK!=='undefined')BLK=true;
      if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('power_cut',{district:'barrio',summary:'Crisis A: Apagón general por fallo termoeléctrico',cooldown:6});
    }else if(kind==='escasez_agua'){
      title='💧 Crisis B: Escasez de Agua en Planta CeroAgua';
      desc='Fallo en el bombeo principal: depósitos cayendo, presión baja en varios distritos y alta demanda de agua embotellada y cisternas.';
      inf.water.plant.fault=1;
      inf.water.reservoirs.barrio.level=140;inf.water.reservoirs.barrio.leak=1;
      inf.water.reservoirs.lomas_oeste.level=180;
    }else if(kind==='retraso_puerto'){
      title='🚢 Crisis C: Retraso de Importaciones en el Puerto';
      const closure=Math.max(2,Math.min(14,Math.round(days||2)));
      desc=`Congestión portuaria detiene arribos durante ${closure} días. Escasean importados y combustible.`;
      inf.port.delayedDays=closure;inf.port.closedUntilD=(S.d||1)+closure-1;inf.port.congestion=88;
      inf.fuel.terminal.diesel.stock=Math.min(inf.fuel.terminal.diesel.stock,520);
      inf.fuel.terminal.gasolina.stock=Math.min(inf.fuel.terminal.gasolina.stock,480);
      if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('logistics_disrupted',{district:'puerto',summary:'Crisis C: Retraso portuario y caída de suministros',cooldown:6});
    }else if(kind==='caida_cerored'){
      title='📡 Crisis D: Caída de Telecomunicaciones CERORED';
      desc='Avería en el Centro de Datos CERORED: ATMs en modo limitado, CeroShop/CeroEats lentos; los comercios operan en efectivo local.';
      inf.net.dataCenter.fault=1;
      inf.net.nodes.barrio.health=15;inf.net.nodes.lomas_oeste.health=15;
    }else if(kind==='tormenta_tropical'){
      title='⛈️ Crisis E: Tormenta Tropical sobre Isla Cero';
      desc='Vientos y lluvia dañan postes, bajan generación solar, rompen tuberías y aumentan la demanda de suministros esenciales.';
      inf.power.substations.lomas_oeste.status='averia';
      inf.water.reservoirs.valle_verde.leak=1;
      if(typeof S!=='undefined')S.ev='tormenta';
    }else return {ok:false,msg:'Crisis desconocida.'};

    const cr={id,kind,title,desc,day:S.d||1,active:1};
    inf.crises.unshift(cr);
    inf.crises=inf.crises.slice(0,8);
    this.updatePower(0.5);this.updateWater(0.5);this.updateTelecom(0.5);this.updateFuelAndShops(0.5);
    if(typeof news==='function')news(`🚨 ${title}`);
    if(typeof toast==='function')toast(`🚨 ${title}`);
    return {ok:true,crisis:cr};
  },

  // =========================================================================
  // FASE K: INTERFAZ CERO-TEL («🌐 Infraestructura y Redes») + MAPA DE REDES
  // =========================================================================
  drawNetworkMap(layer){
    const mc=typeof $==='function'?$('mm'):null;if(!mc)return;
    const inf=this.ensure();
    const lyr=layer||this._mapLayer||'power';
    this._mapLayer=lyr;
    if(typeof WORLD_EXP!=='undefined'&&WORLD_EXP.drawIslandMap)WORLD_EXP.drawIslandMap();
    const g=mc.getContext('2d'),W=mc.width,H=mc.height;
    const zIdx=clamp((S.worldExp&&S.worldExp.mapZoom!==undefined)?S.worldExp.mapZoom:0,0,5);
    const zCfg=(typeof WORLD_EXP!=='undefined'&&WORLD_EXP.ZOOM_LEVELS[zIdx])||{span:330};
    const half=zCfg.span/2;
    const cx=zIdx===0?-10:(typeof pl!=='undefined'?pl.x:0);
    const cz=zIdx===0?-36:(typeof pl!=='undefined'?pl.z:0);
    const mx=x=>((x-(cx-half))/zCfg.span)*W;
    const mz=z=>((z-(cz-half))/zCfg.span)*H;

    const hub={power:[48,13],water:[48,13],net:[-15,-88],logistics:[12,-142]}[lyr]||[0,0];
    const col={power:'#facc15',water:'#38bdf8',net:'#a855f7',logistics:'#f97316'}[lyr]||'#fff';
    g.save();
    for(const d of this.DIST_IDS){
      const cfg=typeof WSD!=='undefined'&&WSD.DISTRICTS[d];if(!cfg)continue;
      const x1=mx(hub[0]),y1=mz(hub[1]),x2=mx(cfg.ref.x),y2=mz(cfg.ref.z);
      let ok=true;
      if(lyr==='power')ok=inf.power.substations[d].status==='ok';
      else if(lyr==='water')ok=inf.water.reservoirs[d].pressure>=30;
      else if(lyr==='net')ok=inf.net.nodes[d].status==='activo';
      g.strokeStyle=ok?col:'#ef4444';
      g.lineWidth=ok?2:2.4;
      g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
      g.fillStyle=ok?col:'#ef4444';
      g.beginPath();g.arc(x2,y2,4.5,0,7);g.fill();
    }
    g.fillStyle='rgba(15,23,42,0.86)';g.fillRect(6,28,158,18);
    g.font='800 10px system-ui';g.fillStyle=col;g.textAlign='left';
    const lbl={power:'⚡ Red Eléctrica',water:'💧 Red de Agua',net:'📡 Red CERORED',logistics:'🚛 Rutas Logísticas'}[lyr];
    g.fillText(`Mapa: ${lbl}`,11,40);
    g.restore();
  },

  openInfraApp(tab){
    const inf=this.ensure();
    const t=tab||'resumen';
    const pw=inf.power,wa=inf.water,nt=inf.net,fl=inf.fuel.terminal;
    let html='',body='';
    const ops=[
      ['⚡ Resumen 10 Distritos',()=>{this.openInfraApp('resumen');return ''},'cat'],
      ['🗺️ Mapa de Redes',()=>{this.openInfraApp('redes');return ''},'cat'],
      ['📦 14 Recursos y Escasez',()=>{this.openInfraApp('recursos');return ''},'cat'],
      ['🚢 Puerto (Import/Export)',()=>{this.openInfraApp('puerto');return ''},'cat'],
      ['🏢 Empresas',()=>{this.openInfraApp('empresas');return ''},'cat'],
      ['🎩 Director CERO',()=>{this.openInfraApp('director');return ''},'cat'],
      ['🛠️ Intervenir / Negocios',()=>{this.openInfraApp('operaciones');return ''},'cat']
    ];
    if(t==='resumen'){
      body=`CEROENERGÍA: ${pw.totalGenKw}/${pw.totalDemandKw} kW (${pw.reservePct}%) · Termo: ${pw.thermo.outKw}kW · Solar: ${pw.solar.outKw}kW\nCEROAGUA: Planta ${wa.plant.powered?'⚡Con luz':'🔴Sin luz'} · Combustible: Gas ${Math.round(fl.gasolina.stock)}L / Diésel ${Math.round(fl.diesel.stock)}L / GLP ${Math.round(fl.glp.stock)}L`;
      html=`<div class="card"><h4><span>🌐 Estado de Infraestructura · 10 Distritos</span><span>${pw.reservePct}% kW</span></h4>`
        +this.DIST_IDS.map(d=>{
          const sub=pw.substations[d],r=wa.reservoirs[d],nd=nt.nodes[d];
          const dn=(typeof DINFO!=='undefined'&&DINFO[d]&&DINFO[d].n)||d;
          return `<div style="font-size:11px;padding:2px 0;border-bottom:1px solid var(--bd)"><b>${esc(dn)}</b> · ⚡${sub.status} (${sub.suppliedKw}/${sub.demandKw}kW) · 💧${r.pressure}% · 📡${nd.status}</div>`;
        }).join('')+`</div>`;
    }else if(t==='redes'){
      body='Selecciona la capa de red a visualizar sobre el mapa de los 10 distritos (verde/color = operativa, rojo = fallo/escasez).';
      ops.push(
        ['⚡ Capa Red Eléctrica',()=>{this._mapLayer='power';this.openInfraApp('redes');return ''}],
        ['💧 Capa Red de Agua',()=>{this._mapLayer='water';this.openInfraApp('redes');return ''}],
        ['📡 Capa Red CERORED',()=>{this._mapLayer='net';this.openInfraApp('redes');return ''}],
        ['🚛 Capa Rutas Logísticas',()=>{this._mapLayer='logistics';this.openInfraApp('redes');return ''}]
      );
    }else if(t==='recursos'){
      body='Estado de los 14 recursos sistémicos de Isla Cero (stock finito, oferta/demanda y precios reales).';
      html=`<div class="card"><h4><span>📦 14 Recursos de Isla Cero</span><span>Precios Dinámicos</span></h4>`
        +Object.values(inf.resources).map(r=>`<div style="font-size:11px;padding:2px 0;border-bottom:1px solid var(--bd)"><b>${esc(r.n)}</b>: ${r.stock}/${r.cap}${r.unit} · <b>${esc(r.status.toUpperCase())}</b> · $${r.price} <span style="color:var(--mut)">(${esc(r.producer)})</span></div>`).join('')+`</div>`;
    }else if(t==='puerto'){
      body=`Puerto de Isla Cero · Congestión: ${inf.port.congestion}% · Arancel: ${Math.round(inf.port.tariffRate*100)}% · Retraso: ${inf.port.delayedDays}d`;
      html=`<div class="card"><h4><span>🚢 Operaciones Portuarias</span><span>${inf.port.imports.length} en mar</span></h4>`
        +(inf.port.imports.length?inf.port.imports.map(i=>`<div style="font-size:11px">📥 #${i.id}: ${i.qty} ${i.resource} → Día ${i.etaDay} (${i.orderedBy})</div>`).join(''):'<div style="color:var(--mut)">Sin buques entrantes.</div>')+`</div>`;
      ops.push(
        ['📥 Importar lote de Bebidas (100u · venta +32%)',()=>{toast(this.orderImport('bebidas',100,true).msg);this.openInfraApp('puerto');return ''}],
        ['📥 Importar Diésel / Combustible (200L)',()=>{toast(this.orderImport('combustibles',200,true).msg);this.openInfraApp('puerto');return ''}],
        ['📤 Exportar Productos Agrícolas (40u)',()=>{toast(this.exportGoods('agricolas',40,true).msg);this.openInfraApp('puerto');return ''}],
        ['📤 Exportar Productos Pesqueros (30u)',()=>{toast(this.exportGoods('pesqueros',30,true).msg);this.openInfraApp('puerto');return ''}]
      );
    }else if(t==='empresas'){
      body='Empresas públicas, privadas y mixtas que operan la infraestructura de Isla Cero.';
      html=`<div class="card"><h4><span>🏢 Registro de Empresas</span><span>${Object.keys(inf.companies).length} activas</span></h4>`
        +Object.values(inf.companies).map(c=>`<div style="font-size:11px;padding:2px 0;border-bottom:1px solid var(--bd)"><b>${esc(c.n)}</b> (${esc(c.ownership)}) · ${esc(c.sector)} · 👥${c.employees} · 🚛${c.fleet} · $${c.budget}</div>`).join('')+`</div>`;
    }else if(t==='director'){
      const d=inf.ceroDirector||{},ev=d.activeEvent,evInfo=ev?this.directorText(ev.type):null;
      body=`Director Ejecutivo CERO\nEstrategia: ${d.activeStrategy==='beneficio'?'Lucro máximo':d.activeStrategy==='control'?'Estabilidad social':'Crisis controlada'}\nAprobación pública: ${d.publicApproval||0}% · Beneficio corporativo: $${d.corporateProfit||0}`;
      html=`<div class="card"><h4><span>🎩 Director de Empresas CERO</span><span>${esc(d.publicApproval||0)}% aprobación</span></h4>`
        +`<div class="kv"><div class="kvi"><small>Estrategia</small><strong>${esc(d.activeStrategy==='beneficio'?'Lucro máximo':d.activeStrategy==='control'?'Estabilidad social':'Crisis comercial')}</strong></div><div class="kvi"><small>Beneficio acumulado</small><strong>$${d.corporateProfit||0}</strong></div></div></div>`
        +(ev?`<div class="card"><h4><span>${evInfo.icon} ${esc(evInfo.title)}</span><span>${ev.remaining}d restantes</span></h4><div>${esc(evInfo.text)}</div><div style="font-size:11px;color:var(--mut);margin-top:4px">Severidad ${ev.severity}/3</div></div>`:'<div class="card"><h4>🟢 Sin crisis activa</h4><div>El Director mantiene operaciones ordinarias.</div></div>')
        +`<div class="card"><h4>Historial de decisiones</h4>${(d.history||[]).slice(0,8).map(x=>`<div style="font-size:11px;padding:2px 0;border-bottom:1px solid var(--bd)">Día ${x.d}: ${esc(x.text||x.type)}${x.days?' · '+x.days+'d':''}</div>`).join('')||'<span style="color:var(--mut)">Sin decisiones registradas.</span>'}</div>`;
      ops.push(
        ['💰 Estrategia: Lucro máximo',()=>{toast(this.setDirectorStrategy('beneficio'));this.openInfraApp('director');return ''}],
        ['⚖️ Estrategia: Estabilidad social',()=>{toast(this.setDirectorStrategy('control'));this.openInfraApp('director');return ''}],
        ['🌪️ Estrategia: Crisis comercial',()=>{toast(this.setDirectorStrategy('crisis'));this.openInfraApp('director');return ''}],
        ['📰 Presionar al Director por suministro justo',()=>{const dd=inf.ceroDirector;dd.publicApproval=Math.min(100,(dd.publicApproval||0)+12);dd.corporateProfit=Math.max(0,(dd.corporateProfit||0)-15);if(dd.activeEvent&&dd.activeEvent.severity>1)dd.activeEvent.remaining=1;toast('Presión vecinal registrada: el Director reduce el lucro y anticipa el fin de la medida.');this.openInfraApp('director');return ''}]
      );
    }else if(t==='operaciones'){
      const curD=typeof pl!=='undefined'&&typeof distAt==='function'?distAt(pl.x,pl.z):'barrio';
      body=`Intervención directa en ${DINFO[curD]?DINFO[curD].n:curD} · Ganancias acumuladas: $${inf.playerOps.profit}\nLas reparaciones de luz, agua y red deben realizarse presencialmente en una caja UBOX o planta del distrito.`;
      ops.push(
        [inf.playerOps.hasGen?'⚡ Vender respaldo eléctrico a vecinos':'🔋 Comprar Generador Portátil ($180)',()=>{toast(this.playerSellBackupPower());this.openInfraApp('operaciones');return ''}],
        [inf.playerOps.hasCisterna?'💧 Repartir agua con cisterna':'💧 Equipar Tanque Cisterna ($140)',()=>{toast(this.playerDeliverWater());this.openInfraApp('operaciones');return ''}],
        ['📍 Marcar en GPS la caja UBOX más cercana para reparar',()=>{
          const boxes=typeof UBOX!=='undefined'&&Array.isArray(UBOX)?UBOX.slice().sort((a,b)=>Math.hypot(a.x-(pl?.x||0),a.z-(pl?.z||0))-Math.hypot(b.x-(pl?.x||0),b.z-(pl?.z||0))):[];
          const target=boxes[0];
          if(target&&typeof NAV_HUD!=='undefined'&&NAV_HUD.setCustomWaypoint){
            NAV_HUD.setCustomWaypoint(target.x,target.z,target.n||'Caja UBOX');
            closeDlg();
            toast(`📍 GPS marcado hacia ${target.n||'Caja UBOX'}. Acércate para reparar averías en persona.`);
            return '';
          }
          toast('Acércate a cualquier caja exterior UBOX o planta de servicios para reparar averías.');
          return '';
        }],
        ['🚛 Abastecer camión de comida al Colmado de Rosa',()=>{toast(this.dispatchSupplyTruck('rosa','alimentos',20).msg);this.openInfraApp('operaciones');return ''}]
      );
    }
    ops.push(['← Volver al Teléfono',()=>{menu();return ''},'cls']);
    show({n:'🌐 Infraestructura y Redes · Isla Cero',phone:1,map:t==='redes',o:()=>ops},body,html);
    if(t==='redes')this.drawNetworkMap(this._mapLayer);
  },

  // =========================================================================
  // FASE K-2: DIRECTOR DE EMPRESAS CERO · LUCRO Y CRISIS EMERGENTES
  // =========================================================================
  directorText(event){
    const copy={
      sequia:{title:'Sequía prolongada',icon:'🏜️',text:'CEROAGUA redujo reservas y elevó el costo de agua embotellada.'},
      apagones:{title:'Apagones prolongados',icon:'⚡',text:'CEROENERGÍA mantiene cortes rotativos para priorizar hoteles y zona VIP.'},
      inflacion:{title:'Inflación artificial',icon:'📈',text:'CEROLOGÍSTICA y comercios aplicaron ajustes extraordinarios a la isla.'},
      deflacion:{title:'Liquidación controlada',icon:'📉',text:'Las empresas liberaron inventario con descuentos temporales.'},
      impuestos:{title:'Nuevo impuesto CERO',icon:'🧾',text:'La Asamblea aprobó tarifas adicionales sobre vivienda y servicios.'},
      estabilizacion:{title:'Estabilización empresarial',icon:'⚖️',text:'El Director volvió a distribuir recursos con prioridad pública.'}
    };
    return copy[event]||copy.estabilizacion;
  },
  startDirectorEvent(type,days,severity){
    const inf=this.ensure(),d=inf.ceroDirector;
    days=Math.max(2,Math.min(9,days||4));severity=Math.max(1,Math.min(3,severity||2));
    d.activeEvent={type,remaining:days,severity,startedDay:S.d||1};
    d.lastDecisionDay=S.d||1;
    const entry={d:S.d||1,type,text:this.directorText(type).title,days,severity};
    d.history.unshift(entry);d.history=d.history.slice(0,20);
    if(type==='sequia'){
      Object.values(inf.water.reservoirs).forEach(r=>{r.level=Math.max(80,r.level-days*70*severity*.12);r.pressure=Math.max(18,r.pressure-days*4*severity);});
      inf.resources.agua_potable.price=+(inf.resources.agua_potable.price*(1+.12*severity)).toFixed(2);
      d.publicApproval=Math.max(0,d.publicApproval-5*severity);
      d.corporateProfit+=12*severity;
    }else if(type==='apagones'){
      Object.entries(inf.power.substations).forEach(([key,sub])=>{if(!['ciudad','playa','centro_norte'].includes(key)&&severity>=2)sub.status='corte_rotativo';sub.outageReason='Plan de lucro CEROENERGÍA';});
      Object.values(inf.shops).forEach(sh=>{sh.fridgeTemp=Math.min(18,sh.fridgeTemp+6*severity);});
      d.publicApproval=Math.max(0,d.publicApproval-7*severity);d.corporateProfit+=18*severity;
    }else if(type==='inflacion'){
      PM=+(PM*(1+.12*severity)).toFixed(2);
      Object.values(inf.resources).forEach(r=>r.price=+(r.price*(1+.09*severity)).toFixed(2));
      d.publicApproval=Math.max(0,d.publicApproval-6*severity);d.corporateProfit+=24*severity;
    }else if(type==='deflacion'){
      PM=Math.max(.72,+(PM*(1-.09*severity)).toFixed(2));
      Object.values(inf.resources).forEach(r=>r.price=Math.max(.65,+(r.price*(1-.08*severity)).toFixed(2)));
      d.publicApproval=Math.min(100,d.publicApproval+4*severity);d.corporateProfit+=8*severity;
    }else if(type==='impuestos'){
      S.ceroTax=(S.ceroTax||0)+(days*severity*4);
      d.publicApproval=Math.max(0,d.publicApproval-8*severity);d.corporateProfit+=30*severity;
      if(typeof msg==='function')msg('Dirección de CERO','Nuevo impuesto temporal: cada contrato y recibo pesa más durante la crisis.');
    }
    d.unpopularActions++;
    if(typeof news==='function')news(`${this.directorText(type).icon} ${this.directorText(type).title}: ${this.directorText(type).text}`);
    return d.activeEvent;
  },
  tickDirector(){
    const inf=this.ensure(),d=inf.ceroDirector;
    d.history=Array.isArray(d.history)?d.history:[];
    d.lastDecisionDay=d.lastDecisionDay||0;
    if(d.activeEvent&&d.activeEvent.type==='inflacion')PM=+(PM*(1+.10*d.activeEvent.severity)).toFixed(2);
    if(d.activeEvent&&d.activeEvent.type==='deflacion')PM=Math.max(.72,+(PM*(1-.07*d.activeEvent.severity)).toFixed(2));
    if(d.activeEvent){
      d.activeEvent.remaining-=1;
      if(d.activeEvent.remaining<=0){
        const ended=d.activeEvent.type;
        d.activeEvent=null;d.strategyUntil=Math.max(d.strategyUntil||0,(S.d||1)+2);
        if(ended==='sequia')Object.values(inf.water.reservoirs).forEach(r=>r.pressure=Math.min(r.pressure+10,85));
        if(ended==='apagones')Object.values(inf.power.substations).forEach(sub=>{if(sub.status==='corte_rotativo'){sub.status='ok';sub.outageReason='';}});
        d.publicApproval=Math.min(100,d.publicApproval+(ended==='deflacion'||ended==='estabilizacion'?8:3));
        if(typeof news==='function')news(`El Director CERO cerró la medida «${this.directorText(ended).title}».`);
      }
    }
    if(d.lastDecisionDay===S.d||d.activeEvent)return d.activeEvent;
    d.lastDecisionDay=S.d||1;
    const score=Math.random();
    let type;
    if(d.activeStrategy==='beneficio'){
      type=score<.26?'inflacion':score<.48?'sequia':score<.68?'apagones':score<.86?'impuestos':'deflacion';
    }else if(d.activeStrategy==='control'){
      type=score<.5?'estabilizacion':score<.7?'deflacion':score<.88?'apagones':'sequia';
    }else{
      type=score<.22?'sequia':score<.44?'apagones':score<.68?'inflacion':score<.84?'impuestos':'estabilizacion';
    }
    if(type==='estabilizacion'){d.publicApproval=Math.min(100,d.publicApproval+5);d.activeEvent={type,remaining:2,severity:1,startedDay:S.d||1};d.history.unshift({d:S.d||1,type,text:'Estabilización empresarial',days:2,severity:1});d.history=d.history.slice(0,20);return d.activeEvent;}
    return this.startDirectorEvent(type,3+Math.floor(Math.random()*4),1+Math.floor(Math.random()*3));
  },
  setDirectorStrategy(strategy){
    const inf=this.ensure(),d=inf.ceroDirector;
    if(!['beneficio','control','crisis'].includes(strategy))return 'Estrategia inválida.';
    d.activeStrategy=strategy;d.strategyUntil=(S.d||1)+7;d.lastDecisionDay=(S.d||1)-1;
    d.publicApproval=Math.max(0,Math.min(100,d.publicApproval+(strategy==='control'?8:strategy==='beneficio'?-3:-10)));
    d.history.unshift({d:S.d||1,type:'estrategia',text:strategy==='beneficio'?'Lucro máximo':strategy==='control'?'Estabilidad social':'Crisis comercial controlada',days:7,severity:1});
    d.history=d.history.slice(0,20);
    return strategy==='beneficio'?'El Director priorizará tarifas y escasez artificial para maximizar ganancias.':strategy==='control'?'El Director priorizará suministro estable y aprobación pública.':'El Director acelerará crisis aprovechables. Riesgo de descontento masivo.';
  },

  // =========================================================================
  // FASE L: TICK AGREGADO DE ALTO RENDIMIENTO + TICK DIARIO
  // =========================================================================
  tick(dt){
    if(!this._inited)return;
    this._accDt+=dt;
    if(this._accDt<4.0)return;
    const hoursDt=this._accDt/60;
    this._accDt=0;
    this.updatePower(hoursDt);
    this.updateWater(hoursDt);
    this.updateTelecom(hoursDt);
    this.updateFuelAndShops(hoursDt);
  },

  dailyTick(){
    const inf=this.ensure();
    inf.lastTickD=S.d||1;
    this.tickDirector();
    if(S.ceroTax>0){S.m=Math.max(0,S.m-Math.min(S.ceroTax,15));addCeroBillCharge(Math.round(S.ceroTax*.5),'Contribución trasladada al recibo CERO','contribucion');S.ceroTax=Math.max(0,S.ceroTax-Math.ceil(S.ceroTax*.35));}
    // 1. Procesar llegadas portuarias y reponer automáticamente si terminal baja
    if(inf.port.delayedDays>0)inf.port.delayedDays=Math.max(0,inf.port.delayedDays-1);
    this.processPortArrivals();
    this.updateImportMarket();
    if(inf.fuel.terminal.diesel.stock<900&&!inf.port.imports.some(i=>i.resource==='combustibles')){
      this.orderImport('combustibles',700,false);
    }
    // 2. Despacho automático de camiones cisterna y suministros por empresas
    for(const st of Object.values(inf.fuel.stations)){
      if(st.gasolina<180)this.dispatchFuelTanker(st.id,'gasolina',160);
      if(st.diesel<180)this.dispatchFuelTanker(st.id,'diesel',160);
    }
    for(const sh of Object.values(inf.shops)){
      if(sh.stock.alimentos<14)this.dispatchSupplyTruck(sh.id,'alimentos',22);
      if(sh.stock.bebidas<14)this.dispatchSupplyTruck(sh.id,'bebidas',24);
      if(sh.stock.perecederos<10)this.dispatchSupplyTruck(sh.id,'perecederos',18);
    }
    // 3. Producción agrícola/pesquera diaria de Valle Verde y Bahía Esmeralda
    inf.resources.agricolas.stock=Math.min(inf.resources.agricolas.cap,inf.resources.agricolas.stock+(inf.water.reservoirs.valle_verde.pressure>=30?120:40));
    inf.resources.pesqueros.stock=Math.min(inf.resources.pesqueros.cap,inf.resources.pesqueros.stock+75);
    this.updateIndustrialProduction();
    // 4. Reparación automática progresiva por cuadrillas de empresas
    if(typeof NPC_SERVICES==='undefined')this.servicePowerFaults();
    if(inf.water.plant.fault&&Math.random()<0.45){inf.water.plant.fault=0;inf.water.plant.health=85;news('💧 Técnicos de CEROAGUA restablecieron el bombeo principal.')}
    if(inf.net.dataCenter.fault&&Math.random()<0.5){inf.net.dataCenter.fault=0;inf.net.dataCenter.health=90;news('📡 Ingenieros de CERORED recuperaron el Centro de Datos.')}
  },

  init(){
    if(this._inited)return;
    this._inited=true;
    this.ensure();
    this.updatePower(0.1);
    this.updateWater(0.1);
    this.updateTelecom(0.1);
    this.updateFuelAndShops(0.1);
  }
};

INFRA.init();
