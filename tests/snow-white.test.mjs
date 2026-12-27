import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/snow-white/index.js';
import {GARDEN_POSE,GARDEN_INTRO,GARDEN_CINEMATIC,gardenGround} from '../stories/snow-white/royal-garden-scene.js';
import {MIRROR_POSE,MIRROR_INTRO,MIRROR_REPLAY,mirrorGround} from '../stories/snow-white/magic-mirror-scene.js';
import {FOREST_POSE,FOREST_INTRO,FOREST_REPLAY,forestGround} from '../stories/snow-white/huntsman-scene.js';
import {COTTAGE_POSE,COTTAGE_INTRO,COTTAGE_REPLAY,cottageGround} from '../stories/snow-white/cottage-scene.js';
import {MINE_POSE,MINE_INTRO,MINE_REPLAY,mineGround,MINE_CAST} from '../stories/snow-white/mine-scene.js';
import {DINNER_POSE,DINNER_INTRO,DINNER_REPLAY,DINNER_CAST} from '../stories/snow-white/dinner-scene.js';
import {WORKSHOP_POSE,WORKSHOP_INTRO,WORKSHOP_REPLAY,workshopGround} from '../stories/snow-white/workshop-scene.js';
import {POT,BASKET} from '../stories/snow-white/workshop.js';
import {APPLE_POSE,APPLE_INTRO,APPLE_REPLAY,cottageGardenGround} from '../stories/snow-white/apple-scene.js';
import {SLEEPING_POSE,SLEEPING_INTRO,SLEEPING_REPLAY,clearingGround,VIGIL_CAST} from '../stories/snow-white/sleeping-scene.js';
import {CELEBRATION_POSE,CELEBRATION_INTRO,CELEBRATION_REPLAY,CELEBRATION_CAST} from '../stories/snow-white/celebration-scene.js';
import {DWARFS} from '../stories/snow-white/dwarfs.js';
import {buildScene,checkScaleAndTempo,checkMergeSafety,checkColorMerge,checkCameraClearance,measureScene,measurePlace} from './helpers/story-checks.mjs';

