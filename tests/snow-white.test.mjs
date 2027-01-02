import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/snow-white/index.js';
import {GARDEN_POSE,GARDEN_WONDERS,GARDEN_CLOSE_UPS,gardenGround} from '../stories/snow-white/royal-garden-scene.js';
import {MIRROR_POSE,MIRROR_WONDERS,MIRROR_CLOSE_UPS,mirrorGround} from '../stories/snow-white/magic-mirror-scene.js';
import {FOREST_POSE,FOREST_WONDERS,FOREST_CLOSE_UPS,forestGround} from '../stories/snow-white/huntsman-scene.js';
import {COTTAGE_POSE,COTTAGE_WONDERS,COTTAGE_CLOSE_UPS,cottageGround} from '../stories/snow-white/cottage-scene.js';
import {MINE_POSE,MINE_WONDERS,MINE_CLOSE_UPS,mineGround,MINE_CAST} from '../stories/snow-white/mine-scene.js';
import {DINNER_POSE,DINNER_WONDERS,DINNER_CLOSE_UPS,DINNER_CAST} from '../stories/snow-white/dinner-scene.js';
import {WORKSHOP_POSE,WORKSHOP_WONDERS,WORKSHOP_CLOSE_UPS,workshopGround} from '../stories/snow-white/workshop-scene.js';
import {BASKET,POT} from '../stories/snow-white/workshop.js';
import {APPLE_POSE,APPLE_WONDERS,APPLE_CLOSE_UPS,cottageGardenGround} from '../stories/snow-white/apple-scene.js';
import {SLEEPING_POSE,SLEEPING_WONDERS,SLEEPING_CLOSE_UPS,clearingGround,VIGIL_CAST} from '../stories/snow-white/sleeping-scene.js';
import {CELEBRATION_POSE,CELEBRATION_WONDERS,CELEBRATION_CLOSE_UPS,CELEBRATION_CAST} from '../stories/snow-white/celebration-scene.js';
import {DWARFS} from '../stories/snow-white/dwarfs.js';
import {buildScene,checkScaleAndTempo,checkMergeSafety,checkColorMerge,checkCameraClearance,measureScene,measurePlace} from './helpers/story-checks.mjs';

