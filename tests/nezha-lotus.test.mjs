import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/nezha/index.js';
import {LOTUS_STEPS as S,BLOOM_BEAT,SPEAR_BEAT,FLY_BEAT} from '../stories/nezha/lotus-scene.js';
import {LOTUS_TIME} from '../stories/nezha/lotus-watch.js';
import {buildScene} from './helpers/story-checks.mjs';

const open=()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,7),find=name=>scene.scene.getObjectByName(name),petals=find('Grand lotus petals'),m=new THREE.Matrix4();
  return {loader,scene,find,run(seconds,watching=false){for(let i=0;i<Math.round(seconds*60);i++){if(watching)scene.watch.update(1/60);scene.update(1/60);}},tap:id=>scene.tapTargets.find(t=>t.id===id).onTap({}),
    nezha:find('Nezha'),spear:find('Fire-Tipped Spear'),wheels:find('Wind Fire Wheels'),
    // How far the tip of an outer petal is from the middle of the flower.
    reach(){petals.getMatrixAt(0,m);const tip=new THREE.Vector3(0,1,-.29).applyMatrix4(m);return Math.hypot(tip.x,tip.z);}};
};
test('Lotus opening: the bud opens, Nezha rises, takes his gear and flies a round',()=>{
  const b=open();b.scene.reset();
  for(let play=0;play<2;play++){
    b.scene.watch.start();b.scene.update(0);
    let t=0;const to=s=>{const target=LOTUS_TIME(s);b.run(target-t,true);t=target;};
    to(1);assert.ok(b.reach()<.6,'a closed bud');assert.equal(b.nezha.visible,false);
    to(S.open[1]+.2);assert.ok(b.reach()>3.5,'wide open');assert.equal(b.nezha.visible,true);assert.equal(b.spear.visible,false);assert.equal(b.wheels.visible,false);
    to(S.fly[0]);assert.ok(b.spear.visible&&b.wheels.visible,'spear and wheels');
    let far=0,sides=new Set();for(let u=S.fly[0];u<S.fly[1];u+=.1){to(u);const {x,z}=b.nezha.position;far=Math.max(far,Math.hypot(x,z));if(Math.hypot(x,z)>5)sides.add(Math.sign(x)+','+Math.sign(z));}
    assert.ok(far>7&&sides.size===4,'all the way round the lotus');
    to(S.settle+.5);assert.ok(Math.hypot(b.nezha.position.x,b.nezha.position.z)<.05,'home on the lotus');
    b.scene.watch.reset();b.scene.reset();assert.ok(b.reach()>3.5&&b.nezha.visible,'Play restores the open lotus and Nezha');
  }
  b.loader.unload();
});
test('Lotus taps repeat: spear, flight and a second blooming',()=>{
  const b=open();b.run(S.settle+.5);
  for(let round=0;round<2;round++){
    b.tap('nezha');b.run(SPEAR_BEAT.end+.2);
    b.tap('nezha');b.run(FLY_BEAT.go[1]/2);assert.ok(b.nezha.position.y>4);b.run(FLY_BEAT.end/2+1);assert.ok(b.nezha.position.y<1.1);
    b.tap('grand-lotus');b.run(BLOOM_BEAT.close[1]+.3);assert.ok(b.reach()<.6);assert.equal(b.nezha.visible,false);
    b.run(BLOOM_BEAT.end);assert.ok(b.reach()>3.5&&b.nezha.visible&&b.spear.visible&&b.wheels.visible);
  }
  b.loader.unload();
});
