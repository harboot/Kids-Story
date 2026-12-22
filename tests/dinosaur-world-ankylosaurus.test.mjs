import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createAnkylosaurus} from '../stories/dinosaur-world/ankylosaurus.js';
import {ANKY_HERD,ANKY_EXPLORER,ANKY_INTRO,ANKY_POSE} from '../stories/dinosaur-world/ankylosaurus-scene.js';
import {lanceHeight,lanceRiverCenter,lanceRiverWidth,LANCE_POOL} from '../stories/dinosaur-world/lance.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene,assertCameraClear} from './helpers/story-checks.mjs';

test('Ankylosaurus has detailed broad armour, two neck rows, bony tail club and three independent tap animations',()=>{
  const world=new THREE.Scene(),kit=createSceneKit(THREE,world,{flatShading:true}),sounds=[];
  const herd=ANKY_HERD.map(o=>createAnkylosaurus(THREE,world,kit,s=>sounds.push(s),o));
  assert.equal(herd.length,7);
  for(const d of herd){
    assert.ok(d.object.getObjectByName('Armoured back').children.length>=60);
    assert.equal(d.object.getObjectByName('Neck armour').children.length,10);
    assert.ok(d.object.getObjectByName('Tail').getObjectByName('Tail club'));
    assert.equal(d.object.children.filter(o=>o.name==='Foreleg'||o.name==='Hindleg').length,4);
    const b=new THREE.Box3().setFromObject(d.object),size=b.getSize(new THREE.Vector3());
    assert.ok(size.y<=2.9*d.object.scale.x,'low armoured body');
  }
  const ranges=herd.map(()=>[]);
  for(let t=0;t<600;t++)for(const [i,d] of herd.entries()){
    d.update(1/60);if(t%30===0)ranges[i].push(d.object.getObjectByName('Tail').rotation.y);
  }
  for(const values of ranges)assert.ok(Math.max(...values)-Math.min(...values)>.18);
  assert.equal(sounds.length,0);herd[0].onTap();herd[0].onTap();herd[0].onTap();
  assert.deepEqual(sounds,['tail','stomp','eat']);assert.equal(herd[1].actions.current,-1);
});

test('Lance habitat has a carved broad river, dry silt bar, wetland and riparian plants, with safe autonomous routes',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,3);
  try{
    assert.equal(scene.id,'ankylosaurus');assert.equal(scene.tapTargets.length,8);
    const world=scene.scene,find=name=>world.getObjectByName(name);
    assert.ok(find('Lance sculpted floodplain').geometry.attributes.color);
    assert.ok(find('River water'));assert.ok(find('Lance seasonal wetland'));
    assert.ok(!find('Riverbank cascade')&&!find('Hell Creek backwater 1')&&!find('Morrison secondary channel'));
    assert.ok(find('Lance bank horsetail').count>20&&find('Lance bank fern').count>10);
    assert.ok(lanceHeight(LANCE_POOL.x,LANCE_POOL.z)<-.28);
    for(let x=-30;x<=30;x++){assert.ok(lanceHeight(x,lanceRiverCenter(x))<-.28);assert.ok(lanceHeight(x,lanceRiverCenter(x)+lanceRiverWidth(x)+.4)>-.28);}
    assert.ok(lanceHeight(-13,lanceRiverCenter(-13)-lanceRiverWidth(-13)*.70)>-.28,'emergent far-bank bar');
    const initial=scene.behavior.states,moved=new Set(),events=new Set();let drank=false,ate=false,rest=false,pause;
    for(let f=0;f<100*60;f++){
      if(f===900){pause=scene.behavior.states[1];scene.tapTargets[1].onTap({});}
      scene.update(1/60);events.add(scene.weather.event);
      const states=scene.behavior.states;
      for(const [i,s] of states.entries()){
        if(Math.hypot(s.x-initial[i].x,s.z-initial[i].z)>1)moved.add(s.id);
        drank||=s.drink>.85;ate||=s.eat>.85;rest||=s.rest>.85;
        assert.ok(lanceHeight(s.x,s.z)>-.16);assert.ok(Math.abs(scene.tapTargets[i].object.position.y-lanceHeight(s.x,s.z))<1e-6);
        assert.ok(Math.hypot(s.x-ANKY_EXPLORER[0],s.z-ANKY_EXPLORER[2])>=3.1*s.scale+.95-1e-5);
        for(let j=0;j<i;j++)assert.ok(Math.hypot(s.x-states[j].x,s.z-states[j].z)>=(s.scale+states[j].scale)*2.75-1e-5);
      }
      if(f>=900&&f<1060){assert.equal(states[1].task,'reaction');assert.equal(states[1].x,pause.x);assert.equal(states[1].z,pause.z);}
    }
    assert.equal(moved.size,6);assert.ok(drank&&ate&&rest);assert.ok(events.has('shower')&&events.has('flyover'));
    scene.reset();assert.deepEqual(scene.behavior.states,initial);
    assert.equal(scene.humanView.targetId,'explorer');assert.equal(scene.descriptionPages.length,7);
    for(const scale of [1,1.45])assertCameraClear(ANKY_INTRO,lanceHeight,26,scale,ANKY_POSE);
    const m=measureScene(world);assert.ok(m.meshes<550&&m.triangles<340000&&m.lights===1);
  }finally{loader.unload();}
});
