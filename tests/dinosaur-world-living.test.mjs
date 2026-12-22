import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createPrehistoricMeadow} from '../stories/dinosaur-world/environment.js';
import {batchStaticVegetation} from '../stories/dinosaur-world/prehistoric-plants.js';

for(const jurassic of [false,true])test('living habitat is dense, independent, repeatable and period-specific: '+(jurassic?'Jurassic':'Cretaceous'),()=>{
  const scene=new THREE.Scene(),kit=createSceneKit(THREE,scene,{flatShading:true});
  const environment=createPrehistoricMeadow(THREE,scene,kit,{jurassic,clearSpots:[[0,0,4]]});
  const find=name=>scene.getObjectByName(name);
  assert.ok(environment.counts.plants>=120);
  assert.ok(environment.counts.trees>=25);
  assert.equal(environment.counts.fish,6);
  assert.equal(environment.counts.insects,9);
  assert.equal(environment.counts.pterosaurs,4);
  assert.equal(Boolean(find('Living understory flowers')),!jurassic);
  const fern=find('Living understory fern'),flow=find('Flowing river ripples'),fall=find('Waterfall streaks and splash');
  const canopy=find('Wind canopy'),fish=find('River fish'),flyer=find('Passing pterosaur'),insect=find('Prehistoric insect');
  assert.ok(fern.isInstancedMesh&&flow.isInstancedMesh&&fall.isInstancedMesh);
  assert.ok(find('Falling water sheet').isMesh);
  const capture=()=>({fern:Array.from(fern.instanceMatrix.array),flow:Array.from(flow.instanceMatrix.array),fall:Array.from(fall.instanceMatrix.array),
    canopy:canopy.rotation.toArray(),fish:fish.position.toArray(),flyer:flyer.position.toArray(),insect:insect.position.toArray()});
  const initial=capture();
  batchStaticVegetation(THREE,scene);
  assert.equal(find('Wind canopy'),canopy,'animated crown is not flattened into static vegetation');
  for(let i=0;i<180;i++)environment.update(1/60);
  const moved=capture();
  for(const key of Object.keys(initial))assert.notDeepEqual(moved[key],initial[key],key+' moves without tapping');
  environment.reset();assert.deepEqual(capture(),initial,'replay returns all ambient movement to its initial state');
  const m=new THREE.Matrix4(),p=new THREE.Vector3();
  for(let i=0;i<fern.count;i++){fern.getMatrixAt(i,m);p.setFromMatrixPosition(m);assert.ok(Math.hypot(p.x,p.z)>=4,'central animal space stays clear');}
});
