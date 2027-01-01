import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene} from './helpers/story-checks.mjs';
import {HELL_CREEK_POOLS,poolDistance} from '../stories/dinosaur-world/hell-creek.js';
import {meadowHeight,jurassicHeight} from '../stories/dinosaur-world/environment.js';

test('Hell Creek has carved backwaters, wet-bank plants and denser forest without leaking into Jurassic scene',()=>{
  const a=buildScene(story.load().sceneFactories,0),b=buildScene(story.load().sceneFactories,1);
  try{
    const world=a.scene.scene,find=name=>world.getObjectByName(name);
    for(const [i,p] of HELL_CREEK_POOLS.entries()){
      const water=find('Hell Creek backwater '+(i+1));
      assert.equal(water.position.y,p.level);
      assert.ok(meadowHeight(p.x,p.z)<p.level-.25,'water is below the bank and above the bed');
      assert.ok(meadowHeight(p.x+p.rx,p.z)>p.level);
      assert.ok(jurassicHeight(p.x,p.z)>p.level,'Jurassic terrain not carved for Hell Creek pools');
    }
    assert.ok(find('Hell Creek wet-bank ferns').count>=12);
    assert.ok(find('Hell Creek leafy shrub clusters').count>=40);
    assert.ok(find('Hell Creek woodland infill trunks').count>=8);
    assert.ok(find('Hell Creek fallen deadwood').count>=2);
    assert.ok(!b.scene.scene.getObjectByName('Hell Creek backwater 1'));
    assert.ok(b.scene.scene.getObjectByName('Morrison secondary channel'));
    assert.ok(!world.getObjectByName('Morrison secondary channel'));
    // Watch adds one low-detail feeding patch (1,228 triangles) to the original habitat.
    const {meshes,triangles}=measureScene(world);assert.deepEqual({meshes,triangles},{meshes:504,triangles:335968});
    assert.ok(world.fog.far<b.scene.scene.fog.far);
    const ripples=find('Hell Creek backwater ripples'),initial=Array.from(ripples.geometry.attributes.position.array);
    const pos=new THREE.Vector3(),m=new THREE.Matrix4();
    for(const name of ['Hell Creek wet-bank ferns','Hell Creek leafy shrub clusters','Hell Creek woodland infill trunks']){
      const batch=find(name);
      for(let i=0;i<batch.count;i++){
        batch.getMatrixAt(i,m);pos.setFromMatrixPosition(m);
        assert.ok(HELL_CREEK_POOLS.every(p=>poolDistance(p,pos.x,pos.z)>1),'plants stay out of open water');
      }
    }
    for(let i=0;i<60*90;i++){
      a.scene.update(1/60);
      for(const d of a.scene.behavior.states)assert.ok(HELL_CREEK_POOLS.every(p=>poolDistance(p,d.x,d.z)>1.12),'herd remains outside backwaters');
    }
    assert.notDeepEqual(Array.from(ripples.geometry.attributes.position.array),initial);
    a.scene.reset();assert.deepEqual(Array.from(ripples.geometry.attributes.position.array),initial);
  }finally{a.loader.unload();b.loader.unload();}
});
