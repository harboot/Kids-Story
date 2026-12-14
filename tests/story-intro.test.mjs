import test from 'node:test';
import assert from 'node:assert/strict';
import { createStoryIntro, DEFAULT_INTRO, validateIntro } from '../core/story-intro.js';
import { createSceneOrbit } from '../core/scene-orbit.js';
import { seaFloorHeight } from '../stories/little-mermaid/sea-floor.js';
import { UNDER_THE_SEA_INTRO } from '../stories/little-mermaid/under-the-sea-scene.js';
import { MERMAIDS } from '../stories/little-mermaid/mermaids.js';
import { TREASURE_INTRO, TREASURE_LAYOUT } from '../stories/little-mermaid/treasure-scene.js';
import { BIRTHDAY_INTRO, BIRTHDAY_LAYOUT } from '../stories/little-mermaid/birthday-scene.js';
import { SPLASH, STORM_INTRO, STORM_LAYOUT } from '../stories/little-mermaid/storm-scene.js';
import { BEACH_INTRO, BEACH_LAYOUT } from '../stories/little-mermaid/beach-scene.js';
import { BALCONY, PALACE_INTRO, PALACE_LAYOUT } from '../stories/little-mermaid/palace-scene.js';
import { WITCH_INTRO, WITCH_LAYOUT } from '../stories/little-mermaid/witch-scene.js';
import { GARDEN_INTRO, GARDEN_LAYOUT, WAKE } from '../stories/little-mermaid/garden-scene.js';
import { PARTY_INTRO, PARTY_LAYOUT } from '../stories/little-mermaid/party-scene.js';
import { AIR_INTRO, AIR_LAYOUT } from '../stories/little-mermaid/air-scene.js';
import { assertCameraClear, PORTRAIT_SCALE } from './helpers/story-checks.mjs';

const pose = { position: [0, 4.2, 10.5], target: [0, 1, 0] };
const close = (a, b, label) => a.forEach((n, i) => assert.ok(Math.abs(n - b[i]) < 1e-6, `${label}: ${a} vs ${b}`));
const run = (intro, seconds) => { for (let i = 0; i < Math.round(seconds * 60); i++) intro.update(1 / 60); };
const dist = (a, b) => Math.hypot(...a.map((n, i) => n - b[i]));

test('the default cinematic lasts ten seconds and ends exactly on the normal pose', () => {
  const intro = createStoryIntro();
  assert.equal(intro.duration, DEFAULT_INTRO.duration);
  assert.equal(intro.active, false);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > pose.position[1] * 1.8, 'starts high above the scene');
  run(intro, 9.9);
  assert.equal(intro.active, true);
  run(intro, .2);
  assert.equal(intro.active, false);
  close(intro.apply(pose).position, pose.position, 'end pose');
});

test('scene 1 follows the story: from above, down to the deep floor, close on the Little Mermaid, then a turn round the sea life', () => {
  const hero = MERMAIDS.find(m => m.id === 'little-mermaid');
  const heroPoint = [hero.x, hero.y + .5, hero.z];
  const intro = createStoryIntro(UNDER_THE_SEA_INTRO);
  assert.equal(intro.duration, 10, 'ten seconds, unhurried');
  intro.play();
  const start = intro.apply(pose);
  assert.ok(start.position[1] > 18, 'starts very high above');
  assert.ok(Math.hypot(start.position[0] - hero.x, start.position[2] - hero.z) < 1.5, 'looking straight down on her');
  run(intro, 2.4);
  assert.ok(intro.apply(pose).position[1] < 6, 'spirals down toward the floor');
  run(intro, 1.6);
  const close = intro.apply(pose);
  assert.ok(dist(close.position, heroPoint) < 3, 'close-up of the Little Mermaid');
  assert.ok(close.position[2] > hero.z, 'seen from the front, where she faces');
  run(intro, 6.1);
  assert.equal(intro.active, false);
  assert.deepEqual(intro.apply(pose), pose, 'ends on the normal pose');
});

test('the default cinematic keeps the camera above the floor, inside the scene, and moving smoothly (landscape and portrait)', () => {
  // Each story checks its own cinematics: tests/<story>-camera.test.mjs (tests/helpers/story-checks.mjs).
  for (const scale of [1, PORTRAIT_SCALE]) assertCameraClear(DEFAULT_INTRO, seaFloorHeight, 21, scale);
});

