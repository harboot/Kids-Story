import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import {
  BEANSTALK_LOOK, createBeanstalkScene, GROWTH_POSE, growthGround,
} from '../stories/jack-and-the-beanstalk/beanstalk-scene.js';
import { growthStoryAt } from '../stories/jack-and-the-beanstalk/beanstalk-watch.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

for (const plan of [BEANSTALK_LOOK]) {
  for (const scale of [1, PORTRAIT_SCALE]) {
    test(`beanstalk camera (duration ${plan.duration}, scale ${scale}) clears the cottage and stalk`, () => {
      assertCameraClear(plan, growthGround, 32, scale, GROWTH_POSE);
    });
  }
}

const advance = (scene, seconds) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) scene.update(1 / 60);
};
const film = (chapter, storyAt) => {
  chapter.watch.start();
  let now = 0;
  return to => {
    for (; storyAt(now) < to - 1e-9 && now < 90; now += 1 / 60) { chapter.watch.update(1 / 60); chapter.update(1 / 60); }
  };
};

test('Mother tosses three beans, night falls, and the stalk emerges at sunrise', () => {
  const root = new THREE.Scene(), cues = [];
  const scene = createBeanstalkScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const stalk = root.getObjectByName('Growing beanstalk');
  const beans = [1, 2, 3].map(i => root.getObjectByName(`Thrown bean ${i}`));
  assert.equal(stalk.scale.y, 1, 'it opens with the stalk grown');
  const to = film(scene, growthStoryAt);
  to(.02);
  const dusk = root.background.clone();
  assert.equal(stalk.visible, false);
  to(2.85);
  assert.ok(beans.every(bean => bean.visible));
  to(6);
  assert.ok(root.background.r < dusk.r);
  assert.ok(beans.every(bean => !bean.visible));
  to(8.85);
  assert.ok(stalk.visible && stalk.scale.y < .6);
  to(13.5);
  assert.equal(stalk.scale.y, 1);
  assert.ok(root.background.r > dusk.r);
  assert.deepEqual(cues, [SOUNDS.beanToss, SOUNDS.soilCrack, SOUNDS.stalkRise]);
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
