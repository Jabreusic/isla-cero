const frame=document.getElementById('game');
const statusEl=document.getElementById('status');
const resultEl=document.getElementById('result');
const selectionOverlay=document.getElementById('selectionOverlay');
const selectionContext=selectionOverlay.getContext('2d');
let world=null;
let selectionMode=false;
let selectedEntity=null;
let lastSelectionDetails='';
let lastInspectorRefresh=0;
const districts={
  barrio:{n:'Barrio Sur',x:0,z:0},
  ciudad:{n:'Distrito Central',x:0,z:-76},
  puerto:{n:'Zona Industrial / Puerto',x:76,z:0},
  playa:{n:'Costa Dorada',x:76,z:-76},
  lomas_oeste:{n:'Lomas del Oeste',x:-80,z:0},
  valle_verde:{n:'Valle Verde',x:-98,z:-68},
  centro_norte:{n:'Centro Norte',x:0,z:-148},
  bahia_norte:{n:'Bahía Norte',x:78,z:-148},
  ensanche_sur:{n:'Ensanche Sur',x:0,z:82},
  parque_ind_sur:{n:'Parque Industrial Sur',x:76,z:82}
};

function game(){
  return world;
}

function formatSandboxMoney(g,amount){
  return typeof g.formatPCAmount==='function'?g.formatPCAmount(amount):`$${Math.round(amount)}`;
}

function withGame(action){
  const g=game();
  if(!g||!g.CARIB||!g.WSD||!g.pl){
    statusEl.textContent='El mundo aún no está listo. Espera a que termine de cargar.';
    return;
  }
  action(g);
  refreshMasterState(g);
}

function refreshMasterState(g){
  if(!g||!g.S)return;
  const state=g.S;
  document.getElementById('masterState').textContent=
    `Efectivo $${Math.round(Number(state.m)||0)} · Salud ${Math.round(Number(state.hp)||0)}% · Hambre ${Math.round(Number(state.h)||0)}% · Energía ${Math.round(Number(state.e)||0)}% · Higiene ${Math.round(Number(state.y)||0)}%\nEstado: ${[state.ill,state.inj].filter(Boolean).join(' · ')||'normal'}`;
}

function masterAmount(){
  const amount=Number(document.getElementById('masterAmount').value);
  if(!Number.isFinite(amount)||amount<1||amount>1000000){
    statusEl.textContent='La cantidad debe estar entre $1 y $1,000,000.';
    return null;
  }
  return Math.round(amount);
}

function teleport(g,x,z){
  g.pl.x=x;
  g.pl.z=z;
  if(g.draw){g.draw.cx=x;g.draw.cz=z}
  document.getElementById('coordX').value=x;
  document.getElementById('coordZ').value=z;
  statusEl.textContent=`Cámara situada en X ${x.toFixed(2)}, Z ${z.toFixed(2)}.`;
}

function inspect(g,x,z){
  const y=Number(document.getElementById('inspectY').value)||0;
  const info=g.WSD.GRID.inspectAt(x,z,y);
  info.subCell=g.WSD.GRID.worldToSubCell(x,z);
  info.subCellSize=g.WSD.GRID.subCellSize();
  resultEl.textContent=JSON.stringify(info,null,2);
}

function candidatePosition(g,entity){
  const position=g.pp(entity);
  return {x:position[0],z:position[1]};
}

