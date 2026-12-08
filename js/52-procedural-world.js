// ISLA CERO - Generador procedural urbano completo y determinista.
const PROC_WORLD=(()=>{
  const VERSION=15;
  const TARGETS=[
    {category:'residencial',subcategory:'vivienda',count:14,sizes:[[6,4],[4,4],[6,6]],names:['Vivienda modular','Casa de patio','Casa compacta','Residencia barrial'],colors:['#d4a373','#e9c46a','#84a59d','#c9a66b']},
    {category:'comercial',subcategory:'comercio',count:14,sizes:[[6,4],[4,4],[6,6]],names:['Colmado','Tienda de barrio','Taller comercial','Mercado local','Cafeteria'],colors:['#f4a261','#e76f51','#90be6d','#ffd166']},
    {category:'institucional',subcategory:'publico',count:8,sizes:[[6,6],[8,6]],names:['Centro comunitario','Puesto de servicios','Clínica barrial','Oficina municipal'],colors:['#577590','#43aa8b','#3a86ff']},
    {category:'industrial',subcategory:'taller_almacen',count:10,sizes:[[8,6],[6,6],[6,4]],names:['Almacen local','Taller industrial','Deposito','Planta de servicios'],colors:['#8d99ae','#6c757d','#7c828a']},
    {category:'recreativa',subcategory:'turismo_ocio',count:8,sizes:[[6,4],[4,4],[8,6]],names:['Hotel local','Casino barrial','Club costero','Heladeria'],colors:['#06b6d4','#fb7185','#fde047','#38bdf8']}
  ];
  const DISTRICT_PREFERENCES={
    residencial:['barrio','lomas_oeste','ensanche_sur','valle_verde','ciudad','playa'],
    comercial:['barrio','ciudad','puerto','playa','centro_norte','bahia_norte','ensanche_sur','parque_ind_sur'],
    institucional:['barrio','ciudad','centro_norte','ensanche_sur','lomas_oeste'],
    industrial:['puerto','parque_ind_sur','centro_norte','barrio'],
    recreativa:['playa','bahia_norte','barrio','ciudad']
  };

  const NAME_SETS={
    residencial:[
      'Residencias {place}','Villas {place}','Conjunto Habitacional {place}','Casas {place}','Residencia {place}',
      'Complejo {place}','Apartamentos Brisas de {place}','Casa Familiar {place}','Urbanización {place}'
    ],
    comercial:[
      'Colmado El {symbol}','Mercado {place}','Mini Market {symbol}','Ferretería {symbol}',
      'Farmacia {symbol}','Taller {surname}','Panadería {place}','Cafetería {symbol}','Boutique {place}'
    ],
    institucional:[
      'Centro Comunitario {place}','Clínica Comunitaria {place}','Biblioteca {place}',
      'Oficina Municipal de {place}','Escuela Técnica {place}','Centro de Servicios {place}',
      'Guardería {symbol}','Unidad Deportiva {place}'
    ],
    industrial:[
      'Almacén {symbol}','Depósito Central {place}','Taller Industrial {surname}',
      'Planta de Servicios {place}','Distribuidora {symbol}','Fábrica {place}','Logística {place}'
    ],
    recreativa:[
      'Hotel {symbol}','Café {symbol}','Heladería {symbol}','Club Recreativo {place}',
      'Hotel Playa {symbol}','Oasis {place}','Terraza {place}','Casino {symbol}'
    ]
  };
  const PLACE_NAMES={
    barrio:'Barrio Sur',ciudad:'Distrito Central',puerto:'El Puerto',playa:'Costa Dorada',
    lomas_oeste:'Lomas del Oeste',valle_verde:'Valle Verde',centro_norte:'Parque Norte',
    bahia_norte:'Bahía Esmeralda',ensanche_sur:'Ensanche Sur',parque_ind_sur:'Complejo Sur'
  };
  const SYMBOLS=['Sol','Luna','Ceiba','Caribe','Estrella','Palmera','Horizonte','Arena','Cero','Esperanza','Progreso','Jardín','Mar','Puerto','Aurora'];
  const SURNAMES=['Martínez','Rodríguez','Santana','Pérez','Ramírez','Jiménez','Castillo','De León','Méndez','Cruz'];

  function makeRandom(seed){
    let state=(Number(seed)>>>0)||1;
    return ()=>{
      state=(state+0x6D2B79F5)>>>0;
      let t=state;
      t=Math.imul(t^(t>>>15),t|1);
      t^=t+Math.imul(t^(t>>>7),t|61);
      return((t^(t>>>14))>>>0)/4294967296;
    };
  }
  function shuffled(list,random){
    const result=list.slice();
    for(let i=result.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  function alignedCenter(origin,size){
    return Math.round((origin-size/2)/2)*2+size/2;
  }
  function parcelOrder(parcels,random){
    const groups={};
    for(const parcel of parcels)(groups[parcel.district]||(groups[parcel.district]=[])).push(parcel);
    for(const district of Object.keys(groups))groups[district]=shuffled(groups[district],random);
    const districts=shuffled(Object.keys(groups),random),ordered=[];
    let remaining=true;
    while(remaining){
      remaining=false;
      for(const district of districts){
        if(groups[district].length){ordered.push(groups[district].pop());remaining=true}
      }
    }
    return ordered;
  }

  function generatedName(category,district,random,usedNames){
    const place=PLACE_NAMES[district]||district.replace(/_/g,' ');
    const symbol=SYMBOLS[Math.floor(random()*SYMBOLS.length)];
    const surname=SURNAMES[Math.floor(random()*SURNAMES.length)];
    const patterns=NAME_SETS[category]||NAME_SETS.comercial;
    for(let pass=0;pass<patterns.length*2;pass++){
      const pattern=patterns[Math.floor(random()*patterns.length)];
      const name=pattern.replace('{place}',place).replace('{symbol}',symbol).replace('{surname}',surname);
      if(!usedNames.has(name)){
        usedNames.add(name);
        return name;
      }
    }
    let number=2;
    let name;
    do{
      name=`${place} · Unidad ${number++}`;
    }while(usedNames.has(name));
    usedNames.add(name);
    return name;
  }

  function removePrevious(ids){
    const targets=new Set(ids||[]);
    if(typeof B!=='undefined'){
      for(const building of B){
        if(building.proceduralWorld&&building.wsdId)targets.add(building.wsdId);
      }
    }
    const oldBuildings=Array.from(targets)
      .map(id=>typeof WSD!=='undefined'&&WSD.entities[id]&&WSD.entities[id].ref)
      .filter(Boolean);
    const belongsToRemoved=owner=>oldBuildings.includes(owner)||oldBuildings.includes(owner&&owner.b);
    if(typeof B!=='undefined'){
      for(let i=B.length-1;i>=0;i--){
        const building=B[i];
        const id=building.wsdId||(building.int&&building.int.id?`bld_${building.int.id}`:'');
        if(targets.has(id)||building.proceduralWorld)B.splice(i,1);
      }
    }
    if(typeof FP!=='undefined'){
      for(let i=FP.length-1;i>=0;i--){
        const rect=FP[i];
        if(!Array.isArray(rect)||rect.length<4)continue;
        if(rect.modelOwner&&(targets.has(rect.modelOwner.wsdId)||targets.has(rect.modelOwner.int&&`bld_${rect.modelOwner.int.id}`)||belongsToRemoved(rect.modelOwner)))FP.splice(i,1);
      }
    }
    if(typeof CO!=='undefined'){
      for(let i=CO.length-1;i>=0;i--){
        const rect=CO[i];
        if(rect.modelOwner&&(targets.has(rect.modelOwner.wsdId)||targets.has(rect.modelOwner.int&&`bld_${rect.modelOwner.int.id}`)||belongsToRemoved(rect.modelOwner)))CO.splice(i,1);
      }
    }
    if(typeof MOBJ!=='undefined')for(let i=MOBJ.length-1;i>=0;i--)if(belongsToRemoved(MOBJ[i]))MOBJ.splice(i,1);
    if(typeof ST!=='undefined')for(let i=ST.length-1;i>=0;i--)if(belongsToRemoved(ST[i]))ST.splice(i,1);
    if(typeof UBOX!=='undefined'){
      for(let i=UBOX.length-1;i>=0;i--)if(targets.has(UBOX[i].bId)||targets.has(UBOX[i].spatialEntityId))UBOX.splice(i,1);
    }
    if(typeof FLOORS!=='undefined'){
      for(const floorId of Object.keys(FLOORS)){
        if(floorId.startsWith('proc_')||/^proc_|^proc_/.test(floorId))delete FLOORS[floorId];
      }
    }
    if(typeof S!=='undefined'&&S.bizEco&&S.bizEco.businesses){
      for(const [id,biz] of Object.entries(S.bizEco.businesses)){
        if(id.startsWith('proc_biz_'))delete S.bizEco.businesses[id];
      }
    }
    if(typeof S!=='undefined'&&S.infra&&S.infra.shops){
      for(const [id,shop] of Object.entries(S.infra.shops)){
        if(id.startsWith('shop_proc_'))delete S.infra.shops[id];
      }
    }
  }

  function resetSpatial(){
    const districtIds=new Set(['barrio','ciudad','puerto','playa']);
    if(typeof WORLD_EXP!=='undefined'){
      for(const id of Object.keys(WORLD_EXP.EXPANSION_DISTRICTS||{}))districtIds.add(id);
      for(const id of Object.keys((S.worldExp&&S.worldExp.customDistricts)||{}))districtIds.add(id);
    }
    const districts={};
    for(const id of districtIds)if(WSD.DISTRICTS[id])districts[id]=WSD.DISTRICTS[id];
    WSD.DISTRICTS=districts;
    WSD._inited=false;
    WSD._utilitiesChecked=false;
    WSD.entities={};
    WSD.parcels={};
    WSD.index={};
    for(const id of districtIds)WSD.index[id]=[];
    WSD.rejectedBuilds=[];
    WSD.GRID.blocks={};
    WSD.GRID.occupancy={};
    WSD.INT._inited=false;
    WSD.INT.interiors={};
  }

  function initializeWorldSystems(){
    if(typeof WORLD_EXP!=='undefined'&&WORLD_EXP.registerAllIntoWSD)WORLD_EXP.registerAllIntoWSD();
    if(typeof INTERIOR!=='undefined')INTERIOR.ensure();
    if(typeof WSD!=='undefined'){
      WSD.ensure();
      WSD.INT.ensure();
      if(typeof WORLD_EXP!=='undefined'&&WORLD_EXP.registerAllIntoWSD){
        WORLD_EXP.registerAllIntoWSD();
        WSD.syncExistingWorld();
      }
    }
    if(typeof BIZ_ECO!=='undefined')BIZ_ECO.ensure();
    if(typeof NPC_SETTLEMENTS!=='undefined'&&NPC_SETTLEMENTS.ensure)NPC_SETTLEMENTS.ensure();
  }

  function floorLayout(category,bid,name){
    const floorId=`proc_${String(bid).replace(/^proc_/,'')}`;
    if(typeof FLOORS==='undefined')return floorId;
    if(FLOORS[floorId])return floorId;
    const isResidential=category==='residencial';
    const isCommercial=category==='comercial';
    const isIndustrial=category==='industrial';
    const isInstitutional=category==='institucional';
    const isRecreativa=category==='recreativa';
    const ent=typeof WSD!=='undefined'&&WSD.entities&&WSD.entities[bid]?WSD.entities[bid]:null;
    const w=ent?Math.max(8,Math.min(18,ent.w)):isIndustrial?16:isCommercial?14:12;
    const d=ent?Math.max(8,Math.min(14,ent.d)):isIndustrial?12:isResidential?12:10;
    const floor={
      id:floorId,n:`🏗️ ${name}`,w,d,h:isIndustrial?3.8:3.2,wc:isIndustrial?'#9ca3af':isInstitutional?'#bfdbfe':'#fef3c7',
      sp:[0,d/2-1.2],win:'#bfdbfe',
      zones:[],
      walls:[],
      st:[],
      npcs:[]
    };
    floor.zones=[];
    if(isResidential){
      floor.zones=[
        {x:-w/2,z:-d/2,w:w/2,d:d,c:'#d6a77a',lb:'Dormitorio'},
        {x:0,z:-d/2,w:w/2,d:d,c:'#cbd5e1',lb:'Sala y cocina'},
        {x:-w/2,z:0,w:w,d:d/2,c:'#bae6fd',lb:'Baño y pasillo'}
      ];
      floor.st=[
        {k:'bed',n:'Cama funcional',x:-w/4,z:-d/3,w:2.2,d:1.4,h:.65,c:'#2563eb',sol:1},
        {k:'table',n:'Mesa familiar',x:w/4,z:-d/4,w:2.3,d:1.1,h:.75,c:'#92400e',sol:1},
        {k:'sofa',n:'Sillón de sala',x:w/4,z:d/4,w:2.6,d:.9,h:.9,c:'#64748b',sol:1},
        {k:'fridge',n:'Nevera doméstica',x:-w/2+.8,z:d/4,w:.9,d:.8,h:1.8,c:'#e0f2fe',sol:1},
        {k:'wardrobe',n:'Armario',x:-w/2+.8,z:-d/2+.9,w:.9,d:1.2,h:2,c:'#b45309',sol:1},
      ];
    }else if(isCommercial){
      floor.zones=[
        {x:-w/2,z:-d/2,w:d,d:d,c:'#fde68a',lb:'Mostrador'},
        {x:d/2-w/2,z:-d/2,w:w-d,d:d,c:'#e7e5e4',lb:'Venta y almacén'}
      ];
      floor.st=[
        {k:'counter',n:'Mostrador operativo',x:-w/3,z:-d/4,w:3,d:.8,h:.95,c:'#92400e',sol:1},
        {k:'shelf',n:'Estantería surtida',x:w/3,z:-d/3,w:2.4,d:.7,h:1.8,c:'#78716c',sol:1},
        {k:'fridge',n:'Nevera exhibidora',x:-w/2+.9,z:d/4,w:1.2,d:.8,h:1.9,c:'#38bdf8',sol:1},
        {k:'register',n:'Caja registradora',x:-w/3,z:-d/4+.2,w:.9,d:.5,h:.75,c:'#1e293b',sol:1},
        {k:'table',n:'Mesa de atención',x:w/4,z:d/4,w:1.8,d:.8,h:.75,c:'#92400e',sol:1},
      ];
    }else if(isIndustrial){
      floor.zones=[
        {x:-w/2,z:-d/2,w:w,d:d/2,c:'#94a3b8',lb:'Taller'},
        {x:-w/2,z:0,w:w,d:d/2,c:'#cbd5e1',lb:'Almacén'}
      ];
      floor.st=[
        {k:'machine',n:'Herramienta industrial',x:-w/3,z:-d/4,w:3,d:1.4,h:1.2,c:'#475569',sol:1},
        {k:'box',n:'Depósito de repuestos',x:w/3,z:d/4,w:2.4,d:1.8,h:1.2,c:'#78716c',sol:1},
        {k:'bench',n:'Mesa de trabajo',x:-w/4,z:d/5,w:3.4,d:.9,h:.95,c:'#334155',sol:1},
        {k:'rack',n:'Estantería de carga',x:w/2-.9,z:-d/4,w:1.2,d:2.4,h:2,c:'#57534e',sol:1},
      ];
    }else if(isRecreativa){
      floor.zones=[
        {x:-w/2,z:-d/2,w:w,d:d/2,c:'#fde68a',lb:'Recepción y barra'},
        {x:-w/2,z:0,w:w,d:d/2,c:'#bae6fd',lb:'Salón público'}
      ];
      floor.st=[
        {k:'counter',n:'Barra de atención',x:-w/4,z:-d/4,w:2.8,d:.9,h:.95,c:'#92400e',sol:1},
        {k:'table',n:'Mesa de invitados',x:w/4,z:d/4,w:2,d:.9,h:.75,c:'#d97706',sol:1},
        {k:'chair',n:'Sillas de salón',x:w/4,z:-d/6,w:2.2,d:.8,h:.9,c:'#64748b',sol:1},
        {k:'fridge',n:'Nevera de bebidas',x:-w/2+.9,z:d/4,w:1.1,d:.8,h:1.9,c:'#38bdf8',sol:1},
        {k:'plant',n:'Decoración tropical',x:w/2-.8,z:-d/2+.8,w:.7,d:.7,h:1.2,c:'#16a34a',sol:1},
      ];
    }else{
      floor.zones=[
        {x:-w/2,z:-d/2,w:w,d:d/2,c:isInstitutional?'#bfdbfe':'#fde68a',lb:isInstitutional?'Recepción':'Área pública'},
        {x:-w/2,z:0,w:w,d:d/2,c:'#e7e5e4',lb:isInstitutional?'Servicios':'Salón'}
      ];
      floor.st=[
        {k:'desk',n:isInstitutional?'Mostrador público':'Mobiliario público',x:-w/4,z:-d/4,w:2.4,d:.8,h:.9,c:'#92400e',sol:1},
        {k:'chair',n:'Sillas de espera',x:w/4,z:d/4,w:2.2,d:.8,h:.9,c:'#64748b',sol:1},
        {k:'files',n:'Archivero',x:-w/2+.8,z:d/4,w:.9,d:.8,h:1.7,c:'#475569',sol:1},
        {k:'plant',n:'Planta decorativa',x:w/2-.8,z:-d/2+.8,w:.7,d:.7,h:1.2,c:'#16a34a',sol:1},
      ];
    }
    FLOORS[floorId]=floor;
    return floorId;
  }

  function ensureBuildingWallCollisions(building){
    if(!building||typeof CO==='undefined')return;
    if(!Number.isFinite(building.open))building.open=0;
    const side=building.int&&building.int.entrySide||'north';
    const existingWalls=CO.filter(rect=>rect.modelOwner===building);
    if(existingWalls.length>=4&&building._wallEntrySide===side)return;
    for(let i=CO.length-1;i>=0;i--)if(CO[i].modelOwner===building)CO.splice(i,1);
    const x0=building.x-building.w/2,x1=building.x+building.w/2;
    const z0=building.z-building.d/2,z1=building.z+building.d/2;
    const t=.28;
    const dw=Math.max(.5,Math.min(building.int&&building.int.dw||1.9,(side==='north'||side==='south'?building.w:building.d)-2*t));
    const wallRects=[];
    function rect(a,b,c,d){
      const r=[a,b,c,d];r.modelOwner=building;wallRects.push(r);CO.push(r);
    }
    const splitX=(lo,hi,za,zb)=>{
      if(building.x-dw/2>lo)rect(lo,za,building.x-dw/2,zb);
      if(building.x+dw/2<hi)rect(building.x+dw/2,za,hi,zb);
    };
    const splitZ=(lo,hi,xa,xb)=>{
      if(building.z-dw/2>lo)rect(xa,lo,xb,building.z-dw/2);
      if(building.z+dw/2<hi)rect(xa,building.z+dw/2,xb,hi);
    };
    if(side==='south')splitX(x0,x1,z0,z0+t);else rect(x0,z0,x1,z0+t);
    if(side==='north')splitX(x0,x1,z1-t,z1);else rect(x0,z1-t,x1,z1);
    if(side==='west')splitZ(z0,z1,x0,x0+t);else rect(x0,z0,x0+t,z1);
    if(side==='east')splitZ(z0,z1,x1-t,x1);else rect(x1-t,z0,x1,z1);
    building._wallCollisionRects=wallRects;
    building._wallEntrySide=side;
  }

  function activateGeneratedWorld(buildingIds){
    if(typeof INFRA!=='undefined')INFRA.ensure();
    if(typeof BIZ_ECO!=='undefined')BIZ_ECO.ensure();
    if(typeof FLOORS==='undefined')return{floors:0,businesses:0,shops:0,residences:0};
    let floors=0,businesses=0,shops=0,residences=0;
    const residentialByDistrict={};
    for(const bid of buildingIds){
      const ent=WSD.entities[bid];
      if(!ent||!ent.ref)continue;
      const building=ent.ref;
      const category=ent.category||building.category||'comercial';
      const floorId=floorLayout(category,bid,building.n||`Construcción ${bid}`);
      if(FLOORS[floorId]){
        floors++;
        building.int=building.int||{id:bid,fl:'cement',dw:1.8,st:[]};
        building.int.id=building.int.id||bid;
        building.int.homeFloorId=floorId;
        building.int.schedule=category==='residencial'?[0,24]:category==='comercial'?[7,22]:category==='recreativa'?[10,28]:category==='institucional'?[8,18]:[6,20];
        building.int.entrySide=ent.sitePlan&&ent.sitePlan.entrySide||building.int.entrySide||'north';
        ensureBuildingWallCollisions(building);
        if(!Array.isArray(building.int.st))building.int.st=[];
        building.int.st=building.int.st.filter(item=>item&&item.homeFloorId!==floorId);
        if(typeof ST!=='undefined'){
          for(let i=ST.length-1;i>=0;i--)if(ST[i]&&ST[i].homeFloorId===floorId)ST.splice(i,1);
        }
        const interior=FLOORS[floorId];
        if(interior&&Array.isArray(interior.st)){
          building.int.st=interior.st
            .filter(item=>item&&item.k!=='door')
            .map((item,index)=>{
              const physical=Object.assign({},item,{
                id:item.id||`proc_${bid}_${index+1}`,
                x:building.x+item.x,
                z:building.z+item.z,
                b:building
              });
              if(physical.sol&&typeof CO!=='undefined'){
                const rect=[
                  physical.x-physical.w/2,physical.z-physical.d/2,
                  physical.x+physical.w/2,physical.z+physical.d/2
                ];
                rect.modelOwner=physical;
                physical._collisionRect=rect;
                CO.push(rect);
                if(typeof MOBJ!=='undefined')MOBJ.push(physical);
              }
              if(physical.o&&typeof ST!=='undefined')ST.push(physical);
              return physical;
            });
        }
        if(category==='residencial'){
          residences++;
          residentialByDistrict[ent.district]||(residentialByDistrict[ent.district]=building);
        }
      }
      if(category==='comercial'||category==='recreativa'){
        const type=category==='recreativa'?'colmado':/Taller|industrial/i.test(building.n||'')?'taller_mec':'colmado';
        const bizType=BIZ_CATALOG&&BIZ_CATALOG[type]?type:'colmado';
        if(typeof BIZ_ECO!=='undefined'){
          const bzId=`proc_biz_${bid}`;
          const eco=BIZ_ECO.ensure();
          if(!eco.businesses[bzId]){
            const bz=BIZ_ECO.createBusinessRecord(bzId,bizType,building.n||`Negocio ${bid}`,'Ciudad',ent.district,true);
            bz.bId=bid;bz.rep=60;bz.cash=280;
            bz.invStored=18;bz.invDisplayed=12;
            eco.businesses[bzId]=bz;
            building.int.ownerNpc='Ciudad';
            businesses++;
          }
        }
        if(typeof INFRA!=='undefined'){
          const inf=INFRA.ensure();
          inf.shops=inf.shops||{};
          const shopId=`shop_${bid}`;
          if(!inf.shops[shopId]){
            inf.shops[shopId]={id:shopId,n:building.n||`Comercio ${bid}`,district:ent.district,
              hasColdChain:category==='recreativa'?1:1,stock:{alimentos:40,bebidas:48,perecederos:24,limpieza:20},
              cap:80,fridgeTemp:4,spoiledTotal:0,priceMult:1.0,lastRestockDay:S.d||1};
            shops++;
          }
          building.int.shopId=shopId;
        }
      }
    }

    if(typeof NPC_SETTLEMENTS!=='undefined'&&NPC_SETTLEMENTS.ensureResidences){
      for(const [district,building] of Object.entries(residentialByDistrict)){
        const rule=NPC_SETTLEMENT_HOME_RULES[district];
        const existing=rule
          ?(rule.id?NPC_SETTLEMENTS.buildingById(rule.id):NPC_SETTLEMENTS.buildingByName(rule.name))
          :null;
        const canReplace=!existing;
        if(canReplace&&building.int&&building.int.id){
          NPC_SETTLEMENT_HOME_RULES[district]={id:building.int.id};
        }
      }
      NPC_SETTLEMENTS.ensureResidences();
      NPC_SETTLEMENTS.sync();
    }
    if(typeof WSD!=='undefined'&&WSD.INT&&WSD.INT.syncExistingInteriors)WSD.INT.syncExistingInteriors();
    if(typeof save==='function')save();
    return{floors,businesses,shops,residences};
  }

  function auditGenerated(buildingIds){
    const missing=[],noAccess=[],noUtility=[],outOfDistrict=[],invalidFootprint=[];
    for(const bid of buildingIds){
      const ent=WSD.entities[bid];
      if(!ent){
        missing.push(bid);
        continue;
      }
      if(!ent.sitePlan||!ent.sitePlan.accessBounds)noAccess.push(bid);
      if(!ent.sitePlan||!ent.sitePlan.utility)noUtility.push(bid);
      if(!WSD.insideDistrict(ent.bounds,ent.district))outOfDistrict.push(bid);
      if(!ent.w||!ent.d||ent.w<=0||ent.d<=0)invalidFootprint.push(bid);
    }
    const errors=[missing.length,noAccess.length,noUtility.length,outOfDistrict.length,invalidFootprint.length]
      .reduce((sum,count)=>sum+count,0);
    return{
      ok:errors===0,
      buildingsChecked:buildingIds.length,
      missing,noAccess,noUtility,outOfDistrict,invalidFootprint
    };
  }

  function makeCoverageJobs(random){
    const jobs=[];
    const districts=Object.keys(WSD.DISTRICTS);
    const coverageCategory={
      barrio:'residencial',ciudad:'comercial',puerto:'industrial',playa:'recreativa',
      lomas_oeste:'residencial',valle_verde:'residencial',centro_norte:'industrial',
      bahia_norte:'recreativa',ensanche_sur:'residencial',parque_ind_sur:'industrial'
    };
    for(const district of districts){
      const category=coverageCategory[district]||
        (WSD.DISTRICTS[district].zoningDefault==='industrial'?'industrial':
         WSD.DISTRICTS[district].zoningDefault==='recreativa'?'recreativa':
         WSD.DISTRICTS[district].zoningDefault==='comercial'?'comercial':'residencial');
      const template=TARGETS.find(item=>item.category===category)||TARGETS[0];
      jobs.push({template,ordinal:1,size:template.sizes[0],required:true,preferredDistrict:district});
    }
    return jobs;
  }

  function generateNew(options){
    const opts=options||{};
    if(typeof WSD==='undefined'||typeof S==='undefined'||typeof B==='undefined'){
      return{ok:false,reason:'Falta el estado del juego o el World Spatial Director.'};
    }
    const seed=opts.seed===undefined||opts.seed===null||!Number.isFinite(Number(opts.seed))
      ?Math.floor(Math.random()*4294967295)+1:Number(opts.seed)>>>0;
    const random=makeRandom(seed);
    const previousIds=new Set([
      ...(opts.removeIds||[]),
      ...Object.keys((S.spatial&&S.spatial.customBuildings)||{}),
      ...((S.worldGen&&S.worldGen.buildingIds)||[])
    ]);
    removePrevious(Array.from(previousIds));
    if(typeof restoreWorldGround==='function')restoreWorldGround();
    S.spatial=JSON.parse(JSON.stringify(D0.spatial));
    S.worldGen={version:VERSION,seed,generated:false,buildingIds:[],report:null};
    resetSpatial();
    WSD.ensure();
    initializeWorldSystems();
    WSD.ensure();
    WSD.INT.ensure();

    const allParcels=Object.values(WSD.parcels).filter(parcel=>!parcel.restricted&&parcel.status==='disponible');
    const candidates=parcelOrder(allParcels.filter(parcel=>typeof WSD.parcelFrontage!=='function'||WSD.parcelFrontage(parcel)),random);
    const jobs=makeCoverageJobs(random);
    TARGETS.forEach(template=>{
      for(let i=0;i<template.count;i++){
        const ordinal=i+1;
        jobs.push({template,ordinal,size:template.sizes[i%template.sizes.length],required:template.category==='residencial'||template.category==='institucional',preferredDistrict:''});
      }
    });
    shuffled(jobs,random);
    const orderedJobs=shuffled(jobs.filter(job=>job.required),random).concat(shuffled(jobs.filter(job=>!job.required),random));
    const used=new Set(),usedNames=new Set(),counts={},districtCounts={},unplacedByCategory={},rejectionReasons={},buildingIds=[];
    let rejected=0,unplaced=0;

    for(const job of orderedJobs){
      const template=job.template;
      let placed=false;
      const preferred=job.preferredDistrict?[job.preferredDistrict]:
        (DISTRICT_PREFERENCES[template.category]||[]);
      const districtCandidates=preferred.length
        ?candidates.filter(parcel=>preferred.includes(parcel.district)).concat(candidates.filter(parcel=>!preferred.includes(parcel.district)))
        :candidates;
      for(const parcel of districtCandidates){
        if(used.has(parcel.id)||parcel.status==='ocupada'||parcel.status==='bloqueada_temp')continue;
        const [w,d]=job.size;
        const x=alignedCenter(parcel.x,w),z=alignedCenter(parcel.z,d);
        const id=`proc_${seed}_${String(buildingIds.length+1).padStart(3,'0')}`;
        const request={
          id,x,z,w,d,h:template.category==='institucional'?3.6:template.category==='industrial'?3.8:3.2,
          color:template.colors[Math.floor(random()*template.colors.length)],
          name:generatedName(template.category,parcel.district,random,usedNames),
          info:'Construccion procedural validada por el World Spatial Director: acceso peatonal, servicio y huella registrados.',
          district:parcel.district,category:template.category,subcategory:template.subcategory,
          parcelId:parcel.id,owner:'Ciudad',deferRebake:true
        };
        const validation=WSD.validatePlacement(request);
        if(!validation.ok){
          const code=validation.code||'invalid_placement';
          rejectionReasons[code]=(rejectionReasons[code]||0)+1;
          continue;
        }
        const result=WSD.requestBuild(request);
        if(!result.ok){
          rejected++;
          const code=result.code||'request_rejected';
          rejectionReasons[code]=(rejectionReasons[code]||0)+1;
          continue;
        }
        result.building.proceduralWorld=true;
        result.building.proceduralSeed=seed;
        const saved=S.spatial.customBuildings[result.id];
        if(saved)saved.proceduralWorld=true;
        buildingIds.push(result.id);
        used.add(parcel.id);
        counts[template.category]=(counts[template.category]||0)+1;
        districtCounts[parcel.district]=(districtCounts[parcel.district]||0)+1;
        placed=true;
        break;
      }
      if(!placed){
        unplaced++;
        unplacedByCategory[template.category]=(unplacedByCategory[template.category]||0)+1;
      }
    }

    const activation=activateGeneratedWorld(buildingIds);
    if(typeof rebakeGround==='function')rebakeGround();
    if(typeof WSD.auditWorld==='function')WSD.auditWorld();
    const audit=typeof WSD.auditWorld==='function'?WSD.auditWorld():null;
    const generatedAudit=auditGenerated(buildingIds);
    const coveredDistrictSet=new Set(Object.keys(districtCounts));
    for(const district of Object.keys(WSD.DISTRICTS)){
      if((WSD.index[district]||[]).length>0)coveredDistrictSet.add(district);
    }
    const coveredDistricts=coveredDistrictSet.size;
    const totalDistricts=Object.keys(WSD.DISTRICTS).length;
    const report={
      requested:orderedJobs.length,generated:buildingIds.length,unplaced,rejected,
      byCategory:counts,byDistrict:districtCounts,unplacedByCategory,rejectionReasons,
      parcelCandidates:candidates.length,coveredDistricts,totalDistricts,
      coverage:totalDistricts?+(coveredDistricts/totalDistricts*100).toFixed(1):0,
      audit,
      generatedAudit,
      activation
    };
    S.worldGen={version:VERSION,seed,generated:buildingIds.length>0,buildingIds,report};
    if(!buildingIds.length)return{ok:false,reason:'No se encontro ninguna parcela que supere la validacion geometrica.',seed,report};
    return{
      ok:true,seed,report,
      message:`Mundo generado: ${buildingIds.length}/${orderedJobs.length} construcciones validadas en ${coveredDistricts}/${totalDistricts} distritos.`
    };
  }

  function restoreGeneratedWorld(){
    const buildingIds=(S.worldGen&&S.worldGen.buildingIds)||[];
    if(!buildingIds.length||typeof WSD==='undefined'||typeof B==='undefined')return{ok:false,reason:'No hay mundo procedural para restaurar.'};
    if(typeof WSD.ensure==='function')WSD.ensure();
    const currentIds=new Set(buildingIds);
    for(const building of B){
      if(building&&building.wsdId&&currentIds.has(building.wsdId))building.proceduralWorld=true;
    }
    const activation=activateGeneratedWorld(buildingIds);
    if(typeof rebakeGround==='function')rebakeGround();
    return{ok:true,buildingIds,activation};
  }

  return{VERSION,TARGETS,generateNew,restoreGeneratedWorld};
})();

if(typeof window!=='undefined'){
  window.addEventListener('load',()=>{
    setTimeout(()=>{
      if(S.worldGen&&S.worldGen.generated&&typeof PROC_WORLD.restoreGeneratedWorld==='function'){
        PROC_WORLD.restoreGeneratedWorld();
      }
    },0);
  });
}
