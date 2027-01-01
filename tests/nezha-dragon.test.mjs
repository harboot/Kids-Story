import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import {createSceneKit} from '../core/scene-kit.js';
import {DRAGONS,createDragon,createDragonTrack,resolveDragon} from '../stories/nezha/dragon.js';
import {glide} from '../stories/nezha/ao-bing.js';
import {PALACE_TIME} from '../stories/nezha/palace-watch.js';
import {DRAGON_HOME,DRAGON_LOOP,PALACE_STEPS} from '../stories/nezha/palace-scene.js';
import story from '../stories/nezha/index.js';
import {buildScene} from './helpers/story-checks.mjs';

const run=(scene,seconds,each=()=>{})=>{for(let i=0;i<seconds*60;i++){scene.update(1/60);each(i/60);}};
const PALACE=4;

// Every part stays on the body: links of constant length, head, legs and plume on the spine.
function assertConnected(dragon,label){
  const {spine,thickness,link,girth}=dragon;
  for(let i=1;i<spine.length;i++)assert.ok(Math.abs(spine[i].distanceTo(spine[i-1])-link)<1e-6,`${label}: link ${i} keeps its length`);
  assert.ok(dragon.head.position.distanceTo(spine[0])<girth*.31,`${label}: head on the neck`);
  assert.ok(dragon.tail.position.distanceTo(spine.at(-1))<girth*.07,`${label}: plume on the tail`);
  for(const leg of dragon.legs){
    let inside=false;
    for(let i=0;i<spine.length;i++)if(leg.position.distanceTo(spine[i])<thickness[i])inside=true;
    assert.ok(inside,`${label}: ${leg.name} is rooted inside the body`);
  }
}