function buildCandidates(g){
  const entities=g.entities;
  const candidates=[];
  const seen=new Set();
  function add(list,kind,family,modelFor,dimensionsFor,labelFor){
    if(!Array.isArray(list))return;
    for(let index=0;index<list.length;index++){
      const entity=list[index];
      if(!entity||seen.has(entity))continue;
      const position=candidatePosition(g,entity);
      if(!Number.isFinite(position.x)||!Number.isFinite(position.z))continue;
      seen.add(entity);
      const dimensions=dimensionsFor(entity);
      candidates.push({
        entity,index,kind,family,model:String(modelFor(entity)||'custom'),
        label:labelFor(entity,index)||`${kind} ${modelFor(entity)||index}`,
        x:position.x,z:position.z,
        width:Number(dimensions.width)||1,
        depth:Number(dimensions.depth)||1,
        height:Number(dimensions.height)||2
      });
    }
  }
  add(entities.buildings,'Edificio','building',entity=>entity.sty,
    entity=>({width:entity.w,depth:entity.d,height:entity.h}),
    entity=>entity.n||`Edificio ${entity.sty}`);
  add(entities.furniture.concat(entities.modelObjects.filter(entity=>entity&&entity.k)),'Objeto','furniture',entity=>entity.k,
    entity=>({width:entity.w,depth:entity.d,height:entity.h}),
    entity=>entity.n||entity.k);
  add(entities.props,'Prop','prop',entity=>String(entity.t),
    entity=>({width:entity.w||1,depth:entity.d||1,height:entity.h||1}),
    entity=>entity.n||`Prop ${entity.t}`);
  add(entities.landmarks,'Hito','landmark',entity=>entity.t,
    entity=>({width:entity.w||2,depth:entity.d||2,height:entity.h||3}),
    entity=>entity.n||`Hito ${entity.t}`);
  add(entities.vehicles,'Vehículo','vehicle',entity=>entity.t,
    entity=>({width:entity.wd,depth:entity.len,height:entity.h||2}),
    entity=>entity.n||entity.t);
  add(entities.otherVehicles,'Vehículo','vehicle',entity=>entity.t,
    entity=>({width:entity.wd,depth:entity.len,height:entity.h||2}),
    entity=>entity.n||entity.t);
  add(entities.npcs,'NPC','character',entity=>String(entity.k),
    ()=>({width:.8,depth:.8,height:2.5}),
    entity=>entity.n||`NPC ${entity.k}`);
  add(entities.ambient,'NPC','character',entity=>String(entity.k),
    ()=>({width:.8,depth:.8,height:2.5}),
    entity=>entity.n||`NPC ${entity.k}`);
  add(entities.pedestrians,'NPC','character',entity=>String(entity.k),
    ()=>({width:.8,depth:.8,height:2.5}),
    entity=>entity.n||`NPC ${entity.k}`);
  return candidates;
}

function selectedDescription(g,selection){
  const entity=selection.entity;
  const position=candidatePosition(g,entity);
  const lines=[
    `Tipo: ${selection.kind}`,
    `Modelo: ${selection.family}:${selection.model}`,
    `Coordenadas: X ${position.x.toFixed(2)} · Z ${position.z.toFixed(2)}`
  ];
  if(entity.k!==undefined)lines.push(`ID: ${entity.k}`);
  const width=Number.isFinite(entity.w)?entity.w:Number.isFinite(entity.wd)?entity.wd:null;
  if(width!==null)lines.push(`Ancho: ${width.toFixed(2)} m`);
  if(Number.isFinite(entity.h))lines.push(`Alto: ${entity.h.toFixed(2)} m`);
  if(entity.ax)lines.push(`Orientación: ${entity.ax.toUpperCase()}${entity.dir<0?'-':'+'}`);
  if(entity.mv!==undefined)lines.push(`Movimiento: ${entity.mv?'activo':'quieto'}`);
  if(Number.isFinite(entity.hp))lines.push(`Salud: ${entity.hp}`);
  if(Number.isFinite(entity.v))lines.push(`Velocidad: ${entity.v.toFixed(2)}`);
  if(selection.kind==='NPC'&&entity.L){
    if(Number.isFinite(entity.L.m))lines.push(`Efectivo: $${Math.round(entity.L.m)}`);
    if(Number.isFinite(entity.L.hp))lines.push(`Salud: ${Math.round(entity.L.hp)}%`);
    if(Number.isFinite(entity.L.h))lines.push(`Hambre: ${Math.round(entity.L.h)}%`);
    if(Number.isFinite(entity.L.e))lines.push(`Energía: ${Math.round(entity.L.e)}%`);
    if(Number.isFinite(entity.L.thirst)&&Number.isFinite(entity.L.y))lines.push(`Sed: ${Math.round(entity.L.thirst)}% · Higiene: ${Math.round(entity.L.y)}%`);
    if(Number.isFinite(entity.L.social)&&Number.isFinite(entity.L.fun))lines.push(`Social: ${Math.round(entity.L.social)}% · Entretenimiento: ${Math.round(entity.L.fun)}%`);
    if(Number.isFinite(entity.L.communication)&&Number.isFinite(entity.L.comfort))lines.push(`Comunicación: ${Math.round(entity.L.communication)}% · Confort: ${Math.round(entity.L.comfort)}%`);
    lines.push(`Condición: ${[entity.L.ill,entity.L.inj].filter(Boolean).join(' · ')||'estable'}`);
    if(entity.L.profileName||entity.L.personality){
      lines.push(`Perfil: ${entity.L.profileName||'Residente'} · ${entity.L.personality||'práctico'}`);
      if(entity.L.tastes)lines.push(`Interés: ${entity.L.tastes.hobby||'sin preferencia'} · ${entity.L.tastes.music||'música local'}`);
      lines.push(`Decisión actual: ${entity.L.lastDecision||'rutina_normal'}`);
    }
  }
  return lines.join('\n');
}

