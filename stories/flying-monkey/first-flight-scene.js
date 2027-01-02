import { koko, lulu, miko } from './friends.js';
import { createFlock } from './birds.js';
import { addPeaks, addUndergrowth, createButterflies, createClimbTree, createLand, createWater, LIGHTS, rolling } from './land.js';
import { createStage } from './stage.js';
import { part } from './director.js';
import { distanceToPath, hash2 } from '../../core/terrain.js';

// Scene 4: the river valley with the tallest tree, in the morning. The top branch is at TOP.
const TREE = { x: -3, z: -2.4 }, HOME = [-.4, 0, 1.9], FOOT = [-3, 0, -1.15], UP = [-3, 5.3, -1.15], TOP = [-1.7, 5.3, -1.05];
const RIVER = [[-90, -18], [-40, -12], [-18, -9.5], [-4, -8.5], [9, -9.5], [24, -7], [50, -14], [90, -12]];
const height = (x, z) => { const d = distanceToPath(RIVER, x, z); return rolling(x, z) * Math.min(1, d / 10) - .7 * Math.max(0, 1 - d / 4); };
export const valleyGround = (x, z) => (Math.hypot(x - TREE.x, z - TREE.z) < .9 ? 9 : Math.max(0, height(x, z)));
export const FLIGHT_POSE = { position: [.8, 4, 10], target: [-.3, 2.5, -.5], orbitGround: valleyGround, lookUpLimit: 55, framing: { far: 190 } };
export const FLIGHT_CINEMATIC = Object.freeze({ duration: 17.5, fromPose: true, absolute: true, keys: [
  { t: 2.4, look: [-2.5, 2, -.6], angle: .35, distance: 6, height: .8 }, { t: 4.8, look: [-2.3, 5.4, -1.1], angle: .25, distance: 6, height: .7 },
  { t: 7.6, look: [0, 5, -1.4], angle: .05, distance: 8, height: .5 }, { t: 11, look: [.6, 4.2, -2], angle: 0, distance: 9.4, height: .9 }, { t: 14.4, look: [0, 2, .6], angle: 0, distance: 7, height: 1.2 }] });
const SHOTS = [
  { at: 0, look: [-.5, 1, 1.7], angle: .5, distance: 4.6, height: .7 }, { at: 10, look: [-.4, 1.4, 1.7], angle: -.2, distance: 5, height: .5 },
  { at: 20, look: [-2.6, 3.1, -1], angle: .5, distance: 7.2, height: .3 }, { at: 30, look: [-1.8, 6.3, -1], angle: .25, distance: 4.6, height: .5 },
  { at: 40, look: [-.1, 4.7, -1.2], angle: .1, distance: 7.6, height: .5 }, { at: 50, look: [0, 4.2, -3.2], angle: 0, distance: 8.4, height: .9 },
  { at: 60, look: [.5, 2.4, .4], angle: .05, distance: 7.2, height: .4 },
];
const LOOP = [[1.4, 4.1, .2], [4, 3.9, -2.4], [2.6, 4.6, -5.6], [-.2, 4.8, -5.4], [.1, 4.3, -2.6]];

