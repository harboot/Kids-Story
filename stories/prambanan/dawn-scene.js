import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createSetGround, dawnTint } from './ground.js';
import { createPalacePerson } from './characters.js';
import { addMountainFlanks } from './landscape.js';
import { metadata } from './metadata.js';
import { addForest, createRiceYard, createWoodenHouse, riceYard, riceYardHouse } from './village.js';

// Scene 7: the village rice yard before dawn. The women pound rice in the lesung,
// straw fires blaze at the eastern edge of the fields so the sky glows orange, and
// the rooster hops onto his basket and crows. No temples here.
export const DAWN_STEPS = Object.freeze({ pound: [.5, 4.4], fire: [3.6, 7.4], crow: [7.6, 9.8], settle: 10.8 });
const S = DAWN_STEPS;
const { x: rx, z: rz } = riceYard;
export const DAWN_LAYOUT = Object.freeze({
  pounders: [['weaver', rx - .75, rz - .78, .35], ['seller', rx + .75, rz - .78, -.35]],
  rara: { x: rx + 2.1, z: rz + .55, yaw: -1.2 },
  fire: { x: rx + 7.5, z: rz - 3.4 },
  coop: { x: rx - 2.5, z: rz + 1.1 },
  houses: [riceYardHouse, [rx - 6.2, rz - 1.4, .95, .9, 1], [rx - 2.6, rz - 6.4, 1.02, .1, 0], [rx + 5, rz + 10, .93, 2.9, 1], [rx - 9.5, rz + 9.5, 1, 2.2, 0]],
});
const L = DAWN_LAYOUT;
export const DAWN_POSE = {
  position: [rx + 1.1, 1.7, rz + 4.6], target: [rx + .2, 1.15, rz - .2],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
export const DAWN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The women pound rice: thump, thump.
    { t: 0, look: [rx, 1.1, rz - .6], angle: .3, distance: 4, height: .45 },
    { t: 2.8, look: [rx, 1.05, rz - .6], angle: .15, distance: 3.6, height: .4 },
    // Past the yard to the straw fires and the glowing sky.
    { t: 4.6, look: [L.fire.x, 1.6, L.fire.z], angle: -1.03, distance: 8.6, height: .3 },
    { t: 6.8, look: [L.fire.x, 2.4, L.fire.z], angle: -1.0, distance: 8.8, height: .1 },
    // The rooster crows on his basket.
    { t: 8, look: [L.coop.x, 1.25, L.coop.z], angle: .55, distance: 2.3, height: .25 },
    { t: 9.8, look: [L.coop.x, 1.25, L.coop.z], angle: .5, distance: 2.5, height: .25 },
  ],
});
// Rara's story tap: the fires flare again and the rooster crows.
export const GLOW_REPLAY = Object.freeze({
  duration: 5.4, fromPose: true, absolute: true,
  keys: [
    { t: 1.3, look: [L.fire.x, 2, L.fire.z], angle: -1.0, distance: 8.8, height: .2 },
    { t: 2.9, look: [L.fire.x, 2, L.fire.z], angle: -1.0, distance: 8.8, height: .2 },
    { t: 4, look: [L.coop.x, 1.25, L.coop.z], angle: .5, distance: 2.5, height: .25 },
  ],
});
export function dawnGround(x, z) {
  for (const [cx, cz, scale] of L.houses) if (Math.hypot(x - cx, z - cz) < 2.4 * scale) return 3 * scale;
  if (Math.hypot(x - L.fire.x, z - L.fire.z) < 2.2) return 3;
  return .12;
}

function createStrawFires(THREE, scene, kit) {
  const { mesh, matte, round } = kit;
  const field = addGroup(THREE, scene, 'Straw fires at the field edge', L.fire.x, 0, L.fire.z);
  const straw = matte(0xd4b366), charred = matte(0x5a4a3a);
  const gold = new THREE.MeshBasicMaterial({ color: 0xff7a2f }), core = new THREE.MeshBasicMaterial({ color: 0xffd25a });
  const flameShape = new THREE.ConeGeometry(.3, 1, 7);
  const piles = [[0, 0], [1.3, .8], [-1.2, .6], [.4, -1.3]].map(([x, z], i) => {
    mesh(new THREE.ConeGeometry(.6, .8, 8), i % 2 ? straw : charred, x, .4, z, 1, 1, 1, field);
    const flame = addGroup(THREE, field, 'Straw flame', x, .6, z, i * .7);
    mesh(flameShape, gold, 0, .5, 0, 1, 1, 1, flame);
    mesh(flameShape, core, 0, .35, .05, .55, .7, .55, flame);
    return flame;
  });
  const glow = mesh(round, new THREE.MeshBasicMaterial({ color: 0xffa24a, transparent: true, opacity: 0, depthWrite: false, fog: false }), 0, .9, 0, 2.6, 2, 2.6, field);
  glow.name = 'Fire glow';
  const smokeMaterial = new THREE.MeshLambertMaterial({ color: 0x9c8a86, transparent: true, opacity: .35, depthWrite: false });
  const smoke = Array.from({ length: 6 }, (_, i) => {
    const puff = mesh(round, smokeMaterial, 0, 0, 0, .5, .5, .5, field);
    puff.name = 'Fire smoke';
    puff.userData.phase = i / 6;
    return puff;
  });
  return { field, piles, glow, smoke };
}