function updateSelectionInspector(g,selection){
  const inspector=document.getElementById('selectionInspector');
  const editLink=document.getElementById('editSelection');
  if(!selection){
    selectedEntity=null;
    inspector.hidden=true;
    editLink.setAttribute('aria-disabled','true');
    document.getElementById('testInteraction').disabled=true;
    document.getElementById('npcTools').hidden=true;
    lastSelectionDetails='';
    return;
  }
  selectedEntity=selection;
  inspector.hidden=false;
  document.getElementById('selectionName').textContent=selection.label;
  const details=selectedDescription(g,selection);
  if(details!==lastSelectionDetails){
    document.getElementById('selectionDetails').textContent=details;
    lastSelectionDetails=details;
  }
  const editorUrl=new URL('model-editor.html',window.location.href);
  editorUrl.searchParams.set('family',selection.family);
  editorUrl.searchParams.set('model',selection.model);
  if(selection.family==='character'){
    const saved=g.getCharacter(selection.model);
    const appearance=saved
      ? JSON.parse(JSON.stringify(saved))
      : {
          name:selection.label,
          shirt:selection.entity.c||'#3a86ff',
          look:g.look(Number(selection.model)),
          body:{width:1,height:1}
        };
    editorUrl.searchParams.set('appearance',JSON.stringify(appearance));
  }
  editLink.href=editorUrl.href;
  editLink.setAttribute('aria-disabled','false');
  const hasInteraction=typeof selection.entity.o==='function';
  document.getElementById('testInteraction').disabled=false;
  document.getElementById('interactionHint').textContent=hasInteraction
    ?'Abre las mismas opciones que al interactuar en el juego.'
    :'No hay acciones configuradas; al probar se comprobará la respuesta básica de la entidad.';
  document.getElementById('npcTools').hidden=selection.kind!=='NPC';
  const npcHasStats=selection.kind==='NPC'&&selection.entity.L;
  ['giveNpcMoney','removeNpcMoney','makeNpcSick','injureNpc','restoreNpc'].forEach(id=>{
    document.getElementById(id).disabled=!npcHasStats;
  });
}

function selectAt(g,canvas,event){
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*canvas.width/rect.width;
  const y=(event.clientY-rect.top)*canvas.height/rect.height;
  const projection=g.projection;
  let closest=null;
  let closestScore=Infinity;
  for(const candidate of buildCandidates(g)){
    const distance=projection.CZ0-candidate.z;
    if(distance<=.6||distance>90)continue;
    const point=g.PJ(candidate.x,candidate.height/2,candidate.z);
    if(!point)continue;
    const scale=projection.F/distance;
    const radius=Math.max(13,Math.min(96,Math.max(candidate.width,candidate.depth,candidate.height)*scale*.48));
    const score=Math.hypot(point[0]-x,point[1]-y)/radius;
    const isInFront=closest&&candidate.z>closest.z+.02;
    const sameDepth=closest&&Math.abs(candidate.z-closest.z)<=.02;
    if(score<=1&&(!closest||isInFront||(sameDepth&&score<closestScore))){
      closest=candidate;
      closestScore=score;
    }
  }
  if(closest){
    updateSelectionInspector(g,closest);
    statusEl.textContent=`Seleccionado: ${closest.label}.`;
  }else{
    updateSelectionInspector(g,null);
    statusEl.textContent='No se encontró una entidad en ese punto. Acércate y vuelve a seleccionar.';
  }
}

