import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPainter } from '../../core/painter.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createHomeFilm, HOME_FILM as F } from './happy-home-watch.js';
import { BEAN_PATCH, createBeanStump } from './beanstalk.js';
import { createCow, createPerson } from './characters.js';
import { createFarmSet } from './farm.js';
import { createWateringBed, reactiveProp } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { FARM_CLOSE_UPS, farmGround } from './farm-scene.js';
import { FIELD_LAYOUT } from './falling-beanstalk-scene.js';
import { createGoldenEggs } from './golden-eggs.js';
import { createGrowthSky } from './growth-sky.js';
import { addGoldenEggShape, createGoldenHen } from './kitchen-treasures.js';
import { metadata } from './metadata.js';
import { createLead } from './outdoor-cast.js';

// The yard of scene 9 on a bright new morning: the stump is still there, the vine is gone.
export const HOME_LAYOUT = Object.freeze({
  jack: { x: 1.8, z: 1.4, yaw: .12 },
  mother: { x: .75, z: .35, yaw: .32 },
  cow: { x: -1.35, z: .1, yaw: -1.32 },
  nest: { x: -.55, z: 2.95 },
  table: { x: 4, z: .1 },
  post: { x: 4.75, z: -1.7 },
});
const L = HOME_LAYOUT, PAIL = FIELD_LAYOUT.pail;
// Where they stand in the film: by the nest, at the pail, and in each other's arms.
const BY_NEST = { jack: { x: .35, z: 2.5, yaw: -.75 }, mother: { x: -.35, z: 1.95, yaw: .75 } }, AT_PAIL = { x: -2.05, z: 1.55, yaw: 1.45 };
const HUG = { jack: { x: 1.36, z: .72, yaw: -1.5 }, mother: { x: .78, z: .55, yaw: 1.15 } };
const JACK_IN = createPathMover([[2.35, 0, 7.6], [1.6, 0, 4.3], [1.4, 0, 2.8], [L.jack.x, 0, L.jack.z]]);
const COW_IN = createPathMover([[2.8, 0, 9.4], [1.65, 0, 5.4], [.85, 0, 3.1], [.05, 0, 1.3], [-.65, 0, .3], [L.cow.x, 0, L.cow.z]]);

// What happens when, in the film's own seconds (happy-home-watch.js).
export const HOME_STEPS = Object.freeze({
  lay: F.egg + 2.2, jack: [F.home + .2, F.wave - .6], cow: [F.home + .5, F.cow + 5.2], greet: [F.wave + .2, F.wave + 4.6], moo: F.moo + .5, letGo: F.cow - .5,
  milk: [F.milk + .8, F.milk + 4], hug: [F.hug + .3, F.table], party: F.party + .5, cheer: [F.party + .4, F.party + 4.6], dance: F.dance + .2, settle: F.end,
});
const S = HOME_STEPS;
export const HOME_POSE = { position: [2.1, 4.2, 11.1], target: [.8, 1.25, -.1] };
// The story tap on Jack (every other tap): he dances with Mother, and the cow nods along.
export const DANCE_STEPS = Object.freeze({ dance: [.2, 4.8], jackSpin: [1.3, 3.1], motherSpin: [2.5, 4.3], end: 5.4 });
export const DANCE_LOOK = {
  duration: 5.9, fromPose: true, absolute: true,
  keys: [
    { t: 1.7, look: [1.2, 1.25, .7], angle: .3, distance: 6.2, height: 1.7 },
    { t: 3.9, look: [1.2, 1.25, .7], angle: -.15, distance: 6, height: 1.6 },
  ],
};

const closeUp = (look, angle, distance, height) => closeUpPlan({ look, angle, distance, height, arrive: 1.4, back: 1.5 });
export const HOME_CLOSE_UPS = Object.freeze({
  'golden-hen': closeUp([-.55, .7, 2.95], .15, 3.4, 1.7), 'bean-sprout': closeUp([1.95, .6, -.98], .1, 3.6, 1.5),
  'party-table': closeUp([4, .95, .1], -.2, 3.6, 1.3), pail: closeUp([-1.25, .5, 1.38], .2, 3.4, 1.4),
});
const NEAR_FARM = ['apple-basket', 'chicken-feeder', 'chickens', 'well', 'watering-can'];