checkScaleAndTempo(story,{main:{'royal-garden':'snow-white','magic-mirror':'queen','huntsman':'snow-white','little-cottage':'snow-white','cottage-dinner':'snow-white','secret-workshop':'queen','enchanted-apple':'snow-white'},scenery:/^(fountain|magic-mirror|fireplace|forest-log|cottage-door|bed-\d+|dining-table|cottage-hearth|broom|oak-crystals|flint-crystals|moss-crystals|sorting-bench|mine-cart|dinner-feast|cottage-instruments|magic-cauldron|enchanted-apple|workshop-book|hand-mirror|raven|garden-watering-can|garden-beehive|glass-rest|celebration-drum|celebration-cake)$/,retap:true});
checkMergeSafety(story);
checkColorMerge(story,'royal-garden');
checkColorMerge(story,'magic-mirror');
checkColorMerge(story,'seven-dwarfs');
checkCameraClearance(story.id,[...Object.entries({...GARDEN_WONDERS,...GARDEN_CLOSE_UPS}).map(([name,plan])=>({name:`garden ${name}`,plan,ground:gardenGround,pose:GARDEN_POSE,reach:40})),...Object.entries({...MIRROR_WONDERS,...MIRROR_CLOSE_UPS}).map(([name,plan])=>({name:`mirror ${name}`,plan,ground:mirrorGround,pose:MIRROR_POSE,reach:12})),...Object.entries({...FOREST_WONDERS,...FOREST_CLOSE_UPS}).map(([name,plan])=>({name:`forest ${name}`,plan,ground:forestGround,pose:FOREST_POSE,reach:16})),...Object.entries({...COTTAGE_WONDERS,...COTTAGE_CLOSE_UPS}).map(([name,plan])=>({name:`cottage ${name}`,plan,ground:cottageGround,pose:COTTAGE_POSE,reach:18})),...Object.entries({...MINE_WONDERS,...MINE_CLOSE_UPS}).map(([name,plan])=>({name:`mine ${name}`,plan,ground:mineGround,pose:MINE_POSE,reach:18})),...Object.entries({...DINNER_WONDERS,...DINNER_CLOSE_UPS}).map(([name,plan])=>({name:`dinner ${name}`,plan,ground:cottageGround,pose:DINNER_POSE,reach:18})),...Object.entries({...WORKSHOP_WONDERS,...WORKSHOP_CLOSE_UPS}).map(([name,plan])=>({name:`workshop ${name}`,plan,ground:workshopGround,pose:WORKSHOP_POSE,reach:16})),...Object.entries({...APPLE_WONDERS,...APPLE_CLOSE_UPS}).map(([name,plan])=>({name:`apple ${name}`,plan,ground:cottageGardenGround,pose:APPLE_POSE,reach:20})),...Object.entries({...SLEEPING_WONDERS,...SLEEPING_CLOSE_UPS}).map(([name,plan])=>({name:`vigil ${name}`,plan,ground:clearingGround,pose:SLEEPING_POSE,reach:22})),...Object.entries({...CELEBRATION_WONDERS,...CELEBRATION_CLOSE_UPS}).map(([name,plan])=>({name:`celebration ${name}`,plan,ground:gardenGround,pose:CELEBRATION_POSE,reach:22}))]);
test('the princess waits for Play, water flows, replay settles',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,0),find=name=>scene.scene.getObjectByName(name);
  const hero=scene.scene.getObjectByName('Snow White'),drops=scene.scene.getObjectByName('Flowing fountain droplets');
  const frame=seconds=>{for(let i=0;i<seconds*60;i++)scene.update(1/60);};
  const matrix=new THREE.Matrix4(),later=new THREE.Matrix4();
  for(let repeat=0;repeat<2;repeat++){
    scene.reset();assert.equal(hero.position.z,0);drops.getMatrixAt(0,matrix);frame(6);assert.ok(Math.abs(hero.position.z)<.1);drops.getMatrixAt(0,later);assert.notDeepEqual(matrix.elements,later.elements);
    frame(7);assert.ok(Math.abs(hero.position.z)<.1);
const target=scene.tapTargets.find(t=>t.id==='snow-white'),hand=hero.getObjectByName('rightWrist'),bird=find('blue-songbird').getObjectByName('Songbird flight'),where=node=>node.getWorldPosition(new THREE.Vector3());
    assert.equal(target.cinematic(),GARDEN_WONDERS.bird);target.onTap({});frame(4.5);assert.ok(where(bird).distanceTo(where(hand))<.35,'the bluebird sits on her hand');
    assert.equal(target.cinematic(),null);frame(5);assert.ok(where(bird).distanceTo(where(hand))>1,'and flies home');
    assert.equal(target.cinematic(),GARDEN_WONDERS.twirl);target.onTap({});frame(2);assert.ok(find('Falling rose petals'));frame(6);assert.ok(target.cinematic());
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
  assert.deepEqual(scene.tapTargets.map(t=>t.id),['queen','magic-mirror','fireplace','raven']);
  assert.ok(find('Queen royal chamber')&&find('Front wall and door wireframe'));
  assert.ok(!vision.visible&&!stars.visible);
  frame(13);assert.ok(!oracle.visible&&!stars.visible&&!vision.visible);
  const mirror=scene.tapTargets.find(t=>t.id==='magic-mirror');assert.equal(mirror.cinematic(),MIRROR_WONDERS.reveal);mirror.onTap({});frame(3);
  assert.ok(vision.visible&&!oracle.visible);frame(6);assert.ok(!vision.visible);
  assert.equal(mirror.cinematic(),MIRROR_WONDERS.spirit);mirror.onTap({});frame(2);assert.ok(oracle.visible&&!vision.visible);assert.equal(mirror.cinematic(),null);frame(6);assert.ok(!oracle.visible);
  const before=flame.scale.y;scene.tapTargets.find(t=>t.id==='fireplace').onTap({});frame(1);assert.notEqual(flame.scale.y,before);
  scene.reset();assert.ok(!vision.visible&&!stars.visible);assert.equal(queen.rotation.y,1.95);
  frame(6.5);assert.ok(!vision.visible);
  const budget=measureScene(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));
  loader.unload();
});