function bindSelection(g){
  const gameDocument=frame.contentDocument;
  const canvas=gameDocument&&gameDocument.getElementById('cv');
  if(!canvas)return;
  canvas.addEventListener('pointerdown',event=>{
    if(!selectionMode)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    selectAt(g,canvas,event);
  },true);
  canvas.addEventListener('click',event=>{
    if(!selectionMode)return;
    event.preventDefault();
    event.stopImmediatePropagation();
  },true);
}

function drawSelectionOverlay(){
  window.requestAnimationFrame(drawSelectionOverlay);
  const bounds=selectionOverlay.getBoundingClientRect();
  const ratio=Math.max(1,window.devicePixelRatio||1);
  const pixelWidth=Math.round(bounds.width*ratio);
  const pixelHeight=Math.round(bounds.height*ratio);
  if(selectionOverlay.width!==pixelWidth||selectionOverlay.height!==pixelHeight){
    selectionOverlay.width=pixelWidth;
    selectionOverlay.height=pixelHeight;
  }
  selectionContext.setTransform(ratio,0,0,ratio,0,0);
  selectionContext.clearRect(0,0,bounds.width,bounds.height);
  if(!world)return;
  if(Date.now()-lastInspectorRefresh>500){
    refreshMasterState(world);
    if(selectedEntity){
      const details=selectedDescription(world,selectedEntity);
      if(details!==lastSelectionDetails){
        document.getElementById('selectionDetails').textContent=details;
        lastSelectionDetails=details;
      }
    }
    lastInspectorRefresh=Date.now();
  }
  if(!selectedEntity)return;
  const canvas=frame.contentDocument&&frame.contentDocument.getElementById('cv');
  if(!canvas)return;
  const position=candidatePosition(world,selectedEntity.entity);
  const point=world.PJ(position.x,selectedEntity.height/2,position.z);
  if(!point)return;
  const canvasBounds=canvas.getBoundingClientRect();
  const x=canvasBounds.left+point[0]/canvas.width*canvasBounds.width;
  const y=canvasBounds.top+point[1]/canvas.height*canvasBounds.height;
  selectionContext.save();
  selectionContext.strokeStyle='#facc15';
  selectionContext.fillStyle='rgba(250,204,21,.14)';
  selectionContext.lineWidth=2;
  selectionContext.beginPath();
  selectionContext.arc(x,y,14,0,Math.PI*2);
  selectionContext.fill();
  selectionContext.stroke();
  selectionContext.beginPath();
  selectionContext.moveTo(x-20,y);
  selectionContext.lineTo(x-8,y);
  selectionContext.moveTo(x+8,y);
  selectionContext.lineTo(x+20,y);
  selectionContext.moveTo(x,y-20);
  selectionContext.lineTo(x,y-8);
  selectionContext.moveTo(x,y+8);
  selectionContext.lineTo(x,y+20);
  selectionContext.stroke();
  selectionContext.restore();
}

const districtSelect=document.getElementById('district');
Object.keys(districts).forEach(id=>{
  const option=document.createElement('option');
  option.value=id;
  option.textContent=districts[id].n;
  districtSelect.appendChild(option);
});

