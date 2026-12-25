import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { christopherPose } from './camera.js';
import { createCrowd, crowdGround } from './crowd.js';
import { createSea, createSky } from './harbour.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, arc, chance, createInstances, lambert, lerp, shapesOf } from './props.js';
import { SHORE_PLACES, createShoreFriends, friendsGround } from './shore-friends.js';
import { SHORE_Z, WATER_Y, createShore } from './shore.js';
import { SHORE_FOLK } from './townsfolk.js';

// Scene 2, "Swimming to Shore" (1476): far out a ship goes down. Christopher holds on to a
// plank and swims, a dolphin beside him, until his feet find the sand of Portugal, where a
// fisherman hurries to greet him. No battle is shown. Every tap on Christopher is the next
// moment: shaking off the water, calling the dolphin, thanking the plank.
export const SHORE_LAYOUT = Object.freeze({
  christopher: Object.freeze({ x: 0, z: 0, yaw: .1 }), plank: Object.freeze({ x: -1.7, z: -1.7, yaw: .5 }),
  fisher: Object.freeze({ x: -9.4, z: -.6, yaw: 1.5 }), fisherFrom: Object.freeze({ x: -13, z: 5 }),
});
const L = SHORE_LAYOUT;
export const SHORE_STEPS = Object.freeze({ sink: [0, 5], swim: [1.6, 8.6], stand: [7.6, 8.8], walk: [8.8, 10.8], fisher: [8, 11], shake: [11, 12.2], cheer: [12.3, 13.3], settle: 13.9 });
const S = SHORE_STEPS;
const folkGround = crowdGround(SHORE_FOLK);
export const shoreGround = (x, z) => Math.max(friendsGround(x, z), folkGround(x, z), Math.hypot(x - L.fisher.x, z - L.fisher.z) < .9 ? 2.1 : 0);
export const SHORE_POSE = christopherPose([0, .2, 0], { orbitGround: shoreGround });
export const SHORE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [5, 2, -24], angle: -.2, distance: 12, height: 3 }, // far out, the ship goes down
    { t: 2.6, look: [.5, .6, -13], angle: .5, distance: 7, height: 2.2 }, // someone in the water
    { t: 5.4, look: [0, .6, -9], angle: -.5, distance: 6, height: 2 }, // swimming, swimming
    { t: 8.4, look: [0, .9, -4], angle: .35, distance: 5.6, height: 1.8 }, // sand under his feet
    { t: 10.8, look: [0, 1.3, -.4], angle: .12, distance: 5.8, height: 1.4 },
    { t: 12.4, look: [0, 1.4, 0], angle: .1, distance: 4.8, height: 1 }, // Portugal
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['shake', 'dolphin', 'plank']),
  shake: Object.freeze({ end: 6.6, shake: [.3, 3.4], cheer: [4.4, 5.6] }),
  dolphin: Object.freeze({ end: 8, turn: [0, 6], wave: [.6, 3.4], leap: [2, 5.6], cheer: [4.4, 5.8] }),
  plank: Object.freeze({ end: 8, lift: [.5, 5.6], spin: [1.6, 5], cheer: [6.4, 7.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  shake: view(6.8, { t: 1.6, look: [0, 1.6, 0], angle: .25, distance: 4.8, height: .8 }, { t: 4.6, look: [0, 1.6, 0], angle: -.2, distance: 5, height: .9 }),
  dolphin: view(8.2, { t: 1.8, look: [-1.6, 1.3, -5], angle: .2, distance: 9.6, height: 2.6 }, { t: 5.4, look: [-3.6, 1.3, -10], angle: .15, distance: 8.6, height: 2.4 }),
  plank: view(8.2, { t: 1.8, look: [0, 2, 0], angle: .2, distance: 6, height: 1 }, { t: 5.6, look: [0, 2, 0], angle: -.3, distance: 6, height: 1.2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** The plank that keeps him afloat, and the spray round him. */
function createFlotsam(THREE, scene, kit) {
  const plank = addGroup(THREE, scene, 'Plank'), board = addGroup(THREE, plank, 'Plank board'), b = shapesOf(THREE, kit)(board);
  b.box(0xa8743f, 0, 0, 0, 2.1, .14, .5); b.box(0x8a5a30, -.3, .08, .13, 1.1, .02, .07); b.box(0x8a5a30, .4, .08, -.12, .8, .02, .06); for (const x of [-.85, .85]) b.ball(0x4a4048, x, .09, 0, .05, .03, .05);
  const spray = createInstances(THREE, scene, 'Spray', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xeafaff), 24);
  const splash = (x, y, z, amount, t) => {
    for (let i = 0; i < 24; i++) { const u = (t * 1.3 + chance(i)) % 1, a = i * 2.39996, r = .3 + .9 * u; spray.put(i, [x + Math.sin(a) * r, y + .9 * Math.sin(Math.PI * u) * (.5 + chance(i + 3)), z + Math.cos(a) * r], .0001 + .075 * amount * (1 - u * .5)); }
  };
  return { plank, splash };
}

/** What the townspeople work at: the net in the water, the cooking fire and a sandcastle. */
function createChores(THREE, scene, kit) {
  const group = addGroup(THREE, scene, 'Chores'), own = shapesOf(THREE, kit)(group);
  for (const [x, z] of [[-10.4, -3], [-11.8, -1.8]]) for (let i = 1; i < 8; i++) own.ball(0xc8a060, x + .08 * i, 1.05 - .19 * i, z - .55 * i, .05, .05, .3);
  for (let i = 0; i < 24; i++) own.ball(i % 4 ? 0x9a8a6a : 0xd8452e, -10.6 + .42 * (i % 8) - .3, WATER_Y + .08, -7.4 - .45 * Math.floor(i / 8), .1, .07, .1);
  for (const s of [-1, 1]) own.pipe(0x6a4428, -.6 + s * .55, .3, 9.7, .05, .05, .6, 6);
  own.box(0x4a4048, -.6, .62, 9.7, 1.3, .06, .55); for (let i = 0; i < 4; i++) own.ball(0x8ab8d8, -1.05 + .3 * i, .7, 9.7, .07, .05, .22);
  const flames = addGroup(THREE, group, 'Flames', -.6, .1, 9.7), f = shapesOf(THREE, kit)(flames);
  for (const [x, h, tint] of [[-.2, .34, 0xff8a2e], [.05, .46, 0xffc23a], [.25, .3, 0xff6a2e]]) f.cone(tint, x, h / 2, 0, .14, h, 6);
  for (const [x, z, h] of [[3.8, 8.7, .55], [3.4, 8.5, .36], [4.2, 8.5, .36]]) { own.pipe(0xe6c484, x, h / 2, z, .17, .22, h, 8); own.cone(0xd8a860, x, h + .13, z, .2, .26, 8); }
  let time = 0;
  const draw = () => flames.scale.set(1, 1 + .18 * Math.sin(time * 9) + .08 * Math.sin(time * 14), 1);
  return { update(dt) { time += dt; draw(); }, reset() { time = 0; draw(); } };
}

export function createShoreScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'shore'), ...SHORE_POSE, renderScene: scene, intro: SHORE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xffdcb0, fog: [40, 115], hemisphere: [0xfff2e0, 0x9a7a5a, 2.1], sun: { color: 0xffd8a0, intensity: 2.1, position: [-6, 9, 7] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene), sea = createSea(THREE, scene, { edge: SHORE_Z + 1, level: WATER_Y });
  createShore(THREE, scene, kit, { keep: [...Object.values(SHORE_PLACES).map(([x, z]) => [x, z, 1.6]), [0, 0, 1.5], [L.fisher.x, L.fisher.z, 2], ...SHORE_FOLK.flatMap(entry => (entry.path ?? [entry.at]).map(([x, z]) => [x, z, 1]))] });
  const friends = createShoreFriends(THREE, scene, kit, { sound });
  const man = createPerson(THREE, scene, kit, 'columbus', { ...L.christopher, sound });
  const fisher = createPerson(THREE, scene, kit, 'fisher', { ...L.fisher, sound });
  const crowd = createCrowd(THREE, scene, kit, SHORE_FOLK, { sound }), chores = createChores(THREE, scene, kit);
  const flotsam = createFlotsam(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 60 });
  const route = createPathMover([[1.5, 0, -15], [-.8, 0, -11], [.6, 0, -7.5], [0, 0, -4.2]]);
  const ashore = createPathMover([[0, 0, -4.2], [.3, 0, -2], [0, 0, 0]]);
  const hurry = createPathMover([[L.fisherFrom.x, 0, L.fisherFrom.z], [-11.6, 0, 2], [L.fisher.x, 0, L.fisher.z]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  /** The plank lies on the sand where he left it. */
  function beach() { flotsam.plank.position.set(L.plank.x, .08, L.plank.z); flotsam.plank.rotation.set(0, L.plank.yaw, 0); }
  function calm() {
    resetTravel(man.travel); man.object.position.y = 0; man.object.rotation.x = 0; man.update(0);
    resetTravel(fisher.travel); fisher.update(0);
    Object.assign(friends.state, { escort: null, sunk: 1, leap: 0 }); beach(); flotsam.splash(0, 0, 0, 0, 0);
  }

  function opening(t, dt) {
    const swimming = t < S.walk[0], way = swimming ? route.progress(smooth(part(t, S.swim))) : ashore.progress(smooth(part(t, S.walk)));
    const afloat = 1 - smooth(part(t, S.stand));
    heading = turnToward(heading, t < S.walk[1] - .3 ? way.yaw : L.christopher.yaw, dt);
    const fishing = hurry.progress(smooth(part(t, S.fisher)));
    Object.assign(man.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, swim: afloat,
      walk: hold(t, [S.walk[0], S.walk[1] - .3], .3), shake: hold(t, S.shake, .5), cheer: hold(t, S.cheer, .6) });
    // Chest deep in the water, leaning forward; rising as the sand comes up under him.
    man.object.position.y = -1.25 * afloat + .06 * Math.sin(t * 3) * afloat; man.object.rotation.x = .5 * afloat; man.object.rotation.order = 'YXZ';
    if (afloat > 0) { // the plank before him, then dropped on the sand
      const ahead = 1.25, fx = way.position[0] + Math.sin(heading) * ahead, fz = way.position[2] + Math.cos(heading) * ahead, k = 1 - afloat;
      flotsam.plank.position.set(lerp(fx, L.plank.x, k), lerp(WATER_Y + .1 + .05 * Math.sin(t * 3), .08, k), lerp(fz, L.plank.z, k));
      flotsam.plank.rotation.set(0, lerp(heading, L.plank.yaw, k), .08 * Math.sin(t * 2.3) * afloat);
    } else beach();
    flotsam.splash(way.position[0], WATER_Y, way.position[2], hold(t, [S.swim[0], S.stand[0]], .5), t);
    friends.state.sunk = smooth(part(t, S.sink));
    friends.state.escort = t < S.stand[1] ? { x: way.position[0] - 3 - 3 * smooth(part(t, S.stand)), z: Math.min(way.position[2] - .5, -7.5) - 5.5 * smooth(part(t, [7, 8.8])), yaw: smooth(part(t, [7, 8.8])) * Math.PI / 2 } : null;
    Object.assign(fisher.travel, { weight: 1, x: fishing.position[0], z: fishing.position[2], yaw: t < S.fisher[1] - .4 ? fishing.yaw : L.fisher.yaw, walk: hold(t, [S.fisher[0], S.fisher[1] - .3], .3), wave: hold(t, [11, 12.6], .7) });
    if (clock.passed(.1)) sound('sea');
    if (clock.passed(S.swim[0])) sound('swim');
    if (clock.passed(3)) sound('dolphin');
    if (clock.passed(S.stand[1])) { sound('splash'); sparkle(0, .4, -4, 0xbfe8ff, 16); }
    if (clock.passed(S.shake[0])) sound('splash');
    if (clock.passed(11.1)) sound('hello');
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.8, 0, 0xffd23a); }
  }

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], cheer = hold(n, I.cheer, .6), travel = man.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.christopher.yaw, cheer });
    if (now === 'shake') { // drops fly everywhere
      travel.shake = hold(n, I.shake, .6);
      flotsam.splash(0, .6, 0, travel.shake, n);
      if (trick.passed(I.shake[0]) || trick.passed(1.8)) sound('splash');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd23a); }
    } else if (now === 'dolphin') { // his friend from the sea says goodbye with a leap
      const back = smooth(part(n, [I.turn[0], I.turn[0] + 1])) * (1 - smooth(part(n, [I.turn[1], I.turn[1] + 1])));
      Object.assign(travel, { yaw: L.christopher.yaw + (Math.PI + .4 - L.christopher.yaw) * back, wave: hold(n, I.wave, .7) });
      friends.state.leap = hold(n, I.leap, .7);
      if (trick.passed(I.wave[0])) sound('hello');
      if (trick.passed(I.leap[0])) { sound('dolphin'); sparkle(SHORE_PLACES.dolphin[0], 1.6, SHORE_PLACES.dolphin[1], 0xbfe8ff, 20); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // thank you, good plank: up it goes and round
      const up = hold(n, I.lift, .9), turn = TAU * smooth(part(n, I.spin));
      Object.assign(travel, { lift: up, yaw: L.christopher.yaw + turn });
      const rise = smooth(part(n, [I.lift[0], I.lift[0] + 1])) - smooth(part(n, [I.lift[1], I.lift[1] + 1]));
      flotsam.plank.position.set(lerp(L.plank.x, Math.sin(travel.yaw) * .55, rise), lerp(.08, 2.7, rise) + arc(rise, .3), lerp(L.plank.z, Math.cos(travel.yaw) * .55, rise));
      flotsam.plank.rotation.set(0, lerp(L.plank.yaw, travel.yaw, rise), 0);
      if (trick.passed(I.lift[0])) sound('boat');
      if (trick.passed(2.4)) sparkle(0, 3, 0, 0xffe07a);
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd23a); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [man, fisher, crowd, chores, friends, sea, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, man, fisher, crowd, chores, friends, sea, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = 0; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.shore, tapTargets: [
    { ...targetOf(man), cinematic: story.cinematic, onTap: story.onTap },
    ...[fisher, ...crowd.targets, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
