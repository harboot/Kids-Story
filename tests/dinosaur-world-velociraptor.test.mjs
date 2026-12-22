import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene,visibleSize,assertCameraClear} from './helpers/story-checks.mjs';
import {RAPTOR_EXPLORER,RAPTOR_HERD,RAPTOR_INTRO,RAPTOR_POSE} from '../stories/dinosaur-world/velociraptor-scene.js';
import {djadokhtaHeight} from '../stories/dinosaur-world/djadokhta.js';
import {createSceneLoader} from '../core/scene-loader.js';

test('Velociraptor is small, feathered, bipedal, and has two raised sickle claws; camera reveals the adult from the explorer',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,2);
  try{
    assert.equal(scene.id,'velociraptor');assert.equal(scene.tapTargets.length,8);
    const dinos=scene.tapTargets.slice(0,7);
    for(const [i,d] of dinos.entries()){
      const root=d.object;let claws=0,wings=0,legs=0;
      root.traverse(o=>{if(o.name==='Raised sickle claw')claws++;if(o.name==='Wing feathers')wings++;if(o.name==='Hind leg')legs++;});
      assert.equal(claws,2);assert.equal(wings,2);assert.equal(legs,2);
      assert.ok(root.getObjectByName('Layered body plumage'));assert.ok(root.getObjectByName('Long tail feathers'));
      const bounds=new THREE.Box3().setFromObject(root);
      assert.ok(bounds.max.y-root.position.y<1.2,'not a human-sized movie raptor');
      assert.ok(visibleSize(root)<2.25);
      assert.equal(RAPTOR_HERD[i].id,d.id);
    }
    const camera=new THREE.PerspectiveCamera(52,16/9,.1,100);
    camera.position.set(...RAPTOR_POSE.position);camera.lookAt(...RAPTOR_POSE.target);camera.updateMatrixWorld(true);
    const npc=new THREE.Vector3(...RAPTOR_EXPLORER);npc.y+=.85;npc.project(camera);
    assert.ok(Math.abs(npc.x)>.35,'explorer is off the main camera axis, not hiding the small dinosaur');
    assert.equal(scene.humanView.targetId,'explorer');assert.ok(scene.humanView.position[1]>1.5);
    assert.equal(scene.descriptionPages.length,7);assert.match(scene.descriptionPages[4].text,/feathers/);
    assert.deepEqual(scene.config.intro.keys.at(-1).look,scene.target);
    for(const scale of [1,1.45])assertCameraClear(RAPTOR_INTRO,djadokhtaHeight,16,scale,RAPTOR_POSE);
    const m=measureScene(scene.scene);assert.ok(m.meshes<400&&m.triangles<150000&&m.lights===1);
  }finally{loader.unload();}
});

test('Djadokhta has dunes, sandstone, dust and tiny wildlife; seven raptors move, feed, rest and react safely',()=>{
  const heard=[],{loader,scene}=buildScene(story.load().sceneFactories,2,{playCue:c=>{heard.push(c);return true;}});
  try{
    const world=scene.scene,find=name=>world.getObjectByName(name);
    assert.ok(find('Djadokhta wind-shaped sand dunes').geometry.attributes.color);
    assert.ok(djadokhtaHeight(-17,-5)>1.8);
    assert.ok(find('Djadokhta red sandstone outcrop 0'));assert.ok(find('Sparse prehistoric dry-ground scrub').count>0);
    assert.ok(!find('River water')&&!find('Hell Creek backwater 1')&&!find('Morrison secondary channel'));
    assert.equal(world.children.filter(o=>o.name==='Desert insect').length,10);
    const start=scene.behavior.states,events=new Set(),moved=new Set(),feeding=new Set(),rest=new Set();
    const target=scene.tapTargets[1],neck=target.object.getObjectByName('Neck'),tail=target.object.getObjectByName('Balancing tail');
    let before;
    for(let f=0;f<100*60;f++){
      if(f===1500){before=scene.behavior.states[1];target.onTap({});}
      scene.update(1/60);
      const states=scene.behavior.states;events.add(scene.weather.event);
      for(const [i,s] of states.entries()){
        if(Math.hypot(s.x-start[i].x,s.z-start[i].z)>1)moved.add(s.id);
        if(s.eat>.8)feeding.add(s.id);if(s.rest>.8)rest.add(s.id);
        assert.ok(Math.hypot(s.x,s.z)<10);
        assert.ok(Math.hypot(s.x-RAPTOR_EXPLORER[0],s.z-RAPTOR_EXPLORER[2])>.9*s.scale+.54);
        assert.ok(Math.abs(scene.tapTargets[i].object.position.y-djadokhtaHeight(s.x,s.z))<1e-6);
        for(let j=0;j<i;j++)assert.ok(Math.hypot(s.x-states[j].x,s.z-states[j].z)>.97*(s.scale+states[j].scale)-1e-5);
      }
      if(f>=1500&&f<1650){assert.equal(states[1].task,'reaction');assert.equal(states[1].x,before.x);assert.equal(states[1].z,before.z);}
      if(scene.weather.wind>.8)assert.ok(find('Windblown dust').visible);
      assert.ok([neck.rotation.x,tail.rotation.y].every(Number.isFinite));
    }
    assert.equal(moved.size,6);assert.ok(feeding.size>=4&&rest.size>=4);
    assert.deepEqual([...events].sort(),['clear','flyover','gust']);
    for(let i=0;i<3;i++){target.onTap({});scene.update(.2);}
    scene.reset();assert.deepEqual(scene.behavior.states,start);assert.equal(find('Windblown dust').visible,false);
  }finally{loader.unload();}
});

test('desert ambient sound does not play river, rain or splashes, and stops on unload',()=>{
  const pitches=[],channel={active:true,play(notes){pitches.push(notes[0][0]);return true;},stop(){this.stopped=true;}};
  const loader=createSceneLoader(THREE,{services:{audio:{createAmbientChannel:()=>channel,playCue:()=>true}}});
  const scene=loader.load(story.load().sceneFactories[2],2);
  for(let i=0;i<70*60;i++){scene.update(1/60);scene.ambient.update(1/60,true);}
  assert.ok(pitches.includes(48)&&pitches.includes(78)&&pitches.includes(40));
  assert.ok(!pitches.includes(64)&&!pitches.includes(91)&&!pitches.includes(93));
  channel.stopped=false;loader.unload();assert.ok(channel.stopped);
});
