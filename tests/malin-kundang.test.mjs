import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { adaptStoryFraming } from '../core/story-framing.js';
import story from '../stories/malin-kundang/index.js';
import { FAREWELL_INTRO, FAREWELL_POSE, farewellGround } from '../stories/malin-kundang/farewell-scene.js';
import { assertCameraClear, buildScene, checkMergeSafety, checkScaleAndTempo, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const scale of [1, PORTRAIT_SCALE]) test(`farewell camera clears the village at scale ${scale}`, () => {
  assertCameraClear(FAREWELL_INTRO, farewellGround, 30, scale, FAREWELL_POSE);
});
checkScaleAndTempo(story, { scenery: /^(fish-basket|sailboat)$/ });
checkMergeSafety(story);

test('Malin boards and sails away, and replay returns him to shore', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 0);
  const boat = scene.scene.getObjectByName('Malin’s wooden sailing boat');
  const malin = scene.scene.getObjectByName('Malin');
  assert.equal(malin.parent, scene.scene);
  const start = boat.position.clone();
  for (let frame = 0; frame < 60 * 14; frame++) scene.update(1 / 60);
  assert.equal(malin.parent, boat);
  assert.ok(boat.position.distanceTo(start) > 4);
  for (const aspect of [16 / 9, 9 / 16]) {
    const { framing, distanceScale } = adaptStoryFraming(scene.config.framing, aspect);
    const orbit = createSceneOrbit(scene.config);
    orbit.setDistanceScale(distanceScale);
    const { position, target } = orbit.pose();
    const camera = new THREE.PerspectiveCamera(framing.verticalFov, aspect, .1, 90);
    camera.position.fromArray(position);
    camera.lookAt(...target);
    camera.updateMatrixWorld(true);
    for (const point of [[2.74, .45, 0], [-2.74, .45, 0], [.53, 2.88, 0]]) {
      const { x, y } = boat.localToWorld(new THREE.Vector3(...point)).project(camera);
      assert.ok(Math.abs(x) < 1 && Math.abs(y) < 1, 'bow, stern and sail remain on screen after departure');
    }
  }
  scene.scene.updateMatrixWorld(true);
  const doors = scene.scene.getObjectsByProperty('name', 'House entrance');
  assert.equal(doors.length, 7);
  for (const door of doors) {
    assert.ok(new THREE.Box3().setFromObject(door).getSize(new THREE.Vector3()).y > 1.85);
  }
  scene.reset();
  assert.equal(malin.parent, scene.scene);
  loader.unload();
});