test('scene 2 follows the story: down onto the wreck, then the spoon, the mirror, the music box and her wondering face', () => {
  const L = TREASURE_LAYOUT;
  const spot = name => [Math.sin(L[name].a) * L[name].r, 0, Math.cos(L[name].a) * L[name].r];
  const intro = createStoryIntro(TREASURE_INTRO);
  intro.play();
  const near = (point, [x, , z], limit) => Math.hypot(point[0] - x, point[2] - z) < limit;
  const start = intro.apply(pose).position;
  assert.ok(start[1] > 9 && near(start, [L.wreck.x, 0, L.wreck.z], 3), 'starts above the wreck');
  const visits = [];
  for (let frame = 0; frame <= 10 * 60; frame++) {
    const { position } = intro.apply(pose);
    for (const name of ['spoon', 'mirror', 'musicBox']) if (!visits.includes(name) && near(position, spot(name), 2.8)) visits.push(name);
    intro.update(1 / 60);
  }
  assert.deepEqual(visits, ['spoon', 'mirror', 'musicBox'], 'treasures in the order the text names them');
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 3 follows the story: from the starry sky to her first look at the surface, then the ship and the laughing prince', () => {
  const L = BIRTHDAY_LAYOUT;
  const intro = createStoryIntro(BIRTHDAY_INTRO);
  assert.equal(intro.duration, 10);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 18, 'starts high in the night sky');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 10 * 60; frame++) {
    const { position, target } = intro.apply(pose);
    if (!order.includes('mermaid') && near(position, L.hero.x, L.hero.z, 3.5) && position[1] < 3) order.push('mermaid');
    if (!order.includes('ship') && near(target, L.ship.x, L.ship.z, 1.5)) order.push('ship');
    if (!order.includes('prince') && near(position, L.ship.x, L.ship.z + .6, 3.6) && position[1] < 4) order.push('prince');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['mermaid', 'ship', 'prince']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 4 follows the story: the storm clouds, the ship, the prince falling into the sea, then the Little Mermaid carrying him', () => {
  const L = STORM_LAYOUT;
  const intro = createStoryIntro(STORM_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 11, 'starts up among the clouds');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { position, target } = intro.apply(pose);
    if (frame > 60 && !order.includes('ship') && near(target, L.ship.x, L.ship.z, 1.6) && position[1] < 5) order.push('ship');
    if (order.includes('ship') && !order.includes('fall') && near(target, SPLASH.x, SPLASH.z, 1)) order.push('fall');
    if (order.includes('fall') && !order.includes('carry') && frame > 9 * 60 && position[1] < 3.5) order.push('carry');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['ship', 'fall', 'carry']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 10 follows the story: the sunrise, the sisters saying goodbye, the foam rising, her appearing among the clouds, then the clouds and spirits', () => {
  const intro = createStoryIntro(AIR_INTRO);
  assert.equal(intro.duration, 14);
  intro.play();
  assert.ok(intro.apply(pose).position[1] < 3, 'starts low over the sea, facing the sunrise');
  run(intro, 2.6);
  const sister = AIR_LAYOUT.sisters[0];
  assert.ok(dist(intro.apply(pose).target, [sister.x, 1, sister.z]) < .5, 'her sisters');
  run(intro, 2);
  assert.ok(dist(intro.apply(pose).target, [AIR_LAYOUT.foam.x, .5, AIR_LAYOUT.foam.z]) < .5, 'the foam');
  run(intro, 6);
  const face = intro.apply(pose);
  assert.ok(face.position[1] > AIR_LAYOUT.hero.y + 1, 'up among the clouds');
  assert.ok(dist(face.target, [AIR_LAYOUT.hero.x, AIR_LAYOUT.hero.y + 1.4, AIR_LAYOUT.hero.z]) < .5, 'the daughter of the air');
  run(intro, 3.5);
  assert.deepEqual(intro.apply(pose), pose);
});

test('a tap or drag hurries the cinematic to a smooth finish; replay restarts it', () => {
  const intro = createStoryIntro(UNDER_THE_SEA_INTRO);
  intro.play();
  run(intro, 1);
  intro.hurry();
  run(intro, .3);
  assert.equal(intro.active, true);
  run(intro, .35);
  assert.equal(intro.active, false);
  intro.play();
  assert.equal(intro.active, true);
});

test('cinematic data is validated', () => {
  assert.throws(() => validateIntro({ duration: 3, keys: [] }));
  assert.throws(() => validateIntro({ duration: 3, keys: [{ t: 4, look: [0, 0, 0], angle: 0, distance: 1, height: 1 }] }));
  assert.throws(() => validateIntro({ ...DEFAULT_INTRO, endAngle: 1 }), /2π/);
});

