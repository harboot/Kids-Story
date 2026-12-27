import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { AIR_LAYOUT, FOAM_CINEMATIC, FOAM_MOMENT } from '../stories/little-mermaid/air-scene.js';
import { AIR_FILM, AIR_STEPS } from '../stories/little-mermaid/air-watch.js';

// Scene 10 tells its story: her sisters rise and wave goodbye, a splash and the
// foam's lights rise to the clouds, she appears there only after them and twirls,
// the spirits welcome her; a story tap on the foam sends its lights up again.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'air');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };

test('scene 10 film: the sisters rise and wave, the foam rises, then she appears on her cloud and the spirits welcome her', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid, daughter of the air'), coral = scene.scene.getObjectByName('Big sister Coral');
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(coral.position.y < -1.5, 'her sisters are still under the waves');
  assert.equal(hero.visible, false, 'not yet a daughter of the air');
  until(AIR_FILM.foam);
  assert.ok(Math.abs(coral.position.y - AIR_LAYOUT.sisters[0].y) < .5, 'up at the surface');
  assert.ok(played.includes(SOUNDS.goodbye), 'waving goodbye');
  until(AIR_STEPS.splash + .1);
  assert.ok(played.includes(SOUNDS.foamRise), 'the foam sparkles and rises');
  assert.equal(hero.visible, false, 'she appears only after the lights reach the clouds');
  until(AIR_STEPS.appear[1] + .1);
  assert.equal(hero.visible, true);
  assert.ok(Math.abs(hero.scale.x - 1) < .02, 'full size');
  until(AIR_FILM.welcome + 1.5);
  assert.ok(played.includes(SOUNDS.spiritSpin) && played.includes(SOUNDS.rainbow), 'she twirls, the rainbow shines');
  loader.unload();
});

test('scene 10 story tap: the foam lights rise again and she twirls', () => {
  const { loader, scene, played } = build();
  const target = scene.tapTargets.find(t => t.id === 'foam');
  run(scene, .2);
  assert.equal(target.cinematic(), FOAM_CINEMATIC);
  assert.ok(FOAM_CINEMATIC.fromPose && FOAM_CINEMATIC.keys.every(k => k.t > 0 && k.t < FOAM_CINEMATIC.duration));
  played.length = 0;
  target.onTap({});
  run(scene, FOAM_MOMENT.spin + .2);
  assert.ok(played.includes(SOUNDS.foamRise) && played.includes(SOUNDS.spiritSpin), 'the lights rise, she twirls');
  assert.equal(target.cinematic(), null, 'no restart in the middle');
  run(scene, FOAM_CINEMATIC.duration);
  assert.equal(target.cinematic(), FOAM_CINEMATIC);
  loader.unload();
});
