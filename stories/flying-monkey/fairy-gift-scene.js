import { HIMSELF } from './characters.js';
import { createFairy } from './fairy.js';
import { miko } from './friends.js';
import { addPeaks, addUndergrowth, createButterflies, createClimbTree, createFireflies, createFrog, createLand, LIGHTS, rolling } from './land.js';
import { createStage } from './stage.js';
import { part } from './director.js';
import { hash2 } from '../../core/terrain.js';

// Scene 3: the flower meadow with the sleeping tree, under a full moon. Miko sleeps on a bed of leaves.
const BED = [.2, .1, .5], TREE = { x: -.4, z: -2.1 }, YAW = -.5, HOVER = [2.3, .95, 1.1];
export const nightGround = (x, z) => (Math.hypot(x - TREE.x, z - TREE.z) < 1.1 ? 7 : rolling(x, z));
export const GIFT_POSE = { position: [1.8, 3.1, 8.6], target: [.5, 1.5, .1], orbitGround: nightGround, lookUpLimit: 50, framing: { far: 190 } };
export const GIFT_CINEMATIC = Object.freeze({ duration: 12.6, fromPose: true, absolute: true, keys: [
  { t: 2.4, look: [1.3, 1.5, .8], angle: .25, distance: 5, height: .5 }, { t: 5.4, look: [.6, 1.3, .6], angle: .5, distance: 4.6, height: .6 },
  { t: 8.4, look: [.2, 1.2, .4], angle: .8, distance: 4.5, height: .7 }, { t: 10.6, look: [.8, 1.5, .5], angle: .4, distance: 5.4, height: .8 }] });
const SHOTS = [
  { at: 0, look: [.3, 1.3, .8], angle: .25, distance: 5.8, height: 1 }, { at: 10, look: [.2, 1.1, .5], angle: -.15, distance: 4, height: .4 },
  { at: 20, look: [1.4, 1.7, .6], angle: .12, distance: 5.6, height: .5 }, { at: 30, look: [1.05, 1.45, .7], angle: .1, distance: 4.6, height: .3 },
  { at: 40, look: [.9, 1.5, .5], angle: .3, distance: 5, height: .6 }, { at: 50, look: [.1, 1.15, .3], angle: .95, distance: 4.6, height: .5 },
  { at: 60, look: [1, 1.7, .4], angle: .3, distance: 5.8, height: .5 },
];

