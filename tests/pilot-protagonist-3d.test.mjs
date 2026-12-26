import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {createCartoonProtagonist,createProtagonistLab} from '../js/61-pilot-protagonist.mjs';
import {createProtagonistStudio} from '../js/61-pilot-protagonist-studio.mjs';

test('the isolated protagonist has a smooth, outlined three-dimensional hierarchy',()=>{
  const actor=createCartoonProtagonist(THREE);
  const box=new THREE.Box3().setFromObject(actor.root);
  const size=box.getSize(new THREE.Vector3());
  let meshCount=0,outlineCount=0,toonCount=0;
  actor.root.traverse(object=>{
    if(!object.isMesh)return;
    meshCount++;
    if(object.userData.isOutline)outlineCount++;
    if(object.material.isMeshToonMaterial)toonCount++;
  });

  assert.equal(actor.root.userData.prototypeOnly,true);
  assert.ok(size.y>3&&size.y<3.6,'the sculpted figure should remain near the reference height');
  assert.ok(meshCount>45,'the face and clothing should be modeled as distinct parts');
  assert.ok(outlineCount>20,'the model should retain an adjustable silhouette hull');
  assert.ok(toonCount>20,'the default finish should use toon materials');
  actor.dispose();
});

test('expressions, animation, independent face controls, and colors can be switched at runtime',()=>{
  const actor=createCartoonProtagonist(THREE);
  const scene=new THREE.Scene();
  scene.add(actor.root);
  for(const name of ['neutral','happy','annoyed','sad','surprised','scared','tired','talking'])
    actor.setExpression(name);
  for(const name of ['idle','walk','run','turn','sit','jump','talk','wave'])
    actor.setAnimation(name);
  actor.setFaceControl('eye',1.2);
  actor.setFaceControl('pupil',-.5);
  actor.setFaceControl('lids',.4);
  actor.setFaceControl('brows',.3);
  actor.setFaceControl('mouth',-.2);
  actor.setColor('shirt','#2563eb');
  actor.setToonEnabled(false);
  actor.setOutlineWidth(.075);
  actor.setRotation(Math.PI/2);
  actor.update({x:4,z:6,heading:1},1/30,3);

  assert.equal(actor.expression,'talking');
  assert.equal(actor.animation,'wave');
  assert.equal(actor.colors.shirt,'#2563eb');
  assert.deepEqual(actor.faceControls,{eye:1.2,pupil:-.5,lids:.4,brows:.3,mouth:-.2});
  assert.ok(Math.abs(actor.outlineWidth-.075)<1e-9);
  assert.equal(actor.root.position.x,4);
  assert.equal(actor.root.position.z,6);
  assert.ok(actor.root.rotation.y!==0);
  const leftEye=actor.root.getObjectByName('eye-left');
  const startingEyeYaw=leftEye.rotation.y;
  actor.update({x:4,z:6,cameraYaw:-.8},.1,3.2);
  assert.ok(leftEye.rotation.y<startingEyeYaw,'the near eye should follow the camera around the face');
  assert.throws(()=>actor.setExpression('angry'),RangeError);
  assert.throws(()=>actor.setColor('shirt','blue'),TypeError);
  actor.dispose();
  assert.equal(actor.root.parent,null);
});

test('natural blinking closes the eyes briefly, then restores the selected expression',()=>{
  const actor=createCartoonProtagonist(THREE);
  const leftEye=actor.root.getObjectByName('eye-left');
  actor.update({x:0,z:0},1/30,2.18);
  assert.ok(leftEye.scale.y<.1,'the blink should close the eye at its midpoint');
  actor.update({x:0,z:0},1/30,2.27);
  assert.equal(leftEye.scale.y,1,'the eye should reopen after the blink');
  actor.dispose();
});

test('eye highlights follow the pupil and the hood fold follows the selected shirt color',()=>{
  const actor=createCartoonProtagonist(THREE);
  const pupil=actor.root.getObjectByName('independent-pupil');
  const highlight=pupil.getObjectByName('pupil-highlight-main');
  const before=highlight.getWorldPosition(new THREE.Vector3());
  actor.setFaceControl('pupil',1);
  const after=highlight.getWorldPosition(new THREE.Vector3());
  assert.ok(after.x>before.x+.04);

  actor.setColor('shirt','#2563eb');
  const fold=actor.root.getObjectByName('hood-back-fold');
  assert.equal(fold.userData.mainMesh.material.color.getHexString(),'1d4db7');
  actor.dispose();
});

