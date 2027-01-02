import { GRIP, PELVIS } from './characters.js';
import { koko, lulu, miko } from './friends.js';
import { addPeaks, addUndergrowth, bough, createButterflies, createClimbTree, createFruitPile, createLand, createWater, LIGHTS, painted, rolling } from './land.js';
import { createStage } from './stage.js';
import { part } from './director.js';
import { addGroup } from '../../core/geometry.js';
import { createSplash } from '../../core/effects/splash.js';
import { hash2 } from '../../core/terrain.js';

// Scene 5: the playground by the lake, with a vine to swing on. Miko only floats about now.
const HOME = [.5, .55, 1.9], TREE = { x: -3.9, z: -2 }, HOOK = [-2.5, 4.95, -.3], ROPE = 2.95, LAKE = { x: 2, z: -17, rx: 30, rz: 11.5 };
const lake = (x, z) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);
const height = (x, z) => { const k = lake(x, z); return rolling(x, z) * Math.max(0, Math.min(1, (k - 1) * 2)) - .9 * Math.max(0, Math.min(1, (1.04 - k) * 4)); };
export const lakeGround = (x, z) => (Math.hypot(x - TREE.x, z - TREE.z) < 1 ? 8 : Math.max(0, height(x, z)));
export const PROUD_POSE = { position: [.3, 3.7, 9.4], target: [-.3, 1.9, -.2], orbitGround: lakeGround, lookUpLimit: 50, framing: { far: 190 } };
export const PROUD_CINEMATIC = Object.freeze({ duration: 12.4, fromPose: true, absolute: true, keys: [
  { t: 2.5, look: [1.4, 2.5, .2], angle: 0, distance: 7.4, height: .6 }, { t: 5.5, look: [1, 3.1, -2.6], angle: .05, distance: 9, height: .6 }, { t: 9.4, look: [.6, 1.9, 1.2], angle: -.1, distance: 5.6, height: .6 }] });
const SHOTS = [
  { at: 0, look: [.1, 1.7, 1.2], angle: .1, distance: 6.2, height: .8 }, { at: 10, look: [.7, 3, -1.6], angle: -.05, distance: 8.6, height: .2 },
  { at: 20, look: [-1.6, 1.9, .2], angle: .25, distance: 6.4, height: .6 }, { at: 30, look: [.2, 2.1, 1.2], angle: -.15, distance: 4.8, height: -.1 },
  { at: 40, look: [.5, 1.5, 1.4], angle: .15, distance: 6.6, height: .9 }, { at: 50, look: [.6, 1.8, 1.2], angle: -.1, distance: 5.4, height: .2 },
  { at: 60, look: [-.4, 1.9, 1], angle: .1, distance: 6.4, height: .5 },
];

