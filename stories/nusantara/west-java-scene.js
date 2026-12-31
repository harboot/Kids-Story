import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createWestJavaFilm } from './west-java-watch.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { journeyPose } from './camera.js';
import { createCat } from './cat.js';
import { DOOR, createDoor, doorPoint, inGate } from './door.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';
import { createTrip } from './trip.js';
import { YARD, createYard, yardGround } from './yard.js';

// Scene 1, "West Java: The Magic Door": the yard of Nara and Bimo's home, with a stage of
// angklung players. The opening only introduces the two magic doors (user, 2026-12-26):
// Bimo goes in at one and comes out of the other behind Nara; then she tries it too.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw }), { stage } = YARD;
export const WEST_JAVA_LAYOUT = Object.freeze({
  nara: at(-.6, 1, .1), bimo: at(.75, 1.75, -.12), doorA: at(-4.4, -2, .32), doorB: at(4.4, -2, -.32), cat: at(2.9, 3, -.5), ball: at(-2.95, 2.5, 0), // the doors stand beside the giant angklung and the drums, clear of the stage
  players: Object.freeze([['asep', -2.3, .15], ['euis', -1.15, -.1], ['ujang', 0, .1], ['neng', 1.15, -.1], ['dadang', 2.3, .15]].map(([id, x, z]) => Object.freeze({ id, x: stage.x + x, z: stage.z + z, yaw: -x * .07 }))),
  teacher: at(4.75, .9, -1.1), wulan: at(-4.8, 1.2, 1.2), tono: at(-5, 2.6, 1.5), grandma: at(YARD.bench[0], YARD.bench[1], 1.25), farmer: at(YARD.farmer[0], YARD.farmer[1], -.9),
});
const L = WEST_JAVA_LAYOUT, A = L.doorA, B = L.doorB;
export const westJavaGround = (x, z) => {
  const near = (spot, r) => Math.hypot(x - spot.x, z - spot.z) < r;
  if (near(A, 1.15) || near(B, 1.15)) return DOOR.top;
  for (const id of ['nara', 'bimo', 'teacher', 'wulan', 'tono', 'farmer']) if (near(L[id], .6)) return id === 'teacher' || id === 'farmer' ? 2.3 : 2;
  return yardGround(x, z);
};
export const WEST_JAVA_POSE = journeyPose([0, 1.5, -.6], { orbitGround: westJavaGround, back: 8.8 });
const ROUND = [[-.5, 0, 2.35]]; // Bimo runs round in front of Nara
export const TRIPS = Object.freeze({
  bimo: createTrip({ home: L.bimo, doors: [[A, B]], lead: ROUND, speed: 2.9 }),
  nara: createTrip({ home: L.nara, doors: [[A, B]], speed: 2.3 }),
  back: createTrip({ home: L.nara, doors: [[B, A]], speed: 2.3 }),
  circles: createTrip({ home: L.bimo, doors: [[A, B], [A, B], [A, B]], lead: ROUND, via: [[1.1, 0, 2.95], [-1.1, 0, 2.95]], speed: [2.8, 3.4, 4.1, 2.8], gap: .22 }),
});
export const WEST_JAVA_STEPS = Object.freeze({ doors: [[.35, 1.3], [.75, 1.7]], bimo: 2.1, surprise: [2.1 + TRIPS.bimo.end - .1, 2.1 + TRIPS.bimo.end + 1.1], nara: 2.1 + TRIPS.bimo.end + 1, wave: [2.1 + TRIPS.bimo.end + 1 + TRIPS.nara.end + .1, 13], settle: 13.8 });
const S = WEST_JAVA_STEPS;
export const WEST_JAVA_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.5, -1], angle: .2, distance: 9.4, height: 1.8 }, // two doors appear
    { t: 2.3, look: [-.4, 1.4, -.7], angle: .08, distance: 9.4, height: 1.7 },
    { t: 4, look: [-1.8, 1.4, -.9], angle: .12, distance: 8.4, height: 1.5 }, // in here...
    { t: 5.1, look: [1.6, 1.4, -.9], angle: -.1, distance: 8.4, height: 1.5 }, // ...out there
    { t: 6.6, look: [0, 1.4, .4], angle: 0, distance: 7.2, height: 1.3 }, // surprise!
    { t: 8.3, look: [-1.6, 1.4, -.8], angle: .1, distance: 8.6, height: 1.6 },
    { t: 9.9, look: [1.4, 1.4, -.8], angle: -.08, distance: 8.6, height: 1.6 },
    { t: 12, look: [0, 1.5, -.2], angle: 0, distance: 8, height: 1.4 },
  ],
});
const through = (first, end) => Object.freeze({ duration: end + .4, fromPose: true, absolute: true, keys: [
  { t: 1.4, look: [first * 1.6, 1.4, -.9], angle: -first * .1, distance: 9, height: 1.7 },
  { t: 3, look: [-first * 1.6, 1.4, -.9], angle: first * .1, distance: 9, height: 1.7 },
] });
export const IN_AT_A = through(-1, TRIPS.nara.end), IN_AT_B = through(1, TRIPS.back.end);
export const CONCERT = Object.freeze({ end: 7, turns: 1, gap: .42, together: [3.3, 6.2] });
export const CONCERT_CINEMATIC = Object.freeze({ duration: 7.3, fromPose: true, absolute: true, keys: [{ t: 1.5, look: [-.5, 1.9, -3], angle: -.1, distance: 6.7, height: 1.2 }, { t: 5.2, look: [.4, 1.8, -2.4], angle: .1, distance: 7, height: 1.2 }] });
export const BALL_TIMES = Object.freeze({ in: 1.2, out: 1.5, end: 4 });
export const CAT_TIMES = Object.freeze({ walk: [0, 2], half: [2, 2.8], look: [2.8, 4.8], through: [4.8, 5.6], end: 7.4 });

