import test from 'node:test';
import assert from 'node:assert/strict';
import story from '../stories/flying-monkey/index.js';
import { buildScene,measureScene,measurePlace } from './helpers/story-checks.mjs';
import { TREES } from '../stories/flying-monkey/grove.js';
test('Miko climbs the first tree, leaps to the second, descends and resets',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,0);
  const hero=scene.tapTargets.find(t=>t.id==='miko');const pos=hero.object.position;
  const tick=(seconds,film=false)=>{for(let i=0;i<Math.round(seconds*60);i++){if(film)scene.watch.update(1/60);scene.update(1/60);}};
  assert.ok(hero.cinematic());
  hero.onTap({});tick(4.8);assert.ok(Math.abs(pos.y-TREES[0].branchY)<.03&&pos.x<0);
  tick(1.27);assert.ok(pos.y>3.3&&Math.abs(pos.x)<.15);
  tick(.58);assert.ok(pos.x>1.55&&Math.abs(pos.y-TREES[1].branchY)<.05);
  tick(6.9);assert.ok(pos.y===0&&Math.abs(pos.x+1.45)<.03);
  assert.equal(hero.cinematic(),null);hero.onTap({});tick(2.4);assert.ok(hero.cinematic());
  scene.reset();scene.watch.start();tick(33,true);assert.ok(pos.x<0&&pos.y>2.7);
  tick(9.58,true);assert.ok(pos.y>3.3);
  tick(17.42,true);assert.ok(pos.y===0&&pos.x>1);
  scene.reset();assert.equal(pos.y,0);assert.equal(pos.x,-1.45);loader.unload();
});
test('New grove exceeds the scenery requirements within phone budgets',()=>{
  const {loader,scene}=buildScene(story.load().sceneFactories,0);
  const stats=measureScene(scene.scene), place=measurePlace(scene.scene);
  console.log('Scene 1:',stats,place);
  assert.ok(stats.meshes<=700&&stats.triangles<=500000);
  assert.ok(place.ground>=8000&&place.around>=10000);
  loader.unload();
});
