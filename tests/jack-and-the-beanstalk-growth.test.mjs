import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import {
  BEANSTALK_LOOK, createBeanstalkScene, GROWTH_CLOSE_UPS, GROWTH_POSE, GROWTH_STEPS as S, growthGround,
} from '../stories/jack-and-the-beanstalk/beanstalk-scene.js';
import { GROWTH_FILM as F } from '../stories/jack-and-the-beanstalk/beanstalk-watch.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const plan of [BEANSTALK_LOOK, ...Object.values(GROWTH_CLOSE_UPS)]) {
  for (const scale of [1, PORTRAIT_SCALE]) {
    test(`beanstalk camera (at ${plan.keys[0].look.join(', ')}, scale ${scale}) clears the cottage and stalk`, () => {
      assertCameraClear(plan, growthGround, 32, scale, GROWTH_POSE);
    });
  }
}

const advance = (scene, seconds) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60);
};
const film = chapter => {
  chapter.watch.start();
  let now = 0;
  return to => { for (; now < to - 1e-9; now += 1 / 60) { chapter.watch.update(1 / 60); chapter.update(1 / 60); } };
};

test('Mother tosses three beans, they glow at night, and the stalk stands in the clouds in the morning', () => {
  const root = new THREE.Scene(), cues = [];
  const scene = createBeanstalkScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const stalk = root.getObjectByName('Growing beanstalk'), sprout = root.getObjectByName('First sprout'), moon = root.getObjectByName('Moon');
  const beans = [1, 2, 3].map(i => root.getObjectByName(`Thrown bean ${i}`)), at = new THREE.Vector3();
  const jack = root.getObjectByName('Jack'), palm = jack.getObjectByName('Open palm'), motherPalm = root.getObjectByName('Mother').getObjectByName('Open palm');
  const gap = (bean, hand) => bean.getWorldPosition(new THREE.Vector3()).distanceTo(hand.getWorldPosition(at));
  assert.equal(stalk.scale.y, 1, 'it opens with the stalk grown');
  assert.equal(moon.visible, false);
  const to = film(scene);
  to(.02);
  const dusk = root.background.clone();
  assert.equal(stalk.visible, false);
  to(F.beans + 2);
  assert.ok(beans.every(bean => bean.visible && gap(bean, palm) < .25), 'on Jack’s hand');
  to(F.toss + 1);
  assert.ok(beans.every(bean => gap(bean, motherPalm) < .25), 'in Mother’s hand');
  to(F.plop);
  assert.ok(beans.every(bean => bean.position.y > 1.2), 'in the air');
  to(F.night);
  assert.ok(beans.every(bean => bean.visible && bean.position.y < .25 && Math.hypot(bean.position.x - 2.25, bean.position.z + 1.8) < .6), 'in the soil');
  to(F.glow + 4);
  assert.ok(root.background.b < dusk.b && moon.visible && !jack.visible);
  to(F.grow);
  assert.ok(sprout.visible && !stalk.visible || stalk.scale.y < .06);
  to(F.tall);
  assert.ok(stalk.visible && stalk.scale.y > .3 && stalk.scale.y < .8 && beans.every(bean => !bean.visible));
  to(F.end - .1);
  assert.equal(stalk.scale.y, 1);
  assert.ok(root.background.r > .9 && !moon.visible && jack.visible && !sprout.visible);
  for (const cue of ['beanToss', 'soilCrack', 'stalkRise']) assert.equal(cues.filter(c => c === SOUNDS[cue]).length, 1, cue);
  assert.ok(S.crack < S.grow[0]);
  scene.reset();
  assert.equal(stalk.scale.y, 1);
  assert.ok(beans.every(bean => !bean.visible));
});

test('reduced motion shows the grown stalk, with separate stalk and window reactions', () => {
  const cues = [];
  const root = new THREE.Scene();
  const scene = createBeanstalkScene({ THREE, scene: root, reducedMotion: () => true, audio: { playCue: cue => cues.push(cue) } });
  assert.equal(root.getObjectByName('Growing beanstalk').scale.y, 1);
  assert.deepEqual(cues, []);
  const window = scene.tapTargets.find(target => target.id === 'cottage-window');
  const stalk = scene.tapTargets.find(target => target.id === 'beanstalk');
  assert.equal(stalk.cinematic(), BEANSTALK_LOOK);
  window.onTap();
  stalk.onTap();
  advance(scene, 1);
  assert.deepEqual(cues, [SOUNDS.windowLight, SOUNDS.stalkRise]);
  assert.ok(window.object.children.some(child => child.material?.emissiveIntensity > .4));
});

test('enchanted props become available after growth and the cloud opens the mushroom umbrella', () => {
  const root = new THREE.Scene();
  const scene = createBeanstalkScene({ THREE, scene: root });
  const yard = root.getObjectByName('Enchanted garden');
  assert.equal(yard.visible, true);
  const targets = new Map(scene.tapTargets.map(target => [target.id, target]));
  for (const id of ['popcorn-pod', 'mushroom-scarecrow', 'sneeze-cloud', 'measuring-snail', 'worm-door', 'talking-boots']) assert.ok(targets.has(id));
  targets.get('sneeze-cloud').onTap();
  advance(scene, 1.68);
  assert.ok(root.getObjectByName('Mushroom hat').scale.x > 1.4);
  targets.get('worm-door').onTap();
  advance(scene, 1);
  assert.ok(root.getObjectByName('Lost worm').position.x > 0);
  targets.get('worm-door').onTap();
  advance(scene, 1);
  assert.ok(root.getObjectByName('Lost worm').position.x < 0);
  scene.reset();
  scene.watch.start();
  scene.update(1 / 60);
  assert.equal(yard.visible, false, 'the film has the garden before the magic');
  assert.equal(root.getObjectByName('Mushroom hat').scale.x, 1);
});
