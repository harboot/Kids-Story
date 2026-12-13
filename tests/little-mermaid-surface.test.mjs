import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneLoader } from '../core/scene-loader.js';
import story from '../stories/little-mermaid/index.js';

const factories = story.load().sceneFactories;
function build(id) {
  const played = [];
  const loader = createSceneLoader(THREE, { services: { audio: { playCue(n) { played.push(n); return true; } } } });
  const index = factories.findIndex(entry => entry.id === id);
  return { loader, played, scene: loader.load(factories[index], index) };
}
const run = (scene, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); };
const target = (scene, id) => scene.tapTargets.find(t => t.id === id);
const worldY = object => object.getWorldPosition(new THREE.Vector3()).y;

test('scene 3: tapping the sky sets off fireworks and the moon glows', () => {
  const { loader, scene } = build('birthday');
  const fireworks = scene.scene.getObjectByName('Fireworks');
  target(scene, 'sky').onTap({});
  run(scene, .3);
  const lit = new THREE.Matrix4(), scale = new THREE.Vector3();
  let visible = 0;
  for (let i = 0; i < fireworks.count; i++) { fireworks.getMatrixAt(i, lit); lit.decompose(new THREE.Vector3(), new THREE.Quaternion(), scale); if (scale.x > 0) visible++; }
  assert.ok(visible > 20, 'a burst of sparks');
  const halo = scene.scene.getObjectByName('Moon halo');
  target(scene, 'moon').onTap({});
  run(scene, 1.3);
  assert.ok(halo.material.opacity > .3, 'the moon glows');
  loader.unload();
});

test('scene 4: the waves rise when tapped; the Little Mermaid swims to the prince; the prince rocks side to side', () => {
  const { loader, scene } = build('storm');
  const water = scene.scene.getObjectByName('Sea surface').geometry.attributes.position;
  const spread = () => { let lo = Infinity, hi = -Infinity; for (let i = 0; i < water.count; i++) { lo = Math.min(lo, water.getY(i)); hi = Math.max(hi, water.getY(i)); } return hi - lo; };
  run(scene, 1);
  const calm = spread();
  target(scene, 'waves').onTap({});
  run(scene, 1.5);
  assert.ok(spread() > calm * 1.3, 'taller waves');
  run(scene, 10); // after the opening
  const prince = target(scene, 'prince').object, hero = target(scene, 'little-mermaid').object;
  const gap = () => Math.hypot(hero.position.x - prince.position.x, hero.position.z - prince.position.z);
  const apart = gap();
  assert.ok(apart > 2.5, 'she starts a little way from him');
  target(scene, 'little-mermaid').onTap({});
  run(scene, 3.6);
  assert.ok(gap() < 1.6, 'she swims to him and holds him');
  run(scene, 5);
  assert.ok(Math.abs(gap() - apart) < .3, 'then back to her spot');
  run(scene, 2);
  let lo = Infinity, hi = -Infinity;
  target(scene, 'prince').onTap({});
  for (let i = 0; i < 150; i++) { scene.update(1 / 60); lo = Math.min(lo, prince.rotation.z); hi = Math.max(hi, prince.rotation.z); }
  assert.ok(hi - lo > .5, 'he rocks from side to side');
  loader.unload();
});

test('scene 4: a soft lightning flash shows a bolt for a moment', () => {
  const { loader, scene } = build('storm');
  const bolt = scene.scene.getObjectByName('Lightning');
  target(scene, 'clouds').onTap({});
  run(scene, .1);
  assert.equal(bolt.visible, true);
  run(scene, 1);
  assert.equal(bolt.visible, false);
  loader.unload();
});
