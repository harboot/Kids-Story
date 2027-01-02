import { createBird } from './birds.js';
import { koko, lulu, miko } from './friends.js';
import { createGrove, groveCameraGround, TREES } from './grove.js';
import { createButterflies, LIGHTS, painted } from './land.js';
import { createStage } from './stage.js';
import { part } from './director.js';
import { CLIMB_CINEMATIC, TREE_PLAY_POSE } from './tree-play-scene.js';
import { CLIMB, climbPart, HOME } from './tree-play-watch.js';
import { hash2 } from '../../core/terrain.js';

// Scene 10: home again, with garlands for Miko's party. He uses the same branches as in scene 1.
export const PARTY_POSE = { ...TREE_PLAY_POSE, position: [-.2, 4, 9] };
const [a, b] = TREES, LEFT = [a.x, 0, -1.28], RIGHT = [b.x, 0, -1.28], A = [a.branchX, a.branchY, a.branchZ], B = [b.branchX, b.branchY, b.branchZ], A0 = [a.x, a.branchY, -1.28], B0 = [b.x, b.branchY, -1.28];
const SHOTS = [
  { at: 0, look: [-.4, 1.4, 1.5], angle: .12, distance: 6.6, height: 1.3 }, { at: 10, look: [0, 1.25, 1.7], angle: -.1, distance: 4.6, height: .6 },
  { at: 20, look: [-2.55, 2.5, -1.1], angle: .5, distance: 6, height: .5 }, { at: 30, look: [0, 3.9, -1.2], angle: 0, distance: 6.2, height: .55 },
  { at: 40, look: [.5, 4.1, -.6], angle: -.05, distance: 7.6, height: .3 }, { at: 50, look: [.2, 1, 2], angle: .12, distance: 5, height: .9 },
  { at: 60, look: [0, 1.5, 1.7], angle: 0, distance: 5.4, height: .6 },
];

