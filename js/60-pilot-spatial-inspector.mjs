import {buildElectricalModel,exportLayer,sanitizeTerritory} from './74-spatial-sanitization.mjs';

export const SPATIAL_INSPECTOR_LAYERS=[
  {id:'districts',label:'Distritos',color:'#94a3b8',visible:true},
  {id:'roads',label:'Calles',color:'#475569',visible:true},
  {id:'sidewalks',label:'Aceras',color:'#d6c9a8',visible:true},
  {id:'parcels',label:'Parcelas',color:'#38bdf8',visible:true},
  {id:'buildings',label:'Edificios',color:'#f59e0b',visible:true},
  {id:'protected',label:'Zonas protegidas',color:'#22c55e',visible:true},
  {id:'trunk',label:'Tendido principal',color:'#f59e0b',visible:true},
  {id:'poles',label:'Postes',color:'#eab308',visible:true},
  {id:'transformers',label:'Transformadores',color:'#fb923c',visible:false},
  {id:'drops',label:'Acometidas',color:'#fb7185',visible:true},
  {id:'underground',label:'Subterráneo',color:'#60a5fa',visible:false},
  {id:'logical-graph',label:'Grafo lógico',color:'#a78bfa',visible:false},
  {id:'electricity',label:'Red eléctrica (resumen)',color:'#facc15',visible:false},
  {id:'utilities',label:'UBOX',color:'#fb7185',visible:true},
  {id:'access',label:'Entradas y estacionamientos',color:'#fbbf24',visible:false},
  {id:'services',label:'Agua e internet',color:'#38bdf8',visible:false},
  {id:'furniture',label:'Mobiliario urbano',color:'#a78bfa',visible:false},
  {id:'navigation',label:'Navegación',color:'#c084fc',visible:false},
  {id:'vegetation',label:'Vegetación',color:'#4ade80',visible:false},
  {id:'infringements',label:'Infracciones',color:'#ef4444',visible:true}
];

export function spatialSummary(data){
  const parcels=data.parcels||[],buildings=data.buildings||[],utilities=data.utilities||[];
  return{
    parcels:parcels.length,
    occupied:parcels.filter(parcel=>parcel.status==='ocupada').length,
    available:parcels.filter(parcel=>parcel.status==='disponible').length,
    buildings:buildings.length,
    residential:buildings.filter(item=>item.category==='residencial').length,
    commercial:buildings.filter(item=>item.category==='comercial').length,
    utilities:utilities.length,
    poles:(data.world&&data.world.poles||[]).length,
    transformers:(data.world&&data.world.transformers||[]).length,
    serviceDrops:(data.world&&data.world.serviceDrops||[]).length
  };
}

export function auditSeverity(type){
  if(/road_invasion|missing_access_route|invalid_utility_box/.test(type))return'critica';
  if(/sidewalk_invasion|building_overlap|park_or_protected|out_of_bounds|missing_utility_box|rendered_parcel_invasion/.test(type))return'alta';
  if(/duplicate_id|grid_cell_overlap|invalid_dims/.test(type))return'media';
  return'baja';
}

export function measureBuildingFootprint(THREE,root){
  root.updateMatrixWorld(true);
  const bounds={structure:new THREE.Box3(),roof:new THREE.Box3(),
    facade:new THREE.Box3(),access:new THREE.Box3()};
  root.traverse(object=>{
    if(!object.isMesh||!object.geometry)return;
    let node=object,isAccess=false,visible=true;
    for(let ancestor=object;ancestor;ancestor=ancestor.parent)
      if(!ancestor.visible){visible=false;break}
    if(!visible)return;
    while(node&&node!==root){
      if(node.userData.spatialRole==='entry_access'){isAccess=true;break}
      node=node.parent;
    }
    const role=isAccess?'access':object.userData.exteriorRoof?'roof'
      :object.userData.exteriorFacadeSide?'facade':'structure';
    const position=object.geometry.getAttribute('position');
    if(!position)return;
    const worldBounds=bounds[role],point=new THREE.Vector3();
    for(let i=0;i<position.count;i++)
      worldBounds.expandByPoint(point.fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld));
  });
  const serialize=box=>box.isEmpty()?null:{
    x0:box.min.x,x1:box.max.x,y0:box.min.y,y1:box.max.y,
    z0:box.min.z,z1:box.max.z
  };
  return Object.fromEntries(Object.entries(bounds)
    .map(([role,box])=>[role,serialize(box)]));
}

const makeButton=(label,title)=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.title=title;
  Object.assign(button.style,{border:'1px solid rgba(148,163,184,.45)',borderRadius:'8px',
    background:'rgba(30,41,59,.95)',color:'#f8fafc',padding:'5px 8px',font:'700 11px system-ui',
    cursor:'pointer'});
  return button;
};

const boundsOf=item=>item&&(item.bounds||item);
const rectOf=item=>{
  const b=boundsOf(item);
  return b&&[b.x0,b.x1,b.z0,b.z1].every(Number.isFinite)
    ?{x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2,w:b.x1-b.x0,d:b.z1-b.z0,bounds:b}
    :null;
};

