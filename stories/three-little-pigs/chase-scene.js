import { addGroup } from '../../core/geometry.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createPathMover } from '../../core/path-mover.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { metadata } from './metadata.js';
import { createPig, createWolf } from './characters.js';
import { createDucks, createRabbits, createWindStreaks } from './meadow.js';
import { createLongShadows } from './forest.js';
import { createBrickHouse, createBrickPile, createBuilderProps, createSheep } from './bricks.js';
import { BRICKS_LAYOUT, buildBrickHill, hillPathX } from './bricks-scene.js';
import { setupDuskLight, STRONG_LAYOUT, WINDY, WINDY_LAND } from './strong-scene.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'chase');
const HOUSE = BRICKS_LAYOUT.house, FRONT = HOUSE.z + 2.8; // the front wall of Penny's house

// Exactly the place of scene 8 (user): Penny's hill at a cloudy dusk, with the same
// props and animals. Pip and Pod run up the path into the house; in play Wolfie waits
// where he stands in scene 8.
const WOLF = STRONG_LAYOUT.wolfie;
export const CHASE_LAYOUT = Object.freeze({
  wolfie: { ...WOLF, yaw: Math.atan2(HOUSE.x - WOLF.x, FRONT - WOLF.z) },
  door: { x: HOUSE.x, z: FRONT + .95 }, // where Wolfie's nose meets the door
  pip: STRONG_LAYOUT.pip, pod: STRONG_LAYOUT.pod, // at the front windows
  props: BRICKS_LAYOUT.props, pile: STRONG_LAYOUT.pile, sheep: STRONG_LAYOUT.sheep, rabbits: STRONG_LAYOUT.rabbits, ducks: STRONG_LAYOUT.ducks,
});
const L = CHASE_LAYOUT;

// The way up: along the path and in at the door, then aside.
const PATH = [9, 7.5, 6, 4.5, 3, 1.5, 0, -1.2].map(z => [hillPathX(z), 0, z]);
const intoHouse = side => createPathMover([...PATH, [HOUSE.x, 0, FRONT + .2], [HOUSE.x, 0, FRONT - 1.4], [HOUSE.x + side, 0, FRONT - 2.1]]);
const RUNS = { pip: intoHouse(-.9), pod: intoHouse(.9) };
const CHASE = createPathMover([[hillPathX(9.8), 0, 9.8], ...PATH, [L.door.x, 0, L.door.z]]);
const PENNY_OUT = createPathMover([[HOUSE.x + .2, 0, FRONT - 1.7], [HOUSE.x + .1, 0, FRONT - .2], [HOUSE.x + .95, 0, FRONT + .75]]);
const PENNY_IN = createPathMover([[HOUSE.x + .95, 0, FRONT + .75], [HOUSE.x + .1, 0, FRONT + .1], [HOUSE.x + .2, 0, FRONT - 1.7]]);
const TRUDGE = createPathMover([[L.door.x, 0, L.door.z], [.4, 0, -.2], [L.wolfie.x, 0, L.wolfie.z]]);
const POUNCE = createPathMover([[L.wolfie.x, 0, L.wolfie.z], [.4, 0, -.2], [L.door.x, 0, L.door.z]]);
const SCURRY = createPathMover([[HOUSE.x, 0, FRONT - 1.7], [HOUSE.x, 0, FRONT + .2], [.4, 0, -1.2], [.1, 0, -.5], [-.8, 0, -.6], [-1.1, 0, -1.3], [HOUSE.x, 0, FRONT + .2], [HOUSE.x, 0, FRONT - 1.7]]);
const TRIP = [1.2, 0, 2.2], PLOP = [1, 0, 3.4], UP = [1, 0, 3.1]; // where he slips, sits down with a bump and gets up again

const SIT_DROP = .78; // how far he sinks to sit on the grass

