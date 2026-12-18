// Editor cenital para las viviendas transitables. Las coordenadas son las mismas del juego.
const INTERIOR_EDITOR={
  root:null,canvas:null,floor:null,propId:'',readOnly:false,selected:null,zone:-1,wall:-1,pending:null,dragging:false,notice:'',scale:1,ox:0,oy:0,
  get mods(){
    S.interiors=S.interiors||defaultInteriors();
    S.interiors.customMods=S.interiors.customMods||{};
    return S.interiors.customMods.editorFloors||(S.interiors.customMods.editorFloors={});
  },
  state(id){return this.mods[id]||(this.mods[id]={zones:{},walls:{},objects:{}})},
  ground(){
    const b=typeof B!=='undefined'&&B.find(v=>v.int&&v.int.id==='casa_barrio');if(!b)return null;
    if(!b.int.editorZones)b.int.editorZones=[
      {x:b.x-b.w/2,z:b.z-b.d/2,w:b.w/3,d:b.d,c:'#c28b5b',lb:'Dormitorio'},
      {x:b.x-b.w/2+b.w/3,z:b.z-b.d/2,w:b.w/3,d:b.d,c:'#d6a77a',lb:'Cocina'},
      {x:b.x-b.w/2+2*b.w/3,z:b.z-b.d/2,w:b.w/3,d:b.d,c:'#fde68a',lb:'Sala y oficina'}
    ];
    return{id:'casa_barrio_ground',w:b.w,d:b.d,cx:b.x,cz:b.z,fl:b.int.fl||'wood',wc:b.int.wc||'#fef3c7',zones:b.int.editorZones,walls:[],st:b.int.st,building:b};
  },
  planZones(b){
    const side=b.int.entrySide||'north',residential=['casa_lomas','condo_ensanche'].includes(b.int.id)||b.int.category==='residencial';
    const horizontal=side==='north'||side==='south',length=horizontal?b.d:b.w;
    const front=Math.min(2.2,Math.max(1.5,length*.38));
    const x0=b.x-b.w/2,z0=b.z-b.d/2;
    const color=b.int.fl==='wood'?'#c28b5b':'#cbd5e1';
    const zones=[];
    if(horizontal){
      const frontZ=side==='north'?z0+b.d-front:z0,backZ=side==='north'?z0:z0+front;
      zones.push({x:x0,z:frontZ,w:b.w,d:front,c:color,lb:residential?'Sala y entrada':'Acceso y atención'});
      if(residential){
        zones.push({x:x0,z:backZ,w:b.w/2,d:b.d-front,c:'#d6a77a',lb:'Dormitorio'});
        zones.push({x:x0+b.w/2,z:backZ,w:b.w/2,d:b.d-front,c:'#e2d3ae',lb:'Servicios'});
      }else zones.push({x:x0,z:backZ,w:b.w,d:b.d-front,c:'#b5c4d4',lb:'Trabajo y almacén'});
    }else{
      const frontX=side==='east'?x0+b.w-front:x0,backX=side==='east'?x0:x0+front;
      zones.push({x:frontX,z:z0,w:front,d:b.d,c:color,lb:residential?'Sala y entrada':'Acceso y atención'});
      if(residential){
        zones.push({x:backX,z:z0,w:b.w-front,d:b.d/2,c:'#d6a77a',lb:'Dormitorio'});
        zones.push({x:backX,z:z0+b.d/2,w:b.w-front,d:b.d/2,c:'#e2d3ae',lb:'Servicios'});
      }else zones.push({x:backX,z:z0,w:b.w-front,d:b.d,c:'#b5c4d4',lb:'Trabajo y almacén'});
    }
    return zones;
  },
  buildingPlan(b){
    if(!b||!b.int)return null;
    if(!b.int.editorZones)b.int.editorZones=this.planZones(b);
    return{id:b.int.id,n:b.n,w:b.w,d:b.d,h:b.h,cx:b.x,cz:b.z,
      fl:b.int.fl||'tile',wc:b.int.wc||'#fef3c7',entrySide:b.int.entrySide||'north',
      zones:b.int.editorZones,
      walls:[],st:b.int.st||[],building:b};
  },
  canCustomize(id){
    const regional=S.worldExp&&S.worldExp.homes;
    if(id==='casa_lomas')return !!(regional&&(regional.lomasOwn||regional.lomasRent>=S.d));
    if(id==='condo_ensanche')return !!(regional&&(regional.ensancheOwn||regional.ensancheRent>=S.d));
    if(typeof HOME==='undefined'||typeof HOME.ensure!=='function')return false;
    const property=HOME.ensure().props[id];
    if(!property||!['owner','tenant'].includes(property.role))return false;
    if(property.role==='tenant'&&id==='cuarto_p2')return S.rent>=S.d;
    if(property.role==='tenant'&&id==='apto_ciudad')return !!(S.home&&S.home.aptoRent>=S.d);
    return true;
  },
  applyGround(){const fl=this.ground();if(!fl)return;const m=this.mods[fl.id];if(!m)return;Object.entries(m.zones||{}).forEach(([i,v])=>{if(fl.zones[i])Object.assign(fl.zones[i],v)});Object.entries(m.objects||{}).forEach(([i,v])=>{const o=fl.st[i];if(o&&v){o.x=v.x;o.z=v.z;if(v.w)o.w=v.w;if(v.d)o.d=v.d;o.rot=v.rot||0}})},
  clearInitialEntrance(b){
    if(!b.int||b.int.openAir||typeof WSD==='undefined'||!WSD.INT?.doorForBuilding||
       typeof INTERIOR==='undefined'||!INTERIOR.auditBuilding)return;
    const door=WSD.INT.doorForBuilding(b);
    const x=b.x+door.x,z=b.z+door.z;
    const endX=x-Math.sign(door.x)*.9,endZ=z-Math.sign(door.z)*.9;
    const obstructs=o=>Math.abs(o.x-(x+endX)/2)<o.w/2+.51+Math.abs(endX-x)/2&&
      Math.abs(o.z-(z+endZ)/2)<o.d/2+.51+Math.abs(endZ-z)/2;
    // Only adjust the default layout. Saved placements are applied afterwards.
    for(const o of b.int.st||[]){
      if(!(o.sol||o.businessFixture)||!obstructs(o))continue;
      const ox=o.x,oz=o.z;
      let placed=false;
      for(let distance=.1;distance<=Math.max(b.w,b.d)&&!placed;distance+=.1){
        for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]]){
          o.x=ox+dx*distance;o.z=oz+dz*distance;
          if(obstructs(o)||Math.abs(o.x-b.x)+o.w/2>b.w/2-.28||
             Math.abs(o.z-b.z)+o.d/2>b.d/2-.28)continue;
          if(INTERIOR.auditBuilding(b).ok){placed=true;break}
        }
      }
      if(!placed){o.x=ox;o.z=oz}
    }
  },
  applyBuilding(b){
    const fl=this.buildingPlan(b),m=fl&&this.mods[fl.id];if(!m)return;
    if(m.wc)b.int.wc=m.wc;
    Object.entries(m.zones||{}).forEach(([i,v])=>{if(fl.zones[i])Object.assign(fl.zones[i],v)});
    Object.entries(m.objects||{}).forEach(([i,v])=>{const o=fl.st[i];if(o&&v){o.x=v.x;o.z=v.z;if(v.w)o.w=v.w;if(v.d)o.d=v.d;o.rot=v.rot||0;this.syncCollision(o)}});
  },
  syncCollision(o){const r=o&&o._collisionRect;if(r){r[0]=o.x-o.w/2;r[1]=o.z-o.d/2;r[2]=o.x+o.w/2;r[3]=o.z+o.d/2}},
  syncSpatialObject(entry){
    if(typeof WSD==='undefined'||!WSD.INT||!this.floor||!entry)return;
    const b=this.floor.building,rec=WSD.INT.interiors[`${b?'int_':'fl_'}${b?b.int.id:this.floor.id}`];
    if(!rec)return;
    const o=entry.obj,id=entry.source==='base'?`${rec.id}_obj_${Number(entry.id)+1}`:entry.id;
    const item=rec.objects[id];
    if(!item)return;
    item.x=+(o.x-(b?b.x:0)).toFixed(2);item.z=+(o.z-(b?b.z:0)).toFixed(2);
    item.w=o.w;item.d=o.d;item.rotation=o.rot||0;
    item.bounds=WSD.boxFromCenter(item.x,item.z,item.w,item.d,0);
    item.interactBox=WSD.INT.makeInteractBox(item.x,item.z,item.w,item.d,item.rotation,item.interactDist);
    WSD.INT.refreshCellStates(rec);
  },
  syncSpatialFloor(){
    if(typeof WSD==='undefined'||!WSD.INT||!this.floor)return;
    const fl=this.floor,b=fl.building,rec=WSD.INT.interiors[`${b?'int_':'fl_'}${b?b.int.id:fl.id}`];
    if(!rec)return;
    rec.rooms=(fl.zones||[]).map((zone,index)=>({id:`rm_${index+1}`,name:zone.lb||`Zona ${index+1}`,
      zone:(zone.lb||'general').toLowerCase(),x0:zone.x-(b?b.x:0),x1:zone.x+zone.w-(b?b.x:0),
      z0:zone.z-(b?b.z:0),z1:zone.z+zone.d-(b?b.z:0)}));
    rec.surface=fl.fl||rec.surface;
    const live=new Set();
    for(const [index,o] of (fl.st||[]).entries()){
      if(o.k==='door'||o.k==='stairs')continue;
      const id=b&&o.decorUid?o.decorUid:`${rec.id}_obj_${index+1}`;
      live.add(id);
      const x=+(o.x-(b?b.x:0)).toFixed(2),z=+(o.z-(b?b.z:0)).toFixed(2);
      const w=o.w||1,d=o.d||.8,h=o.h||.9;
      const item=rec.objects[id]||{id,name:o.n||o.k||'Objeto',category:o.k||'mueble',
        subcategory:o.k||'general',roomId:'principal',support:'piso',interactDist:.6,functional:true,reservedBy:''};
      Object.assign(item,{x,z,w,d,h,rotation:o.rot||0,_liveSource:true,
        bounds:WSD.boxFromCenter(x,z,w,d,0),
        interactBox:WSD.INT.makeInteractBox(x,z,w,d,o.rot||0,item.interactDist)});
      rec.objects[id]=item;
    }
    for(const [id,item] of Object.entries(rec.objects))if(item._liveSource&&!live.has(id))delete rec.objects[id];
    if(WSD.INT.buildCells)WSD.INT.buildCells(rec);
    else WSD.INT.refreshCellStates(rec);
  },
  apply(id){
    const fl=FLOORS[id],m=this.mods[id];if(!fl||!m)return;
    Object.entries(m.zones||{}).forEach(([i,v])=>{if(fl.zones[i]){fl.zones[i].floorCol=v.floorCol||fl.zones[i].c;fl.zones[i].floorType=v.floorType||''}});
    Object.entries(m.walls||{}).forEach(([i,v])=>{if(fl.walls[i]&&v)fl.walls[i][5]=v});
    Object.entries(m.objects||{}).forEach(([i,v])=>{const o=fl.st[i];if(o&&v){o.x=v.x;o.z=v.z;if(v.w)o.w=v.w;if(v.d)o.d=v.d;o.rot=v.rot||0}});
  },
  open(propId){
    const fl=typeof upFloor!=='undefined'&&upFloor&&upFloor.id===propId?upFloor:
      typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id===propId
        ?propId==='casa_barrio'?this.ground():this.buildingPlan(inBld):null;
    if(!fl){toast('Entra en el edificio para consultar su plano.');return}
    this.close();closeDlg();this.floor=fl;this.propId=propId;this.readOnly=!this.canCustomize(propId);
    this.selected=null;this.pending=null;this.zone=0;this.wall=-1;
    const root=document.createElement('div');root.id='interior-editor';root.innerHTML=`<style>
      #interior-editor{position:fixed;inset:0;z-index:10000;background:#07111deF;color:#f8fafc;font:14px system-ui;display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:12px;padding:12px;box-sizing:border-box}
      #interior-editor *{box-sizing:border-box}#interior-editor .ie-map{min-width:0;min-height:0;display:flex;flex-direction:column;gap:8px}
      #interior-editor .ie-head{display:flex;align-items:center;justify-content:space-between;gap:8px}#interior-editor canvas{width:100%;height:100%;min-height:260px;background:#102033;border:1px solid #64748b;border-radius:12px;touch-action:none;cursor:crosshair}
      #interior-editor aside{overflow:auto;background:#132238;border:1px solid #475569;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px}
      #interior-editor button,#interior-editor select,#interior-editor input{background:#213951;color:#fff;border:1px solid #64748b;border-radius:7px;padding:8px;font:inherit}
      #interior-editor button{cursor:pointer}#interior-editor button:disabled{opacity:.45;cursor:default}#interior-editor label{display:flex;flex-direction:column;gap:5px}#interior-editor .ie-row{display:flex;gap:6px;flex-wrap:wrap}
      #interior-editor .ie-note{color:#cbd5e1;font-size:12px;line-height:1.4}#interior-editor .ie-status{min-height:32px;color:#fcd34d;font-size:12px}#interior-editor strong{font-size:16px}
      #interior-editor [data-ie-preview]{width:100%;height:210px;min-height:210px;border:1px solid #64748b;border-radius:9px;background:#0c1b2d}
      @media(max-width:720px){#interior-editor{grid-template-columns:1fr;grid-template-rows:minmax(260px,55vh) minmax(0,1fr);padding:6px}#interior-editor aside{padding:10px}}
    </style><div class="ie-map"><div class="ie-head"><strong>Habitación 3D · ${this.escape(fl.n||this.propId)}</strong><button data-ie-close>Salir</button></div><canvas aria-label="Habitación 3D editable con cuadrícula sobre el piso"></canvas></div><aside>
      <div class="ie-note">Vista 3D desde arriba. Cada objeto ocupa subceldas de 0,25 m; arrástralo sobre el piso sin perder el punto donde lo agarraste.</div>
      <label>Habitación<select data-ie-zone></select></label>
      <label>Piso de la habitación<select data-ie-floor><option value="wood">Madera</option><option value="tile">Cerámica</option><option value="marble">Mármol</option><option value="terracotta">Terracota</option><option value="concrete">Concreto</option><option value="check">Ajedrez</option></select></label>
      <label>Color del piso<input type="color" data-ie-floor-color></label>
      <label>Pared seleccionada<select data-ie-wall></select></label>
      <label>Color de pared<input type="color" data-ie-wall-color></label>
      <div><strong>Vista 3D en vivo</strong><div class="ie-note" data-ie-object>Ninguno seleccionado</div></div><canvas data-ie-preview aria-label="Vista 3D del objeto y sus vecinos"></canvas>
      <div class="ie-row"><button data-ie-rotate disabled>Girar 90°</button><button data-ie-remove disabled>Guardar objeto</button></div>
      <label>Objeto disponible<select data-ie-catalog></select></label><button data-ie-add>Colocar objeto</button>
      <div class="ie-status" role="status" data-ie-status></div>
      <div class="ie-note">Verde: ubicación válida. Rojo: colisión, muro o puerta. Los objetos fijos conservan sus interacciones.</div>
    </aside>`;
    document.body.appendChild(root);this.root=root;this.canvas=root.querySelector('canvas');
    if(this.readOnly)root.querySelector('aside .ie-note').textContent='Plano consultable. Los muebles y sus interacciones permanecen fijos; solo se editan viviendas propias o alquiladas.';
    if(!this.readOnly&&['casa_lomas','condo_ensanche'].includes(propId)&&typeof PHYS!=='undefined'){
      const shop=document.createElement('button');shop.textContent='Comprar muebles para esta vivienda';
      shop.onclick=()=>{this.close();PHYS.openHomeDesignDlg(propId,'rapido')};
      root.querySelector('aside').appendChild(shop);
    }
    root.querySelector('[data-ie-close]').onclick=()=>this.close();
    root.querySelector('[data-ie-zone]').onchange=e=>{this.zone=+e.target.value;this.wall=-1;this.refresh();this.draw()};
    root.querySelector('[data-ie-floor]').onchange=e=>this.setZone({floorType:e.target.value});
    root.querySelector('[data-ie-floor-color]').onchange=e=>this.setZone({floorCol:e.target.value});
    root.querySelector('[data-ie-wall]').onchange=e=>{this.wall=+e.target.value;this.refresh();this.draw()};
    root.querySelector('[data-ie-wall-color]').onchange=e=>this.setWall(e.target.value);
    root.querySelector('[data-ie-rotate]').onclick=()=>this.rotate();
    root.querySelector('[data-ie-remove]').onclick=()=>this.remove();
    root.querySelector('[data-ie-add]').onclick=()=>this.startAdd();
    this.canvas.addEventListener('pointerdown',e=>this.pointerDown(e));this.canvas.addEventListener('pointermove',e=>this.pointerMove(e));
    this.canvas.addEventListener('pointerup',e=>this.pointerUp(e));this.canvas.addEventListener('pointercancel',e=>this.pointerUp(e));
    this.keyHandler=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();this.close()}else if(!this.readOnly&&e.key.toLowerCase()==='r'){e.preventDefault();e.stopPropagation();this.rotate()}};
    document.addEventListener('keydown',this.keyHandler,true);this.resizeHandler=()=>this.draw();window.addEventListener('resize',this.resizeHandler);
    this.refresh();this.draw();
  },
  escape(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))},
  close(){if(this.root)this.root.remove();this.root=null;this.canvas=null;this.floor=null;this.pending=null;this.readOnly=false;if(this.keyHandler)document.removeEventListener('keydown',this.keyHandler,true);if(this.resizeHandler)window.removeEventListener('resize',this.resizeHandler)},
  items(){
    if(!this.floor)return[];const fl=this.floor,list=[];if(fl.building)fl.st=fl.building.int.st;
    fl.st.forEach((o,i)=>{if(o.k==='door'||o.k==='stairs')return;if(fl.building){if(o.customDecor)return;if(o.homeFixture){list.push({source:'home',id:o.placedUid,obj:o});return}}list.push({source:'base',id:i,obj:o})});
    if(!fl.building&&typeof HOME!=='undefined')HOME.floorObjects(fl.id).forEach(o=>list.push({source:'home',id:o.placedUid,obj:o}));
    const dec=S.phys&&S.phys.homeDecor&&S.phys.homeDecor[this.propId||fl.id];
    if(dec&&Array.isArray(dec.placed))dec.placed.filter(o=>fl.building||o.inFloor===fl.id).forEach(o=>list.push({source:'decor',id:o.uid,obj:o}));
    return list;
  },
  lockedItem(entry){return !!(entry&&['casa_lomas','condo_ensanche'].includes(this.propId)&&
    (entry.obj.seller||entry.obj.businessFixture||entry.obj.k==='stairs'||entry.obj.k==='door'))},
  setZone(patch){if(this.readOnly)return;const z=this.floor&&this.floor.zones[this.zone];if(!z)return;const s=this.state(this.floor.id);s.zones[this.zone]=Object.assign({},s.zones[this.zone],patch);Object.assign(z,patch);save();this.draw()},
  setWall(color){if(this.readOnly)return;const fl=this.floor;if(!fl)return;
    if(fl.building&&this.wall<0){this.state(fl.id).wc=color;fl.wc=color;fl.building.int.wc=color;
      const decor=S.phys&&S.phys.homeDecor&&S.phys.homeDecor[fl.id];if(decor)decor.wc=color;
      save();this.draw();return}
    const w=fl.walls[this.wall];if(!w)return;this.state(fl.id).walls[this.wall]=color;w[5]=color;save();this.draw()},
  refresh(){
    if(!this.root||!this.floor)return;const q=s=>this.root.querySelector(s),fl=this.floor;
    const zones=q('[data-ie-zone]');zones.innerHTML=fl.zones.map((z,i)=>`<option value="${i}">${this.escape(z.lb||'Habitación '+(i+1))}</option>`).join('');zones.value=String(this.zone);
    const z=fl.zones[this.zone];q('[data-ie-floor]').value=z&&z.floorType||fl.fl||'wood';q('[data-ie-floor-color]').value=this.hex(z&&z.floorCol||z&&z.c||'#b8824d');
    const walls=q('[data-ie-wall]');walls.innerHTML='<option value="-1">Elegir pared en el plano</option>'+fl.walls.map((_,i)=>`<option value="${i}">Pared ${i+1}</option>`).join('');walls.value=String(this.wall);
    q('[data-ie-wall-color]').value=this.hex(fl.walls[this.wall]&&fl.walls[this.wall][5]||fl.wc||'#fef3c7');q('[data-ie-wall-color]').disabled=this.wall<0;
    q('[data-ie-object]').textContent=this.pending?`Colocando ${this.pending.n||this.pending.name}. Toca una subcelda.`:this.selected?`${this.selected.obj.n||this.selected.obj.name} · ${Math.round(this.selected.obj.rot||0)}°`:'Ninguno seleccionado';
    q('[data-ie-floor]').disabled=this.readOnly;q('[data-ie-floor-color]').disabled=this.readOnly;
    q('[data-ie-wall-color]').disabled=this.readOnly||this.wall<0&&!fl.building;
    q('[data-ie-rotate]').disabled=this.readOnly||(!this.selected&&!this.pending)||this.lockedItem(this.selected);q('[data-ie-remove]').disabled=this.readOnly||!this.selected||!['home','decor'].includes(this.selected.source)||String(this.selected.id).startsWith('__');
    const owned=!this.readOnly&&typeof PHYS!=='undefined'?PHYS.getOwnedDecorables(this.propId):[];
    q('[data-ie-catalog]').innerHTML=owned.length?owned.map((o,i)=>`<option value="${i}">${this.escape(o.n)}</option>`).join(''):'<option value="">No hay objetos pendientes</option>';
    q('[data-ie-add]').disabled=this.readOnly||!owned.length;q('[data-ie-catalog]').disabled=this.readOnly;
    q('[data-ie-status]').textContent=this.readOnly?'Consulta del plano: edición reservada a propiedades del jugador.':this.notice;
  },
  hex(value){return /^#[0-9a-f]{6}$/i.test(value||'')?value:'#b8824d'},
  viewport(){const c=this.canvas,r=c.getBoundingClientRect(),ratio=window.devicePixelRatio||1;c.width=Math.round(r.width*ratio);c.height=Math.round(r.height*ratio);this.scale=Math.max(3,Math.min((r.width-52)/((this.floor.w+this.floor.d)*.82),(r.height-70)/((this.floor.w+this.floor.d)*.34+2.5)));this.ox=r.width/2;this.oy=r.height*.59;return{ctx:c.getContext('2d'),w:r.width,h:r.height,ratio}},
  xy(x,z,y=0){const dx=x-(this.floor.cx||0),dz=z-(this.floor.cz||0);return[this.ox+(dx-dz)*this.scale*.82,this.oy+(dx+dz)*this.scale*.34-y*this.scale*.85]},
  point(e){const r=this.canvas.getBoundingClientRect(),u=(e.clientX-r.left-this.ox)/(this.scale*.82),v=(e.clientY-r.top-this.oy)/(this.scale*.34);return{x:(u+v)/2+(this.floor.cx||0),z:(v-u)/2+(this.floor.cz||0)}},
  bounds(o){return{x0:o.x-o.w/2,x1:o.x+o.w/2,z0:o.z-o.d/2,z1:o.z+o.d/2}},
  overlap(a,b,margin=0){const x=this.bounds(a),y=this.bounds(b);return x.x0<y.x1-margin&&x.x1>y.x0+margin&&x.z0<y.z1-margin&&x.z1>y.z0+margin},
  cellSize(){return typeof WSD!=='undefined'&&WSD.INT?WSD.INT.subCellSize:.25},
  cellBounds(o){
    const step=this.cellSize(),fl=this.floor,ax=(fl.cx||0)-fl.w/2,az=(fl.cz||0)-fl.d/2;
    const x0=ax+Math.floor((o.x-o.w/2-ax+1e-7)/step)*step;
    const z0=az+Math.floor((o.z-o.d/2-az+1e-7)/step)*step;
    const x1=ax+Math.ceil((o.x+o.w/2-ax-1e-7)/step)*step;
    const z1=az+Math.ceil((o.z+o.d/2-az-1e-7)/step)*step;
    return{x0,z0,x1,z1};
  },
  snap(p,o){
    const step=this.cellSize(),fl=this.floor,ax=(fl.cx||0)-fl.w/2,az=(fl.cz||0)-fl.d/2;
    const cw=Math.ceil(o.w/step)*step,cd=Math.ceil(o.d/step)*step;
    return{x:Math.round((ax+Math.round((p.x-cw/2-ax)/step)*step+cw/2)*1000)/1000,
      z:Math.round((az+Math.round((p.z-cd/2-az)/step)*step+cd/2)*1000)/1000};
  },
  cellOverlap(a,b){const x=this.cellBounds(a),y=this.cellBounds(b);return x.x0<y.x1-1e-6&&x.x1>y.x0+1e-6&&x.z0<y.z1-1e-6&&x.z1>y.z0+1e-6},
  valid(o,except){
    const fl=this.floor,b=this.cellBounds(o),cx=fl.cx||0,cz=fl.cz||0;if(b.x0<cx-fl.w/2-1e-6||b.x1>cx+fl.w/2+1e-6||b.z0<cz-fl.d/2-1e-6||b.z1>cz+fl.d/2+1e-6)return'Fuera del interior';
    if(fl.walls.some(w=>this.overlap(o,{x:(w[0]+w[2])/2,z:(w[1]+w[3])/2,w:w[2]-w[0],d:w[3]-w[1]})))return'Atraviesa pared';
    if(fl.building&&typeof WSD!=='undefined'&&WSD.INT){
      const door=WSD.INT.doorForBuilding(fl.building).clearanceBox;
      const clearance={x:fl.building.x+(door.x0+door.x1)/2,z:fl.building.z+(door.z0+door.z1)/2,
        w:door.x1-door.x0,d:door.z1-door.z0};
      if(this.overlap(o,clearance))return'Bloquea entrada principal';
    }
    if(fl.st.some(s=>(s.k==='door'||s.k==='stairs')&&this.overlap(o,{x:s.x,z:s.z,w:(s.w||1)+.8,d:(s.d||1)+.8})))return'Bloquea puerta';
    if(this.items().some(it=>(!except||it.source!==except.source||it.id!==except.id)&&it.obj.sol!==0&&this.cellOverlap(o,it.obj)))return'Choca con otro objeto';
    return'';
  },
  polygon(ctx,points,fill,stroke='',lineWidth=1){ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke()}},
  floorPoly(x0,z0,x1,z1,y=0){return[this.xy(x0,z0,y),this.xy(x1,z0,y),this.xy(x1,z1,y),this.xy(x0,z1,y)]},
  boxFaces(x0,z0,x1,z1,h,color,faces,alpha=1){
    const v=[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1],[x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1]];
    for(const ids of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]]){
      const pts=ids.map(i=>v[i]),depth=pts.reduce((n,p)=>n+p[0]+p[2]+p[1]*.35,0)/4;
      faces.push({pts,color,depth,alpha});
    }
  },
  furnitureFaces(o,faces,alpha=1){
    const rot=((o.rot||0)%360+360)%360,turn=Math.round(rot/90)%4,baseW=turn%2?o.d:o.w,baseD=turn%2?o.w:o.d;
    const key=typeof resolveFurnitureModelKey==='function'?`furniture:${resolveFurnitureModelKey(o)}`:`furniture:${o.k||'table'}`;
    const model=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[key];
    const parts=model&&Array.isArray(model.parts)&&model.parts.length?model.parts:[{position:{x:0,y:(o.h||1)/2,z:0},size:{x:baseW,y:o.h||1,z:baseD},faces:{front:o.c||'#64748b',back:o.c||'#64748b',left:o.c||'#64748b',right:o.c||'#64748b',top:o.c||'#64748b'}}];
    const sx=model?baseW/model.bounds.x:1,sy=model?(o.h||1)/model.bounds.y:1,sz=model?baseD/model.bounds.z:1;
    const at=(x,y,z)=>[o.x+(turn===1?z:turn===2?-x:turn===3?-z:x),y,o.z+(turn===1?-x:turn===2?-z:turn===3?x:z)];
    for(const part of parts){if(!part||!part.position||!part.size)continue;
      const px=part.position.x*sx,py=part.position.y*sy,pz=part.position.z*sz,hx=part.size.x*sx/2,hy=part.size.y*sy/2,hz=part.size.z*sz/2;
      const v=[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz],[-hx,hy,-hz],[hx,hy,-hz],[hx,hy,hz],[-hx,hy,hz]].map(q=>at(px+q[0],py+q[1],pz+q[2]));
      for(const [face,ids] of [['back',[0,1,5,4]],['front',[3,2,6,7]],['left',[0,3,7,4]],['right',[2,1,5,6]],['top',[4,5,6,7]]]){
        const pts=ids.map(i=>v[i]),depth=pts.reduce((n,p)=>n+p[0]+p[2]+p[1]*.35,0)/4;
        let color=part.faces&&part.faces[face]||o.c||'#64748b';if(color==='@body'||color==='@body-light'||color==='@body-dark')color=o.c||'#64748b';
        faces.push({pts,color,depth,alpha});
      }
    }
  },
  draw(){
    if(!this.canvas||!this.floor)return;const {ctx,w,h,ratio}=this.viewport(),fl=this.floor,s=this.scale;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#0b1728';ctx.fillRect(0,0,w,h);
    const x0=(fl.cx||0)-fl.w/2,x1=x0+fl.w,z0=(fl.cz||0)-fl.d/2,z1=z0+fl.d;
    this.polygon(ctx,this.floorPoly(x0,z0,x1,z1,-.08),'#172a3c','#93a8bb',2);
    fl.zones.forEach((zone,i)=>this.polygon(ctx,this.floorPoly(zone.x,zone.z,zone.x+zone.w,zone.z+zone.d),zone.floorCol||zone.c,i===this.zone?'#facc15':'rgba(15,23,42,.38)',i===this.zone?2:1));
    const grid=this.cellSize();
    for(let x=x0+grid;x<x1-1e-5;x+=grid){const a=this.xy(x,z0,.015),b=this.xy(x,z1,.015),major=Math.abs(x-x0-Math.round(x-x0))<1e-6;ctx.strokeStyle=major?'rgba(15,23,42,.38)':'rgba(15,23,42,.14)';ctx.lineWidth=major?1.2:.65;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
    for(let z=z0+grid;z<z1-1e-5;z+=grid){const a=this.xy(x0,z,.015),b=this.xy(x1,z,.015),major=Math.abs(z-z0-Math.round(z-z0))<1e-6;ctx.strokeStyle=major?'rgba(15,23,42,.38)':'rgba(15,23,42,.14)';ctx.lineWidth=major?1.2:.65;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
    const ghost=this.dragGhost||this.pending,ghostError=ghost?this.valid(ghost,this.dragGhost?this.selected:null):'';
    if(this.selected&&!ghost){const b=this.cellBounds(this.selected.obj);this.polygon(ctx,this.floorPoly(b.x0,b.z0,b.x1,b.z1,.04),'rgba(250,204,21,.2)','#facc15',2)}
    if(ghost){const b=this.cellBounds(ghost);this.polygon(ctx,this.floorPoly(b.x0,b.z0,b.x1,b.z1,.04),ghostError?'rgba(239,68,68,.35)':'rgba(34,197,94,.35)',ghostError?'#ef4444':'#22c55e',3)}
    const faces=[];const wallCol=fl.wc||'#e2e8f0';this.boxFaces(x0,z0,x1,z0+.13,Math.min(fl.h||2.6,2.6),wallCol,faces,.9);this.boxFaces(x0,z0,x0+.13,z1,Math.min(fl.h||2.6,2.6),wallCol,faces,.9);
    fl.walls.forEach((wall,i)=>this.boxFaces(wall[0],wall[1],wall[2],wall[3],Math.min(wall[4]||2.4,2.8),wall[5]||'#cbd5e1',faces,i===this.wall?1:.83));
    this.items().forEach(it=>{if(this.dragGhost&&this.selected&&it.source===this.selected.source&&it.id===this.selected.id)return;this.furnitureFaces(it.obj,faces,1)});
    if(ghost)this.furnitureFaces(ghost,faces,ghostError ? .55 : .78);
    faces.sort((a,b)=>a.depth-b.depth);for(const face of faces){ctx.globalAlpha=face.alpha;this.polygon(ctx,face.pts.map(p=>this.xy(p[0],p[2],p[1])),face.color,'rgba(9,19,30,.38)',.55)}ctx.globalAlpha=1;
    fl.st.filter(o=>o.k==='door'||o.k==='stairs').forEach(o=>{const p=this.xy(o.x,o.z,.05);ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(p[0],p[1],5,0,Math.PI*2);ctx.fill()});
    fl.zones.forEach(zone=>{const p=this.xy(zone.x+zone.w/2,zone.z+zone.d/2,.08);ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=3;ctx.strokeText(zone.lb||'',p[0],p[1]);ctx.fillStyle='#152239';ctx.fillText(zone.lb||'',p[0],p[1])});
    ctx.textAlign='left';ctx.font='12px system-ui';ctx.fillStyle='#e2e8f0';ctx.fillText('Vista 3D superior · cuadrícula 0,25 m',12,h-14);this.drawPreview();
  },
  drawPreview(){
    if(!this.root)return;const canvas=this.root.querySelector('[data-ie-preview]');if(!canvas)return;
    const box=canvas.getBoundingClientRect(),ratio=window.devicePixelRatio||1,w=box.width,h=box.height;
    if(w<1||h<1)return;canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    const ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);ctx.fillStyle='#0c1b2d';ctx.fillRect(0,0,w,h);
    const target=this.dragGhost||this.pending||(this.selected&&this.selected.obj);
    if(!target){ctx.fillStyle='#94a3b8';ctx.font='13px system-ui';ctx.textAlign='center';ctx.fillText('Selecciona un objeto para verlo en 3D',w/2,h/2);return}
    const unit=Math.min(w/7,h/5.5,39),project=(x,y,z)=>[w/2+(x-z)*unit*.82,h*.66+(x+z)*unit*.34-y*unit];
    ctx.lineWidth=1;for(let k=-2;k<=2;k+=.25){let a=project(-2,0,k),b=project(2,0,k);ctx.strokeStyle=Number.isInteger(k)?'#34536d':'#20384c';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();a=project(k,0,-2);b=project(k,0,2);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
    const objects=this.items().filter(it=>!(this.selected&&it.source===this.selected.source&&it.id===this.selected.id)&&Math.hypot(it.obj.x-target.x,it.obj.z-target.z)<2.6).slice(0,8).map(it=>it.obj);
    const faces=[];
    const addObject=(o,active)=>{
      const rot=((o.rot||0)%360+360)%360,turn=Math.round(rot/90)%4;
      const baseW=turn%2?o.d:o.w,baseD=turn%2?o.w:o.d;
      const key=typeof resolveFurnitureModelKey==='function'?`furniture:${resolveFurnitureModelKey(o)}`:`furniture:${o.k||'table'}`;
      const model=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[key];
      const parts=model&&Array.isArray(model.parts)&&model.parts.length?model.parts:[{position:{x:0,y:(o.h||1)/2,z:0},size:{x:baseW,y:o.h||1,z:baseD},faces:{front:o.c||'#64748b',back:o.c||'#64748b',left:o.c||'#64748b',right:o.c||'#64748b',top:o.c||'#64748b',bottom:o.c||'#64748b'}}];
      const sx=model?baseW/model.bounds.x:1,sy=model?(o.h||1)/model.bounds.y:1,sz=model?baseD/model.bounds.z:1;
      const at=(x,y,z)=>{const rx=turn===1?z:turn===2?-x:turn===3?-z:x,rz=turn===1?-x:turn===2?-z:turn===3?x:z;return[rx+o.x-target.x,y,rz+o.z-target.z]};
      for(const part of parts){if(!part||!part.position||!part.size)continue;
        const px=part.position.x*sx,py=part.position.y*sy,pz=part.position.z*sz,hx=part.size.x*sx/2,hy=part.size.y*sy/2,hz=part.size.z*sz/2;
        const v=[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz],[-hx,hy,-hz],[hx,hy,-hz],[hx,hy,hz],[-hx,hy,hz]].map(q=>at(px+q[0],py+q[1],pz+q[2]));
        const defs=[['back',[0,1,5,4]],['front',[3,2,6,7]],['left',[0,3,7,4]],['right',[2,1,5,6]],['top',[4,5,6,7]]];
        for(const [face,ids] of defs){const pts=ids.map(i=>v[i]);const avg=pts.reduce((n,p)=>n+p[0]+p[2]+p[1]*.15,0)/4;let color=part.faces&&part.faces[face]||o.c||'#64748b';if(color==='@body')color=o.c||'#64748b';if(color==='@body-dark'||color==='@body-light')color=o.c||'#64748b';faces.push({pts,color,depth:avg,active})}
      }
    };
    objects.forEach(o=>addObject(o,false));addObject(target,true);faces.sort((a,b)=>a.depth-b.depth);
    for(const face of faces){const p=face.pts.map(v=>project(...v));ctx.beginPath();ctx.moveTo(...p[0]);for(let i=1;i<p.length;i++)ctx.lineTo(...p[i]);ctx.closePath();ctx.fillStyle=face.color;ctx.fill();ctx.strokeStyle=face.active?'rgba(10,24,39,.55)':'rgba(10,24,39,.35)';ctx.lineWidth=.6;ctx.stroke()}
    const error=this.valid(target,this.dragGhost?this.selected:this.pending?null:this.selected),foot=this.cellBounds(target);
    const a=project(foot.x0-target.x,.015,foot.z0-target.z),b=project(foot.x1-target.x,.015,foot.z0-target.z),c=project(foot.x1-target.x,.015,foot.z1-target.z),d=project(foot.x0-target.x,.015,foot.z1-target.z);
    ctx.strokeStyle=error?'#ef4444':'#34d399';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.lineTo(...d);ctx.closePath();ctx.stroke();
    ctx.fillStyle=error?'#fca5a5':'#86efac';ctx.font='bold 12px system-ui';ctx.textAlign='left';ctx.fillText(error||`${target.n||target.name||target.k} · ${rotLabel(target.rot)}`,10,18);
    function rotLabel(rot){return `${rot||0}°`}
  },
  hit(p,e){const its=this.items();if(e&&this.canvas){const r=this.canvas.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;let best=null,bestDist=Infinity;for(const it of its){const o=it.obj,q=this.xy(o.x,o.z,(o.h||1)*.65),dist=Math.hypot(sx-q[0],sy-q[1]),radius=Math.max(12,Math.min(38,Math.max(o.w,o.d)*this.scale*.55));if(dist<radius&&dist<bestDist){best=it;bestDist=dist}}if(best)return best}
    for(let i=its.length-1;i>=0;i--){const b=this.bounds(its[i].obj);if(p.x>=b.x0&&p.x<=b.x1&&p.z>=b.z0&&p.z<=b.z1)return its[i]}return null},
  pointerDown(e){e.preventDefault();const p=this.point(e);if(this.pending){Object.assign(this.pending,this.snap(p,this.pending));this.dragging=true;this.canvas.setPointerCapture(e.pointerId);this.draw();return}
    const hit=this.hit(p,e);if(hit){this.selected=hit;if(!this.readOnly&&!this.lockedItem(hit)){this.dragging=true;this.dragStart={x:e.clientX,y:e.clientY};this.dragOffset={x:hit.obj.x-p.x,z:hit.obj.z-p.z};this.dragMoved=false;this.canvas.setPointerCapture(e.pointerId)}this.refresh();this.draw();return}
    const wi=this.floor.walls.findIndex(w=>p.x>=w[0]-.2&&p.x<=w[2]+.2&&p.z>=w[1]-.2&&p.z<=w[3]+.2);if(wi>=0){this.wall=wi;this.refresh();this.draw();return}
    const zi=this.floor.zones.findIndex(z=>p.x>=z.x&&p.x<=z.x+z.w&&p.z>=z.z&&p.z<=z.z+z.d);if(zi>=0){this.zone=zi;this.wall=-1;this.refresh();this.draw()}
  },
  pointerMove(e){if(!this.dragging)return;const p=this.point(e);if(this.pending){Object.assign(this.pending,this.snap(p,this.pending))}else if(this.selected){this.dragMoved=this.dragMoved||Math.hypot(e.clientX-this.dragStart.x,e.clientY-this.dragStart.y)>4;if(this.dragMoved){const aim={x:p.x+this.dragOffset.x,z:p.z+this.dragOffset.z};this.dragGhost={...this.selected.obj,...this.snap(aim,this.selected.obj)}}}this.draw()},
  pointerUp(e){if(!this.dragging)return;this.dragging=false;const p=this.point(e);if(this.pending){const at=this.snap(p,this.pending);Object.assign(this.pending,at);const err=this.valid(this.pending,null);if(err){this.notice=err;this.refresh();this.draw();return}this.addAt(at);return}
    if(this.selected){if(!this.dragMoved){this.dragGhost=null;this.refresh();this.draw();return}const o=this.selected.obj,aim={x:p.x+this.dragOffset.x,z:p.z+this.dragOffset.z},at=this.snap(aim,o),candidate={...o,...at};const err=this.valid(candidate,this.selected);if(err){this.notice=err}else{this.moveSelected(at.x,at.z);this.notice='Posición guardada'}this.dragGhost=null;this.refresh();this.draw()}
  },
  moveSelected(x,z){if(this.readOnly)return;const it=this.selected;if(!it||this.lockedItem(it))return;const o=it.obj,rot=o.rot||0;
    if(it.source==='base'){o.x=x;o.z=z;this.syncCollision(o);this.state(this.floor.id).objects[it.id]={x,z,w:o.w,d:o.d,rot};save()}
    else if(it.source==='home'&&typeof HOME!=='undefined'){const result=HOME.setPlacedWorldPos(this.propId,it.id,x,z,rot);if(result.ok){o.x=x;o.z=z}save()}
    else if(it.source==='decor'){o.x=x;o.z=z;PHYS.syncHomeBuilding();save()}
    if(it.source==='base')this.syncSpatialObject(it);else this.syncSpatialFloor();
  },
  rotate(){if(this.readOnly||this.lockedItem(this.selected))return;const it=this.selected,o=this.pending||it&&it.obj;if(!o)return;const old={x:o.x,z:o.z,w:o.w,d:o.d,rot:o.rot||0};o.w=old.d;o.d=old.w;o.rot=(old.rot+90)%360;Object.assign(o,this.snap(old,o));
    if(!this.pending&&it){const err=this.valid(o,it);if(err){Object.assign(o,old);this.notice=err}else{this.moveSelected(o.x,o.z);this.notice='Giro guardado'}}this.refresh();this.draw()},
  remove(){if(this.readOnly)return;const it=this.selected;if(!it||String(it.id).startsWith('__'))return;
    if(it.source==='decor'&&typeof PHYS!=='undefined'){
      const item=it.obj;if(!PHYS.removeDecorItem(this.propId,it.id,true).ok)return;
      if(typeof HOME!=='undefined'&&item.itemId)HOME.ensure().storage.push({itemId:item.itemId,propId:this.propId});
    }else if(it.source==='home'&&typeof HOME!=='undefined'){
      const h=HOME.ensure(),pr=h.props[this.propId],obj=pr&&pr.placed&&pr.placed.find(x=>x.uid===it.id);
      if(!obj)return;pr.placed=pr.placed.filter(x=>x.uid!==it.id);
      h.storage.push({itemId:obj.itemId,propId:this.propId});HOME.syncGroundHomeObjects(this.propId);
    }else return;
    this.syncSpatialFloor();save();this.selected=null;this.notice='Objeto guardado';this.refresh();this.draw()},
  startAdd(){if(this.readOnly)return;const owned=PHYS.getOwnedDecorables(this.propId),idx=+this.root.querySelector('[data-ie-catalog]').value,item=owned[idx];if(!item)return;this.selected=null;this.pending={...item,x:this.floor.cx||0,z:this.floor.cz||0,rot:0};Object.assign(this.pending,this.snap(this.pending,this.pending));this.notice='Toca una subcelda para colocarlo';this.refresh();this.draw()},
  addAt(p){if(this.readOnly)return;const o=this.pending;if(!o)return;let ok=false;
    const regional=['casa_lomas','condo_ensanche'].includes(this.propId);
    if(regional&&typeof PHYS!=='undefined'){
      const ph=PHYS.ensure();ph.homeDecor=ph.homeDecor||{};
      const dec=ph.homeDecor[this.propId]||(ph.homeDecor[this.propId]={wc:this.floor.wc||'#fef3c7',fl:this.floor.fl||'wood',placed:[]});
      dec.placed.push({uid:`dec_${ph.nextSeq++}`,itemId:o.id,name:o.n,k:o.k,c:o.c,
        x:p.x,z:p.z,w:o.w,d:o.d,h:o.h,rot:o.rot||0,on:1});
      if(Number.isInteger(o.storageIdx)&&typeof HOME!=='undefined')HOME.ensure().storage.splice(o.storageIdx,1);
      else if(o.fromInv&&Array.isArray(S.inv)){const at=S.inv.indexOf(o.id);if(at>=0)S.inv.splice(at,1)}
      PHYS.syncRegionalHomeBuildings(ph);ok=true;
    }
    else if(Number.isInteger(o.storageIdx)&&typeof HOME!=='undefined'){ok=HOME.placeStoredItemAtWorldPos(o.storageIdx,this.propId,p.x,p.z,o.rot||0).ok}
    else if(o.id==='botellon_agua'&&typeof placeBotellonAtHome==='function'){placeBotellonAtHome(this.propId,p);ok=true}
    else if(o.id==='tanque_gas'&&typeof placeGasTankAtHome==='function'){placeGasTankAtHome(this.propId,p);ok=true}
    else {const ph=PHYS.ensure();ph.homeDecor=ph.homeDecor||{};const dec=ph.homeDecor[this.propId]||(ph.homeDecor[this.propId]={wc:'#fef3c7',fl:'wood',placed:[]});dec.placed.push({uid:`dec_${ph.nextSeq++}`,itemId:o.id,name:o.n,k:o.k,c:o.c,x:p.x,z:p.z,w:o.w,d:o.d,h:o.h,rot:o.rot||0,on:1,inFloor:this.floor.building?'':this.floor.id});PHYS.syncHomeBuilding();ok=true}
    if(ok){this.syncSpatialFloor();this.pending=null;this.notice='Objeto colocado y guardado';save()}else this.notice='No se pudo colocar el objeto';this.refresh();this.draw()
  }
};
if(typeof FLOORS!=='undefined'&&typeof S!=='undefined')Object.keys(FLOORS).forEach(id=>INTERIOR_EDITOR.apply(id));
if(typeof B!=='undefined'&&typeof S!=='undefined'){
  for(const b of B)INTERIOR_EDITOR.clearInitialEntrance(b);
  INTERIOR_EDITOR.applyGround();
  for(const b of B){if(!b.int||!b.int.id)continue;
    if(b.int.id!=='casa_barrio')INTERIOR_EDITOR.applyBuilding(b);
    b.int.st.forEach(o=>INTERIOR_EDITOR.syncCollision(o));
    if(typeof EXP_LIFE!=='undefined'&&EXP_LIFE.interiorNpcPosition&&typeof AM!=='undefined'){
      for(const actor of AM){
        if(!actor.clerk||actor.bldId!==b.int.id)continue;
        const spot=EXP_LIFE.interiorNpcPosition(actor);
        if(spot)Object.assign(actor,spot,{hx:spot.x,hz:spot.z});
      }
    }
  }
}
if(typeof WSD!=='undefined'&&WSD.INT){
  if(typeof FLOORS!=='undefined')for(const floor of Object.values(FLOORS)){
    INTERIOR_EDITOR.floor=floor;INTERIOR_EDITOR.syncSpatialFloor();
  }
  if(typeof B!=='undefined')for(const building of B){
    if(!building.int||!building.int.id)continue;
    INTERIOR_EDITOR.floor=INTERIOR_EDITOR.buildingPlan(building);INTERIOR_EDITOR.syncSpatialFloor();
  }
  INTERIOR_EDITOR.floor=null;
  if(WSD.refreshLegacyAccess&&WSD.rebuildTopology){
    WSD.refreshLegacyAccess();
    WSD.rebuildTopology(true);
  }
}