test('the base body stays intact while each outfit piece is removed and restored',()=>{
  const actor=createCartoonProtagonist(THREE);
  const baseTorso=actor.root.getObjectByName('base-skin-torso');
  const baseFoot=actor.root.getObjectByName('base-foot');
  const shorts=actor.root.getObjectByName('base-shorts-waist');
  for(const [piece,part] of [
    ['hair','voluminous-independent-hair'],
    ['hoodie','rounded-blue-hoodie'],
    ['pants','pant-upper'],
    ['shoes','rounded-black-sneaker']
  ]){
    actor.setPieceVisible(piece,false);
    assert.equal(actor.root.getObjectByName(part).visible,false);
    assert.equal(actor.visiblePieces[piece],false);
    actor.setPieceVisible(piece,true);
    assert.equal(actor.visiblePieces[piece],true);
  }
  actor.setPieceVisible('pants',false);
  assert.equal(shorts.visible,true);
  actor.setPieceVisible('hoodie',false);
  assert.equal(baseTorso.visible,true);
  actor.setPieceVisible('shoes',false);
  assert.equal(baseFoot.visible,true);
  assert.throws(()=>actor.setPieceVisible('hat',false),RangeError);
  actor.dispose();
});

test('studio pose follows the measured head and arm span proportions',()=>{
  const actor=createCartoonProtagonist(THREE);
  actor.setAnimation('tpose');
  actor.update({x:0,z:0},.1,0);
  const whole=new THREE.Box3().setFromObject(actor.root);
  const head=new THREE.Box3().setFromObject(actor.root.getObjectByName('warm-brown-face'));
  const height=whole.max.y-whole.min.y;
  assert.ok((head.max.y-head.min.y)/height>.36);
  assert.ok((head.max.y-head.min.y)/height<.4);
  assert.ok((whole.max.x-whole.min.x)/height>.72);
  assert.ok((whole.max.x-whole.min.x)/height<.8);
  assert.ok(whole.min.y>=0&&whole.min.y<.12);
  assert.ok(actor.anchors.arms[0].rotation.z<-.9);
  assert.ok(actor.anchors.arms[1].rotation.z>.9);
  actor.setViewport(1920,1080);
  actor.setOutlineWidth(.04);
  const outline=actor.root.getObjectByName('warm-brown-face').children[0];
  assert.ok(Math.abs(outline.material.uniforms.uWidth.value-6.4)<1e-8);
  assert.equal(outline.material.uniforms.uViewport.value.x,1920);
  actor.dispose();
});

test('orthographic studio render restores the live actor to the game scene',()=>{
  const previousDocument=globalThis.document;
  globalThis.document={
    createElement:()=>({style:{},appendChild(){},remove(){}}),
    body:{appendChild(){}}
  };
  try{
    const gameScene=new THREE.Scene();
    const actor=createCartoonProtagonist(THREE);
    gameScene.add(actor.root);
    actor.root.position.set(4,0,7);
    let rendered=false;
    const renderer={render(scene,camera){
      rendered=true;
      assert.equal(camera.isOrthographicCamera,true);
      assert.equal(actor.root.parent,scene);
      assert.equal(actor.animation,'tpose');
    }};
    const studio=createProtagonistStudio(THREE,{renderer,gameScene,actor});
    studio.setActive(true);
    studio.setMode('silhouette');
    studio.render(1280,720,0);
    assert.equal(rendered,true);
    assert.equal(actor.root.parent,gameScene);
    assert.equal(actor.root.position.x,4);
    assert.equal(actor.root.position.z,7);
    assert.equal(actor.animation,'idle');
    studio.dispose();
    actor.dispose();
  }finally{
    globalThis.document=previousDocument;
  }
});

