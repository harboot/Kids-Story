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

// Exercise the actual shell's tap handlers against the loaded Dinosaur World
// scene, using the same focus controller as every other story.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {buildScene} from './helpers/story-checks.mjs';
import story from '../stories/dinosaur-world/index.js';
import {createTapFocus,focusAmount,TAP_FOCUS} from '../core/tap-focus.js';

for(const index of [0,1,2,3,4,5,6,7,8,9])test('Dinosaur View uses shared single/double tap focus for dinosaurs and scenery; Human View stays fixed in scene '+(index+1),()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,index);
  try{
    assert.notEqual(scene.directTap,true,'normal Dinosaur View must allow camera focus');
    const shell=readFileSync(new URL('../core/story-shell.js',import.meta.url),'utf8');
    const start=shell.indexOf('  const taps = createTapInteractions');
    const end=shell.indexOf('\n  for (const name',start);
    const focus=createTapFocus(),size={radius:3,distance:10},point=[1,1,2];
    let reactions=0,entered=0,sceneryPicks=0;
    const context={
      createTapInteractions:(_three,handlers)=>handlers,THREE:{},canvas:{},view:{camera:{}},
      active:scene,drone:null,savedOrbit:null,focus,focusSize:size,
      audio:{unlock(){}},intro:{hurry(){},active:false},moment:{active:false},
      reducedMotion:()=>false,enterHumanView:()=>{entered++},
      tapPoint:()=>point,sizeOf:()=>size,focusAmount,
      focusOn:(p,s,action)=>focus.focus(p,action,{amount:focusAmount(s)}),
      pickHit:()=>{sceneryPicks++;return {point,object:{}};},
    };
    const handlers=runInNewContext(shell.slice(start,end)+'\n taps;',context);
    const dino={...scene.tapTargets[0],onTap:()=>{reactions++}};
    const run=seconds=>{for(let i=0;i<Math.round(seconds*60);i++)focus.update(1/60);};
    handlers.runAction(dino,{});
    assert.equal(focus.amount,TAP_FOCUS.amount);
    assert.equal(reactions,0);
    run(.2);
    assert.equal(handlers.onDoubleTap(),true);
    assert.equal(focus.amount,TAP_FOCUS.double);
    run(1);
    assert.equal(reactions,1,'double tap does not play the next action');
    run(TAP_FOCUS.hold+TAP_FOCUS.back+.1);
    assert.equal(focus.active,false);
    handlers.onMiss({bounds:{},x:1,y:1});
    assert.equal(sceneryPicks,1);
    assert.equal(focus.amount,.3);
    assert.equal(handlers.onDoubleTap(),true);
    assert.equal(focus.amount,.5);
    focus.stop();
    handlers.runAction(scene.tapTargets.find(t=>t.id===scene.humanView.targetId),{});
    assert.equal(entered,1,'the explorer still opens Human View');
    assert.equal(focus.active,false);
    context.savedOrbit={};
    handlers.runAction(dino,{});
    assert.equal(reactions,2,'a dinosaur still reacts from Human View');
    assert.equal(focus.active,false,'the human eye position must not move');
    handlers.onMiss({bounds:{},x:1,y:1});
    assert.equal(sceneryPicks,1);
    assert.equal(handlers.onDoubleTap(),false);
  }finally{loader.unload();}
});

import {STEGO_INTRO,STEGO_POSE,stegosaurusGround} from '../stories/dinosaur-world/stegosaurus-scene.js';
for(const scale of [1,1.45])test('Stegosaurus camera reveal clears ground at scale '+scale,()=>assertCameraClear(STEGO_INTRO,stegosaurusGround,26,scale,STEGO_POSE));