/** What the camera must clear at (x, z): the farm of scene 9, the party table and the bunting. */
export function homeGround(x, z) {
  if (Math.abs(x - L.table.x) < 1 && Math.abs(z - L.table.z) < .7) return 1.4;
  if (x > .2 && x < 5 && Math.abs(z + 1.6) < .4) return 3;
  return farmGround(x, z, FIELD_LAYOUT);
}

/** The pail's milk rises while the cow is milked; a tap makes it splash. */
function createMilk(THREE, { mesh, matte, round }, pail) {
  const cream = matte(0xfffaee), root = pail.object;
  const milk = mesh(new THREE.CylinderGeometry(.22, .2, .03, 12), cream, 0, .05, 0, 1, 1, 1, root.getObjectByName('Pail tilt'));
  milk.name = 'Fresh milk';
  const drops = Array.from({ length: 7 }, (_, i) => {
    const drop = addGroup(THREE, root, 'Milk drop');
    mesh(round, cream, 0, 0, 0, .04 + .008 * (i % 3), .055, .04, drop);
    drop.visible = false;
    return drop;
  });
  return {
    fill(amount) { milk.visible = amount > .01; milk.position.y = .06 + .23 * amount; milk.scale.set(.82 + .18 * amount, 1, .82 + .18 * amount); },
    splash(t) {
      drops.forEach((drop, i) => {
        const p = span(t, [.04 + i * .05, .48 + i * .05]), a = i * 2.4;
        drop.visible = p > 0 && p < 1;
        drop.position.set(Math.cos(a) * (.08 + .3 * p), .48 + 2 * p * (1 - p) - .3 * p, Math.sin(a) * (.08 + .3 * p));
      });
    },
  };
}

