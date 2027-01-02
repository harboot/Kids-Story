import { lulu, miko } from './friends.js';
import { addLedge, addUndergrowth, createButterflies, createClimbTree, createLand, createWater, createWaterfall, LIGHTS, painted, rolling } from './land.js';
import { createStage } from './stage.js';
import { part } from './director.js';
import { addGroup } from '../../core/geometry.js';
import { createSplash } from '../../core/effects/splash.js';
import { distanceToPath, hash2 } from '../../core/terrain.js';
import { smooth } from '../../core/story-timeline.js';

// Scene 7: the orchard by the waterfall. A mango hangs over a flat stone: too high for short arms.
const HOME = [-.6, 0, 1.7], UNDER = [.25, 0, .75], STONE = { x: 1.45, z: .85, r: .55, top: .42 }, HANG = [1.15, 2.55, .85], LIE = [STONE.x, STONE.top + .2, STONE.z], TREE = { x: 2.7, z: -1.9 }, FACE = 1.5;
const BROOK = [[1.5, -11.5], [-1, -8.5], [-6, -6.8], [-13, -7.5], [-26, -5], [-60, -12]];
const cliff = (x, z) => smooth((-z - 12.5 - 1.2 * Math.sin(x * .4)) / 2.4) * 7.5 * (1 - .35 * smooth((Math.abs(x) - 16) / 30));
const height = (x, z) => { const d = distanceToPath(BROOK, x, z); return Math.max(cliff(x, z), rolling(x, z) * Math.min(1, d / 9) * (z < -8 ? 0 : 1)) - (z > -12.5 ? .6 * Math.max(0, 1 - d / 3) : 0); };
export const orchardGround = (x, z) => (Math.hypot(x - TREE.x, z - TREE.z) < .9 ? 8 : Math.max(0, height(x, z)));
export const MOUTH_POSE = { position: [-.2, 3.3, 8.8], target: [.3, 1.8, 0], orbitGround: orchardGround, lookUpLimit: 50, framing: { far: 190 } };
export const MOUTH_CINEMATIC = Object.freeze({ duration: 15.2, fromPose: true, absolute: true, keys: [
  { t: 2.4, look: [.6, 1.6, .9], angle: -.15, distance: 4.9, height: .4 }, { t: 5.5, look: [.8, 1.4, .9], angle: -.2, distance: 4.6, height: .5 }, { t: 9, look: [.9, .95, .9], angle: -.25, distance: 4, height: .5 }, { t: 12, look: [.5, 1.25, .8], angle: .25, distance: 3.9, height: .3 }] });
const SHOTS = [
  { at: 0, look: [.3, 1.7, .8], angle: -.1, distance: 6.2, height: .7 }, { at: 10, look: [.7, 1.65, .85], angle: -.2, distance: 4.4, height: .2 },
  { at: 20, look: [.9, 1.15, .9], angle: .1, distance: 4.7, height: .6 }, { at: 30, look: [.9, .9, .9], angle: -.25, distance: 3.9, height: .5 },
  { at: 40, look: [-1.9, .95, 1.2], angle: .2, distance: 4.5, height: .5 }, { at: 50, look: [0, 1.5, 1.6], angle: .1, distance: 3.3, height: .1 },
  { at: 60, look: [-.3, 1.5, 1.4], angle: -.1, distance: 4.8, height: .4 },
];

