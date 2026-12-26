// Puente de solo lectura: la escena 3D consulta la simulación vigente.
let pilotAreaCache=null;
let openBuildingCandidates={key:'',buildings:[]};
function pilotArea(){
  if(pilotAreaCache)return pilotAreaCache;
  WSD.ensure();
  const districtMap={...WSD.DISTRICTS};
  if(typeof WORLD_EXP!=='undefined'&&WORLD_EXP.EXPANSION_DISTRICTS)
    Object.assign(districtMap,WORLD_EXP.EXPANSION_DISTRICTS);
  const districts=Object.values(districtMap);
  if(!districts.length)throw new Error('No hay distritos registrados para el piloto 3D.');
  const districtIds=new Set(districts.map(district=>district.id));
  const waterAreas=(WSD.PROTECTED||[]).filter(area=>area.id==='prot_mar_caribe').map(area=>({
    ...area,z0:Math.min(area.z0,...districts.map(d=>d.bounds.z0)),
    z1:Math.max(area.z1,...districts.map(d=>d.bounds.z1))
  }));
  const bounds=districts.reduce((result,district)=>({
    x0:Math.min(result.x0,district.bounds.x0),
    x1:Math.max(result.x1,district.bounds.x1),
    z0:Math.min(result.z0,district.bounds.z0),
    z1:Math.max(result.z1,district.bounds.z1)
  }),waterAreas.reduce((result,area)=>({
    x0:Math.min(result.x0,area.x0),
    x1:Math.max(result.x1,area.x1),
    z0:Math.min(result.z0,area.z0),
    z1:Math.max(result.z1,area.z1)
  }),{x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity}));
  const playable=typeof WORLD_EXP!=='undefined'&&WORLD_EXP.getPlayableBounds?.();
  pilotAreaCache={districts,districtIds,bounds,waterAreas,playable};
  return pilotAreaCache;
}

