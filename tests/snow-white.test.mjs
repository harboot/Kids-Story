import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/snow-white/index.js';
import {GARDEN_POSE,GARDEN_INTRO,GARDEN_CINEMATIC,gardenGround} from '../stories/snow-white/royal-garden-scene.js';
import {buildScene,checkScaleAndTempo,checkMergeSafety,checkCameraClearance,measureScene,measurePlace} from './helpers/story-checks.mjs';

checkScaleAndTempo(story,{main:'snow-white',scenery:/^fountain$/,retap:true});
checkMergeSafety(story);
checkCameraClearance(story.id,[{name:'garden opening',plan:GARDEN_INTRO,ground:gardenGround,pose:GARDEN_POSE,reach:40},{name:'garden greeting',plan:GARDEN_CINEMATIC,ground:gardenGround,pose:GARDEN_POSE,reach:40}]);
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
