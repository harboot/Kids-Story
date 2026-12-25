import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { createDot } from './dot.js';
import { HILL, createHill, hillGround, hillHeight } from './hill.js';
import { createKite } from './kite.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, createKit } from './props.js';

// Scene 2, "Kites for Everyone": a windy hill above Richmond, Indiana, about 1882. Orville
// sells his kites to his friends for pennies. Two of them come running, pay, and up go
// their kites and his own. Every other tap on Orville sends all the kites looping in turn.
const at = (x, z, yaw) => Object.freeze({ x, z, yaw });
const STALL = HILL.stall;
export const KITES_LAYOUT = Object.freeze({
  orville: at(0, .45, .1), wilbur: at(HILL.log[0], HILL.log[1] + .08, -.5),
  rose: at(-4.1, -1.1, 1.3), sam: at(4.3, .7, -1.2), tom: at(-2.5, -4, .5), katharine: at(2.5, -4.1, -.4), neighbour: at(9.4, -3.6, -2.2), grandpa: at(HILL.bench[0], HILL.bench[1], -1.95),
  perch: Object.freeze([STALL.x + .84 * Math.cos(STALL.yaw) - .35 * Math.sin(STALL.yaw), 2.12, STALL.z - .84 * Math.sin(STALL.yaw) - .35 * Math.cos(STALL.yaw)]),
});
const L = KITES_LAYOUT;
/** The kites: who holds each one, where it stands in the sky, and where it waited (a spot at the stall). */
export const KITES = Object.freeze([
  { id: 'kite', who: 'orville', paper: 'sun', size: 1.15, sky: [.7, 5, -2.4], wait: [.45, 1, .95] },
  { id: 'kite-rose', who: 'rose', paper: 'rose', size: .95, sky: [-3.7, 5.3, -4.2], wait: [-2.5, 1.2, 1.75] },
  { id: 'kite-sam', who: 'sam', paper: 'sky', size: .95, sky: [4.7, 5.2, -2.9], wait: [-1.35, 1.2, 1.75] },
  { id: 'kite-tom', who: 'tom', paper: 'leaf', size: .9, sky: [-1.7, 6.5, -7.6], wait: null },
  { id: 'kite-katharine', who: 'katharine', paper: 'plum', size: .9, sky: [3, 6.7, -7.8], wait: null },
].map(Object.freeze));
export const KITES_STEPS = Object.freeze({ tie: [.3, 2.2], run: [2, 4.2], pay: [[4.3, 5], [4.7, 5.4]], take: [[4.8, 5.4], [5.2, 5.8]], go: [5.9, 7.5], launch: [[7.8, 10.2], [6.9, 9.3], [7.3, 9.7]], cheer: [9.4, 12.2], settle: 13.4 });
const S = KITES_STEPS;
export const kitesGround = (x, z) => Math.max(hillGround(x, z), ...['orville', 'rose', 'sam', 'tom', 'katharine', 'neighbour', 'grandpa'].map(id => (Math.hypot(x - L[id].x, z - L[id].z) < .6 ? hillHeight(L[id].x, L[id].z) + 2.1 : -9)));
export const KITES_POSE = Object.freeze({ position: Object.freeze([.7, 2.9, 6.5]), target: Object.freeze([0, 2.5, .3]), lookUpLimit: 55, orbitGround: kitesGround });
export const KITES_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.8, 1.2, .8], angle: .3, distance: 3.6, height: .9 }, // the little kite stall
    { t: 2.6, look: [-.4, 1.4, .8], angle: -.1, distance: 5.2, height: 1 }, // friends come running
    { t: 5.2, look: [-.5, 1.3, 1], angle: .12, distance: 4.4, height: .8 }, // a penny for a kite
    { t: 7.6, look: [.2, 2.8, -.8], angle: -.14, distance: 6.6, height: .1 }, // up...
    { t: 9.8, look: [.4, 4.6, -3], angle: .1, distance: 8.6, height: -1.8 }, // ...up, up they go
    { t: 12, look: [.1, 3.2, -.8], angle: .06, distance: 7.6, height: .1 },
  ],
});
export const LOOPS = Object.freeze({ end: 7, first: .6, turn: 3.2, gap: .45, cheer: [2.4, 6] });
export const LOOPS_CINEMATIC = Object.freeze({ duration: 7.2, fromPose: true, absolute: true,
  keys: [{ t: 1.5, look: [.3, 4.3, -2.6], angle: -.12, distance: 8.2, height: -1.5 }, { t: 5, look: [.3, 4.5, -2.6], angle: .14, distance: 8.4, height: -1.6 }] });

