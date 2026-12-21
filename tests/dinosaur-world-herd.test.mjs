import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createTriceratops} from '../stories/dinosaur-world/triceratops.js';
import {HERD} from '../stories/dinosaur-world/triceratops-scene.js';
import {createPrehistoricMeadow,meadowHeight} from '../stories/dinosaur-world/environment.js';

test('the herd has independent actions, distinct size, palette and silhouette',()=>{
  const scene=new THREE.Scene(),kit=createSceneKit(THREE,scene,{flatShading:true});
  const herd=HERD.map(o=>createTriceratops(THREE,scene,kit,()=>{},o));
  assert.equal(new Set(herd.map(o=>o.id)).size,7);
  assert.ok(herd[0].object.scale.x>herd[1].object.scale.x&&herd[1].object.scale.x>herd[2].object.scale.x);
  assert.notEqual(HERD[1].hornSize,HERD[2].hornSize);
  herd[1].onTap();herd[1].onTap();assert.equal(herd[1].actions.current,1);
  assert.equal(herd[0].actions.current,-1);assert.equal(herd[2].actions.current,-1);
  herd[2].onTap();assert.equal(herd[2].actions.current,0);
});
test('water sits in an excavated channel, not on the meadow surface',()=>{
  assert.ok(meadowHeight(0,-17)<-.28);
  assert.equal(meadowHeight(0,0),0);
  assert.ok(meadowHeight(0,-10)>-.28);
});
test('human view Back is outside the top HUD and anchored to the bottom-right',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const css=readFileSync(new URL('../style.css',import.meta.url),'utf8');
  assert.ok(html.indexOf('id="human-view-back"')>html.indexOf('</header>'));
  assert.match(css,/#human-view-back\s*\{[^}]*position:\s*absolute;[^}]*right:[^}]*bottom:/);
});

test('clouds clear the forest canopy and fill the high sky without exceeding camera range',()=>{
  const scene=new THREE.Scene(),kit=createSceneKit(THREE,scene,{flatShading:true});
  const environment=createPrehistoricMeadow(THREE,scene,kit);
  scene.updateMatrixWorld(true);
  const trees=scene.children.filter(o=>o.name.endsWith(' tree'));
  const canopy=Math.max(...trees.map(o=>new THREE.Box3().setFromObject(o).max.y));
  const clouds=scene.children.filter(o=>o.name==='Cloud');
  assert.ok(clouds.length>=20);
  for(const cloud of clouds){
    const bounds=new THREE.Box3().setFromObject(cloud);
    assert.ok(bounds.min.y>canopy+4,'cloud clears the tallest tree');
    assert.ok(cloud.position.length()<85,'cloud stays within the view distance');
  }
  assert.ok(clouds.filter(o=>o.position.y>50).length>=8);
  assert.ok(clouds.filter(o=>Math.hypot(o.position.x,o.position.z)<15&&o.position.y>60).length>=3);
  // At narrow portrait FOV, every direction still has a cloud in view
  // while the explorer looks well above the treeline.
  const camera=new THREE.PerspectiveCamera(62,9/16,.07,115);
  camera.position.set(3.1,1.59,3.2);
  for(const degrees of [45,60,75])for(let i=0;i<36;i++){
    const a=i*Math.PI/18,b=degrees*Math.PI/180;
    camera.lookAt(camera.position.clone().add(new THREE.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b))));
    camera.updateMatrixWorld();
    assert.ok(clouds.some(o=>{
      const v=o.position.clone().project(camera);
      return Math.abs(v.x)<1&&Math.abs(v.y)<1&&v.z>-1&&v.z<1;
    }),`portrait sky coverage at pitch ${degrees}, heading ${i*10}`);
  }
  const sky=scene.getObjectByName('Prehistoric sky gradient');
  assert.ok(sky.geometry.attributes.color);
  assert.equal(sky.material.depthWrite,false);
  assert.ok(scene.getObjectByName('Sun').position.y>canopy+10);
  const before=clouds[0].position.clone();
  environment.update(10);
  assert.notEqual(clouds[0].position.x,before.x);
  assert.equal(clouds[0].position.y,before.y);
});

test('every dinosaur has visible independent idle movement without tapping or travelling',()=>{
  const scene=new THREE.Scene(),kit=createSceneKit(THREE,scene,{flatShading:true});
  const herd=HERD.map(o=>createTriceratops(THREE,scene,kit,()=>assert.fail('idle must not trigger tap sound'),o));
  const originals=herd.map(d=>d.object.position.clone());
  const samples=herd.map(()=>[]);
  for(let frame=0;frame<=720;frame++){
    for(const [i,d] of herd.entries()){
      d.update(1/60);
      if(frame%30===0){
        const neck=d.object.getObjectByName('Neck and head');
        const tail=d.object.getObjectByName('Tail');
        const torso=d.object.getObjectByName('Breathing torso');
        samples[i].push([neck.rotation.y,neck.rotation.x,tail.rotation.y,torso.scale.x]);
      }
    }
  }
  const range=(seq,index)=>Math.max(...seq.map(p=>p[index]))-Math.min(...seq.map(p=>p[index]));
  for(const [i,d] of herd.entries()){
    assert.ok(range(samples[i],0)>.16,d.id+' looks around');
    assert.ok(range(samples[i],1)>(HERD[i].feeding?.35:.12),d.id+' raises and lowers its head');
    assert.ok(range(samples[i],2)>.28,d.id+' tail sweeps');
    assert.ok(range(samples[i],3)>.05,d.id+' breathes visibly');
    assert.equal(d.actions.current,-1);
    assert.ok(d.object.position.equals(originals[i]));
  }
  assert.equal(new Set(samples.map(s=>JSON.stringify(s))).size,herd.length,'no synchronized idle');
  for(const d of herd){
    d.reset();const head=d.object.getObjectByName('Neck and head'),reset=head.rotation.toArray();
    d.update(3);d.reset();assert.deepEqual(head.rotation.toArray(),reset,'replay restores each idle pose');
  }
});
