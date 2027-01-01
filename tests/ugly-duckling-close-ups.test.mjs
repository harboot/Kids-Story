import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import story from '../stories/ugly-duckling/index.js';
import { HATCH_CLOSE_UPS, HATCH_POSE, hatchGround } from '../stories/ugly-duckling/hatch-scene.js';
import { SWIM_CLOSE_UPS, SWIM_POSE, swimGround } from '../stories/ugly-duckling/swim-scene.js';
import { COTTAGE_CLOSE_UPS, COTTAGE_POSE, cottageSceneGround } from '../stories/ugly-duckling/cottage-scene.js';
import { MARSH_CLOSE_UPS, MARSH_POSE, marshSceneGround } from '../stories/ugly-duckling/marsh-scene.js';
import { SWANS_CLOSE_UPS, SWANS_POSE, swansGround } from '../stories/ugly-duckling/swans-scene.js';
import { HOME_CLOSE_UPS, HOME_POSE, homeGround } from '../stories/ugly-duckling/home-scene.js';
import { REFLECTION_CLOSE_UPS, REFLECTION_POSE, reflectionGround } from '../stories/ugly-duckling/reflection-scene.js';
import { SPRING_CLOSE_UPS, SPRING_POSE, springGround } from '../stories/ugly-duckling/spring-scene.js';
import { WINTER_CLOSE_UPS, WINTER_POSE, winterSceneGround } from '../stories/ugly-duckling/winter-scene.js';
import { YARD_CLOSE_UPS, YARD_POSE, yardSceneGround } from '../stories/ugly-duckling/yard-scene.js';
import { assertCameraClear, buildScene, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

// Small and far things get a close-up on a tap (2027-01-01): the way there clears the set,
// nothing stands before the thing, and its reaction waits for the camera.
const SCENES = {
  hatch: [HATCH_CLOSE_UPS, HATCH_POSE, hatchGround],
  swim: [SWIM_CLOSE_UPS, SWIM_POSE, swimGround],
  marsh: [MARSH_CLOSE_UPS, MARSH_POSE, marshSceneGround],
  cottage: [COTTAGE_CLOSE_UPS, COTTAGE_POSE, cottageSceneGround],
  swans: [SWANS_CLOSE_UPS, SWANS_POSE, swansGround],
  home: [HOME_CLOSE_UPS, HOME_POSE, homeGround],
  reflection: [REFLECTION_CLOSE_UPS, REFLECTION_POSE, reflectionGround],
  spring: [SPRING_CLOSE_UPS, SPRING_POSE, springGround],
  winter: [WINTER_CLOSE_UPS, WINTER_POSE, winterSceneGround],
  yard: [YARD_CLOSE_UPS, YARD_POSE, yardSceneGround],
};
for (const [id, [plans, pose, ground]] of Object.entries(SCENES)) test(`${id}: close-ups have a clear way and a clear view`, () => {
  const factories = story.load().sceneFactories, { loader, scene } = buildScene(factories, factories.findIndex(entry => entry.id === id));
  for (let i = 0; i < 60; i++) scene.update(1 / 60);
  scene.scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), eye = new THREE.Vector3(), at = new THREE.Vector3();
  const shown = node => { for (let n = node; n; n = n.parent) if (!n.visible) return false; return true; };
  const within = (node, root) => { for (let n = node; n; n = n.parent) if (n === root) return true; return false; };
  for (const [name, plan] of Object.entries(plans)) {
    const target = scene.tapTargets.find(entry => entry.id === name);
    assert.ok(target, `${name} can be tapped`);
    for (const scale of [1, PORTRAIT_SCALE]) {
      assertCameraClear(plan, ground, 40, scale, pose);
      for (const key of plan.keys.filter(k => k.t >= plan.arrive && k.look === plan.keys.find(one => one.t === plan.arrive).look)) {
        at.set(...key.look);
        eye.set(at.x + Math.sin(key.angle) * key.distance * scale, at.y + key.height * scale, at.z + Math.cos(key.angle) * key.distance * scale);
        ray.set(eye, at.clone().sub(eye).normalize()); ray.far = eye.distanceTo(at) - .35;
        const hit = ray.intersectObjects(scene.scene.children, true).find(h => h.object.isMesh && shown(h.object) && h.object.material.visible !== false && !h.object.material.transparent && !within(h.object, target.object));
        assert.equal(hit, undefined, `${name}: ${hit?.object.name || hit?.object.parent?.name} is in the way (${scale})`);
      }
    }
    assert.equal(target.cinematic(), plan, `${name} gets its camera moment`);
    target.onTap({});
    for (const other of Object.keys(plans)) assert.equal(scene.tapTargets.find(entry => entry.id === other).cinematic(), null, 'one moment at a time');
    for (let i = 0; i < plan.duration * 60 + 5; i++) scene.update(1 / 60);
  }
  const lights = []; scene.scene.traverse(node => { if (node.isLight && node.castShadow) lights.push(node); });
  assert.equal(lights.length, 1, 'one fitted shadow light');
  loader.unload();
});