export function installSpatialInspector({THREE,state,source}){
  const button=makeButton('Inspector','Abrir inspector territorial de Isla Cero');
  Object.assign(button.style,{position:'fixed',right:'12px',
    top:'calc(env(safe-area-inset-top, 0px) + 92px)',zIndex:'7',display:'none'});
  document.body.appendChild(button);
  const panel=document.createElement('section');
  panel.setAttribute('aria-label','Inspector territorial de Isla Cero');
  Object.assign(panel.style,{position:'fixed',zIndex:'8',inset:'12px auto 12px 12px',
    width:'min(350px,calc(100vw - 24px))',maxHeight:'calc(100vh - 24px)',overflowY:'auto',
    display:'none',padding:'12px',border:'1px solid rgba(125,211,252,.45)',
    borderRadius:'12px',background:'rgba(12,19,32,.96)',color:'#f8fafc',
    font:'12px system-ui',boxShadow:'0 12px 38px #0009',pointerEvents:'auto'});
  const heading=document.createElement('div');
  Object.assign(heading.style,{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'8px'});
  const title=document.createElement('strong');
  title.textContent='Inspector territorial · Isla Cero';
  const closeButton=makeButton('Cerrar','Cerrar inspector');
  heading.append(title,closeButton);
  const hint=document.createElement('p');
  hint.textContent='Vista cenital del registro territorial real. Arrastra para desplazar; rueda para zoom.';
  Object.assign(hint.style,{color:'#cbd5e1',lineHeight:'1.4',margin:'8px 0'});
  const districtSelect=document.createElement('select');
  districtSelect.setAttribute('aria-label','Centrar distrito');
  Object.assign(districtSelect.style,{width:'100%',padding:'6px',background:'#1e293b',color:'#fff',
    border:'1px solid #475569',borderRadius:'7px'});
  const searchInput=document.createElement('input');
  searchInput.type='search';
  searchInput.placeholder='Buscar parcela, edificio, UBOX o poste…';
  searchInput.setAttribute('aria-label','Buscar entidad territorial');
  Object.assign(searchInput.style,{width:'100%',boxSizing:'border-box',padding:'6px',
    marginTop:'5px',background:'#1e293b',color:'#fff',border:'1px solid #475569',
    borderRadius:'7px',font:'11px system-ui'});
  const layerSelect=document.createElement('select');
  layerSelect.setAttribute('aria-label','Capa a exportar');
  Object.assign(layerSelect.style,{width:'100%',padding:'6px',background:'#1e293b',color:'#fff',
    border:'1px solid #475569',borderRadius:'7px',marginTop:'5px'});
  for(const layer of SPATIAL_INSPECTOR_LAYERS){
    const option=document.createElement('option');
    option.value=layer.id;option.textContent=layer.label;
    layerSelect.appendChild(option);
  }
  const exportLayerButton=makeButton('Exportar capa','Descargar la capa seleccionada como JSON');
  const scaleNote=document.createElement('div');
  Object.assign(scaleNote.style,{color:'#94a3b8',fontSize:'10px',lineHeight:'1.4',marginTop:'4px'});
  const layers=document.createElement('div');
  Object.assign(layers.style,{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'5px',margin:'9px 0'});
  const summary=document.createElement('div');
  Object.assign(summary.style,{padding:'7px',background:'#0f172a',borderRadius:'7px',lineHeight:'1.5'});
  const districtDetails=document.createElement('details');
  const districtSummary=document.createElement('summary');
  districtSummary.textContent='Estadísticas por distrito';
  const districtBreakdown=document.createElement('div');
  Object.assign(districtBreakdown.style,{whiteSpace:'pre-wrap',padding:'6px 0',
    fontSize:'10px',lineHeight:'1.5'});
  districtDetails.append(districtSummary,districtBreakdown);
  const selected=document.createElement('pre');
  Object.assign(selected.style,{whiteSpace:'pre-wrap',overflowWrap:'anywhere',margin:'8px 0',
    padding:'8px',background:'#0f172a',borderRadius:'7px',color:'#dbeafe',font:'11px/1.5 system-ui'});
  selected.textContent='Selecciona una parcela o edificio en el mapa.';
  const actions=document.createElement('div');
  Object.assign(actions.style,{display:'flex',flexWrap:'wrap',gap:'5px'});
  const fitButton=makeButton('Vista completa','Encuadrar todos los distritos');
  const centerButton=makeButton('Centrar selección','Centrar parcela o edificio seleccionado');
  const refreshButton=makeButton('Actualizar','Actualizar datos espaciales');
  const auditButton=makeButton('Auditar','Ejecutar auditoría territorial bajo demanda');
  const jsonButton=makeButton('Exportar JSON','Descargar datos territoriales e informe');
  const pngButton=makeButton('Exportar PNG','Descargar plano actual como imagen');
  actions.append(fitButton,centerButton,refreshButton,auditButton,jsonButton,pngButton);
  const auditSummary=document.createElement('div');
  Object.assign(auditSummary.style,{marginTop:'8px',color:'#fecaca',lineHeight:'1.45'});
  const exportStatus=document.createElement('div');
  Object.assign(exportStatus.style,{marginTop:'6px',color:'#86efac',fontSize:'10px'});
  const auditDetails=document.createElement('details');
  const auditListTitle=document.createElement('summary');
  auditListTitle.textContent='Incidencias detectadas';
  const auditList=document.createElement('div');
  Object.assign(auditList.style,{display:'grid',gap:'4px',padding:'6px 0'});
  auditDetails.append(auditListTitle,auditList);
  panel.append(heading,hint,districtSelect,searchInput,layerSelect,exportLayerButton,
    scaleNote,layers,summary,districtDetails,selected,actions,
    exportStatus,auditSummary,auditDetails);
  document.body.appendChild(panel);

  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#111827');
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,1200);
  camera.up.set(0,0,-1);
  const raycaster=new THREE.Raycaster();
  const groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  const pointer=new THREE.Vector2();
  const layerGroups=new Map();
  const layerVisibility=new Map(SPATIAL_INSPECTOR_LAYERS.map(layer=>[layer.id,layer.visible]));
  const disposables=[];
  const materials=new Map();
  let active=false,data=null,audit=null,selectedItem=null,drag=null,version=-1,lastVersionCheck=0;
  let center={x:0,z:0},fitSpan=100;
  const addMaterial=material=>{disposables.push(material);return material};
  const clearScene=()=>{
    for(const child of Array.from(scene.children)){
      scene.remove(child);
      child.traverse(object=>{
        if(object.geometry)object.geometry.dispose();
      });
    }
    for(const material of disposables)material.dispose();
    disposables.length=0;
    materials.clear();
    layerGroups.clear();
  };
  const groupFor=id=>{
    if(!layerGroups.has(id)){
      const group=new THREE.Group();
      group.name=`spatial-inspector:${id}`;
      group.visible=layerVisibility.get(id)!==false;
      layerGroups.set(id,group);
      scene.add(group);
    }
    return layerGroups.get(id);
  };
  const material=(color,opacity=1)=>addMaterial(new THREE.MeshBasicMaterial({
    color,transparent:opacity<1,opacity,side:THREE.DoubleSide,depthWrite:opacity>=1
  }));
  const sharedMaterial=(color,opacity=1)=>{
    const key=`${color}:${opacity}`;
    if(!materials.has(key))materials.set(key,material(color,opacity));
    return materials.get(key);
  };
  const addRect=(layer,item,color,opacity=.55,y=.05,height=0)=>{
    if(layerVisibility.get(layer)===false)return null;
    const r=rectOf(item);
    if(!r||r.w<=0||r.d<=0)return null;
    const geometry=height>0?new THREE.BoxGeometry(r.w,height,r.d):new THREE.PlaneGeometry(r.w,r.d);
    const mesh=new THREE.Mesh(geometry,sharedMaterial(color,opacity));
    if(height>0)mesh.position.set(r.x,y+height/2,r.z);
    else{mesh.rotation.x=-Math.PI/2;mesh.position.set(r.x,y,r.z)}
    mesh.userData.spatialItem=item;
    groupFor(layer).add(mesh);
    return mesh;
  };
  const addLine=(layer,points,color,opacity=.9)=>{
    if(layerVisibility.get(layer)===false||points.length<2)return;
    const geometry=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(p.x,p.y||.1,p.z)));
    const line=new THREE.Line(geometry,sharedMaterial(color,opacity));
    groupFor(layer).add(line);
  };
  const formatCount=value=>Number(value||0).toLocaleString('es');
  const updateScale=()=>{
    if(!data?.bounds||!Number.isFinite(data.bounds.x0)){
      scaleNote.textContent='';
      return;
    }
    const width=data.bounds.x1-data.bounds.x0;
    const depth=data.bounds.z1-data.bounds.z0;
    scaleNote.textContent=`Extensión ${width.toFixed(1)} × ${depth.toFixed(1)} m · 1 unidad = 1 m`;
  };
  const fitBounds=bounds=>{
    if(!bounds)return;
    const spanX=Math.max(1,bounds.x1-bounds.x0),spanZ=Math.max(1,bounds.z1-bounds.z0);
    center={x:(bounds.x0+bounds.x1)/2,z:(bounds.z0+bounds.z1)/2};
    fitSpan=Math.max(spanZ,spanX/(Math.max(1,innerWidth)/Math.max(1,innerHeight)));
    camera.zoom=1;
    updateCamera();
  };
  const updateCamera=()=>{
    const aspect=Math.max(1,innerWidth)/Math.max(1,innerHeight);
    const span=Math.max(1,fitSpan);
    camera.left=-span*aspect/2;
    camera.right=span*aspect/2;
    camera.top=span/2;
    camera.bottom=-span/2;
    camera.position.set(center.x,Math.max(160,span*1.5),center.z);
    camera.lookAt(center.x,0,center.z);
    camera.updateProjectionMatrix();
  };
  const normalizeBounds=item=>{
    const b=boundsOf(item);
    if(!b)return null;
    if([b.x0,b.x1,b.z0,b.z1].every(Number.isFinite))return b;
    if([b.x,b.z,b.w,b.d].every(Number.isFinite))
      return{x0:b.x-b.w/2,x1:b.x+b.w/2,z0:b.z-b.d/2,z1:b.z+b.d/2};
    return null;
  };
  const renderLayers=()=>{
    clearScene();
    if(!data)return;
    for(const district of Object.values(data.districts)){
      const b=normalizeBounds(district);
      if(!b)continue;
      addLine('districts',[{x:b.x0,z:b.z0},{x:b.x1,z:b.z0},{x:b.x1,z:b.z1},
        {x:b.x0,z:b.z1},{x:b.x0,z:b.z0}], '#94a3b8',.8);
    }
    for(const road of data.roads)addRect('roads',road,'#475569',1,.21);
    for(const sidewalk of data.sidewalks)addRect('sidewalks',sidewalk,'#d6c9a8',.76,.18);
    for(const parcel of data.parcels){
      if(parcel.restricted)continue;
      const m=addRect('parcels',parcel,parcel.status==='ocupada'?'#38bdf8':'#0ea5e9',
        parcel.status==='ocupada'?.26:.17,.24);
      if(m)m.userData.selectable={kind:'parcel',id:parcel.id};
    }
    for(const building of data.buildings){
      const m=addRect('buildings',building,
        building.category==='comercial'?'#f97316':
          building.category==='residencial'?'#f59e0b':'#eab308',.92,.34,
        Math.max(.25,Number(building.h)||1));
      if(m)m.userData.selectable={kind:'building',id:building.id};
    }
    for(const zone of data.protectedAreas)addRect('protected',zone,'#22c55e',.19,.28);
    for(const wire of data.world.wires||[]){
      if(!Array.isArray(wire)||wire.length<6)continue;
      addLine('trunk',[{x:Number(wire[0]),y:Number(wire[1]),z:Number(wire[2])},
        {x:Number(wire[3]),y:Number(wire[4]),z:Number(wire[5])}],
      '#f59e0b',.9);
    }
    for(const drop of data.world.serviceDrops||[]){
      if(drop.infrastructure==='underground'){
        addLine('underground',[{x:drop.pole.x,y:.25,z:drop.pole.z},
          {x:drop.ubox.x,y:.25,z:drop.ubox.z}],drop.state==='disconnected'?'#ef4444':'#60a5fa',.9);
      }else{
        const color=drop.state==='disconnected'?'#ef4444':
          drop.state==='fault'?'#fb923c':'#a3e635';
        addLine('drops',[drop.pole,drop.ubox],color,.95);
      }
    }
    for(const pole of data.world.poles||[]){
      if(Array.isArray(pole)){
        const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,5.4,6),sharedMaterial('#eab308'));
        mesh.position.set(Number(pole[0]),2.7,Number(pole[1]));
        groupFor('poles').add(mesh);
      }else if(pole&&Number.isFinite(Number(pole.x))&&Number.isFinite(Number(pole.z))){
        const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.13,.18,5.4,6),sharedMaterial('#eab308'));
        mesh.position.set(Number(pole.x),2.7,Number(pole.z));
        groupFor('poles').add(mesh);
      }
    }
    for(const transformer of data.world.transformers||[]){
      if(!transformer)continue;
      const x=Number(transformer.x??transformer.cx),z=Number(transformer.z??transformer.cz);
      if(!Number.isFinite(x)||!Number.isFinite(z))continue;
      addRect('transformers',{x,z,w:1.2,d:1.2},'#fb923c',.95,.55,.5);
    }
    for(const edge of Object.values(data.logicalGraph?.edges||{})){
      const nodes=data.logicalGraph?.nodes||{};
      const a=nodes[edge.a],b=nodes[edge.b];
      if(a&&b)addLine('logical-graph',[a,b],'#a78bfa',.7);
    }
    for(const utility of data.utilities){
      const m=addRect('utilities',utility,'#fb7185',.9,.55,.5);
      if(m)m.userData.selectable={kind:'utility',id:utility.id};
    }
    for(const crossing of Object.values(data.topology.crosswalks||{}))
      addRect('access',crossing.geometry,'#f8fafc',.75,.32);
    for(const entrance of Object.values(data.topology.entrances||{})){
      addRect('access',entrance.geometry,entrance.accessible?'#fbbf24':'#ef4444',.9,.62,.12);
      if(entrance.path)addLine('access',entrance.path.map(p=>({...p,y:.65})),'#fbbf24');
    }
    for(const parking of Object.values(data.topology.parking||{}))
      addRect('access',parking.bounds||parking,'#f59e0b',.72,.42,.04);
    for(const [service,color] of [['water','#38bdf8'],['telecom','#a78bfa']]){
      const network=data.infrastructure[service];
      if(!network)continue;
      for(const edge of Object.values(network.edges||{})){
        const a=network.nodes[edge.a],b=network.nodes[edge.b];
        if(a&&b)addLine('services',[a,b],color,.72);
      }
    }
    for(const object of data.outdoorObjects){
      if(object.key==='furniture:ubox')continue;
      const dimensions=object.bounds||{};
      addRect('furniture',{x:object.x,z:object.z,w:dimensions.x||.8,d:dimensions.z||.8},
        object.color||'#a78bfa',.82,.38,.06);
    }
    for(const edge of Object.values(data.topology.edges||{})){
      if(edge.kind!=='pedestrian'&&edge.kind!=='vehicle')continue;
      const a=data.topology.nodes[edge.a],b=data.topology.nodes[edge.b];
      if(a&&b)addLine('navigation',[a,b],edge.kind==='pedestrian'?'#c084fc':'#f472b6',.55);
    }
    for(const palm of data.world.palms||[]){
      const mesh=new THREE.Mesh(new THREE.CircleGeometry(.65,8),sharedMaterial('#4ade80',.82));
      mesh.rotation.x=-Math.PI/2;
      mesh.position.set(Number(palm[0]),.38,Number(palm[1]));
      groupFor('vegetation').add(mesh);
    }
    renderAuditMarks();
    for(const [id,group] of layerGroups)group.visible=layerVisibility.get(id)!==false;
    if(selectedItem)renderSelectionHighlight();
  };
  const conflictPoint=conflict=>{
    if(Number.isFinite(conflict.x)&&Number.isFinite(conflict.z))return{x:conflict.x,z:conflict.z};
    if(conflict.position&&Number.isFinite(conflict.position.x)&&Number.isFinite(conflict.position.z))
      return{x:conflict.position.x,z:conflict.position.z};
    if(conflict.coordinates&&Number.isFinite(conflict.coordinates.x)&&Number.isFinite(conflict.coordinates.z))
      return{x:conflict.coordinates.x,z:conflict.coordinates.z};
    const entity=data.buildings.find(item=>item.id===conflict.id||item.id===conflict.entityId
      ||item.id===conflict.a||item.id===conflict.b);
    return entity?{x:entity.x,z:entity.z}:null;
  };
  function renderAuditMarks(){
    if(!audit)return;
    const group=groupFor('infringements');
    for(const conflict of audit.conflicts||[]){
      const point=conflictPoint(conflict);
      if(!point)continue;
      const marker=new THREE.Mesh(new THREE.CircleGeometry(.8,8),
        sharedMaterial(auditSeverity(conflict.type)==='critica'?'#dc2626':'#fb7185',.88));
      marker.rotation.x=-Math.PI/2;
      marker.position.set(point.x,.82,point.z);
      marker.userData.conflict=conflict;
group.add(marker);
    }
  }
  const renderSelectionHighlight=()=>{
    if(!selectedItem)return;
    const item=selectedItem.kind==='building'
      ?data.buildings.find(value=>value.id===selectedItem.id)
      :selectedItem.kind==='utility'?data.utilities.find(value=>value.id===selectedItem.id)
        :data.parcels.find(value=>value.id===selectedItem.id);
    if(item)addRect('selection',item,'#ffffff',.22,.95,.08);
  };
  const districtSelector=()=>{
    districtSelect.replaceChildren();
    const all=document.createElement('option');
    all.value='';all.textContent='Todos los distritos';
    districtSelect.appendChild(all);
    for(const district of Object.values(data.districts)){
      const option=document.createElement('option');
      option.value=district.id;
      option.textContent=district.name||district.id;
      districtSelect.appendChild(option);
    }
  };
  const updateSummary=()=>{
    const counts=spatialSummary(data);
    summary.textContent=`Parcelas ${formatCount(counts.parcels)} · ocupadas ${formatCount(counts.occupied)} · disponibles ${formatCount(counts.available)}`
      +`\nEdificios ${formatCount(counts.buildings)} · viviendas ${formatCount(counts.residential)} · comercios ${formatCount(counts.commercial)}`
      +`\nUBOX ${formatCount(counts.utilities)} · postes ${formatCount(counts.poles)} · acometidas ${formatCount(counts.serviceDrops)}`;
    districtBreakdown.textContent=Object.values(data.districts).map(district=>{
      const parcels=data.parcels.filter(item=>item.district===district.id);
      const buildings=data.buildings.filter(item=>item.district===district.id);
      const occupied=parcels.filter(item=>item.status==='ocupada').length;
      const available=parcels.filter(item=>item.status==='disponible').length;
      return`${district.name||district.id}: ${buildings.length} edif. · ${occupied}/${available} parcelas ocupadas/disponibles`;
    }).join('\n');
  };
  const refresh=()=>{
    const base=source.spatialData();
    const world=source.staticWorld();
    const sanitized=sanitizeTerritory({...base,world,outdoorObjects:source.outdoorObjects()},
      {electrical:{registerMissingTransformers:true}});
    data=sanitized.data;
    data.outdoorObjects=source.outdoorObjects();
    const electricalModel=buildElectricalModel(data.world);
    data.logicalGraph={nodes:electricalModel.nodes,edges:electricalModel.logicalEdges};
    audit=sanitized.spatial;
    data.bounds=Object.values(data.districts).reduce((bounds,district)=>{
      const b=normalizeBounds(district);
      if(!b)return bounds;
      return{x0:Math.min(bounds.x0,b.x0),x1:Math.max(bounds.x1,b.x1),
        z0:Math.min(bounds.z0,b.z0),z1:Math.max(bounds.z1,b.z1)};
    },{x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity});
    selectedItem=null;
    selected.textContent='Selecciona una parcela o edificio en el mapa.';
    auditSummary.textContent='';
    auditList.replaceChildren();
    version=source.spatialVersion();
    districtSelector();
    updateSummary();
    renderLayers();
    fitBounds(data.bounds);
    updateScale();
    if(active)state.renderer.render(scene,camera);
  };
  const safeJsonData=()=>{
    const auditResult=audit||source.spatialAudit();
    return{
      generatedAt:new Date().toISOString(),
      coordinateSystem:'Three.js world coordinates (X, Z)',
      bounds:data.bounds,
      statistics:spatialSummary(data),
      districtStatistics:Object.values(data.districts).map(district=>{
        const parcels=data.parcels.filter(item=>item.district===district.id);
        const buildings=data.buildings.filter(item=>item.district===district.id);
        return{id:district.id,name:district.name,buildings:buildings.length,parcels:parcels.length,
          occupied:parcels.filter(item=>item.status==='ocupada').length,
          available:parcels.filter(item=>item.status==='disponible').length};
      }),
      districts:Object.values(data.districts).map(item=>({id:item.id,name:item.name,bounds:item.bounds})),
      parcels:data.parcels.map(item=>({id:item.id,district:item.district,status:item.status,
        owner:item.owner||'',zoning:item.zoning||'',bounds:item.bounds,area:item.area})),
      buildings:data.buildings.map(item=>({id:item.id,name:item.name,district:item.district,
        category:item.category,owner:item.owner,parcelId:item.parcelId,
        x:item.x,z:item.z,w:item.w,d:item.d,h:item.h,bounds:item.bounds})),
      roads:data.roads.map(item=>({id:item.id,name:item.name,type:item.type,bounds:normalizeBounds(item)})),
      sidewalks:data.sidewalks.map(item=>({id:item.id,name:item.name,bounds:normalizeBounds(item)})),
      utilities:data.utilities,
      electrical:{wires:data.world.wires,poles:data.world.poles,serviceDrops:data.world.serviceDrops},
      access:{entrances:data.topology.entrances,parking:data.topology.parking},
      services:data.infrastructure,
      audit:auditResult
    };
  };
  const inspectPoint=point=>{
    if(!point)return;
    const result=source.spatialAt(point.x,point.z);
    const building=result.building&&data.buildings.find(item=>item.id===result.building.id);
    const parcel=result.parcel&&data.parcels.find(item=>item.id===result.parcel.id);
    const utility=data.utilities.find(item=>Math.abs(item.x-point.x)<.8&&Math.abs(item.z-point.z)<.8);
    selectedItem=building?{kind:'building',id:building.id}
      :utility?{kind:'utility',id:utility.id}
        :parcel?{kind:'parcel',id:parcel.id}:null;
    if(building){
      const address=source.spatialAddress(building.id);
      const drops=(data.world.serviceDrops||[]).filter(drop=>drop.boxId===building.ref?.int?.id
        ||drop.parcelId===building.parcelId);
      const details=[
        `Edificio: ${building.name||building.id} (${building.id})`,
        `Dirección: ${address&&address.address||'Sin dirección registrada'}`,
        `Distrito: ${data.districts[building.district]?.name||building.district}`,
        `Categoría: ${building.category||'sin clasificar'} · Propietario: ${building.owner||'no registrado'}`,
        `Parcela: ${building.parcelId||'sin asignar'} · Huella: ${building.w} × ${building.d} m (${building.area||building.w*building.d} m²)`,
        `Altura: ${building.h||'sin dato'} m · Orientación lógica: ${building.rotation||0}°`,
        `Entrada: ${building.sitePlan?.entrySide||building.ref?.int?.entrySide||'sin dato'}`,
        `UBOX/conexiones: ${drops.map(drop=>`${drop.boxId} (${drop.state})`).join(', ')||'sin acometida registrada'}`,
        `Coordenadas X/Z: ${building.x}, ${building.z}`
      ];
      selected.textContent=details.join('\n');
    }else if(parcel){
      const address=source.spatialAddress(parcel.id);
      selected.textContent=[
        `Parcela: ${parcel.id}`,
        `Dirección: ${address&&address.address||'sin dirección registrada'}`,
        `Distrito: ${data.districts[parcel.district]?.name||parcel.district}`,
        `Estado: ${parcel.status} · Zonificación: ${parcel.zoning||'sin dato'}`,
        `Propietario: ${parcel.owner||'no registrado'} · Edificio: ${parcel.buildingId||'ninguno'}`,
        `Dimensiones: ${parcel.w} × ${parcel.d} m · Área: ${parcel.area||parcel.w*parcel.d} m²`,
        `Centro X/Z: ${parcel.x}, ${parcel.z}`
      ].join('\n');
    }else if(utility){
      selected.textContent=`UBOX: ${utility.id}\nParcela/edificio: ${utility.parcelId||'sin asociación'}\nEstado físico: ${utility.state}\nCoordenadas X/Z: ${utility.x}, ${utility.z}`;
    }else{
      selectedItem=null;
      selected.textContent=result.district
        ?`Distrito: ${result.district.name} · X/Z ${point.x.toFixed(2)}, ${point.z.toFixed(2)}`
        :'No hay parcela o edificio registrado en esta posición.';
    }
    renderLayers();
  };
  const runAudit=()=>{
    const logical=audit||source.spatialAudit();
    const findings=[],checked=[];
    for(const building of data.buildings){
      if(!building.bounds||typeof state.measureBuildingGeometry!=='function')continue;
      const geometry=state.measureBuildingGeometry(building);
      const actual=geometry.structure;
      if(!actual)continue;
      const rendered=[actual,geometry.roof,geometry.facade].filter(Boolean)
        .reduce((combined,part)=>({
          x0:Math.min(combined.x0,part.x0),x1:Math.max(combined.x1,part.x1),
          z0:Math.min(combined.z0,part.z0),z1:Math.max(combined.z1,part.z1)
        }),{x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity});
      const logic=building.bounds,margin=.2;
      const outside=actual.x0<logic.x0-margin||actual.x1>logic.x1+margin
        ||actual.z0<logic.z0-margin||actual.z1>logic.z1+margin;
      const parcel=data.parcels.find(item=>item.id===building.parcelId);
      const parcelBounds=parcel&&parcel.bounds;
      const outsideParcel=!!(parcelBounds&&(rendered.x0<parcelBounds.x0-margin
        ||rendered.x1>parcelBounds.x1+margin||rendered.z0<parcelBounds.z0-margin
        ||rendered.z1>parcelBounds.z1+margin));
      checked.push(building.id);
      if(outside||outsideParcel)findings.push({
        type:outsideParcel?'rendered_parcel_invasion':'rendered_footprint_mismatch',id:building.id,name:building.name,
        district:building.district,x:building.x,z:building.z,
        logicalBounds:{x0:logic.x0,x1:logic.x1,z0:logic.z0,z1:logic.z1},
        parcelBounds:parcelBounds||null,
        renderedBounds:actual,
        overhangBounds:{roof:geometry.roof,facade:geometry.facade}
      });
    }
    audit={...logical,renderedGeometry:{checked:checked.length,findings}};
    audit.conflicts=[...(audit.conflicts||[]),...findings.map(finding=>({
      ...finding,...classifyConflict(finding,{})
    }))];
    audit.summary={...audit.summary,total:audit.conflicts.length,
      real:audit.conflicts.filter(item=>item.verdict==='real').length,
      falsePositives:audit.conflicts.filter(item=>item.verdict==='false_positive').length,
      investigate:audit.conflicts.filter(item=>item.verdict==='investigate').length};
    const types={};
    for(const conflict of audit.conflicts||[])types[conflict.type]=(types[conflict.type]||0)+1;
    const entries=Object.entries(types).sort((a,b)=>b[1]-a[1])
      .map(([type,count])=>`${auditSeverity(type)} · ${type}: ${count}`);
    auditSummary.textContent=`Auditoría lógica/sanitizada: ${audit.summary?.total??audit.conflictsCount??0} incidencias.`
      +`\nGeometría Three.js: ${checked.length} modelos evaluados · ${findings.length} diferencias de huella (${findings.filter(item=>item.type==='rendered_parcel_invasion').length} fuera de parcela).`
      +(entries.length?`\n${entries.slice(0,8).join('\n')}`:'\nSin incidencias registradas por esta auditoría.');
    auditList.replaceChildren();
    for(const conflict of audit.conflicts){
      const point=conflictPoint(conflict);
      const item=makeButton(`${auditSeverity(conflict.type)} · ${conflict.type} · ${conflict.id||conflict.entityId||conflict.cell||''}`,
        `${conflict.name||conflict.aName||''} · ${conflict.district||'Distrito sin identificar'}`
          +`${point?` · X/Z ${point.x}, ${point.z}`:''}`);
      item.style.textAlign='left';
      item.disabled=!point;
      item.addEventListener('click',()=>{
        if(!point)return;
        center={x:point.x,z:point.z};
        camera.zoom=Math.max(camera.zoom,3);
        updateCamera();
        selected.textContent=`Incidencia: ${conflict.type}\nGravedad: ${auditSeverity(conflict.type)}`
          +`\nElemento: ${conflict.name||conflict.id||conflict.entityId||'sin identificar'}`
          +`\nDistrito: ${conflict.district||'sin identificar'}\nCoordenadas X/Z: ${point.x}, ${point.z}`;
        state.renderer.render(scene,camera);
      });
      auditList.appendChild(item);
    }
    for(const finding of findings){
      const item=makeButton(`${auditSeverity(finding.type)} · ${finding.type} · ${finding.name||finding.id}`,
        `Distrito ${finding.district} · X/Z ${finding.x}, ${finding.z}`);
      item.style.textAlign='left';
      item.addEventListener('click',()=>{
        center={x:finding.x,z:finding.z};
        camera.zoom=Math.max(camera.zoom,3);
        updateCamera();
        selected.textContent=`Discrepancia de huella visual Three.js\nEdificio: ${finding.name} (${finding.id})`
          +`\nDistrito: ${finding.district} · X/Z ${finding.x}, ${finding.z}`
          +`\nLógica: ${JSON.stringify(finding.logicalBounds)}`
          +`\nRender: ${JSON.stringify(finding.renderedBounds)}`;
        selected.textContent+=`\nCubierta/fachada: ${JSON.stringify(finding.overhangBounds)}`;
        state.renderer.render(scene,camera);
      });
      auditList.appendChild(item);
    }
    renderLayers();
    state.renderer.render(scene,camera);
  };
  const pointerDown=event=>{
    if(!active||event.button!==0)return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
    state.canvas.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };
  const pointerMove=event=>{
    if(!active||!drag||drag.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;
    const worldPerPixel=camera.top/(Math.max(1,innerHeight)*camera.zoom);
    center.x-=dx*worldPerPixel;
    center.z+=dy*worldPerPixel;
    drag.x=event.clientX;drag.y=event.clientY;
    updateCamera();
    event.preventDefault();
  };
  const pointerUp=event=>{
    if(!active||!drag||drag.id!==event.pointerId)return;
    const moved=drag.moved;drag=null;
    if(moved)return;
    const bounds=state.canvas.getBoundingClientRect();
    pointer.set((event.clientX-bounds.left)/bounds.width*2-1,
      -((event.clientY-bounds.top)/bounds.height)*2+1);
    raycaster.setFromCamera(pointer,camera);
    const hit=new THREE.Vector3();
    if(raycaster.ray.intersectPlane(groundPlane,hit))inspectPoint({x:hit.x,z:hit.z});
  };
  const wheel=event=>{
    if(!active)return;
    camera.zoom=Math.max(.4,Math.min(18,camera.zoom*Math.exp(-event.deltaY*.001)));
    camera.updateProjectionMatrix();
    event.preventDefault();
  };
  const onResize=()=>{if(active){updateCamera();state.renderer.render(scene,camera)}};
  const blockOtherPointerInput=event=>{
    if(!active||event.target===state.canvas||panel.contains(event.target)||button.contains(event.target))return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  const setActive=enabled=>{
    if(enabled&&!active)refresh();
    active=!!enabled;
    panel.style.display=active?'block':'none';
    state.canvas.style.pointerEvents=active?'auto':'none';
    state.canvas.style.cursor=active?'grab':'auto';
    if(active)state.renderer.render(scene,camera);
  };
  for(const layer of SPATIAL_INSPECTOR_LAYERS){
    const label=document.createElement('label');
    Object.assign(label.style,{display:'flex',alignItems:'center',gap:'4px',padding:'4px',
      background:'#1e293b',borderRadius:'5px',fontSize:'10px'});
    const input=document.createElement('input');
    input.type='checkbox';input.checked=layer.visible;
    input.addEventListener('change',()=>{
      layerVisibility.set(layer.id,input.checked);
      renderLayers();
      if(active)state.renderer.render(scene,camera);
    });
    const swatch=document.createElement('span');
    swatch.textContent='■';swatch.style.color=layer.color;
    const text=document.createElement('span');text.textContent=layer.label;
    label.append(input,swatch,text);layers.appendChild(label);
  }
  closeButton.addEventListener('click',()=>setActive(false));
  button.addEventListener('click',()=>setActive(!active));
  fitButton.addEventListener('click',()=>fitBounds(data&&data.bounds));
  centerButton.addEventListener('click',()=>{
    if(!selectedItem)return;
    const item=selectedItem.kind==='building'
      ?data.buildings.find(value=>value.id===selectedItem.id)
      :selectedItem.kind==='utility'?data.utilities.find(value=>value.id===selectedItem.id)
        :data.parcels.find(value=>value.id===selectedItem.id);
    const r=rectOf(item);
    if(!r)return;
    center={x:r.x,z:r.z};
    fitSpan=Math.max(r.d,r.w/(Math.max(1,innerWidth)/Math.max(1,innerHeight)),2)*2.5;
    camera.zoom=1;
    updateCamera();
    state.renderer.render(scene,camera);
  });
  refreshButton.addEventListener('click',refresh);
  auditButton.addEventListener('click',runAudit);
  const findEntity=query=>{
    const needle=String(query||'').trim().toLowerCase();
    if(!needle)return null;
    const items=[
      ...data.parcels.map(item=>({kind:'parcel',id:item.id,name:item.id,text:`${item.id} · ${item.status||''}`})),
      ...data.buildings.map(item=>({kind:'building',id:item.id,name:item.name||item.id,text:`${item.id} · ${item.name||''}`})),
      ...data.utilities.map(item=>({kind:'utility',id:item.id,name:item.id,text:`${item.id} · UBOX`}))
    ];
    return items.find(item=>item.text.toLowerCase().includes(needle)||String(item.id).toLowerCase().includes(needle))||null;
  };
  const focusEntity=item=>{
    if(!item)return;
    const source=item.kind==='building'?data.buildings
      :item.kind==='utility'?data.utilities:data.parcels;
    const entity=source.find(value=>value.id===item.id);
    const rect=rectOf(entity);
    if(!rect)return;
    selectedItem={kind:item.kind,id:item.id};
    center={x:rect.x,z:rect.z};
    fitSpan=Math.max(rect.d,rect.w/(Math.max(1,innerWidth)/Math.max(1,innerHeight)),2)*2.5;
    camera.zoom=1;
    updateCamera();
    selected.textContent=`${item.kind==='building'?'Edificio':item.kind==='utility'?'UBOX':'Parcela'}: ${entity.id}\n${item.text}\nCentro X/Z: ${rect.x.toFixed(2)}, ${rect.z.toFixed(2)}`;
    renderLayers();
    if(active)state.renderer.render(scene,camera);
  };
  searchInput.addEventListener('keydown',event=>{
    if(event.key!=='Enter')return;
    const item=findEntity(searchInput.value);
    if(item)focusEntity(item);
    else selected.textContent=`No hay entidad con ese identificador o nombre: ${searchInput.value}`;
  });
  exportLayerButton.addEventListener('click',()=>{
    try{
      const layer=layerSelect.value;
      const payload=exportLayer(layer,data);
      const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download=`isla-cero-capa-${layer}.json`;
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),0);
      exportStatus.textContent=`Capa "${layer}" exportada (${payload.records.length} registros).`;
      exportStatus.style.color='#86efac';
    }catch(error){
      exportStatus.textContent=`Error al exportar capa: ${error.message||error}`;
      exportStatus.style.color='#fca5a5';
    }
  });
  districtSelect.addEventListener('change',()=>{
    const district=data.districts[districtSelect.value];
    if(district)fitBounds(normalizeBounds(district));
    else fitBounds(data.bounds);
  });
  jsonButton.addEventListener('click',()=>{
    try{
      const blob=new Blob([JSON.stringify(safeJsonData(),null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download='isla-cero-inspector-territorial.json';
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),0);
      exportStatus.textContent='Descarga JSON solicitada.';
    }catch(error){
      exportStatus.textContent=`Error al exportar JSON: ${error.message||error}`;
      exportStatus.style.color='#fca5a5';
      console.error('Exportación territorial JSON:',error);
    }
  });
  pngButton.addEventListener('click',()=>{
    try{
      state.renderer.render(scene,camera);
      const link=document.createElement('a');
      link.href=state.canvas.toDataURL('image/png');
      link.download='isla-cero-plano-territorial.png';
      document.body.appendChild(link);link.click();link.remove();
      exportStatus.textContent='Descarga PNG solicitada.';
      exportStatus.style.color='#86efac';
    }catch(error){
      exportStatus.textContent=`Error al exportar PNG: ${error.message||error}`;
      exportStatus.style.color='#fca5a5';
      console.error('Exportación territorial PNG:',error);
    }
  });
  state.canvas.addEventListener('pointerdown',pointerDown);
  state.canvas.addEventListener('pointermove',pointerMove);
  state.canvas.addEventListener('pointerup',pointerUp);
  state.canvas.addEventListener('pointercancel',()=>{drag=null});
  state.canvas.addEventListener('wheel',wheel,{passive:false});
  document.addEventListener('pointerdown',blockOtherPointerInput,true);
  window.addEventListener('resize',onResize);
  const originalDispose=state.disposeSpatialInspector;
  state.disposeSpatialInspector=()=>{
    originalDispose?.();
    setActive(false);
    state.canvas.removeEventListener('pointerdown',pointerDown);
    state.canvas.removeEventListener('pointermove',pointerMove);
    state.canvas.removeEventListener('pointerup',pointerUp);
    state.canvas.removeEventListener('wheel',wheel);
    document.removeEventListener('pointerdown',blockOtherPointerInput,true);
    window.removeEventListener('resize',onResize);
    clearScene();panel.remove();button.remove();
  };
  const update=now=>{
    if(!active)return false;
    if(now-lastVersionCheck>1000){
      lastVersionCheck=now;
      const nextVersion=source.spatialVersion();
      if(nextVersion!==version)refresh();
    }
    state.renderer.render(scene,camera);
    return true;
  };
  return{button,setActive,update,get active(){return active}};
}
