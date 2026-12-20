// ISLA CERO — 25: SISTEMA DE COMBATE LIVE ACTION, ARMAS, APUNTADO Y MERCADO ARMAMENTÍSTICO (Fases 1–6)
// Combate en tiempo real sin menús bloqueantes, apuntado y disparo con detección real de impacto,
// propagación acústica, armería con inventario limitado, licencias ficticias con espera, mercado clandestino restringido,
// almacenamiento seguro en viviendas y confiscación policial integrada con CRIM/LIFE/HOME/AUDIO.

const WEAPON_CATALOG={
  // Armas cortas civiles / deportivas
  p_cero22:{
    id:'p_cero22',name:'Pistola Deportiva Cero-22',cat:'corta',legalCat:'deportiva',caliber:'22lr',
    magCap:8,dmg:18,range:20,accuracy:0.86,recoil:0.18,weight:0.72,stability:0.86,fireRate:0.32,
    price:580,ammoPrice:22,ammoPack:12,sound:'gun_pistol',noiseDist:36,armoryEligible:1,reqLicense:'approved',
    desc:'Pistola deportiva de bajo retroceso para práctica controlada.'
  },
  p_isla9:{
    id:'p_isla9',name:'Pistola Compacta Isla-9',cat:'corta',legalCat:'defensa',caliber:'9mm',
    magCap:10,dmg:28,range:22,accuracy:0.78,recoil:0.34,weight:0.88,stability:0.76,fireRate:0.36,
    price:940,ammoPrice:36,ammoPack:12,sound:'gun_pistol',noiseDist:46,armoryEligible:1,reqLicense:'approved',
    desc:'Pistola semiautomática regulada para defensa autorizada.'
  },
  r_caribe38:{
    id:'r_caribe38',name:'Revólver Caribe .38',cat:'corta',legalCat:'defensa',caliber:'38sp',
    magCap:6,dmg:32,range:21,accuracy:0.80,recoil:0.40,weight:0.95,stability:0.74,fireRate:0.48,
    price:860,ammoPrice:32,ammoPack:10,sound:'gun_pistol',noiseDist:48,armoryEligible:1,reqLicense:'approved',
    desc:'Revólver fiable de tambor de 6 recámaras.'
  },
  // Armas largas deportivas / rurales
  r_caza22:{
    id:'r_caza22',name:'Carabina Deportiva Sierra-22',cat:'larga',legalCat:'deportiva',caliber:'22lr',
    magCap:10,dmg:26,range:30,accuracy:0.91,recoil:0.22,weight:2.35,stability:0.88,fireRate:0.45,
    price:1280,ammoPrice:22,ammoPack:12,sound:'gun_rifle',noiseDist:44,armoryEligible:1,reqLicense:'approved',
    desc:'Carabina larga de alta precisión deportiva.'
  },
  s_costa12:{
    id:'s_costa12',name:'Escopeta Rural Costa-12',cat:'larga',legalCat:'deportiva',caliber:'12ga',
    magCap:4,dmg:46,range:15,accuracy:0.64,recoil:0.68,weight:3.1,stability:0.55,fireRate:0.85,
    price:1480,ammoPrice:45,ammoPack:8,sound:'gun_shotgun',noiseDist:58,armoryEligible:1,reqLicense:'approved',
    desc:'Escopeta de corto alcance y fuerte retroceso.'
  },
  // Colección
  r_antiguo:{
    id:'r_antiguo',name:'Revólver Reliquia 1948',cat:'coleccion',legalCat:'coleccion',caliber:'38sp',
    magCap:5,dmg:24,range:18,accuracy:0.72,recoil:0.45,weight:1.1,stability:0.68,fireRate:0.58,
    price:1850,ammoPrice:32,ammoPack:10,sound:'gun_pistol',noiseDist:46,armoryEligible:1,reqLicense:'approved',
    desc:'Pieza histórica registrada de colección.'
  },
  // Policial / restringida (NO vendible legalmente en armería)
  p_metro9:{
    id:'p_metro9',name:'Pistola Reglamentaria Metro-9',cat:'policial',legalCat:'restringida',caliber:'9mm',
    magCap:15,dmg:32,range:24,accuracy:0.85,recoil:0.28,weight:0.95,stability:0.84,fireRate:0.30,
    price:0,ammoPrice:0,ammoPack:15,sound:'gun_pistol',noiseDist:48,armoryEligible:0,reqLicense:'policia',
    desc:'Uso exclusivo de la Policía Metropolitana de Isla Cero.'
  },
  // Improvisada (solo circuito clandestino — baja fiabilidad, alto retroceso)
  chispero:{
    id:'chispero',name:'Chispero Artesanal',cat:'improvisada',legalCat:'ilegal',caliber:'38sp',
    magCap:1,dmg:24,range:13,accuracy:0.46,recoil:0.82,weight:0.85,stability:0.34,fireRate:1.2,
    price:420,ammoPrice:45,ammoPack:4,sound:'gun_shotgun',noiseDist:54,armoryEligible:0,reqLicense:'none',
    desc:'Artefacto clandestino impreciso, inestable e ilegal.'
  }
};

const COMBAT_LEGAL_STATES=['registrada','autorizada','sin_licencia','denunciada','robada','incautada','abandonada'];

