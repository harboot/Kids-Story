import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/beauty-and-the-beast/index.js';
import {VILLAGE_POSE,VILLAGE_REPLAY,villageGround,VILLAGE_LAYOUT,VILLAGE_FILM} from '../stories/beauty-and-the-beast/village-scene.js';
import {checkScaleAndTempo,checkMergeSafety,checkColorMerge,checkCameraClearance,buildScene,measureScene,measurePlace} from './helpers/story-checks.mjs';
import {checkFilms} from './helpers/watch-checks.mjs';
checkScaleAndTempo(story,{main:{'the-broken-spell':'beast','the-last-petal':'beast','the-royal-dance':'beast','a-day-together':'beast','a-growing-friendship':'beast','the-enchanted-castle':'beast','belle-meets-the-beast':'beast','the-forbidden-rose':'beast','belles-village':'belle','lost-in-the-forest':'father'},scenery:/^(book-stall|bread-stall|flower-stall|fountain|castle|sign|fireflies|luminous-flowers|rose|hay-cart|cat|owl|windmill|skiff|brass-bloom|estate-gate|road-lantern|swallows|morning-birds|morning-dew|cricket|squirrel|globe|atlas|ladder|snowman|musicians|seeds|robins|wheel|stars)$/,retap:true});
checkMergeSafety(story);
checkColorMerge(story,'belles-village');
checkCameraClearance(story.id,[{name:'Belle reads',plan:VILLAGE_REPLAY,pose:VILLAGE_POSE,ground:villageGround,reach:15}]);
checkFilms(story,{'the-broken-spell':{ground:finaleGround,hero:'Beast'},'the-last-petal':{ground:gardenGround,hero:'Belle'},'the-royal-dance':{ground:palaceGround,hero:'Beast'},'a-day-together':{ground:winterGround,hero:'Beast'},'a-growing-friendship':{ground:palaceGround,hero:'Beast'},'the-enchanted-castle':{ground:palaceGround,hero:'Beast'},'belle-meets-the-beast':{ground:gateGround,hero:'Beast'},'the-forbidden-rose':{ground:gardenGround,hero:'Beast'},'lost-in-the-forest':{ground:trailGround,hero:'Belle’s father'},'belles-village':{ground:villageGround,hero:'Belle'}},{characters:['Beast','Belle','Belle’s father','Bookseller','Baker','Florist','Village walker']});
/** Plays a scene's film to the end; `inspect(second, find, scene)` runs on every whole second. */
function playFilm(index,inspect){
  const {scene,loader}=buildScene(story.load().sceneFactories,index),find=name=>scene.scene.getObjectByName(name);
  scene.watch.start();
  for(let frame=1;frame<scene.watch.duration*60;frame++){scene.watch.update(1/60);scene.update(1/60);if(frame%60===0)inspect(frame/60,find,scene);}
  scene.reset();inspect(0,find,scene);loader.unload();
}
const flat=(a,b)=>Math.hypot(a.position.x-b.position.x,a.position.z-b.position.z);
test('Belle reads on her way, gets a book and a bun, tells the story, asks for a rose and waves goodbye',()=>{
  const F=VILLAGE_FILM,L=VILLAGE_LAYOUT;let apart=0;
  playFilm(0,(t,find)=>{
    const belle=find('Belle'),father=find('Belle’s father'),open=find('Book front hinge').rotation.z;
    if(t===3||t===F.reading+4)assert.ok(open<.3,'her book is open');
    if(t===F.pigeons+5)assert.ok(find('Village pigeon 1').position.y>.4&&open>2,'the pigeons fly up');
    if(t===F.books+5)assert.ok(flat(belle,find('Bookseller'))<1.6);
    if(t===F.bread+5)assert.ok(flat(belle,find('Baker'))<1.6);
    if(t===F.hug+4)assert.ok(flat(belle,father)<.8);
    if(t===F.goodbye+1)apart=flat(belle,father);
    if(t===F.end-1)assert.ok(flat(belle,father)>apart+2);
    if(t===0)assert.ok(flat(belle,{position:L.belle})<.01&&flat(father,{position:L.father})<.01&&open>3);
  });
});
test('The village is wide and alive, and a tap on Belle lets paper birds out of her book',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,0),find=name=>scene.scene.getObjectByName(name),run=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  for(const name of ['Bookshop','Bakery','Belle’s home','Windmill','Hay cart','Bunting','Trees (round)'])assert.ok(find(name),name);
  const drops=find('Fountain moving droplets'),m=new THREE.Matrix4(),n=new THREE.Matrix4();drops.getMatrixAt(0,m);run(.5);drops.getMatrixAt(0,n);assert.notDeepEqual(m.elements,n.elements);
  const target=scene.tapTargets.find(t=>t.id==='belle');assert.ok(target.cinematic());target.onTap({});run(3);
  assert.ok(find('Paper birds').visible&&find('Book front hinge').rotation.z<.3&&!target.cinematic());
  run(6);assert.ok(!find('Paper birds').visible);target.onTap({});run(4);assert.ok(target.cinematic());
  for(const id of ['windmill','cat','bread-stall']){const far=scene.tapTargets.find(t=>t.id===id);assert.ok(far.cinematic().duration>3);far.onTap({});run(6);}
  const stats=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});

