import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createDilophosaurus} from '../stories/dinosaur-world/dilophosaurus.js';
import {DILO_HERD,DILO_EXPLORER,DILO_INTRO,DILO_POSE} from '../stories/dinosaur-world/dilophosaurus-scene.js';
import {kayentaHeight,kayentaRiverCenter,kayentaRiverWidth} from '../stories/dinosaur-world/kayenta.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene,assertCameraClear} from './helpers/story-checks.mjs';
import {createSceneLoader} from '../core/scene-loader.js';

test('Dilophosaurus has two parallel crests, two hind legs and an independent jaw; varied ages and idle motion',()=>{
  const world=new THREE.Scene(),kit=createSceneKit(THREE,world,{flatShading:true}),sounds=[];
  const herd=DILO_HERD.map(o=>createDilophosaurus(THREE,world,kit,s=>sounds.push(s),o));
  assert.equal(herd.length,7);
  for(const d of herd){
    const l=d.object.getObjectByName('Left cranial crest'),r=d.object.getObjectByName('Right cranial crest');
    assert.ok(l.geometry.attributes.color&&r.geometry.attributes.color&&l.position.x<0&&r.position.x>0);
    assert.ok(d.object.getObjectByName('Lower jaw')&&d.object.getObjectByName('Balancing tail'));
    assert.equal(d.object.children.filter(o=>o.name==='Hind leg').length,2);
    assert.equal(d.object.children.filter(o=>o.name==='Forelimb').length,2);
  }
  assert.ok(herd[2].object.getObjectByName('Left cranial crest').scale.y<.7);
  const ranges=herd.map(()=>[]);
  for(let t=0;t<600;t++)for(const [i,d] of herd.entries()){
    d.update(1/60);if(t%30===0)ranges[i].push(d.object.getObjectByName('Balancing tail').rotation.y);
  }
  for(const values of ranges)assert.ok(Math.max(...values)-Math.min(...values)>.18);
  assert.equal(sounds.length,0);herd[0].onTap();for(let i=0;i<84;i++)herd[0].update(1/60);
  assert.ok(herd[0].object.getObjectByName('Lower jaw').rotation.x>.2);
  herd[0].onTap();herd[0].onTap();
  assert.deepEqual(sounds,['diloCall','display','eat']);assert.equal(herd[1].actions.current,-1);
});

test('Kayenta habitat has ochre strata, a carved river and living dry-land routes',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,5);
  try{
    assert.equal(scene.id,'dilophosaurus');assert.equal(scene.tapTargets.length,8);
    const world=scene.scene,find=name=>world.getObjectByName(name);
    assert.ok(find('Kayenta ochre river valley').geometry.attributes.color);
    assert.ok(find('River water')&&find('Kayenta sandstone strata')&&find('Cloud')&&find('Sun'));
    assert.ok(!find('Riverbank cascade')&&!find('Forage patch'));
    for(let x=-40;x<=40;x+=2){
      const z=kayentaRiverCenter(x),w=kayentaRiverWidth(x);
      assert.ok(kayentaHeight(x,z)<-.28&&kayentaHeight(x,z+w+.5)>-.28);
    }
    const initial=scene.behavior.states,moved=new Set(),events=new Set();let drank=false,ate=false,rest=false,pause;
    for(let f=0;f<100*60+17;f++){
      if(f===900){pause=scene.behavior.states[1];scene.tapTargets[1].onTap({});}
      scene.update(1/60);events.add(scene.weather.event);
      const states=scene.behavior.states;
      for(const [i,s] of states.entries()){
        if(Math.hypot(s.x-initial[i].x,s.z-initial[i].z)>1)moved.add(s.id);
        drank||=s.drink>.85;ate||=s.eat>.85;rest||=s.rest>.85;
        assert.ok(kayentaHeight(s.x,s.z)>-.16);assert.ok(Math.abs(scene.tapTargets[i].object.position.y-kayentaHeight(s.x,s.z))<1e-6);
        assert.ok(Math.hypot(s.x-DILO_EXPLORER[0],s.z-DILO_EXPLORER[2])>=3.1*s.scale+.95-1e-5);
        for(let j=0;j<i;j++)assert.ok(Math.hypot(s.x-states[j].x,s.z-states[j].z)>=(s.scale+states[j].scale)*2.65-1e-5);
      }
      if(f>=900&&f<1060){assert.equal(states[1].task,'reaction');assert.equal(states[1].x,pause.x);assert.equal(states[1].z,pause.z);}
    }
    assert.equal(moved.size,6);assert.ok(drank&&ate&&rest);assert.ok(events.has('shower')&&events.has('flyover'));
    scene.reset();assert.deepEqual(scene.behavior.states,initial);
    assert.equal(scene.humanView.targetId,'explorer');assert.equal(scene.descriptionPages.length,7);
    for(const scale of [1,1.45])assertCameraClear(DILO_INTRO,kayentaHeight,26,scale,DILO_POSE);
    const m=measureScene(world);console.log('Dilophosaurus geometry',m);assert.ok(m.meshes<700&&m.triangles<400000&&m.lights===1);
  }finally{loader.unload();}
});

test('Dilophosaurus ambient call and sound lifecycle are scene scoped',()=>{
  const played=[],channel={active:true,play(notes){played.push(notes);return true;},stop(){this.stopped=true;}};
  const loader=createSceneLoader(THREE,{services:{audio:{createAmbientChannel:()=>channel,playCue:()=>true}}});
  const scene=loader.load(story.load().sceneFactories[5],5);
  for(let i=0;i<40*60;i++){scene.update(1/60);scene.ambient.update(1/60,true);}
  assert.ok(played.some(notes=>notes[0][0]===62&&notes.length===2));
  channel.stopped=false;loader.unload();assert.ok(channel.stopped);
});
