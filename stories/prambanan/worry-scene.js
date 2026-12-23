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
import { createSetGround, worryTint } from './ground.js';
import { createPalacePerson } from './characters.js';
import { metadata } from './metadata.js';
import { createDistantTemples } from './midnight-scene.js';
import { addForest, createWoodenHouse } from './village.js';

// Scene 6: the porch of a village house late at night. Rara steps out with the lamp
// light behind her and looks across the fields: far away, temple after temple appears.
// Her hand goes to her cheek, worried; then her eyes light up: she has an idea.
export const WORRY_STEPS = Object.freeze({ out: [.2, 2.2], watch: [2.4, 5.4], worry: [5.6, 8], idea: [8.2, 9.9], settle: 10.8 });
const S = WORRY_STEPS;
export const WORRY_LAYOUT = Object.freeze({
  house: { x: 0, z: -2.1, scale: 1.1 },
  porch: { x: 0, z: -.2, width: 3.8, depth: 1.5, top: .38 },
  rara: { from: [-.2, 0, -.75], to: [.95, 0, -.05], watch: Math.PI / 2 },
  lamp: { x: -1.1, z: -.85 },
  cat: { x: 1.35, z: .3 },
  drum: { x: -1.7, z: .3 },
});
const L = WORRY_LAYOUT;
const step = createPathMover([L.rara.from, [.35, 0, -.35], L.rara.to]);
// The temples across the fields, in the order they appear.
const far = Array.from({ length: 54 }, (_, i) => {
  const row = i % 3, column = Math.floor(i / 3);
  return [27 + row * 7 + 1.3 * Math.sin(i * 1.7), -26 + column * 3.1 + row * 1.2, 5.4 + .6 * ((i * 7) % 4) + row * .5];
}).sort((a, b) => Math.abs(a[1] + 1) - Math.abs(b[1] + 1));
const neighbours = [[-6.8, -3.2, .95, .5, 1], [-4.2, -8.6, 1.02, .2, 0], [3.6, -8.9, .92, -.1, 1], [-8.4, 4.6, 1, 1.6, 0], [-2.8, 9.2, .97, 2.9, 1]];
export const WORRY_POSE = {
  position: [3.6, 1.75, 2.9], target: [.6, 1.6, -.4],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
export const WORRY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Rara steps out onto the porch.
    { t: 0, look: [.3, 1.6, -.4], angle: .7, distance: 3.8, height: .35 },
    // Over her shoulder: the temples appear across the fields, one after another.
    { t: 2.4, look: [4, 1.9, -.2], angle: -1.45, distance: 4.8, height: .15 },
    { t: 5, look: [4.4, 2, -.2], angle: -1.47, distance: 5.4, height: .15 },
    // Her face: worried, then the idea.
    { t: 6.2, look: [.95, 1.88, -.05], angle: 1.25, distance: 2.2, height: .05 },
    { t: 9.8, look: [.95, 1.9, -.05], angle: 1.15, distance: 2.4, height: .08 },
  ],
});
// Rara's story tap: worried, then the idea again, close on her face.
export const IDEA_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [.95, 1.88, -.05], angle: 1.25, distance: 2.3, height: .05 },
    { t: 3.8, look: [.95, 1.9, -.05], angle: 1.15, distance: 2.4, height: .08 },
  ],
});
export function worryGround(x, z) {
  const { house, porch } = L;
  if (Math.abs(x - house.x) < 1.75 * house.scale && Math.abs(z - house.z) < 1.25 * house.scale) return 3.1 * house.scale;
  for (const [cx, cz, scale] of neighbours) if (Math.hypot(x - cx, z - cz) < 2.3 * scale) return 3 * scale;
  if (Math.abs(x - porch.x) < porch.width / 2 && Math.abs(z - porch.z) < porch.depth / 2) return porch.top + .2;
  return .12;
}