checkScaleAndTempo(story,{main:{'royal-garden':'snow-white','magic-mirror':'queen','huntsman':'snow-white','little-cottage':'snow-white','cottage-dinner':'snow-white','secret-workshop':'queen','enchanted-apple':'snow-white'},scenery:/^(fountain|magic-mirror|fireplace|forest-log|cottage-door|bed-\d+|dining-table|cottage-hearth|broom|oak-crystals|flint-crystals|moss-crystals|sorting-bench|mine-cart|dinner-feast|cottage-instruments|magic-cauldron|enchanted-apple|workshop-book|garden-watering-can|enchanted-apple|glass-rest|celebration-drum)$/,retap:true});
checkMergeSafety(story);
checkColorMerge(story,'royal-garden');
checkColorMerge(story,'magic-mirror');
checkColorMerge(story,'seven-dwarfs');
checkCameraClearance(story.id,[{name:'garden opening',plan:GARDEN_INTRO,ground:gardenGround,pose:GARDEN_POSE,reach:40},{name:'garden greeting',plan:GARDEN_CINEMATIC,ground:gardenGround,pose:GARDEN_POSE,reach:40},{name:'mirror opening',plan:MIRROR_INTRO,ground:mirrorGround,pose:MIRROR_POSE,reach:12},{name:'mirror replay',plan:MIRROR_REPLAY,ground:mirrorGround,pose:MIRROR_POSE,reach:12},{name:'forest opening',plan:FOREST_INTRO,ground:forestGround,pose:FOREST_POSE,reach:16},{name:'forest guidance',plan:FOREST_REPLAY,ground:forestGround,pose:FOREST_POSE,reach:16},{name:'cottage opening',plan:COTTAGE_INTRO,ground:cottageGround,pose:COTTAGE_POSE,reach:24},{name:'cottage sweeping',plan:COTTAGE_REPLAY,ground:cottageGround,pose:COTTAGE_POSE,reach:18},{name:"mine opening",plan:MINE_INTRO,ground:mineGround,pose:MINE_POSE,reach:24},{name:"mine loading",plan:MINE_REPLAY,ground:mineGround,pose:MINE_POSE,reach:18},{name:"dinner opening",plan:DINNER_INTRO,ground:cottageGround,pose:DINNER_POSE,reach:20},{name:"dinner dancing",plan:DINNER_REPLAY,ground:cottageGround,pose:DINNER_POSE,reach:18},{name:'workshop opening',plan:WORKSHOP_INTRO,ground:workshopGround,pose:WORKSHOP_POSE,reach:16},{name:'workshop spell',plan:WORKSHOP_REPLAY,ground:workshopGround,pose:WORKSHOP_POSE,reach:16},{name:"apple opening",plan:APPLE_INTRO,ground:cottageGardenGround,pose:APPLE_POSE,reach:24},{name:"apple replay",plan:APPLE_REPLAY,ground:cottageGardenGround,pose:APPLE_POSE,reach:20},{name:"sleeping opening",plan:SLEEPING_INTRO,ground:clearingGround,pose:SLEEPING_POSE,reach:24},{name:"prince arrival",plan:SLEEPING_REPLAY,ground:clearingGround,pose:SLEEPING_POSE,reach:22},{name:"celebration opening",plan:CELEBRATION_INTRO,ground:gardenGround,pose:CELEBRATION_POSE,reach:22},{name:"celebration dance",plan:CELEBRATION_REPLAY,ground:gardenGround,pose:CELEBRATION_POSE,reach:22}]);
test('the princess walks and greets her friends, water flows, replay settles',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,0);
  const hero=scene.scene.getObjectByName('Snow White'),drops=scene.scene.getObjectByName('Flowing fountain droplets');
  const frame=seconds=>{for(let i=0;i<seconds*60;i++)scene.update(1/60);};
  const matrix=new THREE.Matrix4(),later=new THREE.Matrix4();
  for(let repeat=0;repeat<2;repeat++){
    scene.reset();assert.ok(hero.position.z<-3);drops.getMatrixAt(0,matrix);frame(6);assert.ok(Math.abs(hero.position.z)<.1);drops.getMatrixAt(0,later);assert.notDeepEqual(matrix.elements,later.elements);
    frame(7);assert.ok(Math.abs(hero.position.z)<.1);
    const target=scene.tapTargets.find(t=>t.id==='snow-white');assert.ok(target.cinematic());target.onTap({});frame(6);assert.equal(target.cinematic(),null);target.onTap({});frame(3);assert.ok(target.cinematic());
  }
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700,JSON.stringify(budget));assert.ok(budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000,JSON.stringify(place));assert.ok(place.around>=10000,JSON.stringify(place));
  loader.unload();
});

test('the royal garden has rich batched flower beds and six independently animated staff',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,0);
  const find=name=>scene.scene.getObjectByName(name);
  const run=seconds=>{for(let i=0;i<seconds*60;i++)scene.update(1/60);};
  const beds=[];scene.scene.traverse(n=>{if(n.name.startsWith('Elliptical flower bed '))beds.push(n);});
  assert.equal(beds.length,8);
  assert.ok(find('Flower petals').isInstancedMesh&&find('Flower petals').count>1500);
  assert.ok(find('Garden paving stones').count>300);
  const staff=scene.tapTargets.filter(t=>/^(servant|gardener|guard)-/.test(t.id));
  assert.equal(staff.length,6);
  for(const role of ['servant','gardener','guard'])assert.equal(staff.filter(t=>t.id.startsWith(role)).length,2);
  const servant=find('servant-1'),guard=find('guard-1'),shoulder=guard.getObjectByName('rightShoulder');
  const start=servant.position.clone(),guardStart=guard.position.clone(),q=shoulder.quaternion.clone();
  const drops=find('gardener-1 watering droplets'),m=new THREE.Matrix4(),m2=new THREE.Matrix4();drops.getMatrixAt(0,m);
  run(1.4);
  assert.ok(servant.position.distanceTo(start)>.15,'servant walks');
  drops.getMatrixAt(0,m2);assert.notDeepEqual(m.elements,m2.elements,'watering moves');
  staff.find(t=>t.id==='guard-1').onTap({});run(1);
  assert.ok(shoulder.quaternion.angleTo(q)>.5,'guard salutes');
  assert.deepEqual(guard.position.toArray(),guardStart.toArray(),'guard remains at post');
  scene.reset();assert.ok(servant.position.distanceTo(start)<1e-6,'servant replay begins at same position');
  assert.ok(shoulder.quaternion.angleTo(q)<1e-6,'guard resets salute');
  loader.unload();
});

