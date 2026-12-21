import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createStorySound, music } from './audio.js';
import { wukongPose } from './camera.js';
import { createHero } from './characters.js';
import { createDeer } from './critters.js';
import { addButterflies } from './decor.js';
import { FIVE_LAYOUT, createFiveElementsMountain, fiveGround } from './fivepeaks.js';
import { createWhiteHorse, seatRider } from './horse.js';
import { createMagicPuff, leapArc } from './magic.js';
import { metadata } from './metadata.js';
import { PINNED_DEPTH } from './mountain-scene.js';
import { addMonkeySky } from './sky.js';
import { createPheasant, createRabbits } from './valley-animals.js';

// Scene 7, "A New Friend": the same valley under the Five Elements Mountain, on a spring
// morning. Tang Sanzang rides up the path on his white horse, over the wooden bridge;
// Wukong waves and calls to him. Tang puts his palms together, and the golden seal
// floats down from the middle peak and fades into sparkles. The mountain rumbles gently,
// the pinning rock slides back, and Wukong leaps out with a somersault, takes out his
// staff, bows his thanks, and the two of them turn to set off together. Taps: Tang
// (story tap) rings his staff and Wukong bows; Wukong somersaults; the horse neighs;
// the seal spins; the rolling rock rolls; the pheasant, the deer, the rabbits.
export const FREED_LAYOUT = Object.freeze({
  path: [[-2.3, 12.5], [-2.1, 8.4], [-2, 5.2], [-1.8, 2.6], [-1.2, .4], [-1, -.9]],
  horseEnd: [-1.25, .3, .35], wukongStart: FIVE_LAYOUT.wukong, landing: [.7, -2.9], wukongEnd: [.75, -1.2, -.35],
  sealRest: [-2.6, 2.1, -3.2], rollingRock: [3.6, -2, .75], deer: [7.2, 2.6, -1.6], pheasant: FIVE_LAYOUT.perch,
  rabbits: { x: -6.2, z: -.6, yaw: 1, members: [{ dx: 0, dz: 0 }, { dx: .75, dz: .4, size: .8, coat: 0xc8a07a }, { dx: -.65, dz: .5, size: .7 }] },
});
const L = FREED_LAYOUT;
export const freedGround = fiveGround;
export const FREED_STEPS = Object.freeze({ ride: [0, 4], call: [3, 4.6], pray: [4.6, 7], seal: [5.2, 7], vanish: 7, rumble: [6.8, 8.3],
  slab: [7.6, 8.4], leap: [8.2, 9.1], salto: 9.2, staff: 9.15, bow: [11.3, 12.3], turn: [12.2, 13.6], depart: [12.6, 13.6], settle: 14 });
const S = FREED_STEPS;
export const FREED_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Tang rides up the path and over the bridge.
    { t: 0, look: [-2.2, 1.6, 11.6], angle: Math.PI, distance: 6, height: .8 },
    { t: 2.4, look: [-2, 1.6, 5.2], angle: 2.2, distance: 6, height: 1 },
    // Wukong waves and calls out to him.
    { t: 3.8, look: [.4, .7, -4.4], angle: .4, distance: 4.2, height: .7 },
    // Tang prays; the golden seal floats down from the peak.
    { t: 5.2, look: [-1, 2, -1], angle: -1.2, distance: 5.6, height: .8 },
    { t: 6.6, look: [-.6, 5.6, -6], angle: .1, distance: 10, height: -1 },
    // The mountain rumbles, the rock slides back, Wukong leaps out with a somersault.
    { t: 7.8, look: [.5, 1, -4.4], angle: .5, distance: 6, height: 1 },
    { t: 9.4, look: [.6, 1.6, -3], angle: .6, distance: 5.6, height: .8 },
    // He bows his thanks; they turn and set off together.
    { t: 11.4, look: [-.2, 1.4, -1.4], angle: 1.4, distance: 6, height: 1 },
    { t: 12.9, look: [-.2, 1.4, -.4], angle: 0, distance: 6.4, height: 1.2 },
  ],
});
// Tang's story tap: he rings his staff and Wukong bows to his new master.
export const RING = Object.freeze({ raise: [.1, 1.6], bow: [.9, 2.3], end: 2.8 });
export const RING_CINEMATIC = Object.freeze({
  duration: 3, fromPose: true, absolute: true,
  keys: [{ t: 1, look: [-.3, 1.5, -.4], angle: .15, distance: 5, height: .8 }],
});