test('art comparison controls can be created without changing the game actor',()=>{
  const previousDocument=globalThis.document;
  const element=()=>({style:{},children:[],append(...children){this.children.push(...children)},
    appendChild(child){this.children.push(child)},setAttribute(){},addEventListener(){}});
  globalThis.document={createElement:tag=>Object.assign(element(),{tag}),
    body:element(),addEventListener(){}};
  try{
    const actor=createCartoonProtagonist(THREE);
    const studio={active:false,setActive(value){this.active=value},setReference(){},
      setMode(){},setPose(){},setYaw(){},setOpacity(){},setReferenceTransform(){}};
    const nativeModes=[];
    const lab=createProtagonistLab({actor,studio,onToggle(){},onOrbit(){return false},
      onZoom(){},onLighting(){},onAnimation(){},onBenchmark(){return''},
      onFlatMode(value){nativeModes.push(value);actor.setFlat2DMode(value)}});
    lab.setActive(true);
    lab.setOpen(true);
    assert.equal(lab.isOpen,true);
    assert.equal(actor.animation,'idle');
    const nodes=[];
    const collect=node=>{nodes.push(node);for(const child of node.children||[])collect(child)};
    collect(lab.panel);
    const headRow=nodes.find(node=>node.tag==='label'
      &&node.children?.[0]?.textContent==='Anchura cabeza');
    const headSlider=headRow.children[1];
    headSlider.value='1.12';headSlider.oninput();
    assert.equal(actor.exportArtData().params.headWidth,1.12);
    const nativeButton=nodes.find(node=>node.tag==='button'
      &&node.textContent==='Probar geometría nativa 2D');
    nativeButton.onclick();
    assert.deepEqual(nativeModes,[true]);
    assert.equal(actor.flat2D,true);
    assert.equal(nativeButton.textContent,'Volver al sprite 2D original');
    nativeButton.onclick();
    assert.deepEqual(nativeModes,[true,false]);
    assert.equal(actor.flat2D,false);
    nodes.find(node=>node.textContent==='Mostrar JSON').onclick();
    const jsonBox=nodes.find(node=>node.tag==='textarea');
    assert.equal(JSON.parse(jsonBox.value).params.headWidth,1.12);
    nodes.find(node=>node.textContent==='Cargar tu propuesta').onclick();
    const proposal=actor.exportArtData();
    assert.equal(proposal.params.headWidth,.87);
    assert.equal(proposal.params.baseTorsoWidth,.55);
    assert.equal(proposal.params.neckLength,.085);
    assert.equal(proposal.params.shoulderWidth,1.01);
    assert.equal(proposal.params.rightEarZ,-.18);
    assert.equal(proposal.params.pocketHeight,1.36);
    assert.equal(proposal.colors.hair,'#262626');
    assert.equal(proposal.faceControls.eye,.86);
    assert.equal(proposal.faceControls.brows,.1);
    assert.equal(proposal.visiblePieces.hoodie,true);
    lab.setActive(false);
    assert.equal(studio.active,false);
    actor.dispose();
  }finally{
    globalThis.document=previousDocument;
  }
});

test('art editor data survives JSON export and rejects invalid edits atomically',()=>{
  const actor=createCartoonProtagonist(THREE);
  actor.setArtParameter('headWidth',1.14);
  actor.setArtParameter('legLength',1.1);
  actor.setArtParameter('pocketWidth',1.25);
  actor.setColor('shirt','#2479d2');
  actor.setPieceVisible('hair',false);
  const json=JSON.stringify(actor.exportArtData());
  const restored=createCartoonProtagonist(THREE);
  restored.importArtData(json);
  assert.deepEqual(restored.exportArtData(),actor.exportArtData());
  assert.ok(restored.anchors.head.parent.scale.x>.96);
  const before=restored.exportArtData();
  const invalid=JSON.parse(json);
  invalid.params.legLength=4;
  assert.throws(()=>restored.importArtData(invalid),RangeError);
  assert.deepEqual(restored.exportArtData(),before);
  restored.resetArtData();
  assert.equal(restored.exportArtData().params.headWidth,1);
  restored.dispose();
  actor.dispose();
});

test('body proportions reshape independent leg segments without moving the shoes off the floor',()=>{
  const actor=createCartoonProtagonist(THREE);
  const sole=actor.root.getObjectByName('white-sneaker-sole');
  const first=actor.getProportions();
  const firstBox=new THREE.Box3().setFromObject(sole);
  actor.setArtParameter('thighLength',1.25);
  actor.setArtParameter('shinLength',.8);
  actor.setArtParameter('baseTorsoWidth',1.2);
  actor.setArtParameter('handSize',1.3);
  const afterBox=new THREE.Box3().setFromObject(sole);
  const after=actor.getProportions();
  assert.ok(Math.abs(afterBox.min.y-firstBox.min.y)<.01);
  assert.notEqual(after.height,first.height);
  assert.equal(actor.root.getObjectByName('base-skin-torso').scale.x,.43*1.2);
  assert.equal(actor.exportArtData().params.handSize,1.3);
  const older=actor.exportArtData();
  delete older.params.thighLength;
  delete older.params.baseTorsoWidth;
  actor.importArtData(older);
  assert.equal(actor.exportArtData().params.thighLength,1);
  assert.equal(actor.exportArtData().params.baseTorsoWidth,1);
  actor.dispose();
});

