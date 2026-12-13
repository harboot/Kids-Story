import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { MUSIC_CINEMATIC, MUSIC_DANCE, TREASURE_LAYOUT, TREASURE_STEPS } from '../stories/little-mermaid/treasure-scene.js';

// Scene 2 tells its story: in the opening the Little Mermaid swims from the wreck to
// the spoon, the mirror and the music box (each reacts as she arrives), then home to
// wonder; a story tap on the music box makes her swim over and twirl to its tune.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'treasures');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const H = TREASURE_LAYOUT.hero;
const away = hero => Math.hypot(hero.position.x - H.x, hero.position.z - H.z);
const near = (hero, name) => { const { r, a } = TREASURE_LAYOUT[name]; return Math.hypot(hero.position.x - Math.sin(a) * r, hero.position.z - Math.cos(a) * r); };

test('scene 2 opening timeline: at each stop she is beside its treasure and it reacts', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid');
  let t = 0;
  const until = when => { run(scene, when - t); t = when; };
  const sounds = { spoon: SOUNDS.spoon, mirror: SOUNDS.mirror, musicBox: SOUNDS.musicBox };
  for (const [arrive, leave, name] of TREASURE_STEPS.stops) {
    until((arrive + leave) / 2);
    assert.ok(near(hero, name) < 1.3, `beside the ${name} (${near(hero, name).toFixed(2)})`);
    assert.ok(played.includes(sounds[name]), `the ${name} reacts`);
  }
  until(TREASURE_STEPS.settle + .2);
  assert.ok(away(hero) < .05, 'home again');
  assert.ok(played.includes(SOUNDS.wonder), '"Who made these?"');
  loader.unload();
});

test('scene 2 story tap: the music box plays a camera moment while she twirls beside it, then she swims home', () => {
  const { loader, scene } = build();
  const box = scene.tapTargets.find(t => t.id === 'music-box');
  const hero = scene.scene.getObjectByName('Little Mermaid');
  assert.equal(box.cinematic(), null, 'not during the opening');
  run(scene, TREASURE_STEPS.settle + .5);
  assert.equal(box.cinematic(), MUSIC_CINEMATIC);
  assert.ok(MUSIC_CINEMATIC.fromPose && MUSIC_CINEMATIC.keys.every(k => k.t > 0 && k.t < MUSIC_CINEMATIC.duration));
  box.onTap({});
  run(scene, (MUSIC_DANCE.twirl[0] + MUSIC_DANCE.twirl[1]) / 2);
  assert.ok(near(hero, 'musicBox') < 1.3, 'beside the music box');
  assert.equal(box.cinematic(), null, 'no restart in the middle');
  run(scene, MUSIC_DANCE.home + 1);
  assert.ok(away(hero) < .05, 'home again');
  assert.equal(box.cinematic(), MUSIC_CINEMATIC, 'ready again');
  loader.unload();
});
