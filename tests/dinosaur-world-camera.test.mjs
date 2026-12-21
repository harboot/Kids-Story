import assert from 'node:assert/strict';
import {test} from 'node:test';
import {assertCameraClear} from './helpers/story-checks.mjs';
import {createSceneOrbit} from '../core/scene-orbit.js';
import {TRICERATOPS_INTRO,TRICERATOPS_POSE,triceratopsGround} from '../stories/dinosaur-world/triceratops-scene.js';
for(const scale of [1,1.45])test('Triceratops camera reveal clears ground at scale '+scale,()=>assertCameraClear(TRICERATOPS_INTRO,triceratopsGround,23,scale,TRICERATOPS_POSE));
test('human view rotates from a fixed eye and looks almost straight up',()=>{
  const position=[3.1,1.59,3.2],orbit=createSceneOrbit({position,target:[0,1.9,0],rotateInPlace:true,lookUpLimit:87,lookDownLimit:75});
  orbit.drag(80,100,100,100);orbit.update(1/60);
  assert.deepEqual(orbit.pose().position,position);
  assert.ok(orbit.pose().target[1]>position[1]+20);
});
