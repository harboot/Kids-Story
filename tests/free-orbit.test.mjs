import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createCinematicGuide, createFreeOrbit, nearFocus } from '../core/free-orbit.js';
import { createStoryIntro } from '../core/story-intro.js';
import { ASTRONAUT_POSE, EARTH_CINEMATIC, WALK_CINEMATICS } from '../stories/when-i-grow-up/astronaut-scene.js';
import { EARTH } from '../stories/when-i-grow-up/earth.js';
import { PLANETS } from '../stories/when-i-grow-up/solar-system.js';
import { PORTRAIT_SCALE, buildScene } from './helpers/story-checks.mjs';
import story from '../stories/when-i-grow-up/index.js';

const gap = (a, b) => Math.hypot(...a.map((n, i) => n - b[i])), DT = 1 / 60;
const settle = orbit => { for (let i = 0; i < 300; i++) orbit.update(DT); };
const camera = new THREE.PerspectiveCamera();
const aim = pose => { camera.up.set(...pose.up); camera.position.set(...pose.position); camera.lookAt(...pose.target); return camera.quaternion.clone(); };

test('a free orbit starts at the scene pose and turns all the way round, sideways and over the top', () => {
  const orbit = createFreeOrbit(ASTRONAUT_POSE), start = orbit.pose();
  assert.ok(gap(start.position, ASTRONAUT_POSE.position) < 1e-9);
  for (const [dx, dy] of [[-20, 0], [0, 20]]) { // two full screens in small drags: one whole turn
    let last = aim(orbit.pose()), place = orbit.pose().position, upside = false, below = false;
    for (let i = 0; i < 80; i++) {
      orbit.drag(dx, 800, dy, 800); orbit.update(DT);
      const pose = orbit.pose(), now = aim(pose);
      assert.ok(now.angleTo(last) < .12 && gap(pose.position, place) < 1.6, `smooth at step ${i}`);
      upside ||= pose.up[1] < -.9; below ||= pose.position[1] < pose.target[1] - 10; last = now; place = pose.position;
    }
    assert.deepEqual([upside, below], [dy > 0, dy > 0]);
    orbit.drag(0, 800); orbit.update(DT); orbit.update(DT); orbit.release(); settle(orbit);
    assert.ok(gap(orbit.pose().position, start.position) < .3, 'back where it began');
    orbit.reset();
  }
});

test('upside down the scene still follows the finger, and a drag coasts to a stop', () => {
  const orbit = createFreeOrbit(ASTRONAUT_POSE), right = () => { const pose = orbit.pose(); aim(pose); return new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion); };
  for (const over of [0, Math.PI]) {
    orbit.reset(); orbit.nudge(0, over);
    const side = right(), before = new THREE.Vector3(...orbit.pose().position);
    orbit.drag(40, 800); orbit.update(DT); orbit.release();
    assert.ok(new THREE.Vector3(...orbit.pose().position).sub(before).dot(side) < 0, 'the camera goes left, the scene right');
    settle(orbit); assert.ok(!orbit.moving);
  }
});

test('the camera stays near the space station and out of everything, on every side', () => {
  const { loader, scene } = buildScene(story.load().sceneFactories, 9);
  for (let i = 0; i < 60 * 15; i++) scene.update(DT);
  scene.scene.updateMatrixWorld(true);
  const solid = [], point = new THREE.Vector3();
  scene.scene.traverse(node => { // every corner of everything that belongs to the station
    if (!node.isMesh || node.isInstancedMesh || node.material.visible === false) return;
    for (let up = node; up; up = up.parent) if (/^(Sky|Earth|Cargo rocket)$/.test(up.name)) return;
    const at = node.geometry.attributes.position; for (let i = 0; i < at.count; i += 2) solid.push(point.fromBufferAttribute(at, i).applyMatrix4(node.matrixWorld).toArray());
  });
  const orbit = createFreeOrbit(scene.config), centre = orbit.pose().target, earth = [EARTH.x, EARTH.y, EARTH.z];
  for (const p of solid) { const way = p.map((n, i) => n - centre[i]), far = Math.hypot(...way) || 1; assert.ok(orbit.reach(way.map(n => n / far)) - far > 1.2, `the camera's path clears ${p.map(n => n.toFixed(1))} by ${(orbit.reach(way.map(n => n / far)) - far).toFixed(2)}`); }
  for (const scale of [1, PORTRAIT_SCALE]) {
    orbit.setDistanceScale(scale);
    for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) {
      orbit.reset(); orbit.nudge(i / 40 * Math.PI * 2, j / 40 * Math.PI * 2);
      const { position } = orbit.pose(), far = gap(position, centre);
      assert.ok(far > 11.5 * scale && far < 18 * scale, `near the station: ${far.toFixed(1)}`);
      assert.ok(gap(position, earth) > EARTH.radius * EARTH.air + 10, 'well above the Earth');
      for (const { way, far: distance, radius } of Object.values(PLANETS)) { const l = Math.hypot(...way); assert.ok(gap(position, way.map(n => n / l * distance)) > radius + 60); }
    }
  }
  loader.unload();
});

test('a tap cinematic joins smoothly from behind and upside down, and gives the camera back', () => {
  for (const scale of [1, PORTRAIT_SCALE]) for (const plan of [EARTH_CINEMATIC, ...Object.values(WALK_CINEMATICS)]) for (const from of [[0, 0], [Math.PI * .98, 0], [1.6, .4], [.4, Math.PI * .9], [-2.4, -1.3]]) {
    const orbit = createFreeOrbit(ASTRONAUT_POSE), moment = createStoryIntro(plan), guide = createCinematicGuide(THREE);
    orbit.setDistanceScale(scale); orbit.nudge(...from); moment.play();
    const view = () => guide.apply(orbit, moment.apply(orbit.home(), scale)), start = view();
    let last = aim(start), place = start.position;
    for (let t = 0; t < plan.duration + 2.5; t += DT) {
      moment.update(DT); guide.update(DT, moment.active);
      const pose = view(), now = aim(pose);
      assert.ok(now.angleTo(last) < .08 && gap(pose.position, place) < .9 * scale, `${from} at ${t.toFixed(2)} s: ${now.angleTo(last).toFixed(3)} rad, ${gap(pose.position, place).toFixed(2)}`);
      // Outside the rooms and the long module, and off the big solar wings on the beam.
      const [x, y, z] = pose.position, inside = (z < -2.6 && z > -10.4 && Math.abs(x) < 7.6 && y > -2 && y < 6.2) || (Math.abs(z + 4.9) < .7 && Math.abs(x) < 12.3 && y > .8 && y < 7.8);
      assert.ok(!inside, `${from}: inside the station at ${t.toFixed(2)} s: ${pose.position.map(n => n.toFixed(1))}`);
      last = now; place = pose.position;
    }
    assert.ok(gap(place, start.position) < 1e-9 && guide.level === 0, 'back where the child was');
  }
});

test('a far planet is focused near the camera, a near thing as it is', () => {
  const { point, size } = nearFocus([0, 0, 0], [0, 0, 120], { radius: 10, distance: 120 });
  assert.deepEqual(point, [0, 0, 12]); assert.ok(Math.abs(size.radius / size.distance - 10 / 120) < 1e-12);
  assert.deepEqual(nearFocus([0, 0, 0], [0, 0, 14], null).point, [0, 0, 14]);
});
