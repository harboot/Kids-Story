import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/beauty-and-the-beast/index.js';
import {VILLAGE_POSE,VILLAGE_REPLAY,villageGround,VILLAGE_LAYOUT} from '../stories/beauty-and-the-beast/village-scene.js';
import {checkScaleAndTempo,checkMergeSafety,checkColorMerge,checkCameraClearance,buildScene,measureScene,measurePlace} from './helpers/story-checks.mjs';
import {checkFilms} from './helpers/watch-checks.mjs';
checkScaleAndTempo(story,{main:{'belles-village':'belle'},scenery:/^(book-stall|bread-stall|flower-stall|fountain)$/,retap:true});
checkMergeSafety(story);
checkColorMerge(story,'belles-village');
checkCameraClearance(story.id,[{name:'Belle reads',plan:VILLAGE_REPLAY,pose:VILLAGE_POSE,ground:villageGround,reach:15}]);
checkFilms(story,{'belles-village':{ground:villageGround,hero:'Belle'}},{characters:['Belle','Belle’s father','Bookseller','Baker','Florist','Village walker']});
test('Belle explores the market, reads, greets her neighbours, and waves to her father in Watch mode',()=>{
  const {scene,loader}=buildScene(story.load().sceneFactories,0),find=n=>scene.scene.getObjectByName(n);
  const belle=find('Belle'),father=find('Belle’s father'),book=find('Book front hinge'),drops=find('Fountain moving droplets');
  const run=s=>{for(let i=0;i<Math.round(s*60);i++){scene.watch.update(1/60);scene.update(1/60);}};
  const near=(p,x,z)=>Math.hypot(p.x-x,p.z-z)<.12;
  assert.ok(near(belle.position,VILLAGE_LAYOUT.belle.x,VILLAGE_LAYOUT.belle.z));
  assert.ok(find('Bookshop')&&find('Bakery')&&find('Belle’s home')&&find('Village flowers').count>=700&&find('Village pigeon 1'));
  assert.ok(find('Market plaza cobblestones').count>400&&find('Village broadleaf crowns').count>400);
  assert.equal(scene.tapTargets.length,10);
  assert.ok(drops.isInstancedMesh);
  const m=new THREE.Matrix4(),n=new THREE.Matrix4();drops.getMatrixAt(0,m);run(.5);drops.getMatrixAt(0,n);assert.notDeepEqual(m.elements,n.elements);
  for(let i=0;i<2;i++){
    scene.reset();scene.watch.start();run(24);
    assert.ok(near(belle.position,-2.15,-.8)&&book.rotation.y<-1.8);
    run(22);assert.ok(belle.position.x>1.7&&Math.abs(book.rotation.y)<.01);
    run(11);assert.ok(near(belle.position,.33,.38));
    run(11);assert.ok(father.position.z<-1.2);
    scene.reset();assert.ok(near(belle.position,0,.25)&&near(father.position,1.66,.28));
  }
  const target=scene.tapTargets.find(t=>t.id==='belle');assert.ok(target.cinematic());target.onTap({});run(2);assert.ok(book.rotation.y<-1.8);
  run(4);assert.ok(Math.abs(book.rotation.y)<.01&&!target.cinematic());target.onTap({});run(2.6);assert.ok(target.cinematic());
  const stats=measureScene(scene.scene),place=measurePlace(scene.scene);assert.ok(stats.meshes<=700&&stats.triangles<=500000,JSON.stringify(stats));assert.ok(place.ground>=8000&&place.around>=10000,JSON.stringify(place));
  loader.unload();
});
