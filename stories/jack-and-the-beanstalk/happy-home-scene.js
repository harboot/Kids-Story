import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createHomeFilm, homeStoryAt } from './happy-home-watch.js';
import { BEAN_PATCH, createBeanStump } from './beanstalk.js';
import { createCow, createPerson } from './characters.js';
import { createFarmSet } from './farm.js';
import { reactiveProp } from './farm-activities.js';
import { createFarmProps } from './farm-props.js';
import { farmGround } from './farm-scene.js';
import { FIELD_LAYOUT } from './falling-beanstalk-scene.js';
import { createGoldenEggs } from './golden-eggs.js';
import { createGoldenHen } from './kitchen-treasures.js';
import { metadata } from './metadata.js';
import { createCastShadows, createLead } from './outdoor-cast.js';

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
const HUG = { x: 1.19, z: .79, mother: Math.PI / 4, jack: -Math.PI * 3 / 4 };
const JACK_IN = createPathMover([[2.35, 0, 7.6], [1.6, 0, 4.3], [1.4, 0, 2.8], [L.jack.x, 0, L.jack.z]]);
const COW_IN = createPathMover([[2.8, 0, 9.4], [1.65, 0, 5.4], [.85, 0, 3.1], [.05, 0, 1.3], [-.65, 0, .3], [L.cow.x, 0, L.cow.z]]);