test('the mirror reveals Snow White, Queen reacts, replay and taps work',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,1),find=name=>scene.scene.getObjectByName(name);
  const vision=find('Snow White mirror vision'),oracle=find('Mirror oracle'),queen=find('The Queen'),stars=find('Mirror magic stars'),flame=find('Fire flame 0');
  const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  assert.deepEqual(scene.tapTargets.map(t=>t.id),['queen','magic-mirror','fireplace']);
  assert.ok(find('Queen royal chamber')&&find('Front wall and door wireframe'));
  assert.ok(!vision.visible&&!stars.visible);
  frame(3.7);assert.ok(oracle.visible&&stars.visible&&!vision.visible);
  frame(2.8);assert.ok(vision.visible&&!oracle.visible);assert.ok(queen.rotation.y<1.6);
  frame(6);assert.ok(!vision.visible&&!stars.visible);
  const mirror=scene.tapTargets.find(t=>t.id==='magic-mirror');assert.ok(mirror.cinematic());mirror.onTap({});frame(3);
  assert.ok(vision.visible);frame(5);assert.equal(mirror.cinematic(),null);mirror.onTap({});frame(1.5);assert.ok(vision.visible);
  const before=flame.scale.y;scene.tapTargets.find(t=>t.id==='fireplace').onTap({});frame(1);assert.notEqual(flame.scale.y,before);
  scene.reset();assert.ok(!vision.visible&&!stars.visible);assert.equal(queen.rotation.y,1.95);
  frame(6.5);assert.ok(vision.visible);
  const budget=measureScene(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  loader.unload();
});

test('the huntsman leads Snow White, points to safety and the princess walks away',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,2),find=name=>scene.scene.getObjectByName(name);
  const hero=find('Snow White'),guide=find('The Huntsman'),shoulder=guide.getObjectByName('leftShoulder');
  const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  for(let replay=0;replay<2;replay++){
    scene.reset();assert.ok(hero.position.z<-7&&guide.position.z<-6);
    frame(4.1);assert.ok(hero.position.z>-.7&&guide.position.z>-.9);
    const idle=shoulder.quaternion.clone();frame(2.2);assert.ok(shoulder.quaternion.angleTo(idle)>.4,'huntsman gestures to safety');
    frame(5.8);assert.ok(Math.abs(hero.position.x-1.25)<.01&&Math.abs(hero.position.z-1.6)<.01);assert.ok(Math.abs(guide.position.z+.65)<.01);
  }
  const target=scene.tapTargets.find(t=>t.id==='huntsman');assert.ok(target.cinematic());
  target.onTap({});frame(2.3);assert.ok(!target.cinematic());frame(4);assert.equal(target.cinematic(),null);target.onTap({});frame(2.6);assert.ok(target.cinematic());
  const butterfly=find('Forest butterfly 0'),before=butterfly.position.y;scene.tapTargets.find(t=>t.id==='forest-log').onTap({});frame(1);assert.ok(butterfly.position.y>before+.30);
  assert.ok(find('Tree trunks').count>=100);assert.ok(find('Forest grass').count>300);assert.ok(find('Broadleaf crowns').count>200);
  assert.ok(find('snow-white woodland shadow').material.transparent);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