// The opening's story actions, in step with the camera (seconds): Pip and Pod run
// up the hill, Wolfie after them; Penny opens the door, comes out and
// calls; they all tumble in and SLAM, the door shuts right before Wolfie's nose. He
// rubs it and trudges back to his spot while the pigs giggle at the windows.
export const CHASE_STEPS = Object.freeze({
  open: 2.2, out: [2.6, 3.6], call: 3.7, wave: [3.6, 4.9], pip: [.5, 5.8], pod: [1, 6.3], in: [5.9, 6.8],
  chase: [1.9, 7.3], shut: 6.9, slam: 7.15, startle: [7.3, 8.1], rub: [8.3, 9.5], peek: 8.5, giggle: 9.3, back: [9.8, 12.4], settle: 13.2,
});
// The story tap on the door (every other tap): Penny teases, Wolfie pounces, SLAM again.
export const SLAM_STEPS = Object.freeze({ open: .1, wave: [.5, 1.6], shut: 2.75, slam: 3, pounce: [1.1, 3.05], startle: [3.05, 3.8], rub: [4, 4.7], back: [4.9, 6.9], end: 7.6 });
// The door's other tap: Penny opens, waves and shuts it softly again.
const GREET = Object.freeze({ open: .1, wave: [.5, 1.6], shut: 2.4, end: 3 });
// A tap on a pig at the window (every other tap): he scurries out, round the yard and back in.
export const SCURRY_STEPS = Object.freeze({ duck: .05, open: .3, run: [.6, 4.8], shut: 4.75, peek: 5.1, end: 5.8 });
// The story tap on Wolfie (every other tap): he slips on the grass, plop,
// lands on his bottom and shakes the dust off.
export const SLIP_STEPS = Object.freeze({ run: [0, .9], fall: [.9, 1.6], bump: 1.45, rise: [2.6, 3.4], shake: [3.4, 4.7], home: [4.9, 5.7], end: 6.4 });

/**
 * The 14-second opening cinematic follows the story text: down to the path as the
 * pigs come running, beside them up the hill to Penny calling at the door, close
 * on the door as it slams, round to Wolfie rubbing his nose, then back over the yard.
 */
export const CHASE_INTRO = Object.freeze({
  duration: 14,
  keys: Object.freeze([
    { t: 0, look: [0, 1, 6.4], angle: -.5, distance: 8.5, height: 9 },
    { t: 2.6, look: [hillPathX(4.5), 1, 4.5], angle: 1.15, distance: 5.6, height: 2 },
    { t: 4.8, look: [-.2, 1.3, -.6], angle: .75, distance: 5.8, height: 2.1 },
    { t: 7, look: [HOUSE.x, 1.4, FRONT + .4], angle: .75, distance: 4.3, height: 1.1 },
    { t: 9, look: [L.door.x, 1.6, L.door.z], angle: -.8, distance: 3.8, height: .7 },
    { t: 11.6, look: [.3, 1.5, -.6], angle: -.2, distance: 7.6, height: 2.4 },
  ]),
});
export const SLAM_CINEMATIC = Object.freeze({
  duration: 7.4, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.2, look: [HOUSE.x, 1.4, FRONT + .2], angle: .5, distance: 5.4, height: 1.3 },
    { t: 3, look: [HOUSE.x, 1.5, FRONT + .5], angle: .8, distance: 4.1, height: 1 },
    { t: 4.8, look: [L.door.x, 1.5, L.door.z], angle: -.4, distance: 4.4, height: .9 },
  ]),
});
export const SLIP_CINEMATIC = Object.freeze({
  duration: 6.2, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.2, look: [PLOP[0], .9, PLOP[2] - .4], angle: .5, distance: 4.8, height: 1.8 },
    { t: 2.6, look: [PLOP[0], .9, PLOP[2]], angle: .3, distance: 4.4, height: 1.4 },
    { t: 4.2, look: [UP[0], 1.4, UP[2]], angle: -.1, distance: 4.4, height: 1 },
  ]),
});

/** How high the feet are at z: on the floor inside the house, or on the grass. */
const footing = z => .2 * smooth((FRONT + .4 - z) / .35);

/** What the camera must clear at (x, z): the house with its roof and chimney (see the camera test). */
export const chaseGround = (x, z) => (Math.abs(x - HOUSE.x) < 5.4 && Math.abs(z - HOUSE.z) < 2.9 ? 7.4 : 0);