function createNest(THREE, scene, { box, round }) {
  const nest = addGroup(THREE, scene, 'Hen’s straw nest', L.nest.x, 0, L.nest.z), paint = createPainter(THREE), STRAW = [0xd9b45f, 0xe8c97c, 0xbf9447, 0xf1da98];
  paint.add(new THREE.CylinderGeometry(.6, .7, .12, 14), STRAW[2], { at: [0, .06, 0] }).add(new THREE.TorusGeometry(.6, .1, 7, 18), STRAW[0], { at: [0, .14, 0], turn: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 44; i++) { const a = i * 2.4, r = .5 + .2 * hash2(i, 1); paint.add(box, STRAW[i % 4], { at: [Math.sin(a) * r, .1 + .13 * hash2(i, 2), Math.cos(a) * r], turn: [.25 * (hash2(i, 3) - .5), a + .6 * (hash2(i, 4) - .5), .5 * (hash2(i, 5) - .5)], scale: [.42, .024, .026] }); }
  for (let k = 0; k < 5; k++) { const a = k * 1.3 + .8; paint.add(round, [0xf7b8c6, 0xffffff, 0xf6cf5a][k % 3], { at: [Math.sin(a) * .74, .12, Math.cos(a) * .74], scale: [.06, .04, .06] }).add(round, 0xf0b24e, { at: [Math.sin(a) * .74, .15, Math.cos(a) * .74], scale: [.025, .02, .025] }); }
  paint.mesh('Woven straw', nest, { flatShading: true });
}

/** The old stump in its patch with one new sprout. Tap: the sprout stretches tall, waves, and tucks itself in again. */
function createSprout(THREE, scene, { mesh, matte, round }, sound, sparkles) {
  const patch = addGroup(THREE, scene, 'Old bean patch', BEAN_PATCH.x, 0, BEAN_PATCH.z);
  mesh(round, matte(0x906343), 0, .008, 0, .87, .12, .66, patch);
  createBeanStump(THREE, patch);
  const root = addGroup(THREE, scene, 'Little bean sprout', BEAN_PATCH.x - .3, .06, BEAN_PATCH.z + .82);
  const green = matte(0x86b84a), light = matte(0xb0cf66);
  mesh(round, matte(0x906343), 0, 0, 0, .3, .09, .26, root);
  const stem = addGroup(THREE, root, 'Sprout stem');
  mesh(new THREE.CylinderGeometry(.03, .045, .4, 7), green, 0, .2, 0, 1, 1, 1, stem);
  const crown = addGroup(THREE, root, 'Sprout leaves', 0, .4, 0);
  mesh(round, light, 0, .04, 0, .075, .1, .07, crown);
  const leaves = [-1, 1].map(side => {
    const leaf = addGroup(THREE, crown, 'Sprout leaf', side * .03, 0, 0);
    mesh(round, side < 0 ? green : light, side * .17, .04, 0, .19, .035, .1, leaf);
    return leaf;
  });
  const top = new THREE.Vector3();
  const pose = (grow, sway) => {
    stem.scale.set(1 + .5 * grow, 1 + 2.2 * grow, 1 + .5 * grow);
    crown.position.set(.1 * sway, .4 + .88 * grow, 0);
    crown.scale.setScalar(1 + .9 * grow);
    stem.rotation.z = -.08 * sway;
    leaves.forEach((leaf, i) => { leaf.rotation.z = (i ? 1 : -1) * (.38 - .2 * grow) + .25 * sway; });
  };
  return reactiveProp('bean-sprout', root, createHitBox(THREE, root, { radius: .45, y: .35 }), () => {
    sound('sproutPop');
    sparkles.emit(crown.getWorldPosition(top), { amount: 10, spread: .5, speed: .7, size: .08, life: 1.3, tint: 0xc9e88a });
  }, (_lift, t) => { const grow = hold(t, [.02, .72], .24); pose(grow, grow * Math.sin(t * 15)); }, () => pose(0, 0));
}

/** Bunting from the cottage to a post, and along its eaves. */
function createBunting(THREE, scene, { mesh, matte, box }, sound) {
  const root = addGroup(THREE, scene, 'Party bunting');
  const wood = matte(0x85553e), cord = matte(0xf3e6c8);
  mesh(new THREE.CylinderGeometry(.06, .08, 2.76, 9), wood, L.post.x, 1.38, L.post.z, 1, 1, 1, root);
  mesh(new THREE.IcosahedronGeometry(1, 1), matte(0xe4b33c), L.post.x, 2.84, L.post.z, .13, .13, .13, root);
  for (let k = 0; k < 9; k++) mesh(new THREE.TorusGeometry(.078, .016, 5, 12), matte(k % 2 ? 0xf6ead2 : 0xe0675c), L.post.x, .35 + k * .28, L.post.z, 1, 1, 1, root).rotation.x = Math.PI / 2 - .3;
  const colors = [0xe0675c, 0xf0bd4f, 0x5fa8a5, 0x9a79aa, 0x86b84a].map(matte);
  const pennant = new THREE.ConeGeometry(.17, .34, 3).rotateX(Math.PI).scale(1, 1, .16);
  const from = new THREE.Vector3(), to = new THREE.Vector3(), here = new THREE.Vector3(), next = new THREE.Vector3();
  const flags = [];
  for (const [a, b, sag, n] of [
    [[.42, 2.45, -1.42], [L.post.x, 2.7, L.post.z], .42, 11], [[-3.78, 2.42, -1.36], [.38, 2.42, -1.36], .2, 10],
  ]) {
    const at = (k, out) => { out.lerpVectors(from.set(...a), to.set(...b), k).y -= sag * 4 * k * (1 - k); return out; };
    for (let i = 0; i < n; i++) {
      at(i / n, here);
      at((i + 1) / n, next);
      const length = here.distanceTo(next), slope = Math.asin((next.y - here.y) / length), yaw = Math.atan2(here.z - next.z, next.x - here.x);
      here.lerp(next, .5);
      const link = addGroup(THREE, root, 'Bunting link', here.x, here.y, here.z, yaw);
      mesh(box, cord, 0, 0, 0, length + .02, .022, .022, link).rotation.z = slope;
      const flag = addGroup(THREE, link, 'Bunting flag');
      mesh(pennant, colors[i % colors.length], 0, -.17, 0, 1, 1, 1, flag);
      flags.push(flag);
    }
  }
  let flutter = 0, breeze = 0;
  const tap = reactiveProp('bunting', root, undefined, () => sound('bunting'), lift => { flutter = lift; }, () => { flutter = 0; });
  return {
    ...tap,
    update(dt) {
      tap.update(dt);
      breeze += dt * 3.1;
      flags.forEach((flag, i) => { flag.rotation.x = .1 * Math.sin(breeze - i * .55) + .75 * flutter * Math.sin(breeze * 2.4 - i * .7); });
    },
    reset() { tap.reset(); breeze = 0; },
  };
}

/** A small table with a pie, a milk jug and three cups. Tap: the cups hop in turn and the pie steams. */
function createPartyTable(THREE, scene, { mesh, matte, box, round }, sound, sparkles) {
  const root = addGroup(THREE, scene, 'Party table', L.table.x, 0, L.table.z, -.12);
  const WOOD = 0x9a6a48, CLOTH = 0xf6ead2, RED = 0xd4675a, paint = createPainter(THREE), jar = (points, seg = 16) => new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  for (let k = -2; k <= 2; k++) paint.add(box, pickTone([WOOD, 0xad7b56], hash2(k, 7)), { at: [0, .7, k * .172], scale: [1.64, .07, .165] });
  for (const x of [-.68, .68]) for (const z of [-.32, .32]) paint.add(new THREE.CylinderGeometry(.05, .04, .68, 8), WOOD, { at: [x, .34, z] });
  for (let i = -6; i <= 6; i++) for (let k = -4; k <= 4; k++) paint.add(box, (i + k) % 2 ? RED : CLOTH, { at: [i * .104, .745, k * .104], scale: [.104, .02, .104] });
  for (const side of [-1, 1]) for (let i = -6; i <= 6; i++) paint.add(box, i % 2 ? RED : CLOTH, { at: [i * .104, .65 - .02 * Math.cos(i * 1.6), side * .475], turn: [side * .08, 0, 0], scale: [.104, .2, .018] });
  // A milk jug, a bowl of apples and a loaf.
  paint.add(jar([[0, 0], [.1, 0], [.14, .1], [.11, .22], [.08, .28], [.1, .33], [.085, .33]]), 0x7fa9bb, { at: [.22, .76, -.22] }).add(new THREE.TorusGeometry(.07, .018, 6, 12), 0x7fa9bb, { at: [.36, .92, -.22] }).add(new THREE.CylinderGeometry(.075, .075, .01, 12), 0xfffaee, { at: [.22, 1.06, -.22] });
  paint.add(jar([[0, 0], [.1, 0], [.18, .09], [.2, .12]]), 0xc98d5c, { at: [.55, .76, -.18] });
  for (let k = 0; k < 5; k++) paint.add(round, k % 2 ? 0xd94f4a : 0xe7a13f, { at: [.55 + Math.sin(k * 1.4) * .09, .88 + (k === 4 ? .07 : 0), -.18 + Math.cos(k * 1.4) * .09], scale: [.065, .06, .065] });
  paint.add(round, 0xc98b47, { at: [-.6, .82, .24], turn: [0, .5, 0], scale: [.17, .09, .1] }); for (const k of [-1, 0, 1]) paint.add(box, 0xf0cf94, { at: [-.6 + k * .07, .9 - Math.abs(k) * .012, .24 - k * .035], turn: [0, .2, 0], scale: [.02, .012, .11] });
  paint.mesh('Table and treats', root, { flatShading: true });
  const pie = addGroup(THREE, root, 'Warm bean pie', -.3, .77, -.1), crust = createPainter(THREE);
  crust.add(new THREE.CylinderGeometry(.27, .21, .1, 18), 0xb7a48e, { at: [0, .05, 0] }).add(round, 0xd59b52, { at: [0, .1, 0], scale: [.25, .085, .25] });
  for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; crust.add(round, k % 2 ? 0xe4b06a : 0xcf9148, { at: [Math.sin(a) * .25, .11, Math.cos(a) * .25], scale: [.05, .035, .05] }); }
  for (const turn of [0, Math.PI / 2]) for (const k of [-1, 0, 1]) crust.add(box, 0xf0c27a, { at: [turn ? k * .09 : 0, .178 - Math.abs(k) * .018, turn ? 0 : k * .09], turn: [0, turn, 0], scale: [.36 - Math.abs(k) * .06, .018, .035] });
  crust.mesh('Pie', pie, { flatShading: true });
  const cups = [0xe0a04f, 0x5fa8a5, 0xd4675a].map((color, i) => {
    const cup = addGroup(THREE, root, 'Hopping cup', .18 + i * .22, .77, .16 + .06 * (i % 2));
    createPainter(THREE).add(jar([[0, 0], [.055, 0], [.078, .14], [.066, .14], [.05, .03]], 12), color, {}).add(new THREE.TorusGeometry(.035, .01, 5, 10), color, { at: [.085, .075, 0] }).add(new THREE.CylinderGeometry(.064, .06, .01, 12), 0xfffaee, { at: [0, .115, 0] }).mesh('Cup', cup, { flatShading: true });
    return cup;
  });
  const steam = new THREE.Vector3();
  return reactiveProp('party-table', root, createHitBox(THREE, root, { radius: .72, y: .8 }), () => {
    sound('apples');
    sparkles.emit(pie.getWorldPosition(steam).setY(1.15), { amount: 9, spread: .3, speed: .5, size: .08, life: 1.5, tint: 0xfff3dc });
  }, (_lift, t) => cups.forEach((cup, i) => { cup.position.y = .77 + .3 * hold(t, [.06 + i * .13, .22 + i * .13], .17); }),
  () => cups.forEach(cup => { cup.position.y = .77; }));
}