function createPorch(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit;
  const { porch } = L;
  const wood = matte(0x7a5338), plank = [matte(0x9a6c49), matte(0x8b5f40)];
  const deck = addGroup(THREE, scene, 'Village porch', porch.x, 0, porch.z);
  for (const x of [-1.7, 0, 1.7]) for (const z of [-.6, .6]) mesh(box, wood, x, porch.top / 2, z, .14, porch.top, .14, deck);
  for (let i = 0; i < 10; i++) mesh(box, plank[i % 2], -porch.width / 2 + .19 + i * .38, porch.top - .03, 0, .36, .06, porch.depth, deck);
  // Steps down on the right, a rail on the left, and roof posts at the front.
  for (let i = 0; i < 2; i++) mesh(box, plank[i], porch.width / 2 + .25 + i * .3, porch.top * (1 - (i + 1) / 3), 0, .32, .06, 1, deck);
  for (const x of [-1.8, 1.8]) mesh(box, wood, x, porch.top + 1.1, .7, .12, 2.2, .12, deck);
  mesh(box, wood, -1.85, porch.top + .5, 0, .08, .08, 1.5, deck);
  for (let i = 0; i < 4; i++) mesh(box, wood, -1.85, porch.top + .25, -.6 + i * .4, .06, .5, .06, deck);
  mesh(box, matte(0x985541), 0, porch.top + 2.3, .35, porch.width + .6, .1, 1.2, deck).rotation.x = -.18;
  // A woven mat and a water jar.
  mesh(box, matte(0xc9a56a), -.7, porch.top + .01, .1, 1, .02, .7, deck);
  mesh(round, matte(0x9a5a3c), 1.5, porch.top + .25, -.45, .22, .25, .22, deck);
  return deck;
}

function createLamp(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit;
  const lamp = addGroup(THREE, scene, 'Oil lamp post', L.lamp.x, L.porch.top, L.lamp.z);
  mesh(box, matte(0x6a4a36), 0, .75, 0, .09, 1.5, .09, lamp);
  mesh(box, matte(0x6a4a36), .12, 1.48, 0, .3, .05, .05, lamp);
  mesh(round, matte(0x8a5a3a), .25, 1.4, 0, .1, .07, .1, lamp);
  const flame = addGroup(THREE, lamp, 'Lamp flame', .25, 1.5, 0);
  mesh(new THREE.ConeGeometry(.06, .2, 7), new THREE.MeshBasicMaterial({ color: 0xffc457 }), 0, .06, 0, 1, 1, 1, flame);
  const glow = mesh(round, new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .2, depthWrite: false }), 0, .06, 0, .16, .16, .16, flame);
  glow.name = 'Lamp glow';
  return { lamp, flame, glow };
}

function createCat(THREE, scene, kit) {
  const { mesh, matte, round, facet } = kit;
  const cat = addGroup(THREE, scene, 'Porch cat', L.cat.x, L.porch.top, L.cat.z, .9);
  const fur = matte(0xd9a066), cream = matte(0xf1dcb5), dark = matte(0x2c2522);
  const body = addGroup(THREE, cat, 'Cat body');
  mesh(round, fur, 0, .18, 0, .17, .15, .3, body);
  const head = addGroup(THREE, body, 'Cat head', 0, .32, .26);
  mesh(round, fur, 0, 0, 0, .14, .12, .12, head);
  mesh(round, cream, 0, -.03, .08, .07, .05, .05, head);
  for (const side of [-1, 1]) {
    mesh(facet, fur, side * .08, .11, 0, .05, .08, .03, head);
    mesh(round, dark, side * .05, .02, .11, .02, .025, .01, head);
  }
  const tail = addGroup(THREE, body, 'Cat tail', 0, .2, -.28);
  mesh(round, fur, 0, .12, -.05, .035, .16, .035, tail);
  return { cat, body, head, tail };
}

function createDrum(THREE, scene, kit) {
  const { mesh, matte, box } = kit;
  const stand = addGroup(THREE, scene, 'Kentongan stand', L.drum.x, L.porch.top, L.drum.z);
  mesh(box, matte(0x6a4a36), 0, .9, 0, .08, 1.8, .08, stand);
  const drum = addGroup(THREE, stand, 'Kentongan', .14, 1.55, 0);
  mesh(new THREE.CylinderGeometry(.09, .09, .7, 9), matte(0xc49a5c), 0, -.35, 0, 1, 1, 1, drum);
  mesh(box, matte(0x3f2d24), 0, -.35, .085, .03, .45, .02, drum);
  return { stand, drum };
}

