import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createFanningFilm } from './fanning-watch.js';
import { BIBI, TITI, createBee, crowdBeeShape, footing } from './bee.js';
import { bibiPose } from './camera.js';
import { ISLAND, ISLET, POOL, createLoft, loftGround } from './loft.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { addNightFriends } from './night-friends.js';
import { TAU, chance, createInstances, createPropSet, createReaction } from './props.js';

// Scene 8, "Busy Little Wings": a warm night in the open loft of the hive. Titi lifts her
// dipper and the nectar runs off like water; Bibi and her sisters fan, the steam leaves
// through the arches, and at the end thick golden honey hangs from the dipper. Every tap on
// Bibi is the next wonder: a ride on a steam cloud, a galaxy of fireflies, a crown of honey.
const UPRIGHT = .8, FANS = .2, FRONT = .12, SIZE = .8, H = ISLAND.height, RIM = POOL.rim + footing(SIZE, FANS);
export const FANNING_LAYOUT = Object.freeze({ stand: Object.freeze([0, H + footing(1, UPRIGHT), 0]), titi: Object.freeze([ISLET[0], ISLET[1] + footing(TITI.size, UPRIGHT), ISLET[2]]), dipper: Object.freeze([-2.75, 1.95]),
  sisters: Object.freeze([.65, 1.7, 2.75, 3.8, 4.85, 5.88].map(a => Object.freeze([Math.sin(a) * (POOL.radius + .35), RIM, Math.cos(a) * (POOL.radius + .35), a + Math.PI]))) });
