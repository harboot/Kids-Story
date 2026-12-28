import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/beauty-and-the-beast/index.js';
import {VILLAGE_POSE,VILLAGE_REPLAY,villageGround,VILLAGE_LAYOUT} from '../stories/beauty-and-the-beast/village-scene.js';
import {checkScaleAndTempo,checkMergeSafety,checkColorMerge,checkCameraClearance,buildScene,measureScene,measurePlace} from './helpers/story-checks.mjs';
import {checkFilms} from './helpers/watch-checks.mjs';
checkScaleAndTempo(story,{main:{'the-broken-spell':'beast','the-last-petal':'beast','the-royal-dance':'beast','a-day-together':'beast','a-growing-friendship':'beast','the-enchanted-castle':'beast','belle-meets-the-beast':'beast','the-forbidden-rose':'beast','belles-village':'belle','lost-in-the-forest':'father'},scenery:/^(book-stall|bread-stall|flower-stall|fountain|castle|sign|fireflies|luminous-flowers|rose|skiff|brass-bloom|estate-gate|road-lantern|morning-birds|morning-dew|cricket|monkey|globe|atlas|seeds|robins|wheel|stars)$/,retap:true});
checkMergeSafety(story);
checkColorMerge(story,'belles-village');
checkCameraClearance(story.id,[{name:'Belle reads',plan:VILLAGE_REPLAY,pose:VILLAGE_POSE,ground:villageGround,reach:15}]);
checkFilms(story,{'the-broken-spell':{ground:finaleGround,hero:'Beast'},'the-last-petal':{ground:forestGround,hero:'Belle'},'the-royal-dance':{ground:roomGround,hero:'Beast'},'a-day-together':{ground:forestGround,hero:'Beast'},'a-growing-friendship':{ground:roomGround,hero:'Beast'},'the-enchanted-castle':{ground:roomGround,hero:'Beast'},'belle-meets-the-beast':{ground:gateGround,hero:'Beast'},'the-forbidden-rose':{ground:forestGround,hero:'Beast'},'lost-in-the-forest':{ground:forestGround,hero:'Belle’s father'},'belles-village':{ground:villageGround,hero:'Belle'}},{characters:['Beast','Belle','Belle’s father','Bookseller','Baker','Florist','Village walker']});
test('Belle explores the market, reads, greets her neighbours, and waves to her father in Watch mode',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,0),find=n=>scene.scene.getObjectByName(n);
  const belle=find('Belle'),father=find('Belle’s father'),book=find('Book front hinge'),drops=find('Fountain moving droplets');
  const run=s=>{for(let i=0;i<Math.round(s*60);i++){scene.watch.update(1/60);scene.update(1/60);}};
  const near=(p,x,z)=>Math.hypot(p.x-x,p.z-z)<.12;
  assert.ok(near(belle.position,VILLAGE_LAYOUT.belle.x,VILLAGE_LAYOUT.belle.z));
  assert.ok(find('Bookshop')&&find('Bakery')&&find('Belle’s home')&&find('Village flowers').count>=700&&find('Village pigeon 1'));
  assert.ok(find('Market plaza cobblestones').count>400&&find('Village broadleaf crowns').count>400);
  assert.equal(scene.tapTargets.length,10);
  assert.ok(drops.isInstancedMesh);
  const m=new THREE.Matrix4(),n=new THREE.Matrix4();drops.getMatrixAt(0,m);run(.5);drops.getMatrixAt(0,n);assert.notDeepEqual(m.elements,n.elements);
  for(let i=0;i<2;i++){
    scene.reset();scene.watch.start();run(24);
    assert.ok(near(belle.position,-2.15,-.8)&&book.rotation.y<-1.8);
    const faces=actor=>{
      const direction=new THREE.Vector3(0,0,1).applyQuaternion(belle.quaternion);
      const toward=actor.position.clone().sub(belle.position).setY(0).normalize();
      assert.ok(direction.dot(toward)>.97);
    };
    run(20);faces(find('Baker'));
    run(2);assert.ok(belle.position.x>1.7&&Math.abs(book.rotation.y)<.01);
    run(11);assert.ok(near(belle.position,.33,.38));
    run(7);faces(father);
    run(4);assert.ok(father.position.z<-1.2);
    scene.reset();assert.ok(near(belle.position,0,.25)&&near(father.position,1.66,.28));
  }
  const target=scene.tapTargets.find(t=>t.id==='belle');assert.ok(target.cinematic());target.onTap({});run(2);assert.ok(book.rotation.y<-1.8);
  run(4);assert.ok(Math.abs(book.rotation.y)<.01&&!target.cinematic());target.onTap({});run(2.6);assert.ok(target.cinematic());
  const stats=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