/** Penny's lantern on a bracket by the door. Tap: it swings and glows up, with a sprinkle of light. */
function createDoorLantern({ THREE, scene, kit, sound, sparkles, reducedMotion }, { x, y, z }) {
  const root = addGroup(THREE, scene, 'Door lantern', x, y, z);
  const iron = kit.matte(0x3a3a40), glow = new THREE.MeshBasicMaterial({ color: 0xffd880 });
  kit.mesh(kit.box, iron, 0, .3, -.12, .05, .05, .36, root);
  const swing = addGroup(THREE, root, 'Lantern', 0, .3, 0);
  kit.mesh(kit.box, iron, 0, -.08, 0, .02, .16, .02, swing);
  kit.mesh(new THREE.ConeGeometry(.17, .14, 6), iron, 0, -.2, 0, 1, 1, 1, swing);
  const flame = kit.mesh(new THREE.CylinderGeometry(.1, .1, .24, 6), glow, 0, -.38, 0, 1, 1, 1, swing);
  flame.name = 'Lantern glow';
  kit.mesh(new THREE.CylinderGeometry(.14, .14, .05, 6), iron, 0, -.52, 0, 1, 1, 1, swing);
  const light = new THREE.PointLight(0xffb860, 5, 8, 1.3);
  light.position.set(0, -.3, .4);
  root.add(light);
  const hit = createHitBox(THREE, root, { radius: .4, y: -.1, name: 'lantern hit area' });
  const at = new THREE.Vector3();
  let bright = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.4, apply(t) { bright = hold(t, [0, .7], .25); }, rest() { bright = 0; } });
  return {
    id: 'lantern', object: root, hit,
    onTap() { reaction.trigger(); sound('lantern'); sparkles.emit(root.getWorldPosition(at), { amount: 12, spread: .3, speed: .7, size: .08, life: 1.4, tint: 0xffd880 }); },
    update(dt) {
      reaction.update(dt);
      clock += dt * 3;
      swing.rotation.z = Math.sin(clock) * (.04 + .3 * bright) * (reducedMotion() ? .4 : 1);
      light.intensity = 5 + Math.sin(clock * 1.7) * .4 + bright * 6;
      flame.scale.setScalar(1 + bright * .25);
    },
    reset() { reaction.reset(); },
  };
}

