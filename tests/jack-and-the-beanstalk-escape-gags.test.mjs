import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { createSingingHarpScene } from '../stories/jack-and-the-beanstalk/singing-harp-scene.js';
import { createDownBeanstalkScene } from '../stories/jack-and-the-beanstalk/down-beanstalk-scene.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';

for (const [name, build, props] of [
  ['Quiet kitchen jokes', createSingingHarpScene, [
    ['flour-thief', 'Flour thief', 'flourThief', o => o.visible],
    ['saluting-cutlery', 'Saluting utensil', 'cutlerySalute', o => o.rotation.x > .4],
    ['plate-balancing', 'Wobbly plate', 'dishWobble', o => Math.abs(o.rotation.z) > .03],
  ]],
  ['Beanstalk yard jokes', createDownBeanstalkScene, [
    ['seed-parachutes', 'Seed parachute canopy', 'seedChutes', o => o.visible],
    ['acorn-elevator', 'Acorn cabin', 'acornLift', o => o.position.y > .8],
    ['hopping-stones', 'Hopping stone', 'stoneHop', o => o.position.y > .2],
  ]],
]) test(`${name} stay hidden during the opening, react, and reset`, () => {
  const root = new THREE.Scene(), cues = [];
  const chapter = build({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const gags = root.getObjectByName(name);
  // A scene with a film opens with its story done; the others play an opening first.
  assert.equal(gags.visible, Boolean(chapter.watch));
  for (let i = 0; i < 840; i++) chapter.update(1 / 60);
  assert.equal(gags.visible, true);
  cues.length = 0;
  for (const [id] of props) chapter.tapTargets.find(target => target.id === id).onTap();
  for (let i = 0; i < 57; i++) chapter.update(1 / 60);
  for (const [id, part,, active] of props) {
    assert.ok(root.getObjectsByProperty('name', part).some(active), id);
  }
  assert.deepEqual(cues, props.map(([, , cue]) => SOUNDS[cue]));
  chapter.reset();
  chapter.watch?.start();
  chapter.update(1 / 60);
  assert.equal(gags.visible, false);
});
