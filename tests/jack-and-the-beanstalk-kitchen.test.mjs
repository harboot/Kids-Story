import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { EGG_LOOK, HARP_LOOK, KITCHEN_POSE, kitchenGround, createGiantKitchenScene } from '../stories/jack-and-the-beanstalk/giant-kitchen-scene.js';
import { KITCHEN_FILM as F } from '../stories/jack-and-the-beanstalk/giant-kitchen-watch.js';
import { KITCHEN_CLOSE_UPS } from '../stories/jack-and-the-beanstalk/kitchen-gags.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { KITCHEN_LAYOUT, KITCHEN_SIDE_WALL } from '../stories/jack-and-the-beanstalk/giant-kitchen-set.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const plan of [HARP_LOOK, EGG_LOOK, ...Object.values(KITCHEN_CLOSE_UPS)]) for (const scale of [1, PORTRAIT_SCALE]) {
  test(`kitchen camera avoids props and walls (at ${plan.keys[0].look.join(', ')}, scale ${scale})`, () => {
    assertCameraClear(plan, kitchenGround, 31, scale, KITCHEN_POSE);
  });
}
const advance = (scene, seconds) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60);
};
const film = chapter => {
  chapter.watch.start();
  let now = 0;
  return to => { for (; now < to - 1e-9; now += 1 / 60) { chapter.watch.update(1 / 60); chapter.update(1 / 60); } };
};

test('the giant carries the treasures, the hen lays a gold egg, and the harp puts him to sleep', () => {
  const root = new THREE.Scene(), cues = [];
  const kitchen = createGiantKitchenScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const hen = root.getObjectByName('Golden hen'), harp = root.getObjectByName('Golden harp');
  const egg = root.getObjectByName('Golden egg'), giant = root.getObjectByName('Giant');
  const to = film(kitchen);
  to(.02);
  const entry = hen.position.clone();
  assert.equal(egg.visible, false);
  assert.ok(entry.y > KITCHEN_LAYOUT.table.y);
  to(F.giant);
  assert.ok(giant.position.x > 9, 'he is still in his corridor');
  to(F.egg);
  assert.equal(egg.visible, false);
  assert.equal(hen.position.y, KITCHEN_LAYOUT.table.y);
  assert.equal(harp.position.y, KITCHEN_LAYOUT.table.y);
  assert.ok(giant.getObjectByName('leftHip').rotation.x < -1);
  to(F.heavy);
  assert.equal(egg.visible, true);
  assert.equal(root.getObjectByName('Golden music note').visible, true);
  to(F.end - .1);
  assert.ok(giant.getObjectByName('head').rotation.x > .22);
  assert.deepEqual(cues.filter(cue => cue !== SOUNDS.cloudThump), [SOUNDS.goldEgg, SOUNDS.goldHarp, SOUNDS.giantSnore]);
  kitchen.reset();
  assert.equal(egg.visible, true, 'it opens with the egg laid');
  assert.equal(hen.position.y, KITCHEN_LAYOUT.table.y);
});

test('reduced motion starts with the giant asleep and harp and egg available', () => {
  const root = new THREE.Scene(), cues = [];
  const kitchen = createGiantKitchenScene({ THREE, scene: root, reducedMotion: () => true, audio: { playCue: cue => cues.push(cue) } });
  const targets = new Map(kitchen.tapTargets.map(t => [t.id, t]));
  assert.deepEqual(cues, []);
  assert.equal(targets.get('golden-egg').object.visible, true);
  assert.equal(targets.get('golden-harp').cinematic(), HARP_LOOK);
  targets.get('golden-harp').onTap();
  targets.get('giant').onTap();
  advance(kitchen, .8);
  assert.deepEqual(cues, [SOUNDS.goldHarp, SOUNDS.giantSnore]);
  assert.ok(root.getObjectByName('Golden music note').visible);
});

test('kitchen gags reveal four distinct reactions and reset with the opening', () => {
  const root = new THREE.Scene(), cues = [];
  const kitchen = createGiantKitchenScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const corner = root.getObjectByName('Kitchen curiosities');
  assert.equal(corner.visible, true);
  cues.length = 0;
  const targets = new Map(kitchen.tapTargets.map(target => [target.id, target]));
  for (const id of ['diving-spoon', 'pepper-sneezer', 'cookie-parade', 'napkin-mouse']) targets.get(id).onTap();
  advance(kitchen, .9);
  assert.ok(root.getObjectByName('Soup splash').visible);
  assert.ok(root.getObjectByName('Pepper cap').position.y > .6);
  assert.ok(root.getObjectByName('Parade cookie').position.y > .97);
  assert.ok(root.getObjectByName('Napkin mouse peek').visible);
  assert.deepEqual(cues, [SOUNDS.soupDive, SOUNDS.pepperSneeze, SOUNDS.cookieMarch, SOUNDS.mouseSnack]);
  kitchen.reset();
  kitchen.watch.start();
  kitchen.update(1 / 60);
  assert.equal(corner.visible, false, 'the film has the kitchen before the surprises');
  assert.equal(root.getObjectByName('Napkin mouse peek').visible, false);
});