frame.addEventListener('load',()=>{
  world=frame.contentWindow.eval('({CARIB,WSD,pl,draw,S,pp,PJ,look,getCharacter(id){return window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.characters&&window.ISLA_MODEL_DATA.characters[String(id)]},get projection(){return{SW,SH,CZ0,CX,F,CH}},entities:{buildings:B,furniture:ST,modelObjects:typeof MOBJ==="undefined"?[]:MOBJ,vehicles:TR,otherVehicles:VH,props:PR,landmarks:LM,pedestrians:PD,npcs:NP,ambient:AM},get RAIN(){return RAIN},set RAIN(v){RAIN=v},get rainT(){return rainT},set rainT(v){rainT=v},get BLK(){return BLK},set BLK(v){BLK=v},get BLK_EV(){return BLK_EV},set BLK_EV(v){BLK_EV=v},triggerBlackout,setWorld3DMode,isWorld3DMode,setWorld3DGridVisible,isWorld3DGridVisible})');
  world.openInteraction=entity=>frame.contentWindow.eval('({show})').show(entity);
  withGame(g=>{
    const entered=g.CARIB.SANDBOX.enter('0099');
    if(!entered.ok){
      statusEl.textContent=entered.msg;
      return;
    }
    g.setWorld3DMode(true,false);
    g.setWorld3DGridVisible(true);
    g.WSD.GRID.toggleDebug(false);
    statusEl.textContent='Observador activo. Cámara libre: usa WASD o el joystick.';
    teleport(g,0,0);
    inspect(g,0,0);
    refreshMasterState(g);
    bindSelection(g);
    document.getElementById('mode3d').textContent='Terreno 3D: activo';
  });
});

document.getElementById('selectMode').addEventListener('click',()=>{
  selectionMode=!selectionMode;
  const button=document.getElementById('selectMode');
  button.classList.toggle('active',selectionMode);
  button.textContent=selectionMode?'Salir de selección':'Activar selección';
  const canvas=frame.contentDocument&&frame.contentDocument.getElementById('cv');
  if(canvas)canvas.style.cursor=selectionMode?'crosshair':'';
  statusEl.textContent=selectionMode
    ? 'Selección activa: pulsa una entidad visible. Los controles del juego quedan temporalmente bloqueados.'
    : 'Selección desactivada.';
});

document.getElementById('centerSelection').addEventListener('click',()=>{
  if(!selectedEntity)return;
  withGame(g=>{
    const position=candidatePosition(g,selectedEntity.entity);
    const offset=Math.max(4,Math.min(12,selectedEntity.depth/2+3));
    teleport(g,position.x,position.z+offset);
    statusEl.textContent=`Cámara situada frente a ${selectedEntity.label}.`;
  });
});

document.getElementById('testInteraction').addEventListener('click',()=>{
  if(!selectedEntity)return;
  withGame(g=>{
    const position=candidatePosition(g,selectedEntity.entity);
    const offset=Math.max(2.5,Math.min(8,selectedEntity.depth/2+2));
    teleport(g,position.x,position.z+offset);
    g.openInteraction(selectedEntity.entity);
    statusEl.textContent=typeof selectedEntity.entity.o==='function'
      ?`Interacción abierta: ${selectedEntity.label}.`
      :`${selectedEntity.label} no tiene acciones de interacción configuradas.`;
  });
});

document.getElementById('givePlayerMoney').addEventListener('click',()=>{
  const amount=masterAmount();
  if(amount===null)return;
  withGame(g=>{
    g.S.m=Math.max(0,Math.round((Number(g.S.m)||0)+amount));
    statusEl.textContent=`Prueba temporal: +${formatSandboxMoney(g,amount)}. Efectivo: ${formatSandboxMoney(g,g.S.m)}.`;
  });
});

document.getElementById('removePlayerMoney').addEventListener('click',()=>{
  const amount=masterAmount();
  if(amount===null)return;
  withGame(g=>{
    const before=Math.max(0,Number(g.S.m)||0);
    g.S.m=Math.max(0,Math.round(before-amount));
    statusEl.textContent=`Prueba temporal: -${formatSandboxMoney(g,Math.min(amount,before))}. Efectivo: ${formatSandboxMoney(g,g.S.m)}.`;
  });
});