export const HOME_STEPS = Object.freeze({
  lay: 1, jack: [2.1, 7], cow: [2.4, 8.4], greet: [4.2, 6.6], moo: 4.5, letGo: 6.6, milk: [8.5, 9.7],
  toHug: [8.9, 9.7], hug: [9.6, 11.2], fromHug: [11.3, 12.1], party: 11.9, cheer: [11.9, 13], settle: 13.5,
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

function createNest(THREE, scene, { mesh, matte, box }) {
  const nest = addGroup(THREE, scene, 'Hen’s straw nest', L.nest.x, 0, L.nest.z);
  const straw = [0xd9b45f, 0xe8c97c, 0xbf9447].map(matte);
  mesh(new THREE.CylinderGeometry(.62, .7, .12, 12), straw[2], 0, .06, 0, 1, 1, 1, nest);
  mesh(new THREE.TorusGeometry(.6, .1, 6, 14), straw[0], 0, .14, 0, 1, 1, 1, nest).rotation.x = Math.PI / 2;
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    const stalk = mesh(box, straw[i % 3], Math.sin(a) * .62, .16 + .04 * (i % 2), Math.cos(a) * .62, .4, .03, .035, nest);
    stalk.rotation.set(0, a + .3 * (i % 3 - 1), .2 * (i % 2 ? 1 : -1));
  }
}

/** The old stump in its patch with one new sprout. Tap: the sprout stretches tall, waves, and tucks itself in again. */
function createSprout(THREE, scene, { mesh, matte, round }, sound, sparkles) {
  const patch = addGroup(THREE, scene, 'Old bean patch', BEAN_PATCH.x, 0, BEAN_PATCH.z);
  mesh(round, matte(0x906343), 0, .008, 0, .87, .12, .66, patch);
  createBeanStump(THREE, patch, { mesh, matte });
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
  mesh(box, wood, L.post.x, 1.38, L.post.z, .12, 2.76, .12, root);
  mesh(box, matte(0xe4b33c), L.post.x, 2.8, L.post.z, .2, .12, .2, root);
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
  const wood = matte(0x9a6a48), cloth = matte(0xf6ead2), red = matte(0xd4675a), crust = matte(0xd59b52);
  mesh(box, wood, 0, .7, 0, 1.6, .08, .86, root);
  for (const x of [-.68, .68]) for (const z of [-.32, .32]) mesh(box, wood, x, .34, z, .1, .68, .1, root);
  mesh(box, cloth, 0, .75, 0, 1.3, .03, .9, root);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) mesh(box, i % 2 ? red : cloth, (i - 2) * .26, .64, side * .45, .26, .22, .02, root);
  const pie = addGroup(THREE, root, 'Warm bean pie', -.3, .77, 0);
  mesh(new THREE.CylinderGeometry(.27, .21, .1, 14), matte(0xb7a48e), 0, .05, 0, 1, 1, 1, pie);
  mesh(round, crust, 0, .11, 0, .25, .085, .25, pie);
  for (const turn of [0, Math.PI / 2]) mesh(box, matte(0xf0c27a), 0, .185, 0, .36, .022, .05, pie).rotation.y = turn;
  mesh(new THREE.CylinderGeometry(.09, .13, .3, 10), matte(0x7fa9bb), .22, .92, -.2, 1, 1, 1, root);
  mesh(new THREE.CylinderGeometry(.078, .078, .02, 10), matte(0xfffaee), .22, 1.07, -.2, 1, 1, 1, root);
  const cups = [0xe0a04f, 0x5fa8a5, 0xd4675a].map((color, i) => {
    const cup = addGroup(THREE, root, 'Hopping cup', .18 + i * .22, .77, .16 + .06 * (i % 2));
    mesh(new THREE.CylinderGeometry(.075, .058, .14, 10), matte(color), 0, .07, 0, 1, 1, 1, cup);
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
  setupSceneLighting(THREE, scene, {
    sky: 0xb9e2f2, fog: [24, 60], fogColor: 0xe9f1dc,
    hemisphere: [0xfff6de, 0xa6b283, 1.72],
    sun: { color: 0xffe6b4, intensity: 1.95, position: [6, 11, 7] },
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 90, name: 'Party confetti' });
  const context = { THREE, scene, kit, sound, sparkles };
  const farm = createFarmSet(context, FIELD_LAYOUT);
  const milk = createMilk(THREE, kit, farm.pail);
  createNest(THREE, scene, kit);
  const pail = reactiveProp('pail', farm.pail.object, farm.pail.hit, () => sound('milkPour'), (_lift, t) => milk.splash(t), () => milk.splash(1));
  const props = [pail, farm.cottage, farm.tree, ...createFarmProps(context, FIELD_LAYOUT),
    createSprout(THREE, scene, kit, sound, sparkles), createBunting(THREE, scene, kit, sound), createPartyTable(THREE, scene, kit, sound, sparkles)];
  const jack = createPerson(context, 'jack', L.jack);
  const mother = createPerson(context, 'mother', L.mother);
  const cow = createCow(context, L.cow);
  const lead = createLead(THREE, scene, kit), rope = scene.getObjectByName('Cow lead rope');
  const { hen, henTap } = createGoldenHen(THREE, scene, kit, sound, { x: L.nest.x, y: .14, z: L.nest.z });
  hen.rotation.y = .5;
  // Three eggs fit round the hen on the front of the nest.
  const eggs = createGoldenEggs(context, [[-.16, .4, 3.3], [-.55, .4, 3.46], [-.95, .4, 3.28]]);
  const shadows = createCastShadows(THREE, scene, [[jack, .48, .38], [mother, .41, .33], [cow, .59, .91]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const dance = createActionClock(DANCE_STEPS.end), laying = createActionClock(.6);
  const danceTap = createStoryTap({ plan: DANCE_LOOK, ready: () => clock.settled && !dance.active && !jack.busy && !mother.busy,
    playing: () => dance.active, start() { dance.start(); sound('party'); }, react: jack.onTap });
  const henTarget = { ...henTap, onTap() { henTap.onTap(); if (clock.settled) laying.start(); } };
  const cowTarget = { ...cow, onTap() { cow.onTap(); if (clock.settled) pail.onTap(); } };
  const point = new THREE.Vector3();
  const confetti = () => CONFETTI.forEach((tint, i) => sparkles.emit(point.set(-.6 + i * .9, 2.5 + .3 * (i % 2), .5),
    { amount: 9, sphere: 1.3, size: .1, life: 1.7, tint }));
  // The story, played by the film (happy-home-watch.js); at rest the party is on.
  let filmAt = 0, storyAt = 0, was = 0;
  const passed = step => (film.playing ? was < step && storyAt >= step : clock.passed(step));
  const cue = (step, act) => { if (clock.active && passed(step)) act(); };
  const layEgg = () => eggs.lay(point.set(L.nest.x, .52, L.nest.z + .1));
  let jackYaw = 0, cowYaw = 0, motherYaw = 0, beat = 0;

  function poseOpening(t, dt) {
    const jackPlace = JACK_IN.progress(smooth(span(t, S.jack))), cowPlace = COW_IN.progress(smooth(span(t, S.cow)));
    const near = smooth(span(t, S.toHug)) - smooth(span(t, S.fromHug));
    const hugging = hold(t, S.hug, .5);
    const [x, , z] = jackPlace.position;
    jackYaw = turnToward(jackYaw, t < S.jack[1] ? jackPlace.yaw : t < S.fromHug[0] ? HUG.jack : L.jack.yaw, dt, 4);
    cowYaw = turnToward(cowYaw, t < S.cow[1] - .5 ? cowPlace.yaw : L.cow.yaw, dt, 2.4);
    motherYaw = turnToward(motherYaw, t < S.fromHug[0] ? HUG.mother : L.mother.yaw, dt, 3);
    Object.assign(jack.travel, { weight: 1, x: x + (HUG.x - x) * near, z: z + (HUG.z - z) * near, yaw: jackYaw,
      walk: hold(t, [S.jack[0] + .2, S.jack[1] - .5], .4) + hold(t, [S.toHug[0], S.toHug[1] - .25], .25) + hold(t, [S.fromHug[0], S.fromHug[1] - .25], .25),
      lead: .78 * (1 - smooth(span(t, [S.letGo - .2, S.letGo + .2]))), carry: hugging, wave: hold(t, S.cheer, .72) });
    Object.assign(mother.travel, { weight: 1, x: L.mother.x, z: L.mother.z, yaw: motherYaw, wave: Math.max(hold(t, S.greet, .72), hold(t, S.cheer, .72)),
      carry: .9 * hugging, gaze: .9 * hugging });
    Object.assign(cow.travel, { weight: 1, x: cowPlace.position[0], z: cowPlace.position[2], yaw: cowYaw,
      walk: hold(t, [S.cow[0] + .2, S.cow[1] - .5], .4) });
    jack.object.position.y = mother.object.position.y = 0;
  }

  function posePlay(dt) {
    const D = DANCE_STEPS, t = dance.update(dt), dancing = t < 0 ? 0 : hold(t, D.dance, .6);
    const spin = window => (t < 0 ? 0 : 2 * Math.PI * smooth(span(t, window)));
    beat = dancing > 0 ? beat + dt * 7.2 : 0;
    jackYaw = turnToward(jackYaw, L.jack.yaw, dt, 4);
    motherYaw = turnToward(motherYaw, L.mother.yaw, dt, 3);
    Object.assign(jack.travel, { weight: 1, ...L.jack, yaw: jackYaw + spin(D.jackSpin), walk: .8 * dancing, wave: dancing * .8, offer: .7 * dancing, carry: 0, lead: 0 });
    Object.assign(mother.travel, { weight: 1, ...L.mother, yaw: motherYaw - spin(D.motherSpin), walk: .55 * dancing, wave: .7 * dancing, toss: .5 * dancing, carry: 0, gaze: 0 });
    Object.assign(cow.travel, { weight: 1, ...L.cow, walk: 0, pat: dancing * (.5 + .5 * Math.sin(beat)) });
    jack.object.position.y = .16 * dancing * Math.sin(beat / 2) ** 2;
    mother.object.position.y = .08 * dancing * Math.cos(beat / 2) ** 2;
    if (dance.passed(D.jackSpin[0]) || dance.passed(D.motherSpin[1])) confetti();
  }

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = homeStoryAt(filmAt);
    const t = film.playing ? storyAt : clock.update(dt);
    cue(S.lay, () => { henTap.onTap(); layEgg(); });
    cue(S.jack[0] + .3, () => sound('steps'));
    cue(S.moo, () => sound('moo'));
    cue(S.letGo, () => sound('rope'));
    cue(S.milk[0], () => pail.onTap());
    cue(S.party, () => { sound('party'); confetti(); });
    if (clock.active) poseOpening(t, dt);
    else { eggs.show(); posePlay(dt); }
    milk.fill(smooth(span(t, S.milk)));
    for (const actor of [jack, mother, cow]) actor.update(dt);
    rope.visible = clock.active && t < S.letGo;
    if (rope.visible) lead.update(jack.hand, jack.hand, cow.lead, 0);
    laying.update(dt);
    if (laying.passed(.5)) layEgg();
    eggs.update(dt);
    henTap.update(dt);
    for (const prop of props) prop.update(dt);
    shadows();
    sparkles.update(dt);
  }

  function rewind(still) {
    filmAt = storyAt = was = 0;
    for (const thing of [clock, dance, laying, danceTap, eggs, henTap, jack, mother, cow, ...props]) thing.reset();
    sparkles.clear();
    beat = 0;
    jackYaw = still ? L.jack.yaw : JACK_IN.progress(0).yaw;
    cowYaw = still ? L.cow.yaw : COW_IN.progress(0).yaw;
    motherYaw = still ? L.mother.yaw : HUG.mother;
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

  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    tapTargets: [{ ...jack, onTap: danceTap.onTap, cinematic: () => (film.playing ? null : danceTap.cinematic()) }, mother, cowTarget, henTarget, ...props].map(toTapTarget),
    update, reset, music: MUSIC.happyHome,
  }), { watch: film });
}
