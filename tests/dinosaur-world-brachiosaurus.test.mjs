import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createBrachiosaurus} from '../stories/dinosaur-world/brachiosaurus.js';
import {BRACHIO_HERD,BRACHIO_EXPLORER,BRACHIO_INTRO,BRACHIO_POSE,brachioBrowseTrees} from '../stories/dinosaur-world/brachiosaurus-scene.js';
import {brachioHeight,brachioRiverCenter,brachioRiverWidth} from '../stories/dinosaur-world/brachio-habitat.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene,assertCameraClear,visibleSize} from './helpers/story-checks.mjs';
import {adaptStoryFraming} from '../core/story-framing.js';
import {createSceneLoader} from '../core/scene-loader.js';

test('Brachiosaurus is a giant high-shouldered sauropod with a continuous moving neck, four legs and a small head',()=>{
  const world=new THREE.Scene(),kit=createSceneKit(THREE,world,{flatShading:true}),sounds=[];
  const herd=BRACHIO_HERD.map(o=>createBrachiosaurus(THREE,world,kit,s=>sounds.push(s),o));
  assert.equal(herd.length,7);
  for(const d of herd){
    assert.equal(d.object.children.filter(o=>o.name==='Hindleg').length,2);
    assert.equal(d.object.children.filter(o=>o.name==='Foreleg').length,2);
    assert.ok(d.object.getObjectByName('Foreleg').position.y>d.object.getObjectByName('Hindleg').position.y);
    const n=d.object.getObjectByName('Continuous neck surface'),head=d.object.getObjectByName('Head');
    assert.ok(n.geometry.attributes.normal&&n.geometry.attributes.color&&head.position.y>5);
    const before=Array.from(n.geometry.attributes.position.array);
    d.update(.6);assert.notDeepEqual(Array.from(n.geometry.attributes.position.array),before);
  }
  assert.ok(visibleSize(herd[0].object)>19&&visibleSize(herd[0].object)<24);
  assert.ok(visibleSize(herd[2].object)<visibleSize(herd[0].object)*.5);
  const d=herd[0],neck=d.object.getObjectByName('Long neck'),head=d.object.getObjectByName('Head');
  d.onTap();for(let i=0;i<90;i++)d.update(1/60);
  assert.ok(d.object.getObjectByName('Lower jaw').rotation.x>.13);
  d.onTap();d.onTap();assert.deepEqual(sounds,['brachioCall','nod','eat']);assert.equal(herd[1].actions.current,-1);
  d.setBehavior({drink:1});for(let i=0;i<240;i++)d.update(1/60);
  assert.ok(neck.position.y+head.position.y<1.0);
  d.reset();world.updateMatrixWorld(true);
  const surface=d.object.getObjectByName('Continuous neck surface'),p=surface.geometry.attributes.position;
  const centre=new THREE.Vector3().fromBufferAttribute(p,16*32).add(new THREE.Vector3().fromBufferAttribute(p,16*32+16)).multiplyScalar(.5).applyMatrix4(surface.matrixWorld);
  const ray=new THREE.Raycaster(centre.clone().add(new THREE.Vector3(10,0,0)),new THREE.Vector3(-1,0,0));
  assert.ok(ray.intersectObject(surface).length>0,'neck exterior is raycastable');
});

