import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/nezha/index.js';
import {BATTLE_TIME} from '../stories/nezha/battle-watch.js';
import {BATTLE_STEPS as S,RING_BEAT,SPOUT_BEAT,LEAP_BEAT} from '../stories/nezha/battle-scene.js';
import {buildScene} from './helpers/story-checks.mjs';

const open=()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,5),find=name=>scene.scene.getObjectByName(name);
  const run=seconds=>{for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);};
  return {loader,scene,find,run,tap:id=>scene.tapTargets.find(t=>t.id===id),
    nezha:find('Nezha'),human:find('Ao Bing (human form)'),dragon:find('Ao Bing dragon'),ring:find('Flying Universe Ring'),
    water:find('Dragon water stream'),shield:find('Red sash shield'),wave:find('Great wave')};
};
test('Battle opening: ring, dragon, water on the sash, the leap, and a safe way home',()=>{
  const b=open();b.scene.reset();
  const spot=b.nezha.position.clone(),tell=()=>[b.ring.visible,b.dragon.visible,b.water.visible,b.shield.visible];
  for(let play=0;play<2;play++){
    b.scene.watch.start(); b.scene.update(0);
    let t=0;const to=s=>{const end=Math.min(b.scene.watch.duration,BATTLE_TIME(s));while(t<end){const dt=Math.min(1/60,end-t);b.scene.watch.update(dt);b.scene.update(dt);t+=dt;}};
    assert.deepEqual(tell(),[false,false,false,false]);
    to(S.ring+RING_BEAT.release+.3);assert.equal(b.ring.visible,true,'the ring flies');
    to(S.change[1]+.1);assert.equal(b.dragon.visible,true,'the prince is a dragon');assert.equal(b.ring.visible,false);
    to(S.spout+1.6);assert.equal(b.water.visible,true);assert.equal(b.shield.visible,true,'the sash stops the water');
    to(S.leap+(LEAP_BEAT.jump[0]+LEAP_BEAT.jump[1])/2);assert.ok(b.nezha.position.y>2.7,'over the wave');
    const crest=b.wave.position.distanceTo(b.nezha.position);assert.ok(crest<4.2,'the wave passes below him: '+crest);
    to(S.farewell[1]);
    b.scene.scene.updateMatrixWorld(true);
    assert.ok(b.find('Dragon head').getWorldPosition(new THREE.Vector3()).y<-3,'the dragon dives home');
    to(S.settle+3);
    assert.equal(b.dragon.visible,false,'the dragon has gone home');
    assert.ok(b.nezha.position.distanceTo(spot)<.05);
    b.scene.reset();
    assert.equal(b.human.visible,true,'Play resets to the prince, safe and sound');assert.equal(b.dragon.visible,false);
  }
  b.loader.unload();
});
test('Battle taps can be repeated and never leave magic behind',()=>{
  const b=open();b.run(S.settle+3);
  for(let round=0;round<2;round++){
    b.tap('nezha').onTap({});b.run(RING_BEAT.release+.3);assert.equal(b.ring.visible,true);b.run(3);
    b.tap('nezha').onTap({});b.run(1.6);assert.ok(b.nezha.position.y>2.5);b.run(3);
    b.tap('nezha').onTap({});b.run(1.2);assert.equal(b.shield.visible,true);b.run(3);
    b.tap('great-wave').onTap({});b.run(1.6);assert.ok(b.nezha.position.y>2.5);b.run(3);
    b.tap('ao-bing').onTap({});b.run(3);assert.equal(b.dragon.visible,true);
    b.tap('ao-bing').onTap({});b.run(1.6);assert.ok(b.water.visible&&b.shield.visible);b.run(SPOUT_BEAT.end);
    b.tap('ao-bing').onTap({});b.run(10);
    b.tap('ao-bing').onTap({});b.run(4);assert.equal(b.human.visible,true);assert.equal(b.dragon.visible,false);
    for(const magic of [b.ring,b.water,b.shield])assert.equal(magic.visible,false);
    assert.equal(b.nezha.position.y,0);
  }
  b.loader.unload();
});