export function createWorryScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'worry'),
    renderScene: scene, ...WORRY_POSE, intro: WORRY_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0x222c49, fogColor: 0x2f3a5a, fog: [24, 70],
    hemisphere: [0xb6c4ea, 0x5d6a86, 1.6],
    sun: { color: 0xc9d6ff, intensity: 1.1, position: [8, 10, 4] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const land = addGroup(THREE, scene, 'Village fields at night');
  // One patterned floor: packed earth before the porch, rice-field strips with dikes to the east.
  createSetGround(THREE, land, { size: 120, tint: worryTint(L) });
  createWoodenHouse(THREE, scene, kit, L.house.x, L.house.z, L.house.scale, 0, 0);
  for (const house of neighbours) createWoodenHouse(THREE, scene, kit, ...house);
  addForest(THREE, scene, kit).position.z = -6;
  createPorch(THREE, scene, kit);
  const { lamp, flame, glow } = createLamp(THREE, scene, kit);
  const cat = createCat(THREE, scene, kit);
  const kentongan = createDrum(THREE, scene, kit);
  mesh(round, new THREE.MeshBasicMaterial({ color: 0xfff1c9, fog: false }), 30, 20, -38, 1.8, 1.8, 1.8, land);
  // Lit windows of the house behind her.
  const windowLight = new THREE.MeshBasicMaterial({ color: 0xf3c06a });
  for (const x of [-.96, .96]) mesh(box, windowLight, x * L.house.scale, 1.145 * L.house.scale, L.house.z + 1.085 * L.house.scale, .5 * L.house.scale, .45 * L.house.scale, .02, land);
  // The temples across the fields appear one after another.
  const temples = createDistantTemples(THREE, scene, kit, [], [far.slice(0, 18), far.slice(18, 36), far.slice(36)]);
  const batches = [];
  temples.traverse(node => { if (node.isInstancedMesh) batches.push({ node, total: node.count }); });
  // Bats that loop over the roof on a tap.
  const bats = addGroup(THREE, scene, 'Night bats', 0, 4.4, -1.6);
  const batWings = Array.from({ length: 3 }, (_, i) => {
    const bat = addGroup(THREE, bats, 'Bat', 0, 0, 0);
    mesh(round, matte(0x2a2730), 0, 0, 0, .1, .08, .12, bat);
    const wings = [-1, 1].map(side => {
      const pivot = addGroup(THREE, bat, 'Bat wing', side * .05, 0, 0);
      mesh(box, matte(0x34303b), side * .18, 0, 0, .32, .02, .16, pivot);
      return pivot;
    });
    return { bat, wings, phase: i * 2.1 };
  });

  const start = step.progress(0);
  const rara = createPalacePerson(THREE, scene, kit, 'rara', start.position[0], start.position[2], start.yaw, sound, { animateFace: true });
  rara.object.position.y = L.porch.top;

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const again = createActionClock(IDEA_REPLAY.duration);
  const flare = createActionClock(2.2), stretch = createActionClock(2.4), knock = createActionClock(2), loop = createActionClock(2.6);
  const storyTap = createStoryTap({
    plan: IDEA_REPLAY,
    ready: () => clock.settled && !again.active,
    playing: () => again.active,
    start() { again.start(); sound('dusk'); },
    react() { rara.onTap(); },
  });
  let heading = start.yaw, idle = 0, flicker = 0, flap = 0, circle = 0;

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), replay = again.update(dt);
    if (!reducedMotion()) {
      if (clock.passed(S.watch[0] + .4)) sound('stoneLift');
      if (clock.passed(S.worry[0])) sound('dusk');
      if (clock.passed(S.idea[0])) sound('condition');
    }
    // Rara steps out and turns to the fields.
    const place = step.progress(smooth(span(t, S.out)));
    rara.object.position.set(place.position[0], L.porch.top, place.position[2]);
    const facing = clock.settled || t > S.out[1] - .3 ? L.rara.watch : place.yaw;
    heading = clock.settled ? facing : turnToward(heading, facing, dt, 2.6);
    rara.object.rotation.y = heading;
    const worry = Math.max(clock.settled ? 0 : hold(t, [S.worry[0], S.idea[0] + .2], .6), replay < 0 ? 0 : hold(replay, [.4, 2.4], .5));
    const idea = Math.max(clock.settled ? 0 : hold(t, [S.idea[0], S.settle - .3], .45), replay < 0 ? 0 : hold(replay, [2.6, 4.4], .45));
    rara.pose(dt, { walk: hold(t, [S.out[0], S.out[1] - .2], .3), cheek: worry, bow: .2 * worry, think: idea, lookUp: .4 * idea,
      expression: idea > .3 ? 'smile' : worry > .3 ? 'sad' : undefined });
    // The far temples appear one by one while she watches.
    const shown = clock.settled ? 1 : .15 + .85 * smooth(span(t, S.watch));
    for (const { node, total } of batches) node.count = Math.max(1, Math.round(total * shown));
    // The lamp flickers; a tap makes it flare.
    const big = flare.update(dt);
    flicker += dt * 9;
    const flame2 = .9 + .12 * Math.sin(flicker) + .06 * Math.sin(flicker * 1.7) + .5 * (big < 0 ? 0 : hold(big, [0, 1.6], .5));
    flame.scale.set(1, flame2, 1);
    glow.material.opacity = .12 + .1 * flame2;
    // The cat stretches and swishes its tail.
    const s = stretch.update(dt), reach = s < 0 ? 0 : hold(s, [0, 1.8], .5);
    cat.body.rotation.x = -.3 * reach;
    cat.head.rotation.x = -.35 * reach;
    cat.tail.rotation.z = .4 * Math.sin(idle * 1.5) + .4 * reach;
    // The kentongan swings when knocked.
    const k = knock.update(dt);
    kentongan.drum.rotation.z = k < 0 ? 0 : .3 * Math.sin(k * 5) * hold(k, [0, 1.4], .5);
    // Bats loop over the roof.
    const l = loop.update(dt), fly = l < 0 ? 0 : hold(l, [0, 2], .5);
    circle += dt * (.4 + .8 * fly);
    flap += dt * 12;
    bats.position.y = 4.4 + 1.2 * fly;
    batWings.forEach(({ bat, wings, phase }) => {
      const a = circle + phase;
      bat.position.set(Math.cos(a) * (1.6 + fly), .3 * Math.sin(a * 2), Math.sin(a) * (1.2 + fly));
      bat.rotation.y = -a;
      wings.forEach((wing, j) => { wing.rotation.z = (j ? 1 : -1) * .6 * Math.sin(flap + phase); });
    });
  }

  function reset() {
    idle = 0; flicker = 0; flap = 0; circle = 0;
    heading = start.yaw;
    for (const action of [clock, again, flare, stretch, knock, loop, storyTap]) action.reset();
    rara.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    update, reset, music: MUSIC.worry,
    tapTargets: [
      { ...rara, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'oil-lamp', object: lamp, hit: createHitBox(THREE, lamp, { y: 1.4, radius: .45 }), onTap() { if (!flare.active) flare.start(); sound('fireflies'); } },
      { id: 'porch-cat', object: cat.cat, hit: createHitBox(THREE, cat.cat, { y: .2, radius: .45 }), onTap() { if (!stretch.active) stretch.start(); sound('mouseNibble'); } },
      { id: 'kentongan', object: kentongan.stand, hit: createHitBox(THREE, kentongan.stand, { y: 1.2, radius: .45 }), onTap() { if (!knock.active) knock.start(); sound('guardCount'); } },
      { id: 'night-bats', object: bats, hit: createHitBox(THREE, bats, { radius: 1.6 }), onTap() { if (!loop.active) loop.start(); sound('owl'); } },
    ].map(toTapTarget),
  });
}
