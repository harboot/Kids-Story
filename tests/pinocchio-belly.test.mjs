import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import { createStoryIntro } from '../core/story-intro.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { BELLY } from '../stories/pinocchio/belly.js';
import { BELLY_INTRO, BELLY_LAYOUT, BELLY_STEPS, BELLY_VIEW, SNEEZE } from '../stories/pinocchio/belly-scene.js';

// Scene 8, inside Big Blue: a doll's-house cutaway (the camera never passes a wall),
// the hug, and three tickles that make the whale sneeze the boat out and back.
const FACTORIES = story.load().sceneFactories;
const index = FACTORIES.findIndex(entry => entry.id === 'belly');
const build = () => {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(cue) { played.push(cue); return true; } } } });
  return { loader, played, scene: loader.load(FACTORIES[index], index) };
};
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const find = (scene, name) => { let found; scene.scene.traverse(n => { if (!found && n.name === name) found = n; }); return found; };

// Is a camera point clear of the walls? Inside the arch, or in front of its open part,
// or out beyond the open mouth (it may only pass the mouth end through the opening).
function clear([x, y, z]) {
  const r = Math.hypot(y, z), θ = Math.atan2(y, z), behindWall = θ > BELLY.from - .02 && θ < BELLY.to;
  const half = BELLY.length / 2;
  if (Math.abs(x) <= half + .25) {
    if (Math.abs(Math.abs(x) - half) < .25 && r > BELLY.mouth - .25 && behindWall) return x < 0 ? 'in the mouth ring' : 'in the stomach wall';
    return behindWall && r > BELLY.radius - .3 ? 'in or behind the wall' : '';
  }
  return x > 0 && behindWall && r < BELLY.radius + .3 ? 'behind the stomach wall' : '';
}

test('belly: the camera only turns round the open front and the cinematic never passes a wall', () => {
  assert.ok(BELLY_LAYOUT.turnLimit < Math.PI / 2);
  for (const scale of [1, 1.45]) {
    const orbit = createSceneOrbit(BELLY_VIEW);
    orbit.setDistanceScale(scale);
    for (const turn of [-BELLY_LAYOUT.turnLimit, 0, BELLY_LAYOUT.turnLimit]) {
      const a = turn, d = Math.hypot(BELLY_VIEW.position[0] - BELLY_VIEW.target[0], BELLY_VIEW.position[2] - BELLY_VIEW.target[2]) * scale;
      const pos = [BELLY_VIEW.target[0] + Math.sin(a) * d, BELLY_VIEW.position[1], BELLY_VIEW.target[2] + Math.cos(a) * d];
      assert.equal(clear(pos), '', `normal view at turn ${turn}, scale ${scale}`);
    }
    const intro = createStoryIntro(BELLY_INTRO);
    intro.play();
    for (let frame = 0; frame <= BELLY_INTRO.duration * 60; frame++) {
      const position = intro.apply(orbit.pose(), scale).position;
      assert.equal(clear(position), '', `frame ${frame} at scale ${scale}: ${position.map(n => n.toFixed(2))}`);
      intro.update(1 / 60);
    }
  }
});

test('belly: Geppetto hugs and lifts Pinocchio; the third tickle sneezes the boat out and back', () => {
  const { loader, scene, played } = build();
  run(scene, 14);
  const geppetto = scene.tapTargets.find(t => t.id === 'geppetto'), pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  const body = find(scene, 'Pinocchio'), boat = find(scene, "Geppetto's boat");
  geppetto.onTap({});
  let highest = 0;
  for (let i = 0; i < 180; i++) { scene.update(1 / 60); highest = Math.max(highest, body.position.y); }
  assert.ok(highest > .5, `lifted up (${highest.toFixed(2)})`);
  run(scene, 1);
  assert.ok(Math.abs(body.position.y) < .01, 'set down again');
  const home = boat.position.x;
  pinocchio.onTap({}); run(scene, 2.4);
  pinocchio.onTap({}); run(scene, 2.4);
  assert.ok(Math.abs(boat.position.x - home) < .01, 'two tickles: no sneeze yet');
  played.length = 0;
  pinocchio.onTap({});
  assert.ok(played.includes(SOUNDS.ahChoo), 'AH-AH-CHOOO!');
  run(scene, SNEEZE.out);
  assert.ok(boat.position.x < home - 6, 'the boat is blown out of the mouth');
  run(scene, SNEEZE.back - SNEEZE.out + .2);
  assert.ok(Math.abs(boat.position.x - home) < .01, 'and comes back');
  assert.ok(BELLY_STEPS.hug < BELLY_STEPS.tickle);
  loader.unload();
});
