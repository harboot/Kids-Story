import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { PARTY_STEPS, WISH_CINEMATIC, WISH_MOMENT } from '../stories/little-mermaid/party-scene.js';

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

test('scene 9 opening: the girl comes up on deck, the prince knows her, they dance, the Little Mermaid sighs and wishes them joy', () => {
  const { loader, scene, played } = build();
  const girl = scene.scene.getObjectByName('Girl dancing');
  run(scene, .1);
  assert.ok(girl.position.x > 3, 'the girl is away along the deck');
  run(scene, PARTY_STEPS.walk[1]);
  assert.ok(Math.abs(girl.position.x - .42) < .5, 'she has come to the prince');
  run(scene, PARTY_STEPS.dance + .2 - PARTY_STEPS.walk[1] - .1);
  assert.ok(Math.abs(girl.position.x - .42) < .01 && Math.abs(girl.position.z) < .01, 'dancing together');
  assert.ok(played.includes(SOUNDS.princeCheer) && played.includes(SOUNDS.partyDance), 'he knows her, they dance');
  run(scene, PARTY_STEPS.wish + .2 - PARTY_STEPS.dance - .2);
  assert.ok(played.includes(SOUNDS.railSigh) && played.includes(SOUNDS.wish), 'she sighs, then wishes them joy');
  loader.unload();
});

test('scene 9 story tap: the couple from behind her, her wish, then fireworks', () => {
  const { loader, scene, played } = build();
  const target = scene.tapTargets.find(t => t.id === 'little-mermaid');
  assert.equal(target.cinematic(), null, 'not during the opening');
  run(scene, PARTY_STEPS.settle + .2);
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