test('the huntsman waits for Play and points to safety on tap',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,2),find=name=>scene.scene.getObjectByName(name);
  const hero=find('Snow White'),guide=find('The Huntsman'),shoulder=guide.getObjectByName('leftShoulder');
  const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  scene.reset();frame(2);
  assert.ok(Math.abs(hero.position.z-1.6)<.01&&Math.abs(guide.position.z+.65)<.01);
  const idle=shoulder.quaternion.clone();
  const target=scene.tapTargets.find(t=>t.id==='huntsman'),princess=scene.tapTargets.find(t=>t.id==='snow-white'),fawn=find('fawn');assert.equal(target.cinematic(),FOREST_WONDERS.path);
  target.onTap({});frame(2.3);assert.ok(shoulder.quaternion.angleTo(idle)>.4);assert.equal(target.cinematic(),null);frame(5);assert.ok(target.cinematic());
  assert.equal(princess.cinematic(),FOREST_WONDERS.fawn);princess.onTap({});frame(4);assert.ok(fawn.position.distanceTo(hero.position)<1.3,'the fawn comes to her');frame(8);assert.ok(fawn.position.distanceTo(hero.position)>1.8);
  const butterfly=find('Forest butterfly 0'),before=butterfly.position.y;scene.tapTargets.find(t=>t.id==='forest-log').onTap({});frame(1);assert.ok(butterfly.position.y>before+.30);
  assert.ok(find('Tree trunks').count>=100);assert.ok(find('Forest grass').count>500);assert.ok(find('Broadleaf crowns').count>200);
  const budget=measureScene(scene.scene),place=measurePlace(scene.scene);
  assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

test('Snow White waits in the cottage and sweeps on tap; seven beds and seven chairs',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,3),find=name=>scene.scene.getObjectByName(name);
 const hero=find('Snow White'),door=find('Cottage door hinge'),broom=find('Cottage broom'),dust=find('Swept dust motes');
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.ok(find('Cottage front wall wireframe'));assert.ok(find('Seven Dwarfs cottage'));
 for(let i=1;i<=7;i++){assert.ok(find('Dwarf bed '+i));assert.ok(find('Dwarf chair '+i));assert.ok(scene.tapTargets.some(t=>t.id==='bed-'+i));}
 scene.reset();assert.ok(door.rotation.y>1.5);frame(2);
 assert.ok(!dust.visible);assert.ok(Math.abs(hero.position.z+.65)<.01);assert.ok(hero.position.y>=.15);
 assert.equal(find('Cottage facade').visible,false);const bed=scene.tapTargets.find(t=>t.id==='bed-7'),quilt=find('Bed quilt 7'),q=quilt.position.y;assert.equal(bed.cinematic(),COTTAGE_CLOSE_UPS['bed-7']);bed.onTap({});frame(1.9);assert.ok(quilt.position.y>q+.08);
 const table=scene.tapTargets.find(t=>t.id==='dining-table');frame(4);table.onTap({});frame(.85);assert.ok(Array.from({length:7},(_,i)=>find('Dwarf mug '+(i+1))).some(cup=>cup.position.y>1.03));
 frame(5);const target=scene.tapTargets.find(t=>t.id==='snow-white');assert.equal(target.cinematic(),COTTAGE_WONDERS.sweep);target.onTap({});frame(2);assert.ok(dust.visible);assert.ok(broom.position.distanceTo(hero.position)<2);frame(6);assert.ok(!dust.visible);assert.equal(target.cinematic(),COTTAGE_WONDERS.table);
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));loader.unload();
});

