import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { bridgeHeight, createSite, siteGround } from './building-site.js';
import { childrenView, createChild, createWorker } from './cast.js';
import { DIGGER_SEAT, createCrane, createDigger, createMixer } from './machines.js';
import { metadata } from './metadata.js';
import { createJoinIn } from './people.js';
import { addSky } from './sky.js';

// Scene 5, "The Builder": a river parts two villages. The builder reads the plan, the digger
// digs and the mixer turns, the brick walls build themselves, and at his signal the crane
// swings the missing middle piece into place, click. A neighbour from either side walks out
// and they meet in the middle. Every tap on the builder is the next job: the crane sets a
// gate with flags on the bridge (or takes it back), he hammers a birdhouse together, the
// brick walls take themselves apart and build up again.
export const BUILDER_LAYOUT = Object.freeze({
  eyes: Object.freeze({ eye: Object.freeze([-4.1, 1.35, 4.9]), look: Object.freeze([0, 1.4, 0]) }), // what the children see
  hero: Object.freeze({ x: -2.2, z: 4.2, yaw: .2 }), girl: Object.freeze({ x: -4.2, z: 5.4, yaw: .9 }), boy: Object.freeze({ x: -5.1, z: 4.4, yaw: 1.1 }),
  digger: Object.freeze({ x: -9.2, z: -2.6, yaw: .5 }), mixer: Object.freeze({ x: 9.4, z: 2.9, yaw: -.7 }),
  baker: Object.freeze({ x: -.62, z: 0, yaw: Math.PI / 2 }), grandma: Object.freeze({ x: .62, z: 0, yaw: -Math.PI / 2 }),
  stack: Object.freeze([10.2, .32, -.9]), birdhouse: Object.freeze([-3.01, .8, 4.515]), // where loads wait; on the trestle, in reach of his hammer
});
const L = BUILDER_LAYOUT;
export const BUILDER_STEPS = Object.freeze({ plan: [1, 2.5], dig: [2.3, 5.2], bricks: [3.4, 5.6], signal: [5.5, 7], lift: [5.8, 9.4], click: 9.4, meet: [9.5, 11.8], hug: [11.8, 13], cheer: [9.5, 11], settle: 13.6 });
const S = BUILDER_STEPS;
export const builderGround = siteGround;
export const BUILDER_POSE = Object.freeze({ position: [.6, 3.7, 11.2], target: [-1, 1.5, 1.8], turnLimit: .85 });
export const BUILDER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.2, -3], angle: .1, distance: 16, height: 6 }, // two villages, half a bridge
    { t: 1.7, look: [-1.3, 1.4, 4], angle: .1, distance: 4.8, height: .7 }, // the plan
    { t: 3.2, look: [-5.6, 1.2, -.6], angle: .2, distance: 8.6, height: 1.6 }, // digging
    { t: 4.8, look: [-.4, .9, 0], angle: .2, distance: 9.4, height: 2 }, // brick by brick
    { t: 6.6, look: [5, 3.4, -.8], angle: -.12, distance: 11, height: 0 }, // up it goes
    { t: 8.3, look: [.4, 2.6, 0], angle: .15, distance: 10, height: .8 },
    { t: 9.6, look: [0, 1.3, 0], angle: .36, distance: 7, height: 1.4 }, // click
    { t: 11.8, look: [0, 1.7, 0], angle: .36, distance: 6.4, height: 1 }, // hello, neighbour
    { t: 13.1, look: [-1.2, 1.5, 2], angle: .2, distance: 8, height: 1.4 },
  ],
});
export const JOBS = Object.freeze({ order: Object.freeze(['gate', 'birdhouse', 'bricks']), gate: Object.freeze({ end: 6.8, carry: Object.freeze([1, 5]) }), birdhouse: Object.freeze({ end: 6.6, hits: Object.freeze([1.5, 2.3, 3.1, 3.9]), bird: Object.freeze([4.4, 5.8]) }), bricks: Object.freeze({ end: 6.4, down: Object.freeze([.9, 2.2]), up: Object.freeze([2.6, 5]) }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const JOB_CINEMATICS = Object.freeze({
  gate: view(7, { t: 1.4, look: [2.4, 2.8, 0], angle: .05, distance: 11.5, height: 1.4 }, { t: 5.2, look: [0, 2.2, 0], angle: .25, distance: 9, height: 1.2 }),
  birdhouse: view(6.8, { t: 1.2, look: [-2.6, 1.4, 4.4], angle: .1, distance: 4, height: .6 }, { t: 5.4, look: [-2.7, 1.45, 4.4], angle: .2, distance: 3.9, height: .6 }),
  bricks: view(6.6, { t: 1.2, look: [0, 1.1, 0], angle: .34, distance: 8, height: 1.8 }, { t: 5, look: [0, 1.1, 0], angle: .28, distance: 8, height: 1.6 }),
});
/** His hammer, pointed at the birdhouse's roof (the same reach as the doctor's reflex hammer, which is just as long). */
const HAMMER = Object.freeze({ yaw: -.83, aim: Object.freeze([-.26, .03, -1.26, 0]) });
const lerp = (a, b, k) => a + (b - a) * k;
const lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createBuilderScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'builder'), ...BUILDER_POSE, renderScene: scene, intro: BUILDER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { mesh, box, round, matte } = kit;
  setupSceneLighting(THREE, scene, { sky: 0xc4e8f8, fog: [38, 100], fogColor: 0xe0f2f4, hemisphere: [0xffffff, 0xa8a088, 2.2], sun: { color: 0xfff2d4, intensity: 2.3, position: [6, 11, 9] } });
  const sky = addSky(THREE, scene, { top: 0x3a92e4, mid: 0x98d4f6, horizon: 0xf0f4e8, sun: { direction: [.55, .5, -.7], color: 0xfff4c0, size: 4 } });
  const sound = createStorySound(audio), site = createSite(THREE, scene, kit, { sound }), crane = createCrane(THREE, scene, kit, { sound });
  const digger = createDigger(THREE, scene, kit, { ...L.digger, sound }), mixer = createMixer(THREE, scene, kit, { ...L.mixer, sound });
  const hero = createWorker(THREE, scene, kit, 'builder', { ...L.hero, sound }), driver = createWorker(THREE, digger.cab, kit, 'digger-driver', { x: DIGGER_SEAT[0], z: DIGGER_SEAT[2], sound });
  const girl = createChild(THREE, scene, kit, 'girl', { ...L.girl, hat: 'builder', copies: 'cheer', sound }), boy = createChild(THREE, scene, kit, 'boy', { ...L.boy, hat: 'builder', copies: 'salute', sound });
  const baker = createWorker(THREE, scene, kit, 'baker', { ...L.baker, sound }), grandma = createWorker(THREE, scene, kit, 'grandma', { ...L.grandma, sound }), crowd = [girl, boy, driver, baker, grandma];
  const sparkles = createSparkles(THREE, scene, { count: 44 }), spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount: 14, spread: 1.1, tint }); };
  const block = (color, x, y, z, w, h, d, parent) => mesh(box, matte(color), x, y, z, w, h, d, parent);

  // The gate with flags for the bridge (it stands across the road), and the trestle with the birdhouse.
  const gate = addGroup(THREE, scene, 'Flag gate'), flags = [0xf2604a, 0xffd23a, 0x5ab86a, 0x4a9ae0, 0xf08ac0];
  for (const s of [-1, 1]) { block(0xffffff, 0, 1.35, s * 1.38, .14, 2.7, .14, gate); mesh(round, matte(0xffd23a), 0, 2.8, s * 1.38, .15, .15, .15, gate); } block(0xe8604a, 0, 2.62, 0, .12, .16, 2.8, gate);
  for (let i = 0; i < 7; i++) mesh(new THREE.ConeGeometry(.17, .36, 3).rotateX(Math.PI), matte(flags[i % 5]), 0, 2.36, -1.08 + i * .36, .3, 1, 1, gate);
  const [hx, hy, hz] = L.birdhouse; block(0xdcae74, hx, hy - .06, hz, 1, .1, .7, scene); for (const s of [-1, 1]) for (const d of [-1, 1]) block(0xc8935a, hx + s * .4, .37, hz + d * .24, .08, .74, .08, scene);
  const house = addGroup(THREE, scene, 'Birdhouse', hx, hy, hz, .5), part = name => addGroup(THREE, house, name), parts = [part('Birdhouse floor'), part('Birdhouse walls'), part('Birdhouse roof'), part('Birdhouse door')];
  block(0xc8935a, 0, .02, 0, .44, .05, .4, parts[0]); block(0x6ac0d8, 0, .16, 0, .34, .26, .3, parts[1]); for (const s of [-1, 1]) block(0xe8604a, s * .11, .355, 0, .31, .05, .44, parts[2]).rotation.z = -s * .7; mesh(round, matte(0x34404e), 0, .19, .155, .065, .065, .02, parts[3]); block(0xffd23a, 0, .09, .2, .03, .03, .1, parts[3]);
  const bird = addGroup(THREE, scene, 'Little bird', hx, hy, hz, .5), blue = matte(0x4a8ae8); mesh(round, blue, 0, 0, 0, .13, .12, .17, bird); mesh(round, blue, 0, .13, .09, .1, .1, .1, bird); mesh(new THREE.ConeGeometry(.03, .08, 5).rotateX(Math.PI / 2), matte(0xffa83a), 0, .12, .21, 1, 1, 1, bird); mesh(round, matte(0xffd8b0), 0, -.02, .08, .09, .08, .1, bird); for (const s of [-1, 1]) mesh(round, matte(0x22222a), s * .05, .16, .17, .015, .02, .012, bird);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Bird wing', s * .1, .04, 0); mesh(round, matte(0x3a70c8), s * .11, 0, -.02, .13, .02, .09, wing); return { wing, s }; });

  const { middle } = site, home = [0, bridgeHeight(0), 0], [px, py, pz] = L.stack;
  /** A load on its way from `a` to `b`, 0..1: up, across and down, with the hook `above` it. */
  function carry(load, a, b, k, above, slings) {
    const lift = smooth(span(k, [0, .32])), over = smooth(span(k, [.24, .72])), lower = smooth(span(k, [.68, 1])), high = 4.6;
    load.position.set(lerp(a[0], b[0], over), lerp(lerp(a[1], high, lift), b[1], lower), lerp(a[2], b[2], over)); crane.aim(load.position.x, load.position.y + above, load.position.z); crane.load = k > .001 && k < .999 ? { object: load, ...slings } : null;
  }
  const MIDDLE = Object.freeze({ x: 1.3, y: .1, z: 1.35 }), GATE = Object.freeze({ x: 0, y: 2.7, z: 1.3 }), IDLE = Object.freeze([4, 5, -1]), settleHook = (from, k) => { crane.aim(...from.map((v, i) => lerp(v, IDLE[i], k))); };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(), onSettle() { for (const one of [hero, ...crowd]) resetTravel(one.travel); driver.travel.sit = 1; } });
  const job = createActionClock(Math.max(...JOBS.order.map(key => JOBS[key].end)), { onEnd: endJob });
  const joining = createJoinIn([girl, boy, baker, grandma]);
  const ready = () => clock.settled && !job.active && !hero.busy;
  let next = 0, now = 'gate', heading = 0, time = 0, onBridge = false;
  const story = {
    cinematic: () => (ready() ? JOB_CINEMATICS[JOBS.order[next]] : null),
    onTap() { sound('hello'); if (!ready()) return; now = JOBS.order[next]; next = (next + 1) % JOBS.order.length; hero.aim = [...HAMMER.aim]; hero.gear.holding = now === 'birdhouse'; job.start(); },
  };
  const showParts = (value, door = value) => parts.forEach((one, i) => { const size = Math.max(.001, smooth(i === 3 ? door : value * 3 - i)); one.scale.setScalar(size); one.visible = size > .01; });
  function endJob() {
    if (now === 'gate') onBridge = !onBridge;
    resetTravel(hero.travel); hero.gear.holding = false; crane.load = null; crane.aim(...IDLE); site.built = 1; showParts(1); bird.visible = false; joining.rest();
  }
  const restGate = () => gate.position.set(...(onBridge ? home : [px, py - .3, pz]));

  function opening(t, step) {
    const T = hero.travel, want = t < S.plan[1] ? 1.86 : t < S.signal[0] - .3 ? .4 : t < S.signal[1] + 2 ? 1.9 : t < S.click ? 2.3 : L.hero.yaw;
    heading = t < .05 ? 1.86 : turnToward(heading, want, step, 3);
    Object.assign(T, { weight: 1, x: L.hero.x, z: L.hero.z, yaw: heading, reach: hold(t, S.plan, .5), stop: hold(t, S.signal, .7), wave: hold(t, [S.signal[1] + .9, S.click - .8], .7), cheer: hold(t, S.cheer, .7) });
    if (clock.passed(S.plan[0] + .3)) sound('chime');
    if (clock.passed(S.dig[0]) || clock.passed(S.dig[0] + 1.5)) sound('dig');
    if (clock.passed(S.dig[0] + .7)) sound('mixer');
    for (const at of [3.7, 4.1, 4.5, 4.9, 5.3]) if (clock.passed(at)) sound('tock');
    if (clock.passed(S.signal[0])) sound('hello');
    if (clock.passed(S.lift[0]) || clock.passed(S.lift[0] + 1.9)) sound('ladder');
    if (clock.passed(S.click)) { sound('clang'); sparkle(-1.6, 1.4, 1.4, 0xffe07a); sparkle(1.6, 1.4, 1.4, 0xffe07a); }
    if (clock.passed(S.click + .2) || clock.passed(S.hug[0] + .1)) sound('cheer');
    digger.dig = hold(t, S.dig, .6); mixer.mix = hold(t, S.dig, .7); site.built = smooth(span(t, S.bricks));
    if (t < S.click) carry(middle, L.stack, home, span(t, S.lift), 1.7, MIDDLE); else { middle.position.set(...home); crane.load = null; settleHook([home[0], home[1] + 1.7, home[2]], smooth(span(t, [S.click + .2, S.meet[1]]))); }
    // The neighbours come out from their villages and meet.
    for (const [one, spotAt, s] of [[baker, L.baker, -1], [grandma, L.grandma, 1]]) {
      const x = lerp(s * 7.6, spotAt.x, smooth(span(t, S.meet))); Object.assign(one.travel, { weight: 1, x, z: 0, yaw: spotAt.yaw, walk: hold(t, [S.meet[0], S.meet[1] - .3], .3), carry: .6 * hold(t, S.hug, .5), wave: hold(t, [1.2, 3], .7) }); one.object.position.y = bridgeHeight(x);
    }
    girl.travel.cheer = boy.travel.cheer = hold(t, [S.click, S.click + 1.6], .7); driver.travel.sit = 1; driver.travel.wave = hold(t, [S.hug[0] - .4, S.hug[1] - .2], .7);
    if (clock.passed(S.hug[0] + .2)) sparkle(0, 2.9, 0, 0xff9ab8);
  }

  function work(n) {
    if (n >= JOBS[now].end) { job.stop(); return; }
    const T = hero.travel, cheer = (from, to) => { girl.travel.cheer = boy.travel.cheer = hold(n, [from, to], .7); };
    Object.assign(T, { weight: 1, x: L.hero.x, z: L.hero.z });
    if (now === 'gate') {
      const [from, to] = JOBS.gate.carry, a = onBridge ? home : [px, py - .3, pz], b = onBridge ? [px, py - .3, pz] : home, k = span(n, [from, to]);
      T.yaw = lerpAngle(L.hero.yaw, 1.7, hold(n, [.2, 5.2], .8)); T.stop = hold(n, [.5, 1.7], .7); T.wave = hold(n, [2.9, 4], .7);
      if (n < from) crane.aim(...IDLE.map((v, i) => lerp(v, [a[0], a[1] + 3.6, a[2]][i], smooth(span(n, [0, from]))))); else if (n < to) carry(gate, a, b, k, 3.6, GATE); else { gate.position.set(...b); crane.load = null; settleHook([b[0], b[1] + 3.6, b[2]], smooth(span(n, [to + .1, JOBS.gate.end]))); }
      cheer(to, to + 1); baker.travel.clap = grandma.travel.clap = hold(n, [to, to + 1], .7);
      if (job.passed(from) || job.passed(from + 2)) sound('ladder');
      if (job.passed(to)) { sound('clang'); sparkle(b[0], b[1] + 2.6, b[2], 0xffd24a); }
    } else if (now === 'birdhouse') { // tock, tock: a new part with every blow, and somebody moves in
      const { hits, bird: stay } = JOBS.birdhouse, turned = hold(n, [.2, 4.5], .8); let touch = 0, made = 0;
      for (const at of hits) { touch += smooth(1 - Math.abs(n - at) / .3); made += smooth(span(n, [at, at + .25])); if (job.passed(at)) sound('tock'); }
      T.yaw = lerpAngle(L.hero.yaw, HAMMER.yaw, turned); T.reach = hold(n, [.8, 4.2], .6); hero.aim[2] = HAMMER.aim[2] - .5 * hold(n, [.9, 4.2], .4) * (1 - touch);
      if (n < hits[0]) showParts(1 - smooth(span(n, [.2, .8]))); else showParts(Math.min(3, made) / 3, made - 3);
      const out = hold(n, stay, .5), up = smooth(span(n, [stay[0], stay[0] + .7])); bird.visible = out > .02; bird.scale.setScalar(Math.max(.01, out)); bird.position.set(hx + .1 * Math.sin(n * 3) * up, hy + .3 + .42 * up + .06 * Math.sin(n * 5), hz + .1); wings.forEach(({ wing, s }) => { wing.rotation.z = s * .7 * Math.sin(n * 6.5); }); cheer(4.4, 5.6);
      if (job.passed(stay[0])) { sound('birds'); sparkle(hx, hy + .8, hz, 0xffe07a); }
    } else { // the walls come apart from the top and build themselves up again
      const { down, up } = JOBS.bricks; site.built = 1 - smooth(span(n, down)) + smooth(span(n, up)); T.yaw = lerpAngle(L.hero.yaw, 2, hold(n, [.2, 4.9], .8)); T.stop = hold(n, [.4, 1.6], .7); T.wave = hold(n, [2.8, 4.4], .7); mixer.mix = hold(n, [1, 4.8], .8); cheer(4.9, 5.6);
      if (job.passed(down[0])) sound('bones');
      for (let i = 0; i < 6; i++) if (job.passed(up[0] + .2 + i * .4)) sound('tock');
      if (job.passed(up[1])) { sound('cheer'); sparkle(-3.4, 1.6, 1.4, 0xffd24a); sparkle(3.4, 1.6, 1.4, 0xffd24a); }
    }
    joining.soften();
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    restGate();
    if (!clock.settled) opening(t, step);
    else {
      digger.dig = mixer.mix = 0; site.built = 1; middle.position.set(...home); baker.object.position.y = grandma.object.position.y = home[1];
      const n = job.update(step);
      joining.update(step);
      if (job.active) work(n);
    }
    for (const thing of [site, digger, mixer, crane, hero, ...crowd, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, job, site, digger, mixer, crane, hero, ...crowd, sky]) thing.reset();
    driver.travel.sit = 1; driver.object.position.y = -.24; hero.aim = [-1.35, 0, -.25, 0]; sparkles.clear(); next = 0; now = 'gate'; onBridge = false; heading = 1.86; time = 0; showParts(1); bird.visible = false; joining.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music: MUSIC.builder, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    ...[girl, boy, driver, baker, grandma, crane, digger, mixer, ...site.targets].map(targetOf),
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