import {forestGround} from '../stories/beauty-and-the-beast/forest.js';
import {FOREST_POSE,FOREST_REPLAY,FOREST_FILM,TRAIL,trailGround} from '../stories/beauty-and-the-beast/forest-scene.js';
checkColorMerge(story,'lost-in-the-forest');
checkCameraClearance(story.id,[{name:'Father sees a rose of light',plan:FOREST_REPLAY,pose:FOREST_POSE,ground:trailGround,reach:15}]);
test('Father comes back to the same sign, follows the fireflies and the castle doors open by themselves',()=>{
  const F=FOREST_FILM,sign={position:{x:TRAIL.sign[0],z:TRAIL.sign[1]}};
  playFilm(1,(t,find)=>{
    const father=find('Belle’s father'),door=find('Castle door 1');
    if(t===F.fork+4||t===F.again+5)assert.ok(flat(father,sign)<2);
    if(t===F.turn+6)assert.ok(father.position.x>2);
    if(t===F.castle+5)assert.ok(father.position.z<-15);
    if(t===F.hello+5)assert.ok(Math.abs(door.rotation.y)<.01);
    if(t===F.end-1)assert.ok(Math.abs(door.rotation.y)>1.5&&father.position.z<TRAIL.door);
    if(t===0)assert.ok(Math.abs(father.position.z)<.01&&Math.abs(door.rotation.y)<.01);
  });
});
test('The forest is wide, and a tap on Father lets the fireflies draw a rose above him',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,1),find=name=>scene.scene.getObjectByName(name),run=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  assert.ok(find('Trees (pine)').count>250&&find('Owl')&&find('Castle windows'));
  const target=scene.tapTargets.find(t=>t.id==='father'),flies=find('Fireflies'),m=new THREE.Matrix4(),p=new THREE.Vector3();
  const above=()=>{let n=0;for(let i=0;i<64;i++){flies.getMatrixAt(i,m);p.setFromMatrixPosition(m);if(p.y>1.7&&Math.hypot(p.x,p.z)<1)n++;}return n;};
  assert.ok(above()<20);target.onTap({});run(5);assert.ok(above()>50,`${above()} fireflies`);
  run(4);assert.ok(target.onTap);const stats=measureScene(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));
  loader.unload();
});

import {COURT_POSE,COURT_REPLAY} from '../stories/beauty-and-the-beast/court.js';
import {ROSE_POSE,ROSE_REPLAY,ROSE_FILM,ROSE_LAYOUT,gardenGround} from '../stories/beauty-and-the-beast/rose-scene.js';
checkColorMerge(story,'the-forbidden-rose');
checkCameraClearance(story.id,[{name:'The Beast and the enchanted rose',plan:ROSE_REPLAY,pose:ROSE_POSE,ground:gardenGround,reach:15}]);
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
test('Father picks one rose, the Beast comes through the gate, and Father takes the rose home',()=>{
  const F=ROSE_FILM,L=ROSE_LAYOUT,apart=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);let grown;
  playFilm(2,(t,find)=>{
    const gift=find('Gift rose').position,beast=find('Beast'),father=find('Belle’s father'),gate=find('Avenue gate leaf 1');
    if(t===F.birds)grown=gift.clone();
    if(t===F.pick)assert.ok(apart(gift,grown)<.01,'it grows on the bush');
    if(t===F.steps)assert.ok(!beast.visible&&apart(gift,father.position)<1.6&&apart(gift,grown)>.3);
    if(t===F.steps+4)assert.ok(beast.visible&&Math.abs(gate.rotation.y)>1);
    if(t===F.sorry+3)assert.ok(flat(beast,{position:L.beast})<.05&&flat(father,{position:L.father})<.05);
    if(t===F.alone-1)assert.ok(father.position.z>3&&apart(gift,father.position)<1.8);
    if(t===F.alone+3)assert.ok(!father.visible&&!find('Gift rose').visible);
    if(t===0)assert.ok(beast.visible&&father.visible&&apart(gift,grown)<.01);
  });
});
test('The garden: roses, gate and castle stay light, and a tap on the Beast wakes the enchanted rose',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,2),find=name=>scene.scene.getObjectByName(name),run=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  assert.ok(find('Rose bushes').count>40&&find('Gate of swallows')&&find('Glass bell')&&!find('Petal whirl').visible);
  scene.tapTargets.find(t=>t.id==='beast').onTap({});run(3);assert.ok(find('Petal whirl').visible);run(5);assert.ok(!find('Petal whirl').visible);
  const stats=measureScene(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));loader.unload();
});

