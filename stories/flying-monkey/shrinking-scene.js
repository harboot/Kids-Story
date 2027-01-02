import { createFlock } from './birds.js';
import { koko, lulu, miko } from './friends.js';
import { addPeaks, addUndergrowth, createLand, createThing, LIGHTS, painted } from './land.js';
import { createStage } from './stage.js';
import { part } from './director.js';
import { addGroup } from '../../core/geometry.js';
import { hash2, waves } from '../../core/terrain.js';
import { smooth } from '../../core/story-timeline.js';

// Scene 6: a flower meadow on a mountain top, above a sea of clouds.
const HOME = [0, .6, 1.5], BUSH = [2.9, 0, .6], NEST = [-2.9, .62, -.3], RIM = 9.5, BELOW = -8.5;
const height = (x, z) => { const r = Math.hypot(x, z) + 1.3 * Math.sin(Math.atan2(x, z) * 3), k = smooth((r - RIM) / 10); return BELOW * k + k * 1.6 * waves(x, z, 1.5); };
export const peakGround = (x, z) => Math.max(0, height(x, z));
export const SHRINK_POSE = { position: [.3, 3.5, 9.2], target: [0, 1.9, -.2], orbitGround: peakGround, lookUpLimit: 50, framing: { far: 190 } };
export const SHRINK_CINEMATIC = Object.freeze({ duration: 14.4, fromPose: true, absolute: true, keys: [
  { t: 2.6, look: [1.5, 2.6, -.6], angle: 0, distance: 8, height: .5 }, { t: 6, look: [0, 3.4, -2.6], angle: 0, distance: 9.4, height: .7 }, { t: 9, look: [0, 1.8, 1.4], angle: 0, distance: 4.2, height: .1 }, { t: 12, look: [0, 1.6, 1.4], angle: .15, distance: 4.4, height: .2 }] });
const SHOTS = [
  { at: 0, look: [.2, 3.4, -2.4], angle: 0, distance: 8.6, height: .4 }, { at: 10, look: [.2, 1.6, .4], angle: .05, distance: 7, height: .8 },
  { at: 20, look: [0, 1.7, 1.3], angle: -.2, distance: 4.3, height: .1 }, { at: 30, look: [0, 1.75, 1.3], angle: .2, distance: 3.7, height: .15 },
  { at: 40, look: [0, 1.25, 1.3], angle: -.15, distance: 4, height: .1 }, { at: 50, look: [-.5, 1.6, 1.1], angle: .1, distance: 5.2, height: .3 },
  { at: 60, look: [.2, 2.5, -.4], angle: 0, distance: 7.6, height: .1 },
];

