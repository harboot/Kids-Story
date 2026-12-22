import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createTyrannosaurus} from '../stories/dinosaur-world/tyrannosaurus.js';
import {REX_HERD,REX_EXPLORER,REX_INTRO,REX_POSE,rexFoodSites} from '../stories/dinosaur-world/tyrannosaurus-scene.js';
import {rexHeight,rexRiverCenter,rexRiverWidth,rexOxbow,REX_OXBOW} from '../stories/dinosaur-world/rex-habitat.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene,assertCameraClear,visibleSize} from './helpers/story-checks.mjs';
import {adaptStoryFraming} from '../core/story-framing.js';
import {createSceneLoader} from '../core/scene-loader.js';

test('T. rex has a massive articulated skull, two fingers per arm, powerful hind legs and three different reactions',()=>{
  const world=new THREE.Scene(),kit=createSceneKit(THREE,world,{flatShading:true}),sounds=[];
  const herd=REX_HERD.map(o=>createTyrannosaurus(THREE,world,kit,s=>sounds.push(s),o));
  assert.equal(herd.length,7);
  for(const d of herd){
    const arms=d.object.children.filter(o=>o.name==='Two-finger forelimb');
    assert.equal(arms.length,2);
    for(const arm of arms)assert.equal(arm.children.filter(o=>o.name.startsWith('Finger ')).length,2);
    assert.equal(d.object.children.filter(o=>o.name==='Powerful hind leg').length,2);
    assert.ok(d.object.getObjectByName('Lower jaw')&&d.object.getObjectByName('Balancing tail'));
  }
  const d=herd[0];assert.ok(visibleSize(d.object)>11&&visibleSize(d.object)<14);
  assert.ok(visibleSize(herd[2].object)<visibleSize(d.object)*.55);
  assert.ok(herd[2].object.getObjectByName('Head').scale.y<d.object.getObjectByName('Head').scale.y);
  const ranges=herd.map(()=>[]);
  for(let f=0;f<600;f++)for(const [i,a] of herd.entries()){a.update(1/60);ranges[i].push(a.object.getObjectByName('Balancing tail').rotation.y);}
  for(const r of ranges)assert.ok(Math.max(...r)-Math.min(...r)>.17);
  d.onTap();for(let f=0;f<90;f++)d.update(1/60);assert.ok(d.object.getObjectByName('Lower jaw').rotation.x>.25);
  d.onTap();let lift=0;
  for(let f=0;f<180;f++){d.update(1/60);lift=Math.max(lift,...d.object.children.filter(o=>o.name==='Powerful hind leg').map(o=>o.position.y-3.39));}
  assert.ok(lift>.14,'the stomp visibly lifts one leg');d.onTap();
  assert.deepEqual(sounds,['rexCall','stomp','eat']);assert.equal(herd[1].actions.current,-1);
  d.setBehavior({eat:1});for(let f=0;f<300;f++){
    d.update(1/60);d.object.updateMatrixWorld(true);
    assert.ok(new THREE.Vector3(0,-.045,1.74).applyMatrix4(d.object.getObjectByName('Lower jaw').matrixWorld).y>0,'dry ground feeding does not bury the jaw');
    assert.equal(d.object.getObjectByName('Food morsel').visible,false);
  }
});