test('scene 5 follows the story: over the morning sea, the prince brought ashore, the chapel, the kind girl, then the Little Mermaid behind the rock', () => {
  const L = BEACH_LAYOUT;
  const intro = createStoryIntro(BEACH_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 10, 'starts high over the sea');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { target, position } = intro.apply(pose);
    if (!order.includes('shallows') && near(target, 3.4, L.prince.z, .6) && position[1] < 3) order.push('shallows');
    if (order.includes('shallows') && !order.includes('chapel') && target[0] < -6) order.push('chapel');
    if (order.includes('chapel') && !order.includes('girl') && near(target, -4.5, 3.4, .6)) order.push('girl');
    if (order.includes('girl') && !order.includes('mermaid') && frame > 9.6 * 60 && Math.hypot(position[0] - L.hero.x, position[2] - L.hero.z) < 2.5) order.push('mermaid');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['shallows', 'chapel', 'girl', 'mermaid']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 6 follows the story: the sisters swimming in, toward the palace, its balcony, then the Little Mermaid thinking of the prince', () => {
  const L = PALACE_LAYOUT;
  const intro = createStoryIntro(PALACE_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 9, 'starts high in the dusk sky');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { position, target } = intro.apply(pose);
    if (!order.includes('swim') && position[0] > 9 && position[1] < 3) order.push('swim'); // low behind them, out at sea
    if (order.includes('swim') && !order.includes('balcony') && near(target, BALCONY[0], BALCONY[2], 1)) order.push('balcony');
    if (order.includes('balcony') && !order.includes('mermaid') && near(position, L.hero.x, L.hero.z, 3.5) && position[1] < 3) order.push('mermaid');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['swim', 'balcony', 'mermaid']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 7 follows the story: in through the cave entrance with the Little Mermaid, the sea witch, the cauldron, her singing, the potion, then her face as she says yes', () => {
  const L = WITCH_LAYOUT;
  const intro = createStoryIntro(WITCH_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { target } = intro.apply(pose);
    const last = order[order.length - 1];
    if (last !== 'gate' && !order.length && near(target, -2.4, -7.6, .4)) order.push('gate');
    if (last !== 'witch' && near(target, L.witch.x + .6, L.witch.z - .3, .4)) order.push('witch');
    if (last !== 'cauldron' && near(target, L.cauldron.x, L.cauldron.z, .4)) order.push('cauldron');
    if (last !== 'mermaid' && near(target, L.hero.x, L.hero.z, .4)) order.push('mermaid');
    if (last !== 'potion' && near(target, L.potion.x, L.potion.z, .4)) order.push('potion');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['gate', 'witch', 'cauldron', 'mermaid', 'potion', 'mermaid']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 8 follows the story: the palace, her waking on the path, the prince coming, the walk into the garden, then her dancing', () => {
  const L = GARDEN_LAYOUT;
  const intro = createStoryIntro(GARDEN_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 10, 'starts high, looking at the palace');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { target } = intro.apply(pose);
    const last = order[order.length - 1];
    if (!order.length && near(target, WAKE.x, WAKE.z, .3) && target[1] < .6) order.push('wake');
    if (last === 'wake' && near(target, (WAKE.x - .7) / 2, (WAKE.z - 5.5) / 2, .3)) order.push('prince');
    if (last === 'prince' && near(target, L.hero.x, L.hero.z, .3) && target[1] > 1.4) order.push('dance');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['wake', 'prince', 'dance']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('scene 9 follows the story: the ship of lanterns, the girl coming up on deck, the prince knowing her, their dance, then the Little Mermaid at the rail', () => {
  const L = PARTY_LAYOUT;
  const intro = createStoryIntro(PARTY_INTRO);
  assert.equal(intro.duration, 12);
  intro.play();
  assert.ok(intro.apply(pose).position[1] > 10, 'starts high in the starry sky');
  const order = [];
  const near = (p, x, z, limit) => Math.hypot(p[0] - x, p[2] - z) < limit;
  for (let frame = 0; frame <= 12 * 60; frame++) {
    const { target } = intro.apply(pose);
    const last = order[order.length - 1];
    if (!order.length && near(target, L.couple.x + 2.4, L.couple.z + .8, .3)) order.push('girl');
    if (last !== 'couple' && near(target, L.couple.x, L.couple.z, .3)) order.push('couple');
    if (last !== 'mermaid' && near(target, L.hero.x, L.hero.z, .3)) order.push('mermaid');
    intro.update(1 / 60);
  }
  assert.deepEqual(order, ['girl', 'couple', 'mermaid']);
  assert.deepEqual(intro.apply(pose), pose);
});

test('a moment with world angles can circle all the way round, turning the short way between keys', () => {
  const plan = { duration: 6, fromPose: true, absolute: true, keys: [1, 2, 3, 4, 5].map((t, i) => ({ t, look: [0, 1, 0], angle: i * 1.5, distance: 8, height: 2 })) };
  const orbit = createSceneOrbit(pose);
  const intro = createStoryIntro(plan);
  intro.play();
  let last = intro.apply(orbit.pose()).position, fastest = 0;
  for (let frame = 0; frame <= plan.duration * 60; frame++) {
    const { position } = intro.apply(orbit.pose());
    fastest = Math.max(fastest, dist(position, last));
    last = position;
    intro.update(1 / 60);
  }
  assert.ok(fastest < .45, `camera moves ${fastest.toFixed(2)} per frame`);
  close(intro.apply(orbit.pose()).position, orbit.pose().position, 'ends on the normal pose');
});