export function createKitesScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'kites'), ...KITES_POSE, renderScene: scene, intro: KITES_INTRO });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x8ccbee, fog: [55, 130], fogColor: 0xc4e4ee, hemisphere: [0xf4fbff, 0x7a9a58, 2.2], sun: { color: 0xfff0cc, intensity: 2.2, position: [8, 12, 9] } });
  const hill = createHill(THREE, scene, kit, { sound });
  const person = (who, look, options) => createPerson(THREE, scene, kit, look, { ...L[who], id: who, sound, ...options });
  const orville = person('orville', 'maker'), wilbur = person('wilbur', 'reader', { sitting: true });
  const rose = person('rose', 'rose'), sam = person('sam', 'sam'), tom = person('tom', 'tom'), katharine = person('katharine', 'sister');
  const neighbour = person('neighbour', 'neighbour'), grandpa = person('grandpa', 'grandpa', { sitting: true });
  const people = { orville, wilbur, rose, sam, tom, katharine, neighbour, grandpa }, everyone = Object.values(people), flyers = [orville, rose, sam, tom, katharine], buyers = [rose, sam];
  for (const who of [neighbour, grandpa]) who.object.position.y = hillHeight(L[who.id].x, L[who.id].z);
  extras(THREE, scene, kit);
  const book = createBook(THREE, scene, kit);
  const kites = KITES.map((entry, i) => ({ ...entry, kite: createKite(THREE, scene, kit, { ...entry, name: i ? `Kite of ${entry.who}` : 'Kite', phase: i * 1.7, sound }), hand: new THREE.Vector3(), spot: [0, 0, 0], state: { at: null, flying: 1, lean: 0, hand: null } }));
  const dot = createDot(THREE, scene, kit, { x: L.perch[0], y: L.perch[1], z: L.perch[2], yaw: .3, sound });
  const pennies = buyers.map(() => { const penny = addGroup(THREE, scene, 'Paid penny'); kit.mesh(new THREE.CylinderGeometry(.075, .075, .02, 14), kit.matte(0xd8843e), 0, 0, 0, 1, 1, 1, penny); return penny; });
  const jar = [STALL.x + .55 * Math.cos(STALL.yaw), 1.15, STALL.z - .55 * Math.sin(STALL.yaw)];
  const sparkles = createSparkles(THREE, scene, { count: 70, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 12) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.1, tint });
  const routes = [
    { who: rose, come: createPathMover([[-9, 0, 4.4], [-5, 0, 2.6], [-2.75, 0, 2.15]]), face: 2.2, leave: createPathMover([[-2.75, 0, 2.15], [-3.9, 0, .8], [L.rose.x, 0, L.rose.z]]), yaw: 0 },
    { who: sam, come: createPathMover([[9, 0, 4.9], [4, 0, 3], [-.75, 0, 2.3]]), face: -2.7, leave: createPathMover([[-.75, 0, 2.3], [2, 0, 1.9], [L.sam.x, 0, L.sam.z]]), yaw: 0 },
  ];

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => everyone.every(who => !who.busy) || reducedMotion(), onSettle: calm });
  const loops = createActionClock(LOOPS.end, { onEnd: calm });
  const story = createStoryTap({ plan: LOOPS_CINEMATIC, ready: () => clock.settled && !loops.active && !orville.busy, playing: () => loops.active, start: () => loops.start(), react: () => orville.onTap() });
  let time = 0, soar = 0;

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    wilbur.travel.carry = 1; hill.wind.gust = 0; dot.fly = 0; for (const penny of pennies) penny.visible = false;
    if (clock.settled) for (const who of flyers) who.travel.point = .85; // they hold the strings
  }
  /** Kite `i`: `u` 0..1 from its owner's hands (or `from`) to the sky, `around` 0..1 a loop. */
  function place(i, u, around = 0, from = L[KITES[i].who]) {
    const one = kites[i], k = smooth(u), a = around * TAU, start = from.length ? from : [from.x + .25, 1.15, from.z + .35], swing = Math.sin(Math.PI * k) * .7;
    one.spot[0] = start[0] + (one.sky[0] - start[0]) * k - 1.1 * Math.sin(a) + swing * Math.sin(u * 7);
    one.spot[1] = start[1] + (one.sky[1] - start[1]) * k + 1.1 * (1 - Math.cos(a)) * .75;
    one.spot[2] = start[2] + (one.sky[2] - start[2]) * k;
    one.state.at = one.spot; one.state.flying = Math.min(1, u * 3); one.state.lean = a; one.string = u > .01;
  }

  function opening(t, dt) {
    // Orville ties a bow, hands out the kites and then sends up his own.
    Object.assign(orville.travel, { weight: 1, ...L.orville, yaw: L.orville.yaw - .9 * hold(t, [.0, 6], .8), lean: hold(t, S.tie, .6) * .7, carry: hold(t, S.tie, .6), reach: hold(t, [4.4, 5.7], .6), point: .85 * smooth((t - 7.3) / .8), gaze: hold(t, [8.4, 12.4], .9), wave: hold(t, S.cheer, .8) });
    routes.forEach((route, i) => {
      const { who, come, leave, face } = route, leaving = t >= S.go[0], way = leaving ? leave.progress(smooth(span(t, S.go))) : come.progress(smooth(span(t, S.run))), home = L[who.id], near = leaving ? S.go[1] : S.run[1];
      const want = t < near - .4 ? way.yaw : leaving ? home.yaw : face;
      route.yaw = t < .05 ? way.yaw : turnToward(route.yaw, want, dt, 3.6);
      const holds = hold(t, [S.take[i][0], S.launch[i + 1][0]], .5);
      Object.assign(who.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: route.yaw, walk: Math.max(hold(t, [S.run[0], S.run[1] - .25], .3), hold(t, [S.go[0], S.go[1] - .25], .3)), reach: hold(t, [S.pay[i][0], S.pay[i][1] - .3], .5), carry: holds, point: .85 * smooth((t - S.launch[i + 1][0]) / .7), gaze: hold(t, [S.launch[i + 1][0] + .8, 12.4], .8), hop: hold(t, S.cheer, .7) });
      // The penny hops from the hand into the jar.
      const u = span(t, S.pay[i]), penny = pennies[i], k = smooth(u); penny.visible = u > 0 && u < 1;
      penny.position.set(way.position[0] + (jar[0] - way.position[0]) * k, 1.2 + (jar[1] - 1.2) * k + 1.4 * k * (1 - k), way.position[2] + .2 + (jar[2] - way.position[2] - .2) * k); penny.rotation.x = u * 5;
      // The kite: at the stall, in the hands, and up.
      const { wait } = KITES[i + 1], grab = smooth(span(t, S.take[i])), sin = Math.sin(route.yaw), cos = Math.cos(route.yaw), held = [way.position[0] + .5 * sin, 1.45, way.position[2] + .5 * cos];
      place(i + 1, Math.max(0, Math.min(1, span(t, S.launch[i + 1]))), 0, held.map((v, axis) => wait[axis] + (v - wait[axis]) * grab));
      if (clock.passed(S.pay[i][0])) sound('coin');
      if (clock.passed(S.pay[i][1])) sparkle(jar, 0xffc070, 6);
      if (clock.passed(S.launch[i + 1][0])) sound('kite');
    });
    place(0, Math.max(0, Math.min(1, span(t, S.launch[0]))), 0, KITES[0].wait); place(3, 1); place(4, 1);
    for (const who of [tom, katharine]) Object.assign(who.travel, { point: .85, gaze: hold(t, [.2, 12.4], .8) * .8 });
    for (const who of [tom, katharine]) who.travel.wave = hold(t, S.cheer, .8);
    Object.assign(wilbur.travel, { carry: 1 - hold(t, S.cheer, .8), gaze: hold(t, [8.6, 12.4], .8), clap: 0, wave: hold(t, S.cheer, .8) }); grandpa.travel.gaze = hold(t, [7.5, 12.4], .8);
    hill.wind.gust = hold(t, [6.8, 11], 1); soar = hold(t, [8, 12.2], 1);
    if (clock.passed(.1)) sound('breeze');
    if (clock.passed(S.tie[0] + .4)) sound('paper');
    if (clock.passed(1.6)) sound('chirp');
    if (clock.passed(S.run[0])) sound('run');
    if (clock.passed(S.launch[0][0])) { sound('kite'); sparkle(KITES[0].wait, 0xffe08a, 10); }
    if (clock.passed(9)) { sound('up'); sparkle(KITES[0].sky, 0xfff0a0, 14); }
    if (clock.passed(S.cheer[0] + .5)) sound('giggle');
  }

  function play(n, dt) {
    const on = loops.active;
    kites.forEach((_, i) => place(i, 1, on ? smooth(span(n - LOOPS.first - i * LOOPS.gap, [0, LOOPS.turn])) : 0));
    for (const [i, who] of flyers.entries()) { who.travel.point = .85; who.travel.gaze = on ? hold(n, [.4, 6], .7) : 0; who.travel.hop = on ? hold(n, [LOOPS.cheer[0] + i * .15, LOOPS.cheer[1]], .7) : 0; }
    wilbur.travel.carry = on ? 1 - hold(n, LOOPS.cheer, .8) : 1; wilbur.travel.wave = on ? hold(n, LOOPS.cheer, .8) : 0; wilbur.travel.gaze = grandpa.travel.gaze = on ? hold(n, [.6, 6], .7) : 0;
    hill.wind.gust = on ? hold(n, [.2, 5.6], .8) : 0; soar = on ? hold(n, [.4, 5.4], 1) : 0;
    if (!on) return;
    if (loops.passed(.2)) sound('breeze');
    for (let i = 0; i < kites.length; i++) { if (i % 2 === 0 && loops.passed(LOOPS.first + i * LOOPS.gap)) sound('kite'); if (loops.passed(LOOPS.first + i * LOOPS.gap + LOOPS.turn / 2)) sparkle(kites[i].spot, 0xfff0a0, 10); }
    if (loops.passed(3.2)) sound('giggle');
    if (loops.passed(5.4)) sound('cheer');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    time += step;
    if (!clock.settled) opening(t, step); else play(loops.update(step), step);
    // Dot leaves the sign and circles among the kites.
    const a = time * 1.1, k = smooth(soar); dot.fly = soar;
    dot.object.position.set(L.perch[0] + (.4 + 2.6 * Math.cos(a) - L.perch[0]) * k, L.perch[1] + (4.4 + .5 * Math.sin(a * 1.7) - L.perch[1]) * k, L.perch[2] + (-1.9 + 1.7 * Math.sin(a) - L.perch[2]) * k);
    dot.object.rotation.y = .3 + k * Math.sin(-a) * 1.1;
    for (const thing of [...everyone, hill, dot, sparkles]) thing.update(step);
    wilbur.object.updateWorldMatrix(true, true); book.hold(wilbur);
    kites.forEach(({ who, hand, state, kite, string }) => { const owner = people[who]; owner.object.updateWorldMatrix(true, true); owner.joint('rightWrist').getWorldPosition(hand); state.hand = string ? hand : null; kite.update(step, state); });
  }
  function reset() {
    for (const thing of [clock, loops, story, ...everyone, hill, dot, ...kites.map(entry => entry.kite)]) thing.reset();
    sparkles.clear(); time = soar = 0; for (const route of routes) route.yaw = 0; calm(); update(0);
  }
  reset();
  for (const who of everyone) mergeColoredParts(THREE, who.object);
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.kites, tapTargets: [
    { ...targetOf(orville), cinematic: story.cinematic, onTap: story.onTap },
    ...[...everyone.slice(1), dot, ...kites.map(entry => entry.kite), ...hill.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** Wilbur's open book, always between his two hands; it lies on his knees when he waves. */
function createBook(THREE, scene, kit) {
  const { mesh, box, matte } = kit, object = addGroup(THREE, scene, 'Book');
  for (const s of [-1, 1]) { mesh(box, matte(0x8a3a3e), s * .14, 0, 0, .28, .02, .36, object).rotation.z = s * .18; mesh(box, matte(0xfaf0dc), s * .135, .022, 0, .25, .025, .33, object).rotation.z = s * .18; for (let i = 0; i < 4; i++) mesh(box, matte(0x8a8a94), s * .135, .038, -.1 + i * .065, .18, .004, .012, object).rotation.z = s * .18; }
  const left = new THREE.Vector3(), right = new THREE.Vector3(), knees = new THREE.Vector3();
  return { hold(who) {
    who.joint('leftWrist').getWorldPosition(left); who.joint('rightWrist').getWorldPosition(right); const k = smooth(who.travel.carry), yaw = who.object.rotation.y;
    knees.set(Math.sin(yaw) * .42, .82, Math.cos(yaw) * .42).add(who.object.position);
    left.add(right).multiplyScalar(.5); left.x += Math.sin(yaw) * .06; left.z += Math.cos(yaw) * .06; left.y = Math.max(left.y + .06, knees.y); object.position.copy(knees).lerp(left, k); object.rotation.set(.45 * k, yaw, 0, 'YXZ');
  } };
}

/** Grandfather's bench and stick, a picnic cloth and a basket. */
function extras(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, wood = matte(0x8a5a34), cream = matte(0xfaf0dc), red = matte(0xc8503e), [bx, bz] = HILL.bench, by = hillHeight(bx, bz);
  const bench = addGroup(THREE, scene, 'Bench', bx, by, bz, L.grandpa.yaw); mesh(box, wood, 0, .46, -.05, 1.9, .09, .62, bench); for (const y of [.8, 1.05]) mesh(box, wood, 0, y, -.36, 1.9, .14, .06, bench); for (const s of [-1, 1]) { mesh(box, wood, s * .8, .2, .15, .09, .5, .09, bench); mesh(box, wood, s * .8, .55, -.33, .09, 1.2, .09, bench); } mesh(new THREE.CylinderGeometry(.025, .025, 1.1, 6), matte(0x4e3626), .55, .55, .5, 1, 1, 1, bench).rotation.x = -.15;
  const cloth = addGroup(THREE, scene, 'Picnic', -5.6, .02, 3.2, .4); mesh(box, cream, 0, .01, 0, 1.7, .02, 1.3, cloth); for (let i = 0; i < 4; i++) { mesh(box, red, -.64 + i * .43, .024, 0, .16, .01, 1.3, cloth); mesh(box, red, 0, .03, -.48 + i * .32, 1.7, .008, .1, cloth); }
  mesh(new THREE.CylinderGeometry(.32, .26, .3, 12), wood, -.35, .18, -.2, 1, 1, 1, cloth); mesh(new THREE.TorusGeometry(.28, .025, 6, 16, Math.PI), wood, -.35, .32, -.2, 1, 1, 1, cloth); for (const [x, z, tint] of [[-.45, -.15, 0xd8403a], [-.28, -.25, 0xe8b040], [.35, .15, 0xd8403a], [.55, .05, 0x7ab04a]]) mesh(round, matte(tint), x, x < 0 ? .36 : .1, z, .09, .09, .09, cloth); mesh(new THREE.CylinderGeometry(.18, .15, .03, 14), cream, .1, .05, .35, 1, 1, 1, cloth); mesh(round, matte(0xd8a050), .1, .1, .35, .13, .07, .1, cloth);
}