test('seven distinct dwarfs work at the crystal mine, cart rolls and tap reactions replay',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,4),find=name=>scene.scene.getObjectByName(name);
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.equal(new Set(DWARFS.map(d=>d.coat)).size,7);
 assert.equal(new Set(DWARFS.map(d=>d.role)).size,7);
 for(const d of DWARFS){
   assert.ok(find(d.name)&&find(d.name+' mining tool'));
   assert.ok(scene.tapTargets.some(t=>t.id===d.id));
 }
 assert.ok(find('Crystal mine entrance')&&find('Tunnel crystal veins').count>=30);
 assert.ok(find('Valley pines').count>=100&&find('Mine yard props'));
 const cart=find('Crystal mine cart'),wheel=find('Cart wheel'),spark=find('oak-crystals sparks'),oak=find('Oak'),joint=oak.getObjectByName('rightShoulder');
 const initial=joint.quaternion.clone();
 frame(2.6);assert.ok(joint.quaternion.angleTo(initial)>.1);assert.ok(spark.visible);
 frame(4.2);assert.equal(cart.position.z,-.9);assert.equal(wheel.rotation.x,0);
 frame(7.8);
 assert.ok(Math.abs(cart.position.z+.9)<.08);
 DWARFS.forEach((d,i)=>assert.ok(Math.abs(find(d.name).rotation.y-MINE_CAST[i].yaw)<.01));
 const target=scene.tapTargets.find(t=>t.id==='mine-cart');assert.ok(target.cinematic());target.onTap({});frame(2);
 assert.ok(cart.position.z>0);frame(6);assert.ok(target.cinematic());
 assert.equal(scene.tapTargets.find(t=>t.id==='oak').cinematic(),MINE_CLOSE_UPS.oak);frame(6);
 scene.tapTargets.find(t=>t.id==='oak-crystals').onTap({});frame(1.9);assert.ok(spark.visible);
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
 for(const d of DWARFS)assert.ok(find(d.name)&&scene.tapTargets.some(t=>t.id===d.id)&&!find('Cottage facade').visible);
 for(let replay=0;replay<2;replay++){
   scene.reset();const oak=find('Oak'),hip=oak.getObjectByName('leftHip'),knee=oak.getObjectByName('leftKnee'),q=hip.quaternion.clone();
   assert.ok(find('Oak spoon').visible && find('Cottage entrance').visible);
   frame(2);assert.ok(hip.quaternion.angleTo(q)<.01&&knee.rotation.x>1);
   assert.ok(Math.abs(oak.position.z-DINNER_CAST[0].z)<.01);
   assert.ok(!find('Moss spoon').visible);
 }
 const target=scene.tapTargets.find(t=>t.id==='cottage-instruments'),princess=scene.tapTargets.find(t=>t.id==='snow-white');assert.equal(target.cinematic(),DINNER_WONDERS.dance);
 target.onTap({});frame(2.7);assert.ok(find('Snow White').position.z>1.5,'she joins the dance');assert.equal(princess.cinematic(),null);assert.ok(find('Moss').getObjectByName('leftShoulder').rotation.x<-.4);
 frame(7);assert.equal(princess.cinematic(),DINNER_WONDERS.serve);princess.onTap({});frame(8);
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
 assert.equal(scene.tapTargets.map(t=>t.id).join(','),'queen,magic-cauldron,enchanted-apple,workshop-book,hand-mirror,raven');
 const matrix=new THREE.Matrix4(),later=new THREE.Matrix4();
 for(let repeat=0;repeat<2;repeat++){
   scene.reset();assert.ok(!queen.visible&&traveller.visible&&!swirl.visible);
   bubbles.getMatrixAt(3,matrix);frame(2);bubbles.getMatrixAt(3,later);
   assert.notDeepEqual(matrix.elements,later.elements);
   frame(5.8);assert.ok(!swirl.visible&&traveller.visible);assert.ok(Math.abs(apple.position.x-(BASKET.x+.06))<.02);
 }
 const tap=id=>scene.tapTargets.find(t=>t.id===id),target=tap('magic-cauldron'),her=tap('queen');
 assert.equal(target.cinematic(),WORKSHOP_WONDERS.apple);target.onTap({});
 frame(2);assert.ok(Math.abs(apple.position.x-POT.x)<.02);assert.equal(her.cinematic(),null);frame(7);assert.ok(Math.abs(apple.position.x-(BASKET.x+.06))<.02);
 assert.equal(her.cinematic(),WORKSHOP_WONDERS.disguise);her.onTap({});frame(3);assert.ok(queen.visible&&!traveller.visible);frame(5);assert.ok(traveller.visible&&!queen.visible&&!swirl.visible);
 assert.ok(!traveller.getObjectByName('Woven apple basket').visible,'the basket stands on the table');
 tap('enchanted-apple').onTap({});frame(1.9);assert.ok(halo.visible);frame(4);
 tap('hand-mirror').onTap({});frame(1);assert.ok(find('Snow White in the hand mirror').visible);
 const book=find('Magic storybook');tap('workshop-book').onTap({});frame(1.1);assert.ok(Math.abs(book.rotation.y)>.01);
 const budget=measureScene(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));loader.unload();
});

