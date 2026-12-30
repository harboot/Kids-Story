import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createPollenFilm } from './pollen-watch.js';
import { BIBI, TITI, createBee, footing } from './bee.js';
import { createApple, createBlossom, petalLook, petalShape } from './blossom.js';
import { bibiPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { BUDS, FLOWERS, createBuds, createOrchard, pollenGround } from './orchard.js';
import { addOrchardLife } from './orchard-life.js';
import { createPath, glide } from './path.js';
import { TAU, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 4, "Golden Dust": Bibi rolls in the pollen of one apple blossom, carries it on her legs
// to the next, and there an apple grows. Every tap on her is the next wonder: a round flight
// that opens the ring of buds, a new apple from flower to fruit, and a whirl of petals.
const UPRIGHT = .8, FRONT = .12, LIFT = footing(1, UPRIGHT), APPLE = 1.15, REST = .7, BUD = .3;
const over = ([x, y, z], up) => Object.freeze([x, y + up, z]);
export const POLLEN_LAYOUT = Object.freeze({ stand: over(FLOWERS.home, LIFT), first: over(FLOWERS.first, LIFT), titi: over(FLOWERS.first, footing(TITI.size, UPRIGHT)), hover: over(FLOWERS.apple, 2.4), apple: over(FLOWERS.apple, .05), seat: over(FLOWERS.apple, .05 + .8 * APPLE + LIFT) });
const L = POLLEN_LAYOUT;
export const POLLEN_STEPS = Object.freeze({ fly: [.1, 3.1], roll: [3.3, 5.2], carry: [5.3, 6.9], sprinkle: [6.9, 8.1], home: [8.2, 9.8], shed: [8.2, 9.3], grow: [8.9, 11.3], cheer: [11.5, 13.1], titi: [6.9, 9.8], settle: 13.9 });
const S = POLLEN_STEPS;
const COMES = createPath([[11, 16, -9], [5, 13.6, -5.4], [0, 12.4, -3], [-3.4, 11.7, -1.4], L.first]), CARRY = createPath([L.first, [-1.6, 11.6, .5], [.9, 11.9, -1], L.hover]), HOME = createPath([L.hover, [1.6, 11.5, -1], L.stand]), TITI_COMES = createPath([[-13, 14, -8], [-8.4, 12.4, -1.4], [-5.2, 11.2, 1], L.titi]);
export { pollenGround };
export const POLLEN_POSE = bibiPose(L.stand, { orbitGround: pollenGround });
export const POLLEN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-.6, 11.4, -3], angle: .25, distance: 7, height: 1 }, // the old tree in blossom
    { t: 3, look: [-3, 10.6, .7], angle: .5, distance: 5, height: 1.1 }, // she lands in the first flower
    { t: 5, look: [-3, 10.4, .8], angle: .35, distance: 4.4, height: 1.1 }, // golden all over
    { t: 7.3, look: [1.8, 10.3, -1.6], angle: .35, distance: 5.2, height: 1.4 }, // the next flower
    { t: 10.4, look: [1.7, 9.9, -1.5], angle: .15, distance: 5, height: 1.6 }, // an apple!
    { t: 12.4, look: [.5, 10.3, -.5], angle: .13, distance: 5.4, height: 1.05 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['wreath', 'apple', 'whirl']),
  wreath: Object.freeze({ end: 7.6, out: [.2, 1.4], round: [1, 5.6], home: [5.5, 6.7], fold: [6.6, 7.6], radius: 2.7 }),
  apple: Object.freeze({ end: 8.4, drop: [.3, 1.2], bud: [1.25, 2.1], go: [.5, 1.9], sprinkle: [1.9, 3.1], shed: [2.9, 3.8], grow: [3.4, 5], sit: [5.1, 5.8], cheer: [5.8, 6.8], home: [6.9, 8.1] }),
  whirl: Object.freeze({ end: 7, spin: [.2, 5.6], high: 1.5 }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  wreath: view(7.8, { t: 1.6, look: [0, 10.3, 0], angle: .1, distance: 5.8, height: 2.2 }, { t: 5.4, look: [0, 10.3, 0], angle: -.3, distance: 5.8, height: 2.3 }),
  apple: view(8.6, { t: 1.5, look: [1.6, 10.2, -1.5], angle: .3, distance: 5.3, height: 1.5 }, { t: 4.6, look: [1.8, 10.1, -1.6], angle: .1, distance: 5, height: 1.5 }, { t: 6.6, look: [1.6, 10.5, -1.4], angle: .1, distance: 5.4, height: 1.2 }),
  whirl: view(7.2, { t: 1.6, look: [0, 11.1, 0], angle: -.3, distance: 5.6, height: .5 }, { t: 5, look: [0, 11.1, 0], angle: .35, distance: 5.6, height: .7 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const GRAINS = 80, PETALS = 150;

export function createPollenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'pollen'), ...POLLEN_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe4f8, fog: [42, 120], fogColor: 0xf2e6ee, hemisphere: [0xffffff, 0xa0b090, 2.35], sun: { color: 0xfff0d0, intensity: 2.1, position: [6, 12, 8] } });
  const sky = addSky(THREE, scene, { top: 0x4a9ce4, mid: 0xa4d8f6, horizon: 0xffeef0, sun: { direction: [.6, .55, -.7], color: 0xfff6d0, size: 6 } });
  const sound = createStorySound(audio), orchard = createOrchard(THREE, scene, kit), buds = createBuds(THREE, scene, kit), set = createPropSet(THREE, scene, sound), life = addOrchardLife(THREE, set, kit);
  const home = createBlossom(THREE, scene, kit, { name: 'Home blossom', at: FLOWERS.home, reach: 2.1 }), first = createBlossom(THREE, scene, kit, { name: 'First blossom', at: FLOWERS.first, reach: 1.6, yaw: .5 }), third = createBlossom(THREE, scene, kit, { name: 'Apple blossom', at: FLOWERS.apple, reach: 1.7, yaw: .3 }), apple = createApple(THREE, scene, kit, { at: L.apple, radius: APPLE });

  const bibi = createBee(THREE, scene, kit, { ...BIBI, dusty: true }), titi = createBee(THREE, scene, kit, { ...TITI, dusty: true });
  const hits = { bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1, name: 'Titi hit area' }), apple: createHitBox(THREE, apple.object, { radius: 1.3, name: 'Apple hit area' }) };
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('sneeze')), apple: createReaction(() => sound('boing')), buds: createReaction(() => sound('bloom'), { duration: 2.8 }) };
  const grains = createInstances(THREE, scene, 'Golden grains', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffc81e, emissive: 0x7a4c00 }), GRAINS), petals = createInstances(THREE, scene, 'Whirling petals', petalShape(THREE), petalLook(THREE), PETALS);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 };
  const sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };

  /** A cloud of dust that puffs out of [x, y, z] at the share `u` of its life. */
  function puff([x, y, z], u) { grains.mesh.visible = u > 0 && u < 1; for (let i = 0; i < GRAINS; i++) { const a = i * 2.39996, up = chance(i) * 1.4 - .3, r = (.5 + 1.3 * chance(i + 50)) * (1 - (1 - u) ** 2); grains.put(i, [x + Math.sin(a) * r, y - .2 + up * r - .5 * u * u, z + Math.cos(a) * r], Math.max(.001, (.04 + .05 * chance(i + 9)) * Math.sin(Math.PI * u))); } }
  /** Dust that falls from Bibi at [x, y, z] into the flower `fall` below her; `k` is how much. */
  function sprinkle([x, y, z], fall, n, k) { grains.mesh.visible = k > .01; for (let i = 0; i < GRAINS; i++) { const u = (n * .9 + chance(i)) % 1, a = i * 2.39996, r = .15 + .55 * chance(i + 50) * (.4 + .6 * u); grains.put(i, [x + Math.sin(a + u) * r, y - .5 - (fall - .5) * u, z + Math.cos(a + u) * r], Math.max(.001, k * (.04 + .045 * chance(i + 9)) * Math.min(1, 6 * u, 6 * (1 - u)))); } }

  let heading = 0, next = 0, now = WONDERS.order[0], joy = 0, turn = 0, landed = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createPollenFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: UPRIGHT, flap: 0, walk: 0, sleep: 0, open: 0, pollen: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  function calm() { joy = turn = 0; Object.assign(bibi, still, { pollen: REST }); bibi.object.position.set(...L.stand); grains.mesh.visible = petals.mesh.visible = false; third.open = third.size = third.shed = apple.ripe = 1; apple.drop = 0; third.heart.visible = false; buds.open.fill(BUD); }
  function settled() { calm(); heading = FRONT; landed = 1; Object.assign(titi, still, { pollen: REST }); }
  /** Petals fall (shed) and the fruit swells (ripe) in the place of the flower. */
  function fruit(shed, ripe) { third.shed = shed; apple.ripe = ripe; apple.drop = 0; third.heart.visible = ripe < .45; }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    const roll = hold(t, S.roll, .6), air = 1 - hold(t, [S.fly[1], S.carry[0] - .1], .35) - smooth(span(t, [S.home[1], S.home[1] + .4])), trip = t < S.carry[0] ? [COMES, glide(span(t, S.fly))] : t < S.home[0] ? [CARRY, glide(span(t, S.carry))] : [HOME, glide(span(t, S.home))], [path, u] = trip;
    Object.assign(bibi, still, { flap: Math.max(0, air), pollen: smooth(part(t, [S.roll[0] + .3, S.roll[1]])) * (1 - (1 - REST) * smooth(part(t, S.sprinkle))), roll: .22 * roll * Math.sin((t - S.roll[0]) * 7), nod: .25 * hold(t, S.sprinkle, .4), cheer: hold(t, S.cheer, .5) });
    bibi.object.position.set(...path.at(u)); if (path === CARRY && u >= 1) bibi.object.position.y += .1 * Math.sin((t - S.carry[1]) * 4) * hold(t, S.sprinkle, .3);
    const moving = u > 0 && u < .94, wanted = moving ? path.yaw(u) : t < S.carry[0] ? .5 : t < S.home[0] ? .35 : FRONT; heading = t < .05 ? COMES.yaw(0) : turnToward(heading, wanted, dt, 4.6);
    turn = TAU * smooth(part(t, [S.roll[0] + .1, S.roll[1] - .1]));
    if (t < S.carry[0] + .4) puff([L.first[0], L.first[1], L.first[2]], part(t, [S.roll[0] + .4, S.roll[1] + .5])); else sprinkle(L.hover, 2.2, t, hold(t, [S.sprinkle[0], S.sprinkle[1] - .3], .3));
    third.open = 1; fruit(smooth(part(t, S.shed)), smooth(part(t, S.grow))); buds.open.fill(BUD * smooth(part(t, [1, 3])));
    joy = hold(t, S.cheer, .6); landed = glide(span(t, S.titi));
    Object.assign(titi, still, { flap: 1 - smooth(span(t, [S.titi[1], S.titi[1] + .4])), rear: .2 + (UPRIGHT - .2) * smooth(span(t, [S.titi[1] - .7, S.titi[1]])), pollen: REST * smooth(part(t, [S.titi[1], S.titi[1] + 1])), wave: hold(t, [S.titi[1] + .6, S.titi[1] + 1.8], .7) });
    if (passed(.2)) sound('takeoff'); if (passed(S.fly[1])) sound('land'); if (passed(S.roll[0] + .2)) sound('wiggle'); if (passed(S.carry[0])) sound('takeoff');
    if (passed(S.sprinkle[0])) sound('sprinkle'); if (passed(S.grow[0])) sound('grow'); if (passed(S.titi[1] + .1)) sound('hello'); if (passed(S.grow[1])) { sound('chime'); sparkle(L.apple, 0xffd860, 20); } if (passed(S.cheer[0] + .3)) sound('giggle');
  }

  function work(n) {
    const I = WONDERS[now], [sx, sy, sz] = L.stand;
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'wreath') {
      // Once round the flower, with golden dust behind her; each bud opens as she passes.
      const out = smooth(part(n, I.out)) * (1 - smooth(part(n, I.home))), a = TAU * smooth(part(n, I.round)), r = I.radius * out, bob = .12 * out * Math.sin(n * 3); joy = out;
      bibi.object.position.set(Math.sin(a) * r, sy + .75 * out + bob, Math.cos(a) * r); bibi.flap = out; bibi.roll = -.2 * out; bibi.cheer = .6 * out; turn = a + (Math.PI / 2 - FRONT) * hold(n, [I.round[0], I.round[1] - .3], .6);
      grains.mesh.visible = out > .02; for (let i = 0; i < GRAINS; i++) { const lag = i / GRAINS * 2.1, b = Math.max(0, a - lag), rr = r + .35 * (chance(i) - .5) + .5 * lag * chance(i + 3); grains.put(i, [Math.sin(b) * rr, sy + .3 - .45 * lag * lag * .4 + .4 * chance(i + 70), Math.cos(b) * rr], Math.max(.001, out * .1 * (1 - i / GRAINS))); }
      BUDS.forEach(([b], i) => { const at = (b + TAU) % TAU; buds.open[i] = BUD + (1 - BUD) * smooth((a - at + .25) / .8) * (1 - smooth(part(n, I.fold))); });
      if (wonder.passed(I.out[0])) sound('takeoff'); for (const wait of [1.6, 3, 4.2]) if (wonder.passed(wait)) sound('bloom'); if (wonder.passed(I.home[1])) sound('land');
    } else if (now === 'apple') {
      // The ripe apple drops, a new flower opens, she dusts it, and the next apple grows.
      const old = n < I.drop[1], fall = part(n, I.drop), go = smooth(part(n, I.go)), sit = smooth(part(n, I.sit)), back = glide(part(n, I.home));
      if (old) { fruit(1, 1); apple.drop = 8.4 * fall * fall; third.size = 1 - smooth(fall); } else { third.open = third.size = smooth(part(n, I.bud)); fruit(smooth(part(n, I.shed)), smooth(part(n, I.grow))); }
      const at = [0, 1, 2].map(i => { const over = L.hover[i], there = L.stand[i] + (over - L.stand[i]) * go, seat = there + (L.seat[i] - over) * sit; return seat + (L.stand[i] - L.seat[i]) * back; });
      bibi.object.position.set(at[0], at[1] + .9 * Math.sin(Math.PI * go) + .9 * Math.sin(Math.PI * back), at[2]); bibi.flap = Math.max(hold(n, [I.go[0] - .2, I.sit[1] - .1], .4), hold(n, [I.home[0], I.home[1] - .3], .3)); bibi.nod = .25 * hold(n, I.sprinkle, .4); bibi.cheer = hold(n, I.cheer, .4); turn = TAU * smooth(part(n, [I.sit[0] + .3, I.home[0]])); joy = hold(n, [4.6, 6.8], .6); apple.wobble = .2 * hold(n, [I.sit[1] - .1, I.sit[1] + .5], .25);
      sprinkle(at, 2.2, n, hold(n, [I.sprinkle[0], I.sprinkle[1] - .3], .3)); bibi.pollen = REST;
      if (wonder.passed(.2)) sound('takeoff'); if (wonder.passed(I.drop[0])) sound('thump'); if (wonder.passed(I.bud[0])) sound('bloom'); if (wonder.passed(I.sprinkle[0])) sound('sprinkle'); if (wonder.passed(I.grow[0])) sound('grow'); if (wonder.passed(I.sit[1])) { sound('boing'); sparkle(L.seat, 0xffd860, 20); } if (wonder.passed(I.home[1])) sound('land');
    } else {
      const k = hold(n, I.spin, 1); bibi.object.position.set(sx, sy + I.high * k + .1 * k * Math.sin(n * 3), sz); bibi.cheer = k; bibi.flap = k; turn = 2 * TAU * smooth(part(n, [.8, 5.6])); joy = k; petals.mesh.visible = k > .01;
      for (let i = 0; i < PETALS; i++) { const u = (n * .16 + i / PETALS) % 1, a = i * 2.39996 + n * 2.1, r = 1.5 + .9 * Math.sin(Math.PI * u) + .35 * chance(i) + 1.1 * (1 - k); petals.put(i, [Math.sin(a) * r, sy - .7 + 3.7 * u, Math.cos(a) * r], Math.max(.001, k * (.2 + .14 * chance(i + 5)) * Math.min(1, 7 * u, 7 * (1 - u))), [n * 2 + i, a, i]); }
      if (wonder.passed(I.spin[0])) sound('whirlwind'); if (wonder.passed(3.2)) sparkle([0, sy + 2.2, 0], 0xffb8d8, 24); if (wonder.passed(I.spin[1] + 1)) sound('land');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), nudged = taps.nudge.step(step), cheerful = taps.titi.step(step), wobble = taps.apple.step(step), stirred = taps.buds.step(step); apple.wobble = 0;
    if (film.playing) opening(t, step);
    else { const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm(); else buds.open.forEach((_, i) => { buds.open[i] = BUD + (1 - BUD) * stirred * (.75 + .25 * Math.sin(t * 3 + i)); }); }
    passed = () => false;
    apple.wobble += .22 * wobble * Math.sin(t * 7); bibi.object.rotation.y = heading + turn;
    const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    // When Bibi flies round the ring, Titi goes up out of her way.
    const [x, y, z] = TITI_COMES.at(landed), away = !film.playing && now === 'wreath' && wonder.active ? hold(wonder.t, [.1, WONDERS.wreath.home[1] - .6], .9) : 0;
    if (!film.playing) { titi.cheer = Math.max(cheerful, .8 * joy); titi.flap = Math.max(cheerful, away); }
    titi.object.position.set(x - 1.1 * away, y + 2 * away + .7 * cheerful * Math.sin(t * 3.2) ** 2, z + .3 * away); titi.object.rotation.y = landed < 1 ? TITI_COMES.yaw(landed) + (.9 - TITI_COMES.yaw(1)) * smooth((landed - .7) / .3) : .9 + .4 * cheerful * Math.sin(t * 2);
    for (const thing of [orchard, buds, life, home, first, third, apple, sky, bibi, titi, sparkles]) thing.update(step);
    bibi.look = told; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ wonder, orchard, buds, life, home, first, third, apple, sky, bibi, titi, set, ...Object.values(taps)]) thing.reset();
    sparkles.clear(); next = heading = landed = 0; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.pollen, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap }, { id: 'apple', object: apple.object, hit: hits.apple, onTap: taps.apple.onTap }, { id: 'buds', object: buds.object, onTap: taps.buds.onTap }, ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