export const createBeingMeScene = ctx => createStage(ctx, {
  id: 'being-me', pose: PARTY_POSE, light: LIGHTS.morning, shots: SHOTS, plan: CLIMB_CINEMATIC, end: CLIMB.end, shadow: { height: 2 },
  build(set) {
    const { THREE, scene, sound, sparkles } = set, grove = createGrove(THREE, scene, { sound });
    painted(THREE, scene, 'Garlands', (p, ball) => {
      const string = (from, to, sag, n, seed) => { for (let i = 0; i <= n; i++) { const u = i / n, x = from[0] + (to[0] - from[0]) * u, y = from[1] + (to[1] - from[1]) * u - sag * 4 * u * (1 - u), z = from[2] + (to[2] - from[2]) * u; p.add(ball, i % 2 ? 0x6cb04a : 0x8fce5a, { at: [x, y, z], turn: [i, 0, .4], scale: [.14, .05, .07] }); if (i % 2) for (let k = 0; k < 5; k++) { const t = k / 5 * Math.PI * 2; p.add(ball, [0xff7fa8, 0xffc83c, 0xffffff, 0xff8a4a, 0xa888f0][(i + seed) % 5], { at: [x + Math.cos(t) * .08, y - .08 + Math.sin(t) * .08, z + .07], turn: [0, 0, t], scale: [.07, .045, .035] }); } } };
      string([-2.9, 4.4, -2], [2.9, 4.4, -2], 1, 34, 0); string([-3.2, 3.6, -1.9], [-8.6, 3.4, -5.6], .7, 26, 2); string([3.2, 3.6, -1.9], [8.8, 3.2, -5], .7, 26, 3);
      // Petals on the grass and leaf plates with fruit for everyone.
      for (let i = 0; i < 90; i++) { const t = i * 2.39996, r = 1 + 5.4 * Math.sqrt(i / 90); p.add(ball, [0xff9ac0, 0xffd870, 0xffffff][i % 3], { at: [Math.cos(t) * r, .02, .6 + Math.sin(t) * r], turn: [0, t, 0], scale: [.06 + .03 * hash2(i, 1), .012, .04] }); }
      for (const [x, z] of [[-4.5, .9], [4.6, .8]]) { p.add(ball, 0x4f9a3e, { at: [x, .05, z], scale: [.62, .04, .42] }); for (let i = 0; i < 9; i++) p.add(ball, [0xffb53a, 0xf2643a, 0xffd84a][i % 3], { at: [x + .28 * Math.cos(i * 2.4) * (i < 7 ? 1 : .2), .18 + (i > 6 ? .22 : 0), z + .2 * Math.sin(i * 2.4)], turn: [0, i, .3], scale: [.15, .13, .13] }); }
    });
    const hero = miko(set, { x: HOME[0], z: HOME[2], yaw: .12 }), lu = lulu(set, { x: -3.6, z: 2.65, yaw: .48 }), ko = koko(set, { x: 3, z: 2.4, yaw: -.4 });
    const bird = createBird(THREE, scene, { id: 'big-bird', name: 'Big bird', kind: 'great', x: 7, y: 7, z: -11, size: 2.5, base: { fly: 1 }, sound, cue: 'call' });
    let sky = 0;
    const soar = () => { const t = sky * .28; Object.assign(bird.state, { x: 8 * Math.cos(t), y: 7.4 + .7 * Math.sin(t * 2), z: -12 - 4 * Math.sin(t), yaw: t + Math.PI, roll: .2, fly: 1 }); };
    const confetti = () => { for (const [x, tint] of [[-1.6, 0xff9ac0], [1.6, 0xffd870]]) sparkles.emit({ x, y: 2.6, z: 1 }, { amount: 22, spread: 1.6, speed: .9, size: .11, life: 1.8, tint }); };
    return { cast: [hero, lu, ko, bird], props: [...grove.trees, grove.mangoes, createButterflies(THREE, scene, { x: 4.9, y: 1.6, z: -.2, sound })], reset() { sky = 0; }, idle(dt) { sky += dt; soar(); },
      film: { parts: [
        [hero, part(hero).put(0, [-5.4, 0, 3], 1.4).walk(.2, 6, [-.5, 0, 1.7]).face(6.2, .2).on('wave', 6.6, 9.6).put(10, [0, 0, 1.5], .05).on(['talk', 'sad'], 10.4, 13, .8).on('hug', 13.6, 19.6).put(20, [-2.1, 0, -.1], 3.4).walk(20.4, 21.2, LEFT).climb(21.4, 28.8, A0, Math.PI)
          .put(30, A, 1.1).on('look', 30.4, 32, .4).leap(32.8, 33.9, B, .9).on('joy', 34.6, 39).put(40, B, -.3).on('wave', 41, 49).on('look', 40.4, 49.6, .5).put(50, [-.35, 0, 1.7], .2).on('sit', 50, 60).on('hold', 51, 55.6).on('joy', 56.4, 59.4, .6).put(60, [0, 0, 1.6], .05).on('talk', 60.6, 64).on('joy', 64.4, 69.4)],
        [lu, part(lu).put(0, [1, 0, 2], -1).on('wave', 1, 5).on('joy', 6, 9.6).put(10, [-1.15, 0, 1.8], 1.1).on('hug', 13.8, 19.4).put(20, [-4.3, 0, .6], 2.6).on('look', 20.5, 29).on('joy', 24, 28).put(30, [-.9, 0, .9], 2.9).on('look', 30, 39.9).on('joy', 34.6, 38.4).put(50, [-1.7, 0, 2.3], .6).on('sit', 50, 60).on('hold', 52, 57).put(60, [-1.5, 0, 2], .3).on('joy', 61, 69.2)],
        [ko, part(ko).put(0, [2.1, 0, 1.6], -1.1).on('joy', 2, 8).put(10, [1.15, 0, 1.8], -1.1).on('hug', 14.2, 19.6).put(20, [-1, 0, .5], -2.6).on('look', 20.5, 29).on('wave', 23, 27).put(30, [.9, 0, .9], 3.1).on('look', 30, 39.9).on('joy', 35, 39).put(50, [1.5, 0, 2.2], -.6).on('sit', 50, 60).on('hold', 51.4, 56.4).put(60, [1.5, 0, 2], -.3).on('joy', 61.6, 69.4)],
        [bird, part(bird).put(0, [9, 7, -15], -1.4).fly(0, 29, [[0, 8, -17], [-9, 8, -13], [0, 8, -11], [9, 8, -15]]).put(40, [-7.5, 5.6, -.4], 1.4).fly(40, 49.9, [[-3, 5.1, .5], [1, 5.5, .6], [6.5, 6.8, -.6]], { roll: .15 }).put(50, [9, 7, -15], -1.4).fly(50, 70, [[0, 7, -15], [-9, 8, -13]])],
      ], cues: [[1, 'chatter'], [6.6, 'cheer'], [10.6, 'chatter'], [14, 'cheer'], [21.4, 'climb'], [24, 'climb'], [32.8, 'leap'], [34.7, 'cheer'], [41.5, 'call'], [43, 'chatter'], [51, 'fruit'], [54, 'fruit'], [61, 'chatter'], [64.5, 'cheer'], [64.6, confetti], [67, confetti]] },
      tap: { parts: [[hero, climbPart(hero)]], cues: [[0, 'chatter'], [1.5, 'climb'], [CLIMB.leap, 'leap'], [6, 'call'], [CLIMB.down, 'climb'], [11.4, 'cheer'], [11.5, confetti]], act(t) { lu.state.look = t > 2 && t < 8 ? .8 : 0; ko.state.joy = t > 5.5 && t < 8.5 ? 1 : 0; lu.state.joy = t > 10.8 ? 1 : 0; } } };
  },
});
