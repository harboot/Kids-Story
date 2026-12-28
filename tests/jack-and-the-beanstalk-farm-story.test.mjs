import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from '../vendor/three.module.min.js';
import { farmStoryAt } from '../stories/jack-and-the-beanstalk/farm-watch.js';
import { SOUNDS } from '../stories/jack-and-the-beanstalk/audio.js';
import { createFarmScene, FARM_LAYOUT, FAREWELL_CINEMATIC } from '../stories/jack-and-the-beanstalk/farm-scene.js';

// Plays the film up to `to` seconds of the story; call again to go on.
const film = (farm, storyAt) => { let now = 0; farm.watch.start(); return to => { for (; storyAt(now) < to && now < 90; now += 1 / 60) { farm.watch.update(1 / 60); farm.update(1 / 60); } }; };
const advance = (farm, seconds) => {
  for (let frame = 0; frame < Math.round(seconds * 60); frame++) farm.update(1 / 60);
};
const position = figure => [figure.object.position.x, figure.object.position.z].map(value => Number(value.toFixed(4)));

test('Jack receives the lead, walks out with the cow, waves and can replay', () => {
  const cues = [];
  const root = new THREE.Scene();
  const farm = createFarmScene({ THREE, scene: root, audio: { playCue: cue => cues.push(cue) } });
  const [jack, mother, cow] = farm.tapTargets;
  const ropeStart = root.getObjectByName('Cow lead rope').children[0].position;
  const initialRope = ropeStart.clone();
  const to = film(farm, farmStoryAt);
  to(.02);
  assert.deepEqual(position(jack), [FARM_LAYOUT.jackStart.x, FARM_LAYOUT.jackStart.z]);
  assert.deepEqual(position(cow), [FARM_LAYOUT.cowStart.x, FARM_LAYOUT.cowStart.z]);
  to(5.2);
  assert.deepEqual(cues, [SOUNDS.pail, SOUNDS.rope, SOUNDS.moo]);
  assert.ok(ropeStart.distanceTo(initialRope) > .3, 'lead transfers to Jack');
  const hand = jack.object.getObjectByName('rightWrist').localToWorld(new THREE.Vector3(0, -.06, 0));
  const muzzle = cow.object.getObjectByName('Cow head').localToWorld(new THREE.Vector3(0, .01, .53));
  assert.ok(hand.distanceTo(muzzle) < .14, 'Jack can reach the cow’s muzzle');
  to(7.4);
  assert.ok(jack.object.position.z > FARM_LAYOUT.jackStart.z);
  assert.ok(cow.object.position.z > FARM_LAYOUT.cowStart.z);
  to(10.25);
  assert.ok(jack.object.getObjectByName('rightShoulder').rotation.x < -1, 'Jack waves');
  assert.ok(mother.object.getObjectByName('leftShoulder').rotation.x < -1, 'Mother waves back');
  to(12.25);
  assert.deepEqual(position(jack), [FARM_LAYOUT.jack.x, FARM_LAYOUT.jack.z]);
  assert.deepEqual(position(cow), [FARM_LAYOUT.cow.x, FARM_LAYOUT.cow.z]);
  assert.deepEqual(cues, [SOUNDS.pail, SOUNDS.rope, SOUNDS.moo, SOUNDS.steps, SOUNDS.wave]);

  farm.reset();
  assert.deepEqual(position(jack), [FARM_LAYOUT.jack.x, FARM_LAYOUT.jack.z], 'at rest they are by the gate');
  assert.deepEqual(position(cow), [FARM_LAYOUT.cow.x, FARM_LAYOUT.cow.z]);
  assert.equal(jack.cinematic(), FAREWELL_CINEMATIC);
  assert.equal(jack.onTap(), 'story');
  advance(farm, 7);
  assert.equal(jack.cinematic(), null);
  assert.equal(jack.onTap(), 'reaction');
  advance(farm, 2.5);
  assert.equal(jack.cinematic(), FAREWELL_CINEMATIC);
});

