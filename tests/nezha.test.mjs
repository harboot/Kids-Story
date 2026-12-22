import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/nezha/index.js';
import {plannedScenes} from '../stories/nezha/metadata.js';
import {storyMetadata} from '../stories/catalog.js';
import {BIRTH_INTRO,BIRTH_TAP,estateGround} from '../stories/nezha/birth-scene.js';
import {CHILD_INTRO,BASKET_TAP,townGround} from '../stories/nezha/child-scene.js';
import {MASTER_INTRO,RING_TAP,templeGround} from '../stories/nezha/master-scene.js';
import {SEA_INTRO,WHIRL_TAP,coastGround} from '../stories/nezha/sea-scene.js';
import {PALACE_INTRO,TRANSFORM_TAP,SWIM_TAP,palaceGround} from '../stories/nezha/palace-scene.js';
import {BATTLE_INTRO,BATTLE_TAPS,stormGround} from '../stories/nezha/battle-scene.js';
import {WRATH_INTRO,WRATH_TAPS,floodGround} from '../stories/nezha/wrath-scene.js';
import {LOTUS_INTRO,LOTUS_TAPS,lakeGround} from '../stories/nezha/lotus-scene.js';
import {FESTIVAL_INTRO,FESTIVAL_TAPS,festivalGround} from '../stories/nezha/festival-scene.js';
import {PEACE_INTRO,PEACE_TAPS,realmGround} from '../stories/nezha/peace-scene.js';
import {buildScene,measureScene,checkMergeSafety,checkCameraClearance,checkScaleAndTempo} from './helpers/story-checks.mjs';
test('Nezha registered in Legends; ten completed scenes exposed',()=>{
  assert.equal(storyMetadata.nezha.category,'legends');
  assert.equal(plannedScenes.length,10);
  assert.deepEqual(story.load().sceneFactories.map(x=>x.id),['birth','child','master','sea','palace','prince','storm','lotus','hero','festival']);
  assert.deepEqual(story.load().sceneFactories.map(x=>x.id),story.scenes.map(x=>x.id));
});
test('Birth cinematic reveals baby, replay restores the closed pearl',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,0);
  const baby=scene.scene.getObjectByName('Baby Nezha');
  scene.reset();assert.equal(baby.visible,false);
  for(let i=0;i<750;i++)scene.update(1/60);
  assert.equal(baby.visible,true);
  for(const target of scene.tapTargets)assert.doesNotThrow(()=>target.onTap({}));
  scene.reset();assert.equal(baby.visible,false);
  loader.unload();
});
test('Market cinematic scatters and restores baskets',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,1);
  const b=scene.scene.getObjectByName('Woven basket 2');
  assert.ok(b);
  for(let i=0;i<340;i++)scene.update(1/60);
  assert.ok(b.position.x>.5);
  for(let i=0;i<460;i++)scene.update(1/60);
  assert.ok(Math.abs(b.position.x)<.05);
  scene.reset();assert.ok(Math.abs(b.position.x)<.05);
  loader.unload();
});
test('All scenes respond to taps and remain within budget',()=>{
  for(const [i,f] of story.load().sceneFactories.entries()){
    const {loader,scene}=buildScene(story.load().sceneFactories,i);
    for(let n=0;n<780;n++)scene.update(1/60);
    for(const target of scene.tapTargets){target.onTap({});for(let n=0;n<120;n++)scene.update(1/60);target.onTap({});}
    scene.reset();scene.update(1/60);
    const b=measureScene(scene.scene);
    assert.ok(b.meshes<=700&&b.triangles<=500000&&b.lights<=5,f.id+': '+JSON.stringify(b));
    loader.unload();
  }
});
test('Master training ring launches and returns',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,2);
  const ring=scene.scene.getObjectByName('Flying Universe Ring');
  assert.ok(ring);scene.reset();assert.equal(ring.visible,false);
  for(let i=0;i<330;i++)scene.update(1/60);
  assert.equal(ring.visible,true);
  for(let i=0;i<480;i++)scene.update(1/60);
  assert.equal(ring.visible,false);
  const target=scene.tapTargets.find(t=>t.id==='training-target');
  target.onTap({});for(let i=0;i<150;i++)scene.update(1/60);
  assert.equal(ring.visible,true);
  scene.reset();assert.equal(ring.visible,false);
  loader.unload();
});
test('Sea magic sash creates a whirlpool and returns to calm',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,3);
  const vortex=scene.scene.getObjectByName('Magic whirlpool'),sash=scene.scene.getObjectByName('Extended magical red sash');
  scene.reset();assert.equal(vortex.visible,false);assert.equal(sash.visible,false);
  for(let i=0;i<460;i++)scene.update(1/60);
  assert.equal(vortex.visible,true);assert.equal(sash.visible,true);
  for(let i=0;i<410;i++)scene.update(1/60);
  assert.equal(vortex.visible,false);assert.equal(sash.visible,false);
  const ripple=scene.tapTargets.find(t=>t.id==='sea-ripple');ripple.onTap({});
  for(let i=0;i<230;i++)scene.update(1/60);
  assert.equal(vortex.visible,true);
  scene.reset();assert.equal(vortex.visible,false);assert.equal(sash.visible,false);
  loader.unload();
});
checkMergeSafety(story);
checkCameraClearance('nezha',[
  {name:'birth',plan:BIRTH_INTRO,ground:estateGround},{name:'birth replay',plan:BIRTH_TAP,ground:estateGround},
  {name:'child',plan:CHILD_INTRO,ground:townGround},{name:'basket replay',plan:BASKET_TAP,ground:townGround},
  {name:'master',plan:MASTER_INTRO,ground:templeGround},{name:'ring replay',plan:RING_TAP,ground:templeGround},
  {name:'sea',plan:SEA_INTRO,ground:coastGround},{name:'whirl replay',plan:WHIRL_TAP,ground:coastGround},
  {name:'palace',plan:PALACE_INTRO,ground:palaceGround},{name:'prince transforms',plan:TRANSFORM_TAP,ground:palaceGround},{name:'dragon swims',plan:SWIM_TAP,ground:palaceGround},
  {name:'battle',plan:BATTLE_INTRO,ground:stormGround},...Object.entries(BATTLE_TAPS).map(([name,plan])=>({name:'battle '+name,plan,ground:stormGround})),
  {name:'wrath',plan:WRATH_INTRO,ground:floodGround},...Object.entries(WRATH_TAPS).map(([name,plan])=>({name:'wrath '+name,plan,ground:floodGround})),
  {name:'lotus',plan:LOTUS_INTRO,ground:lakeGround},...Object.entries(LOTUS_TAPS).map(([name,plan])=>({name:'lotus '+name,plan,ground:lakeGround})),
  {name:'hero',plan:PEACE_INTRO,ground:realmGround},...Object.entries(PEACE_TAPS).map(([name,plan])=>({name:'hero '+name,plan,ground:realmGround})),
  {name:'festival',plan:FESTIVAL_INTRO,ground:festivalGround},...Object.entries(FESTIVAL_TAPS).map(([name,plan])=>({name:'festival '+name,plan,ground:festivalGround}))
]);
checkScaleAndTempo(story,{main:{child:'nezha',master:'nezha',sea:'nezha',palace:'nezha',prince:'nezha',storm:'nezha',lotus:'nezha',hero:'nezha',festival:'nezha'},scenery:/birth-orb|koi-pond|lantern|bell|stall|basket-stack|heavy-stone|training-target|training-stone|practice-posts|boat-|sea-ripple|fish-stall|palace-gate|pearl-clam|golden-clam|coral-home|reef-fish|angel-fish|great-wave|thundercloud|waterspout|lighthouse|dolphins|dragon-king|warning-gong|rescue-boat|ducks|grand-lotus|pink-bud|golden-bud|koi|butterflies|storm-clouds|cranes|ao-bing-dragon|festival-drum|dancing-lion|fireworks/,retap:true});
test('The play camera stays close to Nezha in all scenes',()=>{
  for(let i=0;i<plannedScenes.length;i++){
    const {loader,scene}=buildScene(story.load().sceneFactories,i),{position,target,id}=scene.config,distance=Math.hypot(...position.map((n,k)=>n-target[k]));
    assert.ok(distance>4.8&&distance<6.1,`${id}: ${distance.toFixed(2)}`);loader.unload();
  }
});
test('Master courtyard: the paved floor, the grass and the cliff top are clearly apart',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,2),ground=scene.scene.getObjectByName('Mountain sanctuary terrain'),ray=new THREE.Raycaster();
  scene.scene.updateMatrixWorld(true);ground.traverse(o=>{if(o.isMesh)o.material.side=THREE.DoubleSide;});
  for(const [x,z] of [[1.3,1.1],[-2.1,1.7],[1.9,-2.3],[-5.9,.7],[.9,6.3]]){
    ray.set(new THREE.Vector3(x,3,z),new THREE.Vector3(0,-1,0));const tops=ray.intersectObject(ground,true).filter(h=>h.face.normal.y>.5||h.face.normal.y<-.5).slice(0,3).map(h=>h.point.y);
    for(let i=1;i<tops.length;i++)assert.ok(tops[i-1]-tops[i]>.015,`${x},${z}: ${tops.map(y=>y.toFixed(3))}`);
  }
  loader.unload();
});
