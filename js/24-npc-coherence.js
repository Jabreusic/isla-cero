// ISLA CERO — 24: COHERENCIA DE GÉNERO, APARIENCIA, NATACIÓN Y ESTADOS DE ANIMACIÓN DE NPC
// Corrige de raíz: (1) generación de rasgos físicos separada por identidad/género (cero barbas accidentales),
// (2) máquina de estados de agua/natación con detección geográfica real (cero natación en pavimento),
// (3) validación general de animaciones y persistencia de perfiles/estados

const NPC_HAIR_BY_GENDER={
  female:['long','long_wavy','bun','braids','afro','afro_puff','afro_big','short','cap','curly','curly_med','curly_long','ponytail','twintails','pixie','bob','sideswept','dreads','twists','cornrows','waves'],
  male:['short','bald','afro','afro_short','afro_big','buzz_coily','cap','mohawk','bun','fade','undercut','med','curly','curly_med','dreads','twists','cornrows','waves','sideswept','mullet']
};
const NPC_BEARD_MALE=['none','none','none','stubble','mustache','goatee','full','long'];
const NPC_OUTFIT_BY_GENDER={
  female:['dress','sundress','crop_top','blazer_fem','offshoulder','cardigan','corset_top','kimono','tracksuit','turtleneck','hoodie','suit','apron','hawaii','vest','linen','polo','windbreaker','blouse','striped','travelvest','floral','coat'],
  male:['hoodie','vest','suit','overalls','hawaii','chain','apron','linen','polo','leather','windbreaker','striped','travelvest','coat','workshirt','jersey','bomber','tracksuit','turtleneck','biker_vest']
};
const NPC_EYES=['normal','wide','narrow','sleepy','sparkle'];
const NPC_NOSES=['normal','small','round','broad','sharp'];
const NPC_MOUTHS=['normal','smile','soft','wide','freckles'];
const NPC_PANTS=['regular','jeans','chinos','cargo','joggers','shorts','skirt'];
const NPC_SHOES=['sneakers','boots','sandals','loafers'];
const NPC_ACCESSORIES=['none','none','glasses','shades','roundglasses','visor','studs','hoops','bandana','headband'];
const NPC_BUILDS=['delgado','medio','robusto','alto'];
const NPC_AGES=['joven','adulto','mayor'];
const NPC_FEMALE_RE=/\b(doña|tía|abuela|dra\.|enf\.|vendedora|secretaria|hostess|estilista|casera|vecina|rosa|carmen|mireya|lourdes|elena|clara|valeria|marisol|sarah|salcedo|milagros|renata|magaly|mela|lucía|karla|elsa|sofi|sofía|carla|nati|kenia|maya|luna|raysa|camila|nena|ñeña|chela)\b/i;

const NPC_SWIM_STATES=['en_tierra','acercandose_agua','entrando_agua','nadando','acercandose_orilla','saliendo_agua','transicion_caminar','caminando'];

function npcDetRng(seed){
  let s=(Math.imul(seed|0,2654435761)>>>0)||1;
  return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
}

