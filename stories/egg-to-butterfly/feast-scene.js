import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createFeastFilm } from './feast-watch.js';
import { milaPose } from './camera.js';
import { createCaterpillar } from './caterpillar.js';
import { addCritters, addOtto } from './critters.js';
import { createHeartLeaf } from './eaten.js';
import { createGarden } from './garden.js';
import { metadata } from './metadata.js';
import { EGG_LEAF, leafRise, leafSpan } from './milkweed.js';
import { MUSIC } from './music.js';
import { LOWER, TOP, VIEW_KEEP, addBlossom, addOverlook, createTreetop, overLeaf } from './overlook.js';
import { createPropSet, createReaction } from './props.js';
import { addSky } from './sky.js';

// Scene 3, "Munch, Munch, Munch": on the top leaf of the tallest milkweed, high above the
// garden. Mila takes one careful bite, likes it, and then eats the leaf row by row like a
// little typewriter, while the leaves below get holes and her tummy gets round. Every tap on
// her is the next wonder: the leaf grows back and she eats it again, she blows up like a
// balloon and floats, and she eats a heart out of a leaf to look through.
const TURN = 2.7; // the garden is seen from a third side
const ROWS = 3, PER_ROW = 11, RIGHT = 3, LEFT = -.7;
/** Row by row from the edge inward, there and back: world x and z of bite `n`. */
export const biteAt = n => { const row = Math.floor(n / PER_ROW), k = (n % PER_ROW) / (PER_ROW - 1), x = row % 2 ? LEFT + (RIGHT - LEFT) * k : RIGHT + (LEFT - RIGHT) * k; return [x, (1 - row * .3) * leafSpan((x - TOP.x) / EGG_LEAF.length) - .12]; };
const BITES = Array.from({ length: ROWS * PER_ROW }, (_, n) => { const [x, z] = biteAt(n); return [x - TOP.x, z, .4]; });
const RIDE = .29, spotOn = x => [x, overLeaf(x) + RIDE, 0];
export const TRACK = Object.freeze([-3, -2.2, -1.4, -.6, .2, 1, 1.8, 2.5].map(spotOn));
const HOME_X = 1.35, MIDDLE = Object.freeze([.55, overLeaf(.55) + .75, .1]);
export const FEAST_LAYOUT = Object.freeze({ middle: MIDDLE, homeX: HOME_X });
const L = FEAST_LAYOUT;
export const FEAST_STEPS = Object.freeze({ come: [.2, 2], first: [2.3, 2.9], yum: [3, 3.9], rows: [4.2, 9.4], holes: [5, 9.6], fat: [6, 10], back: [9.4, 10.6], burp: [10.8, 11.4], cheer: [11.9, 13.1], settle: 13.9 });
const S = FEAST_STEPS;
export const ROUND = 1.32; // how round she is after the feast
// The camera stays above the flowers and the lower leaves, and above her own leaf.
export const feastGround = (x, z) => (Math.abs(x) < 3.7 && Math.abs(z) < 2.3 ? TOP.leafY + .3 : LOWER[0][0] + .3);
export const FEAST_POSE = milaPose(MIDDLE, { position: Object.freeze([MIDDLE[0] + .6, MIDDLE[1] + 1.55, MIDDLE[2] + 5]), orbitGround: feastGround });
const Y = MIDDLE[1];
export const FEAST_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, Y - 2.4, -4], angle: -.5, distance: 9.5, height: 6 }, // the whole garden from above
    { t: 2.3, look: [1.2, Y - .3, .4], angle: -.15, distance: 4.2, height: 1.5 }, // the first bite
    { t: 3.8, look: [1.6, Y - .2, .5], angle: .15, distance: 3.6, height: 1 }, // yum!
    { t: 6.2, look: [.9, Y - .4, .7], angle: .45, distance: 4.6, height: 2.2 }, // row by row
    { t: 8.6, look: [.7, Y - .5, .4], angle: -.35, distance: 5.2, height: 3 }, // leaf after leaf
    { t: 11, look: [.6, Y - .1, .1], angle: 0, distance: 3.8, height: .9 }, // full
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['type', 'float', 'heart']),
  type: Object.freeze({ end: 8.4, grow: [.2, 1.4], rows: [1.9, 6.8], back: [6.8, 7.9] }),
  float: Object.freeze({ end: 7.2, blow: [.2, 1.8], up: [1, 4.6], pop: 4.5, down: [4.5, 6.4] }),
  heart: Object.freeze({ end: 7.2, come: [.2, 1.5], eat: [1.7, 3.5], look: [3.5, 5.6], go: [5.8, 6.9] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  type: view(8.6, { t: 1.6, look: [1.1, Y - .3, .6], angle: .35, distance: 4.4, height: 1.9 }, { t: 6.4, look: [.8, Y - .3, .5], angle: -.3, distance: 4.4, height: 2 }),
  float: view(7.4, { t: 1.6, look: [.5, Y + .4, .1], angle: -.2, distance: 5, height: .9 }, { t: 4.2, look: [.5, Y + .8, .1], angle: .35, distance: 5.2, height: .6 }),
  heart: view(7.4, { t: 1.5, look: [1.1, Y + .1, .8], angle: .05, distance: 4.4, height: .5 }, { t: 5.2, look: [1.1, Y + .2, .8], angle: -.05, distance: 3.9, height: .3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), lerp = (a, b, k) => a + (b - a) * k;

export function createFeastScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'feast'), ...FEAST_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xb4e4f4, fog: [44, 130], fogColor: 0xe8f2e4, hemisphere: [0xfffdf0, 0x9cbc70, 2.35], sun: { color: 0xfff0c0, intensity: 2.2, position: [-7, 11, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3a94e2, mid: 0x98d4f2, horizon: 0xfdf2d4, sun: { direction: [.62, .5, -.6], color: 0xfff6cc, size: 5.2 } });
  const land = addGroup(THREE, scene, 'Turned garden', 0, 0, 0, TURN), high = addGroup(THREE, land, 'Up here', 0, 9.2, 0), sound = createStorySound(audio), garden = createGarden(THREE, land, kit, { keep: VIEW_KEEP }), top = createTreetop(THREE, scene, kit, BITES);
  const track = new THREE.CatmullRomCurve3(TRACK.map(p => new THREE.Vector3(...p)), false, 'centripetal'), full = track.getLength(), mila = createCaterpillar(THREE, scene, kit, track, { onTop: true, lift: [-.25, .62, .3], stripes: true });
  const lengthAt = x => { let low = 0, up = 1; for (let i = 0; i < 24; i++) { const mid = (low + up) / 2; if (track.getPointAt(mid).x < x) low = mid; else up = mid; } return low * full; }, home = lengthAt(HOME_X), start = lengthAt(.1), end = lengthAt(2.3);

  const set = createPropSet(THREE, scene, sound), landSet = createPropSet(THREE, land, sound), highSet = createPropSet(THREE, high, sound), nudge = createReaction(() => sound('hello'), { duration: 1.8 });
  const [ottoY, ottoYaw, ottoSize] = LOWER[1], reach = .62 * EGG_LEAF.length * ottoSize, ottoAt = [TOP.x - .3 + Math.cos(ottoYaw) * reach, ottoY + (leafRise(.62, 0, EGG_LEAF) + .05) * ottoSize, -Math.sin(ottoYaw) * reach];
  addOtto(THREE, set, kit, ottoAt, .5); addBlossom(THREE, set, kit); addCritters(THREE, highSet, kit, ['bee']); addOverlook(THREE, landSet, kit);

  const heart = createHeartLeaf(THREE), plate = addGroup(THREE, scene, 'Heart leaf'); kit.mesh(heart.geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, emissive: 0x1c3210 }), 0, 0, 0, 1, 1, 1, plate).name = 'Heart leaf blade'; kit.mesh(new THREE.CylinderGeometry(.07, .09, .8, 6), kit.matte(0x9ccc74), 0, -2, -.3, 1, 1, 1, plate);
  const sparkles = createSparkles(THREE, scene, { count: 60 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 12) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1, tint }); };

  let next = 0, now = WONDERS.order[0], joy = 0, lift = 0, sway = 0, crumb = -1; const stretch = [0, 0, 0];
  let storyTime = 0, elapsed = 0, passed = () => false;
  const film = createFeastFilm({ y: Y, resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  function calm() { joy = lift = sway = 0; Object.assign(mila, { head: home, chew: 0, bulge: null, look: 0, rear: 1, reach: null, fat: ROUND }); plate.visible = false; top.main.eat(1); }
  function settled() { calm(); for (const other of top.others) other.eat(1); }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  /** Eats through the rows: `u` 0..1 of all bites, `amount` 0..1 how far she leans over to them. */
  function eatRows(u, amount, from) {
    const n = u * ROWS * PER_ROW, row = Math.min(ROWS - 1, Math.floor(n / PER_ROW)), along = Math.min(1, n / PER_ROW - row), turn = smooth(along * 1.12 - .06);
    const x = row % 2 ? lerp(LEFT, RIGHT, turn) : lerp(RIGHT, LEFT, turn), next = Math.min(ROWS - 1, row + 1), edge = r => (1 - r * .3) * leafSpan((x - TOP.x) / EGG_LEAF.length) - .12, z = lerp(edge(row), edge(next), smooth((along - .88) / .12));
    const body = Math.max(start, Math.min(end, lengthAt(Math.max(.1, Math.min(2.3, x))))); mila.head = lerp(from, body, amount);
    const bodyX = Math.max(.1, Math.min(2.3, x)); stretch[0] = (x - bodyX) * amount; stretch[1] = .16 * amount; stretch[2] = Math.max(.3, z - .18) * amount; mila.reach = stretch;
    if (amount > .9 && n < ROWS * PER_ROW - .1) { const bite = Math.floor(n); if (bite !== crumb) { crumb = bite; if (bite % PER_ROW === 0) sound('row'); if (bite % PER_ROW === PER_ROW - 1) sound('ding'); if (bite % 3 === 0) sparkle([x, overLeaf(x) + .2, z + .3], 0x9ae05a, 5); } }
  }

  function opening(t) {
    const come = smooth(part(t, S.come)), rows = part(t, S.rows), lean = hold(t, [S.rows[0] - .7, S.back[0]], .8), first = hold(t, S.first, .5), begin = lengthAt(.4);
    mila.reach = null; crumb = rows <= 0 ? -1 : crumb;
    if (lean > 0) eatRows(rows, lean, end); else { mila.head = lerp(t < S.back[0] ? begin : end, t < S.back[0] ? end : home, t < S.back[0] ? come : 0); if (first > 0) { stretch[0] = .7 * first; stretch[1] = .1 * first; stretch[2] = .75 * first; mila.reach = stretch; } }
    if (t >= S.back[0]) mila.head = lerp(mila.head, home, smooth(part(t, S.back)));
    top.main.eat(Math.max(t > S.first[0] + .4 ? 1 / BITES.length : 0, rows)); top.others.forEach((other, i) => other.eat(part(t, [S.holes[0] + i * .4, S.holes[1] - (3 - i) * .3])));
    mila.chew = Math.max(hold(t, [S.first[0] + .2, S.yum[1]], .3), hold(t, S.rows, .4)); mila.bulge = t > S.yum[0] && t < 4.4 ? -.3 + 1.6 * part(t, [S.yum[0], 4.4]) : null;
    mila.fat = .86 + (ROUND - .86) * smooth(part(t, S.fat)) + .16 * hold(t, [S.burp[0] - .5, S.burp[0]], .4); mila.look = .35 * hold(t, [.6, 1.6], .5) - .3 * hold(t, S.yum, .4);
    mila.rear = Math.max(.5 * hold(t, S.yum, .4), smooth(part(t, [S.back[0] + .4, S.back[1] + .4]))); lift = 0; joy = hold(t, S.cheer, .6);
    if (passed(.3)) { sound('morning'); sound('crawl'); }
    if (passed(S.first[0] + .4)) { sound('crack'); sparkle([3, overLeaf(3) + .2, 1], 0x9ae05a, 8); }
    if (passed(S.yum[0] + .2)) sound('hello');
    if (passed(S.holes[0] + 1.5)) sound('munch');
    if (passed(S.burp[0])) { sound('burp'); sparkle([MIDDLE[0] + .5, Y + .6, .9], 0xd8f8a0, 10); }
    if (passed(S.cheer[0])) sound('giggle');
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'type') {
      const rows = part(n, I.rows), lean = hold(n, [I.rows[0] - .8, I.rows[1]], .8);
      top.main.eat(n < I.rows[0] ? 1 - smooth(part(n, I.grow)) : rows);
      mila.rear = 1 - lean; if (lean > 0) eatRows(rows, lean, home); else { mila.reach = null; mila.head = home; crumb = -1; }
      mila.chew = hold(n, I.rows, .3); mila.fat = ROUND - .2 * hold(n, [.4, 3.4], 1.2); joy = hold(n, [7, 7.5], .6);
      if (wonder.passed(I.grow[0])) { sound('shimmer'); sparkle([1.2, Y - .4, 1], 0x9aff6a, 18); }
      if (wonder.passed(I.back[0] + .3)) sound('giggle');
    } else if (now === 'float') {
      const blown = smooth(part(n, I.blow)) * (1 - smooth(part(n, [I.pop, I.pop + 1.2]))), down = part(n, I.down);
      mila.fat = ROUND + .85 * blown; mila.rear = 1; lift = 1.35 * smooth(part(n, I.up)) * (1 - smooth(down)) + .1 * blown * Math.sin(n * 2.4); sway = .5 * hold(n, I.down, .5) * Math.sin(Math.max(0, n - I.pop) * 4.4) * (1 - down); joy = hold(n, [1.6, 4.2], .7);
      if (wonder.passed(I.blow[0])) sound('inflate');
      if (wonder.passed(I.pop)) { sound('burp'); sound('deflate'); sparkle([MIDDLE[0] + .4, Y + 1.6, .8], 0xd8f8a0, 16); }
      if (wonder.passed(I.down[1] - .2)) sound('giggle');
    } else {
      const come = smooth(part(n, I.come)), gone = smooth(part(n, I.go)), eaten = part(n, I.eat), { x, y } = mila.headGroup.position;
      plate.visible = true; plate.position.set(x + .1 * Math.sin(n * 1.2), y + .1 + 3.6 * (1 - come) - 4 * gone, 1.55 + 1.2 * gone); plate.rotation.set(-1.1 * gone, 0, .5 * (1 - come) + .04 * Math.sin(n * 1.6)); plate.scale.setScalar(Math.max(.01, Math.min(1, come * 3) * (1 - gone * .9)));
      heart.eat(eaten); mila.chew = hold(n, I.eat, .3); mila.look = .3 * hold(n, I.look, .5) * Math.sin((n - I.look[0]) * 2.6); joy = hold(n, I.look, .7);
      if (wonder.passed(I.come[0])) sound('breeze');
      if (wonder.passed(I.eat[0])) sound('munch');
      if (wonder.passed(I.look[0])) { sound('hello'); sparkle([x, y, 2], 0xff9ac0, 14); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), touched = nudge.step(step);
    if (film.playing) opening(t); else { const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm(); }
    passed = () => false;
    const look = mila.look; mila.look += .3 * touched * Math.sin(t * 2.5);
    mila.object.position.set(sway, lift + .24 * (mila.fat - 1), 0); // rounder, so a little higher on the leaf
    for (const thing of [top, mila, garden, sky, sparkles]) thing.update(step);
    mila.look = look;
    for (const props of [set, landSet, highSet]) props.update(step, joy);
  }
  function resetPose() {
    storyTime = elapsed = 0; passed = () => false;
    for (const thing of [ wonder, top, mila, garden, sky, nudge, set, landSet, highSet]) thing.reset();
    sparkles.clear(); next = 0; crumb = -1; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.feast, tapTargets: [
    { id: 'mila', object: mila.object, hit: mila.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...set.targets, ...highSet.targets, ...landSet.targets,
  ].map(toTapTarget) }), watch: film };
}