import {forestGround} from '../stories/beauty-and-the-beast/forest.js';
import {FOREST_POSE,FOREST_REPLAY} from '../stories/beauty-and-the-beast/forest-scene.js';
checkColorMerge(story,'lost-in-the-forest');
checkCameraClearance(story.id,[{name:'Forest fork',plan:FOREST_REPLAY,pose:FOREST_POSE,ground:forestGround,reach:15}]);
test('Father tries a side road, follows the lights and reaches the castle',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,1);
  const find=n=>scene.scene.getObjectByName(n),father=find('Belle’s father'),bugs=find('Firefly trail');
  assert.ok(find('Forest canopy').count>2000&&find('Moonstone castle'));
  for(let round=0;round<2;round++){
    scene.watch.start();
    for(let frame=1;frame<=69*60;frame++){
      scene.watch.update(1/60);scene.update(1/60);
      if(frame===28*60)assert.ok(father.position.x>2);
    }
    assert.ok(father.position.z<-10&&bugs.position.z<-9);
    scene.reset();assert.equal(father.position.z,0);assert.equal(bugs.position.z,-2);
  }
  const stats=measureScene(scene.scene);
  assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));
  loader.unload();
});

import {COURT_POSE,COURT_REPLAY} from '../stories/beauty-and-the-beast/court.js';
checkColorMerge(story,'the-forbidden-rose');
checkCameraClearance(story.id,[{name:'Rose garden',plan:COURT_REPLAY,pose:COURT_POSE,ground:forestGround,reach:15}]);
function watchScene(index,inspect){
  const {scene,loader}=buildScene(story.load().sceneFactories,index);
  const find=n=>scene.scene.getObjectByName(n);
  const stats=measureScene(scene.scene);
  assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));
  for(let i=0;i<2;i++){
    scene.watch.start();
    for(let frame=1;frame<=69*60;frame++){
      scene.watch.update(1/60);scene.update(1/60);
      if(frame%60===0)inspect(frame/60,find);
    }
    scene.reset();inspect(0,find);
  }
  loader.unload();
}
test('Father picks the rose before the Beast leaves the castle and speaks',()=>watchScene(2,(t,find)=>{
  const flower=find('Gift rose'),beast=find('Beast'),father=find('Belle’s father');
  const gate=find('Avenue gate leaf 1'),shadow=find('beast court shadow');
  assert.ok(find('Morning songbirds')&&find('Dew on garden leaves')&&find('Garden cricket')&&find('Peeking monkey'));
  if(t===0){
    assert.ok(beast.visible&&shadow.visible&&Math.abs(gate.rotation.y)===0);
    assert.ok(find('Gate of swallows')&&find('Swallow crest')&&find('Moonstone castle').rotation.y<-.8);
  }
  if(t===15)assert.equal(flower.position.x,-1.65);
  if(t>=1&&t<=26)assert.ok(!beast.visible&&!shadow.visible);
  if(t===24)assert.ok(flower.position.x>-1.5);
  if(t===30)assert.ok(beast.visible&&Math.abs(gate.rotation.y)>1&&beast.position.z>-10.2);
  if(t>=42&&t<=65){
    assert.ok(father.position.distanceTo(new THREE.Vector3(-.69,0,.57))<.002);
    assert.ok(beast.position.distanceTo(new THREE.Vector3(1.14,0,-.05))<.002);
    assert.ok(flower.position.distanceTo(father.position)<1.8);
  }
}));
test('Forest light fades from sunset to dusk and resets',()=>watchScene(1,(t,find)=>{
  const sun=find('Setting sun');
  assert.ok(find('Dusk sky'));
  assert.ok(find('Fireflies among the pines').count>=180&&find('Luminous castle flowers'));
  if(t===0)assert.equal(sun.position.y,12);
  if(t===69)assert.ok(sun.position.y<7);
}));

checkColorMerge(story,'belle-meets-the-beast');
import {gateGround} from '../stories/beauty-and-the-beast/meeting-scene.js';
checkCameraClearance(story.id,[{name:'Castle gate',plan:COURT_REPLAY,pose:COURT_POSE,ground:gateGround,reach:15}]);
test('Belle meets the Beast at the outer gate and Father goes home',()=>watchScene(3,(t,find)=>{
  const belle=find('Belle'),father=find('Belle’s father'),beast=find('Beast');
  const wall=find('Gate of swallows'),keep=find('Moonstone castle'),door=find('Avenue gate leaf 1');
  assert.ok(wall.position.z-keep.position.z>30&&keep.rotation.y>.5);
  assert.ok(find('Swallow crest')&&find('Gate lantern'));
  assert.ok(!find('Belle’s book')&&!find('Rose urn'));
  if(t===2)assert.equal(Math.abs(door.rotation.y),0);
  if(t===15)assert.ok(Math.abs(door.rotation.y)>1.4);
  if(t>=22&&t<=49){
    for(const [actor,x,z] of [[belle,-.45,.56],[father,-1.65,1.45],[beast,1.22,-.05]]){
      assert.ok(actor.position.distanceTo(new THREE.Vector3(x,0,z))<.002);
    }
  }
  if(t===69)assert.ok(belle.position.z<wall.position.z&&beast.position.z<belle.position.z&&father.position.z>7);
}));

