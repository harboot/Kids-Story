import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createNectarFilm } from './nectar-watch.js';
import { BIBI, TITI, createBee, footing } from './bee.js';
import { BLOOM, createBloom, petalAt } from './bloom.js';
import { bibiPose } from './camera.js';
import { addMeadowLife, createMeadow, nectarGround } from './meadow.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPath, glide } from './path.js';
import { TAU, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 3, "Sweet Nectar": Bibi flies round a giant bud that opens in the sun, lands on its
// golden heart, lets her long tongue down into the well and drinks. The nectar shines in
// her honey tummy. Every tap on her is the next wonder: a big drink that ends in hiccups, a
// ride round the flower on a wave of petals, and a fountain of nectar that lifts her up.
const UPRIGHT = .8, LOW = .3, FRONT = .12, BACK = -.42, FLOOR = BLOOM.top + BLOOM.rise, FULL = .55;
export const NECTAR_LAYOUT = Object.freeze({ stand: Object.freeze([0, FLOOR + footing(1, UPRIGHT), BACK]), titi: Object.freeze([-2.6, petalAt(Math.hypot(2.6, 1.3)) + footing(TITI.size, UPRIGHT), 1.3]) });
const L = NECTAR_LAYOUT;
export const NECTAR_STEPS = Object.freeze({ fly: [.1, 5.5], open: [1.2, 4.4], land: [5, 5.9], lean: [6, 6.8], drink: [6.9, 10.3], up: [10.5, 11.3], hiccup: 11.5, cheer: [12, 13.1], titi: [6.6, 9.4], settle: 13.9 });
const S = NECTAR_STEPS;
const ROUTE = createPath([[13, 11.5, -12], [5.4, 9.6, -8.6], [-3, 8.8, -7], [-6, 8.6, -1.4], [-3.6, 8.7, 2.4], [-1, 8.2, 1.4], L.stand]), COMES = createPath([[-13, 11, -9], [-8, 9.4, -3], [-5.4, 8.3, 1.6], [-3.6, 7.8, 1.8], L.titi]);
export { nectarGround };
export const NECTAR_POSE = bibiPose(L.stand, { orbitGround: nectarGround });
export const NECTAR_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.6, 7.6, -1.6], angle: .4, distance: 6.2, height: 1.6 }, // a giant bud on a sunny noon
    { t: 2.6, look: [-.8, 7.6, -1], angle: -.05, distance: 6.2, height: 1.2 }, // it opens, and here she comes
    { t: 4.8, look: [-.6, 7.4, .1], angle: .35, distance: 5.2, height: 1.1 },
    { t: 6.6, look: [0, 6.95, 0], angle: .8, distance: 3.6, height: .85 }, // out comes her tongue
    { t: 9, look: [0, 6.9, -.1], angle: 1.05, distance: 3.2, height: .85 }, // slurp!
    { t: 10.8, look: [0, 7.1, -.3], angle: .55, distance: 3.9, height: .95 },
    { t: 12.3, look: [-.2, 7.1, -.3], angle: .2, distance: 4.7, height: 1 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['drink', 'ride', 'fountain']),
  drink: Object.freeze({ end: 7.2, lean: [.1, 3.6], sip: [.8, 3.4], big: [1, 6.6], hiccups: Object.freeze([4.4, 5.2, 6]) }),
  ride: Object.freeze({ end: 7.4, wave: [.1, 6], out: [.4, 1.5], round: [1.1, 5.7], home: [5.6, 6.7], radius: 2.7 }),
  fountain: Object.freeze({ end: 7, spray: [.2, 5.6], high: 1.7 }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  drink: view(7.4, { t: 1.6, look: [0, 7, -.2], angle: .8, distance: 3.8, height: .85 }, { t: 4, look: [0, 7.1, -.3], angle: .7, distance: 3.9, height: .8 }, { t: 5.8, look: [0, 7.2, -.3], angle: .3, distance: 4.4, height: .8 }),
  ride: view(7.6, { t: 1.6, look: [0, 7, 0], angle: .1, distance: 5.8, height: 2 }, { t: 5.4, look: [0, 7, 0], angle: -.3, distance: 5.8, height: 2.2 }),
  fountain: view(7.2, { t: 1.6, look: [0, 8, 0], angle: -.3, distance: 5.6, height: .4 }, { t: 5, look: [0, 8, 0], angle: .35, distance: 5.6, height: .6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const RAINBOW = Object.freeze([0xffc83a, 0xff8a5a, 0xffe45a, 0xff8ac0, 0x8ad8ff, 0xc8a0ff]), SPRAY = 90, BUBBLES = 16;

export function createNectarScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'nectar'), ...NECTAR_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xa8dcf8, fog: [40, 118], fogColor: 0xd8ecf2, hemisphere: [0xffffff, 0x90b080, 2.35], sun: { color: 0xfff6d8, intensity: 2.2, position: [4, 12, 7] } });
  const sky = addSky(THREE, scene, { top: 0x2a86dc, mid: 0x84ccf6, horizon: 0xe8f6f4, sun: { direction: [-.35, .8, -.5], color: 0xfffae0, size: 6 } });
  const sound = createStorySound(audio), meadow = createMeadow(THREE, scene, kit), bloom = createBloom(THREE, scene, kit), set = createPropSet(THREE, scene, sound), dewSet = createPropSet(THREE, bloom.petals[3 * 2].hinge, sound);
  addMeadowLife(THREE, set, kit);
  // Three dewdrops ride on one of the petals.
  dewSet.prop('dew', 'Dewdrops', [0, .3, 2.3], 0, { y: .2, radius: .9 }, 'drip', object => {
    const look = new THREE.MeshLambertMaterial({ color: 0xc8f0ff, emissive: 0x3a7a98 }), drops = [[0, 0, .36], [-.62, .4, .24], [.58, .55, .2]].map(([x, z, r], i) => { const drop = addGroup(THREE, object, 'Dewdrop', x, 0, z); kit.mesh(new THREE.IcosahedronGeometry(r, 3), look, 0, r * .7, 0, 1, .86, 1, drop); kit.mesh(kit.round, kit.matte(0xffffff), -r * .4, r * 1.2, r * .5, r * .16, r * .2, r * .12, drop); return { drop, i }; });
    return (k, time, phase) => { for (const { drop, i } of drops) { const wobble = .03 * Math.sin(time * 1.7 + i) + .2 * k * Math.sin(phase * 1.2 - i); drop.scale.set(1 - wobble * .5, 1 + wobble, 1 - wobble * .5); drop.position.y = .35 * k * Math.sin(phase * .5 + i) ** 2; } };
  });

  const bibi = createBee(THREE, scene, kit, { ...BIBI, drinks: true }), titi = createBee(THREE, scene, kit, { ...TITI, drinks: true });
  const hits = { bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1, name: 'Titi hit area' }) };
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('hello')), flower: createReaction(() => sound('unfold'), { duration: 2.6 }) };
  const drop = new THREE.IcosahedronGeometry(1, 1), shine = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x4a3010 });
  const spray = createInstances(THREE, scene, 'Nectar fountain', drop, shine, SPRAY), bubbles = createInstances(THREE, scene, 'Honey hiccups', drop, new THREE.MeshLambertMaterial({ color: 0xffc040, emissive: 0x8a4a00 }), BUBBLES);
  for (let i = 0; i < SPRAY; i++) spray.color(i, RAINBOW[i % 6]);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };

  let heading = 0, next = 0, now = WONDERS.order[0], joy = 0, turn = 0, landed = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createNectarFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: UPRIGHT, flap: 0, walk: 0, sleep: 0, open: 0, straw: 0, full: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  function calm() { joy = turn = bloom.wave = 0; bloom.level = .75; Object.assign(bibi, still, { full: FULL }); bibi.object.position.set(...L.stand); spray.mesh.visible = bubbles.mesh.visible = false; }
  function settled() { calm(); heading = FRONT; landed = bloom.open = 1; Object.assign(titi, still); }
  /** She leans forward (0..1) and lets her tongue down into the well. */
  function lean(k, sip) { bibi.rear = UPRIGHT + (LOW - UPRIGHT) * k; bibi.object.position.y = FLOOR + footing(1, bibi.rear); bibi.nod = .3 * k; bibi.straw = sip; }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    const u = glide(span(t, S.fly)), down = smooth(part(t, S.land)); bloom.open = smooth(part(t, S.open));
    Object.assign(bibi, still, { rear: .15 + (UPRIGHT - .15) * down, flap: 1 - smooth(span(t, [S.fly[1], S.fly[1] + .4])), roll: -.22 * hold(t, [.8, 4.2], .8), full: FULL * smooth(part(t, S.drink)), open: hold(t, [S.hiccup, S.hiccup + .3], .15), cheer: hold(t, S.cheer, .5) });
    const at = ROUTE.at(u); bibi.object.position.set(...at);
    const wanted = u > .94 ? 0 : ROUTE.yaw(u); heading = t < .05 ? wanted : turnToward(heading, t > S.up[0] ? FRONT : wanted, dt, 4.6);
    if (t > S.lean[0]) lean(hold(t, [S.lean[0], S.up[0]], .8), hold(t, [S.lean[1] - .3, S.drink[1]], .4));
    bibi.object.position.y += .22 * Math.sin(Math.PI * part(t, [S.hiccup, S.hiccup + .4]));
    bloom.level = 1 - .25 * smooth(part(t, S.drink)); joy = hold(t, S.cheer, .6); landed = glide(span(t, S.titi));
    Object.assign(titi, still, { flap: 1 - smooth(span(t, [S.titi[1], S.titi[1] + .4])), rear: .2 + (UPRIGHT - .2) * smooth(span(t, [S.titi[1] - .7, S.titi[1]])), wave: hold(t, [S.titi[1] + .4, S.titi[1] + 1.6], .7) });
    if (passed(.2)) sound('takeoff'); if (passed(S.open[0])) sound('unfold'); if (passed(S.fly[1])) { sound('land'); sparkle(L.stand, 0xffe07a); }
    if (passed(S.drink[0])) sound('slurp'); if (passed(S.titi[1])) sound('hello'); if (passed(S.hiccup)) { sound('hiccup'); sparkle(L.stand, 0xffb020, 10); } if (passed(S.cheer[0])) sound('giggle');
  }

  function work(n) {
    const I = WONDERS[now], [, sy, sz] = L.stand;
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'drink') {
      lean(hold(n, [I.lean[0], I.lean[1] - .1], .7), hold(n, I.sip, .4)); bibi.full = FULL + 1.25 * hold(n, I.big, 2.2) * (1 - part(n, [6, 7])) ; bloom.level = .75 - .6 * hold(n, [I.sip[0], 4.4], 2);
      let jump = 0; bubbles.mesh.visible = n > I.hiccups[0] && n < I.end - .1;
      for (const start of I.hiccups) jump += Math.sin(Math.PI * part(n, [start, start + .5])); bibi.object.position.y += .32 * jump; bibi.open = Math.min(1, jump); joy = hold(n, [4.6, 6.2], .5);
      for (let i = 0; i < BUBBLES; i++) { const start = I.hiccups[i % 3] + .04 * i, u = part(n, [start, start + 1.25]), a = i * 2.4; bubbles.put(i, [Math.sin(a) * .8 * u, sy + .55 + 1.7 * u, sz + .8 + .5 * Math.cos(a) * u], Math.max(.001, (.09 + .08 * chance(i)) * Math.sin(Math.PI * u))); }
      if (wonder.passed(I.sip[0])) sound('slurp'); for (const start of I.hiccups) if (wonder.passed(start)) sound('hiccup');
    } else if (now === 'ride') {
      // The petals rise in a wave that runs once and a half round the flower, with Bibi on top.
      const out = smooth(part(n, I.out)) * (1 - smooth(part(n, I.home))), a = TAU * smooth(part(n, I.round)), r = I.radius * out, x = Math.sin(a) * r, z = BACK * (1 - out) + Math.cos(a) * r; bloom.wave = hold(n, I.wave, .8); bloom.front = a;
      const floor = r < BLOOM.heart ? FLOOR : petalAt(Math.hypot(x, z)) + bloom.lift(x, z), hop = .7 * Math.sin(Math.PI * part(n, I.out)) + .7 * Math.sin(Math.PI * part(n, I.home));
      bibi.object.position.set(x, FLOOR + (floor - FLOOR) * smooth(out * 2 - .8) + footing(1, UPRIGHT) + hop, z); turn = a + (Math.PI / 2 - FRONT) * hold(n, [I.round[0], I.round[1] - .3], .6); bibi.cheer = hold(n, [1.4, 5.4], .6); bibi.roll = -.12 * bloom.wave; bibi.flap = .6 * Math.min(1, hop * 1.4); joy = bloom.wave;
      if (wonder.passed(.3)) sound('ride'); if (wonder.passed(I.home[0])) sound('boing'); if (wonder.passed(I.home[1])) sound('land');
    } else {
      const k = hold(n, I.spray, 1), up = I.high * smooth(k), [wx, wz] = BLOOM.well; spray.mesh.visible = n < I.end - .05; bibi.object.position.set(0, sy + up + .1 * k * Math.sin(n * 4), sz + (wz - sz) * k); bibi.cheer = k; bibi.flap = .5 * k; turn = TAU * smooth(part(n, [1.4, 4.8])); joy = k; bloom.level = .75 - .3 * k;
      for (let i = 0; i < SPRAY; i++) { const u = (n * .75 + chance(i)) % 1, a = i * 2.39996, inner = i % 3 === 0, high = up + .5, r = inner ? .16 : .25 + 1.9 * u * (.6 + .4 * chance(i + 100)), y = inner ? high * u : high * 4.4 * u * (1 - u) * .92 + .2 * (1 - u); spray.put(i, [wx + Math.sin(a) * r, FLOOR + y, wz + Math.cos(a) * r], Math.max(.001, k * (inner ? .15 : .1) * Math.min(1, 6 * u, 6 * (1 - u)))); }
      if (wonder.passed(I.spray[0])) sound('fountain'); if (wonder.passed(3)) sparkle([0, sy + up + .8, 0], 0xffe07a, 20); if (wonder.passed(I.spray[1] + .8)) sound('land');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), nudged = taps.nudge.step(step), cheerful = taps.titi.step(step), stirred = taps.flower.step(step);
    if (film.playing) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm(); }
    passed = () => false;
    if (stirred > .001 && !(wonder.active && now === 'ride')) { bloom.wave = stirred; bloom.front = t * 2.2; } else if (!(wonder.active && now === 'ride')) bloom.wave = 0;
    bibi.object.rotation.y = heading + turn;
    const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    // Titi stands on her petal and rises with it; when Bibi rides by, she flies up out of the way.
    const [x, y, z] = COMES.at(landed), away = !film.playing && now === 'ride' && wonder.active ? hold(wonder.t, WONDERS.ride.wave, .8) : 0;
    if (!film.playing) { titi.cheer = Math.max(cheerful, .8 * joy); titi.flap = Math.max(cheerful, away); }
    titi.object.position.set(x - .9 * away, y + (landed >= 1 ? bloom.lift(x, z) * (1 - away) : 0) + 1.9 * away + .7 * cheerful * Math.sin(t * 3.2) ** 2, z + .3 * away); titi.object.rotation.y = landed < 1 ? COMES.yaw(landed) + (1.1 - COMES.yaw(1)) * smooth((landed - .7) / .3) : 1.1 + .4 * cheerful * Math.sin(t * 2);
    for (const thing of [meadow, bloom, sky, bibi, titi, sparkles]) thing.update(step);
    bibi.look = told; set.update(step, joy); dewSet.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ wonder, meadow, bloom, sky, bibi, titi, set, dewSet, ...Object.values(taps)]) thing.reset();
    sparkles.clear(); next = heading = landed = 0; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.nectar, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap },
    ...dewSet.targets, { id: 'flower', object: bloom.object, onTap: taps.flower.onTap }, ...set.targets.filter(({ id }) => id !== 'sisters'), // the sisters only decorate
  ].map(toTapTarget) }), watch: film };
}
