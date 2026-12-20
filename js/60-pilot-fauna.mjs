import * as THREE from '../vendor/three/package/build/three.module.js';
import {compileStaticMeshes} from './60-pilot-3d-model-compiler.mjs?v=3';

const oval=new THREE.SphereGeometry(1,8,6);
const point=new THREE.ConeGeometry(1,1,6);

// Local +X faces forward. The foot plane stays at y=0 even when resting.
export function createFauna(a,material){
  const root=new THREE.Group(),legs=[],wings=[];
  const bird=['ave','gallo'].includes(a.species),crab=a.species==='cangrejo';
  const goat=a.species==='chivo',cat=a.species==='gato',lizard=a.species==='iguana';
  const coat=a.c||'#ae794d',accent=a.accent||'#f0ce99',dark='#231e1e';
  function part(x,y,z,w,h,d,color,shape=oval){
    const m=new THREE.Mesh(shape,material(color));
    m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);
    return m;
  }
  const foot=crab?.09:lizard?.12:bird?.21:goat?.36:.26;
  const y=foot+(crab||lizard?.07:.14);
  part(0,y,0,crab?.29:.39,crab?.105:lizard?.12:.21,crab?.32:.18,coat);
  const face=bird?.29:goat?.43:.4,eyeY=y+(bird||goat?.32:lizard?.075:.16);
  if(!crab){
    part(face,eyeY-.025,0,.18,lizard?.12:.18,.16,coat);
    part(face+.15,eyeY-.065,0,cat?.07:.13,.07,.095,bird?'#ffa526':accent);
    if(!bird&&!lizard)part(face+(cat?.2:.255),eyeY-.04,0,.04,.04,.055,dark);
    if(goat||bird)part(.25,y+.15,0,.13,.23,.135,coat).rotation.z=-.38;
    if(a.species==='gallo')part(face,eyeY+.17,0,.095,.1,.042,'#d83221');
    if(a.collar)part(.31,y+.06,0,.065,.175,.18,a.collar.c||a.collar.color||'#ce2727');
  }
  for(const side of [-1,1]){
    part(crab?.19:face+.12,eyeY,side*.107,.034,.037,.034,dark);
    if(crab)part(.29,.18,side*.34,.13,.1,.085,accent);
    else if(bird)wings.push(part(0,y,side*.16,.26,.12,.072,accent));
    else if(!lizard){
      part(face-.065,eyeY+(cat?.15:.015),side*.135,.079,cat?.19:.145,.065,accent,cat?point:oval);
      if(goat)part(face-.08,eyeY+.22,side*.085,.05,.22,.05,'#c6aa83',point).rotation.z=.38;
    }
    for(const x of crab?[-.18,-.06,.06,.18]:bird?[0]:[-.24,.24]){
      const leg=part(x,foot*.62,side*(crab?.31:.115),bird?.027:.056,foot*.62,crab?.19:.054,bird?'#dd9131':coat);
      legs.push({leg,x,side});
    }
  }
  const tail=crab?null:part(-.46,y+(lizard?0:.1),0,lizard?.42:.23,.06,.067,accent);
  if(tail)tail.rotation.z=lizard?0:cat?-.96:-.49;
  const animated=new Set([...wings,...legs.map(entry=>entry.leg)]);
  if(tail)animated.add(tail);
  compileStaticMeshes(root,mesh=>animated.has(mesh));
  let lastX=a.x,lastZ=a.z;
  root.rotation.y=a.fx<0?Math.PI:0;
  return {root,update(now,flight){
    const dx=a.x-lastX,dz=a.z-lastZ;
    if(Math.hypot(dx,dz)>.002){
      root.rotation.y=Math.atan2(-dz,dx);
      lastX=a.x;lastZ=a.z;
    }
    const size=a.size||1;
    root.scale.set(size,size*(a.state==='sleep'?.53:a.state==='rest'?.8:1),size);
    const stride=a.mv&&!flight?Math.sin(now*.013)*.075:0;
    for(const {leg,x,side} of legs)leg.position.x=x+stride*side*(x<0?-1:1);
    wings.forEach((wing,i)=>{
      const sign=i?1:-1;
      wing.scale.z=flight?.31:.072;
      wing.position.z=sign*(flight?.37:.16);
      wing.rotation.x=flight?sign*Math.sin(now*.019)*.65:0;
    });
    if(tail)tail.rotation.y=Math.sin(now*.007)*(a.mv?.32:.09);
  }};
}
