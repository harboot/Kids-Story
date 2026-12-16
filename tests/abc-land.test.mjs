import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/abc-land/index.js';
import { around } from '../stories/abc-land/layout.js';
import { SPACE_INTRO, SPACE_POSE, spaceGround } from '../stories/abc-land/space-scene.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import { createSceneLoader } from '../core/scene-loader.js';
import { createSceneBadge } from '../core/scene-badge.js';
import * as THREE from '../vendor/three.module.min.js';
import { LETTER_LAYOUT, LETTER_NAMES } from '../stories/abc-land/letter-objects.js';
import { REVEAL } from '../stories/abc-land/letter-reveal.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

checkScaleAndTempo(story, { main: 'astronaut', mainLabel: 'the little astronaut', scenery: /^(letter-|dome-|rover|greenhouse|earth|planet|flag|antenna|crates|rocket)/ });
checkMergeSafety(story);

for (const aspect of [16 / 9, 9 / 16]) test(`space opening clears the deck and the base at aspect ratio ${aspect}`, () => {
  const { distanceScale } = adaptStoryFraming({ referenceAspect: 16 / 9, minVerticalFov: 42, ...SPACE_POSE.framing }, aspect);
  assert.equal(distanceScale, 1, 'portrait never steps the camera back from its spot');
  assertCameraClear(SPACE_INTRO, spaceGround, 30, distanceScale, SPACE_POSE);
});

test('around: 0° is straight ahead, 90° to the right, and the front faces the camera', () => {
  const ahead = around(0, 10), right = around(90, 10);
  assert.ok(Math.abs(ahead.x) < 1e-9 && Math.abs(ahead.z + 10) < 1e-9);
  assert.ok(Math.abs(right.x - 10) < 1e-9 && Math.abs(right.z) < 1e-9);
  for (const spot of [ahead, right, around(215, 16)]) {
    const front = [Math.sin(spot.yaw), Math.cos(spot.yaw)]; // local +z in the world
    const toCamera = [-spot.x, -spot.z].map(n => n / Math.hypot(spot.x, spot.z));
    assert.ok(front[0] * toCamera[0] + front[1] * toCamera[1] > .999);
  }
});

test('the space scene keeps the camera on its spot: turning and tilting move only the view', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  assert.equal(scene.config.rotateInPlace, true);
  assert.deepEqual(scene.position, [0, 1.6, 0]);
  assert.equal(scene.config.lookUpLimit, 60);
  assert.equal(scene.config.lookDownLimit, 25);
  loader.unload();
});

test('tapping a letter shows "A found!", chimes and says its name, every time; nothing is counted', () => {
  const spoken = [], cues = [], badge = createSceneBadge(null);
  const audio = { playCue(cue) { cues.push(cue); return true; }, speak(text) { spoken.push(text); return true; } };
  const loader = createSceneLoader(THREE, { services: { audio, badge } });
  const scene = loader.load(story.load().sceneFactories[0], 0);
  for (const letter of ['C', 'A', 'E', 'B', 'D', 'A']) {
    const target = scene.tapTargets.find(t => t.id === `letter-${letter.toLowerCase()}`);
    target.onTap({});
    assert.deepEqual([badge.last.mark, badge.last.text], [letter, `${letter} found!`]);
    assert.equal(spoken.at(-1), LETTER_NAMES[letter]);
    for (let i = 0; i < 30; i++) scene.update(1 / 60);
    let outline = 0;
    target.object.traverse(node => { if (node.name === 'Letter outline' && node.visible) outline++; });
    assert.ok(outline > 0, `${letter}: the outline draws itself`);
    for (let i = 0; i < REVEAL.end * 60 + 5; i++) scene.update(1 / 60);
    outline = 0;
    target.object.traverse(node => { if (node.name === 'Letter outline' && node.visible) outline++; });
    assert.equal(outline, 0, `${letter}: the outline is gone again`);
  }
  assert.equal(spoken.length, 6);
  assert.ok(cues.length >= 12, 'a chime and the thing\'s own sound each time');
  loader.unload();
});

test('the letters are spread round the camera, one per view, and C hangs in the sky', () => {
  const angles = Object.values(LETTER_LAYOUT).map(spot => (Math.atan2(spot.x, -spot.z) * 180 / Math.PI + 360) % 360).sort((a, b) => a - b);
  angles.forEach((angle, i) => {
    const next = angles[(i + 1) % angles.length] + (i === angles.length - 1 ? 360 : 0);
    assert.ok(next - angle >= 50, `letters ${angle.toFixed(0)}° and ${next.toFixed(0)}° are far enough apart`);
  });
  const c = LETTER_LAYOUT.C, elevation = Math.atan2(c.y - 1.6, Math.hypot(c.x, c.z)) * 180 / Math.PI;
  assert.ok(elevation > 30 && elevation < 50, 'C is high enough to look up to, below the look-up limit');
  assert.ok(Math.hypot(c.x, c.y, c.z) < 100, 'C is inside the camera\'s far plane');
});
