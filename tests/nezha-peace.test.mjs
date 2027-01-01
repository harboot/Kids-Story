import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/nezha/index.js';
import {PEACE_STEPS as S,FLY_BEAT,SPEAR_BEAT,SHIELD_BEAT,WIND_BEAT,CALL_BEAT,FRIEND_FLIGHT} from '../stories/nezha/peace-scene.js';
import {KING_FLIGHT} from '../stories/nezha/ao-guang.js';
import {PEACE_TIME} from '../stories/nezha/peace-watch.js';
import {buildScene} from './helpers/story-checks.mjs';

const open=()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,8),find=name=>scene.scene.getObjectByName(name);
  const head=name=>{let found;find(name).traverse(o=>{if(o.name==='Dragon head')found=o;});return ()=>found.getWorldPosition(new THREE.Vector3());};
  const banks=find('Storm clouds').children.filter(o=>/^Storm cloud /.test(o.name));assert.ok(banks.length>5);
  return {loader,scene,run(seconds,watching=false){for(let i=0;i<Math.round(seconds*60);i++){if(watching)scene.watch.update(1/60);scene.update(1/60);}},tap:id=>scene.tapTargets.find(t=>t.id===id).onTap({}),
    nezha:find('Nezha'),king:head('Ao Guang'),friend:head('Ao Bing'),shield:find('Sash shield in the sky'),water:find('Sky water stream'),
    stormy:()=>banks.every(b=>b.visible),clear:()=>banks.every(b=>!b.visible)};
};
/** Runs `seconds` and returns in how many quarters round Nezha the head was seen. */
const quarters=(b,head,seconds,watching=false)=>{const seen=new Set();for(let t=0;t<seconds;t+=.1){b.run(.1,watching);const p=head();seen.add(Math.sign(p.x)+','+Math.sign(p.z));}return seen.size;};
test('Peace opening: the shield holds, the wind clears the sky, Ao Bing circles Nezha',()=>{
  const b=open();b.scene.reset();
  for(let play=0;play<2;play++){
    b.scene.watch.start();b.scene.update(0);
    let t=0;const to=s=>{const target=PEACE_TIME(s);b.run(target-t,true);t=target;};
    assert.ok(b.nezha.position.length()>15,'Nezha is still far away');assert.ok(b.stormy());
    to(S.shield);assert.ok(b.nezha.position.length()<.2,'Nezha has arrived');
    to(S.shield+1.8);assert.ok(b.shield.visible&&b.water.visible,'the sash stops the water');assert.ok(b.stormy());
    to(S.round);assert.equal(quarters(b,b.friend,FRIEND_FLIGHT-.8,true),4,'Ao Bing flies all the way round');t+=FRIEND_FLIGHT-.8;
    to(S.settle+.5);assert.ok(b.clear(),'the storm is gone');assert.ok(!b.shield.visible&&!b.water.visible);
    b.scene.watch.reset();b.scene.reset();b.run(3);assert.ok(b.clear(),'Play restores the calm sky');assert.ok(b.nezha.position.length()<.2,`Nezha reset position: ${b.nezha.position.length()}`);
  }
  b.loader.unload();
});
test('Peace taps repeat: flight, spear, shield, storm, wind and both dragons',()=>{
  const b=open();b.run(S.settle+1);
  for(let round=0;round<2;round++){
    b.tap('nezha');b.run(FLY_BEAT.end/2);assert.ok(b.nezha.position.y>5);b.run(FLY_BEAT.end/2+.2);assert.ok(b.nezha.position.length()<.2);
    b.tap('nezha');b.run(SPEAR_BEAT.end+.2);
    b.tap('nezha');b.run(1.8);assert.ok(b.shield.visible&&b.water.visible);b.run(SHIELD_BEAT.end);assert.ok(!b.shield.visible);
    b.tap('dragon-king');b.run(CALL_BEAT.end+.2);assert.ok(b.stormy(),'the king calls the storm');
    b.tap(round?'storm-clouds':'nezha');b.run(WIND_BEAT.end+.2);assert.ok(b.clear(),'the fire wind clears it');
    const home=b.king();b.tap('dragon-king');b.run(KING_FLIGHT/2);assert.ok(b.king().distanceTo(home)>15);b.run(KING_FLIGHT/2+1);assert.ok(b.king().distanceTo(home)<2);
    b.tap('ao-bing-dragon');assert.equal(quarters(b,b.friend,FRIEND_FLIGHT+.3),4);
    b.tap('ao-bing-dragon');b.run(1.8);assert.ok(b.water.visible);b.run(SHIELD_BEAT.end);
  }
  b.loader.unload();
});
