import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/pinocchio/index.js';
import { buildScene } from './helpers/story-checks.mjs';
import { SHOW_CLOSE_UPS } from '../stories/pinocchio/show-scene.js';
import { PLAYTIME_CLOSE_UPS } from '../stories/pinocchio/playtime-scene.js';
import { BELLY_CLOSE_UPS } from '../stories/pinocchio/belly-scene.js';
import { SWIM_CLOSE_UPS } from '../stories/pinocchio/swim-scene.js';
import { HOME_CLOSE_UPS } from '../stories/pinocchio/home-scene.js';
import { SHORE_CLOSE_UPS } from '../stories/pinocchio/shore-scene.js';
import { TREEHOUSE_CLOSE_UPS } from '../stories/pinocchio/treehouse-scene.js';
import { SQUARE_CLOSE_UPS } from '../stories/pinocchio/square-scene.js';

// Every close-up of a small or far thing (stories/pinocchio/close-up.js) has a free line of
// sight, in landscape and in portrait, and its thing is in the middle of the picture.
// Scenes 1 and 2 have their own checks (pinocchio-workshop, pinocchio-alive).
const SCENES = { square: SQUARE_CLOSE_UPS, show: SHOW_CLOSE_UPS, treehouse: TREEHOUSE_CLOSE_UPS, playtime: PLAYTIME_CLOSE_UPS, shore: SHORE_CLOSE_UPS, belly: BELLY_CLOSE_UPS, swim: SWIM_CLOSE_UPS, home: HOME_CLOSE_UPS };
const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
for (const [id, specs] of Object.entries(SCENES)) test(`${id}: every close-up sees its thing`, () => {
  const factories = story.load().sceneFactories, { loader, scene } = buildScene(factories, factories.findIndex(entry => entry.id === id));
  scene.reset();
  const ray = new THREE.Raycaster(), eye = new THREE.Vector3(), at = new THREE.Vector3(), problems = [];
  for (const key of Object.keys(specs)) {
    for (let i = 0; i < 30; i++) scene.update(1 / 30);
    scene.scene.updateMatrixWorld(true);
    const target = scene.tapTargets.find(entry => entry.id === key), plan = target?.cinematic();
    assert.ok(plan?.fromPose, `${key} has a close-up`);
    const inside = node => { for (let n = node; n; n = n.parent) if (n === target.object) return true; return false; };
    for (const scale of [1, 1.45]) for (const { look, angle, distance, height } of plan.keys) {
      at.set(...look);
      eye.set(at.x + Math.sin(angle) * distance * scale, at.y + height * scale, at.z + Math.cos(angle) * distance * scale);
      if (eye.y < .3) problems.push(`${key}: under the ground`);
      ray.set(eye, at.clone().sub(eye).normalize()); ray.far = eye.distanceTo(at) + 3;
      const first = ray.intersectObjects(scene.scene.children, true).find(h => h.object.isMesh && shown(h.object) && h.object.material.visible !== false && !(h.object.material.transparent && h.object.material.opacity < .6));
      if (first && first.distance < eye.distanceTo(at) - .5 && !inside(first.object)) problems.push(`${key}: ${first.object.name || first.object.parent?.name} is in the way (${scale})`);
    }
    target.onTap({});
    for (let i = 0; i < (plan.duration + .2) * 30; i++) scene.update(1 / 30);
  }
  assert.deepEqual(problems, []);
  loader.unload();
});