test('Morrison upper floodplain supports a large herd, tall browse trees, safe routes and full giant framing',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,6);
  try{
    assert.equal(scene.id,'brachiosaurus');assert.equal(scene.tapTargets.length,8);
    const world=scene.scene,find=name=>world.getObjectByName(name);
    assert.ok(find('Morrison upper broad floodplain').geometry.attributes.color);
    assert.ok(find('River water')&&find('Morrison upper sandstone strata')&&find('Cloud')&&find('Sun'));
    assert.ok(!find('Riverbank cascade')&&!find('Living understory flowers'));
    assert.ok(brachioBrowseTrees().length>=5);
    for(let x=-60;x<=60;x+=2){const z=brachioRiverCenter(x),w=brachioRiverWidth(x);assert.ok(brachioHeight(x,z)<-.28&&brachioHeight(x,z+w+.5)>-.28);}
    const initial=scene.behavior.states,moved=new Set(),events=new Set();let drank=false,ate=false,rest=false,pause;
    for(let f=0;f<100*60;f++){
      if(f===900){pause=scene.behavior.states[1];scene.tapTargets[1].onTap({});}
      scene.update(1/60);events.add(scene.weather.event);
      const states=scene.behavior.states;
      for(const [i,s] of states.entries()){
        if(Math.hypot(s.x-initial[i].x,s.z-initial[i].z)>1)moved.add(s.id);
        drank||=s.drink>.85;ate||=s.eat>.85;rest||=s.rest>.85;
        assert.ok(brachioHeight(s.x,s.z)>-.16);assert.ok(Math.abs(scene.tapTargets[i].object.position.y-brachioHeight(s.x,s.z))<1e-6);
        assert.ok(Math.hypot(s.x-BRACHIO_EXPLORER[0],s.z-BRACHIO_EXPLORER[2])>=5.3*s.scale+.95-1e-5);
        for(let j=0;j<i;j++)assert.ok(Math.hypot(s.x-states[j].x,s.z-states[j].z)>=(s.scale+states[j].scale)*8.1-1e-5);
      }
      if(f>=900&&f<1060){assert.equal(states[1].task,'reaction');assert.equal(states[1].x,pause.x);assert.equal(states[1].z,pause.z);}
    }
    assert.equal(moved.size,6);assert.ok(drank&&ate&&rest);assert.ok(events.has('shower')&&events.has('flyover'));
    scene.reset();assert.deepEqual(scene.behavior.states,initial);
    assert.equal(scene.humanView.targetId,'explorer');assert.equal(scene.descriptionPages.length,7);
    for(const scale of [1,1.45])assertCameraClear(BRACHIO_INTRO,brachioHeight,53,scale,BRACHIO_POSE);
    // Project actual visible vertices to see whether the main dinosaur fits both
    // screen orientations at the default orbit, rather than just its root.
    const hero=scene.tapTargets[0].object;hero.updateWorldMatrix(true,true);
    for(const aspect of [16/9,9/16]){
      const {framing,distanceScale}=adaptStoryFraming(scene.config.framing,aspect),c=new THREE.PerspectiveCamera(framing.verticalFov,aspect,.07,115);
      const target=new THREE.Vector3(...BRACHIO_POSE.target);c.position.fromArray(BRACHIO_POSE.position).sub(target).multiplyScalar(distanceScale).add(target);c.lookAt(target);c.updateMatrixWorld(true);
      if(aspect>1){
        const clouds=world.children.filter(o=>o.name==='Cloud').map(o=>o.position.clone().project(c));
        assert.ok(clouds.some(v=>Math.abs(v.x)<1&&Math.abs(v.y)<1&&Math.abs(v.z)<1),'distant cloud visible in the normal landscape view');
        const sun=find('Sun').position.clone().project(c);
        assert.ok(Math.abs(sun.x)<1&&Math.abs(sun.y)<1&&Math.abs(sun.z)<1,'sun visible in normal landscape view');
      }
      hero.traverse(o=>{if(!o.isMesh||o.material.visible===false)return;const pos=o.geometry.attributes.position,v=new THREE.Vector3();for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).project(c);assert.ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98,'giant fits camera '+aspect);
      }});
    }
    const m=measureScene(world);console.log('Brachiosaurus geometry',m);assert.ok(m.meshes<700&&m.triangles<400000&&m.lights===1);
  }finally{loader.unload();}
});

test('Brachiosaurus uses a distinct low ambient call and scoped sound cleanup',()=>{
  const played=[],channel={active:true,play(notes){played.push(notes);return true;},stop(){this.stopped=true;}};
  const loader=createSceneLoader(THREE,{services:{audio:{createAmbientChannel:()=>channel,playCue:()=>true}}});
  const scene=loader.load(story.load().sceneFactories[6],6);
  for(let i=0;i<40*60;i++){scene.update(1/60);scene.ambient.update(1/60,true);}
  assert.ok(played.some(notes=>notes[0][0]===34&&notes.length===2));
  channel.stopped=false;loader.unload();assert.ok(channel.stopped);
});

