import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createStorySound } from './audio.js';
import { FARM_POSE } from './camera.js';
import { createFarmFriends } from './farm-friends.js';
import { createFarm } from './farm.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { PICKER, RACK, createBed, createBerry, createFarmRobot, createStalk } from './picker.js';
import { createKit, lerp } from './props.js';
import { createRaka, rakaView } from './raka.js';
import { createTobo } from './tobo.js';

// Scene 4, "The Farm Robot": Tobo tastes a green strawberry (sour!), the farm robot looks at
// every berry, blows the leaves aside and picks only the red ones with soft fingers.
export const FARM_LAYOUT = Object.freeze({
  raka: Object.freeze({ x: 2.4, z: 2.5, yaw: -.25 }), tobo: Object.freeze({ x: 4.2, z: 2.4, yaw: -.5 }), pot: Object.freeze([5.4, 2.7]),
  bed: Object.freeze([0, -1.4]), lane: -2.4, start: -4.2, gift: .5, around: 5.6,
});
const L = FARM_LAYOUT;
export const BERRY_Z = L.bed[1];
/** The berries hanging under the rack: [x, ripe]. */
export const BERRIES = Object.freeze([[-3.6, 0], [-2.7, 1], [-1.8, 1], [-.9, 0], [0, 1], [.9, 0], [1.8, 1], [2.7, 1], [3.6, 0]].map(Object.freeze));
/** The three picked in the opening, and the one given to Raka. */
export const PICKS = Object.freeze([2, 4, 6]);
export const GIFT = 7;
const PICK_TIME = 2, FIRST_PICK = 5.6;
export const FARM_STEPS = Object.freeze({ taste: [.4, 1.6], sour: [1.7, 3.2], drive: [1.6, 3], scan: [3, 4.6], blow: [4.4, 5.6], pick: [FIRST_PICK, FIRST_PICK + PICK_TIME * 3], cheer: [11.8, 13.2], settle: 13.8 });
const S = FARM_STEPS;
export const RAKA_VIEW = rakaView(L.raka);
export const farmGround = (x, z) => (z > 1.6 && x > 1.4 && x < 5.2 ? 1.7 : z < -.6 ? 2 : .3);
export const PLAYS = Object.freeze({ order: Object.freeze(['scan', 'blow', 'give']),
  scan: Object.freeze({ end: 8 }), blow: Object.freeze({ end: 7 }),
  give: Object.freeze({ end: 15, pick: [.3, 2.5], out: [2.7, 6], offer: [6, 6.8], hand: [6.9, 8], back: [8.8, 9.4], home: [9.6, 12.9], grow: [13.2, 14.4] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const PLAY_CINEMATICS = Object.freeze({
  scan: view(8.1, { t: 1.8, look: [-2, 1.4, -2.3], angle: .12, distance: 5.6, height: 1.7 }, { t: 6.4, look: [2, 1.4, -2.3], angle: -.12, distance: 5.6, height: 1.7 }),
  blow: view(7.1, { t: 1.8, look: [.45, 1.4, -2.2], angle: -.3, distance: 4.8, height: 1.7 }, { t: 5.4, look: [.45, 1.4, -2.2], angle: -.12, distance: 4.8, height: 1.6 }),
  give: view(15.1, { t: 1.8, look: [2.7, 1.3, -2.2], angle: -.1, distance: 5.6, height: 1.9 }, { t: 4.4, look: [5, 1.2, -1], angle: -.4, distance: 6.4, height: 2.8 }, { t: 7, look: [2.7, 1.1, .8], angle: -.75, distance: 6, height: 2.9 }, { t: 9.4, look: [2.7, 1.1, .8], angle: -.7, distance: 6, height: 2.9 }, { t: 12.6, look: [3.2, 1.3, -2], angle: -.2, distance: 6.4, height: 2.6 }),
});
export const FARM_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [4.4, 1.3, 2.4], angle: -.35, distance: 5.4, height: 3.4 }, // Tobo tastes a green one
    { t: 2.6, look: [4.3, 1.3, 2.4], angle: -.3, distance: 5.4, height: 3.4 },
    { t: 4, look: [-2.4, 1.4, -2.3], angle: .15, distance: 5.8, height: 1.7 }, // the robot looks, seen under the rack
    { t: 5.8, look: [-1.8, 1.3, -2.1], angle: .35, distance: 4.4, height: 1.7 }, // the soft hand
    { t: 8.4, look: [0, 1.4, -2.2], angle: .2, distance: 4.8, height: 1.7 },
    { t: 10.8, look: [1.8, 1.4, -2.2], angle: -.15, distance: 5.6, height: 1.8 },
    { t: 12.4, look: [1.6, 1.3, -1.4], angle: 0, distance: 8.4, height: 3 },
  ],
});
/** Where a picked berry lies in the basket (slot 0..2), for a robot at [x, z] turned `yaw`. */
export function basketSpot(slot, x, z, yaw, out = []) {
  const [bx, by, bz] = PICKER.basket, lx = bx + (slot - 1) * .2;
  out[0] = x + lx * Math.cos(yaw) + bz * Math.sin(yaw); out[1] = by + .02; out[2] = z - lx * Math.sin(yaw) + bz * Math.cos(yaw);
  return out;
}

