import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { createSharingFilm } from './sharing-watch.js';
import { BIBI, TITI, createBee, footing } from './bee.js';
import { bibiPose } from './camera.js';
import { GATE, LINE, PODIUM, STEP, VAT, createGallery, sharingGround } from './gallery.js';
import { RAINBOW } from './hive.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPath, glide } from './path.js';
import { TAU, chance, createInstances, createPropSet, createReaction } from './props.js';
import { addSharingFriends } from './sharing-friends.js';

// Scene 7, "Pass It On": Bibi comes home with a full honey tummy. She gives golden drops of
// nectar to the first of six sisters, and they pass them on over their heads, from bee to
// bee, into the great honey room. Every tap on Bibi is the next wonder: she juggles rainbow
// drops, stands on top of a tower of sisters, and drops of honey fly up into a big heart.
const UPRIGHT = .8, FRONT = .12, SIZE = .8, H = PODIUM.height, SISTER = .14 + footing(SIZE, UPRIGHT), REACH = 1.12, STOREY = 1.2;
export const SHARING_LAYOUT = Object.freeze({ stand: Object.freeze([0, H + footing(1, UPRIGHT), 0]), titi: Object.freeze([STEP[0], STEP[1] + footing(TITI.size, UPRIGHT), STEP[2]]) });
const L = SHARING_LAYOUT, SY = L.stand[1];
/** The stops of a drop: over Bibi's hands, over each sister's, and into the great room. */
export const STOPS = Object.freeze([[.3, SY + 1.25, .35], ...LINE.map(([x, , z]) => [x, SISTER + REACH, z]), [VAT.at[0], 2.2, VAT.at[2]]].map(stop => Object.freeze(stop)));
export const SHARING_STEPS = Object.freeze({ fly: [.1, 3.2], hello: [3.4, 4.6], give: [4.9, 6.4, 7.9], pace: .72, cheer: [11.7, 13.1], settle: 13.9 });
const S = SHARING_STEPS, LAST = STOPS.length - 1;
const COMES = createPath([[Math.sin(GATE) * 21, 7.5, Math.cos(GATE) * 21], [Math.sin(GATE) * 12, 6.6, Math.cos(GATE) * 12], [4, 5.2, -3], [2, 4, .6], L.stand]);
/** Where a drop is that has gone `v` stops: it rests a moment over each pair of hands. */
export function passAt(v) { const i = Math.min(LAST - 1, Math.max(0, Math.floor(v))), u = smooth((v - i - .12) / .76), a = STOPS[i], b = STOPS[i + 1]; return [0, 1, 2].map(n => a[n] + (b[n] - a[n]) * u + (n === 1 ? (i === LAST - 1 ? 3.1 : .6) * 4 * u * (1 - u) : 0)); }
export { sharingGround };
export const SHARING_POSE = bibiPose(L.stand, { orbitGround: sharingGround });
export const SHARING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [1.6, 5.2, -3], angle: -.2, distance: 6.8, height: .3 }, // the great combs and the gate
    { t: 3, look: [.2, 2.7, 0], angle: .1, distance: 5.6, height: .9 }, // home at last
    { t: 5.2, look: [.6, 2.5, .3], angle: .1, distance: 4.9, height: .9 }, // the first drop
    { t: 7.6, look: [1.4, 2.1, -1.4], angle: -.35, distance: 5.9, height: 1.7 }, // from bee to bee
    { t: 10.2, look: [-.6, 2.5, -3], angle: .1, distance: 6.6, height: 1.4 }, // into the great room
    { t: 12.4, look: [0, 2.4, -.2], angle: .13, distance: 5.4, height: .8 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['juggle', 'tower', 'heart']),
  juggle: Object.freeze({ end: 7, play: [.3, 5.8] }),
  tower: Object.freeze({ end: 8.4, rise: [.3, 1.7], sisters: Object.freeze([[1, 2.4], [1.5, 2.9]]), off: Object.freeze([[6.1, 7.3], [5.8, 7]]), wobble: [3, 5.8], down: [6.9, 8.1] }),
  heart: Object.freeze({ end: 7.4, gather: [.3, 2.6], beat: [2.6, 5.4], burst: 5.6 }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  juggle: view(7.2, { t: 1.5, look: [0, 3, 0], angle: .25, distance: 5.4, height: .7 }, { t: 5.2, look: [0, 3, 0], angle: -.2, distance: 5.4, height: .8 }),
  tower: view(8.6, { t: 1.8, look: [0, 3.5, 0], angle: .3, distance: 6, height: .5 }, { t: 6, look: [0, 3.7, 0], angle: -.25, distance: 6, height: .3 }),
  heart: view(7.6, { t: 1.8, look: [0, 3.4, -.3], angle: .12, distance: 6.2, height: .3 }, { t: 5.4, look: [0, 3.4, -.3], angle: -.12, distance: 6.2, height: .3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), HEART = 46, DROPS = 6;
/** The outline of a heart, about 3.4 wide, its middle at the origin. */
export const heartAt = u => { const a = u * TAU; return [1.72 * Math.sin(a) ** 3, .108 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + .25]; };

export function createSharingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'sharing'), ...SHARING_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x6a4a6a, fog: [24, 74], hemisphere: [0xfff0dc, 0x7a5a80, 2.4], sun: { color: 0xffe4b8, intensity: 2, position: [6, 11, 5] } });
  const sound = createStorySound(audio), gallery = createGallery(THREE, scene, kit), set = createPropSet(THREE, scene, sound); addSharingFriends(THREE, set, kit);
  const bibi = createBee(THREE, scene, kit, { ...BIBI, drinks: true }), titi = createBee(THREE, scene, kit, TITI), line = addGroup(THREE, scene, 'Line of sisters');
  const sisters = LINE.map(([x, , z], i) => { const bee = createBee(THREE, line, kit, { name: 'Sister bee', size: SIZE, colors: { fur: [0xffcc48, 0xf8b838, 0xffd870, 0xffc258, 0xffd050, 0xf8c040][i], collar: [0xffc0d8, 0xc0e8ff, 0xd0f0b8, 0xe0ccff, 0xffe0a8, 0xffffff][i] } }), touch = kit.mesh(new THREE.SphereGeometry(1.25, 7, 5), new THREE.MeshBasicMaterial({ visible: false }), 0, .1, 0, 1, 1, 1, bee.object); touch.name = 'Sister touch area'; return { bee, i, home: [x, SISTER, z], yaw: Math.atan2(-x, -z) }; });
  const hits = { bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1, name: 'Titi hit area' }), vat: createHitBox(THREE, gallery.vat, { radius: 2.4, y: 2.2, name: 'Honey room hit area' }) };
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('hello')), line: createReaction(() => sound('buzz')), vat: createReaction(() => sound('bubble'), { duration: 2.8 }) };
  const ball = new THREE.IcosahedronGeometry(1, 2), amber = new THREE.MeshLambertMaterial({ color: 0xffb42a, emissive: 0x9a5200 }), nectar = createInstances(THREE, scene, 'Nectar drops', ball, amber, DROPS), toys = createInstances(THREE, scene, 'Rainbow drops', ball, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a3030 }), DROPS * 2), heart = createInstances(THREE, scene, 'Honey heart', ball, amber, HEART); for (let i = 0; i < DROPS * 2; i++) toys.color(i, RAINBOW[i % 6]);
  const sparkles = createSparkles(THREE, scene, { count: 70 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };

  let heading = 0, next = 0, now = WONDERS.order[0], joy = 0, turn = 0, idle = 0; const busy = sisters.map(() => 0);
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createSharingFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: UPRIGHT, flap: 0, walk: 0, sleep: 0, open: 0, straw: 0, full: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  const FULL = .75, REST = .35;
  function calm() { joy = turn = gallery.shine = gallery.stir = 0; gallery.level = FULL; Object.assign(bibi, still, { full: REST }); bibi.object.position.set(...L.stand); toys.mesh.visible = heart.mesh.visible = false; for (const { bee, home } of sisters) { Object.assign(bee, still); bee.object.position.set(...home); } }
  function settled() { calm(); heading = FRONT; Object.assign(titi, still); }
  /** Shows drop `n` after `v` stops (hidden outside the line) and lifts the hands below it. */
  function pass(n, v, size = .24) { const shown = v > 0 && v < LAST; nectar.put(n, shown ? passAt(v) : [0, 0, 0], shown ? size * Math.min(1, v * 5) * (1 + .08 * Math.sin(v * 12)) : .001); if (shown) sisters.forEach((_, i) => { busy[i] = Math.max(busy[i], smooth(1.15 - Math.abs(v - i - 1))); }); }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };

  function opening(t, dt) {
    const u = glide(span(t, S.fly)), wanted = u < .94 ? COMES.yaw(u) : t < S.cheer[0] ? .5 : FRONT; heading = t < .05 ? wanted : turnToward(heading, wanted, dt, 4.6); bibi.object.position.set(...COMES.at(u));
    const given = S.give.reduce((sum, at) => sum + smooth(part(t, [at - .5, at + .2])), 0) / S.give.length, offer = S.give.reduce((most, at) => Math.max(most, hold(t, [at - .5, at + .35], .4)), 0);
    Object.assign(bibi, still, { rear: .2 + (UPRIGHT - .2) * smooth(part(t, [S.fly[1] - .7, S.fly[1]])), flap: 1 - smooth(span(t, [S.fly[1], S.fly[1] + .4])), full: 1 - (1 - REST) * given, cheer: Math.max(.9 * offer, hold(t, S.cheer, .5)) });
    S.give.forEach((at, i) => pass(i, (t - at) / S.pace)); let level = .4, stir = 0; for (const at of S.give) { const lands = at + LAST * S.pace; level += (FULL - .4) / 3 * smooth(part(t, [lands - .1, lands + .5])); stir = Math.max(stir, hold(t, [lands - .1, lands + .5], .3)); if (passed(lands)) { sound('pour'); sparkle([VAT.at[0], VAT.height + .3, VAT.at[2]], 0xffd860, 16); } } gallery.level = level; gallery.stir = stir;
    joy = hold(t, S.cheer, .6); gallery.shine = .8 * hold(t, [10, 12.8], .8); for (const { bee, i, home } of sisters) { Object.assign(bee, still, { wave: hold(t, [S.hello[0] + i * .12, S.hello[1]], .7) }); bee.object.position.set(...home); }
    Object.assign(titi, still, { cheer: Math.max(hold(t, [1.8, 3.6], .7), hold(t, S.cheer, .6)), look: .5 * hold(t, [S.give[0], S.cheer[0] - .8], .8) });
    if (passed(.2)) sound('takeoff'); if (passed(S.fly[1])) { sound('land'); sparkle(L.stand, 0xffe07a); } if (passed(S.hello[0])) sound('hello'); if (passed(S.give[0])) sound('pass'); if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'juggle') {
      // Six drops go round over her head, and six more fly up and down over her sisters.
      const k = hold(n, I.play, .8); toys.mesh.visible = k > .01; joy = .5 * k; for (let i = 0; i < DROPS; i++) { const a = n * 3.1 + i / DROPS * TAU; toys.put(i, [1.15 * Math.sin(a) * k, SY + 1.75 + .85 * Math.cos(a) * k, .15], Math.max(.001, .2 * k)); const [x, y, z] = sisters[i].home, high = Math.abs(Math.sin(n * 2.4 + i * .9)); toys.put(DROPS + i, [x, y + REACH + 1.2 * high * k, z], Math.max(.001, .19 * k)); busy[i] = Math.max(busy[i], k); }
      bibi.cheer = k; bibi.roll = .15 * k * Math.sin(n * 3.1); bibi.look = .25 * k * Math.sin(n * 3.1); bibi.object.position.y = SY + .12 * k * Math.sin(n * 3.1) ** 2; turn = TAU * smooth(part(n, [4.2, 5.9]));
      if (wonder.passed(I.play[0])) sound('juggle'); if (wonder.passed(5.7)) { sound('cheer'); sparkle([0, SY + 1.7, 0], 0xffd0f0, 24); }
    } else if (now === 'tower') {
      // She flies up, two sisters slip in below her, and the whole tower sways.
      const up = smooth(part(n, I.rise)) * (1 - smooth(part(n, I.down))), sway = hold(n, I.wobble, .8) * Math.sin(n * 2.6), base = H + footing(SIZE, UPRIGHT); bibi.object.position.set(.34 * sway, SY + 2 * STOREY * up, 0); bibi.flap = Math.max(hold(n, [I.rise[0] - .2, 2.7], .4), hold(n, [5.9, I.down[1] - .2], .4)); bibi.cheer = hold(n, [3.1, 6], .7); bibi.roll = -.16 * sway; joy = hold(n, [3, 6], .7);
      I.sisters.forEach((window, j) => { const k = smooth(part(n, window)) * (1 - smooth(part(n, I.off[j]))), { bee, home } = sisters[j], floor = j, goal = [.17 * floor * sway, base + STOREY * floor, 0]; bee.object.position.set(home[0] + (goal[0] - home[0]) * k, home[1] + (goal[1] - home[1]) * smooth(k * 1.6) + .3 * Math.sin(Math.PI * k), home[2] + (goal[2] - home[2]) * k); Object.assign(bee, { flap: 4 * k * (1 - k), cheer: hold(n, [window[1] - .3, I.off[j][0]], .5), roll: -.08 * sway * floor }); });
      gallery.shine = .6 * joy; if (wonder.passed(I.rise[0])) sound('takeoff'); if (wonder.passed(I.sisters[0][0] + .6)) sound('stack'); if (wonder.passed(3.6)) { sound('cheer'); sparkle([0, SY + 2 * STOREY + 1, 0], 0xffe07a, 24); } if (wonder.passed(I.down[1])) sound('land');
    } else {
      const k = hold(n, [1.6, I.burst], 1), beat = hold(n, I.beat, .5) * Math.max(0, Math.sin(n * 5.2)) ** 2, gone = part(n, [I.burst, I.burst + 1.3]); heart.mesh.visible = n < I.burst + 1.3; const [vx, , vz] = VAT.at;
      for (let i = 0; i < HEART; i++) { const u = i / HEART, go = smooth(part(n, [I.gather[0] + 1.1 * u, I.gather[1] - .9 + .9 * u])), [hx, hy] = heartAt(u), s = 1 + .13 * beat + 1.1 * (1 - (1 - gone) ** 2), x = vx + (hx * s - vx) * go, y = 2.6 + (SY + .75 + hy * s - 2.6 - 1.4 * gone * gone) * go + 2.4 * Math.sin(Math.PI * go), z = vz + (-.55 - vz) * go; heart.put(i, [x, y, z], Math.max(.001, .155 * Math.min(1, go * 8) * (1 + .3 * beat) * (1 - gone))); }
      gallery.stir = hold(n, [.1, 2.2], .4); gallery.level = FULL - .2 * hold(n, [.8, 5.8], 1); gallery.shine = k; bibi.cheer = k; bibi.object.position.y = SY + .2 * k * Math.sin(n * 2.6) ** 2; bibi.full = REST + .8 * k; joy = k;
      if (wonder.passed(I.gather[0])) sound('pour'); if (wonder.passed(1.8)) sound('heart'); if (wonder.passed(I.burst)) { sound('cheer'); sparkle([0, SY + 1, 0], 0xffd860, 34); }
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), nudged = taps.nudge.step(step), cheerful = taps.titi.step(step), stirred = taps.vat.step(step), called = taps.line.step(step); busy.fill(0);
    if (film.playing) opening(t, step);
    else {
      const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm();
      // In quiet moments the line still works: now and then a drop comes by.
      if (!wonder.active) { idle += step; pass(0, .95 + (idle * .8) % (LAST + 1.5), .2); gallery.stir = stirred; } else for (let i = 0; i < DROPS; i++) pass(i, -1);
      if (wonder.active) idle = 0; for (let i = 1; i < DROPS; i++) pass(i, -1);
    }
    passed = () => false;
    bibi.object.rotation.y = heading + turn; const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    for (const { bee, i, yaw } of sisters) { const stacked = !film.playing && wonder.active && now === 'tower' && i < 2; if (!stacked) { const k = Math.max(busy[i], .8 * joy, called); bee.cheer = k; bee.roll = .1 * Math.max(joy, called) * Math.sin(t * 4 + i); bee.object.position.y = SISTER + .5 * Math.max(.7 * joy, called) * Math.sin(t * 3.2 + i) ** 2 + .1 * busy[i]; bee.flap = .5 * called; } bee.object.rotation.y = yaw; }
    if (!film.playing) { titi.cheer = Math.max(cheerful, .8 * joy); titi.flap = cheerful; }
    titi.object.position.set(L.titi[0], L.titi[1] + .7 * cheerful * Math.sin(t * 3.2) ** 2, L.titi[2]); titi.object.rotation.y = .7 + .5 * cheerful * Math.sin(t * 2);
    for (const thing of [gallery, bibi, titi, sparkles]) thing.update(step); for (const { bee } of sisters) bee.update(step);
    bibi.look = told; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ wonder, gallery, bibi, titi, set, ...Object.values(taps)]) thing.reset(); for (const { bee } of sisters) bee.reset();
    sparkles.clear(); next = heading = idle = 0; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.sharing, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap }, { id: 'line', object: line, onTap: taps.line.onTap }, { id: 'vat', object: gallery.vat, hit: hits.vat, onTap: taps.vat.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