const NPC_COH={
  ensure(){
    if(!S.npcProfiles)S.npcProfiles={};
    if(!S.npcStates)S.npcStates={};
    return S.npcProfiles;
  },

  inferGender(name,seed){
    if(name&&NPC_FEMALE_RE.test(String(name)))return 'female';
    if(name&&/\b(don|sr\.|ing\.|prof\.|lic\.|capataz|estibador|camionero|mecánico|inspector|coquero|mesero|sargento|barbero|chef|pescador|guardia|decano|chino|mikey|yeyo|pancho|nando|luis|junior|flaco|pelao|tito|félix|rubén|nico|ramón|beto|jairo|méndez|braulio|cheo|kiko|papo|hans|ricky|sammy|ortiz|gato|valdés|wilkin|brayan|chucho|eddy|júnior|marcos|ernesto|braulio|yandel|carlos|diego|jey|kobe|pivot|polo|marco|chulo|morales|mateo|leo|pablo|andrés)\b/i.test(String(name)))return 'male';
    return ((seed||0)%2===0)?'female':'male';
  },

  // Genera un perfil separado por identidad, físico, rostro, cabello, vello facial y vestimenta
  generateAppearance(seed,opts){
    const o=opts||{},r=npcDetRng(seed||1);
    const pick=arr=>arr[Math.floor(r()*arr.length)];
    const gender=o.gender||this.inferGender(o.name,seed);
    const hairs=NPC_HAIR_BY_GENDER[gender]||NPC_HAIR_BY_GENDER.male;
    const outfits=NPC_OUTFIT_BY_GENDER[gender]||NPC_OUTFIT_BY_GENDER.male;
    const skPool=typeof SKN!=='undefined'?SKN:['#f1c27d','#e0ac69','#c68642','#8d5524','#5c3a1e','#ffdbac'];
    const hcPool=typeof HC!=='undefined'?HC:['#1a1410','#4a2c17','#c9a227','#9b2c1a','#bdbdbd'];
    const ptPool=typeof PNT!=='undefined'?PNT:['#2b3a55','#1f2937','#4a3728','#3d5a80','#5c4742'];
    const shPool=typeof SHOE!=='undefined'?SHOE:['#f8fafc','#1e293b','#e63946','#f4a261','#457b9d'];

    const prof={
      gender,
      build:pick(NPC_BUILDS),
      age:pick(NPC_AGES),
      sk:pick(skPool),
      pe:Math.floor(r()*3),
      hs:pick(hairs),
      hc:pick(hcPool),
      bd:gender==='female'?'none':pick(NPC_BEARD_MALE),
      ot:pick(outfits),
      pt:pick(ptPool),
      sh:pick(shPool),
      eye:pick(NPC_EYES),nose:pick(NPC_NOSES),mouth:pick(NPC_MOUTHS),
      pants:pick(NPC_PANTS),shoes:pick(NPC_SHOES),
      ac:pick(NPC_ACCESSORIES),
      atypical:!!o.allowAtypical
    };
    return this.validateAppearance(prof,!!o.allowAtypical);
  },

  // Validación estricta de coherencia antes de confirmar cualquier perfil (corrige errores accidentales)
  validateAppearance(prof,allowAtypical){
    if(!prof)return this.generateAppearance(1);
    const p=Object.assign({},prof);
    if(p.gender!=='female'&&p.gender!=='male')p.gender='male';
    // Regla clave: en perfiles femeninos convencionales, nunca permitir barba/bigote accidental
    if(p.gender==='female'&&!allowAtypical&&!p.atypical){
      p.bd='none';
      if(p.hs==='bald'||p.hs==='mohawk')p.hs='short';
    }
    if(!p.bd)p.bd='none';
    if(!p.hs)p.hs=p.gender==='female'?'long':'short';
    if(!p.sk)p.sk='#c68642';
    if(!p.hc)p.hc='#1a1410';
    if(!p.pt)p.pt='#2b3a55';
    if(!p.sh)p.sh='#1e293b';
    if(!NPC_EYES.includes(p.eye))p.eye=NPC_EYES[Math.abs((p.sk||'').length+(p.hs||'').length)%NPC_EYES.length];
    if(!NPC_NOSES.includes(p.nose))p.nose=NPC_NOSES[Math.abs((p.hc||'').length+(p.ot||'').length)%NPC_NOSES.length];
    if(!NPC_MOUTHS.includes(p.mouth))p.mouth='normal';
    if(!NPC_PANTS.includes(p.pants))p.pants='regular';
    if(!NPC_SHOES.includes(p.shoes))p.shoes='sneakers';
    return p;
  },

  // Obtiene o persiste el perfil coherente para un NPC identificado por (k, name)
  resolveNpcLook(k,name,baseLo){
    this.ensure();
    const key=String(k);
    if(S.npcProfiles[key])return S.npcProfiles[key]=this.validateAppearance(S.npcProfiles[key],S.npcProfiles[key].atypical);
    const gender=this.inferGender(name,k);
    let prof;
    if(baseLo){
      prof=this.validateAppearance(Object.assign({gender,build:'medio',age:'adulto'},baseLo),false);
    }else{
      prof=this.generateAppearance(k,{name,gender});
    }
    S.npcProfiles[key]=prof;
    return prof;
  },

  // ---------- Detección Geográfica Real de Agua (mar de Costa Dorada y Bahía Esmeralda) ----------
  isWaterZone(x,z){
    // El mar real de Isla Cero está únicamente en x >= 102.0 a lo largo de la costa (-196..-32)
    // Nunca en calles, aceras, interiores, estacionamientos o distritos urbanos
    if(typeof upFloor!=='undefined'&&upFloor)return false;
    return x>=102.0&&z>=-196&&z<=-32;
  },

  isShoreZone(x,z){
    return x>=98.5&&x<102.0&&z>=-196&&z<=-32;
  },

  // ---------- Máquina de Estados de Natación y Validación General de Animaciones ----------
  updateNpcState(npc){
    if(!npc||npc.t==='dog')return;
    const x=typeof npc.px==='number'?npc.px:(typeof npc.x==='number'?npc.x:0);
    const z=typeof npc.pz==='number'?npc.pz:(typeof npc.z==='number'?npc.z:0);
    const inWater=this.isWaterZone(x,z);
    const onShore=this.isShoreZone(x,z);
    const prevSwim=npc.swimState||'en_tierra';

    // 1. Máquina de estados de natación (8 estados coherentes)
    if(inWater){
      if(prevSwim==='en_tierra'||prevSwim==='caminando'||prevSwim==='acercandose_agua'){
        npc.swimState='entrando_agua';
      }else{
        npc.swimState='nadando';
      }
      npc.t='swim';
      npc.activityState='nadando';
      npc.contextWear='swimwear';
    }else{
      // Fuera del agua: NUNCA permitir animación ni locomoción de natación en tierra/pavimento!
      if(prevSwim==='nadando'||prevSwim==='entrando_agua'||npc.t==='swim'){
        npc.swimState=onShore?'saliendo_agua':'transicion_caminar';
        npc.t='stand';
        npc.activityState='caminando';
        npc.contextWear='casual';
      }else if(prevSwim==='saliendo_agua'){
        npc.swimState='transicion_caminar';
        npc.t='stand';
        npc.activityState='caminando';
      }else if(prevSwim==='transicion_caminar'){
        npc.swimState='caminando';
        npc.t='stand';
        npc.activityState='caminando';
      }else{
        npc.swimState=npc.mv?'caminando':'en_tierra';
      }
    }

    // 2. Validación general de animaciones incompatibles
    // Nunca caminar mientras está sentado ni mantener animaciones estacionarias al desplazarse
    if(npc.t==='sit'&&npc.mv){
      npc.t='stand';
      npc.activityState='caminando';
    }
    if(!inWater&&npc.aa==='swim'){
      npc.aa='';
      npc.at=0;
    }
    if(npc.mv&&typeof cancelStationaryAnim==='function'){
      cancelStationaryAnim(npc);
    }
    // Actualizar actividad coherente si está en tierra
    if(!inWater&&npc.t!=='swim'){
      if(npc.t==='sit')npc.activityState='sentado';
      else if(npc.clerk)npc.activityState='trabajando';
      else if(npc.mv)npc.activityState='caminando';
      else npc.activityState='descansando';
    }

    // Persistir estado para recuperar coherencia al guardar/cargar
    if(npc.n){
      this.ensure();
      S.npcStates[npc.n]={t:npc.t,swimState:npc.swimState,activityState:npc.activityState,x:+(x||0).toFixed(1),z:+(z||0).toFixed(1)};
    }
  },

  // Validar todos los NPC existentes tras cargar partida
  syncAllNpcs(){
    if(typeof AM!=='undefined'){
      AM.forEach(a=>{
        if(a&&a.t!=='dog'){
          this.resolveNpcLook(a.k,a.n,typeof LO!=='undefined'?LO[a.k]:null);
          this.updateNpcState(a);
        }
      });
    }
    if(typeof NP!=='undefined'){
      NP.forEach(n=>{
        if(n){
          this.resolveNpcLook(n.k,n.n,typeof LO!=='undefined'?LO[n.k]:null);
          this.updateNpcState(n);
        }
      });
    }
  }
};

NPC_COH.syncAllNpcs();