export const createShowingOffScene = ctx => createStage(ctx, {
  id: 'showing-off', pose: PROUD_POSE, light: LIGHTS.noon, shots: SHOTS, plan: PROUD_CINEMATIC, end: 11.6, shadow: { height: 1.5 },
  build(set) {
    const { THREE, scene, sound, sparkles } = set, dry = (x, z) => lake(x, z) > 1.1;
    createLand(THREE, scene, { time: 'noon', height, path: [[-18, 9], [-8, 5.5], [-1, 3], [6, 2.4], [14, 6]], open: (x, z) => dry(x, z) && Math.hypot(x, z) > 2.2, trees: (x, z) => lake(x, z) > 1.2 && Math.hypot(x, z) > 14, tint: (x, z) => (Math.abs(lake(x, z) - 1.05) < .07 ? 0xeadba6 : null),
      greenery: { from: 14, pines: .1, near: [[-10, -3, 5.4], [-9.5, 5, 4.6], [10.5, 2.5, 4.8], [11, 8, 4.4]] } });
    createWater(THREE, scene, { time: 'noon', y: -.16, round: [LAKE.rx, LAKE.rz, LAKE.x, LAKE.z], name: 'Lake water' });
    addPeaks(THREE, scene, [[-34, -74, 20, 18], [-6, -84, 24, 24], [28, -78, 20, 20], [52, -66, 16, 14]], { rock: 0x7fae9a, shade: 0x6c9c8c, snow: 0x9cc8ac });
    const ring = (n, r, wide, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed, d = r + wide * hash2(i, seed); return [Math.sin(a) * d, Math.cos(a) * d, .6 + .5 * hash2(seed, i)]; }).filter(([x, z]) => dry(x, z));
    addUndergrowth(THREE, scene, { time: 'noon', height, stones: [...ring(9, 6.6, 4, 4), [4.6, -4.4, .9], [-6, -4.4, .8]], plants: [...ring(14, 6.4, 4, 5), [-5.6, -2.2, 1]], blooms: ring(30, 4.8, 5.5, 2).map(([x, z, s], i) => [x, z, s, [0xff8a6a, 0xffffff, 0xffc83c][i % 3]]) });
    painted(THREE, scene, 'Reeds and lilies', (p, ball) => {
      for (let i = 0; i < 26; i++) { const x = -9 + i * .9 + hash2(i, 1), z = -6.2 - 1.2 * hash2(i, 2) - Math.abs(x - 2) * .03; p.add(ball, 0x6aa04c, { at: [x, .5, z], turn: [.1, i, .1 * Math.sin(i)], scale: [.04, .75, .04] }); if (i % 2) p.add(ball, 0x8a5a34, { at: [x, 1.2, z], scale: [.08, .22, .08] }); }
      for (let i = 0; i < 16; i++) { const x = -10 + 24 * hash2(i, 4), z = -9 - 7 * hash2(i, 5); p.add(ball, 0x5cae5a, { at: [x, -.1, z], turn: [0, i, 0], scale: [.55, .035, .5] }); if (i % 3 === 0) for (let k = 0; k < 6; k++) p.add(ball, 0xffb0d0, { at: [x + Math.cos(k) * .14, .08, z + Math.sin(k) * .14], turn: [.5, k, 0], scale: [.07, .16, .05] }); }
      // Stepping logs along the shore, for hopping.
      for (let i = 0; i < 5; i++) p.add(new THREE.CylinderGeometry(1, 1, 1, 9), (x, y) => (y > .4 ? 0xe2bd84 : 0x93683f), { at: [3.1 + i * .95, .2 + .07 * (i % 2), -1.9 + .35 * Math.sin(i * 1.6)], scale: [.4, .5 + .14 * (i % 2), .4] });
    });
    const tree = createClimbTree(THREE, scene, { id: 'tree-swing', name: 'Swing tree', ...TREE, roots: .8, hitY: 2.2, hitR: .9, sound,
      boughs: [[[[0, -.1, 0], [.15, 1.2, 0], [-.05, 2.8, 0], [.1, 4.4, 0], [0, 6.4, -.2]], [.8, .6, .5, .42, .22]], [[[0, 4.1, 0], [.6, 4.9, .8], [1.4, 5.1, 1.7], [2.6, 5.2, 2.2]], [.32, .25, .2, .07]], [[[0, 4.6, 0], [-1.5, 5.6, .1]], [.26, .1]], [[[0, 4.9, 0], [.5, 5.9, -1.5]], [.24, .1]]],
      crown: [[0, 7, -.2, 1.8], [-1.8, 6.2, .2, 1.35], [1.3, 6.9, .9, 1.4], [.6, 6.5, -1.7, 1.35], [2.5, 6.15, 2, 1.1], [-.4, 8.2, 0, 1.3], [-.9, 6.1, 1.5, 1.1]], fruit: [[-1.8, 5, .8], [2.6, 5.1, 2.7], [1.1, 5.55, 1.7]] });
    const vine = addGroup(THREE, scene, 'Vine', ...HOOK);
    painted(THREE, vine, 'Vine rope', (p, ball) => { p.add(bough(THREE, [[0, 0, 0], [.03, -1.1, .02], [-.02, -2.3, 0], [0, -3.5, 0]], [.045, .05, .045, .05], 6), 0x6f8f3e); for (let i = 0; i < 9; i++) p.add(ball, i % 2 ? 0x6cb04a : 0x93c85a, { at: [.1 * (i % 2 ? 1 : -1), -.3 - i * .36, 0], turn: [0, i, i % 2 ? -.7 : .7], scale: [.15, .03, .08] }); });
    const splash = createSplash(THREE, scene, {}), fruit = createFruitPile(THREE, scene, { x: -.9, z: 3.1, size: .9, sound });
    const hero = miko(set, { x: HOME[0], y: HOME[1], z: HOME[2], yaw: -.1, base: { wings: 1, hover: 1 } }), lu = lulu(set, { x: -3.4, z: 2, yaw: .8 }), ko = koko(set, { x: 2.9, z: 1.5, yaw: -.7 });
    let time = 0;
    /** Puts Koko on the end of the vine, which swings all the time. */
    const swing = () => .34 * Math.sin(time * 1.65);
    const ride = figure => { const a = swing(), k = figure.size, up = (GRIP - PELVIS) * k; Object.assign(figure.state, { x: HOOK[0] + Math.sin(a) * (ROPE + up), y: HOOK[1] - Math.cos(a) * (ROPE + up) - PELVIS * k, z: HOOK[2], yaw: .2, roll: a, hang: 1, walk: 0, joy: 0 }); };
    const glitter = () => sparkles.emit(hero.object.position, { amount: 4, spread: 1.2, speed: .3, size: .09, life: 1, tint: 0xdff0ff });
    return { cast: [hero, lu, ko], props: [tree, fruit, { update: dt => splash.update(dt), reset: () => splash.clear() }, createButterflies(THREE, scene, { x: 4.9, z: .2, sound })], reset() { time = 0; },
      idle(dt, acting) { time += dt; vine.rotation.z = swing(); if (!acting) ride(lu); },
      film: { parts: [
        [hero, part(hero).put(0, [.3, .5, 1.5], .1).on('spread', 1, 9).on('joy', 3, 6).on('look', 6.5, 9.5, .5).on('gaze', 6.5, 9.5, .6).put(10, [-2, 1.6, .8], 1.4).fly(10, 19.9, [[1.2, 2.3, .6], [3.6, 3.2, -1.6], [2.2, 4, -4.4], [-.8, 3.8, -3.8], [.4, 3, -1.2]])
          .put(20, [.2, 1.1, .9], -1.2).on('look', 21, 29, .5).on('gaze', 24, 29, -.7).put(30, [.2, 1.1, 1.2], -.1).on('wave', 31.5, 35).on('joy', 35.6, 38.6).on('talk', 30.6, 34).put(40, [.9, .9, 1.1], 1).on('look', 41, 49, .5).on('gaze', 42, 48, .8)
          .put(50, [-1.3, .8, 1.2], 1).go(50.3, 59.6, [2, 1.1, 1.3], { gait: 'hover', yaw: .5 }).on('hug', 51, 58, .7).on('look', 51, 59, .7).on('talk', 51, 54).put(60, [2, 2.6, -.8], -.5).on('gaze', 62, 69, -.5)],
        [lu, part(lu).put(0, [-1.4, 0, 1.3], 1).on('joy', 1.5, 6).on('look', 1, 10, .5).put(10, [-1.9, 0, .9], 2.2).on('look', 10, 20).put(20, [-1.5, 0, .9], .9).on('wave', 20.8, 25).on('talk', 21, 25).walk(25.4, 27.4, [-3.1, 0, -.6]).climb(27.5, 29.9, [-3.1, .9, -.7], -2.6).put(40, [-2.6, 0, .2], 1.2).put(50, [-.3, 0, -.7], .3).on('sad', 53, 59).put(60, [-1.5, 0, 1.6], .5).on('sit', 58, 72).on('hold', 61, 66).on('joy', 66.4, 69.6)],
        [ko, part(ko).put(0, [2.1, 0, 1.4], -.8).on('wave', 2, 6).on('look', 1, 10, .5).put(10, [2.4, 0, .9], -2.6).on('look', 10, 20).put(20, [2.9, 0, 1.5], -.7).put(40, [-1.5, 0, 2.3], 1.5).walk(40.4, 44.4, [2.3, 0, 2.6]).walk(44.6, 48.4, [-.9, 0, 1.9]).face(48.6, .9).on('talk', 48, 50).put(50, [-1.6, 0, 2.3], 1.2).on('sad', 52, 59).put(60, [.1, 0, 1.7], -.5).on('sit', 58, 72).on('reach', 62, 65).on('joy', 66, 69.6)],
      ], cues: [[1, 'flutter'], [3, 'cheer'], [10.5, 'flap'], [13, 'flap'], [16, 'flap'], [21, 'chatter'], [27.6, 'climb'], [31, 'chatter'], [36, 'cheer'], [40.6, 'chatter'], [50.6, 'flap'], [53, 'oops'], [61, 'fruit'], [66, 'cheer']], act(t, passed) { if (t >= 30 && t < 40) ride(lu); for (let k = 21; k < 40; k++) if (passed(k / 2)) glitter(); } },
      tap: { parts: [[hero, part(hero).fly(.2, 8.8, [[2.6, 1.9, .9], [4, 3.2, -1.6], [2, 3.9, -4.6], [-1.2, 3.6, -3.6], [-.6, 2, .2], HOME]).face(8.9, -.1)]], cues: [[0, 'chatter'], [.5, 'flap'], [3, 'flap'], [4.6, () => { splash.emit({ x: 2, y: -.1, z: -6.6 }, { amount: 26, speed: 4, spread: .9 }); sound('splash'); }], [6, 'flap'], [9.4, 'cheer']],
        act(t, passed) { ride(lu); ko.state.look = t > 1 && t < 8 ? .9 : 0; ko.state.sad = t > 9 ? 1 : 0; hero.state.joy = t > 9.2 && t < 10.9 ? 1 : 0; for (let k = 1; k < 17; k++) if (passed(k / 2)) glitter(); } } };
  },
});