test('Hell Creek woodland has a carved separate oxbow and independently active T. rex territories',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,8);
  try{
    assert.equal(scene.id,'tyrannosaurus');assert.equal(scene.tapTargets.length,8);
    const world=scene.scene,find=name=>world.getObjectByName(name);
    assert.ok(find('Hell Creek forest clearing terrain').geometry.attributes.color);
    assert.ok(find('River water')&&find('Hell Creek oxbow lake')&&find('Hell Creek oxbow ripples')&&find('Cloud')&&find('Sun'));
    assert.ok(!find('Riverbank cascade')&&!find('Forage patch'));
    for(let x=-57;x<=57;x+=2){const z=rexRiverCenter(x),w=rexRiverWidth(x);assert.ok(rexHeight(x,z)<-.28&&rexHeight(x,z+w+.5)>-.28);}
    for(let x=REX_OXBOW.start+2;x<REX_OXBOW.end-1;x+=1){
      const o=rexOxbow(x);assert.ok(rexHeight(x,o.z)<-.28);
      assert.ok(o.z-o.width>rexRiverCenter(x)+rexRiverWidth(x)+5);
    }
    assert.equal(rexFoodSites().filter(Boolean).length,5);
    const initial=scene.behavior.states,moved=new Set(),fed=new Set(),events=new Set();let drank=false,ate=false,rest=false,pause;
    for(let f=0;f<110*60;f++){
      if(f===900){pause=scene.behavior.states[1];scene.tapTargets[1].onTap({});}
      scene.update(1/60);events.add(scene.weather.event);
      const states=scene.behavior.states;
      for(const [i,s] of states.entries()){
        if(Math.hypot(s.x-initial[i].x,s.z-initial[i].z)>1)moved.add(s.id);
        drank||=s.drink>.85;ate||=s.eat>.85;rest||=s.rest>.85;
        if(scene.tapTargets[i].object.getObjectByName('Food morsel').visible)fed.add(s.id);
        assert.ok(rexHeight(s.x,s.z)>-.16);assert.ok(Math.abs(scene.tapTargets[i].object.position.y-rexHeight(s.x,s.z))<1e-6);
        assert.ok(Math.hypot(s.x-REX_EXPLORER[0],s.z-REX_EXPLORER[2])>=4.5*s.scale+.95-1e-5);
        for(let j=0;j<i;j++)assert.ok(Math.hypot(s.x-states[j].x,s.z-states[j].z)>=(s.scale+states[j].scale)*5-1e-5);
      }
      if(f>=900&&f<1060){assert.equal(states[1].task,'reaction');assert.equal(states[1].x,pause.x);assert.equal(states[1].z,pause.z);}
    }
    assert.equal(moved.size,6);assert.ok(drank&&ate&&rest);assert.ok(fed.has('tyrannosaurus')&&fed.size>=3);
    assert.ok(events.has('shower')&&events.has('flyover'));
    scene.reset();assert.deepEqual(scene.behavior.states,initial);
    assert.ok(scene.tapTargets.slice(0,7).every(d=>!d.object.getObjectByName('Food morsel').visible));
    assert.equal(scene.humanView.targetId,'explorer');assert.equal(scene.descriptionPages.length,7);
    for(const scale of [1,1.45])assertCameraClear(REX_INTRO,rexHeight,40,scale,REX_POSE);
    const hero=scene.tapTargets[0].object;hero.updateWorldMatrix(true,true);
    for(const aspect of [16/9,9/16]){
      const {framing,distanceScale}=adaptStoryFraming(scene.config.framing,aspect),c=new THREE.PerspectiveCamera(framing.verticalFov,aspect,.07,115);
      const target=new THREE.Vector3(...REX_POSE.target);c.position.fromArray(REX_POSE.position).sub(target).multiplyScalar(distanceScale).add(target);c.lookAt(target);c.updateMatrixWorld(true);
      hero.traverse(o=>{if(!o.isMesh||o.material.visible===false)return;const p=o.geometry.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).project(c);assert.ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98,'T. rex fits camera');}});
    }
    const m=measureScene(world);console.log('T. rex geometry',m);assert.ok(m.meshes<700&&m.triangles<400000&&m.lights===1);
  }finally{loader.unload();}
});

test('T. rex deep ambient call is original and scene-scoped',()=>{
  const played=[],channel={active:true,play(notes){played.push(notes);return true;},stop(){this.stopped=true;}};
  const loader=createSceneLoader(THREE,{services:{audio:{createAmbientChannel:()=>channel,playCue:()=>true}}});
  const scene=loader.load(story.load().sceneFactories[8],8);
  for(let i=0;i<40*60;i++){scene.update(1/60);scene.ambient.update(1/60,true);}
  assert.ok(played.some(notes=>notes[0][0]===34&&notes.length===3));
  channel.stopped=false;loader.unload();assert.ok(channel.stopped);
});

