import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { PARTY_LAYOUT, WISH_CINEMATIC, WISH_MOMENT } from '../stories/little-mermaid/party-scene.js';
import { PARTY_FILM, PARTY_STEPS } from '../stories/little-mermaid/party-watch.js';

// Scene 9 tells its story: the girl comes up on deck, the prince knows her, they
// dance; the Little Mermaid sighs at the rail, then wishes them joy; a story tap
// shows the couple from behind her, her wish, and the fireworks.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'party');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };

test('scene 9 film: the girl comes up on deck, the prince knows her, they dance, the Little Mermaid sighs and wishes them joy', () => {
  const { loader, scene, played } = build();
  const girl = scene.scene.getObjectByName('Girl dancing'), hero = scene.scene.getObjectByName('Little Mermaid at the rail');
  scene.watch.start();
  let time = 0;
  const until = when => { for (; time < when - 1e-9; time += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  until(.1);
  assert.ok(girl.position.x > 3, 'the girl is away along the deck');
  until(PARTY_STEPS.walk[1]);
  assert.ok(Math.abs(girl.position.x - .42) < .05, 'she has come to the prince');
  until(PARTY_STEPS.together[1] + .2);
  assert.ok(Math.abs(girl.position.z) < .01, 'dancing together');
  until(PARTY_STEPS.away[1]);
  assert.ok(hero.position.x > PARTY_LAYOUT.hero.x + 1.5, 'the Little Mermaid has walked away along the rail');
  until(PARTY_FILM.end - .1);
  assert.ok(Math.abs(hero.position.x - PARTY_LAYOUT.hero.x) < .01, 'and come back');
  for (const cue of ['princeCheer', 'partyDance', 'railSigh', 'wish']) assert.ok(played.includes(SOUNDS[cue]), cue);
  loader.unload();
});

test('scene 9 story tap: the couple from behind her, her wish, then fireworks', () => {
  const { loader, scene, played } = build();
  const target = scene.tapTargets.find(t => t.id === 'little-mermaid');
  run(scene, .2);
  assert.equal(target.cinematic(), WISH_CINEMATIC);
  assert.ok(WISH_CINEMATIC.fromPose && WISH_CINEMATIC.keys.every(k => k.t > 0 && k.t < WISH_CINEMATIC.duration));
  played.length = 0;
  target.onTap({});
  run(scene, WISH_MOMENT.wish + .2);
  assert.ok(played.includes(SOUNDS.railSigh) && played.includes(SOUNDS.wish), 'a sigh, then her wish');
  assert.equal(target.cinematic(), null, 'no restart in the middle');
  run(scene, WISH_CINEMATIC.duration);
  assert.equal(target.cinematic(), WISH_CINEMATIC);
  loader.unload();
});
