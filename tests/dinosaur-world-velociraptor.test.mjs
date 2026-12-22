import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/dinosaur-world/index.js';
import {buildScene,measureScene,visibleSize,assertCameraClear} from './helpers/story-checks.mjs';
import {RAPTOR_EXPLORER,RAPTOR_HERD,RAPTOR_INTRO,RAPTOR_POSE} from '../stories/dinosaur-world/velociraptor-scene.js';
import {djadokhtaHeight} from '../stories/dinosaur-world/djadokhta.js';
import {createVelociraptorAR} from '../stories/dinosaur-world/ar-adapter.js';
import {createSceneLoader,disposeObjectTree} from '../core/scene-loader.js';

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

// Test actual closed surfaces, not just bounding boxes: the first ray hit from
// a joint must be an outward-facing exit. This catches a translated neck even
// if its bounding box still overlaps the body.
function inside(mesh,point){
  const dir=new THREE.Vector3(.73,.42,.23).normalize(),ray=new THREE.Raycaster(point,dir);
  const side=mesh.material.side;mesh.material.side=THREE.DoubleSide;
  try{
    const hit=ray.intersectObject(mesh)[0];
    return !!hit&&hit.face.normal.clone().transformDirection(mesh.matrixWorld).dot(dir)>0;
  }finally{mesh.material.side=side;}
}
function checkConnections(root){
  const find=name=>root.getObjectByName(name),point=node=>node.getWorldPosition(new THREE.Vector3());
  const torso=find('Torso surface'),neck=find('Neck'),head=find('Head'),tail=find('Balancing tail'),skull=find('Skull surface');
  const cap=(mesh,other,count,last=false)=>{
    const p=mesh.geometry.attributes.position,v=new THREE.Vector3(),start=last?p.count-count:0;
    for(let j=0;j<count;j+=4)assert.ok(inside(other,v.fromBufferAttribute(p,start+j).applyMatrix4(mesh.matrixWorld)),mesh.name+' cap buried in '+other.name);
  };
  const join=(a,b,node)=>assert.ok(inside(a,point(node))&&inside(b,point(node)),a.name+' and '+b.name+' remain attached');
  assert.equal(torso.geometry.attributes.position.count,11*28,'one indexed surface spans torso and neck');
  assert.ok(inside(torso,point(neck)),'neck pivot inside continuous torso');
  join(torso,skull,head);
  cap(torso,skull,28,true);
  join(skull,find('Jaw surface'),find('Lower jaw'));
  join(torso,find('Single tail surface'),tail);cap(find('Single tail surface'),torso,16);
  for(const arm of root.children.filter(n=>n.name==='Feathered forelimb')){
    const forearm=arm.getObjectByName('Forearm'),hand=arm.getObjectByName('Hand'),upper=arm.getObjectByName('Upper arm surface'),lower=forearm.getObjectByName('Forearm surface');
    cap(upper,torso,20);join(torso,upper,arm);join(upper,lower,forearm);join(lower,hand.getObjectByName('Wrist and palm'),hand);
    assert.equal(hand.getObjectByName('Batched dinosaur surfaces').userData.surfaceParts,6,'three fingers and three claws, batched');
  }
  for(const leg of root.children.filter(n=>n.name==='Hind leg')){
    const thigh=leg.getObjectByName('Thigh surface'),shin=leg.getObjectByName('Lower leg'),lower=shin.getObjectByName('Shin surface'),foot=shin.getObjectByName('Foot');
    cap(thigh,torso,22);join(torso,thigh,leg);join(thigh,lower,shin);join(lower,foot.getObjectByName('Ankle and foot'),foot);
  }

}
test('all seven Velociraptor retain connected neck, head, tail and three-fingered hands while idle, walking, feeding and reacting',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,2);
  try{
    const dinos=scene.tapTargets.slice(0,7),tail=dinos[0].object.getObjectByName('Long tail feathers');
    const body=dinos[0].object.getObjectByName('Torso surface').geometry;
    // Only the two extreme ends have caps: there is no internal front disk
    // between the ribcage and the deforming cervical rings.
    assert.equal(body.index.count,10*28*6+2*(28-2)*3);
    const rest=body.attributes.position.array.slice();
    scene.update(.2);
    assert.notDeepEqual(body.attributes.position.array,rest,'continuous skin deforms with animated neck');

    tail.geometry.computeBoundingBox();
    const tailTip=dinos[0].object.getObjectByName('Single tail surface');
    tailTip.geometry.computeBoundingBox();
    assert.ok(tail.geometry.boundingBox.min.z>tailTip.geometry.boundingBox.min.z+.1,'no paired feather tips extend to the single tail end');
    for(let f=0;f<60*27;f++){
      if(f%240===0)for(const d of dinos)d.onTap({});
      scene.update(1/60);
      if(f%8===0){
        scene.scene.updateMatrixWorld(true);
        for(const d of dinos)checkConnections(d.object);
      }
    }
    scene.reset();scene.scene.updateMatrixWorld(true);
    for(const d of dinos)checkConnections(d.object);
  }finally{loader.unload();}
});

test('AR Velociraptor keeps the same connected anatomy through automatic action cycling',()=>{
  const {object,update}=createVelociraptorAR({THREE});
  try{
    const root=object.getObjectByName('velociraptor');
    for(let f=0;f<60*20;f++){
      update(1/60);
      if(f%8===0){object.updateMatrixWorld(true);checkConnections(root);}
    }
  }finally{disposeObjectTree(object);}
});
