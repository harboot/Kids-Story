import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/nezha/index.js';
import {plannedScenes} from '../stories/nezha/metadata.js';
import {storyMetadata} from '../stories/catalog.js';
import {BIRTH_TAP,estateGround} from '../stories/nezha/birth-scene.js';
import {BASKET_TAP,townGround} from '../stories/nezha/child-scene.js';
import {RING_TAP,templeGround} from '../stories/nezha/master-scene.js';
import {WHIRL_TAP,coastGround} from '../stories/nezha/sea-scene.js';
import {TRANSFORM_TAP,SWIM_TAP,palaceGround} from '../stories/nezha/palace-scene.js';
import {BATTLE_TAPS,stormGround} from '../stories/nezha/battle-scene.js';
import {WRATH_TAPS,floodGround} from '../stories/nezha/wrath-scene.js';
import {LOTUS_TAPS,lakeGround} from '../stories/nezha/lotus-scene.js';
import {FESTIVAL_TAPS,festivalGround} from '../stories/nezha/festival-scene.js';
import {PEACE_TAPS,realmGround} from '../stories/nezha/peace-scene.js';
import {buildScene,measureScene,checkCameraClearance} from './helpers/story-checks.mjs';
test('Nezha registered in Legends; ten scenes and the closing page exposed',()=>{
  assert.equal(storyMetadata.nezha.category,'legends');
  assert.equal(plannedScenes.length,10);
  assert.deepEqual(story.load().sceneFactories.map(x=>x.id),['birth','child','master','sea','palace','prince','storm','lotus','hero','festival','full-story']);
  assert.deepEqual(story.load().sceneFactories.map(x=>x.id),story.scenes.map(x=>x.id));
});
test('Birth and market Watch films start on request and restore Play',()=>{
  for(const index of [0,1]){
    const {loader,scene}=buildScene(story.load().sceneFactories,index);
    assert.equal(scene.config.intro,undefined);
    assert.equal(scene.watch.playing,false);
    assert.equal(scene.watch.duration,70);
    assert.equal(scene.watch.captionTimes.length,7);
    scene.watch.start();
    assert.equal(scene.watch.playing,true);
    scene.reset();
    assert.equal(scene.watch.playing,false);
    for(const target of scene.tapTargets)assert.doesNotThrow(()=>target.onTap({}));
    loader.unload();
  }
});
test('All scenes respond to taps and remain within budget',()=>{
  for(const [i,f] of plannedScenes.entries()){ // the reading page has no 3D scene
    const {loader,scene}=buildScene(story.load().sceneFactories,i);
    for(let n=0;n<780;n++)scene.update(1/60);
    for(const target of scene.tapTargets){target.onTap({});for(let n=0;n<120;n++)scene.update(1/60);target.onTap({});}
    scene.reset();scene.update(1/60);
    const b=measureScene(scene.scene);
    assert.ok(b.meshes<=700&&b.triangles<=500000,f.id+': '+JSON.stringify(b));
    loader.unload();
  }
});
test('Master and sea Watch films start on request and restore Play',()=>{
  for(const index of [2,3]){
    const {loader,scene}=buildScene(story.load().sceneFactories,index);
    assert.equal(scene.config.intro,undefined);
    assert.equal(scene.watch.playing,false);
    assert.equal(scene.watch.duration,70);
    assert.equal(scene.watch.captionTimes.length,7);
    scene.watch.start();
    assert.equal(scene.watch.playing,true);
    scene.reset();
    assert.equal(scene.watch.playing,false);
    for(const target of scene.tapTargets)assert.doesNotThrow(()=>target.onTap({}));
    loader.unload();
  }
});
test('Palace and battle Watch films start on request and restore Play',()=>{
  for(const index of [4,5]){
    const {loader,scene}=buildScene(story.load().sceneFactories,index);
    assert.equal(scene.config.intro,undefined);
    assert.equal(scene.watch.playing,false);
    assert.equal(scene.watch.duration,70);
    assert.equal(scene.watch.captionTimes.length,7);
    scene.watch.start();
    assert.equal(scene.watch.playing,true);
    scene.reset();
    assert.equal(scene.watch.playing,false);
    for(const target of scene.tapTargets)assert.doesNotThrow(()=>target.onTap({}));
    loader.unload();
  }
});
test('Storm and lotus Watch films start on request and restore Play',()=>{
  for(const index of [6,7]){
    const {loader,scene}=buildScene(story.load().sceneFactories,index);
    assert.equal(scene.config.intro,undefined);
    assert.equal(scene.watch.playing,false);
    assert.equal(scene.watch.duration,70);
    assert.equal(scene.watch.captionTimes.length,7);
    scene.watch.start();
    assert.equal(scene.watch.playing,true);
    scene.reset();
    assert.equal(scene.watch.playing,false);
    for(const target of scene.tapTargets)assert.doesNotThrow(()=>target.onTap({}));
    loader.unload();
  }
});
test('Hero and festival Watch films start on request and restore Play',()=>{
  for(const index of [8,9]){
    const {loader,scene}=buildScene(story.load().sceneFactories,index);
    assert.equal(scene.config.intro,undefined);
    assert.equal(scene.watch.playing,false);
    assert.equal(scene.watch.duration,70);
    assert.equal(scene.watch.captionTimes.length,7);
    scene.watch.start();
    assert.equal(scene.watch.playing,true);
    scene.reset();
    assert.equal(scene.watch.playing,false);
    for(const target of scene.tapTargets)assert.doesNotThrow(()=>target.onTap({}));
    loader.unload();
  }
});
checkCameraClearance('nezha',[
  {name:'birth replay',plan:BIRTH_TAP,ground:estateGround},
  {name:'basket replay',plan:BASKET_TAP,ground:townGround},
  {name:'ring replay',plan:RING_TAP,ground:templeGround},
  {name:'whirl replay',plan:WHIRL_TAP,ground:coastGround},
  {name:'prince transforms',plan:TRANSFORM_TAP,ground:palaceGround},{name:'dragon swims',plan:SWIM_TAP,ground:palaceGround},
  ...Object.entries(BATTLE_TAPS).map(([name,plan])=>({name:'battle '+name,plan,ground:stormGround})),
  ...Object.entries(WRATH_TAPS).map(([name,plan])=>({name:'wrath '+name,plan,ground:floodGround})),
  ...Object.entries(LOTUS_TAPS).map(([name,plan])=>({name:'lotus '+name,plan,ground:lakeGround})),
  ...Object.entries(PEACE_TAPS).map(([name,plan])=>({name:'hero '+name,plan,ground:realmGround})),
  ...Object.entries(FESTIVAL_TAPS).map(([name,plan])=>({name:'festival '+name,plan,ground:festivalGround}))
]);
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