test('Snow White enters the cottage, sweeps, then rests; seven beds and seven chairs',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,3),find=name=>scene.scene.getObjectByName(name);
 const hero=find('Snow White'),door=find('Cottage door hinge'),broom=find('Cottage broom'),dust=find('Swept dust motes');
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.ok(find('Cottage front wall wireframe'));assert.ok(find('Seven Dwarfs cottage'));
 for(let i=1;i<=7;i++){assert.ok(find('Dwarf bed '+i));assert.ok(find('Dwarf chair '+i));assert.ok(scene.tapTargets.some(t=>t.id==='bed-'+i));}
 for(let i=0;i<2;i++){scene.reset();assert.ok(hero.position.z>6.8);assert.ok(Math.abs(door.rotation.y)<.01);assert.ok(!dust.visible);
   frame(3.1);assert.ok(door.rotation.y>1.5);assert.ok(hero.position.z<4.5);
   frame(3.5);assert.ok(hero.position.z<-.4);assert.ok(dust.visible);assert.ok(broom.position.distanceTo(hero.position)<2);
   frame(6.7);assert.ok(!dust.visible);assert.ok(Math.abs(hero.position.z+.65)<.01);assert.ok(hero.position.y>=.15);
 }
 const bed=scene.tapTargets.find(t=>t.id==='bed-7'),quilt=find('Bed quilt 7'),q=quilt.position.y;bed.onTap({});frame(1);assert.ok(quilt.position.y>q+.08);
 const table=scene.tapTargets.find(t=>t.id==='dining-table');table.onTap({});frame(.85);assert.ok(Array.from({length:7},(_,i)=>find('Dwarf mug '+(i+1))).some(cup=>cup.position.y>1.03));
 const target=scene.tapTargets.find(t=>t.id==='snow-white');assert.ok(target.cinematic());target.onTap({});frame(2);assert.ok(dust.visible);frame(4);assert.ok(!dust.visible);
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));loader.unload();
});

test('seven distinct dwarfs work at the crystal mine, cart rolls and tap reactions replay',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,4),find=name=>scene.scene.getObjectByName(name);
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.equal(new Set(DWARFS.map(d=>d.coat)).size,7);
 assert.equal(new Set(DWARFS.map(d=>d.role)).size,7);
 for(const d of DWARFS){
   assert.ok(find(d.name)&&find(d.name+' mining tool')&&find(d.id+' mine shadow'));
   assert.ok(scene.tapTargets.some(t=>t.id===d.id));
 }
 assert.ok(find('Crystal mine entrance')&&find('Tunnel crystal veins').count>=30);
 assert.ok(find('Valley pine trunks').count>=100);
 const cart=find('Crystal mine cart'),wheel=find('Cart wheel'),spark=find('oak-crystals sparks'),oak=find('Oak'),joint=oak.getObjectByName('rightShoulder');
 const initial=joint.quaternion.clone();
 frame(2.6);assert.ok(joint.quaternion.angleTo(initial)>.1);assert.ok(spark.visible);
 frame(4.2);assert.ok(cart.position.z>0);assert.ok(Math.abs(wheel.rotation.x)>1);
 frame(7.8);
 assert.ok(Math.abs(cart.position.z+.9)<.08);
 DWARFS.forEach((d,i)=>assert.ok(Math.abs(find(d.name).rotation.y-MINE_CAST[i].yaw)<.01));
 const target=scene.tapTargets.find(t=>t.id==='mine-cart');assert.ok(target.cinematic());target.onTap({});frame(2);
 assert.ok(cart.position.z>0);frame(6);assert.equal(target.cinematic(),null);
 scene.tapTargets.find(t=>t.id==='oak-crystals').onTap({});frame(.7);assert.ok(spark.visible);
 scene.reset();assert.equal(cart.position.z,-.9);assert.ok(!spark.visible);
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
 assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
 assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
 loader.unload();
});