export const createFairyGiftScene = ctx => createStage(ctx, {
  id: 'fairy-gift', pose: GIFT_POSE, light: LIGHTS.night, shots: SHOTS, plan: GIFT_CINEMATIC, end: 12, shadow: { half: 8 },
  build(set) {
    const { THREE, scene, sound, sparkles } = set, ring = (n, r, wide, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed, d = r + wide * hash2(i, seed); return [Math.sin(a) * d, Math.cos(a) * d, .6 + .5 * hash2(seed, i)]; });
    createLand(THREE, scene, { time: 'night', open: (x, z) => Math.hypot(x, z) > 2, trees: (x, z) => Math.hypot(x, z) > 15, greenery: { from: 15, pines: .35, near: [[-9, -5, 5.4], [9.4, -6, 5.6], [-10.5, 4, 4.8], [11, 3.5, 5], [-4.5, -12, 6], [5, -13, 6.2]] } });
    addPeaks(THREE, scene, [[-40, -74, 20, 26], [-14, -84, 17, 20], [24, -80, 22, 30], [54, -66, 16, 20]], { rock: 0x4c6698, shade: 0x40588a, snow: 0xc8d8fa });
    addUndergrowth(THREE, scene, { time: 'night', height: rolling, stones: ring(9, 7, 5, 4), plants: [...ring(14, 6.4, 5, 5), [-2.6, -2.2, 1], [1.9, -2.4, .9]], mushrooms: [[-2.1, -.6, .7], [-2.6, -.1, .5], [2.2, -1, .6], [4.2, .2, .5], [-3.9, 2, .5]],
      blooms: ring(70, 3.2, 8.5, 6).map(([x, z, s], i) => [x, z, s, [0xbfd0ff, 0xf0c4ff, 0xffffff, 0xa8e4f4][i % 4]]) });
    const tree = createClimbTree(THREE, scene, { id: 'tree-sleep', name: 'Sleeping tree', ...TREE, time: 'night', bark: 0x6f5a5c, old: 0x574650, roots: .85, hitY: 2.4, hitR: .9, sound,
      boughs: [[[[0, -.1, 0], [.05, 1, 0], [-.1, 2.3, -.05], [.1, 4, -.1], [0, 5.6, -.2]], [.85, .66, .55, .46, .25]], [[[0, 2.9, 0], [1.3, 3.9, .3], [2.6, 4.6, .5]], [.36, .24, .1]], [[[0, 3.2, 0], [-1.4, 4.1, .2], [-2.7, 4.7, .3]], [.36, .24, .1]], [[[0, 3.5, 0], [.2, 4.5, -1.5], [.3, 5.2, -2.3]], [.3, .2, .1]]],
      crown: [[0, 6, 0, 2], [2.1, 5.2, .5, 1.5], [-2.2, 5.3, .4, 1.55], [3.3, 4.8, .4, 1.05], [-3.4, 4.9, .2, 1.1], [.2, 5.4, -2, 1.5], [.4, 5.3, 1.6, 1.35], [-1, 7, -.5, 1.4], [1.1, 7.1, -.3, 1.35]], fruitColor: [0xfff0b0, 0xffe080], fruit: [[1.6, 3.95, 1.1], [-1.5, 4, 1.1], [2.9, 3.7, .7], [-3, 3.75, .7], [.3, 4, 2.1]] });
    addUndergrowth(THREE, scene, { time: 'night', plants: [[BED[0] - .9, BED[2] - .6, .6], [BED[0] + .9, BED[2] - .7, .6], [BED[0], BED[2] - 1, .7]] }).name = 'Leaf bed';
    const hero = miko(set, { x: BED[0], y: BED[1], z: BED[2], yaw: YAW, base: { ...HIMSELF, sit: 1, sleep: 1, down: .25 }, cue: 'snore' });
    const fairy = createFairy(THREE, scene, { x: HOVER[0], y: HOVER[1], z: HOVER[2], yaw: -1.5, size: .98, sound });
    const winged = on => { hero.base = { wings: on ? 1 : 0 }; };
    let clock = 0;
    /** A ring of stars round Miko, turning while she casts. */
    const stars = (t, [a, b]) => { if (t < a || t > b || t - clock < .09 && t >= clock) return; clock = t; for (const k of [0, 2.1, 4.2]) sparkles.emit({ x: BED[0] + Math.cos(t * 2.4 + k) * 1.1, y: .4 + 1.5 * (t - a) / (b - a), z: BED[2] + Math.sin(t * 2.4 + k) * 1.1 }, { amount: 2, spread: .2, speed: .3, size: .1, life: 1.2, tint: k ? 0xbfe0ff : 0xffe48a }); };
    const gift = () => { sound('magic'); sparkles.emit({ x: BED[0], y: 1.1, z: BED[2] - .2 }, { amount: 40, sphere: 1.5, size: .13, life: 1.4, tint: 0xe4f0ff }); };
    const route = part(fairy).put(0, [4.4, 3.2, -1.5], -1.2).fly(20.4, 27, [[3.6, 2.3, .4], [2.2, 1, 1]], { gait: 'open', yaw: -1.5 }).on('open', 21, 29).on('bow', 31, 34).on('talk', 31, 38).on('cast', 40.4, 50.4).on('open', 51.5, 59).on('bow', 60.4, 63).on('talk', 60.5, 64).fly(64.4, 70, [[3, 2.4, .2], [3.8, 4, -1.5]], { gait: 'open', yaw: -.9 });
    return { cast: [hero, fairy], props: [tree, createFireflies(THREE, scene, {}), createButterflies(THREE, scene, { x: -2.9, y: 1.4, z: 2.6, colors: [0xa8d8ff, 0xe0c0ff], sound }), createFrog(THREE, scene, { x: 3.9, z: 3, yaw: -.6, sound })],
      reset() { winged(false); clock = 0; },
      film: { parts: [
        [hero, part(hero).put(0, [3.4, 0, 2.2], -1.9).walk(.4, 4.2, BED).face(4.3, YAW).on('reach', 4.7, 6.1).on('talk', 4.8, 6).on('talk', 12, 17, .7).on('spread', 51.5, 59.5).on('spread', 61, 66, .7)],
        [fairy, { play: t => { route.play(t); fairy.state.show = t < 20 ? 0 : Math.min(1, (t - 20) / 1.6) * (1 - Math.max(0, Math.min(1, (t - 67) / 2))); } }],
      ], cues: [[5, 'chatter'], [8, 'snore'], [14, 'snore'], [20.2, 'sparkle'], [26, 'sparkle'], [40.4, 'magic'], [45, 'magic'], [51, () => { winged(true); gift(); }], [62, 'sparkle'], [66.5, 'sparkle']],
        act(t) { stars(t, [40.5, 50.5]); if (t < 6.6) Object.assign(hero.state, { sit: t > 4.9 ? 1 : 0, sleep: 0, down: 0 }); } },
      tap: { parts: [[fairy, part(fairy).fly(.3, 2.6, [[1.7, 1.2, 1.5]], { gait: 'open', yaw: -1.9 }).on('cast', 2.4, 7.6).fly(8.6, 11, [HOVER], { gait: 'open', yaw: -1.5 }).on('bow', 8, 10)], [hero, { play(t) { hero.idle(); hero.state.spread = t > 6 && t < 10.5 ? 1 : 0; } }]],
        cues: [[0, () => { winged(false); sound('sparkle'); }], [2.6, 'magic'], [5.6, () => { winged(true); gift(); }], [9, 'sparkle']], act(t) { stars(t, [2.6, 6]); } } };
  },
});