checkColorMerge(story,'the-enchanted-castle');
import {roomGround} from '../stories/beauty-and-the-beast/room.js';
checkCameraClearance(story.id,[{name:'Gallery',plan:COURT_REPLAY,pose:COURT_POSE,ground:roomGround,reach:15}]);
test('Belle watches the skiff rise and the mechanical flower unfold',()=>watchScene(4,(t,find)=>{
  const ship=find('Cloud skiff'),petal=find('Brass petal 8');
  if(t===0)assert.ok(ship.position.y<1.4&&petal.rotation.x<.3);
  if(t===27)assert.ok(ship.position.y>2.4&&find('Belle').position.x<-1);
  assert.ok(!find('Belle’s book')&&find('Gallery balcony and furnishings'));
  assert.ok(find('Gallery chandelier').position.y>7);
  if(t===44){
    const belle=find('Belle');
    assert.ok(Math.sin(belle.rotation.y)>.96&&belle.position.x>-1.8);
  }
  if(t===56){
    assert.ok(petal.rotation.x>1.3&&find('Belle').position.x>1);
    const flower=find('Brass garden');
    flower.updateMatrixWorld(true);
    const center=flower.getWorldPosition(new THREE.Vector3());
    for(let i=0;i<10;i++){
      const hinge=find('Brass petal '+i);
      const base=hinge.getWorldPosition(new THREE.Vector3());
      const tip=hinge.localToWorld(new THREE.Vector3(0,.84,0));
      const radial=base.sub(center).setY(0).normalize();
      const direction=tip.sub(center).setY(0);
      assert.ok(direction.length()>.79&&direction.normalize().dot(radial)>.98,'petal '+i);
    }
  }
}));

checkColorMerge(story,'a-growing-friendship');
test('The globe turns, the island atlas opens and Belle reads',()=>watchScene(5,(t,find)=>{
  assert.ok(find('Left bookcase')&&find('Right bookcase')&&find('Brass book ladder'));
  const rack=find('Left bookcase');
  rack.updateWorldMatrix(true,true);
  assert.ok(new THREE.Box3().setFromObject(rack).max.y>9.5);
  if(t===25)assert.ok(find('Atlas seas').rotation.y>6);
  if(t===38)assert.ok(find('Island cover').rotation.z>2.8);
  if(t===46)assert.ok(find('Belle’s book').visible&&find('Book front hinge').rotation.y<-1.8);
  if(t===25)assert.ok(!find('Belle’s book').visible);
  if(t===0)assert.equal(find('Island cover').rotation.z,0);
}));

checkColorMerge(story,'a-day-together');
test('Robins land, greet Beast and return to the rowan',()=>watchScene(6,(t,find)=>{
  const flock=find('Winter robins');
  assert.equal(find('Rowan berry cluster').parent.name,'Berry branch -1');
  if(t===15||t===69)assert.ok(flock.position.x<-3);
  if(t===0||t===37)assert.ok(flock.position.y<1.6);
  if(t===44)assert.ok(find('Robin 1').position.y>.6);
}));

checkColorMerge(story,'the-royal-dance');
test('Dance partners circle twice, separate and wave goodbye',()=>watchScene(7,(t,find)=>{
  const b=find('Belle').position,h=find('Beast').position;
  if(t>=25&&t<46)assert.ok(Math.abs(b.distanceTo(h)-1.78)<.05);
  if(t===31)assert.ok(b.x>.75);
  if(t===69)assert.ok(b.z>4&&h.z<1);
}));

checkColorMerge(story,'the-last-petal');
test('Belle returns before the last petal falls and the light appears',()=>watchScene(8,(t,find)=>{
  const p=find('Last crimson petal'),light=find('First glimmer');
  assert.ok(find('Gate of swallows')&&find('Rose urn'));
  if(t>0&&t<30)assert.ok(!find('Beast').visible&&!find('Beast dizzy stars').visible);
  if(t===33)assert.ok(find('Beast').visible&&find('Beast dizzy stars').visible);
  if(t===0||t===47)assert.ok(!light.visible&&p.position.y>1.5);
  if(t===48)assert.ok(find('Belle').position.distanceTo(find('Beast').position)<1.6);
  if(t===59)assert.ok(p.position.y<.1&&!light.visible);
  if(t===69)assert.ok(light.visible&&light.scale.x>.9);
}));

