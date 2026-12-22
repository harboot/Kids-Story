import assert from 'node:assert/strict';
import {test} from 'node:test';
import story from '../stories/nezha/index.js';
import {FESTIVAL_STEPS as S,FLY_BEAT,CALL_BEAT,SUNRISE_BEAT,FRIEND_FLIGHT} from '../stories/nezha/festival-scene.js';
import {buildScene} from './helpers/story-checks.mjs';

const open=()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,9),find=name=>{const found=scene.scene.getObjectByName(name);assert.ok(found,name);return found;};
  return {loader,scene,run(seconds){for(let i=0;i<Math.round(seconds*60);i++)scene.update(1/60);},tap:id=>scene.tapTargets.find(t=>t.id===id).onTap({}),
    nezha:find('Nezha'),friend:find('Ao Bing'),sun:find('Rising sun'),stars:find('Festival stars'),bursts:find('Firework stars'),arm:find('baker').getObjectByName('leftShoulder'),
    home(){const {x,y,z}=find('Nezha').position;return Math.hypot(x,z)<.1&&y<.8;}};
};
/** How far the baker's arm swings in two seconds. */
const swing=b=>{let low=9,high=-9;for(let i=0;i<120;i++){b.scene.update(1/60);low=Math.min(low,b.arm.rotation.x);high=Math.max(high,b.arm.rotation.x);}return high-low;};
const lit=b=>{const m=b.bursts.instanceMatrix.array;let n=0;for(let i=0;i<m.length;i+=16)if(m[i]>.01)n++;return n;};
test('Festival opening: Nezha comes home, neighbours dance and fireworks bloom',()=>{
  const b=open();b.scene.reset();
  for(let play=0;play<2;play++){
    assert.ok(b.nezha.position.length()>15);b.run(S.hero[1]+.2);assert.ok(b.home(),'on the dais');
    b.run(S.fireworks[1]-S.hero[1]);assert.ok(lit(b)>60,'fireworks');assert.ok(swing(b)>.8,'they dance');
    b.run(S.settle);assert.ok(b.home()&&!b.sun.visible&&b.stars.visible);b.scene.reset();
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
