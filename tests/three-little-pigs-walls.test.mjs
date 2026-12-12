import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSceneKit } from '../core/scene-kit.js';
import { createFadingWalls, FADING_WALLS, FURNITURE_MAX_HEIGHT } from '../stories/three-little-pigs/fading-walls.js';
import { createBoxHouse, createRoundHouse } from '../stories/three-little-pigs/houses.js';
import story from '../stories/three-little-pigs/index.js';
import { createSceneLoader } from '../core/scene-loader.js';

function house(kind = 'box') {
  const scene = new THREE.Scene(), kit = createSceneKit(THREE, scene, { flatShading: true }), walls = createFadingWalls(THREE);
  const built = (kind === 'box' ? createBoxHouse : createRoundHouse)({ THREE, kit, walls }, scene, {});
  return { scene, kit, walls, built };
}
const opacity = panel => panel.meshes[0].materials[0].opacity;
const run = (walls, seconds, eye) => { for (let i = 0; i < Math.round(seconds * 60); i++) walls.update(1 / 60, eye); };
const front = [0, 4.2, 10.5], back = [0, 4.2, -10.5], high = [0, 14, 4];

test('the wall facing the camera fades out in about 0.3 s; the others stay', () => {
  const { walls, built } = house();
  const [frontWall, backWall, left, right] = built.walls.map(w => walls.panels.find(p => p.object === w));
  run(walls, .15, front);
  assert.ok(opacity(frontWall) > .05 && opacity(frontWall) < .95, 'half way after 0.15 s');
  run(walls, .2, front);
  assert.equal(opacity(frontWall), 0, 'gone after 0.3 s');
  assert.equal(frontWall.faded, true);
  for (const panel of [backWall, left, right]) { assert.equal(opacity(panel), 1); assert.equal(panel.meshes[0].materials[0].transparent, false); }
  assert.equal(FADING_WALLS.fadeTime, .3);
});

test('turning the scene brings the wall back smoothly and fades the one now facing the camera', () => {
  const { walls, built } = house();
  const frontWall = walls.panels.find(p => p.object === built.walls[0]), backWall = walls.panels.find(p => p.object === built.walls[1]);
  run(walls, .5, front);
  let last = opacity(frontWall), worst = 0;
  for (let i = 0; i < 30; i++) { walls.update(1 / 60, back); worst = Math.max(worst, Math.abs(opacity(frontWall) - last)); last = opacity(frontWall); }
  assert.equal(opacity(frontWall), 1, 'back after 0.5 s');
  assert.equal(opacity(backWall), 0);
  assert.ok(worst < .2, `opacity steps ${worst.toFixed(2)} per frame: smooth`);
  assert.equal(frontWall.meshes[0].materials[0].transparent, false, 'opaque again once it is back');
});

test('the roof fades only when the camera looks down from high above', () => {
  const { walls } = house();
  const roofs = walls.panels.filter(p => p.kind === 'roof');
  run(walls, .5, front);
  for (const roof of roofs) assert.equal(opacity(roof), 1, 'normal view: the roof stays');
  run(walls, .5, high);
  for (const roof of roofs) assert.equal(opacity(roof), 0, 'from high above: the roof fades');
});

test('a faded panel cannot be tapped: the ray goes through it', () => {
  const { scene, walls, built } = house();
  scene.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(new THREE.Vector3(.9, 1, 10), new THREE.Vector3(0, 0, -1));
  const hitsFront = () => ray.intersectObject(built.walls[0], true).length;
  assert.ok(hitsFront() > 0, 'solid wall is hit');
  run(walls, .5, front);
  assert.equal(hitsFront(), 0, 'faded wall lets the tap through');
  run(walls, .5, back);
  assert.ok(hitsFront() > 0, 'hit again once it is back');
});

test('only the panels fade: each panel has its own materials and nothing else changes', () => {
  const { walls, kit } = house();
  const shared = kit.matte(0xf2e2c4); // the wall colour, shared with anything else of that colour
  run(walls, .5, front);
  assert.equal(shared.opacity, 1);
  assert.equal(shared.transparent, false);
  const materials = walls.panels.flatMap(p => p.meshes.flatMap(m => m.materials));
  assert.equal(new Set(materials).size, materials.length, 'no material is shared between panels');
});

test('a round house fades the segments facing the camera, one panel each', () => {
  const { walls } = house('round');
  run(walls, .5, front);
  const faded = walls.panels.filter(p => p.kind === 'wall' && p.faded).length;
  assert.ok(faded >= 2 && faded <= 4, `${faded} wall segments faded`);
});

test('three little pigs: the cottage furniture stays low enough to be seen over the walls', () => {
  const loader = createSceneLoader(THREE);
  const built = loader.load(story.load().sceneFactories[0], 0);
  const furniture = built.scene.getObjectByName('Cottage furniture');
  furniture.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(furniture);
  assert.ok(box.max.y < FURNITURE_MAX_HEIGHT, `furniture top at ${box.max.y.toFixed(2)}`);
  loader.unload();
});