test('one Dragon Engine builds both dragons, each connected while it hovers, swims and rolls',()=>{
  for(const kind of Object.keys(DRAGONS)){
    const scene=new THREE.Scene(),kit=createSceneKit(THREE,scene,{flatShading:true}),k=DRAGONS[kind].length/10;
    const track=createDragonTrack(THREE,DRAGON_LOOP.map(p=>p.map(n=>n*k)),{closed:true});
    const dragon=createDragon(THREE,scene,kit,{kind,track});
    assert.equal(dragon.legs.length,4);assert.equal(dragon.kind,kind);
    dragon.distance=track.distanceOf(DRAGON_HOME);
    for(let i=0;i<600;i++){
      dragon.distance+=dragon.length*.006;dragon.motion.swim=Math.min(1,i/60);dragon.motion.roll=i*.02;
      dragon.update(1/60);
      if(i%5===0)assertConnected(dragon,`${kind} frame ${i}`);
    }
    const skin=dragon.body.geometry.attributes.position.array;
    assert.ok(skin.every(Number.isFinite));
    dragon.reset();assert.equal(dragon.motion.swim,0);
  }
});
test('dragon settings merge into a preset, and mistakes are refused',()=>{
  const long=resolveDragon({kind:'ao-guang',length:36,head:{size:2}});
  assert.equal(long.length,36);assert.equal(long.head.size,2);assert.equal(long.head.ornament,'crown');
  assert.equal(DRAGONS['ao-guang'].head.size,1.75);
  assert.throws(()=>resolveDragon({kind:'wyvern'}));assert.throws(()=>resolveDragon({wings:2}));assert.throws(()=>resolveDragon({length:1}));
});
test('dragon tracks: closed ones wrap, open ones run straight on',()=>{
  const p=new THREE.Vector3(),q=new THREE.Vector3(),loop=createDragonTrack(THREE,[[0,0,0],[4,0,0],[4,0,4],[0,0,4]],{closed:true});
  assert.ok(loop.at(1,p).distanceTo(loop.at(1+loop.length,q))<1e-6);
  const line=createDragonTrack(THREE,[[0,0,0],[0,0,5],[0,0,10]]);
  assert.ok(Math.abs(line.at(-3,p).z+3)<1e-6);assert.ok(Math.abs(line.at(12,p).z-12)<1e-6);
  assert.equal(glide(0),0);assert.equal(glide(1),1);assert.ok(Math.abs(glide(.5)-.5)<1e-9);
});
test('Palace opening: Nezha dives, the gate opens, the dragon arrives and becomes Ao Bing; replay repeats it',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,PALACE),get=name=>scene.scene.getObjectByName(name);
  const nezha=get('Nezha'),dragon=get('Ao Bing dragon'),prince=get('Ao Bing (human form)'),door=get('Right palace door');
  for(let round=0;round<2;round++){
    scene.reset(); assert.equal(prince.visible,true,'Play opens settled');
    scene.watch.start(); scene.update(0);
    let t=0;const to=s=>{const end=Math.min(scene.watch.duration,PALACE_TIME(s));while(t<end){const dt=Math.min(1/60,end-t);scene.watch.update(dt);scene.update(dt);t+=dt;}};
    assert.ok(nezha.position.y>12);assert.equal(prince.visible,false);
    to(PALACE_STEPS.dive[1]);
    assert.ok(nezha.position.y<.4);
    to(PALACE_STEPS.dragon[1]);
    assert.equal(dragon.visible,true);assert.equal(prince.visible,false);assert.ok(door.rotation.y<-1.5);
    to(PALACE_STEPS.settle);
    assert.equal(dragon.visible,false);assert.equal(prince.visible,true);assert.ok(Math.abs(door.rotation.y)<.02);
    assert.ok(Math.hypot(nezha.position.x,nezha.position.z-.8)<.01);
    scene.reset(); assert.equal(prince.visible,true,'Play restored after Watch');
  }
  loader.unload();
});
test('Ao Bing: dragon, a swim round Nezha, and back to a prince, again and again',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,PALACE),get=name=>scene.scene.getObjectByName(name);
  const target=scene.tapTargets.find(t=>t.id==='ao-bing'),dragon=get('Ao Bing dragon'),head=get('Dragon head'),prince=get('Ao Bing (human form)');
  run(scene,16);
  for(let round=0;round<2;round++){
    assert.equal(target.cinematic()?.duration,4.4);target.onTap({});assert.equal(target.cinematic(),null);
    run(scene,2.2);assert.equal(dragon.visible,true);assert.equal(prince.visible,false);
    const home=head.position.clone();
    assert.equal(target.cinematic()?.duration,9);target.onTap({});
    let turned=0,last=null,nearest=Infinity;
    run(scene,8.8,t=>{
      const x=head.position.x,z=head.position.z-.8,a=Math.atan2(x,z);
      if(last!==null)turned+=Math.atan2(Math.sin(a-last),Math.cos(a-last));last=a;nearest=Math.min(nearest,Math.hypot(x,z));
      if(Math.abs(t-3)<.001)target.onTap({}); // a corkscrew on the way
    });
    assert.ok(Math.abs(turned)>5.9,`goes all the way round Nezha (${turned.toFixed(2)})`);assert.ok(nearest>1.9,`keeps clear of Nezha (${nearest.toFixed(2)})`);
    assert.ok(head.position.distanceTo(home)<.25);
    target.onTap({});run(scene,2.2);assert.equal(dragon.visible,false);assert.equal(prince.visible,true);
  }
  target.onTap({});run(scene,1);scene.reset();run(scene,16);
  assert.equal(dragon.visible,false);assert.equal(prince.visible,true);
  loader.unload();
});
test('Palace gate opens and closes; clams, guards and coral answer every tap',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,PALACE),get=name=>scene.scene.getObjectByName(name);
  run(scene,16);
  const tap=id=>scene.tapTargets.find(t=>t.id===id).onTap({}),door=get('Left palace door');
  tap('palace-gate');run(scene,2.2);assert.ok(door.rotation.y>1.6);
  tap('palace-gate');run(scene,2.2);assert.ok(Math.abs(door.rotation.y)<.02);
  const lid=get('Clam lid');
  for(let i=0;i<2;i++){const before=lid.rotation.x;tap('pearl-clam');run(scene,1.3);assert.ok(lid.rotation.x<before-.6);run(scene,2.4);assert.ok(lid.rotation.x>-.35);}
  for(const {id} of scene.tapTargets){tap(id);run(scene,.4);tap(id);}
  scene.reset();run(scene,1);loader.unload();
});