export function createWestJavaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'west-java'), ...WEST_JAVA_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x9ad4f0, fog: [50, 130], fogColor: 0xd8ecdc, hemisphere: [0xfffaf0, 0x7a9a58, 2.2], sun: { color: 0xfff0cc, intensity: 2.2, position: [7, 11, 9] } });
  const yard = createYard(THREE, scene, kit, { sound });
  const person = (id, options) => createPerson(THREE, scene, kit, id, { ...L[id], sound, ...options });
  const nara = person('nara', { angklung: 0xf2c03a }), bimo = person('bimo', { cue: 'giggle' });
  const players = L.players.map(({ id, x, z, yaw }, i) => createPerson(THREE, scene, kit, id, { x, y: stage.height, z, yaw, cue: `note${i + 1}`, angklung: [0xd8503e, 0xf2c84a, 0x2a9a9a, 0xe87ab0, 0x4a7ac8][i], sound }));
  const teacher = person('teacher'), wulan = person('wulan'), tono = person('tono'), grandma = person('grandma', { sitting: true }), farmer = person('farmer');
  const everyone = [nara, bimo, ...players, teacher, wulan, tono, grandma, farmer];
  const doorA = createDoor(THREE, scene, kit, { id: 'door-a', name: 'Sun door', ...A, sign: 'sun', sound }), doorB = createDoor(THREE, scene, kit, { id: 'door-b', name: 'Moon door', ...B, sign: 'moon', sound }), doors = [doorA, doorB];
  const cat = createCat(THREE, scene, kit, 'Cat'), twin = createCat(THREE, scene, kit, 'Cat at the other door'), catHit = createHitBox(THREE, cat.object, { y: .5, radius: .62, name: 'Cat hit area' });
  const ball = createBall(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = ({ x, z, yaw }, amount = 16) => { const [px, , pz] = doorPoint({ x, z, yaw }, .3); sparkle(px, 1.5, pz, 0xffd0f0, amount); };

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createWestJavaFilm({ steps: S, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const walks = [{ trip: TRIPS.nara, plan: IN_AT_A }, { trip: TRIPS.back, plan: IN_AT_B }].map(({ trip, plan }) => ({ trip, plan, clock: createActionClock(trip.end + .5, { onEnd: calm }) }));
  const concert = createActionClock(CONCERT.end, { onEnd: calm }), circles = createActionClock(TRIPS.circles.end + .5, { onEnd: calm }), roll = createActionClock(BALL_TIMES.end), prowl = createActionClock(CAT_TIMES.end);
  const busy = () => circles.active || concert.active || walks.some(walk => walk.clock.active);
  // Nara's taps take turns: in at A, in at B, then the angklung.
  const stories = [...walks, { plan: CONCERT_CINEMATIC, clock: concert }];
  let next = 0;
  const free = () => !film.playing && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => !film.playing && !busy() && !bimo.busy, playing: () => circles.active, start: () => circles.start(), react: () => bimo.onTap() });
  const heading = new Map([[nara, L.nara.yaw], [bimo, L.bimo.yaw]]);

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    for (const who of players) who.travel.carry = 1;
    for (const who of [nara, bimo]) { who.object.visible = true; heading.set(who, L[who.id].yaw); }
    for (const door of doors) door.grow = 1;
  }
  const ask = (door, amount) => { door.open = Math.max(door.open, amount); };
  /** Moves `who` along a trip and opens the doors on the way. */
  function travel(who, trip, t, dt, passed, { rush = 0 } = {}) {
    const spot = trip.at(t), home = L[who.id], was = who.object.visible;
    who.object.visible = !spot.hidden && !inGate(A, spot.x, spot.z) && !inGate(B, spot.x, spot.z);
    const want = !spot.walking || spot.left < .35 ? home.yaw : spot.yaw;
    heading.set(who, spot.hidden || !was ? spot.yaw : turnToward(heading.get(who), want, dt, 5 + 2 * rush));
    Object.assign(who.travel, { weight: 1, x: spot.x, z: spot.z, yaw: heading.get(who), walk: hold(t, [0, trip.end - .25], .25), rush });
    for (const [door, from, to] of trip.opens) ask(door === A ? doorA : doorB, hold(t, [from, to], .4));
    trip.legs.forEach((leg, i) => {
      if (i < trip.legs.length - 1 && passed(leg.to - .05)) { sound('pop'); glow(trip.opens[i * 2][0]); }
      if (i && passed(leg.from + .05)) { sound('pop'); glow(trip.opens[i * 2 - 1][0]); }
    });
  }

  function opening(t, dt) {
    doors.forEach((door, i) => { // each door springs up out of the ground
      const u = Math.max(0, Math.min(1, span(t, S.doors[i]))); door.grow = smooth(u) + .12 * Math.sin(Math.PI * u) * u;
      if (passed(S.doors[i][0] + .2)) { sound('shimmer'); glow([A, B][i], 26); }
    });
    const go = t - S.bimo; travel(bimo, TRIPS.bimo, go, dt, step => passed(S.bimo + step));
    const boo = hold(t, S.surprise, .5); bimo.travel.hop = Math.max(boo, hold(t, [S.wave[0] + .2, S.wave[1] - .6], .7) * .6); bimo.travel.cheer = Math.max(boo, hold(t, [.5, 1.4], .5));
    const gone = t - S.nara;
    if (gone > 0) travel(nara, TRIPS.nara, gone, dt, step => passed(S.nara + step), {});
    else { // she looks after him into the first door, then turns round: there he is
      const look = t < S.bimo + .5 ? L.nara.yaw : t < S.surprise[0] + .1 ? -2.1 : 1.35;
      heading.set(nara, turnToward(heading.get(nara), look, dt, 4)); Object.assign(nara.travel, { weight: 1, x: L.nara.x, z: L.nara.z, yaw: heading.get(nara) });
    }
    nara.travel.gasp = Math.max(hold(t, [.6, 1.5], .5), hold(t, [S.surprise[0] + .2, S.surprise[1] - .5], .45)); nara.travel.wave = hold(t, S.wave, .8); bimo.travel.wave = hold(t, S.wave, .8);
    for (const who of [wulan, tono]) { who.travel.gasp = hold(t, [.8, 2.2], .6); who.travel.cheer = hold(t, [S.nara + TRIPS.nara.end - .6, 12.4], .7); }
    teacher.travel.clap = hold(t, [11, 12.8], .7);
    if (passed(1.3)) sound('gasp'); if (passed(S.bimo)) sound('run');
    if (passed(S.surprise[0] + .15)) { sound('giggle'); sparkle(L.bimo.x, 1.7, L.bimo.z, 0xfff0a0, 10); } if (passed(S.nara)) sound('steps'); if (passed(S.wave[0] + .2)) sound('cheer');
  }

  function play(dt) {
    walks.forEach(({ trip, clock: walk }, i) => {
      const t = walk.update(dt); if (!walk.active) return;
      travel(nara, trip, t, dt, walk.passed); nara.travel.cheer = hold(t, [trip.end - .1, trip.end], .4);
      if (walk.passed(.05)) sound('steps'); if (walk.passed(trip.end - .2)) sound('hello');
      bimo.travel.clap = hold(t, [1, trip.end - .4], .7); if (i) bimo.travel.hop = .6 * bimo.travel.clap;
    });
    const c = circles.update(dt);
    if (circles.active) {
      travel(bimo, TRIPS.circles, c, dt, circles.passed, { rush: hold(c, [TRIPS.circles.legs[1].from, TRIPS.circles.legs[2].to], .5) });
      nara.travel.clap = hold(c, [.6, TRIPS.circles.end - .5], .7); for (const who of [wulan, tono]) who.travel.cheer = hold(c, [2, TRIPS.circles.end - .6], .8);
      if (circles.passed(.05)) sound('run'); if (circles.passed(TRIPS.circles.legs[1].from + .6)) sound('giggle'); if (circles.passed(TRIPS.circles.legs[2].from + .6)) sound('giggle');
    }
    const n = concert.update(dt);
    if (concert.active) {
      const all = hold(n, CONCERT.together, .4);
      players.forEach((who, i) => { const mine = CONCERT.turns + i * CONCERT.gap; who.travel.carry = 1; who.travel.shake = Math.max(all, hold(n, [mine, mine + .35], .25)); if (concert.passed(mine)) { sound(`note${i + 1}`); sparkle(who.object.position.x, stage.height + 2, who.object.position.z + .3, 0xffe08a, 6); } });
      Object.assign(nara.travel, { carry: hold(n, [.1, 6.3], .6), shake: all }); bimo.travel.clap = hold(n, [1, 6], .7); bimo.travel.hop = all * .6; teacher.travel.clap = hold(n, [.6, 6], .7); wulan.travel.clap = tono.travel.clap = all;
      if (concert.passed(CONCERT.together[0])) { sound('song'); sparkle(0, 2.6, stage.z + 1, 0xfff0a0, 24); }
    }
    ball.move(roll.update(dt), roll.active);
    if (roll.active) { ask(doorA, hold(roll.t, [.3, BALL_TIMES.in], .35)); ask(doorB, hold(roll.t, [BALL_TIMES.in - .1, BALL_TIMES.out + .7], .3)); if (roll.passed(BALL_TIMES.in)) { sound('pop'); glow(A, 8); } if (roll.passed(BALL_TIMES.out)) { sound('bounce'); glow(B, 8); } }
    prowling(prowl.update(dt), dt);
  }

  // Mochi stops halfway: her head looks out of door B while her tail still waves at door A.
  const wayIn = createPathMover([[L.cat.x, 0, L.cat.z], [-.4, 0, 2.75], doorPoint(A, 1.5), doorPoint(A, .85)]), wayOut = createPathMover([doorPoint(B, .85), doorPoint(B, 1.5), [L.cat.x, 0, L.cat.z]]);
  let catYaw = L.cat.yaw;
  function set(one, [x, , z], yaw, long = 1) { one.object.position.set(x, 0, z); one.object.rotation.y = yaw; one.long = long; }
  function prowling(t, dt) {
    const on = prowl.active, T = CAT_TIMES; twin.object.visible = false;
    if (!on) { cat.object.visible = true; cat.walk = cat.happy = twin.happy = cat.look = twin.look = 0; catYaw = L.cat.yaw; set(cat, [L.cat.x, 0, L.cat.z], L.cat.yaw); return; }
    const half = Math.max(0, Math.min(1, span(t, T.half))), rest = Math.max(0, Math.min(1, span(t, T.through)));
    ask(doorA, hold(t, [T.walk[1] - .9, T.through[1] + .1], .45)); ask(doorB, hold(t, [T.half[0] - .3, T.through[1] + .7], .45));
    cat.walk = Math.max(hold(t, [0, T.half[1] - .15], .15), hold(t, [T.through[0], T.through[1]], .1)); twin.walk = Math.max(hold(t, [T.half[0], T.half[1] - .15], .15), hold(t, [T.through[0], T.end - .25], .15)); cat.happy = twin.look = hold(t, T.look, .4);
    // Only what has not yet gone through (or has already come out) is drawn: `far` is where
    // the middle of the 1 long cat is, in front of the gate.
    const passing = (one, door, far, yaw) => { const from = Math.max(0, far - .5), to = Math.max(0, far + .5); set(one, doorPoint(door, (from + to) / 2), yaw, to - from); one.object.visible = to - from > .06; };
    if (t < T.walk[1]) { const spot = wayIn.progress(span(t, T.walk)); catYaw = turnToward(catYaw, t > T.walk[1] - .45 ? A.yaw + Math.PI : spot.yaw, dt, 6); set(cat, spot.position, catYaw); }
    else passing(cat, A, .85 * (1 - half) - .5 * rest, A.yaw + Math.PI);
    if (t < T.half[0]) return;
    if (t < T.through[1]) { passing(twin, B, -.5 + .5 * half + .85 * rest, B.yaw); catYaw = B.yaw; }
    else { const u = span(t, [T.through[1], T.end - .2]), spot = wayOut.progress(Math.min(1, u)); catYaw = turnToward(catYaw, u > .8 ? L.cat.yaw : spot.yaw, dt, 5); twin.object.visible = true; set(twin, spot.position, catYaw); }
    if (prowl.passed(T.half[0])) sound('pop'); if (prowl.passed(T.look[0] + .3)) sound('meow'); if (prowl.passed(T.through[1])) glow(B, 8);
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    for (const door of doors) door.open = 0;
    const t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) { opening(t, step); ball.move(-1, false); prowling(-1, 0); } else play(step);
    const show = smooth(nara.travel.carry); nara.instrument.holder.visible = show > .02; nara.instrument.holder.scale.setScalar(Math.max(.01, show));
    passed = () => false;
    for (const thing of [...everyone, ...doors, cat, twin, yard, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ ...walks.map(walk => walk.clock), concert, circles, roll, prowl, bimoTap, ...everyone, ...doors, cat, twin, yard]) thing.reset();
    sparkles.clear(); next = 0; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.westJava, tapTargets: [
    { ...targetOf(nara), ...naraTap }, { ...targetOf(bimo), onTap: bimoTap.onTap },
    ...[...everyone.slice(2), ...doors, ...yard.targets].map(targetOf),
    { id: 'cat', object: cat.object, hit: catHit, onTap() { if (!film.playing) prowl.start(); sound('meow'); } },
    { id: 'ball', object: ball.object, hit: ball.hit, onTap() { if (!film.playing) roll.start(); sound('bounce'); } },
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** A rattan ball (sepak takraw) that rolls in at door A and hops out of door B. */
function createBall(THREE, scene, kit) {
  const object = addGroup(THREE, scene, 'Ball'), R = .3, skin = new THREE.Mesh(new THREE.IcosahedronGeometry(R, 2), kit.matte(0xe8b050)); skin.name = 'Rattan ball'; object.add(skin);
  for (const [x, y, tint] of [[0, 0, 0xc87a34], [Math.PI / 2, 0, 0xc87a34], [0, Math.PI / 2, 0xd8503e]]) { const band = new THREE.Mesh(new THREE.TorusGeometry(R * .97, .035, 5, 20), kit.matte(tint)); band.name = 'Rattan band'; band.rotation.set(x, y, 0); skin.add(band); }
  const home = [L.ball.x, 0, L.ball.z], into = createPathMover([home, doorPoint(A, 1.2), doorPoint(A, -.35)]), out = createPathMover([doorPoint(B, -.35), doorPoint(B, 1.5), [.4, 0, 3.1], home]), { in: IN, out: OUT, end: END } = BALL_TIMES;
  return {
    object, hit: createHitBox(THREE, object, { radius: .55, name: 'Ball hit area' }),
    move(t, on) {
      const leaving = t >= OUT, u = !on ? 0 : leaving ? 1 - (1 - span(t, [OUT, END])) ** 1.6 : Math.min(1, t / IN) ** 1.4, path = leaving ? out : into, [x, , z] = path.progress(Math.min(1, u)).position;
      object.position.set(x, R + (on && leaving ? .9 * (1 - u) * Math.abs(Math.sin(Math.PI * 3 * u)) : 0), z);
      object.visible = !(on && t > IN && t < OUT) && !inGate(A, x, z) && !inGate(B, x, z); skin.rotation.x = on ? u * path.length / R : 0;
    },
  };
}