test('the low kitchen view preserves the scale contrast and includes an overhead ceiling', () => {
  const root = new THREE.Scene();
  const kitchen = createGiantKitchenScene({ THREE, scene: root, reducedMotion: () => true });
  const jack = kitchen.tapTargets.find(target => target.id === 'jack').object;
  const giant = kitchen.tapTargets.find(target => target.id === 'giant').object;
  assert.ok(kitchen.position[1] < jack.position.y + 2);
  assert.ok(kitchen.position[1] < kitchen.target[1]);
  assert.ok(giant.scale.y >= jack.scale.y * 2.5);
  assert.ok(giant.getObjectByName('Giant’s thick beard'));
  assert.ok(root.getObjectByName('Kitchen plank ceiling'));
  assert.equal(root.getObjectsByProperty('name', 'Exposed ceiling beam').length, 5);
});

test('the doubled kitchen orbit keeps its low height and clears the full side walls', () => {
  assert.equal(KITCHEN_POSE.turnLimit, 2 * .53);
  for (const scale of [1, PORTRAIT_SCALE]) {
    const orbit = createSceneOrbit(KITCHEN_POSE);
    orbit.setDistanceScale(scale);
    const startHeight = orbit.pose().position[1];
    orbit.nudge(-10);
    assert.equal(orbit.angle, -KITCHEN_POSE.turnLimit);
    for (let i = 0; i <= 52; i++) {
      const { position, target } = orbit.pose();
      assert.equal(position[1], startHeight);
      if (Math.abs(position[0]) >= KITCHEN_SIDE_WALL.x - .12) {
        const edge = Math.sign(position[0]) * (KITCHEN_SIDE_WALL.x - .12);
        const fraction = (edge - position[0]) / (target[0] - position[0]);
        const z = position[2] + (target[2] - position[2]) * fraction;
        assert.ok(z > KITCHEN_SIDE_WALL.frontZ + .25, 'view line clears the wall edge');
      }
      if (i < 52) orbit.nudge(2 * KITCHEN_POSE.turnLimit / 52);
    }
    orbit.nudge(10);
    assert.equal(orbit.angle, KITCHEN_POSE.turnLimit);
  }
});

test('giant mugs are hollow at the mouth but have rendered inside walls and a solid bottom', () => {
  const root = new THREE.Scene();
  createGiantKitchenScene({ THREE, scene: root });
  const shells = root.getObjectsByProperty('name', 'Ceramic cup shell');
  assert.equal(shells.length, 3);
  root.updateMatrixWorld(true);
  for (const shell of shells) {
    const at = shell.getWorldPosition(new THREE.Vector3());
    const inner = new THREE.Raycaster(at.clone().add(new THREE.Vector3(0, .65, 0)), new THREE.Vector3(1, 0, 0));
    assert.ok(inner.intersectObject(shell).length, 'inside wall faces the cup interior');
    const down = new THREE.Raycaster(at.clone().add(new THREE.Vector3(0, 1.65, 0)), new THREE.Vector3(0, -1, 0));
    const hit = down.intersectObject(shell)[0];
    assert.ok(hit && hit.point.y > .10 && hit.point.y < .20, 'the mouth is open and the base opaque');
  }
});

test('Jack stays clear of the teapot and its stand throughout the opening', () => {
  const root = new THREE.Scene();
  const kitchen = createGiantKitchenScene({ THREE, scene: root });
  const jack = root.getObjectByName('Jack'), teapot = root.getObjectByName('Oversized teapot');
  const bounds = new THREE.Box3().setFromObject(teapot);
  kitchen.watch.start();
  for (let frame = 0; frame <= kitchen.watch.duration * 60; frame++) {
    root.updateMatrixWorld(true);
    assert.ok(!new THREE.Box3().setFromObject(jack).intersectsBox(bounds), `clear at frame ${frame}`);
    kitchen.watch.update(1 / 60);
    kitchen.update(1 / 60);
  }
});

test('each completed hen tap can replay the sparkling egg and break the previous one', () => {
  const root = new THREE.Scene(), cues = [];
  const kitchen = createGiantKitchenScene({ THREE, scene: root, reducedMotion: () => true,
    audio: { playCue: cue => cues.push(cue) } });
  const tap = kitchen.tapTargets.find(target => target.id === 'golden-hen');
  const egg = root.getObjectByName('Golden egg'), oldEgg = root.getObjectByName('Previous golden egg');
  const shell = root.getObjectByName('Broken golden eggshell');
  const glints = root.getObjectByName('Kitchen steam and glints');
  const matrix = new THREE.Matrix4();
  for (let replay = 0; replay < 2; replay++) {
    assert.equal(tap.cinematic(), EGG_LOOK);
    tap.onTap();
    advance(kitchen, .4);
    assert.equal(egg.visible, false);
    assert.equal(oldEgg.visible, true);
    advance(kitchen, 1.48);
    assert.equal(egg.visible, true);
    assert.ok(oldEgg.position.y < egg.position.y);
    advance(kitchen, .6);
    assert.equal(oldEgg.visible, false);
    assert.equal(shell.visible, true);
    assert.ok(Array.from({ length: glints.count }, (_, i) => {
      glints.getMatrixAt(i, matrix);
      return matrix.elements[12] !== 0 && Math.abs(matrix.determinant()) > 0;
    }).some(Boolean));
    advance(kitchen, EGG_LOOK.duration - 2.4);
    assert.equal(shell.visible, false);
  }
  assert.equal(cues.filter(cue => cue === SOUNDS.eggCrack).length, 2);
  assert.equal(cues.filter(cue => cue === SOUNDS.goldEgg).length, 2);
  kitchen.reset();
  assert.equal(oldEgg.visible, false);
  assert.equal(shell.visible, false);
  assert.equal(egg.visible, true);
});
