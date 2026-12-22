import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {createStegosaurus} from '../stories/dinosaur-world/stegosaurus.js';
import {createTriceratops} from '../stories/dinosaur-world/triceratops.js';
import {batchDinosaurSurfaces} from '../stories/dinosaur-world/dinosaur-geometry.js';
import {buildScene,measureScene} from './helpers/story-checks.mjs';
import story from '../stories/dinosaur-world/index.js';

for(const [i,create,baseline] of [[0,createTriceratops,{meshes:517,triangles:350288}],[1,createStegosaurus,{meshes:593,triangles:382492}]]){
  test(story.scenes[i].id+': surface batching keeps colors, triangle count and silhouette',()=>{
    const scene=new THREE.Scene(),kit=createSceneKit(THREE,scene,{flatShading:true}),d=create(THREE,scene,kit,()=>{});
    const bounds=()=>{d.object.updateMatrixWorld(true);return new THREE.Box3().setFromObject(d.object,true);};
    const orig=bounds(),before=measureScene(scene);
    batchDinosaurSurfaces(THREE,d.object);
    const after=measureScene(scene),box=bounds();
    assert.equal(after.triangles,before.triangles);assert.ok(after.meshes<before.meshes);
    assert.ok(box.min.distanceTo(orig.min)<1e-5&&box.max.distanceTo(orig.max)<1e-5);
    const merged=[];d.object.traverse(o=>{if(o.userData.surfaceParts)merged.push(o);});
    assert.ok(merged.length>0);
    for(const m of merged)assert.equal(m.geometry.attributes.position.count,m.geometry.attributes.color.count);
    const tail=d.object.getObjectByName('Tail'),yaw=tail.rotation.y;d.update(1);assert.notEqual(tail.rotation.y,yaw);
    d.onTap();d.update(.5);assert.equal(d.actions.current,0);
  });
  test(story.scenes[i].id+': optimized scene remains below pre-optimization mesh and triangle budgets',()=>{
    const {scene,loader}=buildScene(story.load().sceneFactories,i);
    try{
      const m=measureScene(scene.scene);
      assert.ok(m.meshes<baseline.meshes);assert.ok(m.triangles<baseline.triangles*.96);
      const fern=scene.scene.getObjectByName('Living understory fern'),version=fern.instanceMatrix.version;
      for(let j=0;j<60;j++)scene.update(1/60);
      const writes=fern.instanceMatrix.version-version;
      assert.ok(writes>=28&&writes<=31,'understory instance updates capped at 30 Hz');
    }finally{loader.unload();}
  });
}