// Scene 7: Pip and Pod run to Penny's brick house with Wolfie close behind, and the
// door slams right before his nose.
export function createChaseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: CHASE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupDuskLight(THREE, scene);
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 60 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { clouds, woods } = buildBrickHill(ctx, WINDY_LAND);
  createBuilderProps(ctx, L.props);
  const wind = createWindStreaks(ctx, { count: 40, strength: .35 });
  createLongShadows(ctx, { sun: WINDY.sun, opacity: .12, maxLength: 4, spots: [...woods.spots, { x: HOUSE.x, z: HOUSE.z, h: 6, w: 7 }] });
  const at = new THREE.Vector3();

  // The house with its door on a hinge, the lantern, and the animals round about.
  const house = createBrickHouse(ctx, { ...HOUSE, torches: [], finished: true, openingDoor: true });
  const doorHit = createHitBox(THREE, house.door, { radius: .6, y: 1.1, name: 'door hit area' });
  doorHit.position.x = .55;
  const lantern = createDoorLantern(ctx, { x: HOUSE.x + 1.15, y: 2.15, z: FRONT + .4 });
  const pile = createBrickPile(ctx, L.pile), sheep = createSheep(ctx, L.sheep), rabbits = createRabbits(ctx, L.rabbits), ducks = createDucks(ctx, L.ducks);

  // Who runs (hidden while they are inside with the door shut), and who peeks at the windows afterwards.
  const pipRun = createPig(ctx, 'pip', { x: PATH[0][0], z: PATH[0][2] }), podRun = createPig(ctx, 'pod', { x: PATH[0][0], z: PATH[0][2] });
  const penny = createPig(ctx, 'penny', { x: HOUSE.x + .2, z: FRONT - 1.7 });
  const runners = [pipRun, podRun, penny];
  const headings = new Map(runners.map(pig => [pig, 0]));
  const atWindow = { scale: 1, pedestal: .3, yaw: 0, laugh: true, peek: true };
  const pip = createPig(ctx, 'pip', { ...L.pip, ...atWindow }), pod = createPig(ctx, 'pod', { ...L.pod, ...atWindow });
  const watchers = [pip, pod];
  let gust = 0;
  const wolfie = createWolf({ ...ctx, onBlow() { gust = 1; sound('gust'); } }, L.wolfie);
  let wolfHeading = L.wolfie.yaw;
  const things = [wolfie, pip, pod, house, lantern, pile, sheep, rabbits, ducks];

  /** Puts a runner on his path for this frame; `spot` null hides him (safe inside). */
  function run(pig, dt, spot, { walk = 0, fast = 0, wave = 0 } = {}) {
    const appears = spot && !pig.root.visible;
    pig.root.visible = Boolean(spot);
    if (!spot) return;
    const heading = appears ? spot.yaw : turnToward(headings.get(pig), spot.yaw, dt, 5);
    headings.set(pig, heading);
    const [x, , z] = spot.position;
    Object.assign(pig.travel, { weight: 1, x, z, yaw: heading, walk, run: fast, wave });
    pig.update(dt);
    pig.root.position.y += footing(z);
  }
  const along = (path, t, when) => path.progress(Math.max(0, Math.min(1, span(t, when))));
  /** Open and shut the door: a creak open, and a quick swing shut over the last quarter second. */
  const doorAt = (t, { open, shut }) => smooth((t - open) / .6) * (1 - Math.max(0, Math.min(1, (t - shut) / .25)));
  const slam = () => { sound('slam'); house.withstand(); };
  /** Penny steps up to the doorway once the door is open, waves, and steps back in before it shuts. */
  const pennyAtDoor = (dt, t, { wave, shut }) => {
    if (t < 0) { run(penny, dt, null); return; }
    const near = hold(t, [.55, shut - .5], .5);
    run(penny, dt, { position: [HOUSE.x + .2 - .1 * near, 0, FRONT - 1.25 + .75 * near], yaw: 0 }, { walk: 4 * near * (1 - near) * .6, wave: hold(t, wave, .75) });
  };

  // Wolfie's place, heading, pose and height, set by whichever story action moves him.
  const wolfHome = () => ({ position: [L.wolfie.x, 0, L.wolfie.z], yaw: L.wolfie.yaw });
  function placeWolf(dt, spot, pose = {}, { sink = 0 } = {}) {
    wolfHeading = turnToward(wolfHeading, spot.yaw, dt, 4);
    const [x, , z] = spot.position;
    Object.assign(wolfie.travel, { weight: 1, x, z, yaw: wolfHeading, walk: 0, run: 0, flail: 0, rub: 0, shake: 0, ...pose });
    wolfie.update(dt);
    wolfie.root.position.y = footing(z) - sink;
  }
  const facingDoor = { position: [L.door.x, 0, L.door.z], yaw: Math.PI };
  /** SLAM: the door shuts on his nose; arms up in surprise, a sore nose, and back to his spot. */
  function bumped(dt, t, S) {
    const spot = t < S.back[0] ? facingDoor : t < S.back[1] ? along(TRUDGE, t, S.back) : wolfHome();
    placeWolf(dt, spot, { flail: hold(t, S.startle, .6), rub: hold(t, S.rub, .5), walk: hold(t, [S.back[0], S.back[1] - .3], .3) });
  }

  // The opening: what the story text says happens, played as the camera flies in.
  const S = CHASE_STEPS;
  const actions = { slam: createActionClock(SLAM_STEPS.end), greet: createActionClock(GREET.end), scurry: createActionClock(SCURRY_STEPS.end), slip: createActionClock(SLIP_STEPS.end) };
  const busy = () => Object.values(actions).some(action => action.active);
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  let scurrying = pip;
  const cue = (step, name) => { if (!reducedMotion() && clock.passed(step)) sound(name); };

  function playOpening(dt) {
    const t = clock.t;
    if (clock.settled) { for (const pig of runners) run(pig, dt, null); placeWolf(dt, wolfHome()); return 0; }
    for (const [pig, when] of [[pipRun, S.pip], [podRun, S.pod]]) run(pig, dt, t < S.slam ? along(RUNS[pig.id], t, when) : null, { walk: hold(t, [when[0] - .3, when[1] - .2], .3), fast: 1 });
    if (t < S.open || t >= S.slam) run(penny, dt, null);
    else {
      const spot = t < S.in[0] ? along(PENNY_OUT, t, S.out) : along(PENNY_IN, t, S.in);
      const still = t > S.out[1] && t < S.in[0];
      run(penny, dt, { position: spot.position, yaw: still ? .15 : spot.yaw }, { walk: Math.max(hold(t, [S.out[0], S.out[1] - .25], .25), hold(t, [S.in[0], S.in[1] - .25], .25)), fast: .5, wave: hold(t, S.wave, .75) });
    }
    if (t < S.chase[1]) placeWolf(dt, along(CHASE, t, S.chase), { walk: hold(t, [S.chase[0], S.chase[1] - .3], .3), run: 1 });
    else bumped(dt, t, S);
    cue(S.pip[0] + .1, 'pigRun'); cue(S.open, 'doorCreak'); cue(S.call, 'pigCall'); cue(S.pod[0] + 2.6, 'pigScared'); cue(S.giggle, 'giggle');
    if (!reducedMotion() && clock.passed(S.slam)) slam();
    return doorAt(t, S);
  }

  /** The story taps and the pigs' scurry: returns how far the door is open. */
  function playActions(dt) {
    const { slam: tease, greet, scurry, slip } = actions;
    let t = tease.update(dt), open = 0;
    if (t >= 0) {
      const T = SLAM_STEPS;
      open = doorAt(t, T);
      pennyAtDoor(dt, t < T.slam ? t : -1, T);
      if (t >= T.pounce[1]) bumped(dt, t, T);
      else if (t >= T.pounce[0]) placeWolf(dt, along(POUNCE, t, T.pounce), { walk: hold(t, [T.pounce[0], T.pounce[1] - .3], .3), run: 1 });
      else placeWolf(dt, wolfHome());
      if (tease.passed(T.wave[0])) sound('pigCall');
      if (tease.passed(T.slam)) slam();
      if (tease.passed(T.rub[0])) sound('giggle');
    }
    t = greet.update(dt);
    if (t >= 0) { open = doorAt(t, GREET); pennyAtDoor(dt, t < GREET.shut + .25 ? t : -1, GREET); if (greet.passed(GREET.wave[0])) sound('pigWave'); }
    t = scurry.update(dt);
    if (t >= 0) {
      const T = SCURRY_STEPS;
      open = doorAt(t, T);
      const out = t > T.open && t < T.shut + .25;
      run(scurrying === pip ? pipRun : podRun, dt, out ? along(SCURRY, t, T.run) : null, { walk: hold(t, [T.run[0] - .3, T.run[1]], .3), fast: 1 });
      if (scurry.passed(T.run[0])) sound('pigRun');
      if (scurry.passed(T.shut + .2)) slam();
    }
    t = slip.update(dt);
    if (t >= 0) playSlip(dt, t, slip);
    return open;
  }

  // Wolfie sets off, slips on the grass (plop, on his bottom), gets up and shakes the dust off.
  const mix = (a, b, u) => a.map((v, k) => v + (b[k] - v) * u);
  function playSlip(dt, t, slip) {
    const T = SLIP_STEPS, home = [L.wolfie.x, 0, L.wolfie.z], ahead = Math.atan2(PLOP[0] - home[0], PLOP[2] - home[2]);
    const fall = smooth(span(t, T.fall)), rise = smooth(span(t, T.rise)), sit = fall * (1 - rise);
    const position = t < T.fall[0] ? mix(home, TRIP, smooth(span(t, T.run))) : t < T.rise[0] ? mix(TRIP, PLOP, fall) : t < T.home[0] ? mix(PLOP, UP, rise) : mix(UP, home, smooth(span(t, T.home)));
    placeWolf(dt, { position, yaw: t < T.home[0] - .6 ? ahead : L.wolfie.yaw }, {
      walk: Math.max(hold(t, [T.run[0], T.run[1] - .2], .25), hold(t, [T.home[0], T.home[1] - .2], .25)),
      run: t < T.fall[0] ? 1 : 0, flail: hold(t, [T.fall[0] - .1, T.rise[0] - .7], .6), sit, shake: hold(t, T.shake, .3),
    }, { sink: SIT_DROP * sit });
    if (slip.passed(T.run[0] + .05)) sound('pigRun');
    if (slip.passed(T.fall[0])) sound('skid');
    if (slip.passed(T.bump)) sparkles.emit(at.set(PLOP[0], .2, PLOP[2]), { amount: 18, spread: .7, speed: 1.1, size: .12, life: 1.2, tint: 0xc8b49a });
    if (slip.passed(T.shake[0])) sound('shakeOff');
    for (const step of [.2, .5, .8, 1.1]) if (slip.passed(T.shake[0] + step)) sparkles.emit(at.set(UP[0], 1.3, UP[2]), { amount: 7, spread: .5, speed: 1.2, size: .07, life: .8, tint: 0xc8b49a });
  }

  const ready = () => clock.settled && !busy();
  const doorTap = createStoryTap({ plan: SLAM_CINEMATIC, ready: () => ready() && !wolfie.busy, playing: () => actions.slam.active,
    start() { actions.slam.start(); sound('doorCreak'); },
    react() { if (ready()) { actions.greet.start(); sound('doorCreak'); } else { house.withstand(); sound('knock'); } } });
  const slipTap = createStoryTap({ plan: SLIP_CINEMATIC, ready: () => ready() && !wolfie.busy, playing: () => actions.slip.active,
    start: () => actions.slip.start(), react: () => wolfie.onTap() });
  const pigTaps = watchers.map(pig => createStoryTap({ ready: () => ready() && !pig.busy, playing: () => actions.scurry.active && scurrying === pig,
    start() { scurrying = pig; actions.scurry.start(); sound('pigScared'); }, react: () => pig.onTap() }));
  const targets = [
    { ...wolfie, cinematic: slipTap.cinematic, onTap: slipTap.onTap },
    ...watchers.map((pig, k) => ({ ...pig, onTap: pigTaps[k].onTap })),
    { id: 'door', object: house.door, hit: doorHit, cinematic: doorTap.cinematic, onTap: doorTap.onTap },
    house, lantern, pile, sheep, rabbits, ducks,
  ];

  // At the windows once the door has slammed; down out of sight at a slam, or while he is out in the yard.
  function watch() {
    const shown = clock.settled || clock.t >= S.slam + .4;
    for (const pig of watchers) {
      pig.root.visible = shown;
      const outside = actions.scurry.active && scurrying === pig && actions.scurry.t < SCURRY_STEPS.peek;
      const tease = actions.slam.t, startled = actions.slam.active && tease > SLAM_STEPS.shut - .3 && tease < SLAM_STEPS.rub[0];
      pig.duck(outside || startled || (!clock.settled && clock.t < S.peek));
    }
  }

  function start() { // everyone where the opening begins, before the first frame
    for (const pig of runners) pig.root.visible = false;
    for (const pig of watchers) pig.root.visible = false;
    wolfHeading = CHASE.progress(0).yaw;
    house.setDoor(0);
  }
  start();

  return template.complete({
    tapTargets: targets.map(toTapTarget),
    music: MUSIC.chase,
    update(dt) {
      clock.update(dt);
      const acting = actions.slam.active || actions.slip.active;
      watch();
      const open = clock.settled && busy() ? playActions(dt) : playOpening(dt);
      if (clock.settled && !acting && (actions.greet.active || actions.scurry.active)) placeWolf(dt, wolfHome());
      house.setDoor(open);
      for (const thing of things) if (thing !== wolfie) thing.update(dt);
      gust = Math.max(0, gust - dt * .7);
      wind.gust(gust * .6);
      wind.update(dt);
      clouds.update(dt);
      sparkles.update(dt);
    },
    reset() {
      gust = 0;
      sparkles.clear();
      clock.reset();
      for (const action of Object.values(actions)) action.reset();
      for (const tap of [doorTap, slipTap, ...pigTaps]) tap.reset();
      for (const thing of [...things, ...runners]) thing.reset();
      wolfie.root.position.y = 0;
      start();
    },
  });
}