checkColorMerge(story,'belle-meets-the-beast');
import {MEETING_POSE,MEETING_REPLAY,MEETING_FILM,MEETING_LAYOUT,gateGround} from '../stories/beauty-and-the-beast/meeting-scene.js';
checkCameraClearance(story.id,[{name:'The Beast gives Belle a rose',plan:MEETING_REPLAY,pose:MEETING_POSE,ground:gateGround,reach:15}]);
test('The gate opens, Belle chooses to stay, hugs her father, and walks in with the Beast',()=>{
  const F=MEETING_FILM,L=MEETING_LAYOUT;
  playFilm(3,(t,find)=>{
    const belle=find('Belle'),father=find('Belle’s father'),beast=find('Beast'),gate=find('Avenue gate leaf 1');
    if(t===3)assert.ok(Math.abs(gate.rotation.y)<.01&&!beast.visible);
    if(t===F.beast+2)assert.ok(Math.abs(gate.rotation.y)>1.3&&beast.visible);
    if(t===F.offer+3)for(const [who,at] of [[belle,L.belle],[father,L.father],[beast,L.beast]])assert.ok(flat(who,{position:at})<.02);
    if(t===F.goodbye+5)assert.ok(flat(belle,father)<.8);
    if(t===F.walk-1)assert.ok(father.position.z>5);
    if(t===F.end-1)assert.ok(belle.position.z<-4.5&&beast.position.z<-4.5&&!father.visible);
    if(t===0)assert.ok(flat(belle,{position:L.belle})<.01&&father.visible);
  });
});
test('A tap on the Beast: he gives Belle a rose',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,3),find=name=>scene.scene.getObjectByName(name),run=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  const rose=find('Beast’s rose'),far=who=>Math.hypot(rose.position.x-find(who).position.x,rose.position.z-find(who).position.z);
  assert.ok(!rose.visible&&find('Avenue cypresses').count>20);scene.tapTargets.find(t=>t.id==='beast').onTap({});
  run(3);assert.ok(rose.visible&&far('Beast')<far('Belle'));run(2.5);assert.ok(far('Belle')<far('Beast'));run(3);assert.ok(!rose.visible);
  const stats=measureScene(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));loader.unload();
});

checkColorMerge(story,'the-enchanted-castle');
import {roomGround} from '../stories/beauty-and-the-beast/room.js';
import {palaceGround} from '../stories/beauty-and-the-beast/palace.js';
import {HALL_POSE,HALL_REPLAY,HALL_FILM,HALL_LAYOUT} from '../stories/beauty-and-the-beast/enchanted-scene.js';
checkCameraClearance(story.id,[{name:'Great hall',plan:HALL_REPLAY,pose:HALL_POSE,ground:palaceGround,reach:15}]);
test('Candles, teapot, ship and brass flower greet Belle, then the shy Beast comes to tea',()=>{
  const F=HALL_FILM,L=HALL_LAYOUT;
  playFilm(4,(t,find)=>{
    const belle=find('Belle'),beast=find('Beast'),ship=find('Cloud ship'),petal=find('Brass petal 8');
    if(t===0)assert.ok(ship.position.y<1.7&&petal.rotation.x<.2&&flat(belle,{position:L.belle})<.02&&flat(beast,{position:L.beast})<.02);
    if(t>0&&t<F.watcher)assert.ok(!beast.visible,'nobody is seen yet at '+t);
    if(t===F.tea+4)assert.ok(find('Poured tea').visible&&find('Teapot').rotation.z>.5);
    if(t===F.thanks)assert.ok(!find('Poured tea').visible);
    if(t===F.ship+4)assert.ok(ship.position.y>2.6);
    if(t===F.flower+6){
      const flower=find('Brass blossom');flower.updateWorldMatrix(true,true);
      const center=flower.getWorldPosition(new THREE.Vector3());
      for(let i=0;i<10;i++){
        const hinge=find('Brass petal '+i),base=hinge.getWorldPosition(new THREE.Vector3()),tip=hinge.localToWorld(new THREE.Vector3(0,.8,0));
        assert.ok(tip.sub(center).setY(0).normalize().dot(base.sub(center).setY(0).normalize())>.98,'petal '+i);
      }
      assert.ok(petal.rotation.x>.7);
    }
    if(t===F.shy+5)assert.ok(beast.visible&&flat(belle,beast)<2);
  });
});
test('A tap on the Beast sends the ship round the hall, and it lands again',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,4),ship=scene.scene.getObjectByName('Cloud ship'),run=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  scene.tapTargets.find(t=>t.id==='beast').onTap({});run(4);assert.ok(ship.position.y>2.5);run(5);assert.ok(ship.position.y<1.7);
  const stats=measureScene(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));loader.unload();
});

