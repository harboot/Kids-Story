import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { createCloudRunScene, RUN_CLOSE_UPS, RUN_CLOUDS, RUN_POSE, runGround, SNEEZE_LOOK } from '../stories/jack-and-the-beanstalk/cloud-run-scene.js';
import { RUN_FILM } from '../stories/jack-and-the-beanstalk/cloud-run-watch.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const plan of [SNEEZE_LOOK, ...Object.values(RUN_CLOSE_UPS)]) for (const scale of [1, PORTRAIT_SCALE]) {
  test(`cloud run camera stays clear (at ${plan.keys[0].look.join(', ')}, scale ${scale})`, () => {
    assertCameraClear(plan, runGround, 34, scale, RUN_POSE);
  });
}
const advance = (scene, seconds, each = () => {}) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) { scene.update(1 / 60); each(); }
};
const build = (options = {}) => {
  const root = new THREE.Scene(), cues = [];
  const chapter = createCloudRunScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) }, ...options });
  return { root, cues, chapter, targets: new Map(chapter.tapTargets.map(target => [target.id, target])) };
};
const far = (a, b) => Math.hypot(a.position.x - b.x, a.position.z - b.z);

test('Jack outruns the giant over the clouds, and the giant sinks into one', () => {
  const { root, cues, chapter } = build();
  const jack = root.getObjectByName('Jack'), giant = root.getObjectByName('Giant'), hen = root.getObjectByName('Golden hen');
  const rest = jack.position.clone(), giantRest = giant.position.clone();
  chapter.watch.start();
  chapter.update(0);
  assert.ok(far(jack, rest) > 3, 'the film starts at the castle door');
  let closest = Infinity, highest = 0;
  let now = 0;
  const run = each => { for (; now < RUN_FILM.end - .1; now += 1 / 60) { chapter.watch.update(1 / 60); chapter.update(1 / 60); each(); } };
  run(() => {
    closest = Math.min(closest, far(jack, giant.position));
    highest = Math.max(highest, jack.position.y);
    assert.ok(jack.position.y > 2.3, 'Jack never falls through a cloud');
    assert.ok(hen.position.distanceTo(jack.position) < 1.7, 'the hen stays in his arms');
  });
  assert.ok(closest > 1.7, `the giant never catches him (${closest.toFixed(2)})`);
  assert.ok(highest > 3.7, 'he hops from cloud to cloud');
  assert.ok(far(jack, RUN_CLOUDS[5]) < .01);
  assert.ok(far(giant, RUN_CLOUDS[3]) < .01);
  assert.ok(giant.position.y < RUN_CLOUDS[3].top - .7, 'his boots are deep in the cloud');
  assert.equal(cues.filter(cue => cue === SOUNDS.cloudThump).length, 3);
  assert.equal(cues.filter(cue => cue === SOUNDS.giantCall).length, 2);
  chapter.reset();
  assert.ok(jack.position.distanceTo(rest) < .2, 'it opens with him by the beanstalk');
  assert.ok(giant.position.distanceTo(giantRest) < .2);
});

test('reduced motion starts with Jack by the beanstalk; every other tap makes the giant sneeze', () => {
  const { root, cues, chapter, targets } = build({ reducedMotion: () => true });
  assert.deepEqual(cues, []);
  assert.ok(far(root.getObjectByName('Jack'), RUN_CLOUDS[5]) < .01);
  const giant = targets.get('giant');
  assert.equal(giant.cinematic(), SNEEZE_LOOK);
  giant.onTap();
  advance(chapter, 2);
  assert.ok(root.getObjectByName('Giant').rotation.x > .05);
  assert.ok(cues.includes(SOUNDS.cloudSneeze));
  advance(chapter, 1.6);
  assert.equal(giant.cinematic(), null);
  giant.onTap();
  assert.equal(cues.at(-1), SOUNDS.wave);
});

test('Jack hops a cloud back and returns, then bounces; hen, bird, rainbow and clouds answer taps', () => {
  const { root, cues, chapter, targets } = build({ reducedMotion: () => true });
  const jack = root.getObjectByName('Jack'), home = jack.position.clone();
  targets.get('jack').onTap();
  advance(chapter, 1.2);
  assert.ok(far(jack, RUN_CLOUDS[4]) < .05);
  advance(chapter, 1.8);
  assert.ok(far(jack, RUN_CLOUDS[5]) < .01);
  targets.get('jack').onTap();
  advance(chapter, .45);
  assert.ok(jack.position.y > home.y + .5);
  advance(chapter, 2);
  const egg = root.getObjectByName('Laid golden egg'), bird = root.getObjectByName('Resting cloud bird'), seat = bird.position.clone();
  assert.equal(egg.visible, false);
  for (const id of ['golden-hen', 'cloud-bird', 'rainbow', 'bouncy-cloud-2']) targets.get(id).onTap();
  let dip = 0;
  const cloud = targets.get('bouncy-cloud-2').object;
  advance(chapter, 1.3, () => { dip = Math.min(dip, cloud.position.y - RUN_CLOUDS[2].top); });
  assert.ok(dip < -.15);
  assert.equal(egg.visible, true);
  assert.ok(bird.position.distanceTo(seat) > 1);
  assert.ok(cues.includes(SOUNDS.skyReveal) && cues.includes(SOUNDS.sparrow));
  advance(chapter, 4);
  assert.ok(bird.position.distanceTo(seat) < .05);
  chapter.reset();
  assert.equal(egg.visible, false);
});
