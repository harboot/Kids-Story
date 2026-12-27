import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';
import { TREASURE_FILM } from '../stories/little-mermaid/treasure-watch.js';
import { SOUNDS } from '../stories/little-mermaid/audio.js';
import { MUSIC_CINEMATIC, MUSIC_DANCE, TREASURE_LAYOUT } from '../stories/little-mermaid/treasure-scene.js';

// Scene 2 tells its story: in its film the Little Mermaid goes to the spoon, the mirror
// and the music box (each reacts), then wonders; a story tap on the music box makes her
// swim over and twirl to its tune.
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

test('scene 2 film: she visits each treasure in the order of the text and it reacts', () => {
  const { loader, scene, played } = build();
  const hero = scene.scene.getObjectByName('Little Mermaid');
  scene.watch.start();
  let t = 0;
  const until = when => { for (; t < when * 60; t++) { scene.watch.update(1 / 60); scene.update(1 / 60); } };
  for (const [name, at, sound] of [['spoon', TREASURE_FILM.spoon, SOUNDS.spoon], ['mirror', TREASURE_FILM.mirror, SOUNDS.mirror], ['musicBox', TREASURE_FILM.box, SOUNDS.musicBox]]) {
    until(at + 9);
    assert.ok(near(hero, name) < 1.6, `beside the ${name} (${near(hero, name).toFixed(2)})`);
    assert.ok(played.includes(sound), `the ${name} reacts`);
  }
  until(TREASURE_FILM.wonder + 5);
  assert.ok(away(hero) < .2, 'home again');
  assert.ok(played.includes(SOUNDS.wonder), '"Who made these?"');
  loader.unload();
});

test('scene 2 story tap: the music box plays a camera moment while she twirls beside it, then she swims home', () => {
  const { loader, scene } = build();
  const box = scene.tapTargets.find(t => t.id === 'music-box');
  const hero = scene.scene.getObjectByName('Little Mermaid');
  run(scene, 1);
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
