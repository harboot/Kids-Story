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

import {createFadeTransition} from '../core/cinematic.js';
test('human view switching uses a slow fade in both directions, switching only when fully covered',()=>{
  let opacity=0,switches=0;
  const fade=createFadeTransition({setOpacity:v=>{opacity=v;}});
  for(let i=0;i<2;i++){
    assert.equal(fade.start(()=>{assert.equal(opacity,1);switches++;},{fadeOut:.48,fadeIn:.62}),true);
    fade.update(.24);assert.ok(opacity>0&&opacity<1);assert.equal(switches,i);
    fade.update(.24);assert.equal(switches,i+1);assert.equal(opacity,1);
    assert.equal(fade.start(()=>{}),false);
    fade.update(.31);assert.ok(opacity>0&&opacity<1);
    fade.update(.31);assert.equal(opacity,0);assert.equal(fade.active,false);
  }
});