function createRooster(THREE, scene, kit) {
  const { mesh, matte, round, facet } = kit;
  const coop = addGroup(THREE, scene, 'Woven chicken shelter', L.coop.x, 0, L.coop.z);
  const wicker = matte(0xbca16a);
  for (let i = 0; i < 7; i++) mesh(new THREE.TorusGeometry(.46 - i * .052, .019, 4, 12), wicker, 0, .06 + i * .078, 0, 1, 1, 1, coop).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) {
    const ribs = addGroup(THREE, coop, 'Bamboo basket ribs', 0, 0, 0, i * Math.PI / 4);
    mesh(kit.box, wicker, .303, .302, 0, .026, .622, .032, ribs).rotation.z = .53;
  }
  const bird = addGroup(THREE, scene, 'Dawn rooster', L.coop.x + .75, 0, L.coop.z + .2, .5);
  const body = addGroup(THREE, bird, 'Rooster body');
  const russet = matte(0xb16045), crest = matte(0xc44d46), beak = matte(0xe7b258), plumage = matte(0x456e63), shade = matte(0x5d4340);
  body.scale.setScalar(1.2);
  mesh(round, russet, 0, .37, 0, .226, .223, .269, body);
  mesh(round, russet, 0, .57, .152, .122, .171, .123, body);
  mesh(facet, beak, 0, .594, .299, .058, .04, .078, body);
  for (let i = 0; i < 3; i++) {
    mesh(round, crest, 0, .73 + .02 * (i % 2), .101 + i * .058, .034, .064, .027, body);
    mesh(facet, plumage, -.08 + i * .08, .475 + i * .026, -.236 - i * .025, .065, .184, .088, body).rotation.x = -.48;
  }
  for (const side of [-1, 1]) {
    mesh(round, shade, side * .072, .628, .241, .022, .025, .018, body);
    mesh(kit.box, beak, side * .085, .114, .039, .044, .226, .039, body);
  }
  return { coop, bird, body };
}

