import { createMillFilm } from './mill-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { farmerPose } from './camera.js';
import { childView, createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { createSack } from './harvest.js';
import { metadata } from './metadata.js';
import { MILL, createMill, millGround as hallGround } from './mill.js';
import { TAU, chance, createInstances, lambert } from './props.js';
import { createSeeds } from './seeds.js';
import { addSky } from './sky.js';
import { createTraffic } from './vehicles.js';
import { createEgrets, createVillage } from './village.js';

// Scene 4, "The Rice Mill": Pak Tani carries a sack in and empties it into the hopper. The
// miller pulls the lever, the wheels and belts turn, the grain rides up the elevator, the
// husks fly out of the window and white rice slides into the tub. Every tap on Pak Tani is
// the next trick: a giant grain takes off its husk, a storm of husks whirls round him, and
// the whole mill dances to its own rumble.
export const MILL_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: 0, yaw: .12 }), pour: Object.freeze([MILL.hopper[0], MILL.hopper[1] + .95]), shania: Object.freeze({ x: -1.7, z: 1, yaw: .5 }),
  miller: Object.freeze({ x: 4.2, z: -3.5, yaw: -.35 }), packer: Object.freeze({ x: 4.05, z: -1.7, yaw: -1 }),
  eyes: Object.freeze({ eye: Object.freeze([-1.9, 1.36, 2.2]), look: Object.freeze([.1, 1.9, -1]) }), grain: Object.freeze([1.15, 1.75, .35]),
});
const L = MILL_LAYOUT;
export const MILL_STEPS = Object.freeze({ walk: [.2, 3.4], tip: [3.6, 4.2], pour: [4, 5.2], away: [5.2, 5.7], start: 5, home: [5.9, 7.3], lift: [5.2, 7], husk: 7.8, white: 9.2, fill: [9.8, 12], cheer: [12.4, 13.1], settle: 13.9 });
const S = MILL_STEPS, IDLE = Object.freeze({ power: .45, gold: 1, husk: .3, white: .4, fill: .75 });
export const millGround = (x, z) => ([L.miller, L.packer].some(one => Math.hypot(x - one.x, z - one.z) < .7) ? 2 : Math.hypot(x - L.shania.x, z - L.shania.z) < .8 ? 1.6 : hallGround(x, z));
export const MILL_POSE = farmerPose([L.hero.x, L.hero.z], { orbitGround: millGround, turnLimit: .85 });
export const MILL_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4, 3], angle: .3, distance: 13, height: 1.3 }, // the mill by the road
    { t: 2.6, look: [-1.8, 1.6, .6], angle: .35, distance: 5.8, height: 1.1 },
    { t: 4.3, look: [-2.8, 1.3, -1.8], angle: .6, distance: 4, height: 1.2 }, // in goes the grain
    { t: 6, look: [-2.5, 2.9, -3], angle: .35, distance: 5.8, height: .2 }, // up it rides
    { t: 7.6, look: [-.4, 2.9, -3], angle: .05, distance: 6, height: .1 }, // wheels and belts
    { t: 9.2, look: [2.3, 3.7, -3.6], angle: -.3, distance: 5.8, height: -.5 }, // husks out of the window
    { t: 10.9, look: [2.5, 1, -2.3], angle: -.15, distance: 4, height: 1.3 }, // white rice
    { t: 12.8, look: [0, 1.4, 0], angle: .1, distance: 5, height: 1.3 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['peel', 'storm', 'dance']),
  peel: Object.freeze({ end: 7.6, palm: [.1, 1.4], grow: [.7, 1.8], crack: [2.6, 3.5], drop: [3.4, 4.4], shine: 3.5, cheer: [3.7, 4.6], shrink: [6.4, 7.2] }),
  storm: Object.freeze({ end: 7.4, point: [.1, .9], out: [.8, 2.6], leave: [4.4, 6.4], brim: [1.4, 4.4], cheer: [5.6, 6.3] }),
  dance: Object.freeze({ end: 6.8, on: [.4, 5.4], clap: [.4, 2.2], cheer: [2.9, 4.9], beat: .6 }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  peel: view(7.8, { t: 1.6, look: [.7, 1.65, .2], angle: .25, distance: 3.9, height: .5 }, { t: 5, look: [.75, 1.65, .2], angle: -.2, distance: 3.8, height: .5 }),
  storm: view(7.6, { t: 1.6, look: [0, 1.7, 0], angle: -.3, distance: 5.4, height: .8 }, { t: 4.2, look: [.1, 1.8, 0], angle: .25, distance: 5.4, height: .7 }, { t: 5.6, look: [1.6, 2.6, -1.5], angle: 0, distance: 6.2, height: .2 }),
  dance: view(7, { t: 1.4, look: [0, 2.3, -1.2], angle: .25, distance: 6.8, height: .5 }, { t: 4.6, look: [0, 2.3, -1.2], angle: -.25, distance: 6.8, height: .5 }),
});
const lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** One grain of rice as tall as a child's arm: `size` 0..1, `open` 0..1 splits the husk, `drop` 0..1 lets it fall. */
function createGiantGrain(THREE, scene, kit) {
  const { mesh, round, matte } = kit, grain = addGroup(THREE, scene, 'Giant grain', ...L.grain), white = addGroup(THREE, grain, 'White grain'), husk = lambert(THREE, 0xf0b840, { side: THREE.DoubleSide, emissive: 0x3a2400 });
  mesh(new THREE.SphereGeometry(1, 20, 14), lambert(THREE, 0xffffff, { emissive: 0x606068 }), 0, 0, 0, .17, .4, .17, white); mesh(round, new THREE.MeshBasicMaterial({ color: 0xffffff }), -.07, .2, .13, .025, .07, .015, white);
  for (const s of [-1, 1]) { mesh(round, matte(0x2a2228), s * .06, .07, .158, .022, .032, .014, white); mesh(round, matte(0xffb0a8), s * .1, -.01, .137, .026, .016, .012, white); } const smile = mesh(new THREE.TorusGeometry(.04, .01, 5, 12, Math.PI), matte(0xd8505a), 0, .01, .168, 1, 1, 1, white); smile.rotation.z = Math.PI;
  const halves = [-1, 1].map(s => { const half = addGroup(THREE, grain, 'Husk half'); mesh(new THREE.SphereGeometry(1, 12, 14, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI), husk, 0, 0, 0, .205, .47, .205, half); for (const a of [-.9, -.3, .3, .9]) { const ridge = mesh(new THREE.TorusGeometry(1, .05, 5, 16, Math.PI), matte(0xc88a28), 0, 0, 0, .205, .465, .4, half); ridge.rotation.set(0, (s > 0 ? 0 : Math.PI) + a, -Math.PI / 2, 'YXZ'); ridge.scale.set(.465, .205, .3); } mesh(new THREE.ConeGeometry(.03, .16, 6), matte(0xc88a28), s * .012, .52, 0, 1, 1, 1, half); return { half, s }; });
  return { show(size, open, drop, time) {
    grain.visible = size > .01; const k = smooth(size), o = smooth(open), d = drop * drop; grain.scale.setScalar(Math.max(.001, k * 1.25)); grain.position.y = lerp(1.25, L.grain[1], k) + .05 * Math.sin(time * 2.2); grain.rotation.y = .3 * Math.sin(time * 1.3);
    white.scale.setScalar(.9 + .14 * o); white.position.y = .06 * o * Math.sin(time * 5); white.rotation.z = .1 * o * Math.sin(time * 4);
    for (const { half, s } of halves) { half.position.set(s * (.2 * o + .25 * drop), -1 * d, 0); half.rotation.z = -s * (.55 * o + .9 * drop); half.scale.setScalar(Math.max(.001, 1 - d)); half.visible = drop < 1; }
  } };
}
/** Husks that pour out of the blower, whirl round him and leave by the window. */
function createStorm(THREE, scene) {
  const many = 230, husks = createInstances(THREE, scene, 'Husk storm', new THREE.IcosahedronGeometry(.075, 0).scale(.55, .25, 1), lambert(THREE, 0xffc858, { emissive: 0x4a3000 }), many), A = MILL.mouth, B = MILL.window;
  return { show(out, leave, time) {
    husks.mesh.visible = out > .001 && leave < .999;
    if (husks.mesh.visible) for (let i = 0; i < many; i++) { const u = i / many, e = smooth(out * 1.7 - u * .7), l = smooth(leave * 1.7 - u * .7), a = u * 5 * TAU + time * 2.1, r = 1 + .45 * u + .15 * chance(i), spot = [L.hero.x + Math.sin(a) * r, .35 + 2.9 * u + .1 * Math.sin(time * 2 + i), L.hero.z + Math.cos(a) * r]; husks.put(i, spot.map((v, n) => lerp(lerp(A[n], v, e), B[n] + (n === 2 ? .15 : (chance(i + n * 50) - .5) * .8), l)), Math.max(.0001, smooth(e * 5) * (1 - smooth(l * 5 - 4))), [time * 2.4 + i, a, time + i]); }
  } };
}