test('reduced motion starts with both travelers by the gate without playing opening cues', () => {
  const cues = [];
  const farm = createFarmScene({
    THREE, scene: new THREE.Scene(), reducedMotion: () => true, audio: { playCue: cue => cues.push(cue) },
  });
  const [jack, , cow] = farm.tapTargets;
  assert.deepEqual(position(jack), [FARM_LAYOUT.jack.x, FARM_LAYOUT.jack.z]);
  assert.deepEqual(position(cow), [FARM_LAYOUT.cow.x, FARM_LAYOUT.cow.z]);
  assert.deepEqual(cues, []);
});

test('farm props can be tapped, play their own cues and restore their poses on replay', () => {
  const scene = new THREE.Scene(), cues = [];
  const farm = createFarmScene({
    THREE, scene, reducedMotion: () => true, audio: { playCue: cue => cues.push(cue) },
  });
  const props = [
    ['well', 'Well bucket', 'well'],
    ['windmill', 'Windmill sails', 'mill'],
    ['laundry', 'Hanging cloth', 'cloth'],
    ['apple-basket', 'Basket apple', 'apples'],
    ['chickens', 'Hen bounce', 'cluck'],
    ['garden', 'Garden seedling', 'garden'],
  ].map(([id, part, cue]) => {
    const target = farm.tapTargets.find(candidate => candidate.id === id);
    assert.ok(target, id);
    const object = target.object.getObjectByName(part);
    assert.ok(object, part);
    return { target, object, cue: SOUNDS[cue], position: object.position.clone(), rotation: object.quaternion.clone() };
  });
  for (const { target } of props) target.onTap();
  advance(farm, 1.1);
  assert.deepEqual(cues, props.map(({ cue }) => cue));
  for (const { target, object, position, rotation } of props) {
    assert.ok(object.position.distanceTo(position) > .01 || object.quaternion.angleTo(rotation) > .01, target.id);
  }
  farm.reset();
  for (const { target, object, position, rotation } of props) {
    assert.ok(object.position.distanceTo(position) < .001, target.id);
    assert.ok(object.quaternion.angleTo(rotation) < .001, target.id);
    target.onTap();
  }
  assert.deepEqual(cues, [...props, ...props].map(({ cue }) => cue));
});

test('feeding, watering, and the sparrow tell different short stories and replay cleanly', () => {
  const scene = new THREE.Scene(), cues = [];
  const farm = createFarmScene({
    THREE, scene, reducedMotion: () => true, audio: { playCue: cue => cues.push(cue) },
  });
  const targets = new Map(farm.tapTargets.map(target => [target.id, target]));
  const hen = scene.getObjectByName('Hen');
  const home = hen.position.clone();
  const grain = scene.getObjectByName('Feed grain');
  const drop = scene.getObjectByName('Water drop');
  const bloom = scene.getObjectByName('Opening flower');
  const bird = scene.getObjectByName('Flying sparrow');

  targets.get('chicken-feeder').onTap();
  targets.get('watering-can').onTap();
  targets.get('birdhouse').onTap();
  advance(farm, .72);
  assert.ok(drop.visible);
  assert.ok(hen.position.distanceTo(home) > .35);
  assert.ok(bird.visible);

  advance(farm, .67);
  assert.equal(grain.visible, false);
  assert.ok(bloom.scale.x > 1.2);
  assert.ok(bird.position.y > 1.95);
  assert.deepEqual(cues, [SOUNDS.feed, SOUNDS.waterBed, SOUNDS.sparrow]);
  farm.reset();
  assert.ok(hen.position.distanceTo(home) < .001);
  assert.equal(grain.visible, true);
  assert.equal(bloom.scale.x, 1);
  assert.equal(drop.visible, false);
  assert.equal(bird.visible, false);
});