test('Snow White sleeps on the quilt among her animals; the apple and the animals answer a tap',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,7),find=name=>scene.scene.getObjectByName(name),tap=id=>scene.tapTargets.find(t=>t.id===id);
 const hero=find('Snow White'),traveller=find('Disguised Queen'),apple=find('Enchanted apple journey'),bite=find('Apple bite mark'),spell=find('Sleeping spell stars');
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);},asleep=()=>Math.abs(hero.rotation.z-Math.PI/2)<.01;
 for(const name of ['Seven Dwarfs cottage','Garden picnic quilt','Woven apple basket','Garden rose arch','Seven little shirts','Garden bees'])assert.ok(find(name),name);
 assert.ok(!find('Cottage front wall wireframe')&&find('Cottage flower petals').count>=1000&&find('Garden cabbages').count>=12);
 assert.equal(scene.tapTargets.map(t=>t.id).join(','),'snow-white,enchanted-apple,disguised-queen,garden-rabbit,fawn,garden-songbird,garden-watering-can,garden-beehive');
 for(let repeat=0;repeat<2;repeat++){
   scene.reset();frame(3);assert.ok(asleep()&&bite.visible&&!spell.visible&&traveller.visible&&!find('Oak').visible);assert.ok(Math.abs(apple.position.x+.72)<.02);
   hero.updateWorldMatrix(true,true);const bounds=new THREE.Box3();hero.traverse(n=>{if(n.isMesh&&n.material.visible!==false){n.geometry.computeBoundingBox();bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));}});assert.ok(bounds.min.y>=.035&&bounds.min.y<.25,'body rests above the quilt');
 }
 assert.equal(tap('enchanted-apple').cinematic(),APPLE_WONDERS.spell);tap('enchanted-apple').onTap({});frame(2.5);assert.ok(apple.position.y>.6&&find('Enchanted apple stars').visible&&asleep());
 assert.equal(tap('snow-white').cinematic(),null);frame(6);assert.ok(apple.position.y<.3);
 assert.equal(tap('snow-white').cinematic(),APPLE_WONDERS.comfort);tap('snow-white').onTap({});frame(3.5);assert.ok(spell.visible&&asleep());frame(5);assert.ok(asleep()&&!spell.visible);
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
 loader.unload();
});