export function createFarmScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'farm'), ...FARM_POSE, orbitGround: farmGround, renderScene: scene, intro: FARM_INTRO });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xbfe4f7, hemisphere: [0xf4fbff, 0xa8c890, 2.3], sun: { color: 0xfff0c8, intensity: 1.9, position: [4, 9, 6] } });
  const sound = createStorySound(audio);
  createFarm(THREE, scene, kit);
  const friends = createFarmFriends(THREE, scene, kit, { sound });
  createBed(THREE, scene, kit, { name: 'Strawberry bed', length: 9.4, high: true }).position.set(L.bed[0], 0, L.bed[1]);
  const stalks = kit.group(scene, 'Stalks', 0, 0, 0);
  for (const [x] of BERRIES) createStalk(kit, stalks, x, BERRY_Z);
  const berries = BERRIES.map(([, ripe], i) => createBerry(THREE, scene, kit, { name: `Berry ${i + 1}`, ripe: !!ripe }));
  // A leaf in front of every ripe berry's stalk, which the fan lifts aside.
  const leaves = BERRIES.map(([x], i) => {
    const leaf = kit.group(scene, `Leaf ${i + 1}`, x, RACK.berry + .22, BERRY_Z), s = kit.shapes(leaf);
    s.ball(0x57b85a, 0, -.08, .11, .15, .14, .025); s.box(0x3f9e4a, 0, -.08, .136, .016, .2, .006); s.pipe(0x3f9e4a, 0, .03, .05, .012, .012, .14, 6).rotation.x = .9;
    return leaf;
  });
  const rings = BERRIES.map(([x, ripe], i) => {
    const ring = kit.group(scene, `Ripe light ${i + 1}`, x, RACK.berry, BERRY_Z + .14), material = new THREE.MeshBasicMaterial({ color: ripe ? 0x6dff8a : 0xffd24a });
    material.userData.recolors = true; kit.mesh(new THREE.TorusGeometry(.19, .018, 6, 28), material, 0, 0, 0, 1, 1, 1, ring);
    return ring;
  });
  // Tobo's flower pot with a green berry on a stick.
  const pot = kit.shapes(kit.group(scene, 'Pot', L.pot[0], 0, L.pot[1])); pot.pipe(0xd9704a, 0, .3, 0, .34, .25, .6, 16); pot.pipe(0x6b4630, 0, .6, 0, .3, .3, .04, 16); pot.pipe(0x3f9e4a, 0, .8, 0, .025, .025, .4, 6); for (const side of [-1, 1]) pot.ball(0x57b85a, side * .17, .78, 0, .19, .05, .12).rotation.z = side * .35;
  const sour = createBerry(THREE, scene, kit, { name: 'Sour berry', ripe: false });
  const robot = createFarmRobot(THREE, scene, kit);
  const tobo = createTobo(THREE, scene, kit, L.tobo), raka = createRaka(THREE, scene, kit, L.raka);
  const sparkles = createSparkles(THREE, scene, { count: 100 });
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 10, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: .25, tint, ...options });
  const handSpot = new THREE.Vector3(L.raka.x + .15, 1.12, L.raka.z - .42);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const play = createActionClock(Math.max(...PLAYS.order.map(key => PLAYS[key].end)), { onEnd: calm });
  let next = 0, now = PLAYS.order[0];
  const ready = () => clock.settled && !play.active;
  const story = {
    cinematic: () => (ready() ? PLAY_CINEMATICS[PLAYS.order[next]] : null),
    onTap() { if (!ready()) { sound('beep'); return; } now = PLAYS.order[next]; next = (next + 1) % PLAYS.order.length; play.start(); },
  };
  const reaction = (duration, variations, cue) => {
    let variation = 0, wanted = 0, amount = 0;
    const tap = createTapReaction({ duration, variations, apply(t, v) { variation = v; wanted = hold(t * duration, [.02, duration - .8], .6); }, rest() { wanted = 0; } });
    return {
      get variation() { return variation; },
      onTap() { sound(cue); tap.trigger(); },
      step(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); return amount; },
      reset() { tap.reset(); variation = 0; wanted = amount = 0; },
    };
  };
  const toboTap = reaction(2.4, 2, 'toot'), rakaTap = reaction(2.4, 2, 'hello');

  const YAW = 0; // facing the camera, behind the rack
  const pose = { x: L.start, z: L.lane, yaw: YAW, h: RACK.berry, reach: PICKER.rest, grip: 0, fan: 0, look: 0 };
  const drive = changes => { Object.assign(pose, { z: L.lane, yaw: YAW, h: RACK.berry, reach: PICKER.rest, grip: 0, fan: 0, look: 0 }, changes); robot.place(pose.x, pose.z, pose); };
  const basket = [0, 0, 0];
  const hang = i => berries[i].position.set(BERRIES[i][0], RACK.berry, BERRY_Z);
  const lay = (i, slot) => { basketSpot(slot, pose.x, pose.z, pose.yaw, basket); berries[i].position.set(basket[0], basket[1], basket[2]); };
  /**
   * One berry picked, u = 0..1: the cart rolls from `from` to it, the hand reaches out, closes,
   * draws back and sets the berry in the basket (slot). Returns nothing; it places all.
   */
  function pick(i, slot, from, u) {
    const x = BERRIES[i][0], go = smooth(span(u, [0, .25])), out = smooth(span(u, [.25, .45])) * (1 - smooth(span(u, [.58, .76])));
    const down = smooth(span(u, [.76, .88])), up = smooth(span(u, [.94, 1]));
    const h = RACK.berry - .85 * down * (1 - up), grip = u < .45 ? smooth(span(u, [.42, .5])) : 1 - smooth(span(u, [.88, .94]));
    drive({ x: lerp(from, x, go), h, reach: lerp(PICKER.rest, PICKER.reach, out), grip: Math.max(grip, u >= .5 && u < .88 ? 1 : 0), look: 1 - down });
    if (u < .5) hang(i);
    else {
      basketSpot(slot, pose.x, pose.z, pose.yaw, basket);
      const fall = smooth(span(u, [.86, .98]));
      berries[i].position.set(lerp(x, basket[0], fall), lerp(h, basket[1], fall), lerp(L.lane + pose.reach + .1, basket[2], fall));
    }
  }
  /** The way from the gift berry, round the end of the rack, to Raka: [x, z] at u = 0..1. */
  const WAY = [[BERRIES[GIFT][0], L.lane], [L.around, L.lane], [L.around, L.gift], [BERRIES[GIFT][0], L.gift]];
  const round = u => { const k = Math.min(2.999, Math.max(0, u) * 3), i = Math.floor(k), f = k - i; return [lerp(WAY[i][0], WAY[i + 1][0], f), lerp(WAY[i][1], WAY[i + 1][1], f)]; };
  const settleBerries = () => BERRIES.forEach((_, i) => { berries[i].scale.setScalar(1); const slot = PICKS.indexOf(i); if (slot >= 0) lay(i, slot); else hang(i); });
  const open = amount => leaves.forEach((leaf, i) => { leaf.rotation.z = amount * (i % 2 ? 1.5 : -1.5); leaf.rotation.x = -.5 * amount; });
  const lights = show => rings.forEach((ring, i) => { const k = show(i); ring.visible = k > .02; ring.scale.setScalar(Math.max(.01, k)); });
  const mouthSpot = () => [L.tobo.x + Math.sin(L.tobo.yaw) * .55, 1.45, L.tobo.z + Math.cos(L.tobo.yaw) * .55];
  function placeSour(t) {
    const from = [L.pot[0], 1.08, L.pot[1]], to = mouthSpot(), k = smooth(span(t, S.taste)), eaten = smooth(span(t, [1.8, 2.3]));
    sour.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + .5 * Math.sin(Math.PI * k), lerp(from[2], to[2], k));
    sour.scale.setScalar(Math.max(.01, 1 - eaten)); sour.visible = eaten < .99;
  }
  const LAST = BERRIES[PICKS[2]][0];
  function calm() {
    drive({ x: LAST }); settleBerries(); open(1); lights(() => 0);
    sour.visible = false; tobo.set({}); raka.set({}); raka.mood = 'smile';
  }

  function opening(t) {
    const joy = hold(t, S.cheer, .5);
    placeSour(t);
    tobo.set({ lift: hold(t, [S.taste[0], 2], .4), dizzy: hold(t, S.sour, .4), cheer: joy });
    raka.set({ giggle: hold(t, [2, 3.6], .5), point: hold(t, [3.6, 5.4], .6), cheer: joy });
    raka.mood = t > 1.8 && t < 3.2 ? 'surprised' : 'smile';
    open(smooth(span(t, S.blow)));
    lights(i => hold(t, [S.scan[0] + i * .13, S.scan[0] + i * .13 + .6], .25));
    BERRIES.forEach((_, i) => { berries[i].scale.setScalar(1); hang(i); });
    const n = Math.min(2, Math.floor((t - FIRST_PICK) / PICK_TIME));
    if (t < FIRST_PICK) drive({ x: lerp(L.start, BERRIES[PICKS[0]][0], smooth(span(t, S.drive))), look: hold(t, S.scan, .4), fan: hold(t, S.blow, .3) });
    else {
      pick(PICKS[n], n, n ? BERRIES[PICKS[n - 1]][0] : BERRIES[PICKS[0]][0], Math.min(1, (t - FIRST_PICK - n * PICK_TIME) / PICK_TIME));
      for (let i = 0; i < n; i++) lay(PICKS[i], i);
    }
    if (clock.passed(S.taste[0])) sound('pop');
    if (clock.passed(S.sour[0])) sound('uhoh');
    if (clock.passed(S.drive[0])) sound('belt');
    if (clock.passed(S.scan[0])) sound('beep');
    if (clock.passed(S.blow[0])) sound('spray');
    for (let i = 0; i < 3; i++) {
      const at = FIRST_PICK + i * PICK_TIME;
      if (clock.passed(at + PICK_TIME * .25)) sound('servo');
      if (clock.passed(at + PICK_TIME * .5)) { sound('pop'); sparkle(BERRIES[PICKS[i]][0], RACK.berry, BERRY_Z + .1, 0xff8fb4); }
    }
    if (clock.passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    if (n >= PLAYS[now].end) { play.stop(); return; }
    const I = PLAYS[now];
    if (now === 'scan') { // it rolls along and looks at each berry: green light for ripe
      const x = lerp(LAST, BERRIES[0][0], smooth(span(n, [.2, 1.8]))) + (BERRIES.at(-1)[0] - BERRIES[0][0]) * smooth(span(n, [1.8, 6]));
      const back = smooth(span(n, [6.4, 7.6]));
      drive({ x: lerp(x, LAST, back), look: hold(n, [1, 6.4], .5) }); settleBerries();
      lights(i => (PICKS.includes(i) ? 0 : hold(n, [1.8 + i * .42, 7], .3)));
      raka.set({ point: hold(n, [2, 5], .6) }); tobo.set({ cheer: hold(n, [5.6, 7], .5) });
      if (play.passed(.2) || play.passed(6.4)) sound('belt');
      for (let i = 0; i < BERRIES.length; i++) if (!PICKS.includes(i) && play.passed(1.8 + i * .42)) sound(BERRIES[i][1] ? 'sparkle' : 'beep');
    } else if (now === 'blow') { // the leaves close again, and the fan lifts them
      const shut = hold(n, [.1, 2.2], .8);
      open(1 - shut); drive({ x: lerp(LAST, .45, smooth(span(n, [.4, 1.8]))) + (LAST - .45) * smooth(span(n, [5, 6.4])), fan: hold(n, [1.8, 4.8], .4), look: hold(n, [1.6, 5], .5) }); settleBerries();
      raka.set({ giggle: hold(n, [3, 5], .5) }); tobo.set({ dizzy: hold(n, [2.6, 4.6], .5) });
      if (play.passed(2)) sound('spray');
      if (play.passed(3)) sparkle(.45, 1.1, BERRY_Z + .2, 0xbfe8ff, 24, { spread: 1.4 });
    } else { // one strawberry for Raka
      settleBerries(); const x = BERRIES[GIFT][0];
      if (n < I.out[0]) pick(GIFT, 1, LAST, span(n, I.pick) * .76); // picked and held in the hand
      else {
        // Round the end of the rack to Raka, facing the camera all the way, and home again.
        const way = smooth(span(n, I.out)) - smooth(span(n, I.home)), [px, pz] = round(way);
        const offer = smooth(span(n, I.offer)) * (1 - smooth(span(n, I.back)));
        drive({ x: px + (LAST - x) * smooth(span(n, [I.home[1], I.home[1] + 1.3])), z: pz, h: RACK.berry - .45 * smooth(span(n, [I.out[0], I.out[0] + 1])) * (1 - smooth(span(n, [I.home[1] - 1, I.home[1]]))), reach: lerp(PICKER.rest, PICKER.reach, offer), grip: n < I.hand[1] ? 1 : 0 });
        const u = smooth(span(n, I.hand)), hz = pose.z + pose.reach + .1;
        berries[GIFT].position.set(lerp(pose.x, handSpot.x, u), lerp(pose.h, handSpot.y, u) + .3 * Math.sin(Math.PI * u), lerp(hz, handSpot.z, u));
        const gone = smooth(span(n, [8.8, 9.4])), grow = smooth(span(n, I.grow));
        if (n > 9.4) { hang(GIFT); berries[GIFT].scale.setScalar(Math.max(.01, grow)); } else berries[GIFT].scale.setScalar(Math.max(.01, 1 - gone));
      }
      raka.set({ give: hold(n, [6.4, 8.8], .6), cheer: hold(n, [9.4, 11], .5), wave: hold(n, [11, 12.4], .5) }); tobo.set({ wave: hold(n, [9, 11], .5) });
      if (play.passed(.3) || play.passed(I.out[0]) || play.passed(I.home[0])) sound('belt');
      if (play.passed(I.offer[0])) sound('servo');
      if (play.passed(I.hand[1])) { sound('pop'); sparkle(handSpot.x, handSpot.y, handSpot.z, 0xff8fb4, 14); }
      if (play.passed(9.4)) sound('cheer');
      if (play.passed(I.grow[0])) { sound('sparkle'); sparkle(x, RACK.berry, BERRY_Z + .1, 0x9dff8a); }
    }
  }

  function update(dt) {
    const d = dt > 0 ? dt : 0, t = clock.update(d), tb = toboTap.step(d), rk = rakaTap.step(d);
    if (!clock.settled) opening(t);
    else if (play.update(d) >= 0 && play.active) work(play.t);
    else {
      tobo.set(toboTap.variation === 0 ? { wave: tb } : { dizzy: tb, cheer: tb * .4 });
      raka.set(rakaTap.variation === 0 ? { wave: rk } : { cheer: rk });
    }
    for (const thing of [robot, tobo, raka, friends, sparkles]) thing.update(d);
  }
  function reset() {
    for (const thing of [clock, play, toboTap, rakaTap, robot, tobo, raka, friends]) thing.reset();
    sparkles.clear(); next = 0; now = PLAYS.order[0]; calm(); update(0);
  }
  calm(); lights(() => 1); sour.visible = true; tobo.update(0); raka.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return template.complete({ update, reset, music: MUSIC.farm, tapTargets: [
    { id: 'robot', object: robot.object, hit: robot.hit, cinematic: story.cinematic, onTap: story.onTap },
    { ...tobo, onTap: toboTap.onTap },
    { ...raka, onTap: rakaTap.onTap, cinematic: () => (ready() ? RAKA_VIEW : null) },
    ...friends.targets,
  ].map(toTapTarget) });
}
