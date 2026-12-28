import { createWorkFilm, workStoryAt } from './work-watch.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { heroPose } from './camera.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createVillager } from './characters.js';
import { createGulls } from './gulls.js';
import { createHands, createLean } from './held-props.js';
import { metadata } from './metadata.js';
import { createOpenSea } from './open-sea.js';
import { createTradingShip, DECK } from './trading-ship.js';
import { createDolphins, createMop, createSpiceCrate } from './work-gags.js';

// Scene 3: far out at sea young Malin works on a trading ship. He washes the deck,
// carries a crate and pulls the big sail open; the captain gives him a bag of coins.
export const WORK_STEPS = Object.freeze({
  mop: [.3, 3], toCrate: [3.1, 3.9], lift: [3.9, 4.5], carry: [4.5, 5.7], put: [5.7, 6.3],
  toRope: [6.4, 7.2], haul: [7.2, 9.3], captain: [8.6, 10.1], toCaptain: [9.5, 10.6], pay: [10.7, 12.1], settle: 13,
});
const S = WORK_STEPS;
const KEEP = [12.05, 12.9];
// Spots on the deck (the ship stands at the origin, its bow toward +x).
const FOREMAST = -2.05, ROPE = [1.32, -.35];
export const WORK_LAYOUT = Object.freeze({
  mop: [-1.1, 0, -.75], crateFrom: [.2, .22, -1.35], pick: [-.35, 0, -1.2], put: [.3, 0, .3], crateTo: [.3, .75, .97],
  rope: [.92, 0, -.35], rest: [-.1, 0, -1.05], captainFrom: [-1.55, 0, .8], captain: [-.45, 0, .05], mast: [FOREMAST + .34, 0, -.02],
});
const L = WORK_LAYOUT;
const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
// Malin's day: each walk, and where he looks once he is there.
const DAY = [
  { at: 0, path: null, spot: L.mop, yaw: -2.3 },
  { at: S.toCrate, spot: L.pick, path: createPathMover([L.mop, L.pick]), yaw: yawTo(L.pick, L.crateFrom) },
  { at: S.carry, spot: L.put, path: createPathMover([L.pick, [.1, 0, -.6], L.put]), yaw: 0 },
  { at: S.toRope, spot: L.rope, path: createPathMover([L.put, [.7, 0, .05], L.rope]), yaw: Math.PI / 2 },
  { at: S.toCaptain, spot: L.rest, path: createPathMover([L.rope, [.4, 0, -.95], L.rest]), yaw: yawTo(L.rest, L.captain) },
];
const captainWalk = createPathMover([L.captainFrom, [-1.1, 0, .4], L.captain]);
const toMast = createPathMover([L.rest, [-.9, 0, -.85], L.mast]);
const REST_YAW = 1.05, CAPTAIN_REST = 2.1;

export const WORK_POSE = heroPose({ hero: [-.1, DECK, -1.03], angle: 1.6 });
/** The story tap: Malin climbs the front mast, waves from up there and comes down. */
export const CLIMB = Object.freeze({ walk: [0, 1.2], up: [1.3, 2.7], wave: [2.7, 3.8], down: [4.3, 5.5], back: [5.6, 6.8], height: 1.75, end: 7 });
export const CLIMB_CINEMATIC = Object.freeze({
  duration: 7.2, fromPose: true, absolute: true,
  keys: [
    { t: 2.3, look: [-1.8, 3.6, -.1], angle: 1.8, distance: 4.4, height: -.25 },
    { t: 4.6, look: [-1.8, 3.6, -.1], angle: 1.86, distance: 4.2, height: -.25 },
  ],
});

/** The highest point the camera must clear at (x, z): the sails, the cabin, the deck or the sea. */
export function workGround(x, z) {
  if (Math.abs(z) < .6 && x > -5 && x < 6.6) return 8.6;
  if (Math.abs(x) < 6.1 && Math.abs(z) < 1.95) return x < -2.2 ? 2.8 : DECK;
  return -.1;
}

