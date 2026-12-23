import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createBackgroundVillager, createPalacePerson } from './characters.js';
import { createDeer } from './deer.js';
import { createGamelan } from './gamelan.js';
import { createGarden, gardenAir, gardenGround, moveGarden } from './garden.js';
import { morningTint } from './ground.js';
import { addMountainFlanks } from './landscape.js';
import { metadata } from './metadata.js';
import { createPendopo } from './temple.js';

// Scene 1: the palace garden on a bright morning. Rara feeds a deer from her hand (her
// face), then dances with her two attendants while the gamelan plays. Drums sound:
// beyond the open gate Prince Bandung's procession is coming, and Rara looks round.
// The camera stands on one spot and turns in place.
export const MORNING_STEPS = Object.freeze({ feed: [.1, 3], cross: [3, 4.3], dance: [4.2, 7.9], arrive: [6.4, 10.4], notice: [8, 10.7], settle: 11.2 });
const S = MORNING_STEPS;
export const MORNING_GARDEN = Object.freeze({
  pool: { x: 4.5, z: -2.1, width: 3.6, depth: 2.4 },
  gate: { x: 1.1, z: -5.6, gap: 2.4 },
  peacock: { x: 3.3, z: 1.1, yaw: -.9 },
  bush: { x: 3.4, z: -4.2 },
  trees: [[-6.6, -3.9, 3.4], [7.4, -3.9, 3.5], [-6.9, 3, 3.2], [6.8, 2.6, 3.3], [-4.8, 8.4, 3.4], [5.6, 8.6, 3.1]],
  lamps: [[-2.9, 3], [2.7, 3], [-.8, -4], [2.4, -2.6]],
  floor: { x: -.2, z: .1, radius: 2.7 },
});
export const MORNING_LAYOUT = Object.freeze({
  rara: { feed: [-1.45, 0, .55], dance: [-.5, 0, .4], yaw: .12 },
  attendant: { x: -2, z: -.75, yaw: .35 },
  dancer: { x: 1.65, z: -.35, yaw: -.25 },
  stag: { x: -3.19, z: .4, yaw: Math.PI / 2 },
  doe: { x: -4.7, z: -.5, yaw: .7 },
  gamelan: { x: -3.7, z: -3, yaw: .65 },
  procession: { x: 1.1, from: -19, to: -7.7 },
  halls: [[-7.5, -12.5], [1, 14]],
});
const L = MORNING_LAYOUT, G = MORNING_GARDEN;
const crossing = createPathMover([L.rara.feed, L.rara.dance]);
export const MORNING_POSE = {
  position: [.1, 1.65, 5], target: [-.1, 1.2, 0],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
export const MORNING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Rara feeds the deer from her hand.
    { t: 0, look: [-2.1, 1.2, .5], angle: .4, distance: 3.4, height: .4 },
    { t: 2.6, look: [-1.8, 1.32, .5], angle: .2, distance: 2.6, height: .15 },
    // She dances with her attendants; the gamelan plays behind them.
    { t: 4.9, look: [-.4, 1.15, 0], angle: .15, distance: 4.4, height: .45 },
    { t: 7.2, look: [-.45, 1.3, .2], angle: -.2, distance: 3.5, height: .2 },
    // Over Rara's shoulder: the procession comes to the gate.
    { t: 9, look: [1, 1.5, -5.6], angle: .02, distance: 8.6, height: .95 },
    { t: 10.2, look: [1, 1.5, -5.8], angle: .02, distance: 8.2, height: .8 },
  ],
});
// Rara's story tap: everyone dances again.
export const DANCE_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [-.45, 1.25, .1], angle: .15, distance: 3.9, height: .3 },
    { t: 3.8, look: [-.45, 1.3, .2], angle: -.15, distance: 3.6, height: .2 },
  ],
});
export function morningGround(x, z) {
  for (const [hx, hz] of L.halls) if (Math.abs(x - hx) < 3.08 && Math.abs(z - hz) < 2.15) return 4.43;
  if (Math.hypot(x - L.gamelan.x, z - L.gamelan.z) < 1.9) return 1.75;
  return gardenGround(x, z, G);
}