window.ISLA_PILOT_SOURCE={
  districtId:'barrio',
  allDistrictBounds(){
    const districts={};
    if(typeof WSD!=='undefined'&&WSD.DISTRICTS)
      Object.assign(districts,WSD.DISTRICTS);
    if(typeof WORLD_EXP!=='undefined'&&WORLD_EXP.EXPANSION_DISTRICTS)
      Object.assign(districts,WORLD_EXP.EXPANSION_DISTRICTS);
    return districts;
  },
  spatialData(){
    WSD.ensure();
    WSD.rebuildTopology?.();
    return{
      districts:this.allDistrictBounds(),
      parcels:Object.values(WSD.parcels),
      buildings:Object.values(WSD.entities),
      roads:WSD.roadNetwork(),
      sidewalks:WSD.sidewalks(),
      protectedAreas:WSD.PROTECTED,
      blocks:Object.values(WSD.GRID.blocks||{}),
      topology:WSD.topology,
      networks:WSD.networks,
      infrastructure:WSD.infrastructure,
      districtStats:WSD.districtStats(),
      utilities:typeof UBOX!=='undefined'&&Array.isArray(UBOX)
        ?UBOX.map(box=>({id:box.bId||box.id||'',parcelId:box.parcelId||box.spatialEntityId||'',
          x:box.x,z:box.z,w:box.w||.72,d:box.d||.52,state:box.physicalState||'connected'}))
        :[]
    };
  },
  spatialAt(x,z){return WSD.hierarchyAt(x,z)},
  spatialAudit(){return WSD.auditWorld()},
  screenMediaClip(object){
    if(object.screenMedia==='cinema')
      return typeof hasPower==='function'&&hasPower('cine_centro','ciudad')?0:null;
    const propId=object.screenHome||object.homeFixture;
    const item=object.decorUid
      ?S.phys?.homeDecor?.[propId]?.placed?.find(entry=>entry.uid===object.decorUid)
      :S.homeSys?.props?.[propId]?.placed?.find(entry=>entry.uid===object.placedUid);
    if(!item?.on||item.condition<=10||typeof HOME==='undefined'||!HOME.hasPower(propId))return null;
    const channel=Number(item.screenChannel??0);
    return Number.isInteger(channel)&&channel>=0&&channel<4?channel+1:1;
  },
  spatialAddress(id){return WSD.getAddress(id)},
  spatialVersion(){
    return typeof S!=='undefined'&&S.spatial&&S.spatial.mutations
      ?Number(S.spatial.mutations.version)||0:0;
  },
  electricalDistrictAt(x,z){
    for(const district of Object.values(this.allDistrictBounds())){
      const b=district&&district.bounds;
      if(b&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return district.id;
    }
    return '';
  },
  isSubterraneanDistrict(x,z){
    return this.electricalDistrictAt(x,z)==='ciudad';
  },
  electricalMainInfrastructure(){
    const wires=[],poles=[],usedPoles=new Set();
    const roads=typeof WSD!=='undefined'&&WSD.roadNetwork?WSD.roadNetwork():[];
    const buildings=typeof WSD!=='undefined'?Object.values(WSD.entities||{}):[];
    const positions=new Map();
    const support=(x,z)=>{
      const key=x+','+z;
      if(positions.has(key))return positions.get(key);
      const clear=(a,b)=>!(typeof ALY!=='undefined'&&ALY.some(([x0,z0,x1,z1])=>
        a>x0-.55&&a<x1+.55&&b>z0-.55&&b<z1+.55))
        &&!roads.some(r=>a>r.x0-.25&&a<r.x1+.25&&b>r.z0-.25&&b<r.z1+.25)
        &&!buildings.some(e=>Math.abs(a-e.x)<e.w/2+.3&&Math.abs(b-e.z)<e.d/2+.3)
        &&!(typeof WSD!=='undefined'&&WSD.PROTECTED?.some(r=>r.id==='prot_mar_caribe'&&a>=r.x0));
      let point=null;
      for(let radius=0;radius<=12&&!point;radius+=.5){
        for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]]){
          const a=x+radius*dx,b=z+radius*dz;
          if(clear(a,b)){point=[a,b];break}
        }
      }
      // Share the same support for nearby spans, including their cable endpoints.
      if(point){
        const shared=poles.find(([a,b])=>Math.hypot(a-point[0],b-point[1])<6);
        if(shared)point=shared.slice(0,2);
      }
      positions.set(key,point);
      return point;
    };
    const addPole=(x,z)=>{
      const point=support(x,z);
      if(!point)return;
      [x,z]=point;
      const key=`${x.toFixed(2)}:${z.toFixed(2)}`;
      if(usedPoles.has(key))return;
      usedPoles.add(key);
      poles.push([x,z,.2]);
    };
    if(typeof WR!=='undefined'&&Array.isArray(WR)){
      for(const wire of WR){
        if(!Array.isArray(wire)||wire.length<7)continue;
        const mx=(Number(wire[0])+Number(wire[3]))/2;
        const mz=(Number(wire[2])+Number(wire[5]))/2;
        if(!this.isSubterraneanDistrict(mx,mz)){
          wires.push(wire.slice());
          addPole(Number(wire[0]),Number(wire[2]));
          addPole(Number(wire[3]),Number(wire[5]));
        }
      }
    }
    if(typeof WORLD_EXP!=='undefined'&&Array.isArray(WORLD_EXP.REGIONAL_ROADS)){
      for(const road of WORLD_EXP.REGIONAL_ROADS){
        const width=Number(road.x1)-Number(road.x0);
        const depth=Number(road.z1)-Number(road.z0);
        if(width<=.1&&depth<=.1)continue;
        const horizontal=width>=depth;
        const cx=horizontal?(Number(road.x0)+Number(road.x1))/2:Number(road.x1)+.45;
        const cz=horizontal?Number(road.z1)+.45:(Number(road.z0)+Number(road.z1))/2;
        if(this.isSubterraneanDistrict(cx,cz))continue;
        const line=[];
        const step=14;
        if(horizontal){
          for(let x=Math.ceil((Number(road.x0)+7)/step)*step;
            x<=Number(road.x1)-7;x+=step){
            if(!this.isSubterraneanDistrict(x,cz)){line.push([x,5.4,cz]);addPole(x,cz)}
          }
        }else{
          for(let z=Math.ceil((Number(road.z0)+7)/step)*step;
            z<=Number(road.z1)-7;z+=step){
            if(!this.isSubterraneanDistrict(cx,z)){line.push([cx,5.4,z]);addPole(cx,z)}
          }
        }
        for(let i=1;i<line.length;i++){
          const a=line[i-1],b=line[i];
          wires.push([a[0],a[1],a[2],b[0],b[1],b[2],.32,1]);
        }
      }
    }
    if(typeof PO!=='undefined'&&Array.isArray(PO)){
      for(const pole of PO){
        if(!Array.isArray(pole)||pole.length<2)continue;
        const x=Number(pole[0]),z=Number(pole[1]);
        if(Number.isFinite(x)&&Number.isFinite(z)&&!this.isSubterraneanDistrict(x,z))
          addPole(x,z);
      }
    }
    const uniqueWires=[];
    const seen=new Set();
    for(const wire of wires){
      const a=support(+wire[0],+wire[2]),b=support(+wire[3],+wire[5]);
      if(!a||!b||a[0]===b[0]&&a[1]===b[1])continue;
      [wire[0],wire[2]]=a;
      [wire[3],wire[5]]=b;
      const values=wire.map(value=>Number(value).toFixed(2));
      const forward=`${values[0]}:${values[2]}:${values[3]}:${values[5]}`;
      const reverse=`${values[3]}:${values[5]}:${values[0]}:${values[2]}`;
      if(seen.has(forward)||seen.has(reverse))continue;
      seen.add(forward);seen.add(reverse);
      uniqueWires.push(wire);
    }
    return{wires:uniqueWires,poles};
  },
  isPilotDistrict(districtId){
    return pilotArea().districtIds.has(districtId);
  },
  isPilotPoint(x,z){
    if(!Number.isFinite(x)||!Number.isFinite(z))return false;
    const {playable,districts}=pilotArea();
    // The playable beach extends past the district polygons.
    if(playable&&x>=playable.x0&&x<=playable.x1&&z>=playable.z0&&z<=playable.z1)return true;
    return districts.some(district=>{
      const b=district&&district.bounds;
      return b&&Number(x)>=b.x0&&Number(x)<=b.x1&&Number(z)>=b.z0&&Number(z)<=b.z1;
    });
  },
  segmentIntersectsBuilding(ax,az,bx,bz){
    if(typeof B==='undefined')return false;
    const minX=Math.min(ax,bx),maxX=Math.max(ax,bx);
    const minZ=Math.min(az,bz),maxZ=Math.max(az,bz);
    return B.some(building=>{
      if(!building||building.bg)return false;
      if(Math.abs(building.x-ax)<(building.w||6)/2+.2
        &&Math.abs(building.z-az)<(building.d||6)/2+.2)return false;
      const x0=building.x-(building.w||6)/2-.12,x1=building.x+(building.w||6)/2+.12;
      const z0=building.z-(building.d||6)/2-.12,z1=building.z+(building.d||6)/2+.12;
      return maxX>=x0&&minX<=x1&&maxZ>=z0&&minZ<=z1;
    });
  },
  electricalServiceDrops(electrical=this.electricalMainInfrastructure()){
    if(typeof UBOX==='undefined'||!Array.isArray(UBOX))return [];
    const distributionPoles=electrical.poles;
    const connectedPoles=new Set();
    for(const wire of electrical.wires){
      if(!Array.isArray(wire)||wire.length<7)continue;
      connectedPoles.add(`${Number(wire[0]).toFixed(2)}:${Number(wire[2]).toFixed(2)}`);
      connectedPoles.add(`${Number(wire[3]).toFixed(2)}:${Number(wire[5]).toFixed(2)}`);
    }
    const drops=[],usedHeads=new Set(),poleLoads=new Map();
    for(let i=0;i<UBOX.length;i++){
      const box=UBOX[i];
      if(!Number.isFinite(box.x)||!Number.isFinite(box.z))continue;
      const central=box.sty==='ciudad'||(box.x<38&&box.z<-38);
      const persisted=typeof S!=='undefined'&&S.electricalTopology
        &&S.electricalTopology.connections&&S.electricalTopology.connections[box.bId||box.id];
      const physicalState=box.physicalState||(persisted&&persisted.physicalState)||'connected';
      if(central){
        drops.push({
          id:`subterranean:${box.bId||box.id||i}`,boxId:box.bId||box.id||String(i),
          parcelId:box.parcelId||box.spatialEntityId||box.bId||box.id||String(i),
          poleIndex:-1,pole:{x:box.x,y:0,z:box.z},ubox:{x:box.x,y:0,z:box.z},
          state:physicalState==='disconnected'?'disconnected':physicalState,
          infrastructure:'underground',capacity:0,load:0
        });
        continue;
      }
      if(physicalState==='disconnected'){
        continue;
      }
      const candidates=distributionPoles.map((pole,index)=>({
        pole,index,x:Number(pole[0]),z:Number(pole[1]),
        distance:Math.hypot(Number(pole[0])-box.x,Number(pole[1])-box.z),
        load:poleLoads.get(index)||0
      })).filter(candidate=>connectedPoles.has(`${candidate.x.toFixed(2)}:${candidate.z.toFixed(2)}`))
        .sort((a,b)=>a.distance-b.distance);
      const nearby=candidates.filter(candidate=>candidate.distance<28);
      const pool=nearby.length?nearby:candidates;
      const candidate=pool.find(item=>!this.segmentIntersectsBuilding(item.x,item.z,box.x,box.z));
      if(!candidate)continue;
      const headKey=`${box.x.toFixed(3)}:${box.z.toFixed(3)}:2.82`;
      if(usedHeads.has(headKey))continue;
      usedHeads.add(headKey);
      poleLoads.set(candidate.index,(poleLoads.get(candidate.index)||0)+1);
      drops.push({
        id:`service:${box.bId||box.id||i}`,boxId:box.bId||box.id||String(i),
        parcelId:box.parcelId||box.spatialEntityId||box.bId||box.id||String(i),
        poleIndex:candidate.index,pole:{x:candidate.x,y:5.4,z:candidate.z},
        ubox:{x:box.x,y:2.82,z:box.z},state:physicalState,
        capacity:6,load:poleLoads.get(candidate.index)||1
      });
    }
    return drops;
  },
  staticWorld(){
    WSD.ensure();
    const area=pilotArea(),within=(x,z)=>this.isPilotPoint(x,z);
    const electrical=this.electricalMainInfrastructure();
    return{
      bounds:area.bounds,
      districtIds:Array.from(area.districtIds),
      waterAreas:area.waterAreas.map(({x0,x1,z0,z1})=>({x0,x1,z0,z1})),
      roads:WSD.roadNetwork().filter(road=>WSD.boxesOverlap(road,area.bounds,0)),
      sidewalks:WSD.sidewalks().filter(side=>WSD.boxesOverlap(side,area.bounds,0)),
      protectedAreas:WSD.PROTECTED.filter(item=>area.districtIds.has(item.district)),
      wires:electrical.wires.filter(w=>Array.isArray(w)&&w.length>=7
        &&(within(w[0],w[2])||within(w[3],w[5]))),
      poles:electrical.poles.filter(pole=>within(pole[0],pole[1])),
      serviceDrops:this.electricalServiceDrops(electrical).filter(drop=>
        within(drop.pole.x,drop.pole.z)||within(drop.ubox.x,drop.ubox.z)),
      palms:PALM.filter(q=>within(q[0],q[1])&&!area.waterAreas.some(a=>q[0]+1.8>=a.x0&&q[0]<=a.x1)),
      trafficLights:TL.filter(t=>within(t.x,t.z))
    };
  },
  buildings(x,z,radius){
    WSD.ensure();
    const districtIds=pilotArea().districtIds;
    const nearby=Number.isFinite(x)&&Number.isFinite(z)&&Number.isFinite(radius)
      &&typeof WSD.queryNearby==='function'
      ?WSD.queryNearby(x,z,radius,'building')
      :Object.values(WSD.entities);
    return nearby.filter(entity=>districtIds.has(entity.district));
  },
  groundTexture(){return window.ISLA_GROUND_TEXTURE_DATA||null},
  pedestrianAccess(){
    return WSD.rebuildTopology();
  },
  protagonistAppearance(){
    const look=S.look||{};
    return {skin:look.sk,hair:look.hc,shirt:typeof plColor==='function'?plColor():look.cc};
  },
  buildingKey(building){
    const ref=building&&building.ref||building||{};
    const district=building&&building.district||ref.sty||'barrio';
    const candidate=building&&building.ref?ref:{
      ...ref,n:ref.n||ref.name||'',sty:ref.sty||district
    };
    let key=typeof resolveBuildingModelKey==='function'
      ?resolveBuildingModelKey(candidate):candidate.sty||'barrio';
    const models=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models||{};
    const category=String(building&&building.category||'').toLowerCase();
    const categoryModels={
      business:'barrio-shop',comercial:'barrio-shop',commercial:'barrio-shop',
      negocio:'barrio-shop',house:'barrio',residencial:'barrio',
      residential:'barrio',vivienda:'barrio',public:'civic',
      institucional:'civic',institutional:'civic',industrial:'puerto',
      warehouse:'puerto'
    };
    const categoryKey=categoryModels[category];
    const districtKey={barrio:'barrio',ciudad:'ciudad',puerto:'puerto',playa:'playa'}[district];
    if(!building?.ref&&categoryKey&&(!models[`building:${key}`]||key===districtKey))
      key=categoryKey;
    if(models[`building:${key}`])return key;
    if(categoryKey&&models[`building:${categoryKey}`])return categoryKey;
    return models['building:barrio']?'barrio':key;
  },
  buildingRotation(building){
    const side=building.sitePlan&&building.sitePlan.entrySide
      ||building.ref&&building.ref.int&&building.ref.int.entrySide
      ||building.int&&building.int.entrySide||'north';
    const facing={north:0,east:Math.PI/2,south:Math.PI,west:-Math.PI/2};
    return(Number(building.rotation)||0)*Math.PI/180+(facing[side]||0);
  },
  outdoorObjects(){
    const models=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models||{};
    const area=pilotArea();
    const within=o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.z)
      &&this.isPilotPoint(o.x,o.z)&&!area.waterAreas.some(a=>o.x+Math.max(.7,(o.w||0)/2)>=a.x0&&o.x<=a.x1);
    const marineZone=WSD.PROTECTED.find(zone=>zone.id==='prot_mar_caribe');
    const result=[];
    if(typeof NPC_STREET_FOOD_STALLS!=='undefined')for(const stall of NPC_STREET_FOOD_STALLS){
      if(!within(stall))continue;
      const open=NPC_STREET_FOOD.isOpen(stall.id);
      result.push({id:'food:'+stall.id,key:'food:'+stall.variant,x:stall.x,z:stall.z,
        bounds:{x:3.8,y:2.8,z:2.4},color:stall.color,rotation:0,
        indicator:open?'open':'closed',lightColor:open?'#ffe3a3':null});
    }
    if(typeof PR!=='undefined')PR.forEach((o,i)=>{
      const key=`prop:${o.t}`,model=models[key];
      if(within(o))result.push({id:`prop:${i}`,key,x:o.x,z:o.z,
        bounds:model&&model.bounds||{x:o.w||.8,y:o.t===15?2.5:o.h||1,z:o.d||.8},
        color:o.c||'#64748b',rotation:0,missingModel:!model});
    });
    if(typeof LM!=='undefined')LM.forEach((o,i)=>{
      const key=`landmark:${o.t}`,model=models[key];
      const seaStartX=marineZone?marineZone.x0:area.bounds.x1;
      const seaEndX=marineZone?marineZone.x1:area.bounds.x1+44;
      const extendsIntoSea=(o.t==='ship'||o.t==='yacht')
        &&Number.isFinite(o.x)&&Number.isFinite(o.z)
        &&o.x>seaStartX&&o.x<=seaEndX
        &&o.z>=area.bounds.z0&&o.z<=area.bounds.z1;
      if(within(o)||extendsIntoSea)result.push({id:`landmark:${i}`,key,x:o.x,z:o.z,
        bounds:model&&model.bounds||{x:o.w||1,y:o.h||3,z:o.d||1},
        color:o.c1||'#b8a987',rotation:Number(o.r)||0,missingModel:!model});
    });
    if(typeof CARIB!=='undefined'&&typeof CARIB.ensure==='function'){
      const trash=CARIB.ensure().trash;
      const bins=trash&&trash.bins;
      if(Array.isArray(bins))bins.forEach((bin,i)=>{
        if(!within(bin))return;
        const fill=Math.max(0,Number(bin.fill)||0);
        const fillTier=fill>=80?2:fill>=55?1:0;
        const key='sanitation:street-bin',model=models[key];
        result.push({id:`trash-bin:${bin.id||i}`,key,x:bin.x,z:bin.z,
          bounds:model&&model.bounds||{x:.9,y:1.3,z:.85},
          color:fillTier===2?'#78350f':'#166534',rotation:0,fillTier,
          missingModel:!model});
      });
    }
    if(typeof FAMILY_WORLD!=='undefined'
      &&typeof FAMILY_WORLD.outdoorObjects==='function'){
      FAMILY_WORLD.outdoorObjects().forEach(object=>{
        if(!within(object))return;
        const key=`building:magic-${object.model}`,model=models[key];
        result.push({id:`family:${object.id}`,key,x:object.x,z:object.z,
          bounds:model&&model.bounds||{x:4,y:3,z:3},color:'#a855f7',rotation:0,
          lightColor:object.lightColor,motion:object.motion,missingModel:!model});
      });
    }
    const stObjects=new Set();
    if(typeof ST!=='undefined')ST.forEach((o,i)=>{
      if(!within(o)||!(o.outdoor||!o.b)||!o.k)return;
      stObjects.add(o);
      const key=`furniture:${this.furnitureKey(o)}`,model=models[key];
      result.push({id:`fixture:${i}`,key,x:o.x,z:o.z,
        bounds:{x:o.w||model&&model.bounds.x||.7,y:o.h||model&&model.bounds.y||.8,
          z:o.d||model&&model.bounds.z||.7},
        color:o.c||'#64748b',rotation:o.rot||0,missingModel:!model});
    });
    if(typeof MOBJ!=='undefined')MOBJ.forEach((o,i)=>{
      if(stObjects.has(o)||!within(o)||!o.k)return;
      const inFoodStall=o.b&&o.b.openAir&&o.b.int&&/^puesto_/.test(o.b.int.id||'');
      if(inFoodStall||!(o.outdoor||(o.b&&o.b.openAir)))return;
      const key=`furniture:${this.furnitureKey(o)}`,model=models[key];
      result.push({id:`mobj:${i}`,key,x:o.x,z:o.z,
        bounds:{x:o.w||model&&model.bounds.x||.7,y:o.h||model&&model.bounds.y||.8,
          z:o.d||model&&model.bounds.z||.7},
        color:o.c||'#64748b',rotation:o.rot||0,missingModel:!model});
    });
    if(typeof UBOX!=='undefined')UBOX.forEach((o,i)=>{
      if(!within(o))return;
      const central=o.sty==='ciudad'||(o.x<38&&o.z<-38);
      result.push({id:`ubox:${o.bId||i}`,key:'furniture:ubox',x:o.x,z:o.z,
        bounds:models['furniture:ubox']&&models['furniture:ubox'].bounds
          ||{x:.72,y:1.75,z:.52},color:'#64748b',rotation:0,
        indicator:this.uboxIndicatorState(o),
        infrastructure:central?'underground':'aerial',
        physicalState:o.physicalState||'connected',
        missingModel:!models['furniture:ubox']});
    });
    return result;
  },
  uboxIndicatorState(box){
    const now=typeof tm==='number'?tm:0;
    if(box&&box.physicalState==='disconnected')return 'red';
    if(Number(box.cutUntil)>now)return 'red';
    const homeId=({cuarto:'cuarto_p2',pension_palma:'cuarto_p2',casa_barrio:'casa_barrio',
      apto_ciudad:'apto_ciudad',casa_lomas:'lomas_home',condo_ensanche:'ensanche_apto'})[box.bId]
      ||(typeof S!=='undefined'&&S.homeSys?.props?.[box.bId]&&box.bId);
    const powered=homeId&&typeof homePower==='function'
      ?homePower(homeId)
      :typeof hasPower==='function'&&hasPower(box.bId,box.sty);
    if(!powered)return 'off';
    const utility=homeId&&typeof S!=='undefined'?S.util:typeof BIZ_UTIL!=='undefined'&&BIZ_UTIL[box.bId];
    return utility&&utility.luz==='ilegal'?'yellow':'green';
  },
  trafficPhase(t){return tlPhase(t.ix,t.iz,t.ax)},
  house(){
    return B.find(b=>b.int&&b.int.id==='casa_barrio')||null;
  },
  buildingIsOpen(building){
    const b=building&&building.ref||building;
    if(!b||!b.int||b.openAir)return false;
    if(typeof bldClosed==='function')return !bldClosed(b);
    const hours=b.int.schedule||(typeof BIZ_HOURS!=='undefined'&&BIZ_HOURS[b.int.id]);
    if(!hours)return true;
    const hour=(S.t||0)/60;
    return hours[1]>24
      ?hour>=hours[0]||hour<hours[1]-24
      :hour>=hours[0]&&hour<hours[1];
  },
  nearbyOpenInterior(player,radius=3.5){
    let nearest=null,best=radius;
    const cellX=Math.floor(player.x/8),cellZ=Math.floor(player.z/8);
    const version=typeof S!=='undefined'&&S.spatial&&S.spatial.mutations
      ?S.spatial.mutations.version||0:0;
    const key=`${cellX}:${cellZ}:${version}`;
    if(openBuildingCandidates.key!==key){
      openBuildingCandidates={
        key,
        buildings:typeof WSD.queryNearby==='function'
          ?this.buildings((cellX+.5)*8,(cellZ+.5)*8,radius+32)
          :B.filter(building=>this.isPilotPoint(building.x,building.z))
      };
    }
    for(const b of openBuildingCandidates.buildings){
      if(!b.int||!this.isPilotPoint(b.x,b.z)||!this.buildingIsOpen(b))continue;
      const side=b.int.entrySide||'north';
      const x=b.x+(side==='east'?b.w/2:side==='west'?-b.w/2:0);
      const z=b.z+(side==='north'?b.d/2:side==='south'?-b.d/2:0);
      const distance=Math.hypot(player.x-x,player.z-z);
      if(distance>=best)continue;
      best=distance;
      nearest={roomId:b.int.id==='casa_barrio'?'casa_barrio_ground':b.int.id,
        building:b,distance};
    }
    return nearest;
  },
  explorationPlaces(){
    const ids=['cuarto','rosa','taller','botica','banca','nuevo','casa_barrio',
      'pawn','barber','panaderia','coop','pension_palma','torres_sur','cerotech'];
    const makePlace=b=>{
      const side=b.int.entrySide||'north',gap=1.1;
      return{id:b.int.id,label:b.n,
        x:b.x+(side==='east'?b.w/2+gap:side==='west'?-b.w/2-gap:0),
        z:b.z+(side==='north'?b.d/2+gap:side==='south'?-b.d/2-gap:0)};
    };
    const places=ids.flatMap(id=>{
      const b=B.find(item=>item.int&&item.int.id===id&&
        this.isPilotPoint(item.x,item.z));
      return b?[makePlace(b)]:[];
    });
    const included=new Set(places.map(place=>place.id));
    for(const building of B){
      const id=building.int&&building.int.id;
      if(!id||included.has(id)||!this.isPilotPoint(building.x,building.z))continue;
      included.add(id);
      places.push(makePlace(building));
    }
    return places;
  },
  interiorFloor(id,groundBuilding=null){
    const ground=id==='casa_barrio_ground';
    const authored=groundBuilding?.int?.id!==id&&typeof FLOORS!=='undefined'&&FLOORS[id];
    const building=!ground&&!authored
      ?B.find(b=>b.int&&b.int.id===id):null;
    const floor=building?{
      id,w:building.w,d:building.d,h:building.h,cx:building.x,cz:building.z,
      entrySide:building.int.entrySide||'north',dw:building.int.dw||1.8,
      fl:building.int.fl,wc:building.int.wc||'#f5ebd6',zones:building.int.editorZones||[{x:building.x-building.w/2,
        z:building.z-building.d/2,w:building.w,d:building.d,
        c:building.int.fl==='tile'?'#cbd5e1':building.int.fl==='wood'?'#c28b5b':'#b9a68b'}],
      walls:building.int.walls||[],st:building.int.st||[]
    }:ground
      ?typeof INTERIOR_EDITOR!=='undefined'&&INTERIOR_EDITOR.ground()
      :authored;
    if(!floor)return null;
    const placed=floor.st.filter(o=>!o.customDecor);
    const extra=building||ground?[]:typeof HOME!=='undefined'?HOME.floorObjects(id):[];
    const decor=S.phys&&S.phys.homeDecor&&S.phys.homeDecor[ground?'casa_barrio':id];
    return{...floor,entrySide:floor.entrySide||(ground
      ?B.find(b=>b.int&&b.int.id==='casa_barrio')?.int.entrySide:'north')||'north',
      dw:floor.dw||1.8,cx:building||ground?floor.cx:0,cz:building||ground?floor.cz:0,
      objects:placed.concat(extra,decor&&Array.isArray(decor.placed)
        ?decor.placed.filter(o=>ground||building?!o.inFloor:o.inFloor===id):[])};
  },
  mountedItems(object){
    if(typeof SURFACE_SYS==='undefined'||!SURFACE_SYS.supports(object))return [];
    return SURFACE_SYS.getMounted(object).flatMap(entry=>{
      const obj=SURFACE_SYS.CATALOG[entry.id];
      return obj?[{...obj,slot:entry.slot,slots:SURFACE_SYS.slotCount(object),
        model:SURFACE_SYS.MODEL_MAP[entry.id]}]:[];
    });
  },
  model(key){return window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[key]},
  furnitureKey(object){return typeof resolveFurnitureModelKey==='function'?resolveFurnitureModelKey(object):object.k},
  prepareCardContext(output){
    const context=output.getContext('2d');
    if(!context)throw new Error('No se pudo crear el contexto RGBA de la tarjeta.');
    context.setTransform(1,0,0,1,0,0);
    context.clearRect(0,0,output.width,output.height);
    return context;
  },
  frame(){
    const entry=upFloor?retPos:pl;
    const covered=!!entry&&this.isPilotPoint(entry.x,entry.z);
    const district=covered?WSD.districtForPoint(entry.x,entry.z):null;
    const roomId=upFloor&&covered
      &&typeof FLOORS!=='undefined'&&FLOORS[upFloor.id]
      ?upFloor.id
      :inBld&&inBld.int&&covered&&!upFloor
        ?inBld.int.id==='casa_barrio'?'casa_barrio_ground':inBld.int.id:'';
    const insideBuildingFootprint=!!(inBld&&Number.isFinite(inBld.x)&&Number.isFinite(inBld.z)
      &&pl.x>=inBld.x-inBld.w/2&&pl.x<=inBld.x+inBld.w/2
      &&pl.z>=inBld.z-inBld.d/2&&pl.z<=inBld.z+inBld.d/2);
    const vehicleHeading=riding&&typeof ang==='number'&&Number.isFinite(ang)?ang:null;
    if(riding){
      const heading=vehicleHeading===null?0:vehicleHeading;
      const xDirection=Math.sin(heading),zDirection=Math.cos(heading);
      Object.assign(riding,{
        x:pl.x,z:pl.z,
        ax:Math.abs(xDirection)>=Math.abs(zDirection)?'x':'z',
        dir:(Math.abs(xDirection)>=Math.abs(zDirection)?Math.sign(xDirection):Math.sign(zDirection))||1
      });
    }
    const vehicles=VH.concat(typeof TR!=='undefined'?TR:[]);
    if(typeof NOISE_EV!=='undefined'&&NOISE_EV&&NOISE_EV.car&&!vehicles.includes(NOISE_EV.car))vehicles.push(NOISE_EV.car);
    if(riding&&!vehicles.includes(riding))vehicles.push(riding);
    const playerTalking=typeof cur!=='undefined'&&!!(cur&&cur.k!==undefined);
    const playerSprinting=!!((typeof run!=='undefined'&&run)
      ||(typeof K!=='undefined'&&K.shift)
      ||(typeof gpButtons!=='undefined'&&gpButtons[7]))&&!S.inj;
    const playerAiming=typeof COMBAT!=='undefined'&&!!(COMBAT.live&&COMBAT.live.aiming);
    const playerAmbient=typeof resolveAmbientAnim==='function'
      ?resolveAmbientAnim(pl,{locId:roomId||'',hygiene:S.y,dirty:S.wardrobe&&S.wardrobe.dirty}):'';
    const playerActivity=typeof resolveEntityAnim==='function'
      ?resolveEntityAnim(pl,{mv:pl.mv,talking:playerTalking,riding:!!riding,
        tired:S.e<20||!!S.inj,sprinting:playerSprinting,aiming:playerAiming,ambient:playerAmbient})
      :((typeof tm!=='undefined'&&pl.at>tm)?pl.aa:riding?'ride':pl.pose?pl.pose:(S.e<20||S.inj)?'tired':
        pl.mv?(playerSprinting?'run':'walk'):'idle');
    let peers=[];
    if(typeof MP_LOCAL!=='undefined'){
      const remotes=MP_LOCAL.getRemotes();
      if(remotes){
        const floorId=upFloor?.id||null;
        for(const key in remotes){
          const r=remotes[key];
          if(r&&(r.floorId||null)===floorId&&Number.isFinite(r.x)&&Number.isFinite(r.z))peers.push(r);
        }
      }
    }
    return{
      player:pl,
      peers,
      playerActivity,
      district,
      canRender3D:covered&&(!upFloor||!!roomId),
      inside:!!inBld||!!upFloor,
      insideRoom:!!roomId,
      roomId,
      upperFloor:!!upFloor,
      activeBuildingId:!upFloor&&inBld&&inBld.int?inBld.int.id:'',
      interiorBuilding:!upFloor&&roomId&&inBld?inBld:null,
      insideBuildingFootprint,
      riding:!!riding,
      ridingVehicle:riding||null,
      vehicleHeading,
      hour:S.t/60,
      umbrella:typeof RAIN==='number'&&RAIN>.005&&!inBld&&!upFloor&&!riding&&!!S.inv?.includes('paraguas')
        &&!['down','fall','punch','hit','dodge','swim','shower','sleep','lie','block','aim'].includes(playerActivity),
      rain:typeof RAIN==='number'?Math.max(0,Math.min(1,RAIN)):0,
      roomPowered:roomId&&typeof homePower==='function'&&
        (roomId==='casa_barrio_ground'||roomId==='pension_palma_p2'||S.homeSys?.props?.[roomId]||
          ['cuarto_p2','apto_ciudad','casa_bano','casa_extra','lomas_home','ensanche_apto','casa_lomas','condo_ensanche'].includes(roomId))
        ?homePower(({casa_lomas:'lomas_home',condo_ensanche:'ensanche_apto',casa_barrio_ground:'casa_barrio'})[roomId]||roomId)
        :inBld?.int&&typeof hasPower==='function'?hasPower(inBld.int.id,inBld.sty):!(typeof BLK!=='undefined'&&BLK),
      damagedTransformer:typeof BLK_EV!=='undefined'&&BLK_EV&&BLK_EV.st!=='returning'?BLK_EV:null,
      decorPreview:typeof PHYS!=='undefined'&&PHYS.decorMode?.active
        ?{...PHYS.decorMode,...PHYS.previewDecorPos()}:null,
      blackout:typeof BLK!=='undefined'&&!!BLK,
      npcs:upFloor&&roomId?upFloor.npcs||[]:roomId&&inBld
        ?Array.from(new Set([...NP,...AM,...PD,...(inBld.int.npcs||[])])).filter(n=>{
          if(!n)return false;
          const rawInB=n.inB&&typeof n.inB==='object'?(n.inB.int&&n.inB.int.id):n.inB;
          if(rawInB===roomId)return true;
          const pos=typeof pp==='function'?pp(n):[n.px??n.x,n.pz??n.z];
          return Math.abs(pos[0]-inBld.x)<=inBld.w/2+.75&&Math.abs(pos[1]-inBld.z)<=inBld.d/2+.75;
        })
        :NP.concat(PD,AM),
      worldTime:typeof tm==='number'?tm:0,
      animals:typeof ANIMALIA!=='undefined'&&typeof ANIMALIA.getAnimals==='function'?ANIMALIA.getAnimals():[],
      groundItems:typeof WORLD_ITEMS!=='undefined'?WORLD_ITEMS.nearby():[],
      surfaceRevision:typeof SURFACE_SYS!=='undefined'?SURFACE_SYS.revision:0,
      poops:typeof ANIMALIA!=='undefined'&&typeof ANIMALIA.getPoops==='function'?ANIMALIA.getPoops():[],
      nests:typeof ANIMALIA!=='undefined'&&typeof ANIMALIA.getNests==='function'?ANIMALIA.getNests():[],
      bottles:typeof DOMINICAN_LIFE!=='undefined'&&typeof DOMINICAN_LIFE.getBottles==='function'?DOMINICAN_LIFE.getBottles():[],
      rdScenes:typeof DOMINICAN_LIFE!=='undefined'&&typeof DOMINICAN_LIFE.getRdScenes==='function'?DOMINICAN_LIFE.getRdScenes():[],
      vehicles
    };
  },
  vehicleDriver(v){
    return (v.driverNpc&&typeof findNpc==='function'&&findNpc(v.driverNpc))
      ||{k:v.k||0,c:v.driverColor||['#2b2d42','#e63946','#ffbe0b','#06d6a0'][(v.k||0)%4]};
  },
  renderCharacterCard(character,output,player=false,view=null){
    const size=output.width||128,height=output.height||160,unit=42;
    const baseY=Math.round(height*.87);
    const drawing=window.ISLA_CHARACTER_DRAW;
    if(!drawing||typeof drawing.drawSprite!=='function')
      throw new Error('No está disponible el renderizador 2D directo de personajes.');
    const context=this.prepareCardContext(output);
    if(player){
      const aiming=typeof COMBAT!=='undefined'&&!!(COMBAT.live&&COMBAT.live.aiming);
      const plAmb=typeof resolveAmbientAnim==='function'?resolveAmbientAnim(pl,{hygiene:S.y,dirty:S.wardrobe&&S.wardrobe.dirty}):'';
      const activity=typeof resolveEntityAnim==='function'
        ?resolveEntityAnim(pl,{mv:pl.mv,tired:S.e<20||!!S.inj,aiming,ambient:plAmb})
        :(pl.at>tm?pl.aa:pl.pose?pl.pose:(S.e<20||S.inj)?'tired':pl.mv?'walk':undefined);
      const fx=view?view.fx:(pl.fx>=0?1:-1);
      const bk=view?!!view.bk:pl.bk;
      const fm=view?view.fm:pl.fm;
      drawing.drawSprite(context,plColor(),size/2,baseY,unit,9,view?.vehiclePose?0:pl.mv,fx,0,false,
        view?.vehiclePose||activity,bk,fm,false);
    }else{
      const npcAmb=typeof resolveAmbientAnim==='function'?resolveAmbientAnim(character,{hygiene:character.L&&character.L.y,dirty:character.L&&character.L.clothesDirty}):'';
      const activity=typeof resolveEntityAnim==='function'
        ?resolveEntityAnim(character,{mv:character.mv,rushing:character.rushing,schedAct:!character.mv?character.sAct:'',ambient:npcAmb})
        :(character.at>tm?character.aa:character.rushing&&character.mv?'run':!character.mv?character.sAct:undefined);
      const fx=view?view.fx:(character.fx||1);
      const bk=view?!!view.bk:character.bk;
      const fm=view?view.fm:character.fm;
      const peer=character.remotePlayer;
      if(peer&&typeof LK!=='undefined'){
        const previous=LK[900];
        try{
          LK[900]=character.look;
          drawing.drawSprite(context,character.shirt||'#3a86ff',size/2,baseY,unit,900,
            character.mv||0,fx,0,false,character.an,bk,fm,false);
        }finally{
          if(previous===undefined)delete LK[900];else LK[900]=previous;
        }
        return;
      }
      drawing.drawSprite(context,character.c||'#8b9aa5',size/2,baseY,unit,character.k||0,
        view?.vehiclePose?0:character.mv||0,fx,0,false,view?.vehiclePose||(peer?character.an:activity),bk,fm,false,
        character.L&&character.L.clothesDirty||0);
    }
  },
  renderAnimalCard(animal,output,view=null){
    if(typeof ANIMALIA==='undefined'||typeof ANIMALIA.drawAnimal!=='function')
      throw new Error('Animalia draw renderer is not available');
    const drawing=window.ISLA_CHARACTER_DRAW;
    if(!drawing||typeof drawing.withContext!=='function')
      throw new Error('No está disponible el contexto de dibujo directo.');
    const context=this.prepareCardContext(output);
    const drawTarget=view&&Number.isFinite(view.fx)?{...animal,fx:view.fx}:animal;
    drawing.withContext(context,()=>{
      ANIMALIA.drawAnimal(drawTarget,64,145,43,{drawShadow:false,drawLabels:false});
    });
  }
};