const CONFETTI = [0xf0bd4f, 0xe0675c, 0x5fa8a5, 0xc696c8, 0xfff1c9];

export function createHappyHomeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(({ id }) => id === 'happy-home'), ...HOME_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xffe6c6, fog: [26, 118], fogColor: 0xf4e2c6, hemisphere: [0xf4f0ea, 0xa59c70, 1.5],
    sun: { color: 0xffdca4, intensity: 2.1, position: [6, 11, 7] },
  });
  createGrowthSky(THREE, scene, lights)(1, 1); // a bright new morning
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 90, name: 'Party confetti' });
  const context = { THREE, scene, kit, sound, sparkles };
  const farm = createFarmSet(context, FIELD_LAYOUT);
  const milk = createMilk(THREE, kit, farm.pail);
  createNest(THREE, scene, kit);
  const pail = reactiveProp('pail', farm.pail.object, farm.pail.hit, () => sound('milkPour'), (_lift, t) => milk.splash(t), () => milk.splash(1));
  const props = [pail, farm.cottage, farm.tree, ...createFarmProps(context, FIELD_LAYOUT), createWateringBed(context, FIELD_LAYOUT.watering),
    createSprout(THREE, scene, kit, sound, sparkles), createBunting(THREE, scene, kit, sound), createPartyTable(THREE, scene, kit, sound, sparkles)];
  const jack = createPerson(context, 'jack', L.jack);
  const mother = createPerson(context, 'mother', L.mother);
  const cow = createCow(context, L.cow);
  const lead = createLead(THREE, scene, kit), rope = scene.getObjectByName('Cow lead rope');
  const { hen, henTap, flap } = createGoldenHen(THREE, scene, kit, sound, { x: L.nest.x, y: .14, z: L.nest.z });
  hen.rotation.y = .5;
  // Three eggs fit round the hen on the front of the nest.
  const eggs = createGoldenEggs(context, [[-.16, .4, 3.3], [-.55, .4, 3.46], [-.95, .4, 3.28]]);
  // The egg he carries off to fetch the cow.
  const fare = addGroup(THREE, jack.palm, 'Egg for the cow', 0, .1, .03);
  fare.scale.setScalar(.62);
  addGoldenEggShape(kit, fare);
  const laid = scene.getObjectByName('Laid golden egg');

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const closeUps = createCloseUps(), dance = createActionClock(DANCE_STEPS.end), laying = createActionClock(.6);
  const danceTap = createStoryTap({ plan: DANCE_LOOK, ready: () => clock.settled && !dance.active && !jack.busy && !mother.busy && !closeUps.active,
    playing: () => dance.active, start() { dance.start(); closeUps.block(DANCE_LOOK.duration); sound('party'); }, react: jack.onTap });
  const henTarget = { ...henTap, onTap() { henTap.onTap(); if (clock.settled) laying.start(); } };
  const cowTarget = { ...cow, onTap() { cow.onTap(); if (clock.settled) pail.onTap(); } };
  const point = new THREE.Vector3();
  const confetti = () => CONFETTI.forEach((tint, i) => sparkles.emit(point.set(-.6 + i * .9, 2.5 + .3 * (i % 2), .5),
    { amount: 9, sphere: 1.3, size: .1, life: 1.7, tint }));
  // The story, played by the film (happy-home-watch.js); at rest the party is on.
  let filmAt = 0, was = 0, now = 0, shot = 0, time = 0;
  const passed = step => (film.playing ? was < step && now >= step : clock.passed(step));
  const cue = (step, act) => { if (clock.active && passed(step)) act(); };
  const layEgg = () => eggs.lay(point.set(L.nest.x, .52, L.nest.z + .1));
  let jackYaw = 0, cowYaw = 0, motherYaw = 0, beat = 0;

  const part = (t, range) => Math.max(0, Math.min(1, span(t, range)));
  const even = (t, range) => .35 * smooth(span(t, range)) + .65 * part(t, range);

  /** The story at `t` seconds; `cut` is true on the first frame of a shot. */
  function poseStory(t, dt, cut) {
    const planning = t < F.home, hugging = t >= F.hug && t < F.table, milking = t >= F.milk && t < F.hug;
    const jackIn = JACK_IN.progress(even(t, S.jack)), cowIn = COW_IN.progress(even(t, S.cow));
    const boy = planning ? BY_NEST.jack : hugging ? HUG.jack : { x: jackIn.position[0], z: jackIn.position[2], yaw: t < S.jack[1] - .4 ? jackIn.yaw : t < F.hug ? -.75 : L.jack.yaw };
    const mum = planning ? BY_NEST.mother : hugging ? HUG.mother : milking ? AT_PAIL : { ...L.mother, yaw: t < F.cow ? .75 : t < F.milk ? -.5 : L.mother.yaw };
    const cowHeading = t < S.cow[1] - .5 ? cowIn.yaw : L.cow.yaw;
    if (cut) { jackYaw = boy.yaw; motherYaw = mum.yaw; cowYaw = cowHeading; }
    jackYaw = turnToward(jackYaw, boy.yaw, dt, 3.2);
    motherYaw = turnToward(motherYaw, mum.yaw, dt, 2.6);
    cowYaw = turnToward(cowYaw, cowHeading, dt, 2);
    const hug = between(t, ...S.hug, 1), cheer = between(t, ...S.cheer, .6), bye = between(t, F.happy + .8, F.end + 1, .8);
    Object.assign(jack.travel, { weight: 1, x: boy.x, z: boy.z, yaw: jackYaw, walk: .85 * between(t, ...S.jack, .5), lead: .78 * between(t, F.home - 1, S.letGo + .2, .5),
      show: between(t, F.plan + .2, F.home, .6), talk: between(t, F.plan + .6, F.plan + 4, .4), joy: 1, cheer, hug, wave: between(t, F.wave + .6, F.wave + 3.6, .6) + bye,
      look: .45 * between(t, F.plan + .8, F.home, .8) + .5 * hug, gaze: 0 });
    Object.assign(mother.travel, { weight: 1, x: mum.x, z: mum.z, yaw: motherYaw, wave: between(t, ...S.greet, .7) + bye, joy: 1, cheer: .9 * cheer, hug, look: -.6 * hug, gaze: .5 * hug + .7 * between(t, F.milk, F.hug, .6),
      gasp: .6 * between(t, F.plan + 1.2, F.plan + 3.4, .5), nod: between(t, F.plan + 3.8, F.plan + 5.8, .5), crouch: .28 * hug + .5 * (milking ? 1 : 0), reach: milking ? .7 + .2 * Math.sin(t * 5) : 0, offer: .5 * between(t, F.table + .4, F.table + 4.5, .8) });
    Object.assign(cow.travel, { weight: 1, x: cowIn.position[0], z: cowIn.position[2], yaw: cowYaw, walk: .8 * between(t, ...S.cow, .5), pat: .6 * between(t, F.milk + .5, F.hug, .8) + .5 * cheer });
    jack.object.position.y = mother.object.position.y = 0;
    laid.visible = laid.visible && t < F.plan; // it paid for the cow
    fare.visible = t >= F.plan && t < F.home;
  }

  /** The dance at `t` seconds of `DANCE_STEPS` (negative: they stand at rest). */
  function poseDance(t, dt) {
    const D = DANCE_STEPS, dancing = t < 0 ? 0 : hold(t, D.dance, .6);
    const spin = window => (t < 0 ? 0 : 2 * Math.PI * smooth(span(t, window)));
    beat = dancing > 0 ? beat + dt * 7.2 : 0;
    jackYaw = turnToward(jackYaw, L.jack.yaw, dt, 4);
    motherYaw = turnToward(motherYaw, L.mother.yaw, dt, 3);
    for (const actor of [jack, mother, cow]) resetTravel(actor.travel);
    Object.assign(jack.travel, { weight: 1, ...L.jack, yaw: jackYaw + spin(D.jackSpin), walk: .8 * dancing, wave: dancing * .8, offer: .7 * dancing, joy: 1 });
    Object.assign(mother.travel, { weight: 1, ...L.mother, yaw: motherYaw - spin(D.motherSpin), walk: .55 * dancing, wave: .7 * dancing, toss: .5 * dancing, joy: 1 });
    Object.assign(cow.travel, { weight: 1, ...L.cow, walk: 0, pat: dancing * (.5 + .5 * Math.sin(beat)) });
    jack.object.position.y = .16 * dancing * Math.sin(beat / 2) ** 2;
    mother.object.position.y = .08 * dancing * Math.cos(beat / 2) ** 2;
  }

  function update(dt) {
    was = now;
    time += dt;
    const t = film.playing ? (now = filmAt) : clock.update(dt), played = dance.update(dt);
    cue(S.lay, () => { henTap.onTap(); layEgg(); });
    cue(S.jack[0] + .3, () => sound('steps'));
    cue(S.moo, () => sound('moo'));
    cue(S.letGo, () => sound('rope'));
    for (const at of [0, 1.7, 3.3]) cue(S.milk[0] + at, () => pail.onTap());
    cue(S.party, () => { sound('party'); confetti(); });
    cue(S.party + 2.4, confetti);
    cue(F.happy + 1, confetti);
    fare.visible = false;
    if (clock.active) {
      const shots = film.shots.filter(({ at }) => at <= t).length, swinging = t >= S.dance && t < F.happy;
      if (swinging) poseDance(t - S.dance, dt); else poseStory(t, dt, shots !== shot);
      shot = shots;
      for (const at of [DANCE_STEPS.jackSpin[0], DANCE_STEPS.motherSpin[1]]) cue(S.dance + at, confetti);
    } else {
      eggs.show();
      poseDance(played, dt);
      if (dance.passed(DANCE_STEPS.jackSpin[0]) || dance.passed(DANCE_STEPS.motherSpin[1])) confetti();
    }
    closeUps.update(dt);
    milk.fill(smooth(span(t, S.milk)));
    for (const actor of [jack, mother, cow]) actor.update(dt);
    rope.visible = clock.active && t < S.letGo && t >= F.home;
    if (rope.visible) lead.update(jack.hand, jack.hand, cow.lead, 0);
    laying.update(dt);
    if (laying.passed(.5)) layEgg();
    eggs.update(dt);
    henTap.update(dt);
    for (const prop of props) prop.update(dt);
    flap(time, clock.active ? .8 * between(t, S.lay - .5, S.lay + 1.6, .4) + .8 * between(t, S.party, F.happy, .6) * (.5 + .5 * Math.sin(t * 1.7)) : 0);
    sparkles.update(dt);
    shadows?.update(dt);
  }

  function rewind(still) {
    filmAt = was = now = shot = time = 0;
    closeUps.reset(); shadows?.reset();
    for (const thing of [clock, dance, laying, danceTap, eggs, henTap, jack, mother, cow, ...props]) thing.reset();
    sparkles.clear();
    beat = 0;
    jackYaw = still ? L.jack.yaw : BY_NEST.jack.yaw;
    cowYaw = still ? L.cow.yaw : COW_IN.progress(0).yaw;
    motherYaw = still ? L.mother.yaw : BY_NEST.mother.yaw;
  }

  const film = createHomeFilm({
    at: seconds => { filmAt = seconds; },
    start() { rewind(false); update(0); },
  });

  function reset() {
    film.reset();
    rewind(true);
    clock.update(S.settle);
    update(0);
  }

  let shadows = null;
  reset();
  mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [.9, .6], half: 8.6, height: .6, intensity: .5 });
  const near = prop => {
    const plan = HOME_CLOSE_UPS[prop.id] ?? (NEAR_FARM.includes(prop.id) ? FARM_CLOSE_UPS[prop.id] : null);
    if (!plan) return prop;
    const { cinematic, onTap } = closeUps.target(plan, prop.onTap);
    return { ...prop, onTap, cinematic: () => (film.playing || dance.active ? null : cinematic()) };
  };
  return Object.assign(template.complete({
    tapTargets: [{ ...jack, onTap: danceTap.onTap, cinematic: () => (film.playing ? null : danceTap.cinematic()) }, mother, cowTarget, near(henTarget), ...props.map(near)].map(toTapTarget),
    update, reset, music: MUSIC.happyHome,
  }), { watch: film });
}