export const createStrangeMouthScene = ctx => createStage(ctx, {
  id: 'strange-mouth', pose: MOUTH_POSE, light: LIGHTS.morning, shots: SHOTS, plan: MOUTH_CINEMATIC, end: 14.4, shadow: { height: 1 },
  build(set) {
    const { THREE, scene, sound, sparkles } = set, dry = (x, z) => distanceToPath(BROOK, x, z) > 3.2 && cliff(x, z) < .2;
    createLand(THREE, scene, { time: 'morning', height, path: [[16, 9], [8, 5], [2, 3], [-3, 2.8], [-9, 5], [-18, 8]], open: (x, z) => dry(x, z) && Math.hypot(x, z) > 2, trees: (x, z) => (cliff(x, z) > 5 || dry(x, z)) && Math.hypot(x, z) > 14, tint: (x, z) => { const h = cliff(x, z); return h > .3 && h < 4.8 && z > -17 ? (hash2(x, z) > .5 ? 0xa99a84 : 0x93846f) : null; },
      greenery: { from: 14, count: 260, near: [[-7.5, -3.5, 4.4], [8, -5, 4.6], [-9.5, 4, 4.6], [10, 3, 4.6], [6.5, -9, 4.8]] } });
    createWater(THREE, scene, { y: -.16, line: BROOK, width: 2.1, name: 'Brook water' });
    createWater(THREE, scene, { y: -.13, round: [3.6, 2.4, 1.6, -10.4], name: 'Pool water' });
    const splash = createSplash(THREE, scene, {}), fall = createWaterfall(THREE, scene, { x: 1.6, z: -12.2, top: 7.4, wide: 2, sound, splash });
    const ring = (n, r, wide, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed, d = r + wide * hash2(i, seed); return [Math.sin(a) * d, Math.cos(a) * d, .6 + .5 * hash2(seed, i)]; }).filter(([x, z]) => dry(x, z));
    addUndergrowth(THREE, scene, { height, stones: [...ring(8, 6.4, 4, 4), [5, -10.4, 1.2], [-1.9, -11, 1.1], [4.3, -8.7, .7]], plants: [...ring(14, 6, 5, 5), [4.4, -2.2, 1], [-2.6, -5.2, .9]], blooms: ring(30, 4.6, 6, 2).map(([x, z, s], i) => [x, z, s, [0xff9ac0, 0xffffff, 0xffc83c, 0xc8a0f4][i % 4]]) });
    addLedge(THREE, scene, { x: STONE.x, z: STONE.z, r: STONE.r, top: STONE.top, name: 'Flat stone', color: [0xa8a296, 0xbab4a8, 0xcac4b6] });
    addLedge(THREE, scene, { x: -3.5, z: 1.2, r: .5, top: .42, name: 'Berry stone', color: [0xa8a296, 0xbab4a8, 0xcac4b6] });
    painted(THREE, scene, 'Berries on the stone', (p, ball) => { for (let i = 0; i < 9; i++) p.add(ball, i % 2 ? 0xe23c5a : 0x7a4ac8, { at: [-3.5 + .22 * Math.cos(i * 2.4), .5 + (i > 6 ? .12 : 0), 1.2 + .22 * Math.sin(i * 2.4)], scale: [.1, .1, .1] }); });
    const tree = createClimbTree(THREE, scene, { id: 'tree-orchard', name: 'Orchard tree', ...TREE, roots: .65, hitY: 1.8, sound,
      boughs: [[[[0, -.1, 0], [-.05, 1, 0], [.1, 2.2, 0], [0, 3.6, -.1]], [.6, .46, .38, .22]], [[[0, 1.9, 0], [-.5, 2.7, 1], [-1.1, 3.15, 2], [-1.6, 3.2, 2.9]], [.26, .2, .14, .06]], [[[0, 2.3, 0], [1.3, 3.2, .4]], [.24, .1]], [[[0, 2.5, 0], [-1.2, 3.6, -.7]], [.22, .1]]],
      crown: [[0, 4.5, -.2, 1.6], [1.5, 3.9, .5, 1.15], [-1.4, 4.2, -.8, 1.2], [-.5, 4.3, 1.2, 1.15], [-1.5, 3.9, 2.6, .8], [.3, 5.4, -.3, 1.15]], fruit: [[1.6, 2.9, 1], [.5, 3.1, 1.6], [-1.4, 3.05, -.1], [2.2, 3, .1]] });
    const mango = addGroup(THREE, scene, 'The mango', ...HANG), flesh = addGroup(THREE, mango, 'Mango body');
    painted(THREE, flesh, 'Mango skin', (p, ball) => { p.add(ball, (x, y) => (y > .35 ? 0xf2643a : y > -.3 ? 0xffb53a : 0xffd05c), { turn: [0, 0, .15], scale: [.23, .29, .21] }); p.add(ball, 0x6a4830, { at: [.02, .32, 0], scale: [.02, .1, .02] }); p.add(ball, 0x6aa848, { at: [.12, .36, 0], turn: [0, 0, -.4], scale: [.14, .025, .07] }); });
    const hero = miko(set, { x: HOME[0], z: HOME[2], yaw: .3, base: { wings: 1, shortArms: 1, shortLegs: 1 } }), lu = lulu(set, { x: -3, z: 3, yaw: .8 });
    /** Hanging, then from `drop` on falling to the stone; `slip` seconds when it jumps out of his hands; eaten bit by bit. */
    const place = (t, drop, slips, [from, to]) => {
      const k = Math.max(0, Math.min(1, (t - drop) / .55)), hop = slips.reduce((y, at) => y + (t > at && t < at + .8 ? .45 * Math.sin((t - at) / .8 * Math.PI) ** 2 : 0), 0), left = 1 - .55 * smooth((t - from) / (to - from));
      mango.position.set(HANG[0] + (LIE[0] - HANG[0]) * k, HANG[1] + (LIE[1] - HANG[1]) * k * k + hop - .1 * (1 - left), LIE[2]); flesh.rotation.set(0, 0, 1.35 * k + hop * 2); flesh.scale.setScalar(left);
    };
    const beaked = k => { hero.base = { beak: k }; }, home = () => place(0, 1, [], [2, 3]), puff = () => sparkles.emit({ x: hero.object.position.x, y: 1.35, z: hero.object.position.z + .3 }, { amount: 9, spread: .7, speed: .4, size: .09, life: 1, tint: 0xffd88a });
    home();
    return { cast: [hero, lu], props: [tree, fall, { update: dt => splash.update(dt), reset: () => splash.clear() }, createButterflies(THREE, scene, { x: -4.6, z: -1, sound })], reset() { beaked(0); home(); },
      film: { parts: [
        [hero, part(hero).put(0, [-3.4, .9, 2], 1.4).go(0, 4.4, [-1, .8, 1.6], { gait: 'hover' }).go(4.4, 5.8, [-.5, 0, 1.3], { gait: 'hover', yaw: 1.2 }).on('look', 6, 10, .7).on('joy', 7, 9.4, .7).put(10, UNDER, FACE).on('reach', 10.8, 19.9).on('look', 10.6, 19.9, .6).leap(13, 13.9, UNDER, .22).leap(15.4, 16.3, UNDER, .28).leap(17.6, 18.5, UNDER, .25)
          .put(20, UNDER, FACE).on('reach', 20, 22).on('look', 20, 22, .6).on('hold', 23.4, 29).on('down', 23.4, 29, .7).on('sad', 27.4, 29.8).put(30, [.18, 0, .8], FACE).on('peck', 30.8, 39.4, 1, .7).put(40, [-2.25, 0, 1.25], -Math.PI / 2).on('peck', 40.3, 43.6, 1, .6).on('peck', 44.6, 48.8, 1, .6)
          .put(50, [0, 0, 1.6], .15).on('gaze', 51, 53, .4).on('down', 52.6, 54.6, .4).put(60, [-.3, 0, 1.4], .1).on('talk', 60.6, 63.4).on('hug', 64, 69.5).on('look', 64, 66, .5).on('gaze', 66, 69, .6)],
        [lu, part(lu).put(0, [-3, 0, 3], .8).put(40, [-5, 0, .2], 1.2).put(60, [-2.1, 0, 1.3], 1.3).on('look', 61, 64, .3).on('hug', 64, 69)],
      ], cues: [[1, 'flap'], [6.4, 'chatter'], [13, 'leap'], [15.4, 'leap'], [17.6, 'leap'], [22.5, 'thud'], [24.8, 'oops'], [26.8, 'oops'], [31.4, 'fruit'], [34, 'fruit'], [37, 'fruit'], [41, 'fruit'], [45, 'fruit'], [52, 'sparkle'], [55, 'magic'], [60.7, 'tweet'], [62.4, 'tweet'], [65, 'oops']],
        act(t, passed) { place(t, 22, [24.8, 26.8], [31, 39]); const k = smooth((t - 52) / 6); beaked(k); hero.state.beak = k; for (let n = 104; n < 116; n++) if (passed(n / 2)) puff(); } },
      tap: { parts: [[hero, part(hero).walk(0, 1.3, UNDER).face(1.4, FACE).on('reach', 1.6, 4.4).on('look', 1.6, 4.4, .6).leap(2.1, 2.9, UNDER, .25).leap(3.2, 4, UNDER, .28).on(['hold', 'down'], 5, 7.4, .8).on('peck', 7.6, 10.4, 1, .6).face(10.8, .3).on('talk', 11.2, 12.4).walk(12.4, 13.7, HOME).face(13.8, .3)]], cues: [[2.1, 'leap'], [3.2, 'leap'], [4.6, 'thud'], [6, 'oops'], [8, 'fruit'], [9.3, 'fruit'], [10.7, 'magic'], [11.4, 'tweet']],
        act(t, passed) { place(t, 4.1, [6], [7.8, 10.4]); const k = Math.max(hero.base.beak, smooth((t - 10.3) / 1.2)); beaked(k); for (let n = 20; n < 24; n++) if (passed(n / 2)) puff(); 
          // The eaten mango shrinks away, and a new one grows on the branch.
          if (t > 11) { const back = smooth((t - 11.6) / 1.4), size = t < 12 ? .45 * (1 - .98 * smooth((t - 11) / .6)) : .01 + .99 * smooth((t - 13) / 1.2); mango.position.set(...LIE.map((v, i) => v + (HANG[i] - v) * back)); flesh.rotation.z = 1.35 * (1 - back); flesh.scale.setScalar(size); } } } };
  },
});
