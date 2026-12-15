// Sedán de cliente en el elevador de Chino: una variante por etapa de reparación.
(function(models){
  const faces=(front,side=front,top=front)=>({front,back:front,left:side,right:side,top,bottom:'#17202a'});
  const piece=(id,x,y,z,w,h,d,color,layer=0)=>({id,name:id,position:{x,y,z},size:{x:w,y:h,z:d},faces:color,layer});
  const body=faces('@body','@body-dark','@body-light');
  const metal=faces('#64748b','#475569','#94a3b8');
  const dark=faces('#1e293b','#0f172a','#334155');
  const glass=faces('#83bdd4','#5795b3','#c7e7f1');
  const energy=faces('#67e8f9','#0891b2','#a5f3fc');
  for(let stage=0;stage<6;stage++){
    const p=[
      piece('lift-platform',0,.07,0,2.9,.14,1.4,dark),
      piece('lift-left-rail',0,.24,-.62,2.65,.18,.12,metal),
      piece('lift-right-rail',0,.24,.62,2.65,.18,.12,metal),
      piece('chassis',0,.53,0,2.68,.22,1.2,dark),
      piece('body-shell',-.18,.83,0,2.28,.43,1.23,body,1),
      piece('front-bumper',1.39,.67,0,.11,.18,1.18,metal,2),
      piece('rear-bumper',-1.39,.67,0,.11,.18,1.18,metal,2),
      piece('cabin',-.35,1.28,0,1.28,.46,1.04,glass,2),
      piece('roof',-.36,1.54,0,1.16,.1,1.06,body,3),
      piece('windshield',.37,1.29,0,.07,.37,.92,glass,3),
      piece('rear-window',-1.03,1.25,0,.07,.34,.86,glass,3),
      piece('engine-bay',.96,1.04,0,.77,.13,1.01,dark,2),
      piece('engine-block',.99,1.19,0,.43,.22,.45,stage>=2?metal:faces('#57534e','#44403c','#78716c'),3),
      piece('radiator',1.25,1.12,0,.1,.3,.72,stage>=2?metal:faces('#7f1d1d','#450a0a'),3),
      piece('front-grille',1.43,.85,0,.06,.19,.57,dark,3)
    ];
    for(const side of[-1,1]){
      const z=side*.52;
      p.push(piece(`side-window-${side}`,-.43,1.29,side*.545,.72,.29,.035,glass,4));
      p.push(piece(`door-handle-${side}`,-.29,.94,side*.635,.19,.045,.045,metal,4));
      p.push(piece(`headlamp-${side}`,1.39,.91,side*.43,.08,.13,.22,faces('#fff4b1'),4));
      p.push(piece(`taillamp-${side}`,-1.37,.91,side*.43,.08,.13,.22,faces('#ef4444'),4));
      p.push(piece(`brake-assembly-${side}`,.48,.49,z,.27,.17,.15,stage>=3?metal:faces('#7f1d1d'),2));
      p.push(piece(`hover-pod-front-${side}`,.87,.38,z,.34,.18,.22,dark,2));
      p.push(piece(`hover-pod-rear-${side}`,-.91,.38,z,.34,.18,.22,dark,2));
      p.push(piece(`emitter-front-${side}`,.87,.37,side*.65,.3,.09,.045,stage>=5?energy:dark,3));
      p.push(piece(`emitter-rear-${side}`,-.91,.37,side*.65,.3,.09,.045,stage>=5?energy:dark,3));
    }
    if(stage<5){
      p.push(piece('raised-hood',1.35,1.43,0,.13,.78,1.04,body,4));
      p.push(piece('hood-hinge',1.25,1.08,0,.08,.14,.83,metal,4));
    }else p.push(piece('closed-hood',.99,1.13,0,.83,.16,1.11,body,4));
    if(stage>=4)p.push(piece('battery',.68,1.19,-.34,.22,.21,.2,faces('#22c55e','#166534','#86efac'),4));
    if(stage>=5)p.push(piece('emitter-controller',-.13,.52,0,.3,.12,.38,energy,3));
    if(stage<5)p.push(piece('loose-front-panel',1.61,.15,-.36,.34,.07,.44,metal,1));
    models[`furniture:chino-repair-${stage}`]={bounds:{x:2.9,y:1.95,z:1.4},parts:p};
  }
})(window.ISLA_MODEL_DATA.models);