/** Where the horse is at progress k (0..1) along the path, by length. */
function pathAt(k) {
  const pts = L.path, lens = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); total += d; }
  let left = Math.max(0, Math.min(1, k)) * total;
  for (let i = 0; i < lens.length; i++) {
    if (left <= lens[i] || i === lens.length - 1) {
      const f = lens[i] > 0 ? Math.min(1, left / lens[i]) : 0, [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      return { x: ax + (bx - ax) * f, z: az + (bz - az) * f, yaw: Math.atan2(bx - ax, bz - az) };
    }
    left -= lens[i];
  }
  return { x: pts[0][0], z: pts[0][1], yaw: 0 };
}

// The camera orbits round Wukong, set free, in front of the five peaks; the peaks and the
// valley slopes stop the turn on either side.
export const FREED_POSE = wukongPose([L.wukongEnd[0], 1, L.wukongEnd[1]], { turnRange: [-75, 85] });

export function createFreedScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'freed'), ...FREED_POSE, renderScene: scene, intro: FREED_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xcfe6f2, fog: [26, 80], fogColor: 0xf6eadc,
    hemisphere: [0xfff2e0, 0x8a9a7a, 2.2],
    sun: { color: 0xffe2b8, intensity: 2, position: [-10, 9, 10] },
  });
  addMonkeySky(THREE, scene, { top: 0x8ac0e6, horizon: 0xfbe6d0, clouds: 0xfff4ea, sun: { direction: [-.6, .28, .62], color: 0xffe6b0, size: 5 } });
  const sound = createStorySound(audio);
  const puff = createMagicPuff(THREE, scene, { count: 40 });
  const sparkles = createSparkles(THREE, scene, { count: 48, name: 'Freed sparkles' });
  const set = createFiveElementsMountain(THREE, scene, kit, { lights });
  const slab = scene.getObjectByName('Pinning rock');
  const seal = set.seal, sealHome = seal.position.clone(), sealParent = seal.parent;
  // Spring flowers and butterflies along the path.
  const flutter = addButterflies(THREE, scene, kit, [[-3.2, 3.2], [1.6, 2.2], [-4.2, -2.6], [3.2, -1]]);
  // The heroes: Wukong (pinned at first) and Tang on his white horse.
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: L.wukongEnd[0], z: L.wukongEnd[1], yaw: L.wukongEnd[2], sound });
  const staff = wukong.props.staff;
  const tang = createHero(THREE, scene, kit, 'tang', { x: 0, z: 0, yaw: 0, sound });
  const horse = createWhiteHorse(THREE, scene, kit, { x: L.horseEnd[0], z: L.horseEnd[1], yaw: L.horseEnd[2], sound });
  seatRider(THREE, horse, tang);
  const pheasant = createPheasant(THREE, scene, kit, { x: L.pheasant[0], z: L.pheasant[1], ground: .5, yaw: -2.2, to: [1.8, -3.2], sound });
  const deer = createDeer(THREE, scene, kit, { x: L.deer[0], z: L.deer[1], yaw: L.deer[2], sound });
  const rabbits = createRabbits(THREE, scene, kit, { id: 'rabbits', ...L.rabbits, sound });
  // A round boulder that rolls a little way and back when tapped.
  const [rx, rz, rs] = L.rollingRock;
  const rollRock = addGroup(THREE, scene, 'Rolling rock', rx, 0, rz);
  const rollBall = addGroup(THREE, rollRock, 'Rolling rock ball', 0, rs, 0);
  kit.mesh(kit.facet, kit.matte(0x9a9284), 0, 0, 0, rs, rs, rs, rollBall);
  kit.mesh(kit.round, kit.matte(0x6a8a4a), .2, rs * .7, 0, rs * .45, rs * .15, rs * .4, rollBall);
  let roll = 0;
  const rollTap = createTapReaction({ duration: 2.4, apply(p) { roll = pulse(p); }, rest() { roll = 0; } });
  // The seal, once free: it hovers beside the path and spins when tapped.
  let sealSpin = 0;
  const sealTap = createTapReaction({ duration: 2, apply(p) { sealSpin = smooth(p) * Math.PI * 2; }, rest() { sealSpin = 0; } });
  const sealHit = createHitBox(THREE, seal, { y: 0, radius: .8, name: 'Seal hit area' });

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !wukong.busy && !tang.busy,
    onSettle() { resetTravel(wukong.travel); } });
  const point = { x: 0, y: 0, z: 0 };
  const burst = (x, y, z, options) => { point.x = x; point.y = y; point.z = z; sparkles.emit(point, options); };
  const ring = createActionClock(RING.end);
  const storyTap = createStoryTap({ plan: RING_CINEMATIC,
    ready: () => clock.settled && !ring.active && !tang.busy && !wukong.busy,
    playing: () => ring.active,
    start() { ring.start(); sound('ring'); },
    react() { tang.onTap(); } });
  let horseYaw = 0, wukongYaw = 0, rumbleClock = 0, idle = 0;
  const sealWorld = new THREE.Vector3(), sealFrom = new THREE.Vector3();

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    idle += step;
    const t = clock.update(dt), settled = clock.settled;
    if (!settled) {
      if (clock.passed(.1)) sound('hooves');
      // Tang rides up the path; then the two of them turn to set off together.
      const p = pathAt(smooth(span(t, S.ride)));
      const [ex, ez, ey] = L.horseEnd, dep = smooth(span(t, S.depart));
      const hx = p.x + (ex - p.x) * dep, hz = p.z + (ez - p.z) * dep;
      const wantH = t < S.turn[0] ? p.yaw : ey;
      horseYaw = t < .05 ? p.yaw : turnToward(horseYaw, wantH, step, 2.4);
      horse.object.position.set(hx, 0, hz);
      horse.object.rotation.y = horseYaw;
      horse.pose(dt, { walk: Math.max(hold(t, [S.ride[0], S.ride[1] - .3], .4), hold(t, [S.turn[0], S.depart[1] - .2], .3)) });
      Object.assign(tang.travel, { palms: hold(t, S.pray, .5), lookUp: .5 * hold(t, [S.seal[0], S.seal[1] + .2], .5) });
      // Wukong: pinned and waving his arm, then out with a leap and a somersault.
      const out = t >= S.leap[0];
      const lk = smooth(span(t, S.leap));
      const [sx, sz] = L.wukongStart, [lx, lz] = L.landing, [wx, wz, wy] = L.wukongEnd;
      const walkOn = smooth(span(t, S.depart));
      const x = out ? (t < S.leap[1] ? sx + (lx - sx) * lk : lx + (wx - lx) * walkOn) : sx;
      const z = out ? (t < S.leap[1] ? sz + (lz - sz) * lk : lz + (wz - lz) * walkOn) : sz;
      const wantW = t < S.bow[0] ? 0 : t < S.turn[0] ? Math.atan2(hx - x, hz - z) : wy;
      wukongYaw = t < .05 ? 0 : turnToward(wukongYaw, wantW, step, 3);
      Object.assign(wukong.travel, {
        weight: 1, x, z, yaw: wukongYaw,
        point: 1 - smooth(span(t, [S.leap[0] - .5, S.leap[0] + .3])), lookUp: .2 * (1 - smooth(span(t, S.leap))),
        wave: hold(t, S.call, .7), bow: hold(t, S.bow, .4), palms: hold(t, S.bow, .5),
        walk: hold(t, [S.depart[0], S.depart[1] - .1], .3),
      });
      wukong.object.position.y = t < S.leap[0] ? -PINNED_DEPTH : t < S.leap[1] ? -PINNED_DEPTH * (1 - lk) + leapArc(lk, 2.2) : 0;
      staff.object.visible = t >= S.staff;
      if (clock.passed(S.call[0])) sound('giggle');
      if (clock.passed(S.pray[0])) sound('bow');
      // The golden seal floats down from the peak toward Tang's hands, then fades into sparkles.
      if (clock.passed(S.seal[0])) {
        seal.getWorldPosition(sealFrom);
        scene.attach(seal);
        sound('shine');
      }
      if (t >= S.seal[0] && t < S.vanish) {
        const k = smooth(span(t, S.seal));
        sealWorld.set(hx, 2.9, hz - .6);
        seal.position.lerpVectors(sealFrom, sealWorld, k);
        seal.position.y += 1.5 * Math.sin(Math.PI * k);
        seal.rotation.set(0, k * Math.PI * 2, .2 * Math.sin(k * 9));
        if (clock.passed(S.seal[0] + .6) || clock.passed(S.seal[0] + 1.2)) burst(seal.position.x, seal.position.y, seal.position.z, { amount: 8, spread: .6, tint: 0xffd64a });
      }
      if (t >= S.vanish) { seal.position.set(...L.sealRest); seal.rotation.set(0, 0, 0); }
      set.sealGlow.visible = t < S.vanish;
      seal.visible = t < S.vanish || t > S.settle - .8;
      if (clock.passed(S.settle - .8)) burst(L.sealRest[0], L.sealRest[1], L.sealRest[2], { amount: 10, spread: .7, tint: 0xffd64a });
      if (clock.passed(S.vanish)) { burst(hx, 2.9, hz - .6, { amount: 22, spread: 1.4, tint: 0xffd64a }); sound('sparkle'); }
      // The mountain rumbles gently and the pinning rock slides back.
      const rumble = hold(t, S.rumble, .4);
      rumbleClock += step * 26;
      set.rising.position.x = .05 * rumble * Math.sin(rumbleClock);
      const sk = smooth(span(t, S.slab));
      slab.position.set(FIVE_LAYOUT.slab[0] + .5 * sk, 0, FIVE_LAYOUT.slab[1] - 1.1 * sk);
      slab.rotation.set(-.35 * sk, 0, -.1 * sk);
      if (clock.passed(S.rumble[0])) sound('stone');
      if (clock.passed(S.slab[0])) puff.emit({ x: FIVE_LAYOUT.slab[0], y: .4, z: FIVE_LAYOUT.slab[1] }, { amount: 20, size: .45, spread: 1.6 });
      if (clock.passed(S.leap[0])) sound('leap');
      if (clock.passed(S.staff)) burst(lx, 1.2, lz, { amount: 12, spread: .8, tint: 0xffd64a });
      if (clock.passed(S.salto)) wukong.onTap();
      if (clock.passed(S.bow[0])) sound('cheer');
    } else {
      horse.object.position.set(L.horseEnd[0], 0, L.horseEnd[1]);
      horseYaw = turnToward(horseYaw, L.horseEnd[2], step, 2.4);
      horse.object.rotation.y = horseYaw;
      horse.pose(dt, { graze: .1 + .08 * Math.sin(idle * .4) });
      staff.object.visible = true;
      set.rising.position.x = 0;
      slab.position.set(FIVE_LAYOUT.slab[0] + .5, 0, FIVE_LAYOUT.slab[1] - 1.1);
      slab.rotation.set(-.35, 0, -.1);
      seal.visible = true;
      set.sealGlow.visible = false;
      seal.position.set(L.sealRest[0], L.sealRest[1] + .12 * Math.sin(idle * 1.6), L.sealRest[2]);
      seal.rotation.set(0, sealSpin + .3 * Math.sin(idle * .7), 0);
    }
    // Tang's story tap: he lifts his ringed staff, Wukong bows.
    const r = ring.update(dt);
    if (r >= 0) {
      tang.travel.point = hold(r, RING.raise, .4);
      wukong.travel.bow = hold(r, RING.bow, .4);
      wukong.travel.palms = hold(r, RING.bow, .5);
    } else if (settled) { tang.travel.point = 0; tang.travel.palms = 0; tang.travel.lookUp = 0; wukong.travel.bow = 0; wukong.travel.palms = 0; }
    rollTap.update(step); sealTap.update(step);
    rollRock.position.x = rx + .9 * roll;
    rollBall.rotation.z = -roll * .9 / rs;
    wukong.update(dt);
    tang.update(dt);
    pheasant.update(dt);
    deer.update(dt);
    rabbits.update(dt);
    flutter(idle);
    set.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, ring, storyTap]) action.reset();
    rollTap.reset(); sealTap.reset(); roll = 0; sealSpin = 0;
    horseYaw = pathAt(0).yaw; wukongYaw = 0; rumbleClock = 0; idle = 0;
    wukong.reset();
    wukong.object.position.set(L.wukongStart[0], -PINNED_DEPTH, L.wukongStart[1]);
    staff.object.visible = false;
    tang.reset(); tang.travel.ride = 1;
    horse.reset();
    for (const thing of [pheasant, deer, rabbits, set]) thing.reset();
    set.setSeason(0);
    sealParent.add(seal); seal.position.copy(sealHome); seal.rotation.set(0, 0, 0); seal.visible = true;
    slab.position.set(FIVE_LAYOUT.slab[0], 0, FIVE_LAYOUT.slab[1]); slab.rotation.set(0, 0, 0);
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...tang, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      wukong, horse, pheasant, deer, rabbits,
      { id: 'golden-seal', object: seal, hit: sealHit, onTap() { sealTap.trigger(); sound('chime'); burst(L.sealRest[0], L.sealRest[1], L.sealRest[2], { amount: 12, spread: .8, tint: 0xffd64a }); } },
      { id: 'rolling-rock', object: rollRock, hit: createHitBox(THREE, rollRock, { y: rs, radius: rs + .2, name: 'Rolling rock hit area' }), onTap() { rollTap.trigger(); sound('stone'); } },
    ].map(toTapTarget),
  });
}
