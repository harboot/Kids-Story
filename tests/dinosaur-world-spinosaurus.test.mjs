import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createSpinosaurus} from '../stories/dinosaur-world/spinosaurus.js';
import {SPINO_HERD,SPINO_EXPLORER,SPINO_INTRO,SPINO_POSE} from '../stories/dinosaur-world/spinosaurus-scene.js';
import {kemKemHeight,kemKemRiverCenter,kemKemRiverWidth,kemKemBranch,kemKemBranchWidth,kemKemWaterAt} from '../stories/dinosaur-world/kem-kem.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene,assertCameraClear,visibleSize} from './helpers/story-checks.mjs';
import {createSceneLoader} from '../core/scene-loader.js';

test('Spinosaurus has a tall sail, long narrow jaws, short hind legs, deep tail and three unique actions',()=>{
  const world=new THREE.Scene(),kit=createSceneKit(THREE,world,{flatShading:true}),sounds=[];
  const herd=SPINO_HERD.map(o=>createSpinosaurus(THREE,world,kit,s=>sounds.push(s),o));
  assert.equal(herd.length,7);
  for(const d of herd){
    const sail=d.object.getObjectByName('Dorsal sail'),tail=d.object.getObjectByName('Deep tail surface');
    assert.ok(sail.geometry.attributes.color&&tail.geometry.attributes.color);
    tail.geometry.computeBoundingBox();
    const t=tail.geometry.boundingBox.getSize(new THREE.Vector3());
    assert.ok(t.y>t.x&&t.z>5);
    assert.ok(d.object.getObjectByName('Lower jaw')&&d.object.getObjectByName('Caught fish'));
    assert.equal(d.object.children.filter(o=>o.name==='Short hind leg').length,2);
    assert.equal(d.object.children.filter(o=>o.name==='Forelimb').length,2);
  }
  const d=herd[0];assert.ok(visibleSize(d.object)>12&&visibleSize(d.object)<15);
  assert.ok(visibleSize(herd[2].object)<visibleSize(d.object)*.55);
  const tails=herd.map(()=>[]);
  for(let i=0;i<600;i++)for(const [j,a] of herd.entries()){a.update(1/60);tails[j].push(a.object.getObjectByName('Paddle tail').rotation.y);}
  for(const range of tails)assert.ok(Math.max(...range)-Math.min(...range)>.18);
  d.onTap();for(let i=0;i<90;i++)d.update(1/60);
  assert.ok(d.object.getObjectByName('Lower jaw').rotation.x>.19);
  d.onTap();d.onTap();assert.deepEqual(sounds,['spinoCall','tail','fish']);assert.equal(herd[1].actions.current,-1);
  d.setBehavior({eat:1});for(let i=0;i<240;i++){
    d.update(1/60);d.object.updateMatrixWorld(true);
    const jaw=d.object.getObjectByName('Lower jaw');
    assert.ok(new THREE.Vector3(0,-.08,2.08).applyMatrix4(jaw.matrixWorld).y>0,'dry ground search does not bury the muzzle');
    assert.equal(d.object.getObjectByName('Caught fish').visible,false);
  }
});

test('Kem Kem delta has two separated channels with fish, active herds, and safe routes',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,7);
  try{
    assert.equal(scene.id,'spinosaurus');assert.equal(scene.tapTargets.length,8);
    const world=scene.scene,find=name=>world.getObjectByName(name);
    assert.ok(find('Kem Kem delta terrain').geometry.attributes.color);
    assert.ok(find('River water')&&find('Kem Kem secondary distributary')&&find('Delta branch ripples'));
    assert.ok(find('Kem Kem sandstone banks')&&find('Cloud')&&find('Sun')&&find('Delta fish'));
    assert.ok(!find('Riverbank cascade')&&!find('Forage patch'));
    for(let x=-60;x<=60;x+=2){
      const z=kemKemRiverCenter(x),w=kemKemRiverWidth(x),b=kemKemBranch(x),bw=kemKemBranchWidth(x);
      assert.ok(kemKemHeight(x,z)<-.28&&kemKemHeight(x,b)<-.28);
      assert.ok(kemKemHeight(x,z+w+.5)>-.28&&kemKemHeight(x,(z+b)/2)>-.28);
      assert.ok(z-w>b+bw+4,'water ribbons never overlap');assert.ok(kemKemWaterAt(x,z)&&kemKemWaterAt(x,b));
    }
    const initial=scene.behavior.states,moved=new Set(),fished=new Set(),events=new Set();let drank=false,ate=false,rest=false,pause;
    for(let f=0;f<110*60;f++){
      if(f===900){pause=scene.behavior.states[1];scene.tapTargets[1].onTap({});}
      scene.update(1/60);events.add(scene.weather.event);
      const states=scene.behavior.states;
      for(const [i,s] of states.entries()){
        if(Math.hypot(s.x-initial[i].x,s.z-initial[i].z)>1)moved.add(s.id);
        drank||=s.drink>.85;ate||=s.eat>.85;rest||=s.rest>.85;
        if(scene.tapTargets[i].object.getObjectByName('Caught fish').visible)fished.add(s.id);
        assert.ok(kemKemHeight(s.x,s.z)>-.16);assert.ok(Math.abs(scene.tapTargets[i].object.position.y-kemKemHeight(s.x,s.z))<1e-6);
        assert.ok(Math.hypot(s.x-SPINO_EXPLORER[0],s.z-SPINO_EXPLORER[2])>=4.4*s.scale+.95-1e-5);
        for(let j=0;j<i;j++)assert.ok(Math.hypot(s.x-states[j].x,s.z-states[j].z)>=(s.scale+states[j].scale)*5.25-1e-5);
      }
      if(f>=900&&f<1060){assert.equal(states[1].task,'reaction');assert.equal(states[1].x,pause.x);assert.equal(states[1].z,pause.z);}
    }
    assert.equal(moved.size,6);assert.ok(drank&&ate&&rest);assert.ok(fished.has('spinosaurus')&&fished.size>=3,'multiple dinosaurs visibly lift fish');
    assert.ok(events.has('shower')&&events.has('flyover'));
    scene.reset();assert.deepEqual(scene.behavior.states,initial);
    assert.ok(scene.tapTargets.slice(0,7).every(d=>!d.object.getObjectByName('Caught fish').visible));
    assert.equal(scene.humanView.targetId,'explorer');assert.equal(scene.descriptionPages.length,7);
    for(const scale of [1,1.45])assertCameraClear(SPINO_INTRO,kemKemHeight,40,scale,SPINO_POSE);
    const m=measureScene(world);console.log('Spinosaurus geometry',m);assert.ok(m.meshes<700&&m.triangles<400000&&m.lights===1);
  }finally{loader.unload();}
});

test('Spinosaurus ambient call has its own cue and stops on scene unload',()=>{
  const played=[],channel={active:true,play(notes){played.push(notes);return true;},stop(){this.stopped=true;}};
  const loader=createSceneLoader(THREE,{services:{audio:{createAmbientChannel:()=>channel,playCue:()=>true}}});
  const scene=loader.load(story.load().sceneFactories[7],7);
  for(let i=0;i<40*60;i++){scene.update(1/60);scene.ambient.update(1/60,true);}
  assert.ok(played.some(notes=>notes[0][0]===44&&notes.length===2));
  channel.stopped=false;loader.unload();assert.ok(channel.stopped);
});