const L = FANNING_LAYOUT, SY = L.stand[1];
export const FANNING_STEPS = Object.freeze({ yawn: [1.5, 3], thin: [2.9, 5], fan: [5, 11.2], thick: [9.6, 13.5], cheer: [11.9, 13.3], settle: 13.9 });
const S = FANNING_STEPS;
export { loftGround };
export const FANNING_POSE = bibiPose(L.stand, { orbitGround: loftGround });
export const FANNING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.7, 5.4, -3.4], angle: -.15, distance: 6.6, height: .2 }, // the moon in his arch
    { t: 2.6, look: [-.3, 2.6, 0], angle: .05, distance: 5.6, height: .9 }, // the pool of nectar
    { t: 4.4, look: [-1.3, 1.9, .5], angle: -.15, distance: 4.9, height: 1.3 }, // it runs like water
    { t: 7.4, look: [.2, 2.5, -.2], angle: .4, distance: 6, height: 1.7 }, // everybody fans
    { t: 10.6, look: [-1.3, 2, .5], angle: -.1, distance: 5, height: 1.2 }, // thick and golden
    { t: 12.8, look: [0, 2.4, -.2], angle: .13, distance: 5.4, height: .8 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['cloud', 'galaxy', 'crown']),
  cloud: Object.freeze({ end: 8, gather: [.2, 1.3], rise: [1.1, 2.5], round: [2.2, 6], down: [6, 7.4] }),
  galaxy: Object.freeze({ end: 8, gather: [.2, 2.4], up: [1.2, 6.6], leave: [5.8, 7.6] }),
  crown: Object.freeze({ end: 7, waves: [.3, 4.8], all: [4.4, 6.2] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  cloud: view(8.2, { t: 2, look: [0, 3.4, 0], angle: .3, distance: 5.9, height: .5 }, { t: 5.8, look: [0, 3.5, 0], angle: -.2, distance: 5.9, height: .4 }),
  galaxy: view(8.2, { t: 2, look: [0, 3, 0], angle: -.2, distance: 6.2, height: 1.4 }, { t: 5.8, look: [0, 3, 0], angle: .3, distance: 6.2, height: 1 }),
  crown: view(7.2, { t: 1.6, look: [0, 2.6, 0], angle: .3, distance: 6, height: 1.2 }, { t: 5.2, look: [0, 2.7, 0], angle: -.1, distance: 6, height: 1 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), PUFFS = 16, FLIES = 84, COLUMNS = 16;

export function createFanningScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'fanning'), ...FANNING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2f4290, fog: [30, 95], hemisphere: [0xd4dcff, 0xb0704a, 2.1], sun: { color: 0xffe2b0, intensity: 1.7, position: [4, 9, 6] } });
  const sound = createStorySound(audio), loft = createLoft(THREE, scene, kit, crowdBeeShape(THREE)), set = createPropSet(THREE, scene, sound); addNightFriends(THREE, set, kit);
  const bibi = createBee(THREE, scene, kit, BIBI), titi = createBee(THREE, scene, kit, TITI), fanners = addGroup(THREE, scene, 'Fanning sisters');
  const sisters = L.sisters.map(([x, y, z, yaw], i) => { const bee = createBee(THREE, fanners, kit, { name: 'Sister bee', size: SIZE, colors: { fur: [0xffcc48, 0xf8b838, 0xffd870, 0xffc258, 0xffd050, 0xf8c040][i], collar: [0xffc0d8, 0xc0e8ff, 0xd0f0b8, 0xe0ccff, 0xffe0a8, 0xffffff][i] } }), touch = kit.mesh(new THREE.SphereGeometry(1.2, 7, 5), new THREE.MeshBasicMaterial({ visible: false }), 0, .1, 0, 1, 1, 1, bee.object); touch.name = 'Sister touch area'; bee.object.position.set(x, y, z); bee.object.rotation.y = yaw; return { bee, i, y }; });

  // Titi's dipper: a ribbed wooden head on a stick, and what runs off it.
  const dipper = addGroup(THREE, scene, 'Honey dipper', L.dipper[0], 1, L.dipper[1]), wood = kit.matte(0xc08850); for (let i = 0; i < 4; i++) kit.mesh(new THREE.CylinderGeometry(.2 - .03 * Math.abs(i - 1.5), .2 - .03 * Math.abs(i - 1.5), .07, 10), wood, 0, i * .11, 0, 1, 1, 1, dipper); kit.mesh(new THREE.CylinderGeometry(.05, .05, 1.3, 6), wood, .2, .95, -.24, 1, 1, 1, dipper).rotation.set(-.4, 0, -.32);
  const runny = new THREE.MeshLambertMaterial({ color: 0xffa81c, emissive: 0x8a4600 }), strand = kit.mesh(new THREE.CylinderGeometry(1, .7, 1, 8).translate(0, -.5, 0), runny, 0, .02, 0, .05, 1, .05, dipper), coat = kit.mesh(kit.round, runny, 0, .1, 0, .25, .2, .25, dipper); strand.name = 'Honey thread'; coat.name = 'Honey on the dipper'; runny.userData.recolors = true;
  const lift = (k, thick, time) => { const y = .5 + 1.5 * smooth(k), wide = .022 + .1 * thick; dipper.position.y = y; strand.scale.set(wide * (1 + .12 * Math.sin(time * 4)), Math.max(.02, y - POOL.level), wide); coat.scale.set(.2 + .09 * thick, .1 + .17 * thick, .2 + .09 * thick); };

  const hits = { bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1, name: 'Titi hit area' }), pool: createHitBox(THREE, loft.pool, { radius: 2.4, y: -1.4, name: 'Pool hit area' }) };
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('thick'), { duration: 3 }), sisters: createReaction(() => sound('buzz')), pool: createReaction(() => sound('bubble'), { duration: 2.8 }) };
  const ball = new THREE.IcosahedronGeometry(1, 1), amber = new THREE.MeshLambertMaterial({ color: 0xffa81c, emissive: 0x9a5000 });
  const cloud = createInstances(THREE, scene, 'Steam cloud', ball, new THREE.MeshLambertMaterial({ color: 0xf4f6ff, emissive: 0x6a70a0 }), PUFFS), flies = createInstances(THREE, scene, 'Firefly lights', ball, new THREE.MeshBasicMaterial({ color: 0xffffff }), FLIES), columns = createInstances(THREE, scene, 'Honey columns', new THREE.CylinderGeometry(.75, 1.15, 1, 8).translate(0, .5, 0), amber, COLUMNS), beads = createInstances(THREE, scene, 'Honey beads', ball, amber, COLUMNS); for (let i = 0; i < FLIES; i++) flies.color(i, [0xfff28a, 0xd8ff8a, 0xffd06a, 0xa8f0ff][i % 4]);
  const sparkles = createSparkles(THREE, scene, { count: 70 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };

  let next = 0, now = WONDERS.order[0], joy = 0, turn = 0, bounce = 0, gust = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createFanningFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: UPRIGHT, flap: 0, walk: 0, sleep: 0, open: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 }), BREEZE = .25;
  function calm() { joy = turn = bounce = gust = loft.wave = 0; loft.thick = 1; loft.wind = BREEZE; Object.assign(bibi, still); bibi.object.position.set(...L.stand); for (const { mesh } of [cloud, flies, columns, beads]) mesh.visible = false; }
  function settled() { calm(); Object.assign(titi, still); }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t) {
    const fan = hold(t, S.fan, .9), thick = smooth(part(t, [S.fan[0] + .6, S.fan[1] - .4])), glad = hold(t, S.cheer, .5), down = hold(t, [S.fan[0] - .3, S.fan[1] + .2], .8), rear = UPRIGHT - (UPRIGHT - .3) * down, yawn = hold(t, S.yawn, .5);
    Object.assign(bibi, still, { rear, flap: fan, open: yawn, sleep: .8 * yawn, cheer: Math.max(.7 * yawn, glad), look: .3 * hold(t, S.thin, .5) * -1 + .25 * fan * Math.sin(t * 1.3), roll: .06 * fan * Math.sin(t * 2.6) }); bibi.object.position.set(0, H + footing(1, rear), 0);
    Object.assign(titi, still, { wave: Math.max(hold(t, S.thin, .5), hold(t, [S.thick[0], S.cheer[0]], .5)), cheer: glad, look: -.35 * Math.max(hold(t, S.thin, .5), hold(t, S.thick, .5)) });
    loft.thick = thick; loft.wind = Math.max(fan, BREEZE * smooth(part(t, [S.fan[1], S.settle]))); joy = .7 * glad; gust = fan; lift(Math.max(hold(t, S.thin, .7), hold(t, S.thick, .8)), thick, t);
    if (passed(.3)) sound('hoot'); if (passed(S.yawn[0])) sound('yawn'); if (passed(S.thin[0] + .5)) sound('drip'); if (passed(S.fan[0])) sound('fanning'); if (passed(S.thick[0] + .5)) { sound('thick'); sparkle([L.dipper[0], 1.9, L.dipper[1]], 0xffd860); } if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'cloud') {
      // Steam gathers to a cloud below her feet and carries her round over the island.
      const made = smooth(part(n, I.gather)), up = smooth(part(n, I.rise)) * (1 - smooth(part(n, I.down))), a = TAU * smooth(part(n, I.round)), wide = 1.05 * hold(n, [I.round[0] - .4, I.round[1] + .5], 1.2), x = wide * Math.sin(a), z = wide * (Math.cos(a)) - wide * .2, y = SY + 1.7 * up + .08 * up * Math.sin(n * 3), gone = smooth(part(n, [I.down[1] - .3, I.end])); cloud.mesh.visible = gone < 1;
      for (let i = 0; i < PUFFS; i++) { const b = i * 2.39996, r = .95 * Math.sqrt((i + .5) / PUFFS), from = 3.2 + chance(i); cloud.put(i, [x + Math.sin(b) * (r + (from - r) * (1 - made) + .8 * gone), y - footing(1, UPRIGHT) - .12 + .14 * chance(i + 3) - (1 - made) * .5, z + Math.cos(b) * (r + (from - r) * (1 - made) + .8 * gone)], Math.max(.001, (.34 + .14 * chance(i + 9)) * made * (1 - gone))); }
      bibi.object.position.set(x, y, z); bibi.cheer = hold(n, [2.2, 6.2], .8); bibi.roll = -.14 * up * Math.sin(a); loft.wind = BREEZE + .75 * hold(n, [.1, 6.4], .8); joy = .6 * bibi.cheer;
      if (wonder.passed(I.gather[0])) sound('puff'); if (wonder.passed(I.rise[0])) sound('soar'); if (wonder.passed(I.down[1])) { sound('land'); sparkle(L.stand, 0xe0ecff, 20); }
    } else if (now === 'galaxy') {
      // Fireflies fly in through all the arches and turn round her in two bright arms.
      const out = smooth(part(n, I.leave)), up = hold(n, I.up, 1.2); flies.mesh.visible = true;
      for (let i = 0; i < FLIES; i++) { const u = (i + .5) / FLIES, late = chance(i) * .7, k = smooth(part(n, [I.gather[0] + late, I.gather[1] - .7 + late])), away = 1 - k + out, r = .85 + 3.1 * u, a = (i % 2) * Math.PI + u * 4.6 - n * 1.1 + away * 1.4; flies.put(i, [Math.sin(a) * (r + 9.5 * away), SY + .55 + .55 * Math.sin(a + 1) * u + .12 * Math.sin(n * 3 + i) + 2.6 * away, Math.cos(a) * (r + 9.5 * away)], Math.max(.001, (.055 + .05 * chance(i + 50)) * (1 + .4 * Math.sin(n * 5 + i * 2)) * Math.min(1, k * 4) * (1 - out))); }
      bibi.object.position.y = SY + .7 * up; bibi.flap = hold(n, [I.up[0] - .1, I.up[1] - .3], .5); bibi.cheer = hold(n, [2, 6], .8); turn = -TAU * smooth(part(n, [1.6, 6.2])); joy = .5 * bibi.cheer;
      if (wonder.passed(I.gather[0])) sound('galaxy'); if (wonder.passed(I.leave[0])) sound('stars');
    } else {
      // Waves run round the pool; honey rises in columns, and at last in one big crown.
      const run = hold(n, I.waves, .8), all = hold(n, I.all, .7), gone = 1 - smooth(part(n, [I.end - .5, I.end])); columns.mesh.visible = beads.mesh.visible = true; loft.wave = Math.max(run, all) * .8;
      for (let i = 0; i < COLUMNS; i++) { const a = (i + .5) / COLUMNS * TAU, wave = Math.max(0, Math.sin(a * 2 - n * 3.2)) ** 2, high = 1.45 * Math.max(run * wave, all), x = Math.sin(a) * 3.55, z = Math.cos(a) * 3.55; columns.put(i, [x, POOL.level - .1, z], [.2, Math.max(.001, high), .2]); beads.put(i, [x, POOL.level + high + .12 + .5 * high * Math.sin(n * 4 + i) ** 2, z], Math.max(.001, .21 * Math.min(1, high * 3) * gone)); }
      bibi.cheer = Math.max(.6 * run, all); bibi.object.position.y = SY + .4 * run * Math.sin(n * 1.6) ** 2 + .3 * all; bibi.flap = .5 * all; turn = TAU * smooth(part(n, [1.2, 4])); bounce = run; joy = .7 * Math.max(run, all);
      if (wonder.passed(I.waves[0])) sound('crown'); if (wonder.passed(I.all[0])) { sound('fountain'); sparkle([0, SY + 1, 0], 0xffd860, 30); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), nudged = taps.nudge.step(step), dips = taps.titi.step(step), called = taps.sisters.step(step), stirred = taps.pool.step(step);
    if (film.playing) opening(t);
    else {
      const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm();
      if (!wonder.active) { loft.wave = .7 * stirred; loft.wind = Math.max(BREEZE, called); }
      lift(Math.max(dips, .35 * smooth(.5 + .5 * Math.sin((t - S.settle) * .7 - 1.6)) * Math.min(1, t - S.settle)), 1, t); Object.assign(titi, { cheer: .8 * joy, wave: dips, look: -.35 * dips });
    }
    passed = () => false;
    bibi.object.rotation.y = FRONT + turn; const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    for (const { bee, i, y } of sisters) { Object.assign(bee, { rear: FANS, flap: Math.max(.45 + .45 * Math.sin(t * .5 + i) ** 2, gust, called), roll: .05 * Math.sin(t * 2 + i) + .12 * called * Math.sin(t * 4 + i), look: .25 * Math.sin(t * .6 + i * 2), bow: .15 * gust }); bee.object.position.y = y + .35 * called * Math.sin(t * 3.2 + i) ** 2 + .3 * bounce * Math.max(0, Math.sin(L.sisters[i][3] * 2 - t * 3.2)) ** 2 + .25 * joy * Math.sin(t * 3 + i) ** 2; }
    titi.object.position.set(L.titi[0], L.titi[1] + .3 * joy * Math.sin(t * 3.2) ** 2, L.titi[2]); titi.object.rotation.y = .35;
    for (const thing of [loft, bibi, titi, sparkles]) thing.update(step); for (const { bee } of sisters) bee.update(step);
    bibi.look = told; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ wonder, loft, bibi, titi, set, ...Object.values(taps)]) thing.reset(); for (const { bee } of sisters) bee.reset();
    sparkles.clear(); next = 0; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.fanning, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap }, { id: 'fanners', object: fanners, onTap: taps.sisters.onTap }, { id: 'pool', object: loft.pool, hit: hits.pool, onTap: taps.pool.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