document.getElementById('makePlayerSick').addEventListener('click',()=>{
    withGame(g=>{
    if(typeof g.addMedicalAilment==='function')g.addMedicalAilment('fiebre_tropical',58,'sandbox');
    else g.S.ill='fiebre';
    statusEl.textContent='Prueba temporal: fiebre activada en el jugador.';
  });
});

document.getElementById('injurePlayer').addEventListener('click',()=>{
  withGame(g=>{
    if(typeof g.addMedicalAilment==='function')g.addMedicalAilment('golpe',60,'sandbox');
    else g.S.inj='golpe';
    g.S.hp=Math.min(Number(g.S.hp)||100,45);
    statusEl.textContent='Prueba temporal: lesión y salud reducida.';
  });
});

document.getElementById('depletePlayer').addEventListener('click',()=>{
  withGame(g=>{
    g.S.h=5;
    g.S.e=5;
    g.S.y=5;
    g.S.hp=Math.min(Number(g.S.hp)||100,40);
    statusEl.textContent='Prueba temporal: necesidades bajas y salud reducida.';
  });
});

document.getElementById('restorePlayer').addEventListener('click',()=>{
  withGame(g=>{
    g.S.hp=100;
    g.S.h=100;
    g.S.e=100;
    g.S.y=100;
    g.S.ill='';
    g.S.inj='';
    if(g.S.medical)g.S.medical.ailments={};
    statusEl.textContent='Jugador restaurado: salud, hambre, energía e higiene al máximo.';
  });
});

function changeNpcMoney(delta){
  if(!selectedEntity||selectedEntity.kind!=='NPC')return;
  const amount=masterAmount();
  if(amount===null)return;
  withGame(()=>{
    const life=selectedEntity.entity.L;
    if(!life||!Number.isFinite(life.m)){
      statusEl.textContent='Este NPC no expone efectivo modificable.';
      return;
    }
    const before=Math.max(0,Number(life.m)||0);
    life.m=Math.max(0,Math.round(before+delta*amount));
    const changed=Math.abs(life.m-before);
    statusEl.textContent=`${selectedEntity.label}: ${delta>0?'+':'-'}${formatSandboxMoney(g,changed)}. Efectivo: ${formatSandboxMoney(g,life.m)}.`;
  });
}

document.getElementById('giveNpcMoney').addEventListener('click',()=>changeNpcMoney(1));
document.getElementById('removeNpcMoney').addEventListener('click',()=>changeNpcMoney(-1));

document.getElementById('makeNpcSick').addEventListener('click',()=>{
  if(!selectedEntity||selectedEntity.kind!=='NPC')return;
  withGame(()=>{
    const life=selectedEntity.entity.L;
    if(!life){
      statusEl.textContent='Este NPC no expone atributos de salud.';
      return;
    }
    life.hp=25;life.e=10;life.h=15;life.thirst=12;life.y=10;life.social=15;life.fun=12;
    life.ill='fiebre';life.inj='';life.illnessRest=0;life.gl=null;life.nx=0;
    statusEl.textContent=`Prueba temporal: ${selectedEntity.label} tiene fiebre y necesidades críticas.`;
  });
});

document.getElementById('injureNpc').addEventListener('click',()=>{
  if(!selectedEntity||selectedEntity.kind!=='NPC')return;
  withGame(()=>{
    const life=selectedEntity.entity.L;
    if(!life){
      statusEl.textContent='Este NPC no expone atributos de salud.';
      return;
    }
    life.hp=Math.min(Number(life.hp)||100,40);life.inj='fractura';life.injuryRest=0;life.gl=null;life.nx=0;
    statusEl.textContent=`Prueba temporal: ${selectedEntity.label} tiene una fractura.`;
  });
});

document.getElementById('restoreNpc').addEventListener('click',()=>{
  if(!selectedEntity||selectedEntity.kind!=='NPC')return;
  withGame(()=>{
    const life=selectedEntity.entity.L;
    if(!life){
      statusEl.textContent='Este NPC no expone atributos de salud.';
      return;
    }
    life.hp=100;
    life.e=100;
    life.h=100;
    life.thirst=100;life.y=100;life.social=100;life.fun=100;life.communication=100;life.comfort=100;
    life.ill='';life.inj='';life.illnessRest=0;life.injuryRest=0;life.gl=null;life.nx=0;
    statusEl.textContent=`${selectedEntity.label} recuperado: necesidades y condiciones restablecidas.`;
  });
});