export function createMillScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'mill'), ...MILL_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xc8e8f8, fog: [40, 112], fogColor: 0xe8f2ee, hemisphere: [0xfff6e4, 0xb89a74, 2.35], sun: { color: 0xffecc4, intensity: 1.9, position: [6, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x4aa2e8, mid: 0xa8dcf6, horizon: 0xfff2d4, sun: { direction: [.6, .5, .6], color: 0xfff4c0, size: 5 } });
  const sound = createStorySound(audio), village = createVillage(THREE, scene, kit, { yard: 13 }), mill = createMill(THREE, scene, kit, { sound }), { machine } = mill, traffic = createTraffic(THREE, scene, kit, sound), egrets = createEgrets(THREE, scene);
  const person = who => createCharacter(THREE, scene, kit, who, { ...L[who === 'pak-tani' ? 'hero' : who], sound }), hero = person('pak-tani'), shania = person('shania'), miller = person('miller'), packer = person('packer'), crowd = [shania, miller, packer];
  const sack = createSack(THREE, scene, kit), stream = createSeeds(THREE, scene, { count: 100 }), giant = createGiantGrain(THREE, scene, kit), storm = createStorm(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 56 }); sack.object.rotation.order = 'YXZ';

  const [px, pz] = L.pour, arrive = createPathMover([[-.6, 0, 5.6], [-1.7, 0, 1.6], [px, 0, pz]]), homeward = createPathMover([[px, 0, pz], [-1.4, 0, -.9], [L.hero.x, 0, L.hero.z]]), follow = createPathMover([[.5, 0, 6.8], [-.5, 0, 3], [L.shania.x, 0, L.shania.z]]);
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint });
  let storyTime = 0, passed = () => false;
  const film = createMillFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); Object.assign(machine, { beat: 0, lit: 0 }); giant.show(0, 0, 0, 0); storm.show(0, 0, 0); } });
  const ready = () => !film.playing && !trick.active && !hero.busy, together = createCrowd(crowd), { ask, join } = together, everybody = amount => { for (const one of crowd) ask(one, 'cheer', amount); };
  let next = 0, now = TRICKS.order[0], heading = 0, girlHeading = 0, time = 0, pouring = 0;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; trick.start(); },
  };
  function settled() { Object.assign(machine, IDLE); pouring = sack.size = 0; }

  /** The sack in his arms, tipped by `k` over the hopper. */
  function holdSack(T, k, size) {
    const tip = 2 * smooth(k), out = .52 + .02 * k, y = 1.02 + .3 * smooth(k); sack.size = size; sack.object.position.set(T.x + Math.sin(T.yaw) * out, y, T.z + Math.cos(T.yaw) * out); sack.object.rotation.set(tip, T.yaw, 0);
  }
  const mouth = T => { const a = sack.object.rotation.x, high = .62 * sack.size, { x, y, z } = sack.object.position; return [x + Math.sin(T.yaw) * Math.sin(a) * high, y + Math.cos(a) * high, z + Math.cos(T.yaw) * Math.sin(a) * high]; };

  function opening(t, dt) {
    const T = hero.travel, way = t < S.home[0] ? arrive.progress(smooth(span(t, S.walk))) : homeward.progress(smooth(span(t, S.home))), [x, , z] = way.position;
    const want = t < S.walk[1] - .4 ? way.yaw : t < S.home[0] ? Math.PI : t < S.home[1] - .4 ? way.yaw : t < 11.4 ? 2.6 : L.hero.yaw; heading = t < .05 ? way.yaw : turnToward(heading, want, dt, 4);
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: Math.max(hold(t, [S.walk[0], S.walk[1] - .4], .3), hold(t, [S.home[0], S.home[1] - .35], .3)), carry: hold(t, [-1, S.away[0]], .5), cheer: Math.max(hold(t, [8.4, 9], .69), hold(t, S.cheer, .69)), clap: hold(t, [10.2, 11.3], .5) });
    holdSack(T, part(t, S.tip) * (1 - .5 * part(t, S.away)), .78 * (1 - smooth(part(t, S.away)))); sack.fill = 1 - part(t, S.pour); pouring = hold(t, S.pour, .25);
    const trail = follow.progress(smooth(span(t, [.5, 4]))), [gx, , gz] = trail.position; girlHeading = t < .05 ? trail.yaw : turnToward(girlHeading, t < 3.7 ? trail.yaw : t < 7.4 ? 3.6 : t < 11.6 ? 2.4 : L.shania.yaw, dt, 3.4);
    Object.assign(shania.travel, { weight: 1, x: gx, z: gz, yaw: girlHeading, walk: hold(t, [.5, 3.6], .3) });
    machine.power = t < S.start ? 0 : lerp(smooth(part(t, [S.start, S.start + 1.6])), IDLE.power, smooth(part(t, [12, S.settle]))); machine.gold = part(t, S.lift); machine.husk = lerp(smooth(part(t, [S.husk - .4, S.husk + .8])), IDLE.husk, smooth(part(t, [11.6, S.settle]))); machine.white = lerp(smooth(part(t, [S.white, S.white + .8])), IDLE.white, smooth(part(t, [12, S.settle]))); machine.fill = IDLE.fill * part(t, S.fill);
    ask(miller, 'wave', hold(t, [2.2, 3.4], .7)); ask(shania, 'clap', hold(t, [4.2, 5.4], .6)); ask(shania, 'cheer', hold(t, [8.2, 9.4], .6)); ask(packer, 'clap', hold(t, [10, 11.6], .6)); ask(shania, 'clap', hold(t, [10, 11.6], .6)); everybody(hold(t, [S.cheer[0] - .2, S.cheer[1]], .6));
    if (passed(.1)) sound('morning');
    if (passed(S.walk[0] + .2) || passed(S.home[0] + .1)) sound('steps');
    if (passed(2.4)) sound('hello');
    if (passed(S.pour[0])) sound('grain');
    if (passed(S.start)) sound('toot');
    if (passed(S.start + .6) || passed(S.start + 3.2)) sound('rumble');
    if (passed(S.husk)) sound('whirr');
    if (passed(S.white + .5)) { sound('shine'); sparkle(MILL.tub[0], 1.2, MILL.tub[1], 0xffffff); }
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.2, .2, 0xffffff); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const T = hero.travel, I = TRICKS[now], home = L.hero; let want = home.yaw;
    if (now === 'peel') {
      if (n < I.shrink[0]) want = .75;
      T.palm = hold(n, I.palm, .5); T.nod = hold(n, [1.8, 2.8], .4); T.cheer = hold(n, I.cheer, .69); everybody(hold(n, I.cheer, .6)); ask(shania, 'clap', hold(n, [5, 6], .5));
      giant.show(part(n, I.grow) * (1 - part(n, I.shrink)), part(n, I.crack), part(n, I.drop), n);
      if (trick.passed(I.grow[0])) sound('pop');
      if (trick.passed(I.crack[0])) sound('crack');
      if (trick.passed(I.shine)) { sound('shine'); sparkle(L.grain[0], L.grain[1] + .1, L.grain[2] + .1, 0xffffff, 20); }
      if (trick.passed(I.shrink[0])) sound('sprout');
    } else if (now === 'storm') {
      if (n > I.leave[0] && n < I.cheer[0] + .3) want = 2.2;
      T.wave = hold(n, I.point, .7); T.brim = hold(n, I.brim, .7); T.cheer = hold(n, I.cheer, .6); ask(shania, 'cheer', hold(n, [1.6, 4.6], .7)); ask(miller, 'cheer', hold(n, [2, 4], .7)); ask(packer, 'clap', hold(n, [2, 4.6], .7)); everybody(hold(n, I.cheer, .6));
      storm.show(part(n, I.out), part(n, I.leave), n); const k = hold(n, [.4, 5], .7); machine.power = lerp(IDLE.power, 1, k); machine.husk = lerp(IDLE.husk, 1, k);
      if (trick.passed(.4)) sound('rumble');
      if (trick.passed(I.out[0]) || trick.passed(I.leave[0])) sound('whirr');
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else {
      const on = hold(n, I.on, .5), swing = Math.sin(Math.PI * n / I.beat) ** 2; machine.beat = on * swing; machine.lit = on; machine.power = lerp(IDLE.power, 1, on); machine.white = lerp(IDLE.white, 1, on);
      T.clap = hold(n, I.clap, .5); T.cheer = hold(n, I.cheer, .69); ask(shania, 'clap', hold(n, I.clap, .5)); ask(miller, 'cheer', hold(n, I.clap, .5)); ask(packer, 'clap', hold(n, I.clap, .5)); everybody(hold(n, I.cheer, .6)); want = home.yaw + .3 * on * Math.sin(Math.PI * n / I.beat / 2);
      if (trick.passed(I.on[0])) sound('millsong');
      if (trick.passed(I.cheer[0])) { sparkle(-1, 2.6, .2, 0xffe07a); sparkle(1, 2.6, .2, 0xffffff); }
      if (trick.passed(I.on[1])) sound('toot');
    }
    heading = turnToward(heading, want, dt, 2.4); Object.assign(T, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  function update(dt) {
    const frame = dt > 0 ? dt : 0, t = storyTime; time += frame;
    if (film.playing) opening(t, frame); else { const n = trick.update(frame); if (trick.active) work(n, frame); }
    passed = () => false;
    join(frame);
    for (const thing of [hero, ...crowd, mill, traffic, village, egrets, sky, sparkles]) thing.update(frame);
    sack.show(); stream.pour(pouring, pouring > .01 ? mouth(hero.travel) : [0, 0, 0], [MILL.hopper[0], MILL.top - .25, MILL.hopper[1]], time);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, hero, ...crowd, together, mill, traffic, village, egrets, sky]) thing.reset();
    sparkles.clear(); next = heading = girlHeading = time = pouring = 0; now = TRICKS.order[0]; Object.assign(sack, { fill: 1, closed: false, size: 0 }); giant.show(0, 0, 0, 0); storm.show(0, 0, 0); stream.hide(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childView(shania, L.eyes), ...template.complete({ update, reset, music: MUSIC.mill, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap }, ...[...crowd, ...mill.targets, ...traffic.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