checkColorMerge(story,'a-growing-friendship');
import {LIBRARY_POSE,LIBRARY_REPLAY,LIBRARY_FILM,LIBRARY_LAYOUT} from '../stories/beauty-and-the-beast/library-scene.js';
checkCameraClearance(story.id,[{name:'Library',plan:LIBRARY_REPLAY,pose:LIBRARY_POSE,ground:palaceGround,reach:15}]);
test('Belle opens her eyes to the books, the globe turns, the atlas opens and the whale swims out with the hat',()=>{
  const F=LIBRARY_FILM,L=LIBRARY_LAYOUT;let turned;
  playFilm(5,(t,find)=>{
    const whale=find('Story whale'),hat=find('Sailor’s hat'),cover=find('Atlas cover').rotation.z,globe=find('Atlas seas').rotation.y;
    assert.ok(Number.isFinite(globe));
    if(t===0)assert.ok(cover===0&&!whale.visible&&flat(find('Belle'),{position:L.belle})<.02);
    if(t===F.globe)turned=globe;
    if(t===F.atlas)assert.ok(globe-turned>6&&cover<.1);
    if(t===F.sailor)assert.ok(cover>2.9&&whale.visible&&whale.position.y<1.5&&hat.position.y<1.6);
    if(t===F.laugh)assert.ok(whale.position.y>2.7&&whale.scale.x>.7&&hat.position.y>whale.position.y+.2);
    if(t===F.daily)assert.ok(cover<.1&&!whale.visible&&!hat.visible);
  });
});
test('A tap on the Beast: the whale leaves the atlas, swims round and goes home',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,5),whale=scene.scene.getObjectByName('Story whale'),run=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  scene.tapTargets.find(t=>t.id==='beast').onTap({});run(4.5);assert.ok(whale.visible&&whale.position.y>2.5);run(6);assert.ok(!whale.visible);
  assert.ok(scene.scene.getObjectByName('Books').count>900);
  const stats=measureScene(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));loader.unload();
});

checkColorMerge(story,'a-day-together');
import {WINTER_POSE,WINTER_REPLAY,WINTER_FILM,WINTER_LAYOUT,winterGround} from '../stories/beauty-and-the-beast/winter-scene.js';
checkCameraClearance(story.id,[{name:'Winter garden',plan:WINTER_REPLAY,pose:WINTER_POSE,ground:winterGround,reach:15}]);
test('Robins land, one sits on the Beast’s paw, then comes the snowman and a snowball on his own head',()=>{
  const F=WINTER_FILM,L=WINTER_LAYOUT,far=(a,b)=>a.position.distanceTo(b.position);
  playFilm(6,(t,find)=>{
    const robin=find('Robin 1'),second=find('Robin 2'),beast=find('Beast'),man=find('Horned snowman'),ball=find('Rolling snowball'),hat=find('Snow on his head');
    if(t===F.seeds)assert.ok(robin.position.x<-2&&!man.visible);
    if(t===F.birds+5)assert.ok(second.position.y<1.5&&Math.abs(second.position.x)<1.2);
    if(t===F.paw+4)assert.ok(flat(robin,beast)<1.3&&robin.position.y>1,'on his paw');
    if(t===F.roll+6)assert.ok(ball.visible&&ball.scale.x>.6);
    if(t===F.man+6)assert.ok(man.visible&&find('Snowman horns').visible&&!ball.visible);
    if(t===F.oops+2)assert.ok(ball.position.y>2.9&&!hat.visible);
    if(t===F.happy)assert.ok(!ball.visible&&hat.visible&&hat.position.y>2);
    if(t===0)assert.ok(man.visible&&!hat.visible&&flat(beast,{position:L.beast})<.02);
  });
});
test('A tap on the Beast: a robin visits his paw and flies back to the tray',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,6),find=name=>scene.scene.getObjectByName(name),run=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  scene.tapTargets.find(t=>t.id==='beast').onTap({});run(4);assert.ok(flat(find('Robin 1'),find('Beast'))<1.3);run(6);assert.ok(find('Robin 1').position.z<-1.5);
  const stats=measureScene(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));loader.unload();
});