export function createDawnScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'false-dawn'),
    renderScene: scene, ...DAWN_POSE, intro: DAWN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x2c3550, fogColor: 0x3a425c, fog: [16, 60],
    hemisphere: [0xc0cdea, 0x6f6c7a, 1.6],
    sun: { color: 0xffc087, intensity: 1.15, position: [10, 4, -6] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const sky = scene.background.clone(), glowSky = new THREE.Color(0xd9906a);
  const fog = scene.fog.color.clone(), glowFog = new THREE.Color(0xb98479);
  const land = addGroup(THREE, scene, 'Village before dawn');
  // One patterned floor: the packed rice yard, the field strips and scorched ground by the fires.
  createSetGround(THREE, land, { size: 100, tint: dawnTint(L, riceYard) });
  addForest(THREE, scene, kit).position.set(rx, 0, rz - 6);
  addMountainFlanks(THREE, scene, kit);
  for (const house of L.houses) createWoodenHouse(THREE, scene, kit, ...house);
  const { trough, pestles } = createRiceYard(THREE, scene, kit);
  const fires = createStrawFires(THREE, scene, kit);
  const rooster = createRooster(THREE, scene, kit);
  const pounders = L.pounders.map(([id, x, z, yaw]) => createPalacePerson(THREE, scene, kit, id, x, z, yaw, sound, { animateFace: true }));
  const rara = createPalacePerson(THREE, scene, kit, 'rara', L.rara.x, L.rara.z, L.rara.yaw, sound, { animateFace: true });

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const again = createActionClock(GLOW_REPLAY.duration), pound = createActionClock(3.25), crow = createActionClock(2.25);
  const storyTap = createStoryTap({
    plan: GLOW_REPLAY,
    ready: () => clock.settled && !again.active,
    playing: () => again.active,
    start() { again.start(); sound('spiritsLeave'); },
    react() { rara.onTap(); },
  });
  let idle = 0, flicker = 0, beatPhase = 0, crowPhase = 0;

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), replay = again.update(dt), banging = pound.update(dt), calling = crow.update(dt);
    if (!reducedMotion()) {
      if (clock.passed(S.pound[0])) sound('lesung');
      if (clock.passed(S.fire[0] + .4)) sound('spiritsLeave');
      if (clock.passed(S.crow[0] + .5)) sound('roosterDawn');
    }
    if (again.passed(3.8)) sound('roosterDawn');
    // Thump, thump: the pestles rise and fall in turn.
    const beat = Math.max(clock.settled ? 0 : hold(t, S.pound, .5), banging < 0 ? 0 : hold(banging, [0, 2.8], .42));
    beatPhase += dt * 9.8;
    pestles.forEach((pestle, i) => {
      const thrust = beat * (.5 + .5 * Math.sin(beatPhase + i * Math.PI));
      pestle.position.y = .86 + .49 * thrust;
      pounders[i].pose(dt, { gesture: beat * (.43 + .39 * thrust), bow: .24 * beat * (1 - thrust), expression: 'smile' });
    });
    // Rara points to the fields; the straw fires blaze and the sky glows.
    rara.pose(dt, { point: .9 * hold(t, [S.fire[0] - .8, S.fire[1] - 1.5], .6), gesture: .5 * hold(t, [.6, 2.6], .5),
      talking: t > .8 && t < 2.4, expression: 'smile' });
    const blaze = Math.max(clock.settled ? 1 : smooth(span(t, S.fire)), 0) + (replay < 0 ? 0 : .5 * hold(replay, [.6, 3.2], .6));
    flicker += dt * 8;
    fires.piles.forEach((flame, i) => {
      flame.visible = blaze > .02;
      flame.scale.set(.5 + 1.1 * blaze, (.4 + 1.8 * blaze) * (1 + .15 * Math.sin(flicker + i * 1.3)), .5 + 1.1 * blaze);
    });
    fires.glow.material.opacity = .12 * Math.min(1, blaze);
    fires.smoke.forEach(puff => {
      const k = (idle * .18 + puff.userData.phase) % 1;
      puff.visible = blaze > .05;
      puff.position.set(.6 * k, 1 + 4 * k, -.4 * k);
      puff.scale.setScalar((.3 + .9 * k) * Math.min(1, blaze));
    });
    const glow = Math.min(1, blaze);
    scene.background.copy(sky).lerp(glowSky, glow);
    scene.fog.color.copy(fog).lerp(glowFog, glow);
    lights.sun.intensity = 1.15 + .6 * glow;
    lights.hemisphere.intensity = 1.6 + .15 * glow;
    // The rooster hops onto the basket and crows.
    const hop = clock.settled ? 1 : smooth(span(t, [S.crow[0], S.crow[0] + .6]));
    rooster.bird.position.set(L.coop.x + .75 * (1 - hop), .62 * hop + .25 * Math.sin(Math.PI * Math.min(1, hop)), L.coop.z + .2 * (1 - hop));
    const call = Math.max(clock.settled ? 0 : hold(t, [S.crow[0] + .5, S.crow[1]], .35), calling < 0 ? 0 : hold(calling, [0, 1.62], .31),
      replay < 0 ? 0 : hold(replay, [3.8, 5.2], .35));
    crowPhase += dt * 7;
    rooster.body.position.y = .12 * call * Math.sin(crowPhase) ** 2;
    rooster.body.rotation.x = -.43 * call;
  }

  function reset() {
    idle = 0; flicker = 0; beatPhase = 0; crowPhase = 0;
    for (const action of [clock, again, pound, crow, storyTap]) action.reset();
    for (const actor of [rara, ...pounders]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    update, reset, music: MUSIC.falseDawn,
    tapTargets: [
      { ...rara, cinematic: storyTap.cinematic, onTap: storyTap.onTap }, ...pounders,
      { id: 'lesung', object: trough, hit: createHitBox(THREE, trough, { y: .61, radius: .87 }),
        onTap() { if (!pound.active) pound.start(); sound('lesung'); } },
      { id: 'dawn-rooster', object: rooster.bird, hit: createHitBox(THREE, rooster.bird, { y: .5, radius: .55 }),
        onTap() { if (!crow.active) crow.start(); sound('roosterDawn'); } },
    ].map(toTapTarget),
  });
}