import {createTyrannosaurusAR} from '../stories/dinosaur-world/ar-adapter.js';
import {disposeObjectTree} from '../core/scene-loader.js';
function inside(mesh,point){
  const dir=new THREE.Vector3(.73,.42,.23).normalize(),ray=new THREE.Raycaster(point,dir);
  const side=mesh.material.side;mesh.material.side=THREE.DoubleSide;
  try{
    const hit=ray.intersectObject(mesh)[0];
    return !!hit&&hit.face.normal.clone().transformDirection(mesh.matrixWorld).dot(dir)>0;
  }finally{mesh.material.side=side;}
}


function checkRexConnections(root){
  const f=name=>root.getObjectByName(name),point=node=>node.getWorldPosition(new THREE.Vector3());
  const torso=f('Torso surface'),neck=f('Neck surface'),skull=f('Skull surface'),tail=f('Tail surface'),jaw=f('Lower jaw');
  const check=(a,b,joint)=>assert.ok(inside(a,point(joint))&&inside(b,point(joint)),a.name+' to '+b.name+' connected');
  const cap=(a,b,count,last=false)=>{
    const p=a.geometry.attributes.position,v=new THREE.Vector3(),start=last?p.count-count:0;
    for(let j=0;j<count;j+=4)assert.ok(inside(b,v.fromBufferAttribute(p,start+j).applyMatrix4(a.matrixWorld)),a.name+' cap hidden in '+b.name);
  };
  cap(neck,torso,32);cap(neck,skull,32,true);cap(tail,torso,32,true);
  check(torso,neck,f('Muscular neck'));check(torso,tail,f('Balancing tail'));check(skull,f('Jaw surface'),jaw);
  for(const arm of root.children.filter(o=>o.name==='Two-finger forelimb')){
    const upper=arm.getObjectByName('Upper arm surface');
    cap(upper,torso,18);check(torso,upper,arm);
    cap(arm.getObjectByName('Finger 1'),arm.getObjectByName('Palm'),12);
    cap(arm.getObjectByName('Finger 2'),arm.getObjectByName('Palm'),12);
  }
  for(const leg of root.children.filter(o=>o.name==='Powerful hind leg')){
    const thigh=leg.getObjectByName('Thigh surface'),shin=leg.getObjectByName('Lower leg'),lower=shin.getObjectByName('Shin surface'),foot=shin.getObjectByName('Foot');
    cap(thigh,torso,28);check(torso,thigh,leg);check(thigh,lower,shin);check(lower,foot.getObjectByName('Ankle and foot'),foot);
  }
}
test('T. rex head, jaw, tail and limbs stay connected through idle, walking, feeding, drinking and tap actions',()=>{
  const world=new THREE.Scene(),kit=createSceneKit(THREE,world,{flatShading:true});
  const herd=REX_HERD.map(o=>createTyrannosaurus(THREE,world,kit,()=>{},o));
  try{
    for(const behavior of [{},{walk:1},{rest:1},{eat:1},{drink:1}]){
      for(let f=0;f<120;f++){
        for(const d of herd){d.setBehavior({...behavior,stride:f*.07});d.update(1/60);}
        if(f%8===0){world.updateMatrixWorld(true);for(const d of herd)checkRexConnections(d.object);}
      }
    }
    for(let action=0;action<3;action++){
      for(const d of herd){d.setBehavior({});d.onTap();}
      for(let f=0;f<200;f++){
        for(const d of herd)d.update(1/60);
        if(f%10===0){world.updateMatrixWorld(true);for(const d of herd)checkRexConnections(d.object);}
      }
    }
  }finally{disposeObjectTree(world);}
});
test('AR T. rex uses the revised connected anatomy through automatic actions',()=>{
  const {object,update}=createTyrannosaurusAR({THREE});
  try{
    for(let f=0;f<60*20;f++){
      update(1/60);
      if(f%8===0){object.updateMatrixWorld(true);checkRexConnections(object.getObjectByName('tyrannosaurus'));}
    }
  }finally{disposeObjectTree(object);}
});