test('seven dwarfs keep vigil at the glass bed; the prince offers help and the friends answer a tap',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,8),find=name=>scene.scene.getObjectByName(name),tap=id=>scene.tapTargets.find(t=>t.id===id);
 const hero=find('Snow White'),prince=find('The Prince'),glass=find('Glass top'),glints=find('Glass resting place glints');
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);},asleep=()=>Math.abs(hero.rotation.z-Math.PI/2)<.01;
 assert.ok(glass.material.transparent&&glass.material.opacity<.2&&glass.material.depthWrite===false);
 hero.updateWorldMatrix(true,true);const bodyBounds=new THREE.Box3();hero.traverse(n=>{if(n.isMesh&&n.material.visible!==false){n.geometry.computeBoundingBox();bodyBounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));}});
 assert.ok(bodyBounds.min.y>=.82&&bodyBounds.max.y<2.20&&bodyBounds.min.x> -1.78&&bodyBounds.max.x<1.78,'princess fits inside the transparent canopy above the cushion');
 assert.ok(find('Glade flower petals').count>=1000&&find('Glade butterfly 0')&&find('Vigil lantern')&&find('Prince circlet'));
 assert.equal(tap('glass-rest').pickObject.name,'Glass resting place frame');assert.ok(!tap('glass-rest').pickObject.getObjectByName('Glass top'));
 assert.ok(DWARFS.every(d=>find(d.name)&&tap(d.id))&&tap('fawn')&&tap('vigil-rabbit'));
 for(let repeat=0;repeat<2;repeat++){
   scene.reset();frame(1);assert.ok(prince.visible&&find('Glass canopy panes').visible&&!find('Vigil fireflies').visible&&asleep());
   assert.ok(Math.abs(prince.position.z-2.22)<.04);VIGIL_CAST.forEach((v,i)=>assert.ok(Math.abs(find(DWARFS[i].name).position.x-v.x)<.01));
 }
 const chest=prince.getObjectByName('chest'),upright=chest.rotation.x;assert.equal(tap('prince').cinematic(),SLEEPING_WONDERS.help);tap('prince').onTap({});frame(1.6);assert.ok(chest.rotation.x>upright+.15,'he bows');
 assert.equal(tap('snow-white').cinematic(),null);frame(7);assert.equal(tap('snow-white').cinematic(),SLEEPING_WONDERS.friends);tap('snow-white').onTap({});frame(2);assert.ok(glints.visible&&asleep());frame(7);assert.ok(asleep());
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));loader.unload();
});


test('everybody is at the feast; the drum starts the dance and Snow White thanks her friends, always awake',()=>{
 const {scene,loader}=buildScene(story.load().sceneFactories,9),find=name=>scene.scene.getObjectByName(name),tap=id=>scene.tapTargets.find(t=>t.id===id);
 const hero=find('Snow White'),prince=find('The Prince'),petals=find('Celebration falling petals'),magic=find('Fading enchantment stars');
 const frame=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
 assert.ok(find('Royal castle')&&find('Royal rest cushion')&&find('Celebration garlands')&&find('Celebration cake')&&find('Friend flower 6')&&find('Flower petals').count>1500);
 assert.ok(DWARFS.every(d=>find(d.name)&&tap(d.id))&&tap('fountain')&&tap('celebration-cake')&&tap('feast-rabbit'));
 for(let repeat=0;repeat<2;repeat++){
   scene.reset();frame(1);assert.ok(!petals.visible&&!magic.visible&&hero.rotation.z<.01&&hero.position.z>-.1&&prince.position.z>-.1);
   CELEBRATION_CAST.forEach((p,i)=>assert.ok(Math.abs(find(DWARFS[i].name).position.x-p.x)<.01));
 }
 const x=hero.position.x;assert.equal(tap('celebration-drum').cinematic(),CELEBRATION_WONDERS.dance);tap('celebration-drum').onTap({});frame(4.45);assert.ok(petals.visible&&hero.rotation.z<.01&&hero.position.x>x+1,'the pair turns round');
 assert.equal(tap('snow-white').cinematic(),null);frame(5.5);assert.ok(Math.abs(hero.position.x-x)<.03);
 assert.equal(tap('snow-white').cinematic(),CELEBRATION_WONDERS.thanks);tap('snow-white').onTap({});frame(9);assert.ok(Math.abs(hero.position.x-x)<.03&&tap('celebration-drum').cinematic());
 const budget=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(budget.meshes<=700&&budget.triangles<=500000,JSON.stringify(budget));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));loader.unload();
});