import {createBrachiosaurusAR} from '../stories/dinosaur-world/ar-adapter.js';
import {disposeObjectTree} from '../core/scene-loader.js';
function inside(mesh,point){
  const dir=new THREE.Vector3(.73,.42,.23).normalize(),ray=new THREE.Raycaster(point,dir);
  const side=mesh.material.side;mesh.material.side=THREE.DoubleSide;
  try{
    const hit=ray.intersectObject(mesh)[0];
    return !!hit&&hit.face.normal.clone().transformDirection(mesh.matrixWorld).dot(dir)>0;
  }finally{mesh.material.side=side;}
}
function checkBrachioConnections(root){
  const f=name=>root.getObjectByName(name),point=node=>node.getWorldPosition(new THREE.Vector3());
  const torso=f('Torso surface'),neck=f('Continuous neck surface'),skull=f('Skull surface'),tail=f('Balancing tail'),jaw=f('Lower jaw');
  const p=neck.geometry.attributes.position,v=new THREE.Vector3();
  // Sample actual ring vertices: the open neck ends must be completely buried.
  for(let j=0;j<32;j+=4){
    assert.ok(inside(torso,v.fromBufferAttribute(p,j).applyMatrix4(neck.matrixWorld)),'neck root ring buried in chest');
    assert.ok(inside(skull,v.fromBufferAttribute(p,p.count-32+j).applyMatrix4(neck.matrixWorld)),'neck tip ring buried in skull');
  }
  assert.ok(inside(torso,point(tail))&&inside(f('Tail surface'),point(tail)),'tail attached');
  const capBuried=(mesh,count)=>{const pos=mesh.geometry.attributes.position;for(let j=0;j<count;j+=4)assert.ok(inside(torso,v.fromBufferAttribute(pos,j).applyMatrix4(mesh.matrixWorld)),mesh.name+' cap hidden inside torso');};
  capBuried(f('Tail surface'),32);
  assert.ok(inside(skull,point(jaw))&&inside(f('Jaw surface'),point(jaw)),'jaw attached');
  for(const leg of root.children.filter(n=>/^(Foreleg|Hindleg)$/.test(n.name))){
    const shin=leg.getObjectByName('Lower leg'),foot=leg.getObjectByName('Foot');
    assert.ok(inside(torso,point(leg))&&inside(leg.getObjectByName('Upper leg surface'),point(leg)),'shoulder or hip inside torso');
    capBuried(leg.getObjectByName('Upper leg surface'),28);
    assert.ok(inside(leg.getObjectByName('Upper leg surface'),point(shin))&&inside(shin.getObjectByName('Lower leg surface'),point(shin)),'knee remains connected');
    assert.ok(inside(shin.getObjectByName('Lower leg surface'),point(foot))&&inside(foot.getObjectByName('Foot surface'),point(foot)),'ankle remains connected');
  }
}
test('Brachiosaurus neck, tail and joint surfaces remain connected through gait, call, browsing and drinking',()=>{
  const world=new THREE.Scene(),kit=createSceneKit(THREE,world,{flatShading:true});
  const herd=BRACHIO_HERD.map(o=>createBrachiosaurus(THREE,world,kit,()=>{},o));
  try{
    for(const behavior of [{},{walk:1},{rest:1},{eat:1},{drink:1}]){
      for(const d of herd)d.setBehavior(behavior);
      for(let f=0;f<120;f++){
        for(const d of herd){d.setBehavior({...behavior,stride:f*.07});d.update(1/60);}
        if(f%8===0){world.updateMatrixWorld(true);for(const d of herd)checkBrachioConnections(d.object);}
      }
    }
    for(let action=0;action<3;action++){
      for(const d of herd){d.setBehavior({});d.onTap();}
      for(let f=0;f<200;f++){
        for(const d of herd)d.update(1/60);
        if(f%10===0){world.updateMatrixWorld(true);for(const d of herd)checkBrachioConnections(d.object);}
      }
    }
  }finally{disposeObjectTree(world);}
});
test('AR Brachiosaurus uses the revised fully connected anatomy through all automatic actions',()=>{
  const {object,update}=createBrachiosaurusAR({THREE});
  try{
    for(let f=0;f<60*20;f++){
      update(1/60);
      if(f%8===0){object.updateMatrixWorld(true);checkBrachioConnections(object.getObjectByName('brachiosaurus'));}
    }
  }finally{disposeObjectTree(object);}
});