/** Bandung between his bearers, a gold parasol and two banners; the whole group moves along z. */
function createProcession(THREE, scene, kit, sound) {
  const { mesh, matte, round } = kit;
  const root = addGroup(THREE, scene, 'Royal procession', L.procession.x, 0, L.procession.from);
  const prince = createPalacePerson(THREE, root, kit, 'bandung', 0, .35, 0, sound);
  const bearers = [['guard', -.72, -.5], ['porter', .72, -.5]].map(([id, x, z]) => createBackgroundVillager(THREE, root, kit, id, x, z, 0, sound));
  const pole = matte(0x6d4a36), gold = matte(0xe0b050);
  const poleShape = new THREE.CylinderGeometry(.025, .03, 1, 6);
  const banners = bearers.map(({ object }, i) => {
    mesh(poleShape, pole, .2, 1.45, .16, 1, 2.5, 1, object);
    mesh(round, gold, .2, 2.74, .16, .06, .09, .06, object);
    const flag = addGroup(THREE, object, 'Procession banner', .2, 2.6, .16);
    const cloth = matte(i ? 0x355756 : 0xa8443c);
    for (let k = 0; k < 4; k++) mesh(kit.box, k === 3 ? gold : cloth, (i ? 1 : -1) * .2, -.14 - k * .24, 0, .36 - k * .05, .24, .025, flag);
    return flag;
  });
  const parasol = addGroup(THREE, root, 'Golden parasol', 0, 0, -.25);
  mesh(poleShape, pole, 0, 1.3, 0, 1, 2.6, 1, parasol);
  mesh(new THREE.ConeGeometry(.62, .34, 10), gold, 0, 2.62, 0, 1, 1, 1, parasol);
  mesh(new THREE.CylinderGeometry(.62, .62, .07, 10), matte(0xa8443c), 0, 2.43, 0, 1, 1, 1, parasol);
  return { root, prince, bearers, banners, parasol, hit: createHitBox(THREE, root, { radius: 1.1, y: 1.4 }) };
}

function addFlowerBeds(THREE, scene, kit) {
  const { mesh, matte, round, facet } = kit;
  const beds = addGroup(THREE, scene, 'Morning flower beds');
  const leaves = [0x5f8f48, 0x6c9d50].map(matte), petals = [0xe87f9a, 0xf5d06a, 0xf8f1e0, 0xb48ad0].map(matte);
  const spots = [[-3.5, 3.6], [2.9, 4.1], [-5.4, 1.4], [5.2, .9], [-1.5, -4.4], [4.1, -5], [-5, -4.7], [6.2, -.2], [-2.4, 7], [3, 7.4]];
  spots.forEach(([x, z], i) => {
    for (let k = 0; k < 3; k++) mesh(round, leaves[(i + k) % 2], x + (k - 1) * .36, .17, z + .12 * Math.sin(i + k), .36, .24, .32, beds);
    for (let k = 0; k < 8; k++) {
      const a = k * 2.4 + i;
      mesh(facet, petals[(i + k) % 4], x + .55 * Math.cos(a), .34 + .05 * (k % 3), z + .28 * Math.sin(a), .085, .06, .085, beds);
    }
  });
}

