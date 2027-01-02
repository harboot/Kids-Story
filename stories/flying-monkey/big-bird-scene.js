import { createBird } from './birds.js';
import { koko, lulu, miko } from './friends.js';
import { addLedge, addPeaks, addUndergrowth, createButterflies, createLand, createLeafPile, createWater, LIGHTS } from './land.js';
import { createStage } from './stage.js';
import { part } from './director.js';
import { hash2, waves } from '../../core/terrain.js';
import { smooth } from '../../core/story-timeline.js';

// Scene 2: a high meadow over the forest and the sea. The land falls away behind it.
const HOME = [-.3, 0, 2.2], ROCK = [-2.7, 1.2, -.9], FOOT = [-1.9, 0, .5], PILE = [1.1, .3, .2], EDGE = -9;
const height = (x, z) => { const down = smooth((EDGE - z - 1.4 * Math.sin(x * .25)) / 9), r = Math.hypot(x, z); return -7 * down + (1 - down) * smooth((r - 12) / 24) * 2.6 * waves(x, z, 1.2) + down * 1.2 * waves(x, z, 2) * smooth((-z - 16) / 6) - 2.4 * smooth((-z - 46) / 12); };
export const birdGround = (x, z) => (Math.hypot(x - ROCK[0], z - ROCK[2]) < 1.5 ? 1.4 : Math.max(0, height(x, z)));
export const BIRD_POSE = { position: [.4, 3.4, 9.6], target: [0, 1.7, -.4], orbitGround: birdGround, lookUpLimit: 50, framing: { far: 190 } };
export const JUMP_CINEMATIC = Object.freeze({ duration: 12.6, fromPose: true, absolute: true, keys: [
  { t: 2.6, look: [-2, 1.9, 0], angle: .25, distance: 5.4, height: .8 }, { t: 5, look: [-1.5, 2.2, -.3], angle: .1, distance: 5.2, height: .6 },
  { t: 7, look: [.8, 1.1, .3], angle: -.1, distance: 5, height: .9 }, { t: 9.6, look: [.3, 1.1, 1.2], angle: 0, distance: 5.6, height: 1.1 }] });
const SHOTS = [
  { at: 0, look: [.1, 1.3, 1.6], angle: .15, distance: 6.2, height: 1.4 },
  { at: 10, look: [0, 3, -3], angle: .12, distance: 8.6, height: -.4 },
  { at: 20, look: [-.2, 2.5, -1.5], angle: -.2, distance: 7.6, height: .1 },
  { at: 30, look: [-2.5, 2.5, -.8], angle: .3, distance: 5, height: .5 },
  { at: 40, look: [-.8, 1.9, -.2], angle: .05, distance: 6.2, height: .7 },
  { at: 50, look: [1.2, 1, .5], angle: -.1, distance: 4.9, height: .9 },
  { at: 60, look: [-2.1, 2.5, -1.3], angle: .35, distance: 5.4, height: .3 },
];

