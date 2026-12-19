import * as THREE from '../vendor/three/package/build/three.module.js';

// The origin is the grip. Panel seams and ribs use the same curved profile.
export function createUmbrella(){
  const root=new THREE.Group();
  root.name='Paraguas plegable';
  const steel=new THREE.MeshPhongMaterial({color:0x425266,shininess:80});
  const grip=new THREE.MeshPhongMaterial({color:0xe89331});
  const mesh=(geometry,material,y=0)=>{
    const m=new THREE.Mesh(geometry,material);
    m.position.y=y;root.add(m);
    return m;
  };
  mesh(new THREE.CylinderGeometry(.011,.011,1.23,10),steel,.595);
  mesh(new THREE.CylinderGeometry(.025,.025,.23,10),grip);
  const hook=mesh(new THREE.TorusGeometry(.055,.018,7,14,Math.PI),grip,-.11);
  hook.rotation.z=Math.PI;hook.position.x=.055;
  mesh(new THREE.SphereGeometry(.029,10,6),steel,1.215);
  const positions=[],colors=[],ribs=[];
  const tones=[new THREE.Color('#1079bc'),new THREE.Color('#49c5db')];
  const point=(sector,u,t)=>{
    const a=(sector+u)*Math.PI/4;
    const r=t*.82;
    return [r*Math.cos(a),1.18-.32*t*t+.048*Math.sin(u*Math.PI)*t*t*t,r*Math.sin(a)];
  };
  for(let i=0;i<8;i++){
    for(let j=0;j<6;j++){
      const t=j/6,s=(j+1)/6;
      ribs.push(...point(i,0,t),...point(i,0,s));
      for(let k=0;k<5;k++){
        const u=k/5,v=(k+1)/5;
        const a=point(i,u,t),b=point(i,v,t),c=point(i,v,s),d=point(i,u,s);
        for(const p of j?[a,b,c,a,c,d]:[a,c,d]){
          positions.push(...p);colors.push(...tones[i%2].toArray());
        }
      }
    }
    ribs.push(0,.71,0,...point(i,0,.56));
  }
  const cloth=new THREE.BufferGeometry();
  cloth.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  cloth.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  cloth.computeVertexNormals();
  mesh(cloth,new THREE.MeshPhongMaterial({vertexColors:true,side:THREE.DoubleSide,shininess:24}));
  const frame=new THREE.BufferGeometry();
  frame.setAttribute('position',new THREE.Float32BufferAttribute(ribs,3));
  root.add(new THREE.LineSegments(frame,new THREE.LineBasicMaterial({color:0x24374a})));
  return root;
}

export function positionUmbrella(root,player,ground,yaw,protagonist){
  const hand=protagonist?.anchors.objects.rightHand;
  if(hand){
    hand.getWorldPosition(root.position);
    yaw=protagonist.root.rotation.y;
  }else{
    root.position.set(player.x+.25*Math.cos(yaw)+.12*Math.sin(yaw),ground+1.02,
      player.z-.25*Math.sin(yaw)+.12*Math.cos(yaw));
  }
  // Lean the canopy towards the head without moving the handle out of the hand.
  root.rotation.set(-.15,yaw,.12,'YXZ');
  root.scale.y=Math.max(1,(ground+2.18-root.position.y)/1.16);
}