test('eyebrows remain horizontal and ears and neck can be positioned independently',()=>{
  const actor=createCartoonProtagonist(THREE);
  const brow=actor.root.getObjectByName('independent-eyebrow');
  const bounds=new THREE.Box3().setFromObject(brow);
  const size=bounds.getSize(new THREE.Vector3());
  assert.ok(size.x>size.y*1.5);
  const left=actor.root.getObjectByName('left-ear');
  const right=actor.root.getObjectByName('right-ear');
  actor.setArtParameter('leftEarY',.2);
  actor.setArtParameter('rightEarX',.8);
  actor.setArtParameter('earSize',0);
  assert.equal(left.position.y,.2);
  assert.equal(right.position.x,.8);
  assert.equal(left.scale.x,0);
  actor.setArtParameter('neckLength',.25);
  assert.ok(actor.root.getObjectByName('base-neck').position.y>.61);
  actor.setArtParameter('chestWidth',1.3);
  assert.equal(actor.exportArtData().params.chestWidth,1.3);
  actor.dispose();
});

test('native 2D mode keeps a flat silhouette and supports front, side, and back views',()=>{
  const actor=createCartoonProtagonist(THREE);
  actor.setFlat2DMode(true);
  actor.setViewOrientation('front');
  actor.update({x:2,z:3,heading:.4,cameraYaw:0},1/30,1);
  assert.equal(actor.flat2D,true);
  assert.equal(actor.orientation,'front');
  assert.equal(actor.root.scale.z,.025);
  assert.equal(actor.root.position.x,2);
  assert.equal(actor.root.position.z,3);
  assert.equal(actor.root.getObjectByName('eye-left').visible,true);
  assert.equal(actor.root.getObjectByName('eye-right').visible,true);

  actor.setViewOrientation('side');
  actor.update({x:2,z:3,cameraYaw:1},1/30,1.1);
  assert.equal(actor.orientation,'side');
  assert.equal(actor.root.getObjectByName('eye-left').visible,false);
  assert.equal(actor.root.getObjectByName('eye-right').visible,true);
  assert.equal(actor.root.scale.x,.52);
  assert.ok(Math.abs(actor.anchors.body.rotation.y-Math.PI/2)<1e-8);

  actor.setViewOrientation('back');
  actor.update({x:2,z:3,cameraYaw:Math.PI},1/30,1.2);
  assert.equal(actor.orientation,'back');
  assert.ok(Math.abs(actor.anchors.body.rotation.y-Math.PI)<1e-8);
  actor.setFlat2DMode(false);
  actor.update({x:2,z:3},1/30,1.3);
  assert.equal(actor.root.scale.z,1);
  actor.dispose();
});

test('native character styles, action mapping, and semantic anchors are independently controllable',()=>{
  const actor=createCartoonProtagonist(THREE);
  actor.setStyle('hair','afro');
  actor.setStyle('eyes','wide');
  actor.setStyle('nose','broad');
  actor.setStyle('brows','thick');
  actor.setStyle('beard','goatee');
  actor.setStyle('accessory','glasses');
  actor.setAction('wrench');
  assert.equal(actor.action,'wrench');
  assert.equal(actor.animation,'wave');
  assert.equal(actor.styles.hair,'afro');
  assert.ok(actor.root.getObjectByName('hair-afro-curl-0').visible);
  assert.ok(actor.root.getObjectByName('beard-goatee-chin').visible);
  assert.ok(actor.root.getObjectByName('accessory-glasses-lens--1').visible);
  assert.equal(actor.anchors.hands.length,2);
  assert.equal(actor.anchors.feet.length,2);
  assert.equal(actor.anchors.objects.rightHand,actor.anchors.hands[1]);
  assert.throws(()=>actor.setStyle('hair','invalid'),RangeError);
  assert.throws(()=>actor.setAction('not-an-action'),RangeError);
  actor.dispose();
});

test('version-one art data without modular styles remains importable',()=>{
  const actor=createCartoonProtagonist(THREE);
  const older=actor.exportArtData();
  delete older.styles;
  actor.setStyle('hair','long');
  actor.importArtData(older);
  assert.deepEqual(actor.styles,{
    hair:'short',eyes:'round',nose:'small',brows:'natural',
    beard:'none',accessory:'none'
  });
  actor.dispose();
});

test('3D protagonist supports all new everyday, standby, and ambient actions cleanly',()=>{
  const actor=createCartoonProtagonist(THREE);
  const actions=['toilet','sit_chair','sit_floor','push','breathe','look_around','sniff_armpit','hot','cold','bad_smell','eat','sleep','dance','fall','wave','talk','interact'];
  for(const act of actions){
    actor.setAction(act);
    assert.equal(actor.action,act);
    actor.update({x:0,z:0,heading:0,cameraYaw:0},1/30,1.2);
    assert.ok(Number.isFinite(actor.anchors.body.position.y),act);
    assert.ok(Number.isFinite(actor.anchors.body.rotation.x),act);
  }
  actor.dispose();
});
