import { test } from 'node:test';
import assert from 'node:assert/strict';
import story from '../stories/snow-white/index.js';
import { gardenGround } from '../stories/snow-white/royal-garden-scene.js';
import { mirrorGround } from '../stories/snow-white/magic-mirror-scene.js';
import { checkFilms } from './helpers/watch-checks.mjs';
import { buildScene } from './helpers/story-checks.mjs';

checkFilms(story, {
  'royal-garden': { ground:gardenGround },
  // The Queen stays at her mirror. Follow the crown as she recoils.
  'magic-mirror': { ground:mirrorGround, hero:'Emerald crown', travel:.1 },
}, { hero:'Snow White', characters:['Snow White','The Queen'] });

function film(index, check) {
  const { scene, loader } = buildScene(story.load().sceneFactories,index);
  let frame = 0;
  scene.watch.start();
  check(name=>scene.scene.getObjectByName(name), seconds=>{
    while(frame < seconds*60) {
      scene.watch.update(1/60);
      scene.update(1/60);
      frame++;
    }
  });
  scene.reset();
  assert.equal(scene.watch.playing,false);
  loader.unload();
}

test('the princess walks up, greets the birds and gets a hop in reply',()=>{
  film(0,(find,to)=>{
    to(10); assert.ok(find('Snow White').position.z < -3);
    to(23); assert.equal(find('Snow White').position.z,0);
    assert.ok(find('Songbird flight').position.y > 1);
    to(43); assert.ok(find('Rabbit body').position.y > .1);
  });
});

test('the oracle gives way to the princess before the Queen turns away',()=>{
  film(1,(find,to)=>{
    const vision=find('Snow White mirror vision'), queen=find('The Queen');
    to(24); assert.ok(find('Mirror oracle').visible && !vision.visible);
    to(44); assert.ok(vision.visible && !find('Mirror oracle').visible);
    to(51); assert.ok(queen.rotation.y < 1.6 && vision.visible);
    to(64); assert.ok(queen.rotation.y < 1.3 && !vision.visible);
  });
});