test('Snow White welcomes seven dwarfs; five sit for supper and two dance, repeatable instruments',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,5),find=name=>scene.scene.getObjectByName(name);
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.ok(find('Seven Dwarfs cottage')&&find('Cottage front wall wireframe')&&find('Dinner feast'));
 for(let i=1;i<=7;i++){assert.ok(find('Soup bowl '+i)&&find('Dwarf chair '+i));}
 for(const d of DWARFS)assert.ok(find(d.name)&&scene.tapTargets.some(t=>t.id===d.id)&&find(d.id+' dinner shadow'));
 for(let replay=0;replay<2;replay++){
   scene.reset();const oak=find('Oak'),hip=oak.getObjectByName('leftHip'),knee=oak.getObjectByName('leftKnee'),q=hip.quaternion.clone();
   assert.ok(!find('Oak spoon').visible);
   frame(5.5);assert.ok(hip.quaternion.angleTo(q)>1.0&&knee.rotation.x>1);
   assert.ok(find('Oak spoon').visible);assert.ok(Math.abs(oak.position.z-DINNER_CAST[0].z)<.01);
   const moss=find('Moss'),mossArm=moss.getObjectByName('rightShoulder'),idle=mossArm.quaternion.clone();
   frame(4.8);assert.ok(mossArm.quaternion.angleTo(idle)>.35);
   frame(3.4);assert.ok(find('Oak spoon').visible&&!find('Moss spoon').visible);
 }
 const target=scene.tapTargets.find(t=>t.id==='cottage-instruments');assert.ok(target.cinematic());
 target.onTap({});frame(2.7);assert.ok(find('Moss').getObjectByName('leftShoulder').rotation.x<-.4);
 frame(4);assert.equal(target.cinematic(),null);
 const wrist=find('Oak').getObjectByName('rightElbow'),before=wrist.quaternion.clone();
 scene.tapTargets.find(t=>t.id==='oak').onTap({});frame(1);assert.ok(wrist.quaternion.angleTo(before)>.05);
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
 assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
 assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));loader.unload();
});

test('the Queen enchants an apple, changes costume through magical particles and places it in a basket',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,6),find=name=>scene.scene.getObjectByName(name);
 const queen=find('The Queen'),traveller=find('Disguised Queen'),apple=find('Magic apple stage'),swirl=find('Disguise magical swirl'),bubbles=find('Cauldron rising bubbles'),halo=find('Apple magic halo');
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.ok(find('Workshop front wall wireframe')&&find('Queen secret workshop')&&find('Woven apple basket'));
 assert.equal(scene.tapTargets.map(t=>t.id).join(','),'queen,magic-cauldron,enchanted-apple,workshop-book');
 const matrix=new THREE.Matrix4(),later=new THREE.Matrix4();
 for(let repeat=0;repeat<2;repeat++){
   scene.reset();assert.ok(queen.visible&&!traveller.visible&&!swirl.visible);
   assert.ok(Math.abs(apple.position.x-POT.x)<.01);bubbles.getMatrixAt(3,matrix);
   frame(5.4);bubbles.getMatrixAt(3,later);assert.notDeepEqual(matrix.elements,later.elements);assert.ok(apple.position.y>1.8&&halo.visible);
   frame(2.3);assert.ok(!queen.visible&&traveller.visible&&swirl.visible);
   frame(5.8);assert.ok(!swirl.visible&&traveller.visible);assert.ok(Math.abs(apple.position.x-(BASKET.x+.06))<.02);
 }
 const target=scene.tapTargets.find(t=>t.id==='magic-cauldron');assert.ok(target.cinematic());target.onTap({});
 frame(1.55);assert.ok(queen.visible&&!traveller.visible);frame(4.1);assert.ok(traveller.visible&&!queen.visible&&swirl.visible);
 frame(4.2);assert.equal(target.cinematic(),null);assert.ok(traveller.visible&&!swirl.visible);assert.ok(Math.abs(apple.position.x-(BASKET.x+.06))<.02);
 scene.tapTargets.find(t=>t.id==='enchanted-apple').onTap({});frame(.8);assert.ok(halo.visible);
 const book=find('Magic storybook');scene.tapTargets.find(t=>t.id==='workshop-book').onTap({});frame(1.1);assert.ok(Math.abs(book.rotation.y)>.01);
 const budget=measureScene(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));loader.unload();
});