export const createFirstFlightScene = ctx => createStage(ctx, {
  id: 'first-flight', pose: FLIGHT_POSE, light: LIGHTS.morning, shots: SHOTS, plan: FLIGHT_CINEMATIC, end: 16.6, shadow: { height: 2, half: 10 },
  build(set) {
    const { THREE, scene, sound, sparkles } = set, dry = (x, z) => distanceToPath(RIVER, x, z) > 4.4;
    createLand(THREE, scene, { time: 'morning', height, path: [[-20, 7], [-8, 4.4], [0, 3.4], [8, 5], [20, 9]], open: (x, z) => dry(x, z) && Math.hypot(x, z) > 2.4, trees: (x, z) => dry(x, z) && Math.hypot(x, z) > 14, tint: (x, z) => (Math.abs(distanceToPath(RIVER, x, z) - 3.6) < .8 ? 0xe2d6a8 : null), greenery: { from: 14, near: [[9.5, -4, 4.4], [-10, 1, 4.6], [11, 3, 4.8], [-6, -14.5, 5.6], [3, -15, 5.2], [11, -15, 6]] } });
    createWater(THREE, scene, { y: -.2, line: RIVER, width: 3.1, name: 'River water' });
    addPeaks(THREE, scene, [[-46, -70, 20, 25], [-20, -80, 18, 21], [12, -84, 24, 33], [42, -74, 19, 24], [66, -56, 14, 16]], { rock: 0x8aa3c0, shade: 0x768fb0 });
    const ring = (n, r, wide, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed, d = r + wide * hash2(i, seed); return [Math.sin(a) * d, Math.cos(a) * d, .6 + .5 * hash2(seed, i)]; }).filter(([x, z]) => dry(x, z));
    addUndergrowth(THREE, scene, { height, stones: [...ring(10, 7, 4, 2), [-7, -5, .8], [1, -4.7, .7], [6.4, -5.3, .9]], plants: [...ring(16, 6.6, 4, 3), [-4.8, -2.8, 1]], blooms: ring(30, 4.8, 6, 7).map(([x, z, s], i) => [x, z, s, [0xffffff, 0xff9ac0, 0xffd05a][i % 3]]), mushrooms: [[-4.4, -1.3, .5]] });
    const tree = createClimbTree(THREE, scene, { id: 'tree-tall', name: 'Tallest tree', ...TREE, roots: .8, hitY: 2.6, hitR: .9, sound,
      boughs: [[[[0, -.1, 0], [0, 1.4, 0], [.05, 3.4, 0], [0, 5.4, -.05], [.05, 7.6, -.2], [0, 9.6, -.3]], [.8, .58, .5, .44, .34, .14]], [[[0, 4.85, .1], [0, 5.05, .7], [.25, 5.1, 1.2], [1.3, 5.12, 1.35], [2, 5.2, 1.3]], [.27, .22, .2, .17, .07]], [[[0, 6.6, 0], [-1.3, 7.4, .2], [-2.2, 8, .2]], [.26, .18, .08]], [[[0, 7, 0], [1.3, 8, 0], [2, 8.7, 0]], [.24, .16, .08]], [[[0, 3.9, 0], [-1, 4.5, -.3], [-1.7, 5, -.4]], [.2, .14, .06]]],
      crown: [[0, 10.2, -.3, 1.9], [-2.2, 8.6, .2, 1.45], [2.1, 9.1, 0, 1.5], [0, 8.9, -1.8, 1.5], [0, 9, 1.3, 1.3], [-1, 11.3, -.4, 1.35], [1, 11.4, -.1, 1.25], [-1.8, 5.3, -.5, .85], [-2.9, 8.1, -.5, 1]] });
    const hero = miko(set, { x: HOME[0], z: HOME[2], yaw: .15, base: { wings: 1 } }), lu = lulu(set, { x: 2.7, z: 2.6, yaw: -.6 }), ko = koko(set, { x: 4.2, z: 1.1, yaw: -.9 });
    const glitter = () => sparkles.emit(hero.object.position, { amount: 3, spread: 1.2, speed: .3, size: .09, life: 1, tint: 0xdff0ff });
    return { cast: [hero, lu, ko], props: [tree, createButterflies(THREE, scene, { x: -4.9, z: 1.6, sound }), createFlock(THREE, scene, { x: 3, y: 8, z: -9, radius: 5, size: 1.15, sound })],
      film: { parts: [
        [hero, part(hero).put(0, [-.6, 0, 1.7], .9).on(['sit', 'sleep'], -2, 4).on('reach', 5, 8.4).on('talk', 5.4, 7).put(10, [-.5, 0, 1.7], .2).on('gaze', 10.6, 13, 1.1).on('spread', 12, 19.6).on('gaze', 13.4, 15.6, -1.1).on('joy', 16, 19.5).on('look', 15.6, 16.6, .3)
          .put(20, FOOT, Math.PI).climb(20.4, 29.9, UP, Math.PI).put(30, UP, Math.PI / 2).walk(30.2, 32, TOP).face(32.4, .5).on('down', 33, 36).on('spread', 36.5, 40).put(40, TOP, 1).on('spread', 40, 43).on('down', 41, 42.4, .5).leap(43, 44, [-.4, 4.7, -.6], .7).fly(44, 49.9, [[1.1, 3.9, .1], [3.4, 4.4, -.9], [4.6, 5.2, -2.6]])
          .put(50, [5, 4.4, -3], -1.6).fly(50, 60, [[2.8, 3.8, -1.2], [.3, 4, -1.6], [-.3, 4.6, -4.4], [2, 4.7, -5.6], [4.4, 4.5, -3.6]]).put(60, [4.2, 3.6, -2], -1.4).fly(60, 65, [[1.8, 2.8, .4], [0, 2.1, .9]]).face(65.2, .2).on('hover', 64.4, 72, 1, .8).on('joy', 66, 69.6)],
        [lu, part(lu).put(20, [-1.4, 0, .7], 3.6).on('look', 20, 29.8).put(30, [2.7, 0, 2.6], -2.2).on('look', 30, 70).put(40, [1.6, 0, 1.4], -2.4).put(60, [-1.5, 0, 1.3], .8).on('joy', 61.5, 69)],
        [ko, part(ko).put(20, [-.3, 0, .1], 4.1).on('look', 20, 29.8).put(30, [4.2, 0, 1.1], -2.2).on('look', 30, 70).put(60, [2.2, 0, 1.4], -.7).on('joy', 62, 69.4)],
      ], cues: [[1, 'snore'], [5, 'chatter'], [12, 'flutter'], [16, 'cheer'], [20.6, 'climb'], [23.6, 'climb'], [26.6, 'climb'], [34, 'oops'], [36.5, 'flap'], [43, 'leap'], [44.3, 'flap'], [46.5, 'flap'], [50.5, 'flap'], [54, 'cheer'], [57, 'flap'], [61, 'flap'], [62, 'cheer'], [66.4, 'cheer']], act(t, passed) { if (t > 44 && t < 65) for (let k = 88; k < 130; k++) if (passed(k / 2)) glitter(); } },
      tap: { parts: [[hero, part(hero).walk(0, 1.5, FOOT).climb(1.6, 4.4, UP, Math.PI).walk(4.5, 5.3, TOP).on('spread', 5.2, 6.4).leap(6, 6.9, [-.5, 4.9, -.5], .6).fly(6.9, 14.4, [...LOOP, [.4, 1.9, 1.2]]).go(14.4, 15.6, HOME, { gait: 'hover', yaw: .15 })]],
        cues: [[1.6, 'climb'], [3, 'climb'], [6, 'leap'], [7.2, 'flap'], [9, 'flap'], [11, 'cheer'], [12.5, 'flap'], [15.6, 'chatter']], act(t, passed) { lu.state.look = ko.state.look = t > 2 && t < 14 ? .9 : 0; lu.state.joy = ko.state.joy = t > 8 && t < 14 ? 1 : 0; for (let k = 14; k < 29; k++) if (passed(k / 2)) glitter(); } } };
  },
});