checkColorMerge(story,'the-royal-dance');
import {DANCE_POSE,DANCE_REPLAY,DANCE_FILM,DANCE_LAYOUT} from '../stories/beauty-and-the-beast/dance-scene.js';
import {HOLD} from '../stories/beauty-and-the-beast/characters.js';
checkCameraClearance(story.id,[{name:'Ballroom',plan:DANCE_REPLAY,pose:DANCE_POSE,ground:palaceGround,reach:15}]);
/** True while the two stand in each other's arms, face to face. */
const embraced=(a,b)=>Math.abs(flat(a,b)-HOLD)<.03&&Math.cos(a.rotation.y-b.rotation.y)<-.98;
test('He asks, they waltz face to face, the music ends and he lets her go to her father',()=>{
  const F=DANCE_FILM,L=DANCE_LAYOUT;
  playFilm(7,(t,find)=>{
    const belle=find('Belle'),beast=find('Beast');
    if(t===3)assert.ok(!belle.visible&&beast.visible);
    if(t>F.round&&t<F.moon)assert.ok(embraced(belle,beast),'in step at '+t);
    if(t===F.miss+3)assert.ok(flat(belle,beast)>1.1);
    if(t===F.end-1)assert.ok(belle.position.x<-3&&beast.position.x>.5);
    if(t===0)assert.ok(belle.visible&&flat(belle,{position:L.belle})<.02&&flat(beast,{position:L.beast})<.02);
  });
});
test('A tap on the Beast: one round of the waltz, then both are back in their places',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,7),find=name=>scene.scene.getObjectByName(name),run=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  scene.tapTargets.find(t=>t.id==='beast').onTap({});run(5.5);assert.ok(embraced(find('Belle'),find('Beast')));run(6.5);assert.ok(flat(find('Beast'),{position:DANCE_LAYOUT.beast})<.02);
  const stats=measureScene(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));loader.unload();
});

checkColorMerge(story,'the-last-petal');
import {PETAL_POSE,PETAL_REPLAY,PETAL_FILM,PETAL_LAYOUT} from '../stories/beauty-and-the-beast/petal-scene.js';
checkCameraClearance(story.id,[{name:'Evening garden',plan:PETAL_REPLAY,pose:PETAL_POSE,ground:gardenGround,reach:15}]);
test('Belle comes back before the last petal falls, and then the first golden light appears',()=>{
  const F=PETAL_FILM,L=PETAL_LAYOUT;let high;
  playFilm(8,(t,find)=>{
    const petal=find('Last crimson petal'),light=find('Golden glimmer'),belle=find('Belle'),beast=find('Beast');
    if(t===1)high=petal.position.y;
    if(t>0&&t<F.found)assert.ok(!beast.visible);
    if(t===F.friend)assert.ok(beast.visible&&flat(belle,beast)<1.1&&beast.position.y<-.2&&petal.position.y===high);
    if(t===F.love)assert.ok(petal.position.y<high-.4&&!light.visible,'the petal is down and there is no light yet');
    if(t===F.light+3)assert.ok(light.visible&&light.count<40);
    if(t===F.end-1)assert.ok(light.count>140);
    if(t===0)assert.ok(!light.visible&&petal.position.y===high&&flat(beast,{position:L.beast})<.02);
  });
});
test('A tap on the Beast: golden lights draw a rose and go out again',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,8),light=scene.scene.getObjectByName('Golden glimmer'),run=s=>{for(let i=0;i<s*60;i++)scene.update(1/60);};
  scene.tapTargets.find(t=>t.id==='beast').onTap({});run(4.5);assert.ok(light.visible&&light.count>100);run(5);assert.ok(!light.visible);
  const stats=measureScene(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));loader.unload();
});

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
