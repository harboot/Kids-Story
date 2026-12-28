import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import { createStoryIntro } from '../core/story-intro.js';
import { shotPose } from '../core/story-watch.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import story from '../stories/pinocchio/index.js';
import { SOUNDS } from '../stories/pinocchio/audio.js';
import { BELLY } from '../stories/pinocchio/belly.js';
import { BELLY_LAYOUT, BELLY_STEPS, BELLY_VIEW, BIG_SNEEZE, SNEEZE, SNEEZE_CINEMATIC } from '../stories/pinocchio/belly-scene.js';
import { BELLY_FILM_MAP } from '../stories/pinocchio/belly-watch.js';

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
// Plays the film up to story second `s`; call again to go on.
const film = scene => {
  let now = 0;
  scene.watch.start();
  return s => {
    let i = 1;
    while (i < BELLY_FILM_MAP.length - 1 && s > BELLY_FILM_MAP[i][1]) i++;
    const [a, from] = BELLY_FILM_MAP[i - 1], [b, to] = BELLY_FILM_MAP[i], t = a + (b - a) * (s - from) / (to - from);
    for (; now < t; now += 1 / 60) { scene.watch.update(1 / 60); scene.update(1 / 60); }
  };
};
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
    const { loader, scene } = build(), { shots, duration } = scene.watch;
    for (let t = 0; t < duration; t += .1) {
      const { position } = shotPose(shots, t, duration, scale);
      assert.equal(clear(position), '', `the film at ${t.toFixed(1)} s, scale ${scale}: ${position.map(n => n.toFixed(2))}`);
    }
    loader.unload();
    for (const plan of [SNEEZE_CINEMATIC]) {
      const intro = createStoryIntro(plan);
      intro.play();
      for (let frame = 0; frame <= plan.duration * 60; frame++) {
        const position = intro.apply(orbit.pose(), scale).position;
        assert.equal(clear(position), '', `${plan.duration} s plan, frame ${frame} at scale ${scale}: ${position.map(n => n.toFixed(2))}`);
        intro.update(1 / 60);
      }
    }
  }
});

test('belly: Geppetto hugs and lifts Pinocchio; the third tickle sneezes the boat out and back', () => {
  const { loader, scene, played } = build();
  run(scene, 1);
  const geppetto = scene.tapTargets.find(t => t.id === 'geppetto'), pinocchio = scene.tapTargets.find(t => t.id === 'pinocchio');
  const body = find(scene, 'Pinocchio'), boat = find(scene, "Geppetto's boat");
  geppetto.onTap({});
  let highest = 0;
  for (let i = 0; i < 180; i++) { scene.update(1 / 60); highest = Math.max(highest, body.position.y); }
  assert.ok(highest > .5, `lifted up (${highest.toFixed(2)})`);
  run(scene, 1);
  assert.ok(Math.abs(body.position.y) < .01, 'set down again');
  const home = boat.position.x;
  assert.equal(pinocchio.cinematic(), SNEEZE_CINEMATIC, 'the first tap is the story tap');
  assert.ok(SNEEZE_CINEMATIC.keys.every(key => key.t > 0 && key.t <= SNEEZE_CINEMATIC.duration - 1.4));
  played.length = 0;
  pinocchio.onTap({});
  assert.ok(played.includes(SOUNDS.tickle), 'a tickle');
  assert.equal(pinocchio.cinematic(), null, 'not again while it plays');
  run(scene, BIG_SNEEZE.sneeze);
  assert.ok(played.includes(SOUNDS.ahChoo), 'AH-AH-CHOOO!');
  run(scene, SNEEZE.out);
  assert.ok(boat.position.x < home - 6, 'the boat is blown out of the mouth');
  run(scene, SNEEZE.back - SNEEZE.out + .2);
  assert.ok(Math.abs(boat.position.x - home) < .01, 'and comes back');
  run(scene, BIG_SNEEZE.end);
  assert.equal(pinocchio.cinematic(), null, 'the next tap is a plain tickle');
  played.length = 0;
  pinocchio.onTap({}); run(scene, 2.4);
  assert.ok(played.includes(SOUNDS.tickle) && !played.includes(SOUNDS.ahChoo), 'a tickle, no sneeze');
  assert.equal(pinocchio.cinematic(), SNEEZE_CINEMATIC, 'then the story tap again');
  assert.ok(BELLY_STEPS.hug < BELLY_STEPS.tickle && BELLY_STEPS.tickle < BELLY_STEPS.sneeze);
  loader.unload();
});

test('belly: the film walks Pinocchio in from the mouth, then the hug and the big sneeze', () => {
  const { loader, scene, played } = build();
  const body = find(scene, 'Pinocchio'), boat = find(scene, "Geppetto's boat"), to = film(scene);
  const home = boat.position.x;
  to(BELLY_STEPS.walk[0]);
  assert.ok(body.position.x < -5, `at the mouth at first (${body.position.x.toFixed(2)})`);
  to(BELLY_STEPS.walk[1] + .1);
  assert.ok(Math.hypot(body.position.x - BELLY_LAYOUT.pinocchio.x, body.position.z - BELLY_LAYOUT.pinocchio.z) < .05, 'by the candlelight');
  let furthest = home;
  for (let s = BELLY_STEPS.sneeze; s <= 13; s += .1) { to(s); furthest = Math.min(furthest, boat.position.x); }
  assert.ok(played.includes(SOUNDS.heart) && played.includes(SOUNDS.ahChoo), 'the hug and the sneeze');
  assert.ok(furthest < home - 6, 'the boat blown out of the mouth');
  assert.ok(Math.abs(boat.position.x - home) < .01, 'and back again');
  loader.unload();
});
