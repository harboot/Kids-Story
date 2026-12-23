import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { addGroup } from '../../core/geometry.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { wukongPose } from './camera.js';
import { createHero } from './characters.js';
import { createWhiteHorse, seatRider } from './horse.js';
import { createMagicCloud, createMagicPuff, leapArc } from './magic.js';
import { metadata } from './metadata.js';
import { addMonkeySky } from './sky.js';
import { VILLAGE_LAYOUT, bridgeDeck, createVillage, villageGround } from './village.js';
import { createBuffalo, createFarmer, createKiteKids, createVendor } from './village-people.js';

// Scene 8, "Journey to the West": a village on the road. At the market, Zhu Bajie gobbles
// a whole pile of buns and gives a big yawn; Tang (on his white horse) and Wukong come up
// the road, and Bajie joins them with a happy belly wobble. They cross the stone bridge,
// where Sha Wujing wades up out of the river and lifts the luggage high. The ending: the
// four set off north toward the mountains in the golden afternoon: Tang on the horse,
// Wukong on his magic cloud, Bajie and Sha walking behind. Taps: Wukong spins on his
// cloud; Tang rings his staff; Bajie (story tap) eats a bun, yawns and naps; Sha lifts
// the luggage; the horse, the bun seller, the farmer, the buffalo, the ducks, the
// lanterns, the kite children.
const TAU = Math.PI * 2;
export const WEST_LAYOUT = Object.freeze({
  horse: [[[-3.4, 13.5], [-3.6, 5.4]], [[-3.6, 5.4], [-1.6, 2.6], [.6, 2], [6, 2]], [[6, 2], [6.2, -.6], [5.4, -3.4]]],
  wukong: [[[-2.3, 13.7], [-2.5, 5.8]], [[-2.5, 5.8], [-.8, 3.4], [.6, 3.1], [5.2, 3.1]]],
  cloud: [[5.4, 3.6], [4.8, 0], [4.2, -4.8]], cloudHeight: .9,
  bajie: [[[-5.6, 2.6]], [[-5.6, 2.6], [-2.6, 2.6], [.6, 2.5], [4.6, 2.5]], [[4.6, 2.5], [5, -.2], [4.4, -1.6]]],
  sha: [[[4.4, 5.2], [6.4, 4.8]], [[6.4, 4.8], [6.9, 1.4], [6.5, -1.6]]],
  vendor: [-8.3, 2.6, Math.PI / 2], farmer: [10.2, -3.4, -1.2], buffalo: [9.2, 4.8, 2.2],
  kids: [-1.6, 8.6, .3],
});
const L = WEST_LAYOUT;
export const westGround = villageGround;
export const WEST_STEPS = Object.freeze({ arrive: [0, 3.6], eat: [.3, 2.6], buns: [.6, 2.4], yawn: [2.6, 3.6], join: 3.9,
  walk: [5, 8.6], bajieWalk: [5.6, 9], shaRise: [8.2, 9.4], heave: 9.6, hop: [10.1, 10.7], ending: [10.6, 13.6],
  bajieEnd: [10.9, 13.8], shaEnd: [10.8, 13.8], settle: 14 });
