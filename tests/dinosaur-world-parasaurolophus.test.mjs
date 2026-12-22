import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createParasaurolophus} from '../stories/dinosaur-world/parasaurolophus.js';
import {PARA_HERD,PARA_EXPLORER,PARA_INTRO,PARA_POSE} from '../stories/dinosaur-world/parasaurolophus-scene.js';
import {parkHeight,parkRiverCenter,parkRiverWidth,PARK_POOLS} from '../stories/dinosaur-world/dinosaur-park.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene,assertCameraClear} from './helpers/story-checks.mjs';
import {createSceneLoader} from '../core/scene-loader.js';

test('Parasaurolophus has a swept crest, separate jaw and four articulated legs; juveniles have shorter crests',()=>{
  const world=new THREE.Scene(),kit=createSceneKit(THREE,world,{flatShading:true}),sounds=[];
  const herd=PARA_HERD.map(o=>createParasaurolophus(THREE,world,kit,s=>sounds.push(s),o));
  assert.equal(herd.length,7);
  for(const d of herd){
    const crest=d.object.getObjectByName('Hollow crest');
    assert.ok(crest&&crest.getObjectByName('Crest surface').geometry.attributes.color);
    assert.ok(d.object.getObjectByName('Lower jaw')&&d.object.getObjectByName('Tail'));
    assert.equal(d.object.children.filter(o=>o.name==='Foreleg'||o.name==='Hindleg').length,4);
  }
  const extent=d=>{const geo=d.object.getObjectByName('Crest surface').geometry;geo.computeBoundingBox();return geo.boundingBox.max.z-geo.boundingBox.min.z;};
  assert.ok(extent(herd[2])<extent(herd[0])*.7&&extent(herd[6])<extent(herd[0])*.8);
  const ranges=herd.map(()=>[]);
  for(let t=0;t<600;t++)for(const [i,d] of herd.entries()){
    d.update(1/60);if(t%30===0)ranges[i].push(d.object.getObjectByName('Tail').rotation.y);
  }
  for(const values of ranges)assert.ok(Math.max(...values)-Math.min(...values)>.18);
  assert.equal(sounds.length,0);herd[0].onTap();herd[0].onTap();herd[0].onTap();
  assert.deepEqual(sounds,['trumpet','nod','eat']);assert.equal(herd[1].actions.current,-1);
});

test('Dinosaur Park backwaters are carved and separated; herd walks, feeds, drinks and rests on dry ground',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,4);
  try{
    assert.equal(scene.id,'parasaurolophus');assert.equal(scene.tapTargets.length,8);
    const world=scene.scene,find=name=>world.getObjectByName(name);
    assert.ok(find('Dinosaur Park sculpted wet lowland').geometry.attributes.color);
    const river=find('River water');assert.ok(river);
    assert.ok(!find('Riverbank cascade')&&!find('Lance seasonal wetland')&&!find('Hell Creek backwater 1'));
    for(const [i,p] of PARK_POOLS.entries()){
      const water=find('Dinosaur Park backwater '+(i+1));
      assert.ok(water&&water.material===river.material);
      assert.ok(parkHeight(p.x,p.z)<-.28);
      for(let n=0;n<=100;n++){
        const t=(n-50)/50,x=p.x+t*p.rx,half=p.rz*Math.sqrt(1-t*t);
        assert.ok(Math.abs(p.z-parkRiverCenter(x))-parkRiverWidth(x)-half>.3,'no coplanar overlapping water surfaces');
      }
    }
    assert.ok(find('Dinosaur Park wet-bank horsetail').count>60&&find('Dinosaur Park wet-bank fern').count>30);
    const ripple=find('Dinosaur Park backwater ripples'),initialRipples=Array.from(ripple.geometry.attributes.position.array);
    const initial=scene.behavior.states,moved=new Set(),events=new Set();let drank=false,ate=false,rest=false,pause;
    for(let f=0;f<100*60+17;f++){
      if(f===900){pause=scene.behavior.states[1];scene.tapTargets[1].onTap({});}
      scene.update(1/60);events.add(scene.weather.event);
      const states=scene.behavior.states;
      for(const [i,s] of states.entries()){
        if(Math.hypot(s.x-initial[i].x,s.z-initial[i].z)>1)moved.add(s.id);
        drank||=s.drink>.85;ate||=s.eat>.85;rest||=s.rest>.85;
        assert.ok(parkHeight(s.x,s.z)>-.16);assert.ok(Math.abs(scene.tapTargets[i].object.position.y-parkHeight(s.x,s.z))<1e-6);
        assert.ok(Math.hypot(s.x-PARA_EXPLORER[0],s.z-PARA_EXPLORER[2])>=3.1*s.scale+.95-1e-5);
        for(let j=0;j<i;j++)assert.ok(Math.hypot(s.x-states[j].x,s.z-states[j].z)>=(s.scale+states[j].scale)*2.90-1e-5);
      }
      if(f>=900&&f<1060){assert.equal(states[1].task,'reaction');assert.equal(states[1].x,pause.x);assert.equal(states[1].z,pause.z);}
    }
    assert.equal(moved.size,6);assert.ok(drank&&ate&&rest);assert.ok(events.has('shower')&&events.has('flyover'));
    assert.notDeepEqual(Array.from(ripple.geometry.attributes.position.array),initialRipples);
    scene.reset();assert.deepEqual(scene.behavior.states,initial);
    assert.deepEqual(Array.from(ripple.geometry.attributes.position.array),initialRipples);
    assert.equal(scene.humanView.targetId,'explorer');assert.equal(scene.descriptionPages.length,7);
    for(const scale of [1,1.45])assertCameraClear(PARA_INTRO,parkHeight,26,scale,PARA_POSE);
    const m=measureScene(world);assert.ok(m.meshes<550&&m.triangles<340000&&m.lights===1);
  }finally{loader.unload();}
});

test('Parasaurolophus ambient call is a layered resonant cue and sound lifecycle remains scoped',()=>{
  const played=[],channel={active:true,play(notes){played.push(notes);return true;},stop(){this.stopped=true;}};
  const loader=createSceneLoader(THREE,{services:{audio:{createAmbientChannel:()=>channel,playCue:()=>true}}});
  const scene=loader.load(story.load().sceneFactories[4],4);
  for(let i=0;i<40*60;i++){scene.update(1/60);scene.ambient.update(1/60,true);}
  assert.ok(played.some(notes=>notes[0][0]===43&&notes.length===3), 'speculative layered crest call');
  channel.stopped=false;loader.unload();assert.ok(channel.stopped);
});