test('the traveller offers one apple, Snow White tastes it and gently falls into enchanted sleep',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,7),find=name=>scene.scene.getObjectByName(name);
 const hero=find('Snow White'),traveller=find('Disguised Queen'),apple=find('Enchanted apple journey'),bite=find('Apple bite mark'),spell=find('Sleeping spell stars');
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.ok(find('Seven Dwarfs cottage')&&!find('Cottage front wall wireframe')&&find('Garden picnic quilt'));
 assert.ok(find('Cottage flower petals').count>=1000&&find('Garden cabbages').count>=12);
 assert.ok(find('Woven apple basket')&&find('Garden watering can')&&find('garden-rabbit')&&find('garden-songbird'));
 for(let repeat=0;repeat<2;repeat++){
   scene.reset();assert.ok(hero.rotation.z<.01&&traveller.position.z>4&&!bite.visible);
   const initial=apple.position.clone();frame(3.8);assert.ok(Math.abs(traveller.position.z-.84)<.1&&apple.position.distanceTo(initial)>1);
   frame(2.65);assert.ok(apple.position.x<-.5&&apple.position.y>1.3);assert.ok(apple.position.distanceTo(hero.getObjectByName('head').getWorldPosition(new THREE.Vector3()))<.48,'apple reaches the lips');
   frame(3.15);assert.ok(hero.rotation.z>.9&&spell.visible&&bite.visible);
   frame(4);assert.ok(Math.abs(hero.rotation.z-Math.PI/2)<.01&&traveller.position.z>3.8&&!spell.visible);
   assert.ok(Math.abs(apple.position.x+.72)<.02);
   hero.updateWorldMatrix(true,true);const bounds=new THREE.Box3();hero.traverse(n=>{if(n.isMesh&&n.material.visible!==false){n.geometry.computeBoundingBox();bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));}});assert.ok(bounds.min.y>=.035&&bounds.min.y<.25,'body rests above the quilt');
 }
 const tap=scene.tapTargets.find(t=>t.id==='enchanted-apple');assert.ok(tap.cinematic());tap.onTap({});
 frame(2.3);assert.ok(hero.rotation.z<.02&&!bite.visible);
 frame(11.6);assert.ok(Math.abs(hero.rotation.z-Math.PI/2)<.01);assert.equal(tap.cinematic(),null);
 scene.tapTargets.find(t=>t.id==='snow-white').onTap({});frame(.75);assert.ok(spell.visible&&Math.abs(hero.rotation.z-Math.PI/2)<.01);
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
 loader.unload();
});