document.getElementById('mode3d').addEventListener('click',()=>{
  withGame(g=>{
    const enabled=!g.isWorld3DMode();
    g.setWorld3DMode(enabled,false);
    document.getElementById('mode3d').textContent=enabled?'Terreno 3D: activo':'Terreno Mode 7: activo';
    statusEl.textContent=enabled?'Render por coordenadas/celdas activo.':'Render Mode 7 activo.';
  });
});

document.getElementById('grid').addEventListener('click',()=>{
  withGame(g=>{
    const enabled=g.setWorld3DGridVisible(!g.isWorld3DGridVisible());
    document.getElementById('grid').textContent=enabled?'Cuadrícula: ocultar':'Cuadrícula: mostrar';
    statusEl.textContent=enabled?'Subceldas y celdas maestras visibles.':'Cuadrícula del terreno oculta.';
  });
});

document.getElementById('applyCell').addEventListener('click',()=>{
  withGame(g=>{
    const value=Number(document.getElementById('cellSize').value);
    if(!Number.isFinite(value)||value<1||value>8){
      statusEl.textContent='El tamaño debe estar entre 1 y 8 metros.';
      return;
    }
    const size=g.WSD.GRID.setCellSize(value);
    document.getElementById('cellSize').value=size;
    statusEl.textContent=`Celda ${size}×${size} m · subcelda ${(size/4).toFixed(2)}×${(size/4).toFixed(2)} m (16 por celda).`;
    inspect(g,g.pl.x,g.pl.z);
  });
});

document.getElementById('goDistrict').addEventListener('click',()=>{
  const d=districts[districtSelect.value];
  if(d)withGame(g=>teleport(g,d.x,d.z));
});

document.getElementById('goCoords').addEventListener('click',()=>{
  const x=Number(document.getElementById('coordX').value);
  const z=Number(document.getElementById('coordZ').value);
  if(!Number.isFinite(x)||!Number.isFinite(z)){
    statusEl.textContent='Introduce coordenadas X y Z válidas.';
    return;
  }
  withGame(g=>teleport(g,x,z));
});

document.getElementById('inspect').addEventListener('click',()=>{
  withGame(g=>inspect(g,g.pl.x,g.pl.z));
});

document.getElementById('weather').addEventListener('click',()=>{
  withGame(g=>{
    const raining=g.RAIN<.2;
    g.RAIN=raining?0.85:0;
    g.rainT=g.RAIN;
    statusEl.textContent=raining?'Lluvia tropical activada.':'Lluvia desactivada.';
  });
});

document.getElementById('blackout').addEventListener('click',()=>{
  withGame(g=>{
    if(g.BLK){g.BLK=false;g.BLK_EV=null;statusEl.textContent='Electricidad restaurada.'}
    else if(typeof g.triggerBlackout==='function'){g.triggerBlackout('brigade');statusEl.textContent='Apagón de prueba activado.'}
    else statusEl.textContent='No está disponible el control de apagón.';
  });
});

document.getElementById('water').addEventListener('click',()=>{
  withGame(g=>{
    g.S.grid.watCut=g.S.grid.watCut?0:1;
    statusEl.textContent=g.S.grid.watCut?'Corte de agua activado.':'Agua restaurada.';
  });
});

document.getElementById('internet').addEventListener('click',()=>{
  withGame(g=>{
    g.S.grid.netCut=g.S.grid.netCut?0:1;
    statusEl.textContent=g.S.grid.netCut?'Corte de internet activado.':'Internet restaurado.';
  });
});

document.getElementById('resetView').addEventListener('click',()=>{
  withGame(g=>teleport(g,0,0));
});

window.requestAnimationFrame(drawSelectionOverlay);
