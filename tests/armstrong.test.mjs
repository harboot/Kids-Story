import assert from 'node:assert/strict';
import { test } from 'node:test';
import story from '../stories/armstrong/index.js';
import { storyMetadata } from '../stories/catalog.js';
import { MUSIC } from '../stories/armstrong/music.js';
import { STRIP, flightAt } from '../stories/armstrong/flight.js';
import { FLIGHT_INTRO, FLIGHT_LAYOUT, FLIGHT_POSE, FLIGHT_STEPS as S, TRICKS, TRICK_CINEMATICS, airfieldGround, openGround } from '../stories/armstrong/first-flight-scene.js';
import { PORTRAIT_SCALE, assertCameraClear, buildScene, checkBandMusic, checkColorMerge, checkMergeSafety, checkScaleAndTempo } from './helpers/story-checks.mjs';

// "Neil Armstrong and the Friendly Moon" (stories/armstrong/SCENES.md).
checkScaleAndTempo(story, { retap: true, main: 'neil', scenery: /^(dad|plane|dog|picnic|hen|windsock|cow|biplane|car|lemonade|booth|kite|moon|pilot|mechanic|loader|seller|waitress|ticketman|lady|reader|balloons|farmer|flyer|runner|chaser|girl)$/ });
checkMergeSafety(story);
checkColorMerge(story, 'first-flight');
test('every scene has its own music for several instruments, with changing sections', () => checkBandMusic(story, MUSIC, { beatsPerBar: 4 }));
for (const scale of [1, PORTRAIT_SCALE]) test(`first-flight: the cameras clear the plane, the hangar and everybody else (scale ${scale})`, () => {
  assertCameraClear(FLIGHT_INTRO, openGround, 48, scale, FLIGHT_POSE);
  for (const plan of Object.values(TRICK_CINEMATICS)) assertCameraClear(plan, airfieldGround, 30, scale, FLIGHT_POSE);
});

function open(index = 0) {
  const { loader, scene } = buildScene(story.load().sceneFactories, index), find = name => scene.scene.getObjectByName(name);
  return { loader, scene, find, target: id => scene.tapTargets.find(entry => entry.id === id), run(seconds) { for (let i = 0; i < Math.round(seconds * 60); i++) scene.update(1 / 60); } };
}

test('first-flight: the plane leaves the strip, makes one round and lands where it began, smoothly', () => {
  assert.equal(storyMetadata.armstrong.category, 'people');
  let last = flightAt(0), highest = 0;
  for (let i = 1; i <= 1000; i++) {
    const at = flightAt(i / 1000);
    assert.ok(Math.hypot(at.x - last.x, at.y - last.y, at.z - last.z) < .2 && Math.abs(at.yaw - last.yaw) < .03, `no jump at ${i}`);
    highest = Math.max(highest, at.y); last = at;
  }
  assert.ok(highest > 6 && flightAt(0).y === 0 && last.y === 0);
  assert.ok(Math.hypot(last.x - STRIP.x, last.z - STRIP.z) < .01 && Math.abs(last.yaw - Math.PI * 2.5) < .01);
});

test('first-flight: Neil and Dad ride at the windows, then come out to us; twice', () => {
  const b = open(), neil = b.find('Neil'), dad = b.find('Dad'), rider = b.find('Neil at the window'), plane = b.find('Tin Goose');
  for (let play = 0; play < 2; play++) {
    b.run(5); assert.ok(rider.visible && !neil.visible && !dad.visible && plane.position.y > 5, 'both are up in the air');
    b.run(S.settle - 5 + .2);
    assert.ok(!rider.visible && neil.visible && dad.visible && plane.position.y === 0);
    assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02 && Math.hypot(dad.position.x - FLIGHT_LAYOUT.dad.x, dad.position.z - FLIGHT_LAYOUT.dad.z) < .02);
    b.scene.reset();
  }
  b.loader.unload();
});

test('first-flight: playing airplane, greeting the Moon and asking Dad take turns, and Neil ends in the middle', () => {
  const b = open(), hero = b.target('neil'), neil = b.find('Neil'), dad = b.find('Dad');
  assert.equal(hero.cinematic(), null, 'not during the opening');
  b.run(S.settle + 1);
  for (const name of [...TRICKS.order, TRICKS.order[0]]) {
    assert.equal(hero.cinematic(), TRICK_CINEMATICS[name]); hero.onTap({});
    let far = 0; for (let i = 0; i < 40; i++) { b.run(.1); far = Math.max(far, Math.hypot(neil.position.x, neil.position.z)); assert.ok(Math.hypot(neil.position.x - dad.position.x, neil.position.z - dad.position.z) > .9, `${name}: beside Dad, not inside him`); }
    assert.equal(far > 1, name !== 'moon', `${name}: moves ${far.toFixed(2)}`);
    assert.equal(hero.cinematic(), null, 'a tap meanwhile does not start the next one');
    b.run(TRICKS[name].end - 4 + .5); assert.ok(Math.hypot(neil.position.x, neil.position.z) < .02);
  }
  b.loader.unload();
});
