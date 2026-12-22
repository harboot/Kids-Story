import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene} from './helpers/story-checks.mjs';
import {jurassicHeight,jurassicRiverCenter} from '../stories/dinosaur-world/environment.js';
import {MORRISON_CHANNEL,morrisonChannel,morrisonWetMargin} from '../stories/dinosaur-world/morrison.js';

test('Morrison floodplain has a separate carved watercourse, stratified terraces and open woodland',()=>{
  const a=buildScene(story.load().sceneFactories,0),b=buildScene(story.load().sceneFactories,1);
  try{
    const world=b.scene.scene,find=name=>world.getObjectByName(name);
    const water=find('Morrison secondary channel'),main=find('River water');
    assert.ok(water.isMesh);
    assert.equal(water.material,main.material,'both channels use the weather-responsive material');
    for(let x=1;x<=31;x++){
      const c=morrisonChannel(x,jurassicRiverCenter);
      assert.ok(jurassicHeight(x,c.z)<MORRISON_CHANNEL.level-.1,'secondary channel has a submerged bed');
      assert.ok(jurassicHeight(x,c.z-c.width-.25)>MORRISON_CHANNEL.level,'dry far bank');
      assert.ok(Math.abs(c.z-jurassicRiverCenter(x))>c.width+3.2,'channels do not overlap');
      assert.ok(jurassicHeight(x,jurassicRiverCenter(x))<MORRISON_CHANNEL.level,'primary river still flows');
    }
    for(let n=1;n<=7;n++){
      const terrace=find('Morrison sediment terrace '+n);
      assert.ok(terrace.isMesh&&terrace.geometry.attributes.color);
      assert.ok(!a.scene.scene.getObjectByName(terrace.name));
      terrace.geometry.computeBoundingBox();
      assert.ok(terrace.geometry.boundingBox.max.y<4.6,'low sediment terraces rather than modern mountains');
    }
    assert.equal(find('Distant forest trunks').count,26);
    assert.ok(!find('Living understory flowers'));
    assert.ok(world.children.filter(o=>o.name.endsWith(' tree')).length<a.scene.scene.children.filter(o=>o.name.endsWith(' tree')).length);
    const m=new THREE.Matrix4(),p=new THREE.Vector3();
    for(const kind of ['fern','cycad','horsetail']){
      const plants=find('Living understory '+kind);
      for(let i=0;i<plants.count;i++){
        plants.getMatrixAt(i,m);p.setFromMatrixPosition(m);
        assert.ok(!morrisonWetMargin(p.x,p.z,jurassicRiverCenter),'understory stays on land');
      }
    }
    const metrics=measureScene(world);
    assert.ok(metrics.meshes<481&&metrics.triangles<350932,'habitat stays below the previous Scene 2 geometry budget');
  }finally{a.loader.unload();b.loader.unload();}
});