test('seven dwarfs keep vigil at the glass resting place while the prince arrives and offers help',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,8),find=name=>scene.scene.getObjectByName(name);
 const hero=find('Snow White'),prince=find('The Prince'),glass=find('Glass top'),glints=find('Glass resting place glints');
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.ok(glass.material.transparent&&glass.material.opacity<.2&&glass.material.depthWrite===false);
 hero.updateWorldMatrix(true,true);const bodyBounds=new THREE.Box3();hero.traverse(n=>{if(n.isMesh&&n.material.visible!==false){n.geometry.computeBoundingBox();bodyBounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));}});
 assert.ok(bodyBounds.min.y>=.82&&bodyBounds.max.y<2.20&&bodyBounds.min.x> -1.78&&bodyBounds.max.x<1.78,'princess fits inside the transparent canopy above the cushion');
 assert.ok(find('Glade flower petals').count>=1000&&find('Glade butterfly 0'));
 assert.ok(find('Sleeping princess cushion shadow')&&find('Prince clearing shadow'));
 const target=scene.tapTargets.find(t=>t.id==='glass-rest');assert.equal(target.pickObject.name,'Glass resting place frame');assert.ok(!target.pickObject.getObjectByName('Glass top'));
 for(const d of DWARFS)assert.ok(find(d.name)&&find(d.id+' vigil shadow')&&scene.tapTargets.some(t=>t.id===d.id));
 for(let repeat=0;repeat<2;repeat++){
   scene.reset();assert.ok(prince.position.z>5.4&&Math.abs(hero.rotation.z-Math.PI/2)<.01);
   const oak=find('Oak'),q=oak.getObjectByName('rightShoulder').quaternion.clone();
   frame(7.2);assert.ok(prince.position.z<4.4&&prince.position.z>2.2);
   frame(3.3);assert.ok(Math.abs(prince.position.z-2.22)<.04&&Math.abs(prince.position.x-1.59)<.04);
   assert.ok(oak.getObjectByName('rightShoulder').quaternion.angleTo(q)>.07);assert.ok(glints.visible);
   frame(3.0);assert.ok(Math.abs(hero.rotation.z-Math.PI/2)<.01);
   VIGIL_CAST.forEach((v,i)=>assert.ok(Math.abs(find(DWARFS[i].name).position.x-v.x)<.01));
 }
 assert.ok(target.cinematic());target.onTap({});frame(2);assert.ok(prince.position.z>5.2);
 frame(8);assert.equal(target.cinematic(),null);assert.ok(Math.abs(prince.position.z-2.22)<.04);
 scene.tapTargets.find(t=>t.id==='snow-white').onTap({});frame(.8);assert.ok(glints.visible&&Math.abs(hero.rotation.z-Math.PI/2)<.01);
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));loader.unload();
});


test('Snow White wakes and joins the prince and seven dwarfs in the royal garden; dance replay keeps her awake',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,9),find=name=>scene.scene.getObjectByName(name);
 const hero=find('Snow White'),prince=find('The Prince'),petals=find('Celebration falling petals'),magic=find('Fading enchantment stars');
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.ok(find('Royal castle')&&find('Royal rest cushion')&&find('Celebration garlands')&&find('Flower petals').count>1500);
 for(const d of DWARFS)assert.ok(find(d.name)&&find(d.id+' celebration shadow')&&scene.tapTargets.some(t=>t.id===d.id));
 for(let repeat=0;repeat<2;repeat++){
   scene.reset();assert.ok(Math.abs(hero.rotation.z-Math.PI/2)<.01&&!petals.visible);
   hero.updateWorldMatrix(true,true);const bounds=new THREE.Box3();hero.traverse(n=>{if(n.isMesh&&n.material.visible!==false){n.geometry.computeBoundingBox();bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));}});
   assert.ok(bounds.min.y>=.18&&bounds.min.y<.36,'princess rests above cushion');
   frame(2.4);assert.ok(magic.visible);
   frame(3.0);assert.ok(hero.rotation.z<.01&&!magic.visible);
   frame(3.3);assert.ok(hero.position.z>-.1&&prince.position.z>-.1&&petals.visible);
   const arm=find('Oak').getObjectByName('leftHip'),q=arm.quaternion.clone();
   let motion=0;for(let i=0;i<66;i++){scene.update(1/60);motion=Math.max(motion,arm.quaternion.angleTo(q));}assert.ok(motion>.12,'dwarfs dance');
   frame(4.3);assert.ok(!petals.visible&&Math.abs(hero.position.x+.57)<.01);
   CELEBRATION_CAST.forEach((p,i)=>assert.ok(Math.abs(find(DWARFS[i].name).position.x-p.x)<.01));
 }
 const drum=scene.tapTargets.find(t=>t.id==='celebration-drum');assert.ok(drum.cinematic());drum.onTap({});frame(2.4);assert.ok(petals.visible&&hero.rotation.z<.01);
 frame(4.4);assert.equal(drum.cinematic(),null);assert.ok(!petals.visible);
 drum.onTap({});frame(.8);assert.ok(petals.visible&&drum.cinematic());
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));loader.unload();
});
