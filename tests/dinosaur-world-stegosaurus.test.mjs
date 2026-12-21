import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createStegosaurus} from '../stories/dinosaur-world/stegosaurus.js';
import {STEGO_HERD} from '../stories/dinosaur-world/stegosaurus-scene.js';
import {createPrehistoricMeadow,jurassicHeight} from '../stories/dinosaur-world/environment.js';
import {buildScene} from './helpers/story-checks.mjs';
import story from '../stories/dinosaur-world/index.js';

test('Stegosaurus herd has staggered dorsal plates, four tail spikes, and independent tap and idle animation',()=>{
  const scene=new THREE.Scene(),kit=createSceneKit(THREE,scene,{flatShading:true}),sounds=[];
  const herd=STEGO_HERD.map(o=>createStegosaurus(THREE,scene,kit,s=>sounds.push(s),o));
  assert.equal(herd.length,7);
  assert.equal(STEGO_HERD.filter(o=>o.feeding).length,3);
  for(const d of herd){
    const torso=d.object.getObjectByName('Breathing torso'),tail=d.object.getObjectByName('Tail');
    const plates=torso.children.filter(o=>o.name.startsWith('Dorsal plate'));
    assert.equal(plates.length,9);
    assert.ok(plates.every((p,i)=>i===0||Math.sign(p.position.x)!==Math.sign(plates[i-1].position.x)));
    assert.equal(tail.children.filter(o=>o.name.startsWith('Tail spike')).length,4);
  }
  const samples=herd.map(()=>[]),origins=herd.map(d=>d.object.position.clone());
  for(let frame=0;frame<720;frame++)for(const [i,d] of herd.entries()){
    d.update(1/60);
    if(frame%30===0){
      const neck=d.object.getObjectByName('Neck and head'),tail=d.object.getObjectByName('Tail');
      samples[i].push([neck.rotation.x,neck.rotation.y,tail.rotation.y,d.object.getObjectByName('Breathing torso').scale.x]);
    }
  }
  for(const [i,d] of herd.entries()){
    const range=k=>Math.max(...samples[i].map(p=>p[k]))-Math.min(...samples[i].map(p=>p[k]));
    assert.ok(range(0)>(STEGO_HERD[i].feeding?.21:.10));
    assert.ok(range(1)>.12&&range(2)>.22&&range(3)>.045,d.id+' visibly moves');
    assert.ok(d.object.position.equals(origins[i]));
    assert.equal(d.actions.current,-1);
  }
  assert.equal(new Set(samples.map(s=>JSON.stringify(s))).size,7);
  assert.deepEqual(sounds,[]);
  herd[0].onTap();herd[0].onTap();herd[0].onTap();
  assert.deepEqual(sounds,['nod','tail','eat']);
  assert.equal(herd[1].actions.current,-1);
  herd[0].reset();assert.equal(herd[0].actions.current,-1);
});
test('Jurassic environment uses conifers and ginkgo-like trees, and clouds clear the canopy',()=>{
  const scene=new THREE.Scene(),kit=createSceneKit(THREE,scene,{flatShading:true});
  createPrehistoricMeadow(THREE,scene,kit,{jurassic:true});
  scene.updateMatrixWorld(true);
  const trees=scene.children.filter(o=>o.name.endsWith(' tree'));
  assert.ok(trees.some(o=>o.name==='conifer tree'));
  assert.ok(trees.some(o=>o.name==='ginkgo tree'));
  assert.ok(trees.every(o=>['conifer tree','ginkgo tree'].includes(o.name)));
  const canopy=Math.max(...trees.map(o=>new THREE.Box3().setFromObject(o).max.y));
  assert.ok(scene.children.filter(o=>o.name==='Cloud').every(o=>new THREE.Box3().setFromObject(o).min.y>canopy+3));
  assert.ok(jurassicHeight(0,-17)<-.28);
});
test('Scene 2 uses the normal focus camera, human eye view, and its own educational descriptions',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,1);
  try{
    assert.equal(scene.id,'stegosaurus');
    assert.equal(scene.tapTargets.length,8);
    assert.notEqual(scene.directTap,true);
    assert.equal(scene.humanView.targetId,'explorer');
    assert.equal(scene.descriptionPages.length,7);
    assert.match(scene.descriptionPages[0].text,/roof lizard/);
    assert.ok(scene.config.intro.keys[0].look[0]>3,'opening begins at explorer');
    assert.deepEqual(scene.config.intro.keys.at(-1).look,scene.target);
  }finally{loader.unload();}
});