export const createBigBirdScene = ctx => createStage(ctx, {
  id: 'big-bird', pose: BIRD_POSE, light: LIGHTS.noon, shots: SHOTS, plan: JUMP_CINEMATIC, end: 12, shadow: { height: 1 },
  build(set) {
    const { THREE, scene, sound, sparkles } = set;
    createLand(THREE, scene, { time: 'noon', height, path: [[16, 10], [9, 6], [3, 3.4], [-1, 2.2], [-2, .8]], open: (x, z) => z > EDGE + 1 && Math.hypot(x - ROCK[0], z - ROCK[2]) > 1.5 && Math.hypot(x - PILE[0], z - PILE[2]) > 1.3, trees: (x, z) => z > -50 && (z < EDGE - 9 || (z > 6 || Math.abs(x) > 13) && z > EDGE + 2),
      tint: (x, z) => (z < EDGE + .5 && z > EDGE - 7.5 && height(x, z) < -.5 && height(x, z) > -6.3 ? (hash2(x, z) > .5 ? 0xa89c88 : 0x948874) : z < -47 ? 0xe8d8a4 : null),
      greenery: { from: 14, to: 60, count: 330, near: [[-10, 1.5, 5], [10.5, 2.5, 4.6], [-9, 8, 4.4], [9.5, 9, 4.6]] } });
    createWater(THREE, scene, { time: 'noon', y: -7.6, line: [[-140, -104], [0, -104], [140, -104]], width: 54, name: 'Sea' });
    addPeaks(THREE, scene, [[-46, -92, 13, 15], [-30, -98, 9, 9], [38, -95, 15, 18], [56, -88, 10, 11]], { rock: 0x86b0a0, shade: 0x6f9a90, snow: 0xa8ccb4, base: -8 });
    addLedge(THREE, scene, { x: ROCK[0], z: ROCK[2], r: 1.35, top: ROCK[1], name: 'Lookout rock' });
    addUndergrowth(THREE, scene, { time: 'noon', height, stones: [[-4.6, -2.6, .8], [3.9, -3.6, .9], [5.4, 1.2, .5], [-5.2, 2.2, .5], [6.6, -5, 1.1], [-7, -5, 1]], plants: [[4.3, -2.4, .9], [-4.9, -1, .9], [6.4, 3.4, .8], [-6.2, 4.2, .9]],
      blooms: Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 4.6 + 5 * hash2(i, 3); return [Math.sin(a) * r, Math.cos(a) * r, .7, [0xffffff, 0xffc24a, 0xff8fb8][i % 3]]; }).filter(([, z]) => z > EDGE + 1.5) });
    const pile = createLeafPile(THREE, scene, { x: PILE[0], z: PILE[2], sound });
    const hero = miko(set, { x: HOME[0], z: HOME[2], yaw: .15 }), lu = lulu(set, { x: -3.4, z: 2.9, yaw: .7 }), ko = koko(set, { x: 3.3, z: 2.5, yaw: -.6 });
    const bird = createBird(THREE, scene, { id: 'big-bird', name: 'Big bird', kind: 'great', x: 6, y: 6, z: -9, size: 2.5, base: { fly: 1 }, sound, cue: 'call' });
    let sky = 0;
    const soar = t => { const a = t * .3; Object.assign(bird.state, { x: 8 * Math.cos(a), y: 5.6 + .8 * Math.sin(a * 2), z: -10 - 4.5 * Math.sin(a), yaw: a + Math.PI, roll: .2, fly: 1 }); };
    const land = () => { pile.onTap(); sparkles.emit({ x: PILE[0], y: .5, z: PILE[2] }, { amount: 26, spread: 1, speed: 2, size: .13, life: 1.3, tint: 0xf0a040 }); sound('thud'); };
    const jump = part(hero).walk(0, 1.5, FOOT).leap(1.7, 2.6, ROCK, .6).face(2.8, .9).on('flap', 3, 5.1).leap(5.2, 6.3, PILE, 1).on('flap', 5.2, 6.1).on('sit', 6.3, 8.6).on('sad', 6.8, 8.6).face(6.5, .3).walk(8.8, 10.8, HOME).face(11, .15);
    return { cast: [hero, lu, ko, bird], props: [pile, createButterflies(THREE, scene, { x: 4.8, z: .2, sound })], reset() { sky = 0; }, idle(dt) { sky += dt; soar(sky); },
      film: { parts: [
        [hero, part(hero).put(0, [3.6, 0, 3.2], -1.4).walk(.4, 5, [-.1, 0, 1.7]).face(6, .2).on('joy', 6, 9).put(10, [-1, 0, .6], Math.PI - .3).on('look', 10.3, 20, .8).on('wave', 13, 17).put(20, [-1, 0, .6], 2.6).on('look', 20, 30, .9).on('joy', 24.5, 28.5)
          .put(30, ROCK, .5).on('look', 30.5, 32.5, .5).on('flap', 32, 39.6).put(40, ROCK, 1).on('flap', 40, 42.6).on('down', 42.7, 43.6, .5).leap(44, 45.1, PILE, 1.1).on('flap', 44, 45).on('sit', 45.2, 49.9).put(50, PILE, .2).on('sit', 50, 57).on('sad', 50.5, 56).face(57, .3).put(60, [ROCK[0], ROCK[1], ROCK[2]], .5).on('sit', 60, 70).on('look', 61, 68, .7).on('sad', 61, 66, .7).on('talk', 62, 65)],
        [lu, part(lu).put(0, [5.4, 0, 3.4], -1.4).walk(.9, 6, [1.3, 0, 1.9]).face(6.3, -.3).on('joy', 6.6, 9).put(10, [.4, 0, 1.2], 2.9).on('look', 10.4, 20).put(20, [.5, 0, 1.1], 2.8).on('look', 20, 30).on('joy', 25, 28).put(40, [.1, 0, -2], -1.1).on('look', 40, 44).put(50, [3.4, 0, .5], -1.7).walk(50.4, 52, [2.4, 0, .7]).on('joy', 52.4, 56).on('reach', 56.5, 59.6).put(60, [-.9, 0, .3], -2.2).on('look', 60, 70, .5)],
        [ko, part(ko).put(0, [6.9, 0, 3.5], -1.4).walk(1.3, 6.8, [2.1, 0, 1.0]).face(7, -.5).on('wave', 7, 9.8).put(10, [2.5, 0, 1.2], 3.2).on('look', 10.4, 20).put(20, [2.4, 0, -.9], 2.9).on('look', 20, 30).put(40, [2.9, 0, -.9], -1.5).on('look', 40, 44).put(50, [.15, 0, -1.1], .6).on('joy', 52, 56).put(60, [3.3, 0, 2.5], -2)],
        [bird, part(bird).put(0, [9, 6, -14], -1.4).fly(0, 10, [[2, 6.2, -15], [-8, 7, -13]]).put(10, [-9, 5, -9], 1.4).fly(10, 19.9, [[-4, 4.2, -5.5], [1.5, 4.4, -4.6], [7, 5.6, -8]]).put(20, [6, 5, -7], -1.6).fly(20, 29.9, [[1, 4.2, -5], [-4, 5, -6.5], [-1, 6, -10], [4, 5.4, -8]]).put(30, [9, 6, -14], -1.4).fly(30, 50, [[0, 7, -16], [-9, 7, -12], [0, 7, -9], [9, 7, -14]]).fly(50.1, 59.9, [[0, 7, -16], [-9, 7, -12]]).put(60, [1, 5.2, -8], -1.4).fly(60, 70, [[-4, 6, -9], [-10, 8, -14]])],
      ], cues: [[1, 'chatter'], [10.5, 'call'], [12, 'flap'], [20.5, 'flap'], [26, 'call'], [32, 'flap'], [36, 'flap'], [40.2, 'flap'], [44, 'leap'], [45.1, land], [52.4, 'cheer'], [56.5, 'leaves'], [62, 'oops']] },
      tap: { parts: [[hero, jump]], cues: [[1.7, 'leap'], [3.1, 'flap'], [5.2, 'leap'], [6.3, land], [7, 'oops'], [11, 'chatter']], act(t) { lu.state.look = ko.state.look = t > 2 && t < 5.5 ? .8 : 0; lu.state.joy = ko.state.joy = t > 6.6 && t < 9 ? 1 : 0; } } };
  },
});