const S = WEST_STEPS;
export const WEST_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Bajie gobbles the buns at the market, and yawns.
    { t: 0, look: [-5.6, 1.3, 2.6], angle: .9, distance: 4.4, height: .6 },
    { t: 2.6, look: [-5.4, 1.3, 2.8], angle: .6, distance: 5, height: .7 },
    // Tang and Wukong come up the road; Bajie joins them.
    { t: 4.3, look: [-4.4, 1.4, 4.4], angle: .3, distance: 7, height: 1.2 },
    // Over the stone bridge.
    { t: 6.6, look: [.8, 1.4, 2.6], angle: .9, distance: 8, height: 1.4 },
    // Sha wades out of the river and lifts the luggage.
    { t: 8.8, look: [5.6, 1, 4], angle: 1.7, distance: 6, height: 1.8 },
    { t: 10.4, look: [5.6, 1.4, 1.6], angle: 1.6, distance: 6.4, height: 1.6 },
    // The four set off toward the mountains (from behind, to one side).
    { t: 11.8, look: [5, 1.4, -2], angle: .55, distance: 6.6, height: 1.6 },
    { t: 12.9, look: [5, 2.4, -6], angle: .35, distance: 9, height: 1.4 },
  ],
});
// Bajie's story tap: a bun, a big yawn, a little nap.
export const NAP = Object.freeze({ munch: [.1, 1.3], yawn: [1.4, 2.4], nap: [2.5, 4.2], end: 4.7 });
export const NAP_CINEMATIC = Object.freeze({
  duration: 4.9, fromPose: true, absolute: true,
  keys: [{ t: .6, look: [4.4, 1.2, -1.6], angle: -.6, distance: 7, height: 2.5 }, { t: 1.4, look: [4.4, 1.2, -1.6], angle: -1.4, distance: 4, height: .6 },
    { t: 3.6, look: [4.4, 1, -1.6], angle: -1.2, distance: 3.8, height: .7 }],
});
// Wukong's tap: he spins round once on his cloud.
export const SPIN = Object.freeze({ turn: [.1, 1.9], end: 2.2 });

/** Where a walker is at progress k (0..1) along points, by length, and its heading. */
function along(points, k) {
  if (points.length === 1) return { x: points[0][0], z: points[0][1], yaw: null };
  const lens = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) { const d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]); lens.push(d); total += d; }
  let left = Math.max(0, Math.min(1, k)) * total;
  for (let i = 0; i < lens.length; i++) {
    if (left <= lens[i] || i === lens.length - 1) {
      const f = lens[i] > 0 ? Math.min(1, left / lens[i]) : 0, [ax, az] = points[i], [bx, bz] = points[i + 1];
      return { x: ax + (bx - ax) * f, z: az + (bz - az) * f, yaw: Math.atan2(bx - ax, bz - az) };
    }
    left -= lens[i];
  }
  return { x: points[0][0], z: points[0][1], yaw: 0 };
}
/** Follows legs of a route: legs[i] over windows[i]; between windows it waits at the leg's end. */
function route(legs, windows, t) {
  let at = along(legs[0], 0), moving = 0;
  for (let i = 0; i < legs.length; i++) {
    if (t < windows[i][0]) break;
    const k = smooth(span(t, windows[i]));
    at = along(legs[i], k);
    moving = Math.max(moving, hold(t, [windows[i][0], windows[i][1] - .2], .3));
  }
  return { ...at, moving };
}
const lastOf = legs => legs[legs.length - 1][legs[legs.length - 1].length - 1];

// The camera orbits freely through 360° around the main character.
export const WEST_POSE = wukongPose([L.cloud[2][0], L.cloudHeight + 1.2, L.cloud[2][1]], { orbitGround: westGround });