export function createMorningScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'garden'),
    renderScene: scene, ...MORNING_POSE, intro: MORNING_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, facet } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xbfe2ec, fog: [24, 72], fogColor: 0xdcebdf,
    hemisphere: [0xf6f7e6, 0x96a878, 1.75],
    sun: { color: 0xfff0c6, intensity: 1.95, position: [-7, 9, 6] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const garden = createGarden(THREE, scene, kit, { layout: G, tint: morningTint(G) });
  addFlowerBeds(THREE, scene, kit);
  addMountainFlanks(THREE, scene, kit);
  for (const [x, z] of L.halls) createPendopo(THREE, scene, kit, x, z);

  const rara = createPalacePerson(THREE, scene, kit, 'rara', L.rara.feed[0], L.rara.feed[2], -Math.PI / 2, sound, { animateFace: true });
  const attendant = createPalacePerson(THREE, scene, kit, 'attendant', L.attendant.x, L.attendant.z, L.attendant.yaw, sound, { animateFace: true });
  const dancer = createPalacePerson(THREE, scene, kit, 'dancer', L.dancer.x, L.dancer.z, L.dancer.yaw, sound, { animateFace: true });
  const gamelan = createGamelan(THREE, scene, kit, L.gamelan);
  const seat = { x: L.gamelan.x - .5 * Math.sin(L.gamelan.yaw), z: L.gamelan.z - .5 * Math.cos(L.gamelan.yaw) };
  const musician = createPalacePerson(THREE, scene, kit, 'musician', seat.x, seat.z, L.gamelan.yaw, sound);
  const stag = createDeer(THREE, scene, kit, { id: 'garden-stag', name: 'Garden stag', ...L.stag, antlers: true, sound });
  const doe = createDeer(THREE, scene, kit, { id: 'garden-doe', name: 'Garden doe', ...L.doe, sound });
  const procession = createProcession(THREE, scene, kit, sound);
  // A bunch of leaves in Rara's hand, and a basket of fresh leaves for the doe.
  const leaf = [0x6fa04a, 0x86b45a].map(matte);
  const treat = addGroup(THREE, rara.joints.get('rightWrist'), 'Leaves in her hand', 0, -.12, .03);
  for (let i = 0; i < 5; i++) mesh(facet, leaf[i % 2], .05 * Math.cos(i * 1.3), -.02 - .015 * i, .05 * Math.sin(i * 1.3), .06, .03, .05, treat);
  const pile = addGroup(THREE, scene, 'Basket of fresh leaves', L.doe.x + 1.12 * Math.sin(L.doe.yaw), 0, L.doe.z + 1.12 * Math.cos(L.doe.yaw));
  for (let i = 0; i < 11; i++) mesh(facet, leaf[i % 2], .2 * Math.cos(i * 2.4), .3 + .025 * (i % 6), .2 * Math.sin(i * 2.4), .17, .1, .15, pile);
  mesh(new THREE.CylinderGeometry(.36, .27, .3, 10), matte(0xc49a5c), 0, .15, 0, 1, 1, 1, pile);

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const danceAgain = createActionClock(DANCE_REPLAY.duration), playing = createActionClock(2.6), salute = createActionClock(2.4);
  const leap = createActionClock(2.2), flutter = createActionClock(2.4), fan = createActionClock(2.6);
  const storyTap = createStoryTap({
    plan: DANCE_REPLAY,
    ready: () => clock.settled && !danceAgain.active,
    playing: () => danceAgain.active,
    start() { danceAgain.start(); sound('gamelan'); },
    react() { rara.onTap(); },
  });
  const air = gardenAir();
  let heading = -Math.PI / 2, idle = 0;

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = danceAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(S.feed[0] + .5)) sound('deer');
      if (clock.passed(S.dance[0])) sound('gamelan');
      if (clock.passed(S.notice[0] - .4)) sound('procession');
    }
    // Rara feeds the stag, crosses to the dance floor and dances once round.
    const feeding = settled ? 0 : hold(t, [S.feed[0] - .8, S.feed[1] - .3], .5);
    const dancing = Math.max(settled ? 0 : hold(t, S.dance, .6), again < 0 ? 0 : hold(again, [.5, 4.2], .6));
    const crossed = settled ? 1 : smooth(span(t, S.cross));
    rara.object.position.set(...crossing.progress(crossed).position);
    const noticing = settled ? 0 : hold(t, S.notice, .5);
    const turn = again >= 0 ? smooth(span(again, [1, 4.2])) : settled ? 0 : smooth(span(t, [S.dance[0] + .5, S.dance[1] - .2]));
    const facing = t < S.cross[0] - .1 && !settled ? -Math.PI / 2 : noticing > .05 && t < S.notice[1] - .3 ? 2.2 : L.rara.yaw;
    heading = turnToward(heading, facing, dt, 2.8);
    rara.object.rotation.y = heading + Math.PI * 2 * turn;
    rara.pose(dt, { feed: feeding, bow: .3 * feeding, walk: settled ? 0 : .7 * hold(t, [S.cross[0], S.cross[1] - .25], .25), dance: dancing,
      lookUp: .15 * noticing, expression: noticing > .4 ? 'surprised' : 'smile', talking: feeding > .8 && t > 1.2 });
    treat.scale.setScalar(Math.max(.001, settled ? 0 : 1 - smooth(span(t, [1.2, S.feed[1] - .2]))));
    attendant.pose(dt, { dance: dancing, look: -.7 * feeding + .5 * noticing, expression: 'smile' });
    dancer.pose(dt, { dance: dancing, look: -.6 * feeding, expression: 'smile' });
    // The stag eats from her hand, then looks about; the doe nibbles from the basket.
    stag.pose(dt, { reach: .62 * feeding, nibble: feeding });
    doe.pose(dt, { reach: 1.65 * (.5 + .5 * smooth(1.5 * Math.sin(idle * .5 + 1) + .5)), nibble: 1 });
    // The gamelan plays for the dance and on a tap.
    const tune = playing.update(dt), music = Math.max(dancing, tune < 0 ? 0 : hold(tune, [0, 2.1], .45));
    musician.pose(dt, { sit: 1, play: music });
    gamelan.update(dt, music);
    // The procession walks up to the gate and waits there.
    const coming = settled ? 1 : smooth(span(t, S.arrive)), marching = settled ? 0 : hold(t, [S.arrive[0], S.arrive[1] - .4], .4);
    const wave = salute.update(dt), greeting = wave < 0 ? 0 : hold(wave, [0, 1.7], .6);
    procession.root.position.z = L.procession.from + (L.procession.to - L.procession.from) * coming;
    procession.prince.pose(dt, { walk: marching, gesture: greeting });
    procession.bearers.forEach((bearer, i) => {
      bearer.pose(dt);
      bearer.object.position.y = .035 * marching * Math.abs(Math.sin(idle * 6 + i * 1.5));
    });
    procession.banners.forEach((flag, i) => { flag.rotation.y = (.18 + .3 * greeting) * Math.sin(idle * 2.4 + i); });
    procession.parasol.rotation.y = idle * .4;
    procession.parasol.position.y = .14 * greeting;
    moveGarden(garden, air, dt, { jump: leap.update(dt), burst: flutter.update(dt), show: fan.update(dt) }, G);
  }

  function reset() {
    idle = 0;
    heading = -Math.PI / 2;
    Object.assign(air, gardenAir());
    for (const action of [clock, danceAgain, playing, salute, leap, flutter, fan, storyTap, gamelan]) action.reset();
    for (const actor of [rara, attendant, dancer, musician, stag, doe, procession.prince, ...procession.bearers]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const play = () => { if (!playing.active) playing.start(); sound('gamelan'); };
  return template.complete({
    update, reset, music: MUSIC.garden,
    tapTargets: [
      { ...rara, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      attendant, dancer, stag, doe,
      { ...musician, onTap: play },
      { id: 'palace-gamelan', object: gamelan.root, hit: gamelan.hit, onTap: play },
      { id: 'royal-procession', object: procession.root, hit: procession.hit,
        onTap() { if (!salute.active) salute.start(); sound('procession'); } },
      { id: 'lotus-pool', object: garden.pool, hit: createHitBox(THREE, garden.pool, { radius: 1.2, y: .2 }),
        onTap() { if (!leap.active) leap.start(); sound('doves'); } },
      { id: 'garden-butterflies', object: garden.bush, hit: createHitBox(THREE, garden.bush, { radius: .9, y: .7 }),
        onTap() { if (!flutter.active) flutter.start(); sound('bambooTune'); } },
      { id: 'garden-peacock', object: garden.peacock.root, hit: createHitBox(THREE, garden.peacock.root, { radius: .7, y: .8 }),
        onTap() { if (!fan.active) fan.start(); sound('roosterStrut'); } },
    ].map(toTapTarget),
  });
}
