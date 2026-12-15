// Puente de solo lectura: la escena 3D consulta la simulación vigente.
let pilotAreaCache=null;
function pilotArea(){
  if(pilotAreaCache)return pilotAreaCache;
  WSD.ensure();
  const districts=Object.values(WSD.DISTRICTS);
  if(!districts.length)throw new Error('No hay distritos registrados para el piloto 3D.');
  const districtIds=new Set(districts.map(district=>district.id));
  const bounds=districts.reduce((result,district)=>({
    x0:Math.min(result.x0,district.bounds.x0),
    x1:Math.max(result.x1,district.bounds.x1),
    z0:Math.min(result.z0,district.bounds.z0),
    z1:Math.max(result.z1,district.bounds.z1)
  }),{x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity});
  pilotAreaCache={districts,districtIds,bounds};
  return pilotAreaCache;
}

window.ISLA_PILOT_SOURCE={
  districtId:'barrio',
  isPilotDistrict(districtId){return pilotArea().districtIds.has(districtId)},
  isPilotPoint(x,z){return this.isPilotDistrict(WSD.districtForPoint(Number(x),Number(z)))},
  staticWorld(){
    WSD.ensure();
    const area=pilotArea(),within=(x,z)=>this.isPilotPoint(x,z);
    return{
      bounds:area.bounds,
      districtIds:Array.from(area.districtIds),
      roads:WSD.roadNetwork().filter(road=>WSD.boxesOverlap(road,area.bounds,0)),
      sidewalks:WSD.sidewalks().filter(side=>WSD.boxesOverlap(side,area.bounds,0)),
      protectedAreas:WSD.PROTECTED.filter(item=>area.districtIds.has(item.district)),
      wires:typeof WR==='undefined'?[]:WR.filter(w=>Array.isArray(w)&&w.length>=7
        &&(within(w[0],w[2])||within(w[3],w[5]))),
      palms:PALM.filter(q=>within(q[0],q[1])),
      poles:PO.filter(q=>within(q[0],q[1])),
      trafficLights:TL.filter(t=>within(t.x,t.z))
    };
  },
  buildings(){
    WSD.ensure();
    const districtIds=pilotArea().districtIds;
    return Object.values(WSD.entities).filter(entity=>districtIds.has(entity.district));
  },
  groundTexture(){return window.ISLA_GROUND_TEXTURE_DATA||null},
  buildingKey(building){return typeof resolveBuildingModelKey==='function'
    ?resolveBuildingModelKey(building):building.sty||'barrio'},
  buildingRotation(building){
    const side=building.sitePlan&&building.sitePlan.entrySide
      ||building.ref&&building.ref.int&&building.ref.int.entrySide
      ||building.int&&building.int.entrySide||'north';
    const facing={north:0,east:Math.PI/2,south:Math.PI,west:-Math.PI/2};
    return(Number(building.rotation)||0)*Math.PI/180+(facing[side]||0);
  },
  outdoorObjects(){
    const models=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models||{};
    const within=o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.z)
      &&this.isPilotPoint(o.x,o.z);
    const result=[];
    if(typeof PR!=='undefined')PR.forEach((o,i)=>{
      const key=`prop:${o.t}`,model=models[key];
      if(within(o))result.push({id:`prop:${i}`,key,x:o.x,z:o.z,
        bounds:model&&model.bounds||{x:o.w||.8,y:o.t===15?2.5:o.h||1,z:o.d||.8},
        color:o.c||'#64748b',rotation:0,missingModel:!model});
    });
    if(typeof LM!=='undefined')LM.forEach((o,i)=>{
      const key=`landmark:${o.t}`,model=models[key];
      if(within(o))result.push({id:`landmark:${i}`,key,x:o.x,z:o.z,
        bounds:model&&model.bounds||{x:o.w||1,y:o.h||3,z:o.d||1},
        color:o.c1||'#b8a987',rotation:Number(o.r)||0,missingModel:!model});
    });
    if(typeof ST!=='undefined')ST.forEach((o,i)=>{
      if(!within(o)||!(o.outdoor||!o.b)||!o.k)return;
      const key=`furniture:${this.furnitureKey(o)}`,model=models[key];
      result.push({id:`fixture:${i}`,key,x:o.x,z:o.z,
        bounds:{x:o.w||model&&model.bounds.x||.7,y:o.h||model&&model.bounds.y||.8,
          z:o.d||model&&model.bounds.z||.7},
        color:o.c||'#64748b',rotation:o.rot||0,missingModel:!model});
    });
    if(typeof UBOX!=='undefined')UBOX.forEach((o,i)=>{
      if(!within(o))return;
      result.push({id:`ubox:${o.bId||i}`,key:'furniture:ubox',x:o.x,z:o.z,
        bounds:models['furniture:ubox']&&models['furniture:ubox'].bounds
          ||{x:.72,y:1.75,z:.52},color:'#64748b',rotation:0,
        missingModel:!models['furniture:ubox']});
    });
    return result;
  },
  trafficPhase(t){return tlPhase(t.ix,t.iz,t.ax)},
  house(){
    return B.find(b=>b.int&&b.int.id==='casa_barrio')||null;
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
  interiorFloor(id){
    const ground=id==='casa_barrio_ground';
    const authored=typeof FLOORS!=='undefined'&&FLOORS[id];
    const building=!ground&&!authored
      ?B.find(b=>b.int&&b.int.id===id):null;
    const floor=building?{
      id,w:building.w,d:building.d,h:building.h,cx:building.x,cz:building.z,
      entrySide:building.int.entrySide||'north',dw:building.int.dw||1.8,
      wc:building.int.wc||'#f5ebd6',zones:building.int.editorZones||[{x:building.x-building.w/2,
        z:building.z-building.d/2,w:building.w,d:building.d,
        c:building.int.fl==='tile'?'#cbd5e1':building.int.fl==='wood'?'#c28b5b':'#b9a68b'}],
      walls:[],st:building.int.st||[]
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
        ?decor.placed.filter(o=>ground||o.inFloor===id):[])};
  },
  model(key){return window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[key]},
  furnitureKey(object){return typeof resolveFurnitureModelKey==='function'?resolveFurnitureModelKey(object):object.k},
  renderAlphaCard(output,width,height,draw){
    const out=output.getContext('2d');
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    const paint=background=>{
      ctx.fillStyle=background;
      ctx.fillRect(0,0,width,height);
      draw();
      return ctx.getImageData(0,0,width,height);
    };
    const dark=paint('#000000'),light=paint('#ffffff');
    const pixels=dark.data,white=light.data;
    for(let i=0;i<pixels.length;i+=4){
      const alpha=255-((white[i]-pixels[i])+(white[i+1]-pixels[i+1])+(white[i+2]-pixels[i+2]))/3;
      if(alpha<3){pixels[i]=pixels[i+1]=pixels[i+2]=pixels[i+3]=0;continue}
      const gain=255/alpha;
      pixels[i]=Math.min(255,pixels[i]*gain);
      pixels[i+1]=Math.min(255,pixels[i+1]*gain);
      pixels[i+2]=Math.min(255,pixels[i+2]*gain);
      pixels[i+3]=alpha;
    }
    out.putImageData(dark,0,0);
    ctx.restore();
  },
  frame(){
    const district=WSD.districtForPoint(pl.x,pl.z);
    const floorDistrict=upFloor
      ?retPos&&Number.isFinite(retPos.x)&&Number.isFinite(retPos.z)
        ?WSD.districtForPoint(retPos.x,retPos.z):null
      :district;
    const roomId=upFloor&&this.isPilotDistrict(floorDistrict)
      &&typeof FLOORS!=='undefined'&&FLOORS[upFloor.id]
      ?upFloor.id
      :inBld&&inBld.int&&this.isPilotDistrict(district)&&!upFloor
        ?inBld.int.id==='casa_barrio'?'casa_barrio_ground':inBld.int.id:'';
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
    if(riding&&!vehicles.includes(riding))vehicles.push(riding);
    return{
      player:pl,
      district:upFloor?floorDistrict:district,
      inside:!!inBld||!!upFloor,
      insideRoom:!!roomId,
      roomId,
      riding:!!riding,
      ridingVehicle:riding||null,
      vehicleHeading,
      hour:S.t/60,
      blackout:typeof BLK!=='undefined'&&!!BLK,
      npcs:upFloor&&roomId?upFloor.npcs||[]:roomId&&inBld
        ?NP.concat(AM.filter(n=>n.bldId===inBld.int.id))
        :NP.concat(PD,AM),
      animals:typeof ANIMALIA!=='undefined'&&typeof ANIMALIA.getAnimals==='function'?ANIMALIA.getAnimals():[],
      poops:typeof ANIMALIA!=='undefined'&&typeof ANIMALIA.getPoops==='function'?ANIMALIA.getPoops():[],
      vehicles
    };
  },
  renderCharacterCard(character,output,player=false,view=null){
    const size=128,height=160,unit=43;
    this.renderAlphaCard(output,size,height,()=>{
      if(player){
        const aiming=typeof COMBAT!=='undefined'&&!!(COMBAT.live&&COMBAT.live.aiming);
        const activity=typeof resolveEntityAnim==='function'
          ?resolveEntityAnim(pl,{mv:pl.mv,tired:S.e<20||!!S.inj,aiming})
          :(pl.at>tm?pl.aa:pl.pose?pl.pose:(S.e<20||S.inj)?'tired':pl.mv?'walk':undefined);
        const fx=view?view.fx:(pl.fx>=0?1:-1);
        const bk=view?!!view.bk:pl.bk;
        const fm=view?view.fm:pl.fm;
        sprite(plColor(),size/2,145,unit,9,pl.mv,fx,0,false,
          activity,bk,fm,false);
      }else{
        const activity=typeof resolveEntityAnim==='function'
          ?resolveEntityAnim(character,{mv:character.mv,rushing:character.rushing,schedAct:!character.mv?character.sAct:''})
          :(character.at>tm?character.aa:character.rushing&&character.mv?'run':!character.mv?character.sAct:undefined);
        const fx=view?view.fx:(character.fx||1);
        const bk=view?!!view.bk:character.bk;
        const fm=view?view.fm:character.fm;
        sprite(character.c||'#8b9aa5',size/2,145,unit,character.k||0,
          character.mv||0,fx,0,false,activity,bk,fm,false,
          character.L&&character.L.clothesDirty||0);
      }
    });
  },
  renderAnimalCard(animal,output,view=null){
    if(typeof ANIMALIA==='undefined'||typeof ANIMALIA.drawAnimal!=='function')
      throw new Error('Animalia draw renderer is not available');
    const drawTarget=view&&Number.isFinite(view.fx)?{...animal,fx:view.fx}:animal;
    this.renderAlphaCard(output,128,160,()=>{
      ANIMALIA.drawAnimal(drawTarget,64,145,43,{drawShadow:false,drawLabels:false});
    });
  }
};