export function createWestScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'west'), ...WEST_POSE, renderScene: scene, intro: WEST_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xf0d8b0, fog: [28, 85], fogColor: 0xf4dcb8,
    hemisphere: [0xfff0d8, 0x9a8a6a, 2.2],
    sun: { color: 0xffd8a0, intensity: 2.1, position: [-8, 8, -10] },
  });
  addMonkeySky(THREE, scene, { top: 0x7aaee0, horizon: 0xfad8a8, clouds: 0xfff0dc, sun: { direction: [-.5, .3, -.7], color: 0xffd890, size: 5 } });
  const sound = createStorySound(audio);
  const puff = createMagicPuff(THREE, scene, { count: 40 });
  const sparkles = createSparkles(THREE, scene, { count: 44, name: 'West sparkles' });
  const set = createVillage(THREE, scene, kit);
  const [hx, hz] = lastOf(L.horse), [wx, wz] = L.cloud[L.cloud.length - 1], [bx, bz] = lastOf(L.bajie), [sx, sz] = lastOf(L.sha);
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: wx, z: wz, yaw: Math.PI, sound });
  const tang = createHero(THREE, scene, kit, 'tang', { sound });
  const horse = createWhiteHorse(THREE, scene, kit, { x: hx, z: hz, yaw: Math.PI, sound });
  seatRider(THREE, horse, tang);
  const bajie = createHero(THREE, scene, kit, 'bajie', { x: bx, z: bz, yaw: Math.PI, sound });
  const sha = createHero(THREE, scene, kit, 'sha', { x: sx, z: sz, yaw: Math.PI, sound });
  const cloud = createMagicCloud(THREE, scene, kit, { x: wx, y: L.cloudHeight, z: wz });
  const vendor = createVendor(THREE, scene, kit, { x: L.vendor[0], z: L.vendor[1], yaw: L.vendor[2], sound });
  const T = VILLAGE_LAYOUT.terraces;
  const farmerStep = Math.min(T.count, 1 + Math.floor((L.farmer[0] - T.from) / T.step));
  const farmer = createFarmer(THREE, scene, kit, { x: L.farmer[0], z: L.farmer[1], yaw: L.farmer[2], ground: farmerStep * T.rise, sound });
  const buffalo = createBuffalo(THREE, scene, kit, { x: L.buffalo[0], z: L.buffalo[1], yaw: L.buffalo[2], ground: T.rise, sound });
  const kids = createKiteKids(THREE, scene, kit, { id: 'kite-children', x: L.kids[0], z: L.kids[1], yaw: L.kids[2], sound });
  // A bun in Bajie's left hand while he eats.
  const bajieBun = addGroup(THREE, bajie.rig.joints.get('leftWrist'), 'Bajie bun', 0, -.1, .06);
  kit.mesh(kit.round, kit.matte(0xfaf4e8), 0, 0, 0, .1, .08, .1, bajieBun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !bajie.busy && !sha.busy && !wukong.busy,
    onSettle() { for (const hero of [wukong, bajie, sha]) resetTravel(hero.travel); } });
  const point = { x: 0, y: 0, z: 0 };
  const burst = (x, y, z, options) => { point.x = x; point.y = y; point.z = z; sparkles.emit(point, options); };
  const nap = createActionClock(NAP.end, { onEnd() { bajie.expression = 'smile'; } });
  const storyTap = createStoryTap({ plan: NAP_CINEMATIC,
    ready: () => clock.settled && !nap.active && !bajie.busy,
    playing: () => nap.active,
    start() { nap.start(); sound('munch'); },
    react() { bajie.onTap(); } });
  const spin = createActionClock(SPIN.end);
  const yaws = { horse: 0, wukong: 0, bajie: -Math.PI / 2, sha: -1.4 };
  let idle = 0, zz = 0;

  // Places a walker (a hero or the horse) and returns the heading it wants.
  const place = (obj, key, at, step, yOffset = 0) => {
    if (at.yaw !== null && at.moving > .05) yaws[key] = turnToward(yaws[key], at.yaw, step, 3);
    obj.position.set(at.x, bridgeDeck(at.x, at.z) + yOffset, at.z);
    return yaws[key];
  };

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    idle += step;
    const t = clock.update(dt), settled = clock.settled;
    let bunShown = false;
    if (!settled) {
      if (clock.passed(.1)) sound('munch');
      // Tang on the horse: up the road, over the bridge, then north.
      const h = route(L.horse, [S.arrive, S.walk, S.ending], t);
      if (t < .05) yaws.horse = h.yaw;
      horse.object.rotation.y = place(horse.object, 'horse', h, step);
      horse.pose(dt, { walk: h.moving });
      // Wukong: walking beside the horse, then up onto his cloud and away.
      const onCloud = t >= S.hop[0];
      const c = along(L.cloud, smooth(span(t, S.ending)));
      const w = route(L.wukong, [S.arrive, S.walk], t);
      if (t < .05) yaws.wukong = w.yaw;
      const hk = smooth(span(t, S.hop));
      const wxNow = onCloud ? (t < S.hop[1] ? w.x + (c.x - w.x) * hk : c.x) : w.x, wzNow = onCloud ? (t < S.hop[1] ? w.z + (c.z - w.z) * hk : c.z) : w.z;
      if (onCloud && t > S.ending[0]) yaws.wukong = turnToward(yaws.wukong, c.yaw, step, 3);
      else if (!onCloud && w.moving > .05) yaws.wukong = turnToward(yaws.wukong, w.yaw, step, 3);
      cloud.object.visible = t >= S.hop[0] - .2;
      cloud.object.position.set(c.x, L.cloudHeight + .05 * Math.sin(idle * 1.6), c.z);
      cloud.object.rotation.y = onCloud ? yaws.wukong - Math.PI : 0;
      cloud.pose({ fly: hold(t, [S.ending[0], S.ending[1] - .3], .4) });
      Object.assign(wukong.travel, { weight: 1, x: wxNow, z: wzNow, yaw: yaws.wukong, walk: onCloud ? 0 : w.moving,
        surf: smooth(span(t, [S.hop[1] - .2, S.hop[1] + .2])), cheer: hold(t, [S.join, S.join + 1.4], .7) });
      wukong.object.position.y = (t < S.hop[0] ? bridgeDeck(w.x, w.z) : 0) + (onCloud ? (t < S.hop[1] ? leapArc(hk, 1.2) + (L.cloudHeight + .26) * hk : L.cloudHeight + .26) : 0);
      if (clock.passed(S.hop[0] - .2)) { puff.emit({ x: L.cloud[0][0], y: 1, z: L.cloud[0][1] }, { amount: 14, size: .4, spread: 1 }); sound('whoosh'); }
      // Bajie: buns, a yawn, a happy wobble, then he follows along.
      const b = route(L.bajie, [[0, 0], S.bajieWalk, S.bajieEnd], t);
      if (b.moving > .05) yaws.bajie = turnToward(yaws.bajie, b.yaw, step, 3);
      else if (t > S.yawn[1] && t < S.bajieWalk[0]) yaws.bajie = turnToward(yaws.bajie, .4, step, 2.5);
      Object.assign(bajie.travel, { weight: 1, x: b.x, z: b.z, yaw: yaws.bajie, walk: b.moving, munch: hold(t, S.eat, .4), yawn: hold(t, S.yawn, .8) });
      bajie.object.position.y = bridgeDeck(b.x, b.z);
      bunShown = t > S.eat[0] && t < S.eat[1];
      set.buns.forEach((bun, i) => { bun.visible = t < S.buns[0] + i * (S.buns[1] - S.buns[0]) / set.buns.length; });
      if (clock.passed(1.2) || clock.passed(2)) sound('munch');
      if (clock.passed(S.yawn[0])) sound('yawn');
      if (clock.passed(S.join)) { bajie.onTap(); burst(-5.4, 1.8, 2.8, { amount: 10, spread: .8, tint: 0xffd64a }); }
      // Sha wades up out of the river and lifts the luggage; then follows.
      const rise = smooth(span(t, S.shaRise));
      const s = route(L.sha, [S.shaRise, S.shaEnd], t);
      if (s.moving > .05) yaws.sha = turnToward(yaws.sha, s.yaw, step, 3);
      Object.assign(sha.travel, { weight: 1, x: s.x, z: s.z, yaw: yaws.sha, walk: s.moving });
      sha.object.position.y = -1.5 * (1 - rise);
      sha.object.visible = t > S.shaRise[0] - .05;
      if (clock.passed(S.shaRise[0])) { sound('splash'); puff.emit({ x: 4.4, y: 0, z: 5.2 }, { amount: 16, size: .35, spread: 1.2 }); }
      if (clock.passed(S.heave)) sha.onTap();
      if (clock.passed(S.arrive[0] + 1.6)) sound('hooves');
      if (clock.passed(S.ending[0])) sound('cheer');
      vendor.act.offer = hold(t, [S.join - .6, S.walk[0] + .4], .5);
    } else {
      horse.object.position.set(hx, 0, hz);
      yaws.horse = turnToward(yaws.horse, Math.PI, step, 2.4);
      horse.object.rotation.y = yaws.horse;
      horse.pose(dt, { graze: 0 });
      cloud.object.visible = true;
      cloud.object.position.set(wx, L.cloudHeight + .05 * Math.sin(idle * 1.6), wz);
      const sp = spin.update(dt);
      const extra = sp >= 0 ? smooth(span(sp, SPIN.turn)) * TAU : 0;
      cloud.object.rotation.y = extra;
      Object.assign(wukong.travel, { weight: 1, x: wx, z: wz, yaw: Math.PI + extra, surf: 1, walk: 0, cheer: 0 });
      wukong.object.position.y = L.cloudHeight + .26 + .05 * Math.sin(idle * 1.6);
      sha.object.visible = true;
      sha.object.position.y = 0;
      for (const b of set.buns) b.visible = false;
      vendor.act.offer = 0;
    }
    // Bajie's story tap: a bun, a big yawn, a little nap (with sleepy sparkles).
    const n = nap.update(dt);
    if (n >= 0) {
      bajie.travel.munch = hold(n, NAP.munch, .5);
      bajie.travel.yawn = hold(n, NAP.yawn, .8);
      bajie.travel.crouch = .5 * hold(n, NAP.nap, .5);
      bajie.expression = n > NAP.nap[0] + .2 && n < NAP.nap[1] ? 'sleepy' : 'smile';
      bunShown = n > NAP.munch[0] && n < NAP.munch[1];
      zz += step;
      if (n > NAP.nap[0] && n < NAP.nap[1] && zz > .5) { zz = 0; burst(bx, 2, bz, { amount: 3, spread: .3, tint: 0xffffff }); }
      if (nap.passed(NAP.yawn[0])) sound('yawn');
    } else if (settled) { bajie.travel.munch = 0; bajie.travel.yawn = 0; bajie.travel.crouch = 0; }
    bajieBun.visible = bunShown;
    for (const thing of [wukong, tang, bajie, sha, vendor, farmer, buffalo, kids, cloud, set]) thing.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, nap, spin, storyTap]) action.reset();
    yaws.horse = 0; yaws.wukong = 0; yaws.bajie = -Math.PI / 2; yaws.sha = -1.4; idle = 0; zz = 0;
    for (const hero of [wukong, bajie, sha]) hero.reset();
    bajie.expression = 'smile';
    tang.reset(); tang.travel.ride = 1;
    for (const thing of [horse, vendor, farmer, buffalo, kids, cloud, set]) thing.reset();
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeColoredParts(THREE, scene); // many characters: fewer draw calls on phones

  return template.complete({
    update, reset, music: MUSIC.west,
    tapTargets: [
      { ...wukong, onTap() {
        if (!clock.settled || spin.active) { wukong.onTap(); return; }
        spin.start(); cloud.spin(); sound('whoosh');
      } },
      tang, { ...bajie, cinematic: storyTap.cinematic, onTap: storyTap.onTap }, sha, horse, vendor, farmer, buffalo, kids,
      { id: 'magic-cloud', object: cloud.object, hit: cloud.hit, onTap() { if (clock.settled && !spin.active) { spin.start(); cloud.spin(); } sound('whoosh'); } },
      { id: 'ducks', object: set.ducks.object, hit: set.ducks.hit, onTap() { set.ducks.tap.trigger(); sound('chatter'); } },
      { id: 'lanterns', object: set.lanterns.object, hit: set.lanterns.hit, onTap() { set.lanterns.tap.trigger(); sound('chime'); } },
    ].map(toTapTarget),
  });
}