const COMBAT={
  // Estado efímero en tiempo real (no serializado en localStorage)
  live:{
    active:false,
    target:null,
    aiming:false,
    aimDx:1,
    aimDz:0,
    aimSpread:0.18,
    recoilHeat:0,
    combo:0,
    comboUntil:0,
    plCd:0,
    blkUntil:0,
    dgUntil:0,
    stunUntil:0,
    counterUntil:0,
    muzzleT:0,
    lastShotT:0,
    lastActionMsg:'',
    lastActionT:0,
    tracers:[],
    npcAI:{},
    reactions:{}
  },

  ensure(){
    if(!S.combatSys||typeof S.combatSys!=='object')S.combatSys=defaultCombatSys();
    const cs=S.combatSys;
    if(!cs.weapons||typeof cs.weapons!=='object')cs.weapons={};
    if(!cs.ammoStock||typeof cs.ammoStock!=='object')cs.ammoStock={'9mm':0,'38sp':0,'12ga':0,'22lr':0};
    if(!cs.license||typeof cs.license!=='object')cs.license=defaultCombatSys().license;
    if(!Array.isArray(cs.license.history))cs.license.history=[];
    if(!cs.armory||typeof cs.armory!=='object')cs.armory=defaultCombatSys().armory;
    if(!cs.armory.stock)cs.armory.stock=defaultCombatSys().armory.stock;
    if(!Array.isArray(cs.armory.salesLog))cs.armory.salesLog=[];
    if(!cs.clandestine||typeof cs.clandestine!=='object')cs.clandestine=defaultCombatSys().clandestine;
    if(!Array.isArray(cs.clandestine.offers))cs.clandestine.offers=[];
    if(!cs.npcArmed||typeof cs.npcArmed!=='object')cs.npcArmed={};
    if(!cs.stats||typeof cs.stats!=='object')cs.stats=defaultCombatSys().stats;
    if(!Array.isArray(cs.incidents))cs.incidents=[];
    if(!cs.nextSeq||cs.nextSeq<1)cs.nextSeq=1;
    if(!cs.inited){
      cs.inited=1;
      this.syncNpcArmament();
    }
    return cs;
  },

  // --- Utilidades de actores y coordenadas ---
  actorPos(o){
    if(!o)return [pl.x,pl.z];
    if(typeof o.px==='number'&&typeof o.pz==='number')return [o.px,o.pz];
    return [o.x||0,o.z||0];
  },

  allCombatants(){
    const list=[];
    if(typeof NP!=='undefined')for(const n of NP)if(n&&n.vis)list.push(n);
    if(typeof AM!=='undefined')for(const a of AM)if(a&&a.vis&&a.t!=='dog')list.push(a);
    if(typeof COPS!=='undefined')for(const c of COPS)if(c&&!c.gone)list.push(c);
    return list;
  },

  // --- Fase 5: Armamento contextual de NPC (solo roles justificados) ---
  isJustifiedArmedRole(npc){
    if(!npc||!npc.n)return {armed:false,role:'civil',model:''};
    const nm=npc.n;
    if(/Policía|Sargento|Oficial|AMET|Capitán/i.test(nm))return {armed:true,role:'policia',model:'p_metro9'};
    if(/Guardia|Seguridad|Vigilante/i.test(nm))return {armed:true,role:'seguridad',model:'r_caribe38'};
    if(/Mikey|El Flaco/i.test(nm))return {armed:true,role:'criminal_alto',model:'p_isla9'};
    return {armed:false,role:'civil',model:''};
  },

  syncNpcArmament(){
    const cs=this.ensure();
    const actors=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
    for(const a of actors){
      if(!a||!a.n||a.t==='dog')continue;
      const spec=this.isJustifiedArmedRole(a);
      if(!cs.npcArmed[a.n]){
        cs.npcArmed[a.n]={
          role:spec.role,
          armed:spec.armed?1:0,
          model:spec.model,
          ammo:spec.armed?(WEAPON_CATALOG[spec.model]?WEAPON_CATALOG[spec.model].magCap:6):0,
          hostile:0,
          state:'calm'
        };
      }
    }
    return cs.npcArmed;
  },

  // --- Gestión de instancias persistentes de armas (0 duplicados) ---
  createWeaponInstance(modelId,opts){
    const cs=this.ensure();
    const def=WEAPON_CATALOG[modelId];
    if(!def)return null;
    const o=opts||{};
    const seq=cs.nextSeq++;
    const uid=`wpn_${seq}_${modelId}`;
    const serial=o.serial||`IC-${String(S.d||1).padStart(2,'0')}-${String(seq).padStart(4,'0')}`;
    const inst={
      id:uid,
      model:modelId,
      name:def.name,
      cat:def.cat,
      legalCat:def.legalCat,
      caliber:def.caliber,
      owner:o.owner||S.playerName||'Alex',
      legalStatus:COMBAT_LEGAL_STATES.includes(o.legalStatus)?o.legalStatus:'registrada',
      condition:o.condition!==undefined?clamp(o.condition,10,100):100,
      value:o.value!==undefined?o.value:def.price,
      ammo:o.ammo!==undefined?clamp(o.ammo,0,def.magCap):def.magCap,
      magCap:def.magCap,
      accuracy:def.accuracy,
      weight:def.weight,
      recoil:def.recoil,
      stability:def.stability,
      storedIn:o.storedIn||'',
      serial,
      acquiredDay:S.d||1,
      acquiredVia:o.acquiredVia||'armeria',
      shotsFired:0,
      crimesLinked:0
    };
    cs.weapons[uid]=inst;
    return inst;
  },

  playerWeapons(includeStored){
    const cs=this.ensure();
    const pn=S.playerName||'Alex';
    return Object.values(cs.weapons).filter(w=>w&&w.owner===pn&&w.legalStatus!=='incautada'&&(includeStored||!w.storedIn));
  },

  equippedWeapon(){
    const cs=this.ensure();
    if(!cs.equippedUid)return null;
    const w=cs.weapons[cs.equippedUid];
    if(!w||w.owner!==(S.playerName||'Alex')||w.storedIn||w.legalStatus==='incautada'){
      cs.equippedUid='';
      return null;
    }
    return w;
  },

  equipWeapon(uid){
    const cs=this.ensure();
    if(!uid){
      cs.equippedUid='';
      cs.holstered=1;
      this.live.aiming=false;
      return {ok:true,msg:'Guardaste tu arma de fuego.'};
    }
    const w=cs.weapons[uid];
    if(!w||w.owner!==(S.playerName||'Alex'))return {ok:false,msg:'No posees esa arma.'};
    if(w.storedIn)return {ok:false,msg:`Esa arma está guardada en ${w.storedIn}. Retírala primero.`};
    if(w.legalStatus==='incautada')return {ok:false,msg:'Esa arma fue incautada por la policía.'};
    cs.equippedUid=uid;
    cs.holstered=0;
    if(typeof AUDIO!=='undefined')AUDIO.play('weapon_reload',{volMult:0.6});
    return {ok:true,weapon:w,msg:`🔫 Equipaste ${w.name} (${w.ammo}/${w.magCap} · ${w.legalStatus}).`};
  },

  toggleHolster(){
    const cs=this.ensure();
    const w=this.equippedWeapon();
    if(!w)return {ok:false,msg:'No llevas un arma de fuego equipada.'};
    cs.holstered=cs.holstered?0:1;
    if(cs.holstered)this.live.aiming=false;
    return {ok:true,holstered:!!cs.holstered,msg:cs.holstered?`Enfundaste ${w.name}.`:`Desenfundaste ${w.name} (${w.ammo}/${w.magCap}).`};
  },

  reloadWeapon(){
    const cs=this.ensure();
    const w=this.equippedWeapon();
    if(!w)return {ok:false,msg:'No llevas un arma de fuego equipada.'};
    if(w.ammo>=w.magCap)return {ok:false,msg:`${w.name} ya tiene el cargador lleno (${w.ammo}/${w.magCap}).`};
    const need=w.magCap-w.ammo;
    const avail=cs.ammoStock[w.caliber]||0;
    if(avail<=0){
      if(typeof AUDIO!=='undefined')AUDIO.play('weapon_empty');
      return {ok:false,msg:`Sin munición ${w.caliber} disponible.`};
    }
    const load=Math.min(need,avail);
    cs.ammoStock[w.caliber]-=load;
    w.ammo+=load;
    this.live.plCd=tm+0.75;
    if(typeof AUDIO!=='undefined')AUDIO.play('weapon_reload',{x:pl.x,z:pl.z});
    return {ok:true,loaded:load,ammo:w.ammo,msg:`🔄 Recargaste ${w.name} (+${load} · ${w.ammo}/${w.magCap}).`};
  },

  maintainWeapon(uid){
    const cs=this.ensure();
    const w=cs.weapons[uid||cs.equippedUid];
    if(!w||w.owner!==(S.playerName||'Alex'))return {ok:false,msg:'Arma no encontrada.'};
    if(w.condition>=98)return {ok:false,msg:`${w.name} ya está en óptimas condiciones.`};
    const cost=18;
    if(S.m<cost)return {ok:false,msg:`Necesitas $${cost} para kit de limpieza y mantenimiento.`};
    S.m-=cost;
    w.condition=100;
    if(typeof AUDIO!=='undefined')AUDIO.play('weapon_reload');
    return {ok:true,msg:`🛠️ Limpiaste y lubricaste ${w.name} (estado 100%).`};
  },

  // --- Fase 3: Almacenamiento seguro en propiedades (HOME) ---
  storeWeaponInHome(uid,propId){
    const cs=this.ensure();
    const w=cs.weapons[uid];
    if(!w||w.owner!==(S.playerName||'Alex'))return {ok:false,msg:'No posees esa arma.'};
    if(w.storedIn)return {ok:false,msg:`Ya está guardada en ${w.storedIn}.`};
    const pid=propId||(upFloor&&upFloor.id)||'casa_barrio';
    const can=typeof HOME!=='undefined'?HOME.canEnter(pid):{ok:!!(S.home&&S.home.ownBarrio)};
    if(!can.ok)return {ok:false,msg:'Necesitas una vivienda propia o alquilada para almacenar armas de forma segura.'};
    w.storedIn=pid;
    if(cs.equippedUid===uid){cs.equippedUid='';cs.holstered=1;this.live.aiming=false}
    return {ok:true,msg:`🔒 Guardaste ${w.name} en la caja de seguridad de ${pid}.`};
  },

  retrieveWeaponFromHome(uid){
    const cs=this.ensure();
    const w=cs.weapons[uid];
    if(!w||w.owner!==(S.playerName||'Alex'))return {ok:false,msg:'Arma no encontrada.'};
    if(!w.storedIn)return {ok:false,msg:'Esa arma ya está contigo.'};
    const pid=w.storedIn;
    const can=typeof HOME!=='undefined'?HOME.canEnter(pid):{ok:true};
    if(!can.ok)return {ok:false,msg:'No tienes acceso a esa propiedad.'};
    w.storedIn='';
    return {ok:true,msg:`🔓 Retiraste ${w.name} del almacenamiento seguro.`};
  },

  // --- Fase 1: Combate Live Action en Tiempo Real (sin menús) ---
  lockTarget(cycle){
    const foes=this.allCombatants().map(o=>{
      const p=this.actorPos(o);
      return {o,d:Math.hypot(p[0]-pl.x,p[1]-pl.z)};
    }).filter(x=>x.d<=18).sort((a,b)=>a.d-b.d);
    if(!foes.length){this.live.target=null;return null}
    if(cycle&&this.live.target){
      const idx=foes.findIndex(x=>x.o===this.live.target);
      this.live.target=foes[(idx+1)%foes.length].o;
    }else if(!this.live.target||!foes.some(x=>x.o===this.live.target)){
      this.live.target=foes[0].o;
    }
    const tp=this.actorPos(this.live.target);
    const dx=tp[0]-pl.x,dz=tp[1]-pl.z,ln=Math.hypot(dx,dz)||1;
    this.live.aimDx=dx/ln;this.live.aimDz=dz/ln;
    pl.fx=dx>=0?1:-1;
    return this.live.target;
  },

  engageLive(npc,opts){
    if(!npc)return {ok:false,msg:'No hay ningún objetivo cerca.'};
    this.ensure();
    if(typeof STREET_FIGHT_ENGINE!=='undefined'){
      const res=STREET_FIGHT_ENGINE.startFight(npc,Object.assign({playerActor:pl,stateOverride:S},opts||{}));
      const ses=res.session;
      this.live.active=true;
      this.live.target=npc;
      const st=ses.enemy.profileId;
      const hpM=ses.enemy.maxHp;
      this.live.npcAI[npc.n]={
        npc,hp:ses.enemy.hp,maxHp:hpM,style:st,state:'engaged',cd:tm+0.7,windupUntil:0,blkUntil:0,stunUntil:0,surrendered:0
      };
      CQC={foe:npc,foeHp:ses.enemy.hp,foeMax:hpM,foeSt:'idle',foeCd:0,foeStyle:st,plSt:'idle',plCd:0,blkUntil:0,dgUntil:0,stunUntil:0,live:true};
      this.setActionMsg(res.msg||`🥊 Pelea Callejera vs ${npc.n}`);
      return {ok:true,target:npc,live:true,session:ses,msg:res.msg};
    }
    const st=typeof cqcStyle==='function'?cqcStyle(npc):'civil';
    const hpM=st==='fighter'?100:st==='civil'?75:50;
    this.live.active=true;
    this.live.target=npc;
    if(!this.live.npcAI[npc.n]){
      this.live.npcAI[npc.n]={
        npc,hp:hpM,maxHp:hpM,style:st,state:'engaged',cd:tm+0.7,windupUntil:0,blkUntil:0,stunUntil:0,surrendered:0
      };
    }else{
      this.live.npcAI[npc.n].npc=npc;
      if(this.live.npcAI[npc.n].hp<=0)this.live.npcAI[npc.n].hp=hpM;
      this.live.npcAI[npc.n].state='engaged';
    }
    CQC={foe:npc,foeHp:this.live.npcAI[npc.n].hp,foeMax:hpM,foeSt:'idle',foeCd:0,foeStyle:st,plSt:'idle',plCd:0,blkUntil:0,dgUntil:0,stunUntil:0,live:true};
    this.setActionMsg(`🥊 Combate en vivo vs ${npc.n} (F/J izq · G/K der · V/L guardia · C esquivar · Q empujar)`);
    return {ok:true,target:npc,live:true};
  },

  setActionMsg(msg){
    this.live.lastActionMsg=msg;
    this.live.lastActionT=tm+2.6;
  },

  disengage(reason){
    if(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()){
      STREET_FIGHT_ENGINE.endFight('escape',reason||'Saliste del combate.');
    }
    this.live.active=false;
    this.live.target=null;
    this.live.aiming=false;
    this.live.combo=0;
    CQC=null;
    if(reason)this.setActionMsg(reason);
  },

  // Ataque cuerpo a cuerpo delegado a STREET_FIGHT_ENGINE (daño SOLO en ventana de impacto)
  attack(kind,opts){
    const cs=this.ensure();
    const lv=this.live;
    if(typeof STREET_FIGHT_ENGINE!=='undefined'){
      if(!STREET_FIGHT_ENGINE.isActive()){
        let foe=lv.target;
        if(!foe||!foe.vis||Math.hypot(this.actorPos(foe)[0]-pl.x,this.actorPos(foe)[1]-pl.z)>4.2){
          foe=this.lockTarget(false);
        }
        if(!foe||Math.hypot(this.actorPos(foe)[0]-pl.x,this.actorPos(foe)[1]-pl.z)>4.2){
          cs.stats.misses++;
          this.setActionMsg('Golpe al aire (ningún rival cerca).');
          return {ok:true,hit:false,reason:'no_target',msg:'Golpe al aire (ningún objetivo cerca).'};
        }
        this.engageLive(foe);
      }
      const map={light:'left',jab:'left',heavy:'right',cross:'right',shove:'shove',feint:'feint',uppercut:'uppercut'};
      const strikeKey=map[kind]||kind||'left';
      const res=STREET_FIGHT_ENGINE.playerStrike(strikeKey,opts||{});
      if(res.msg)this.setActionMsg(res.msg);
      return res;
    }
    return {ok:false,hit:false,msg:'Motor de combate no disponible.'};
  },

  block(active,height){
    const cs=this.ensure();
    if(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()){
      const on=active!==undefined?!!active:true;
      const res=STREET_FIGHT_ENGINE.playerGuard(on,height);
      if(on&&res.ok)cs.stats.blocks++;
      if(res.msg)this.setActionMsg(res.msg);
      return res;
    }
    return {ok:false,msg:'Entra en combate para levantar la guardia.'};
  },

  dodge(dx,dz){
    const cs=this.ensure();
    if(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()){
      let dir=typeof dx==='string'?dx:null;
      if(!dir){
        if(typeof dx==='number'&&Math.abs(dx)>0.25)dir=dx<0?'left':'right';
        else if(typeof dz==='number'&&dz>0.25)dir='back';
        else dir=undefined;
      }
      const res=STREET_FIGHT_ENGINE.playerDodge(dir);
      if(res.ok)cs.stats.dodges++;
      if(res.msg)this.setActionMsg(res.msg);
      return res;
    }
    return {ok:false,msg:'Entra en combate para esquivar.'};
  },

  // --- Fase 2: Apuntado y Disparo en Tiempo Real ---
  toggleAim(force){
    const cs=this.ensure();
    const w=this.equippedWeapon();
    if(!w){
      this.live.aiming=false;
      return {ok:false,aiming:false,msg:'Equipa un arma de fuego antes de apuntar.'};
    }
    const next=force!==undefined?!!force:!this.live.aiming;
    if(next)cs.holstered=0;
    this.live.aiming=next;
    this.updateSpread();
    if(next&&!this.live.target)this.lockTarget(false);
    this.setActionMsg(next?`🎯 Apuntando con ${w.name} (${w.ammo}/${w.magCap})`:'Dejaste de apuntar.');
    return {ok:true,aiming:next,weapon:w};
  },

  setAimDir(dx,dz){
    const ln=Math.hypot(dx,dz);
    if(ln<0.001)return;
    this.live.aimDx=dx/ln;
    this.live.aimDz=dz/ln;
    pl.fx=dx>=0?1:-1;
    this.updateSpread();
  },

  updateSpread(){
    const w=this.equippedWeapon();
    if(!w){this.live.aimSpread=0.35;return 0.35}
    const coo=(S.huella&&S.huella.apt&&S.huella.apt.coo)||10;
    const movePen=pl.mv?0.12:0;
    const tiredPen=S.e<25?0.10:0;
    const condPen=(100-w.condition)*0.002;
    const aimBonus=this.live.aiming?0.55:1.15;
    const spread=clamp(((1-w.accuracy)+movePen+tiredPen+condPen+this.live.recoilHeat*0.25)*aimBonus-coo*0.002,0.03,0.65);
    this.live.aimSpread=spread;
    return spread;
  },

  // Detección real de impacto por rayo-segmento contra NPCs y vehículos
  raycastShot(ox,oz,dx,dz,maxRange){
    let best=null,bestDist=maxRange;
    const actors=this.allCombatants();
    for(const a of actors){
      const p=this.actorPos(a);
      const rx=p[0]-ox,rz=p[1]-oz;
      const proj=rx*dx+rz*dz;
      if(proj<=0.2||proj>bestDist)continue;
      const perp=Math.abs(rx*dz-rz*dx);
      if(perp<=0.72){
        bestDist=proj;
        best={kind:'npc',target:a,dist:proj,x:p[0],z:p[1]};
      }
    }
    if(typeof VH!=='undefined'){
      for(const v of VH){
        if(!v||v===riding)continue;
        const rx=v.x-ox,rz=v.z-oz;
        const proj=rx*dx+rz*dz;
        if(proj<=0.5||proj>bestDist)continue;
        const perp=Math.abs(rx*dz-rz*dx);
        if(perp<=1.2){
          bestDist=proj;
          best={kind:'vehicle',target:v,dist:proj,x:v.x,z:v.z};
        }
      }
    }
    return best;
  },

  fire(){
    const cs=this.ensure();
    const lv=this.live;
    const w=this.equippedWeapon();
    if(!w)return {ok:false,fired:false,msg:'No tienes un arma de fuego equipada.'};
    if(cs.holstered)cs.holstered=0;
    if(lv.plCd>tm)return {ok:false,fired:false,msg:'Espera la cadencia del arma.'};
    if(w.condition<=5)return {ok:false,fired:false,msg:`⚠️ ${w.name} está encasquillada por mal estado. Hazle mantenimiento.`};
    if(w.ammo<=0){
      if(typeof AUDIO!=='undefined')AUDIO.play('weapon_empty',{x:pl.x,z:pl.z});
      return {ok:false,fired:false,msg:`Sin balas en ${w.name}. Presiona R para recargar.`};
    }

    const def=WEAPON_CATALOG[w.model];
    w.ammo--;
    w.shotsFired=(w.shotsFired||0)+1;
    w.condition=Math.max(5,+(w.condition-0.8).toFixed(1));
    lv.plCd=tm+(def?def.fireRate:0.4);
    lv.muzzleT=tm+0.12;
    lv.lastShotT=tm;
    cs.stats.shots++;

    // Desviación angular según dispersión actual
    const spread=this.updateSpread();
    const ang0=Math.atan2(lv.aimDz,lv.aimDx);
    const jitter=(Math.random()*2-1)*spread*0.45;
    const ang=ang0+jitter;
    const dx=Math.cos(ang),dz=Math.sin(ang);
    const maxR=def?def.range:20;

    // Retroceso acumulado
    lv.recoilHeat=Math.min(1.5,lv.recoilHeat+(w.recoil||0.3)*(1.2-(w.stability||0.7)*0.4));
    if(typeof anm==='function')anm(pl,'punch',0.22);
    if(typeof AUDIO!=='undefined')AUDIO.play(def?def.sound:'gun_pistol',{x:pl.x,z:pl.z,volMult:1});

    const hit=this.raycastShot(pl.x,pl.z,dx,dz,maxR);
    const endX=hit?hit.x:pl.x+dx*maxR;
    const endZ=hit?hit.z:pl.z+dz*maxR;
    lv.tracers.push({x0:pl.x,z0:pl.z,x1:endX,z1:endZ,until:tm+0.16,hit:!!hit});

    // Propagación acústica y consecuencias del mundo
    const prop=this.propagateGunshot(pl.x,pl.z,w,hit);

    if(!hit){
      cs.stats.misses++;
      const m=`🔫 Disparo de ${w.name} sin impacto (${w.ammo}/${w.magCap}).`;
      this.setActionMsg(m);
      return {ok:true,fired:true,hit:false,ammo:w.ammo,propagation:prop,msg:m};
    }

    cs.stats.hits++;
    if(hit.kind==='vehicle'){
      const v=hit.target;
      if(v.t&&S.vs&&S.vs[v.t])S.vs[v.t].eng=Math.max(10,(S.vs[v.t].eng||80)-12);
      if(typeof AUDIO!=='undefined')AUDIO.play('veh_alarm',{x:v.x,z:v.z});
      const m=`🔫 Impacto en vehículo ${v.n||'automóvil'} (${w.ammo}/${w.magCap}).`;
      this.setActionMsg(m);
      return {ok:true,fired:true,hit:true,hitKind:'vehicle',target:v,ammo:w.ammo,propagation:prop,msg:m};
    }

    // Impacto en NPC
    const foe=hit.target;
    if(!lv.npcAI[foe.n])this.engageLive(foe);
    const ai=lv.npcAI[foe.n];
    const distFalloff=clamp(1-(hit.dist/(maxR*1.4)),0.55,1);
    const dmg=Math.max(8,Math.round((def?def.dmg:24)*distFalloff));
    ai.hp=Math.max(0,ai.hp-dmg);
    if(CQC&&CQC.foe===foe)CQC.foeHp=ai.hp;
    w.crimesLinked=(w.crimesLinked||0)+1;
    if(typeof NPC_MIND!=='undefined'){
      NPC_MIND.recordPlayerAction(foe.n,foe,{
        action:'disparo',
        effect:'damage',
        damage:dmg,
        amount:dmg,
        detail:`Recibí un disparo que me causó ${dmg} de daño.`,
        kind:'damage'
      });
    }
    if(typeof anm==='function')anm(foe,'hit',0.6);

    if(ai.hp<=0){
      cs.stats.ko++;
      this.onEnemyDefeated(foe,ai,'firearm',w);
      const m=`🔫 Impacto decisivo sobre ${foe.n} (-${dmg} HP · ${w.ammo}/${w.magCap}).`;
      this.setActionMsg(m);
      return {ok:true,fired:true,hit:true,hitKind:'npc',ko:true,dmg,target:foe,ammo:w.ammo,propagation:prop,msg:m};
    }

    const m=`🔫 Impacto en ${foe.n} (-${dmg} HP · ${ai.hp}/${ai.maxHp} · ${w.ammo}/${w.magCap}).`;
    this.setActionMsg(m);
    return {ok:true,fired:true,hit:true,hitKind:'npc',ko:false,dmg,target:foe,ammo:w.ammo,propagation:prop,msg:m};
  },

  // --- Propagación Acústica, Reacciones NPC e Investigación Policial ---
  propagateGunshot(x,z,weapon,hit){
    const cs=this.ensure();
    const def=weapon?WEAPON_CATALOG[weapon.model]:null;
    const radius=def?def.noiseDist:45;
    const witnesses=[];
    const reactions=[];
    const actors=this.allCombatants();

    for(const a of actors){
      const p=this.actorPos(a);
      const d=Math.hypot(p[0]-x,p[1]-z);
      if(d>radius)continue;
      const armInfo=cs.npcArmed[a.n]||this.isJustifiedArmedRole(a);
      let react='flee';
      if(armInfo.role==='policia'||armInfo.role==='seguridad')react='defend';
      else if(armInfo.role==='criminal_alto')react=d<16?'defend':'cover';
      else if(d<9)react=Math.random()<0.45?'surrender':'flee';
      else if(d<22)react=Math.random()<0.5?'cover':'call_police';
      else react='call_police';

      this.live.reactions[a.n]={type:react,until:tm+18,sourceX:x,sourceZ:z};
      reactions.push({npc:a.n,reaction:react,dist:+d.toFixed(1)});
      if(d<32)witnesses.push(a.n);
      if(typeof NPC_MIND!=='undefined'){
        NPC_MIND.recordPlayerAction(a.n,a,{
          action:'disparo',
          effect:'harm',
          witnessed:true,
          witnessOnly:true,
          direct:false,
          cameraRelevant:false,
          detail:d<16?`Vi claramente la detonación de ${S.playerName||'Alex'} desde cerca.`:`Escuché disparos y vi movimiento, pero no tengo certeza de lo que pasó.`,
          amount:0
        });
      }

      // Comportamiento físico en el mundo
      if(react==='flee'&&a.L&&typeof goal==='function'){
        const awayX=clamp(p[0]+(p[0]>=x?16:-16),-WSIZE+6,WSIZE-6);
        const awayZ=clamp(p[1]+(p[1]>=z?14:-14),-WSIZE+6,WSIZE-6);
        goal(a,awayX,awayZ,'flee');
        if(typeof shout==='function'&&Math.random()<0.4)shout(a,'¡Disparos! ¡Corran!',2.5);
      }else if(react==='surrender'){
        if(typeof anm==='function')anm(a,'dazed',2.0);
        if(typeof shout==='function')shout(a,'¡No dispares! ¡Me rindo!',2.4);
      }else if(react==='call_police'){
        if(typeof shout==='function'&&Math.random()<0.45)shout(a,'¡Aló, Policía! ¡Se escucharon disparos!',2.6);
      }
    }

    // Reputación y consecuencias legales / investigación policial (CRIM)
    const dist=typeof distAt==='function'?distAt(x,z):'barrio';
    const isIllegal=weapon&&(weapon.legalStatus==='sin_licencia'||weapon.legalStatus==='robada'||weapon.legalStatus==='denunciada');
    const crimeReason=isIllegal?`Disparo con arma ilegal (${weapon.name})`:`Detonación de arma de fuego en vía pública`;
    if(typeof addCrime==='function')addCrime(hit&&hit.kind==='npc'?2:1,crimeReason,isIllegal?140:80,false,!!S.mask);
    if(typeof H==='function'){H('c',3);H('p',-8);H('g',-6)}
    if(typeof LIFE!=='undefined'&&S.life&&S.life.rep){
      S.life.rep.barrio=clamp((S.life.rep.barrio||0)-4,-100,100);
      S.life.rep.comercio=clamp((S.life.rep.comercio||0)-3,-100,100);
    }

    let policeCase=null;
    if(typeof CRIM!=='undefined'&&typeof CRIM.openCase==='function'&&(witnesses.length>0||isIllegal||hit)){
      const evList=[];
      if(witnesses.length>0)evList.push({type:'testigo',desc:`${witnesses.length} testigo(s) escucharon/vieron disparos`,strength:Math.min(0.8,0.25+witnesses.length*0.12)});
      if(typeof NPC_MIND!=='undefined'){
        for(const witnessName of witnesses){
          const witness=(typeof AM!=='undefined'?AM.find(n=>n.n===witnessName):null)||(typeof NP!=='undefined'?NP.find(n=>n.n===witnessName):null);
          if(witness&&!S.mask){
            const report=NPC_MIND.getPoliceReport(witnessName,witness,S.playerName||'Jugador',typeof pl!=='undefined'?pl:null);
            if(report.certainty>=35){
              evList.push({type:'identificacion_visual',desc:`Descripción policial: ${report.desc}`,pointsTo:report.record.namedIdentity?report.identity:'',strength:Math.min(0.72,report.certainty/100)});
            }
          }
        }
      }
      evList.push({type:'balistica',desc:`Casquillos calibre ${weapon?weapon.caliber:'desconocido'} en ${dist}`,strength:0.45});
      policeCase=CRIM.openCase({
        type:hit&&hit.kind==='npc'?'agresion_armada':'disparo_via_publica',
        district:dist,
        targetName:hit&&hit.target?hit.target.n:'Vía pública',
        suspect:witnesses.length>0&&!S.mask?(S.playerName||'Alex'):'desconocido',
        evidence:evList,
        stolenValue:0
      });
    }

    const inc={
      day:S.d||1,
      district:dist,
      weaponId:weapon?weapon.id:'',
      legalStatus:weapon?weapon.legalStatus:'none',
      witnesses:witnesses.length,
      hitNpc:!!(hit&&hit.kind==='npc'),
      caseId:policeCase?policeCase.id:''
    };
    cs.incidents.unshift(inc);
    if(cs.incidents.length>30)cs.incidents.length=30;
    if(typeof news==='function')news(`🚨 Alerta en ${dist}: se reportaron detonaciones de arma de fuego (${witnesses.length} testigos).`);
    return {radius,witnesses,reactions,caseId:inc.caseId};
  },

  notifyWitnesses(x,z,radius,kind,foe){
    const actors=this.allCombatants();
    let count=0;
    for(const a of actors){
      if(a===foe)continue;
      const p=this.actorPos(a);
      if(Math.hypot(p[0]-x,p[1]-z)<=radius){
        count++;
        if(!this.live.reactions[a.n]){
          this.live.reactions[a.n]={type:count===1?'call_police':'flee',until:tm+10,sourceX:x,sourceZ:z};
        }
      }
    }
    if(count>0&&Math.random()<0.25&&typeof addCrime==='function')addCrime(1,'Pelea en vía pública',35,false,!!S.mask);
    return count;
  },

  onEnemyDefeated(foe,ai,method,weapon){
    const fatal=method==='firearm'&&ai.hp<=-20;
    ai.state='down';
    ai.hp=0;
    if(typeof tumble==='function')tumble(foe,4);
    if(!S.mask&&typeof addR==='function')addR(foe.n,-25);
    if(typeof H==='function'){H('c',method==='firearm'?5:2);H('g',-6);H('p',method==='firearm'?-10:-3)}
    if(typeof LIFE!=='undefined'&&S.life&&S.life.rep){
      S.life.rep.barrio=clamp((S.life.rep.barrio||0)-(method==='firearm'?8:3),-100,100);
    }
    if(method==='firearm'&&weapon&&this.ensure().license.status==='approved'){
      this.revokeLicense('Uso ilegal de arma de fuego contra ciudadano');
    }
    if(fatal&&typeof BIZ_ECO!=='undefined')BIZ_ECO.recordNpcDeath(foe.n);
    if(this.live.target===foe)this.disengage(`Derrotaste a ${foe.n}.`);
  },

  // --- Bucle de combate en tiempo real (llamado en trf(dt)) ---
  tick(dt){
    const lv=this.live;
    if(lv.recoilHeat>0)lv.recoilHeat=Math.max(0,lv.recoilHeat-dt*1.9);
    if(lv.tracers.length)lv.tracers=lv.tracers.filter(tr=>tr.until>tm);

    // Expirar reacciones NPC
    for(const k of Object.keys(lv.reactions)){
      if(lv.reactions[k].until<=tm)delete lv.reactions[k];
    }

    if(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()){
      STREET_FIGHT_ENGINE.tick(dt);
      if(!STREET_FIGHT_ENGINE.isActive()){
        lv.active=false;
        lv.target=null;
        CQC=null;
        if(STREET_FIGHT_ENGINE.lastResult&&STREET_FIGHT_ENGINE.lastResult.msg){
          this.setActionMsg(STREET_FIGHT_ENGINE.lastResult.msg);
        }
      }
      return;
    }

    if(!lv.active||!lv.target)return;
    const foe=lv.target;
    const ai=lv.npcAI[foe.n];
    if(!ai||!foe.vis||ai.hp<=0){this.disengage();return}

    const q=this.actorPos(foe);
    const dist=Math.hypot(q[0]-pl.x,q[1]-pl.z);
    if(dist>18){this.disengage('Te alejaste del combate.');return}

    // IA enemiga en tiempo real
    if(ai.stunUntil>tm)return;
    if(ai.style==='coward'&&ai.hp<ai.maxHp*0.7){
      ai.state='flee';
      if(typeof shout==='function')shout(foe,'¡Auxilio! ¡Policía!',2.4);
      this.disengage(`${foe.n} huyó del combate.`);
      return;
    }

    // Acercarse si está fuera de alcance cuerpo a cuerpo
    if(dist>2.1&&typeof navStep==='function'){
      navStep(foe,pl.x,pl.z,ai.style==='fighter'?2.5:2.0,dt);
    }

    // Ataque enemigo con ventana de anticipación (telegraph)
    if(ai.windupUntil>0&&tm>=ai.windupUntil){
      ai.windupUntil=0;
      ai.cd=tm+(ai.style==='fighter'?1.35:1.75);
      if(dist<=2.6){
        if(typeof anm==='function')anm(foe,'punch',0.5);
        if(lv.dgUntil>tm){
          this.setActionMsg(`💨 ¡Esquivaste el golpe de ${foe.n}! (ventana de contraataque)`);
          lv.counterUntil=tm+1.0;
        }else{
          const raw=ai.style==='fighter'?12:7;
          const blk=lv.blkUntil>tm;
          const dmg=Math.max(1,Math.round(blk?raw*0.25:raw));
          S.hp=Math.max(1,S.hp-dmg);
          if(typeof anm==='function')anm(pl,'hit',0.35);
          if(typeof AUDIO!=='undefined')AUDIO.play(blk?'melee_block':'melee_hit',{x:pl.x,z:pl.z});
          this.setActionMsg(blk?`🛡️ Bloqueaste a ${foe.n} (-${dmg} HP)`:`💢 ${foe.n} te golpeó (-${dmg} HP)`);
          if(S.hp<=12){
            addMedicalAilment('golpe',60,'derribo en combate');
            if(typeof tumble==='function')tumble(pl,2.5);
            this.disengage(`${foe.n} te derribó en la pelea.`);
          }
        }
      }
      return;
    }

    if(tm>=ai.cd&&ai.windupUntil===0){
      const r=Math.random();
      if(r<0.24){
        ai.blkUntil=tm+1.1;
        ai.cd=tm+1.2;
      }else if(dist<=2.6){
        ai.windupUntil=tm+0.42;
      }
    }
  },

  // --- Fase 3: Sistema de Licencias Ficticias (con requisitos, espera y evaluación) ---
  checkLicenseEligibility(){
    const cs=this.ensure();
    const reasons=[];
    if(!S.idDoc)reasons.push('Requiere Cédula Insular vigente (Comisaría).');
    if((S.d||1)<7)reasons.push(`Antigüedad insuficiente en Isla Cero (día ${S.d||1}/7 mínimo).`);
    if((S.wanted||0)>0)reasons.push('Tienes búsqueda policial activa.');
    const conv=(S.crim&&S.crim.playerRecord&&S.crim.playerRecord.convictions)||0;
    if(conv>0)reasons.push(`Antecedentes penales registrados (${conv} condena(s)).`);
    if((S.hon&&S.hon.c||0)>=20)reasons.push('Reputación delictiva demasiado alta para aprobación.');
    if(cs.license.status==='revoked')reasons.push('Tu licencia previa fue revocada por infracción grave.');
    return {eligible:reasons.length===0,reasons};
  },

  applyLicense(category){
    const cs=this.ensure();
    const lic=cs.license;
    if(lic.status==='approved')return {ok:false,msg:`Ya tienes licencia activa (vence día ${lic.expiresDay}).`};
    if(lic.status==='pending')return {ok:false,msg:`Tu solicitud ya está en evaluación (resolución estimada: día ${lic.reviewDay}).`};
    const elig=this.checkLicenseEligibility();
    if(!elig.eligible){
      lic.reason=elig.reasons.join(' ');
      return {ok:false,reasons:elig.reasons,msg:`❌ Solicitud rechazada en pre-filtro:\n• ${elig.reasons.join('\n• ')}`};
    }
    const fee=180;
    if(S.m<fee)return {ok:false,msg:`La tasa administrativa de evaluación cuesta $${fee}.`};
    S.m-=fee;
    lic.status='pending';
    lic.appliedDay=S.d||1;
    lic.reviewDay=(S.d||1)+5; // 5 días de espera y evaluación real
    lic.category=category||'defensa_basica';
    lic.reason='';
    lic.history.push({day:S.d||1,ev:'solicitud',cat:lic.category,fee});
    return {ok:true,reviewDay:lic.reviewDay,msg:`📋 Solicitud de Licencia Civil radicada ($${fee}).\nPeríodo de verificación y espera: 5 días (resolución el día ${lic.reviewDay}).`};
  },

  evaluatePendingLicense(){
    const cs=this.ensure();
    const lic=cs.license;
    if(lic.status!=='pending'||(S.d||1)<lic.reviewDay)return null;
    const elig=this.checkLicenseEligibility();
    if(!elig.eligible){
      lic.status='rejected';
      lic.reason=elig.reasons.join(' ');
      lic.history.push({day:S.d||1,ev:'rechazada',reason:lic.reason});
      if(typeof msg==='function')msg('Comisaría · Licencias',`❌ Tu solicitud de licencia fue RECHAZADA: ${lic.reason}`);
      return {approved:false,reason:lic.reason};
    }
    lic.status='approved';
    lic.issuedDay=S.d||1;
    lic.expiresDay=(S.d||1)+30;
    lic.reason='';
    lic.history.push({day:S.d||1,ev:'aprobada',expires:lic.expiresDay});
    if(typeof msg==='function')msg('Comisaría · Licencias',`✅ Licencia de Posesión y Uso APROBADA (vigente hasta día ${lic.expiresDay}).`);
    return {approved:true,expiresDay:lic.expiresDay};
  },

  suspendLicense(reason){
    const cs=this.ensure();
    if(cs.license.status==='approved'){
      cs.license.status='suspended';
      cs.license.reason=reason||'Investigación policial en curso';
      cs.license.history.push({day:S.d||1,ev:'suspendida',reason:cs.license.reason});
    }
  },

  revokeLicense(reason){
    const cs=this.ensure();
    if(cs.license.status==='approved'||cs.license.status==='suspended'||cs.license.status==='pending'){
      cs.license.status='revoked';
      cs.license.reason=reason||'Infracción grave con arma de fuego';
      cs.license.history.push({day:S.d||1,ev:'revocada',reason:cs.license.reason});
    }
  },

  // --- Fase 3: Armería Oficial Isla Cero (stock limitado, horarios, verificación estricta) ---
  isArmoryOpen(){
    const h=(S.t||420)/60;
    return h>=9&&h<18;
  },

  buyFromArmory(modelId,ignoreHours){
    const cs=this.ensure();
    const def=WEAPON_CATALOG[modelId];
    if(!def||!def.armoryEligible)return {ok:false,msg:'Ese modelo no está autorizado para venta civil en la armería.'};
    if(!ignoreHours&&!this.isArmoryOpen())return {ok:false,msg:'🔒 Armería Oficial cerrada (horario: 09:00 – 18:00).'};
    if(!S.idDoc)return {ok:false,msg:'❌ Se requiere Cédula Insular vigente.'};
    if(cs.license.status!=='approved'){
      return {ok:false,msg:`❌ Acceso denegado: necesitas Licencia Aprobada (estado actual: ${cs.license.status}). El dinero solo no basta.`};
    }
    if((S.wanted||0)>0)return {ok:false,msg:'❌ Bloqueado por alerta policial activa.'};
    const stock=cs.armory.stock[modelId]||0;
    if(stock<=0)return {ok:false,msg:`📦 Sin existencias de ${def.name}. El inventario de armería es estrictamente limitado.`};
    if(S.m<def.price)return {ok:false,msg:`Fondos insuficientes: ${def.name} cuesta $${def.price}.`};

    S.m-=def.price;
    cs.armory.stock[modelId]=stock-1;
    const w=this.createWeaponInstance(modelId,{owner:S.playerName||'Alex',legalStatus:'registrada',acquiredVia:'armeria'});
    cs.armory.salesLog.unshift({day:S.d||1,buyer:S.playerName||'Alex',model:modelId,serial:w.serial,price:def.price});
    if(cs.armory.salesLog.length>40)cs.armory.salesLog.length=40;
    if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
    return {ok:true,weapon:w,msg:`✅ Compra registrada en Armería Oficial: ${w.name} (Serie ${w.serial} · estado: registrada).`};
  },

  buyAmmoFromArmory(caliber,ignoreHours){
    const cs=this.ensure();
    if(!ignoreHours&&!this.isArmoryOpen())return {ok:false,msg:'🔒 Armería Oficial cerrada (09:00 – 18:00).'};
    if(cs.license.status!=='approved')return {ok:false,msg:'❌ Requiere licencia vigente para comprar munición legal.'};
    const packs={'22lr':{qty:12,price:24},'9mm':{qty:12,price:38},'38sp':{qty:10,price:34},'12ga':{qty:8,price:46}};
    const pk=packs[caliber];
    if(!pk)return {ok:false,msg:'Calibre no disponible.'};
    if(S.m<pk.price)return {ok:false,msg:`Necesitas $${pk.price} para una caja de ${caliber}.`};
    S.m-=pk.price;
    cs.ammoStock[caliber]=(cs.ammoStock[caliber]||0)+pk.qty;
    if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
    return {ok:true,msg:`📦 Compraste ${pk.qty} cartuchos calibre ${caliber} ($${pk.price}).`};
  },

  // --- Fase 4: Mercado Clandestino (restringido, escaso, basado en contactos/confianza/riesgo) ---
  checkClandestineAccess(){
    const cs=this.ensure();
    const reasons=[];
    if((S.d||1)<10)reasons.push(`Aún eres demasiado nuevo en la calle (día ${S.d||1}/10 mínimo).`);
    const crimRep=(S.hon&&S.hon.c)||0;
    if(crimRep<25)reasons.push(`Reputación callejera/criminal insuficiente (${crimRep}/25).`);
    const rMikey=typeof R==='function'?R('Mikey, el de la esquina'):(S.rel&&S.rel['Mikey, el de la esquina'])||0;
    const rFlaco=typeof R==='function'?R('El Flaco'):(S.rel&&S.rel['El Flaco'])||0;
    const bestTrust=Math.max(rMikey,rFlaco);
    if(bestTrust<25)reasons.push(`Ningún contacto del circuito confía en ti todavía (confianza ${bestTrust}/25).`);
    const unlocked=reasons.length===0;
    cs.clandestine.unlocked=unlocked?1:0;
    return {unlocked,reasons,bestTrust};
  },

  refreshClandestineOffers(){
    const cs=this.ensure();
    const acc=this.checkClandestineAccess();
    if(!acc.unlocked)return [];
    const today=S.d||1;
    // Expirar ofertas vencidas
    cs.clandestine.offers=cs.clandestine.offers.filter(o=>o.expiresDay>=today&&!o.sold);
    if(cs.clandestine.offers.length===0&&today-cs.clandestine.lastOfferDay>=3){
      cs.clandestine.lastOfferDay=today;
      const pool=['chispero','r_caribe38','p_isla9'];
      const pick=pool[Math.floor(Math.random()*pool.length)];
      const def=WEAPON_CATALOG[pick];
      const markup=pick==='chispero'?1.15:1.65;
      cs.clandestine.offers.push({
        id:`cl_${today}_${cs.nextSeq++}`,
        model:pick,
        name:def.name,
        price:Math.round((def.price||450)*markup),
        legalStatus:Math.random()<0.45?'robada':'sin_licencia',
        condition:Math.round(58+Math.random()*28),
        ammo:Math.max(1,Math.floor(def.magCap*0.5)),
        expiresDay:today+2,
        sold:0
      });
    }
    return cs.clandestine.offers;
  },

  buyClandestine(offerId){
    const cs=this.ensure();
    const acc=this.checkClandestineAccess();
    if(!acc.unlocked){
      return {ok:false,reasons:acc.reasons,msg:`🚫 Sin acceso al circuito clandestino:\n• ${acc.reasons.join('\n• ')}`};
    }
    const off=cs.clandestine.offers.find(o=>o.id===offerId&&!o.sold);
    if(!off)return {ok:false,msg:'Esa oferta ya no está disponible.'};
    if(S.m<off.price)return {ok:false,msg:`Necesitas $${off.price} en efectivo.`};

    S.m-=off.price;
    off.sold=1;
    cs.clandestine.heat=(cs.clandestine.heat||0)+15;
    const w=this.createWeaponInstance(off.model,{
      owner:S.playerName||'Alex',
      legalStatus:off.legalStatus,
      condition:off.condition,
      ammo:off.ammo,
      acquiredVia:'clandestino'
    });
    if(typeof H==='function'){H('c',6);H('p',-4)}
    if(typeof CRIM!=='undefined'&&S.crim&&Array.isArray(S.crim.stolenItems)&&off.legalStatus==='robada'){
      S.crim.stolenItems.push({id:w.id,item:w.name,origin:'circuito_clandestino',day:S.d||1,value:w.value});
    }
    return {ok:true,weapon:w,msg:`🕶️ Trato cerrado: ${w.name} (${w.legalStatus} · estado ${w.condition}% · ${w.ammo} balas). Riesgo policial elevado.`};
  },

  // --- Fase 5: Confiscación Policial Real (elimina armas confiscadas del inventario del jugador) ---
  confiscateCarriedWeapons(reason){
    const cs=this.ensure();
    const carried=this.playerWeapons(false);
    const seized=[];
    for(const w of carried){
      const illegal=w.legalStatus!=='registrada'&&w.legalStatus!=='autorizada';
      const usedInCrime=(w.crimesLinked||0)>0;
      if(illegal||usedInCrime||(S.wanted||0)>=2){
        w.legalStatus='incautada';
        w.owner='Policia';
        w.storedIn='deposito_policial';
        seized.push(w);
        if(cs.equippedUid===w.id){cs.equippedUid='';cs.holstered=1;this.live.aiming=false}
      }
    }
    // También retirar arma blanca ilegal (navaja) del inventario legado
    if(Array.isArray(S.inv)){
      for(let i=S.inv.length-1;i>=0;i--){
        if(S.inv[i]==='navaja'){
          S.inv.splice(i,1);
          seized.push({id:'navaja',name:'Navaja improvisada',legalStatus:'incautada'});
          if(S.weapon==='navaja')S.weapon='';
        }
      }
    }
    if(seized.length>0){
      cs.stats.confiscations=(cs.stats.confiscations||0)+seized.length;
      if(cs.license.status==='approved')this.revokeLicense(reason||'Incautación policial de arma');
    }
    return seized;
  },

  // --- Ciclo Diario (llamado desde newDay) ---
  dailyTick(){
    const cs=this.ensure();
    const today=S.d||1;
    // Evaluar licencia pendiente tras días de espera
    this.evaluatePendingLicense();
    // Expiración de licencia
    if(cs.license.status==='approved'&&cs.license.expiresDay>0&&today>cs.license.expiresDay){
      cs.license.status='none';
      cs.license.history.push({day:today,ev:'vencida'});
    }
    // Reposición lenta y estrictamente limitada de la armería (cada 7 días, máx 1–2 unidades)
    if(today-cs.armory.lastRestockDay>=7){
      cs.armory.lastRestockDay=today;
      const caps={p_cero22:2,p_isla9:1,r_caribe38:1,s_costa12:1,r_caza22:1,r_antiguo:1};
      for(const [m,cap] of Object.entries(caps)){
        if((cs.armory.stock[m]||0)<cap&&Math.random()<0.55)cs.armory.stock[m]=(cs.armory.stock[m]||0)+1;
      }
    }
    // Refrescar ofertas clandestinas si el jugador tiene acceso real
    this.refreshClandestineOffers();
  },

  // --- Renderizado HUD/Retícula/Trazadores en Canvas (no bloqueante) ---
  drawOverlay(ctx){
    const lv=this.live;
    if(!ctx)return;
    // 0. HUD dedicado de Pelea Callejera / Boxeo (STREET_FIGHT_ENGINE)
    if(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()){
      STREET_FIGHT_ENGINE.drawCombatHud(ctx);
    }
    // 1. Trazadores de disparos y destello
    if(lv.tracers.length&&typeof P==='function'){
      ctx.save();
      for(const tr of lv.tracers){
        const a=P(tr.x0,tr.z0),b=P(tr.x1,tr.z1);
        if(!a||!b)continue;
        ctx.strokeStyle=tr.hit?'rgba(255,90,54,0.9)':'rgba(255,230,140,0.75)';
        ctx.lineWidth=2;
        ctx.beginPath();ctx.moveTo(a[0],a[1]-a[2]*0.95);ctx.lineTo(b[0],b[1]-b[2]*0.95);ctx.stroke();
      }
      ctx.restore();
    }
    // 2. Indicador de objetivo fijado y barra de salud del rival en tiempo real
    if(lv.target&&lv.target.vis&&typeof P==='function'){
      const q=this.actorPos(lv.target);
      const sp=P(q[0],q[1]);
      if(sp){
        const ai=lv.npcAI[lv.target.n];
        const yTop=sp[1]-sp[2]*2.05;
        ctx.save();
        ctx.strokeStyle='#f43f5e';ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(sp[0],sp[1]-sp[2]*0.9,Math.max(10,sp[2]*0.55),0,Math.PI*2);ctx.stroke();
        if(ai){
          const bw=48,bh=5,bx=sp[0]-bw/2,by=yTop-10;
          ctx.fillStyle='rgba(15,23,42,0.8)';ctx.fillRect(bx-1,by-1,bw+2,bh+2);
          ctx.fillStyle='#f43f5e';ctx.fillRect(bx,by,bw*clamp(ai.hp/ai.maxHp,0,1),bh);
        }
        ctx.restore();
      }
    }
    // 3. Retícula de apuntado en tiempo real
    if(lv.aiming&&typeof P==='function'){
      const tx=pl.x+lv.aimDx*6,tz=pl.z+lv.aimDz*6;
      const a=P(pl.x,pl.z),b=P(tx,tz);
      if(a&&b){
        const r=clamp(10+lv.aimSpread*42,8,34);
        ctx.save();
        ctx.strokeStyle='rgba(255,209,102,0.45)';ctx.setLineDash([4,4]);ctx.lineWidth=1.5;
        ctx.beginPath();ctx.moveTo(a[0],a[1]-a[2]*0.95);ctx.lineTo(b[0],b[1]-b[2]*0.95);ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle='#fbbf24';ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(b[0],b[1]-b[2]*0.9,r,0,Math.PI*2);ctx.stroke();
        ctx.beginPath();ctx.moveTo(b[0]-r-4,b[1]-b[2]*0.9);ctx.lineTo(b[0]+r+4,b[1]-b[2]*0.9);
        ctx.moveTo(b[0],b[1]-b[2]*0.9-r-4);ctx.lineTo(b[0],b[1]-b[2]*0.9+r+4);ctx.stroke();
        ctx.restore();
      }
    }
    // 4. Pill discreto de arma equipada o mensaje breve de acción en vivo
    const w=this.equippedWeapon();
    if((w||lv.lastActionT>tm)&&typeof SW==='number'){
      ctx.save();
      ctx.font='700 11px system-ui';ctx.textAlign='center';
      if(w){
        const txt=`🔫 ${w.name} · ${w.ammo}/${w.magCap} (${w.caliber}:${(S.combatSys.ammoStock[w.caliber]||0)})${lv.aiming?' · [APUNTANDO]':S.combatSys.holstered?' · [ENFUNDADA]':''}`;
        const tw=ctx.measureText(txt).width+18;
        ctx.fillStyle='rgba(15,23,42,0.78)';ctx.fillRect(SW/2-tw/2,44,tw,20);
        ctx.fillStyle=lv.aiming?'#fbbf24':'#e2e8f0';ctx.fillText(txt,SW/2,58);
      }
      if(lv.lastActionT>tm&&lv.lastActionMsg){
        const mt=lv.lastActionMsg.slice(0,78);
        const tw2=ctx.measureText(mt).width+18;
        ctx.fillStyle='rgba(15,23,42,0.82)';ctx.fillRect(SW/2-tw2/2,68,tw2,20);
        ctx.fillStyle='#fda4af';ctx.fillText(mt,SW/2,82);
      }
      ctx.restore();
    }
  },

  // --- Interfaz de Armería, Licencias y Arsenal Personal ---
  openArmoryDlg(feedback='',counter=null){
    const cs=this.ensure();
    const open=this.isArmoryOpen();
    const lic=cs.license;
    const rows=Object.values(WEAPON_CATALOG).filter(w=>w.armoryEligible).map(w=>{
      const stk=cs.armory.stock[w.id]||0;
      return `<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(w.name)}</b> <small>(${w.caliber} · ${w.legalCat})</small></span><span>${stk>0?`$${w.price} · Stock: <b>${stk}</b>`:'<span style="color:#f43f5e">Agotado</span>'}</span></div>`;
    }).join('');
    const html=`<div class="card"><h4><span>🏛️ Armería Oficial Isla Cero</span><span>${open?'🟢 Abierta (09-18h)':'🔴 Cerrada'}</span></h4>`
      +`<div style="font-size:11.5px;margin-bottom:6px">Licencia civil: <b>${esc(lic.status.toUpperCase())}</b>${lic.status==='pending'?` (resolución día ${lic.reviewDay})`:lic.status==='approved'?` (vence día ${lic.expiresDay})`:''}</div>${rows}</div>`;
    const ops=[];
    const reason=!open?'Abre de 09:00 a 18:00.':!S.idDoc?'Obtén tu cédula en el Ayuntamiento.':
      lic.status!=='approved'?'Consulta o solicita tu licencia civil.':S.wanted?'Resuelve la alerta policial en Comisaría.':'';
    const purchase=result=>{this.openArmoryDlg(result.msg,counter);return ''};
    if(!reason)Object.values(WEAPON_CATALOG).filter(w=>w.armoryEligible).forEach(w=>{
      const stk=cs.armory.stock[w.id]||0;
      if(stk>0)ops.push([`🔫 Comprar ${w.name} ($${w.price} · stock ${stk})`,()=>purchase(this.buyFromArmory(w.id))]);
    });
    if(!reason)['22lr','9mm','38sp','12ga'].forEach(cal=>{
      ops.push([`📦 Munición ${cal} (stock propio: ${cs.ammoStock[cal]||0})`,()=>purchase(this.buyAmmoFromArmory(cal))]);
    });
    ops.push(['📋 Consultar / Tramitar Licencia Civil',()=>{this.openLicenseDlg();return ''}]);
    if(counter)ops.push(['Más opciones del mostrador',()=>{show(counter,'Servicios y objetos del mostrador');return ''}]);
    show({n:'🏛️ Armería Oficial Isla Cero',o:()=>ops},feedback||reason||`Saldo ${S.m} · Elige un modelo disponible o compra munición.`,html);
  },

  openLicenseDlg(){
    const cs=this.ensure();
    const lic=cs.license;
    const elig=this.checkLicenseEligibility();
    const html=`<div class="card"><h4><span>📋 Registro Civil de Licencias</span><span>${esc(lic.status.toUpperCase())}</span></h4>`
      +`<div style="font-size:11.5px">Estado: <b>${esc(lic.status)}</b>${lic.reason?`<br>Motivo: ${esc(lic.reason)}`:''}${lic.status==='pending'?`<br>Evaluación en curso hasta día <b>${lic.reviewDay}</b>.`:''}</div>`
      +(elig.reasons.length?`<div style="margin-top:6px;color:#fbbf24;font-size:11.5px">Requisitos pendientes:<br>• ${elig.reasons.map(esc).join('<br>• ')}</div>`:`<div style="margin-top:6px;color:#34d399;font-size:11.5px">✅ Cumples los requisitos preliminares.</div>`)+`</div>`;
    const ops=[];
    if(lic.status==='none'||lic.status==='rejected')ops.push(['📝 Solicitar Licencia Civil ($180 · espera 5 días)',()=>this.applyLicense('defensa_basica').msg]);
    ops.push(['📦 Ver mis armas y mantenimiento',()=>{this.openArsenalDlg();return ''}]);
    show({n:'📋 Licencias de Posesión y Uso',o:()=>ops},'Trámite regulado por la Comisaría Metropolitana de Isla Cero.',html);
  },

  openArsenalDlg(){
    const cs=this.ensure();
    const all=this.playerWeapons(true);
    const html=`<div class="card"><h4><span>🎒 Tu Arsenal y Almacenamiento</span><span>${all.length} arma(s)</span></h4>`
      +(all.length?all.map(w=>`<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(w.name)}</b> <small>[${esc(w.legalStatus)} · ${w.ammo}/${w.magCap} · ${w.condition}%]</small></span><span>${w.storedIn?`🏠 ${esc(w.storedIn)}`:cs.equippedUid===w.id?'✅ Equipada':'🎒 Contigo'}</span></div>`).join(''):'<div style="color:var(--mut)">No posees armas de fuego registradas ni clandestinas.</div>')+`</div>`;
    const ops=[];
    all.forEach(w=>{
      if(!w.storedIn){
        ops.push([cs.equippedUid===w.id?`📥 Guardar/Desequipar ${w.name}`:`🔫 Equipar ${w.name}`,()=>this.equipWeapon(cs.equippedUid===w.id?'':w.id).msg]);
        ops.push([`🛠️ Mantenimiento ${w.name} ($18)`,()=>this.maintainWeapon(w.id).msg]);
        ops.push([`🏠 Guardar en caja segura (vivienda)`,()=>this.storeWeaponInHome(w.id).msg]);
      }else{
        ops.push([`🔓 Retirar ${w.name} de ${w.storedIn}`,()=>this.retrieveWeaponFromHome(w.id).msg]);
      }
    });
    const cl=this.checkClandestineAccess();
    if(cl.unlocked){
      const offs=this.refreshClandestineOffers();
      offs.forEach(off=>{
        ops.push([`🕶️ Contacto callejero: ${off.name} ($${off.price} · ${off.legalStatus})`,()=>this.buyClandestine(off.id).msg]);
      });
    }
    ops.push(['🥊 Gimnasio de Boxeo · El Ring de Cero',()=>{this.openGymDlg();return ''}]);
    show({n:'🎒 Arsenal y Equipo Táctico',o:()=>ops},'Controles: F/J Puño izq (mantener carga) · G/K Puño der · S+golpe Bajo · V/L Guardia · C+Dir Esquiva · Q Empujón · U Finta · Esc Escapar · Espacio Disparar.',html);
  },

  openGymDlg(feedback=''){
    if(typeof STREET_FIGHT_ENGINE==='undefined')return;
    const g=STREET_FIGHT_ENGINE.ensureGym();
    const rankLabels={amateur:'Amateur',contender:'Contendiente',pro:'Profesional',coach:'Entrenador'};
    const html=`<div class="card"><h4><span>🥊 Gimnasio El Ring de Cero</span><span>Rango: ${rankLabels[g.rank]||g.rank}</span></h4>`
      +`<div style="font-size:11.5px;margin-bottom:6px">Estado: <b>${g.enrolled?'Inscrito':'No inscrito'}</b> · Récord: <b>${g.wins}V-${g.losses}D</b> (${g.koWins} KO) · Rep. Deportiva: <b>${g.sportRep}</b></div>`
      +`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;font-size:11px;margin-bottom:6px"><span>🫁 Resistencia: <b>${g.staminaSkill}</b></span><span>⚡ Velocidad: <b>${g.speedSkill}</b></span><span>🎯 Técnica: <b>${g.techniqueSkill}</b></span></div>`
      +`<div style="font-size:11px;color:var(--mut)">Torneos ganados: ${g.tournamentsWon.length?g.tournamentsWon.join(', '):'ninguno'} · Alumnos formados: ${g.coachStudentsTrained}</div></div>`;
    const ops=[];
    if(!g.enrolled){
      ops.push(['📝 Inscribirse en El Ring de Cero ($45)',()=>{const r=STREET_FIGHT_ENGINE.gymEnroll();this.openGymDlg(r.msg);return ''}]);
    }else{
      STREET_FIGHT_ENGINE.GYM_COACHES.forEach(c=>{
        ops.push([`🏋️ Entrenar con ${c.name} (${c.specialty} · $${c.cost})`,()=>{const r=STREET_FIGHT_ENGINE.gymTrain(c.id);this.openGymDlg(r.msg);return ''}]);
      });
      STREET_FIGHT_ENGINE.GYM_MOVES_UNLOCK.forEach(m=>{
        if(!g.unlockedMoves.includes(m.id)){
          ops.push([`📘 Aprender ${m.name} (Técnica ${m.reqTechnique} · $${m.cost})`,()=>{const r=STREET_FIGHT_ENGINE.gymUnlockMove(m.id);this.openGymDlg(r.msg);return ''}]);
        }
      });
      ops.push(['🥊 Sparring amistoso en el gimnasio',()=>{
        if(cur)closeDlg();
        const foe={n:'Compañero de Sparring',x:pl.x+2.1,z:pl.z,vis:1,combatProfile:'technical'};
        const r=this.engageLive(foe,{modality:'gym_spar',profileId:'technical',difficulty:0.95});
        toast(r.msg);return '';
      }]);
      STREET_FIGHT_ENGINE.GYM_TOURNAMENT_TIERS.forEach(t=>{
        ops.push([`🏆 ${t.name} vs ${t.foeName} (Cuota $${t.entryFee} · Premio $${t.prize})`,()=>{
          if(cur)closeDlg();
          const r=STREET_FIGHT_ENGINE.gymStartTournament(t.id);
          if(r.ok){this.live.active=true;this.live.target=r.session.enemy.actor}
          toast(r.msg);return '';
        }]);
      });
      if(g.rank==='coach'){
        ops.push(['🏅 Dar clase como entrenador (+$85)',()=>{const r=STREET_FIGHT_ENGINE.gymCoachSession();this.openGymDlg(r.msg);return ''}]);
      }
    }
    show({n:'🥊 Gimnasio El Ring de Cero',o:()=>ops},feedback||'Aprende técnica, compite en torneos deportivos y construye tu carrera en el boxeo de Isla Cero.',html);
  }
};

// Inicializar estado de armamento NPC al cargar el módulo
COMBAT.ensure();
if(typeof window!=='undefined')window.COMBAT=COMBAT;