export function createWorkScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'work'), renderScene: scene, ...WORK_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round, facet } = kit;
  const sound = createCueSound(audio, SOUNDS);
  const sail = createOpenSea(THREE, scene, kit);
  const { ship, sails } = createTradingShip(THREE, scene, kit);
  const rigging = addGroup(THREE, ship, 'Ship sails');
  for (const each of sails) rigging.add(each);
  const [foreSail, mainSail] = sails;

  const malin = createVillager(THREE, ship, kit, 'malin', L.mop[0], L.mop[2], 0, sound);
  const captain = createVillager(THREE, ship, kit, 'captain', L.captainFrom[0], L.captainFrom[2], 0, sound);
  for (const actor of [malin, captain]) actor.object.position.y = DECK;
  const dolphins = createDolphins(THREE, scene, kit, sound, [-6, -.1, -5.4]);
  const gulls = createGulls(THREE, scene, kit, sound, [-10, 4.9, -5]);
  const crate = createSpiceCrate(THREE, ship, kit, sound);
  const washing = createMop(THREE, ship, kit, [-1.65, DECK, -1.45]);

  // The rope of the big sail; its knots run down through Malin's hands.
  const rope = addGroup(THREE, ship, 'Sail rope', ROPE[0], DECK, ROPE[1]);
  const hemp = matte(0xcdb283);
  mesh(new THREE.CylinderGeometry(.024, .024, 4.3, 6), hemp, 0, 2.15, 0, 1, 1, 1, rope);
  mesh(new THREE.TorusGeometry(.16, .04, 5, 14).rotateX(Math.PI / 2), hemp, 0, .05, 0, 1, 1, 1, rope);
  const knots = addGroup(THREE, rope, 'Rope knots');
  for (let i = 0; i < 6; i++) mesh(facet, hemp, 0, .5 + i * .6, 0, .05, .06, .05, knots);

  // The bag of coins: the captain's until he pays, then Malin's.
  const pouch = addGroup(THREE, ship, 'Bag of coins');
  mesh(round, matte(0x8a5a35), 0, 0, 0, .11, .115, .1, pouch);
  mesh(round, matte(0x9f6c42), 0, .11, 0, .055, .05, .05, pouch);
  mesh(box, matte(0xe0b04f), 0, .08, 0, .1, .025, .1, pouch);
  const gold = matte(0xffd15c);
  const coins = [0, 1, 2].map(() => {
    const coin = mesh(new THREE.CylinderGeometry(.055, .055, .016, 10), gold, 0, 0, 0, 1, 1, 1, ship);
    coin.name = 'Gold coin';
    return coin;
  });

  const malinHands = createHands(THREE, malin, ship), captainHands = createHands(THREE, captain, ship);
  const leanMop = createLean(THREE, washing.mop);
  const mopFoot = new THREE.Vector3(), mopTip = new THREE.Vector3(), from = new THREE.Vector3(), to = new THREE.Vector3();
  const mopRestFoot = new THREE.Vector3(-1.95, DECK, -.78), mopRestTip = new THREE.Vector3(-2.27, DECK + 1.3, -.82);
  const crateFrom = new THREE.Vector3(L.crateFrom[0], DECK + L.crateFrom[1], L.crateFrom[2]);
  const crateTo = new THREE.Vector3(L.crateTo[0], DECK + L.crateTo[1], L.crateTo[2]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const climb = createActionClock(CLIMB.end), gust = createActionClock(2.5), toss = createActionClock(2);
  const story = createStoryTap({
    plan: CLIMB_CINEMATIC, ready: () => clock.settled && !climb.active,
    playing: () => climb.active, start: () => { climb.start(); sound('haul'); }, react: () => malin.onTap(),
  });
  let time = 0, stroke = 0, yaw = 0, captainYaw = 0;

  function moveMalin(dt, t, up) {
    let leg = DAY[0];
    for (const next of DAY) if (next.path && t >= next.at[0]) leg = next;
    const going = leg.path ? smooth(span(t, leg.at)) : 1, step = leg.path?.progress(going);
    let [x, , z] = leg.path ? step.position : leg.spot;
    let facing = going < 1 ? step.yaw : leg.yaw, height = 0;
    if (t >= S.pay[1]) facing = REST_YAW;
    if (up >= 0) {
      const back = up >= CLIMB.back[0], u = smooth(span(up, back ? CLIMB.back : CLIMB.walk)), place = toMast.progress(back ? 1 - u : u);
      [x, , z] = place.position;
      facing = back ? (u < 1 ? place.yaw + Math.PI : REST_YAW) : u < 1 ? place.yaw : -Math.PI / 2;
      height = CLIMB.height * smooth(span(up, CLIMB.up)) * (1 - smooth(span(up, CLIMB.down)));
    }
    yaw = dt > 0 ? turnToward(yaw, facing, dt, 5) : facing;
    malin.object.position.set(x, DECK + height, z);
    malin.object.rotation.y = yaw;
  }

  // The story, played by the film (work-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = workStoryAt(filmAt);
    time += dt;
    const t = film.playing ? storyAt : clock.update(dt), up = climb.update(dt);
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    sail(time);
    ship.rotation.x = .012 * Math.sin(time * .9);
    ship.rotation.z = .008 * Math.sin(time * .7 + 1);
    moveMalin(dt, t, up);
    const mopping = hold(t, S.mop, .4), hauling = hold(t, [S.haul[0] - .1, S.haul[1]], .5);
    const carrying = hold(t, [S.lift[0], S.put[1] - .1], .4);
    const bending = hold(t, [S.lift[0] - .2, S.lift[0] + .15], .25);
    const climbing = up < 0 ? 0 : hold(up, [CLIMB.walk[1] - .2, CLIMB.down[1] - .1], .55);
    const moving = up < 0 ? 0 : hold(up, [CLIMB.up[0], CLIMB.up[1] - .2], .25) + hold(up, [CLIMB.down[0], CLIMB.down[1] - .2], .25);
    stroke += dt * (4.6 * mopping + 4.4 * hauling + 6 * moving);
    const walking = Math.max(...DAY.slice(1).map(({ at }) => hold(t, [at[0], at[1] - .25], .25)),
      up < 0 ? 0 : hold(up, [0, CLIMB.walk[1] - .3], .3), up < 0 ? 0 : hold(up, [CLIMB.back[0], CLIMB.back[1] - .3], .3));
    const keeping = hold(t, KEEP, .35); // the coins go to his left hand, so the right one can wave
    const thanks = hold(t, [S.pay[0] + .7, S.pay[1] - .2], .4);
    malin.pose(dt, {
      walk: walking, mop: mopping, haul: hauling, carry: Math.max(carrying, .8 * keeping), climb: climbing, stroke,
      kneel: .4 * bending, reach: .75 * hold(t, [S.pay[0], S.pay[0] + .8], .4), farewell: .6 * thanks,
      wave: up < 0 ? 0 : .9 * hold(up, CLIMB.wave, .7),
    });

    // The captain watches Malin work, then comes over with the coins.
    const coming = smooth(span(t, S.captain)), path = captainWalk.progress(coming);
    captain.object.position.set(path.position[0], DECK, path.position[2]);
    const look = Math.atan2(malin.object.position.x - path.position[0], malin.object.position.z - path.position[2]);
    const captainFacing = t >= S.pay[1] && up < 0 ? CAPTAIN_REST : coming > 0 && coming < 1 ? path.yaw : look;
    captainYaw = dt > 0 ? turnToward(captainYaw, captainFacing, dt, 2.6) : captainFacing;
    captain.object.rotation.y = captainYaw;
    const flip = toss.update(dt);
    captain.pose(dt, {
      walk: hold(t, [S.captain[0], S.captain[1] - .3], .34), farewell: .35 * hold(t, [1.2, 2.2], .4),
      reach: Math.max(.9 * hold(t, [S.pay[0] - .2, S.pay[0] + .8], .4), flip < 0 ? 0 : .7 * hold(flip, [0, 1.6], .35)),
    });
    malinHands.read();
    captainHands.read();

    // The mop stays in his hands while he washes, then leans on the cabin wall.
    const holding = 1 - smooth(span(t, [S.mop[1], S.mop[1] + .6])), sweep = .16 * Math.sin(stroke) * mopping;
    mopFoot.set(L.mop[0] + Math.sin(DAY[0].yaw) * (.72 + sweep), DECK, L.mop[2] + Math.cos(DAY[0].yaw) * (.72 + sweep));
    mopTip.copy(mopRestTip).lerp(malinHands.middle, holding);
    leanMop(mopFoot.lerp(mopRestFoot, 1 - holding), mopTip);
    washing.update(time, mopping, smooth(span(t, S.mop)) * (1 - .8 * smooth(span(t, [S.mop[1] + 1, S.haul[1]]))));

    // The crate: from the planks into his hands, then on top of the others.
    const facing = malin.object.rotation.y;
    to.copy(malinHands.middle).add(from.set(Math.sin(facing) * .24, 0, Math.cos(facing) * .24));
    to.y -= .22;
    const lifted = smooth(span(t, [S.lift[0] + .1, S.lift[1]])), placed = smooth(span(t, [S.put[0], S.put[1] - .1]));
    crate.object.position.copy(crateFrom).lerp(to, lifted).lerp(crateTo, placed);
    crate.object.rotation.y = lifted * (1 - placed) * facing;
    crate.update(dt);

    // The big sail falls open while he pulls.
    const open = smooth(span(t, [S.haul[0] + .2, S.haul[1]]));
    knots.position.y = -.6 * (stroke / 6 % 1);
    const puffing = gust.update(dt), wind = puffing < 0 ? 0 : Math.sin(Math.PI * puffing / 2.5) ** 2;
    mainSail.scale.set(1, .24 + .76 * open, .4 + .6 * open + .9 * wind);
    foreSail.scale.z = 1 + 1.1 * wind;
    foreSail.rotation.y = (.04 + .06 * wind) * Math.sin(time * 1.5);
    mainSail.rotation.y = (.03 + .06 * wind) * Math.sin(time * 1.5 + .6);

    const paid = smooth(span(t, [S.pay[0] + .25, S.pay[0] + .85]));
    pouch.position.copy(captainHands.right).lerp(from.copy(malinHands.right).lerp(malinHands.left, smooth(span(t, [KEEP[0] + .1, KEEP[1] - .1]))), paid);
    pouch.position.y -= .1;
    const shower = t < S.pay[0] + .8 || t > S.pay[1] + .1 ? -1 : (t - S.pay[0] - .8) / (S.pay[1] - S.pay[0] - .7);
    coins.forEach((coin, i) => {
      const u = flip >= 0 ? (i ? -1 : flip / 2) : shower, lift = Math.sin(Math.PI * Math.max(0, u));
      coin.visible = u > .02 && u < .98;
      coin.position.copy(flip >= 0 ? captainHands.right : pouch.position);
      coin.position.x += (flip >= 0 ? 0 : .16 * Math.cos(i * 2.1)) * lift;
      coin.position.y += .08 + (flip >= 0 ? .85 : .3 + .07 * i) * lift;
      coin.position.z += (flip >= 0 ? 0 : .16 * Math.sin(i * 2.1)) * lift;
      coin.rotation.x = Math.max(0, u) * 9;
    });
    dolphins.update(dt);
    gulls.update(dt);
    if (!reducedMotion()) {
      if (passed(S.mop[0] + .2) || passed(S.mop[0] + 1.5)) sound('broomShuffle');
      if (passed(S.haul[0] + .1)) sound('haul');
      if (passed(S.haul[1] - .5)) sound('sail');
      if (passed(S.pay[0] + .7)) sound('coins');
    }
    if (climb.passed(CLIMB.wave[0])) sound('greet');
  }
  function rewind() {
    filmAt = storyAt = was = 0;
    time = 0;
    stroke = 0;
    for (const each of [clock, climb, gust, toss, story, malin, captain, dolphins, gulls, crate]) each.reset();
  }
  const film = createWorkFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    update, reset, music: MUSIC.work,
    tapTargets: [
      { ...malin, cinematic: story.cinematic, onTap: story.onTap },
      { ...captain, onTap() { if (!toss.active) toss.start(); sound('coins'); } },
      dolphins, gulls, crate,
      { id: 'ship-sails', object: rigging, hit: createHitBox(THREE, foreSail, { radius: 1.3, y: -1.4 }), onTap() { if (!gust.active) gust.start(); sound('sail'); } },
    ].map(toTapTarget),
  }), { watch: film });
}