export const createShrinkingScene = ctx => createStage(ctx, {
  id: 'shrinking', pose: SHRINK_POSE, light: LIGHTS.noon, shots: SHOTS, plan: SHRINK_CINEMATIC, end: 13.6, shadow: { height: 1 },
  build(set) {
    const { THREE, scene, sound, sparkles } = set;
    createLand(THREE, scene, { time: 'noon', height, clouds: 7, cloudY: 20, open: (x, z) => { const r = Math.hypot(x, z); return r > 2 && r < RIM - .4; }, trees: (x, z) => Math.hypot(x, z) > 21, tint: (x, z, r) => (height(x, z) < -.7 && height(x, z) > BELOW * .85 ? (hash2(x, z) > .5 ? 0x9ba3ae : 0x878f9c) : null), greenery: { from: 22, to: 60, count: 200, pines: .75, poplars: 0, hills: false } });
    addPeaks(THREE, scene, [[-36, -46, 15, 29], [-16, -64, 18, 35], [13, -58, 14, 27], [36, -50, 17, 33], [58, -20, 15, 27], [-58, -14, 16, 29], [-48, 30, 15, 24], [50, 30, 16, 26], [10, 62, 18, 24], [-18, 58, 14, 20]], { base: -12, rock: 0x8d9fc0, shade: 0x7789ac });
    painted(THREE, scene, 'Cloud sea', (p, ball) => { for (let i = 0; i < 190; i++) { const a = i * 2.39996, r = 17 + 52 * Math.sqrt(i / 190), s = 2.4 + 2.6 * hash2(i, 3); p.add(ball, (x, y) => (y > .1 ? 0xffffff : 0xdfeaf6), { at: [Math.cos(a) * r, -4.6 + .9 * hash2(i, 5), Math.sin(a) * r], turn: [0, a, 0], scale: [s * 1.25, s * .5, s] }); } });
    const ring = (n, r, wide, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed, d = r + wide * hash2(i, seed); return [Math.sin(a) * d, Math.cos(a) * d, .5 + .4 * hash2(seed, i)]; });
    addUndergrowth(THREE, scene, { time: 'noon', stones: [...ring(8, 6.4, 1.6, 4), [-3.9, -3.9, 1.1], [3.7, -4.2, .9], [5.4, -2.4, .6]], plants: ring(6, 6, 1.6, 8), blooms: ring(48, 3.3, 4.4, 2).map(([x, z, s], i) => [x, z, s, [0xffd24a, 0xffffff, 0xff9ac0, 0x9ab8ff][i % 4]]) });
    // A nest on a stone, where he sleeps now, and the berry bush where he has breakfast.
    painted(THREE, scene, 'Nest', (p, ball) => { p.add(ball, 0xa39c92, { at: [NEST[0], .16, NEST[2]], scale: [1, .46, .85] }); for (let i = 0; i < 34; i++) { const a = i * .74, r = .72 + .1 * hash2(i, 2); p.add(ball, [0xb98a50, 0x9a6e3c, 0xd2a868][i % 3], { at: [NEST[0] + Math.cos(a) * r, .62 + .2 * hash2(i, 1), NEST[2] + Math.sin(a) * r], turn: [0, -a + Math.PI / 2, .2 * Math.sin(i)], scale: [.05, .05, .34] }); } p.add(ball, 0xcfa464, { at: [NEST[0], .58, NEST[2]], scale: [.72, .1, .72] }); });
    const berries = addGroup(THREE, scene, 'Berry bush', ...BUSH), leaves = addGroup(THREE, berries, 'Berry leaves');
    painted(THREE, leaves, 'Bush leaves', (p, ball) => { for (const [x, y, z, r] of [[0, .55, 0, .62], [.5, .42, .1, .44], [-.5, .42, .1, .44], [0, .4, .42, .42], [.1, .95, -.05, .42]]) p.add(ball, (px, py) => (py < -.2 ? 0x3f7a3c : py < .4 ? 0x5a9c46 : 0x86bd58), { at: [x, y, z], turn: [x, y, z], scale: [r, r * .85, r] }); for (let i = 0; i < 20; i++) { const a = i * 2.4, up = -.1 + .9 * hash2(i, 3), r = .72 * Math.sqrt(1 - up * up * .6); p.add(ball, i % 3 ? 0xe23c5a : 0xff6a7c, { at: [Math.cos(a) * r, .55 + up * .55, Math.sin(a) * r + .08], scale: [.085, .09, .085] }); } });
    const bush = createThing(THREE, { id: 'thing-berries', name: 'Berry bush', object: berries, radius: .9, y: .6, cue: 'leaves', sound, move: (w, t) => { leaves.rotation.z = .07 * w * Math.sin(t * 7); } });
    const puff = addGroup(THREE, scene, 'Little cloud', 6.4, 2.1, -4.6), soft = addGroup(THREE, puff, 'Cloud puff');
    painted(THREE, soft, 'Cloud fluff', (p, ball) => { for (const [x, y, z, r] of [[0, 0, 0, .8], [.8, -.1, 0, .6], [-.8, -.1, 0, .6], [.35, .4, 0, .55], [-.3, .35, .1, .5]]) p.add(ball, (px, py) => (py < -.3 ? 0xdfeaf6 : 0xffffff), { at: [x, y, z], scale: [r, r * .8, r * .8] }); });
    const cloud = createThing(THREE, { id: 'thing-cloud', name: 'Little cloud', object: puff, radius: 1.3, y: 0, cue: 'sparkle', sound, move: (w, t) => { soft.position.set(.3 * Math.sin(t * .5), .18 * Math.sin(t * .8) + .3 * w * Math.sin(t * 5) ** 2, 0); soft.scale.setScalar(1 + .12 * w); } });
    const hero = miko(set, { x: HOME[0], y: HOME[1], z: HOME[2], yaw: .05, base: { wings: 1, hover: 1, shortArms: .3, shortLegs: .3 } }), lu = lulu(set, { x: -2.9, z: 2.6, yaw: .7 }), ko = koko(set, { x: 3, z: 2.7, yaw: -.7 });
    const limbs = (arms, legs) => { hero.base = { shortArms: arms, shortLegs: legs }; };
    const glitter = y => sparkles.emit({ x: hero.object.position.x, y: hero.object.position.y + y, z: hero.object.position.z + .2 }, { amount: 7, spread: 1, speed: .35, size: .09, life: 1.1, tint: 0xe2c8ff });
    return { cast: [hero, lu, ko], props: [bush, cloud, createFlock(THREE, scene, { x: 0, y: 5.6, z: -7, radius: 6, size: 1.15, sound })], reset() { limbs(.3, .3); },
      film: { parts: [
        [hero, part(hero).put(0, [-4.6, 3, -3], 1.4).fly(0, 10, [[-1.4, 3.2, -1], [2.2, 3.2, -1.8], [3.4, 3.8, -5], [0, 4, -6], [-2.6, 3.6, -3.4]]).put(10, [-.6, 1.4, .6], 1.4).go(10.2, 12.4, [1.7, .3, .9], { gait: 'hover', yaw: 1.6 }).on('down', 12.6, 15, .8).on('joy', 15, 16).go(16, 19, [NEST[0], NEST[1], NEST[2]], { gait: 'hover', yaw: .7 }).on(['sit', 'sleep'], 18.8, 20.4)
          .put(20, HOME, -.1).on('hug', 21, 24, .5).on('look', 24, 28, .4).put(30, HOME, .1).on('gaze', 31, 34, .5).put(40, HOME, 0).on('gaze', 44, 48, -.5).put(50, [.4, .6, 1.3], -.5).on(['hold', 'down'], 52, 56, .8).face(56, 0).on('joy', 57.4, 59.8)
          .put(60, [.4, .6, 1.3], 0).on('wave', 60.5, 63).on('talk', 60.5, 62.5).fly(63.6, 70, [[1.6, 1.9, .6], [3.4, 3.2, -2], [3, 4.6, -7]])],
        [lu, part(lu).put(20, [-2.9, 0, 2.6], .7).put(50, [-3.4, 0, 1.9], 1.2).walk(50.2, 51.8, [-1.7, 0, 1.3]).on('reach', 52, 57).on('talk', 52, 56).put(60, [-1.5, 0, 1], .8).on('sad', 61, 69).on('look', 63, 69.6, .8)],
        [ko, part(ko).put(50, [-.75, 0, -.5], .5).on('look', 51, 58, .4).on('sad', 55, 59.8).put(60, [1.6, 0, 1.7], -.7).on('sad', 61, 69).on('look', 63, 69.6, .8)],
      ], cues: [[.5, 'flap'], [3, 'tweet'], [6, 'flap'], [12.8, 'fruit'], [16.4, 'flap'], [19, 'snore'], [32, 'sparkle'], [35, 'sparkle'], [42, 'sparkle'], [45, 'sparkle'], [52, 'chatter'], [55, 'oops'], [57.6, 'cheer'], [60.6, 'chatter'], [64, 'flap'], [67, 'flap']],
        act(t, passed) { const k = (a, b) => smooth((t - a) / (b - a)), arms = k(31, 38), legs = k(41, 48); limbs(arms, legs); Object.assign(hero.state, { shortArms: arms, shortLegs: legs }); for (let n = 62; n < 76; n += 2) if (passed(n / 2)) glitter(1.3); for (let n = 82; n < 96; n += 2) if (passed(n / 2)) glitter(.4); } },
      tap: { parts: [[hero, part(hero).fly(.2, 7.4, [[2, 2.2, .2], [3.2, 3.4, -3], [0, 4, -5.4], [-3, 3.4, -3], [-1.6, 1.9, .4], HOME]).face(7.5, .05).on('hold', 11.2, 13, .7).on('joy', 12, 13.2, .6)]], cues: [[0, 'chatter'], [.5, 'flap'], [3, 'tweet'], [5, 'flap'], [8.2, 'sparkle'], [9.6, 'sparkle'], [12, 'cheer']],
        act(t, passed) { const k = Math.max(hero.base.shortArms, .3 + .7 * smooth((t - 8) / 2.6)); limbs(k, k); for (let n = 16; n < 22; n++) if (passed(n / 2)) glitter(.9); lu.state.look = ko.state.look = t > 1 && t < 7 ? .9 : 0; lu.state.sad = ko.state.sad = t > 9 ? 1 : 0; } } };
  },
});