checkColorMerge(story,'the-broken-spell');
import {finaleGround} from '../stories/beauty-and-the-beast/finale-scene.js';
test('The spell lifts before the garden expands and guests arrive',()=>watchScene(9,(t,find)=>{
  const prince=find('Prince'),spark=find('Spell sparks'),guests=find('Garden visitors');
  const fence=find('Small rose garden fence'),extension=find('Expanded rose garden');
  if(t===0)assert.ok(prince.visible&&!spark.visible&&extension.visible&&guests.visible);
  if(t===8)assert.ok(!prince.visible&&!spark.visible);
  if(t===17)assert.ok(spark.visible&&!prince.visible);
  if(t===26)assert.ok(prince.visible&&!spark.visible);
  if(t>=1&&t<60)assert.ok(fence.visible&&!extension.visible&&!guests.visible);
  if(t===69){
    assert.ok(!fence.visible&&extension.visible&&guests.visible&&guests.children.filter(n=>n.name.startsWith('Garden visitor')).length===10);
    assert.ok(prince.getWorldPosition(new THREE.Vector3()).z>1.8&&find('Belle').position.z>1.8);
  }
}));
test('Tapping the prince temporarily shows the Beast and the crown clears his eyes',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,9);
  const prince=scene.scene.getObjectByName('Prince'),crown=prince.getObjectByName('Open golden crown');
  const eye=prince.getObjectByName('eye');
  assert.ok(prince.visible&&crown.position.y>eye.position.y+eye.scale.y+.08);
  const target=scene.tapTargets.find(t=>t.id==='beast');
  assert.ok(prince.parent===target.object);
  target.onTap({});
  for(let i=0;i<120;i++)scene.update(1/60);
  assert.ok(!prince.visible);
  for(let i=0;i<210;i++)scene.update(1/60);
  assert.ok(prince.visible);
  loader.unload();
});

import {stories} from '../story.js';
import {storyActivities} from '../stories/activities.js';
import {sceneText} from '../core/story-text.js';
import {setLanguage} from '../core/i18n.js';
import {disposeObjectTree} from '../core/scene-loader.js';

test('Library entry loads ten films and one bilingual reading with shared sources',async()=>{
  const entry=stories[story.id],module=(await entry.loadModule()).default;
  const factories=module.load().sceneFactories;
  assert.equal(factories.length,11);
  assert.deepEqual(factories.map(f=>f.id),entry.scenes.map(s=>s.id));
  const {scene,loader}=buildScene(factories,10);
  try{
    for(const [code,title] of [['en','Beauty and the Beast'],['id','Si Cantik dan Si Buruk Rupa']]){
      setLanguage(code);
      const {reading}=sceneText(module,scene);
      assert.equal(reading.title,title);
      assert.equal(reading.sections.length,4);
      assert.ok(reading.facts[0].includes('1740')&&reading.facts[1].includes('1756'));
      assert.equal(new URL(reading.sources[0].url).hostname,'blogs.lib.umich.edu');
    }
  }finally{setLanguage('en');loader.unload();}
});
test('Homepage AR places Beast and reacts to a tap',async()=>{
  const module=(await stories[story.id].loadModule()).default;
  assert.equal(storyActivities.ar[story.id],'full-story');
  for(const calm of [false,true]){
    const model=module.arModels[storyActivities.ar[story.id]]({THREE,reducedMotion:()=>calm});
    const find=name=>model.object.getObjectByName(name);
    const tap=x=>model.tap(new THREE.Raycaster(new THREE.Vector3(x,.65,2),new THREE.Vector3(0,0,-1)));
    const glimmer=find('Medallion glimmer');
    const run=frames=>{for(let i=0;i<frames;i++)model.update(1/60);};
    assert.ok(find('Beast')&&find('AR Beast shadow'));
    for(const name of ['Belle','Prince','Hit area','Moonstone castle'])assert.ok(!find(name),name);
    assert.ok(!glimmer.visible);
    assert.equal(tap(2),false);
    for(let i=0;i<2;i++){
      assert.ok(tap(0));
      run(60);
      assert.ok(glimmer.visible);
      run(120);
      assert.ok(!glimmer.visible);
    }
    disposeObjectTree(model.object);
  }
});

import {walkPath} from '../stories/beauty-and-the-beast/walking.js';
test('Story paths turn before translating and plant their feet at a stop',()=>{
  const path=[[0,0,0,Math.PI],[5,3,0,0],[10,3,0,1]];
  const turning=walkPath(path,.3),moving=walkPath(path,2.5),stopped=walkPath(path,8);
  assert.equal(turning.x,0);
  assert.equal(turning.walk,0);
  assert.ok(moving.x>0&&moving.walk>0&&Math.abs(moving.yaw-Math.PI/2)<.001);
  assert.equal(stopped.x,3);
  assert.equal(stopped.walk,0);
});
