import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/nezha/index.js';
import {FESTIVAL_TIME} from '../stories/nezha/festival-watch.js';
import {FESTIVAL_STEPS as S,FLY_BEAT,CALL_BEAT,SUNRISE_BEAT,FRIEND_FLIGHT} from '../stories/nezha/festival-scene.js';
import {CROWD_SPOTS} from '../stories/nezha/festival-town.js';
import {buildScene} from './helpers/story-checks.mjs';

const open=()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,9),find=name=>{const found=scene.scene.getObjectByName(name);assert.ok(found,name);return found;};
  return {loader,scene,run(seconds){for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);},tap:id=>scene.tapTargets.find(t=>t.id===id).onTap({}),
    nezha:find('Nezha'),friend:find('Ao Bing'),sun:find('Rising sun'),stars:find('Festival stars'),bursts:find('Firework stars'),arm:find('baker').getObjectByName('leftShoulder'),
    home(){const {x,y,z}=find('Nezha').position;return Math.hypot(x,z)<.1&&y<.8;}};
};
/** How far the baker's arm swings in two seconds. */
const swing=(b,watching=false)=>{let low=9,high=-9;for(let i=0;i<120;i++){if(watching)b.scene.watch.update(1/60);b.scene.update(1/60);low=Math.min(low,b.arm.rotation.x);high=Math.max(high,b.arm.rotation.x);}return high-low;};
const lit=b=>{const m=b.bursts.instanceMatrix.array;let n=0;for(let i=0;i<m.length;i+=16)if(m[i]>.01)n++;return n;};
test('Festival opening: Nezha comes home, neighbours dance and fireworks bloom',()=>{
  const b=open();b.scene.reset();
  for(let play=0;play<2;play++){
    assert.ok(b.home(),'Play opens settled');
    b.scene.watch.start();b.scene.update(0);
    let t=0;const to=s=>{const end=FESTIVAL_TIME(s);while(t<end){const dt=Math.min(1/60,end-t);b.scene.watch.update(dt);b.scene.update(dt);t+=dt;}};
    assert.ok(b.nezha.position.length()>15);to(S.hero[1]+.2);assert.ok(b.home(),'on the dais');
    to(S.fireworks[1]);const burstAt=t+1.5;while(t<burstAt){const dt=Math.min(1/60,burstAt-t);b.scene.watch.update(dt);b.scene.update(dt);t+=dt;}
    assert.ok(lit(b)>60,'fireworks');assert.ok(swing(b,true)>.8,'they dance');t+=2;
    to(13.7);assert.ok(b.home()&&!b.sun.visible&&b.stars.visible);
    b.scene.reset();assert.ok(b.home()&&!b.sun.visible&&b.stars.visible,'Play restored after Watch');
  }
  b.loader.unload();
});
test('Festival taps repeat: flight, calling Ao Bing, and the ending at sunrise',()=>{
  const b=open();b.run(S.settle+1);
  for(let round=0;round<2;round++){
    b.tap('nezha');b.run(FLY_BEAT.end/2);assert.ok(b.nezha.position.y>7);b.run(FLY_BEAT.end/2+.2);assert.ok(b.home());
    assert.equal(b.friend.visible,false);b.tap('nezha');b.run(CALL_BEAT.end+.2);assert.equal(b.friend.visible,true,'Ao Bing came');
    if(round){b.tap('ao-bing-dragon');b.run(FRIEND_FLIGHT+.3);b.tap('ao-bing-dragon');}else b.tap('nezha');
    b.run(SUNRISE_BEAT.dawn[1]+.2);assert.ok(b.sun.visible&&!b.stars.visible,'the sun is up');assert.ok(b.nezha.position.z<-30&&b.friend.visible,'they fly off together');
    b.run(SUNRISE_BEAT.end-SUNRISE_BEAT.dawn[1]+.2);assert.ok(b.home()&&!b.friend.visible&&!b.sun.visible&&b.stars.visible,'the feast goes on');
  }
  const calm=swing(b);b.tap('festival-drum');b.run(1);assert.ok(swing(b)>calm*1.5,'the drum makes them dance');
  b.run(6);b.tap('fireworks');b.run(1.9);assert.ok(lit(b)>60);
  b.loader.unload();
});
test('The festival crowd is large, cheers when tapped and keeps every person in one piece',()=>{
  const b=open(),crowd=b.scene.scene.getObjectByName('Cheering crowd'),part=name=>crowd.getObjectByName('Crowd '+name),m=new THREE.Matrix4();
  assert.ok(CROWD_SPOTS.length>=55);assert.ok(crowd.children.length<=14,'few draw calls');
  const at=(mesh,i,x=0,y=0,z=0)=>{mesh.getMatrixAt(i,m);return new THREE.Vector3(x,y,z).applyMatrix4(m);};
  const together=()=>{for(let i=0;i<CROWD_SPOTS.length;i++){
    const neck=at(part('sashes'),i,0,.61,0);assert.ok(neck.distanceTo(at(part('heads'),i))<.01,'head on the neck');
    for(const k of [0,1]){const n=i*2+k;assert.ok(at(part('sashes'),i,k?-.205:.205,.5,0).distanceTo(at(part('sleeves'),n))<.01,'arm at the shoulder');assert.ok(at(part('sleeves'),n,0,-.27,0).distanceTo(at(part('hands'),n))<.01,'forearm at the elbow');}
  }};
  /** How high the feet jump, on average, in two seconds. */
  const jump=()=>{let sum=0;for(let f=0;f<120;f++){b.scene.update(1/60);if(f%6===0){together();for(let i=0;i<CROWD_SPOTS.length;i++)sum+=at(part('heads'),i).y;}}return sum/20/CROWD_SPOTS.length;};
  b.run(S.settle+3);const calm=jump();b.tap('crowd-stage');b.run(.3);assert.ok(jump()>calm+.015,'they jump higher');
  b.scene.reset();together();b.loader.unload();
});
