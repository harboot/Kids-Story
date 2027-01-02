import { BIRDISH, HIMSELF } from './characters.js';
import { createFairy } from './fairy.js';
import { miko } from './friends.js';
import { addPeaks, addUndergrowth, createButterflies, createFireflies, createLand, createThing, LIGHTS, painted, rolling } from './land.js';
import { createStage } from './stage.js';
import { part } from './director.js';
import { addGroup } from '../../core/geometry.js';
import { hash2 } from '../../core/terrain.js';
import { smooth } from '../../core/story-timeline.js';

// Scene 9: the old stone ring among glowing flowers, just before sunrise.
const HOME = [-.6, 0, .9], HOVER = [1.6, .85, 1], YAW = .75, RING = 4.9;
export const ringGround = (x, z) => (z < 2 && Math.abs(Math.hypot(x, z) - RING) < .8 ? 2.6 : rolling(x, z));
export const CHANCE_POSE = { position: [.4, 3.4, 9], target: [.3, 1.5, .2], orbitGround: ringGround, lookUpLimit: 50, framing: { far: 190 } };
export const CHANCE_CINEMATIC = Object.freeze({ duration: 14.4, fromPose: true, absolute: true, keys: [
  { t: 2.4, look: [.5, 1.35, .9], angle: -.15, distance: 5.2, height: .6 }, { t: 5.6, look: [0, 1.25, .9], angle: -.05, distance: 4.5, height: .5 }, { t: 9, look: [-.3, 1.3, .9], angle: .15, distance: 4.4, height: .4 }, { t: 12, look: [.1, 1.4, .8], angle: .1, distance: 5.2, height: .6 }] });
const SHOTS = [
  { at: 0, look: [.3, 1.6, .5], angle: -.1, distance: 6.6, height: .9 }, { at: 10, look: [.1, 1.3, .9], angle: -.3, distance: 4.7, height: .4 },
  { at: 20, look: [.7, 1.5, .9], angle: .12, distance: 4.6, height: .3 }, { at: 30, look: [-.4, 1.15, .9], angle: .2, distance: 3.9, height: .2 },
  { at: 40, look: [.3, 1.5, .7], angle: 0, distance: 5.6, height: .7 }, { at: 50, look: [-.5, 1.2, .9], angle: .15, distance: 4.1, height: .3 },
  { at: 60, look: [.4, 1.5, .8], angle: -.08, distance: 5.6, height: .5 },
];

export const createSecondChanceScene = ctx => createStage(ctx, {
  id: 'second-chance', pose: CHANCE_POSE, light: LIGHTS.dusk, shots: SHOTS, plan: CHANCE_CINEMATIC, end: 13.6, shadow: { height: 1 },
  build(set) {
    const { THREE, scene, sound, sparkles } = set, spread = (n, r, wide, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed, d = r + wide * hash2(i, seed); return [Math.sin(a) * d, Math.cos(a) * d, .6 + .5 * hash2(seed, i)]; });
    createLand(THREE, scene, { time: 'dusk', path: [[-16, 10], [-8, 6.6], [-3, 3.6], [-.6, 1.4]], tint: (x, z, r) => (r < 2.7 ? (hash2(x, z) > .5 ? 0xb9ab96 : 0xaa9c8a) : null), open: (x, z) => Math.abs(Math.hypot(x, z) - RING) > 1 && Math.hypot(x, z) > 2.8, trees: (x, z) => Math.hypot(x, z) > 15, greenery: { from: 15, pines: .35, near: [[-10, -5, 5.2], [10.4, -6, 5.4], [-11, 4, 4.8], [11.5, 3.5, 5], [-4.5, -13, 6], [5, -14, 6.2]] } });
    addPeaks(THREE, scene, [[-42, -74, 20, 24], [-16, -84, 18, 19], [20, -80, 22, 27], [50, -66, 16, 18]], { rock: 0x9a88b0, shade: 0x86789e, snow: 0xffe0cc });
    // The ring: standing stones with moss, two of them with a stone across.
    painted(THREE, scene, 'Stone ring', (p, ball) => {
      const block = new THREE.BoxGeometry(1, 1, 1, 2, 4, 2);
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * .46, x = Math.sin(a) * RING, z = Math.cos(a) * RING, h = 1.7 + .7 * hash2(i, 2) + (i === 4 || i === 5 ? .3 : 0), tall = i === 4 || i === 5 ? 2.5 : h; p.add(block, (px, py) => (py > .3 && hash2(i, Math.round(px * 3)) > .4 ? 0x8aa462 : hash2(Math.round(py * 7), i) > .5 ? 0xa59aa2 : 0x94899a), { at: [x, tall / 2 - .1, z], turn: [0, a, .04 * Math.sin(i * 3)], scale: [.75, tall, .5] }); for (let k = 0; k < 4; k++) p.add(ball, 0x7f9a5a, { at: [x + .5 * Math.cos(k * 1.7), .1, z + .45 * Math.sin(k * 1.7)], scale: [.26, .15, .22] }); }
      const a = Math.PI + .23; p.add(block, 0x9c91a0, { at: [Math.sin(a) * RING, 2.6, Math.cos(a) * RING], turn: [0, a, 0], scale: [3.1, .42, .62] });
      for (let i = 0; i < 12; i++) { const b = i / 12 * Math.PI * 2; p.add(ball, 0xcabba6, { at: [Math.sin(b) * 2.75, .03, Math.cos(b) * 2.75], turn: [0, b, 0], scale: [.4, .09, .25] }); }
    });
    const bed = (parent, list) => painted(THREE, parent, 'Glowing petals', (p, ball) => { for (const [x, z, s, c] of list) { p.add(ball, 0x6c9450, { at: [x, .2 * s, z], scale: [.025, .24 * s, .025] }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; p.add(ball, c, { at: [x + Math.sin(a) * .12 * s, .46 * s, z + Math.cos(a) * .12 * s], turn: [.8, a, 0], scale: [.065 * s, .15 * s, .03 * s] }); } p.add(ball, 0xfff2b0, { at: [x, .48 * s, z], scale: [.06 * s, .05 * s, .06 * s] }); } }, { emissive: 0x6a4a70 });
    bed(scene, spread(44, 3.1, 1, 2).map(([x, z, s], i) => [x, z, s, [0xffc0e4, 0xc8b4ff, 0xa8e8ff][i % 3]]));
    const patch = addGroup(THREE, scene, 'Glowing flowers', 3.5, 0, 2.6), heads = addGroup(THREE, patch, 'Flower heads'); bed(heads, [[0, 0, 1.5, 0xffb0dc], [.45, .15, 1.15, 0xbca8ff], [-.4, .2, 1.2, 0x9ce4ff], [.1, .5, .95, 0xffd0a0], [-.2, -.4, 1.1, 0xc8b4ff]]);
    const flowers = createThing(THREE, { id: 'thing-flowers', name: 'Glowing flowers', object: patch, radius: .8, y: .5, cue: 'sparkle', sound, move: (w, t) => { heads.rotation.z = .04 * Math.sin(t) + .12 * w * Math.sin(t * 6); heads.scale.setScalar(1 + .12 * w); } });
    addUndergrowth(THREE, scene, { time: 'dusk', height: rolling, stones: spread(9, 7.4, 5, 4), plants: spread(18, 6.6, 5, 5), mushrooms: [[-3.9, 1.6, .6], [-4.3, 2, .45], [3.9, 1, .5]], blooms: spread(50, 6, 6, 6).map(([x, z, s], i) => [x, z, s, [0xffc8a0, 0xffe0f0, 0xffffff][i % 3]]) });
    const hero = miko(set, { x: HOME[0], z: HOME[2], yaw: YAW, base: BIRDISH }), fairy = createFairy(THREE, scene, { x: HOVER[0], y: HOVER[1], z: HOVER[2], yaw: -1.4, size: .98, sound });
    let clock = 0;
    const stars = (t, [a, b]) => { if (t < a || t > b || t - clock < .09 && t >= clock) return; clock = t; for (const k of [0, 2.1, 4.2]) sparkles.emit({ x: HOME[0] + Math.cos(t * 2.4 + k) * 1.1, y: .3 + 1.6 * (t - a) / (b - a), z: HOME[2] + Math.sin(t * 2.4 + k) * 1.1 }, { amount: 2, spread: .2, speed: .3, size: .1, life: 1.2, tint: k ? 0xffc8f0 : 0xffe48a }); };
    const burst = () => { sound('magic'); sparkles.emit({ x: HOME[0], y: 1.1, z: HOME[2] - .2 }, { amount: 40, sphere: 1.5, size: .13, life: 1.4, tint: 0xfff0d0 }); };
    /** From bird to monkey: the wings go first, then arms and legs grow, last the beak. `start` is the second of each. */
    const become = (t, [wings, limbs, beak]) => { const k = at => 1 - smooth((t - at) / 2.2); hero.base = { wings: k(wings), shortArms: k(limbs), shortLegs: k(limbs), beak: k(beak) }; for (const key of ['wings', 'shortArms', 'shortLegs', 'beak']) hero.state[key] = hero.base[key]; };
    const route = part(fairy).put(0, [4.6, 4.2, -2.4], -1).fly(2, 8.4, [[3.2, 2.6, 0], HOVER], { gait: 'open', yaw: -1.4 }).on('open', 2, 9).on('bow', 12, 19, .8).on('talk', 20.6, 26).on('open', 21, 26, .6).on('bow', 27, 29.5, .6).on('cast', 40.4, 58).on('open', 61, 66).on('bow', 61, 63, .7).fly(64.5, 70, [[2.6, 2.6, .2], [3.4, 4.6, -2]], { gait: 'open', yaw: -.9 });
    return { cast: [hero, fairy], props: [flowers, createFireflies(THREE, scene, { color: 0xffe8a8 }), createButterflies(THREE, scene, { x: -3.3, y: 1.3, z: 2.4, colors: [0xffc0a0, 0xe0c0ff], sound })],
      reset() { hero.base = BIRDISH; clock = 0; },
      film: { parts: [
        [hero, part(hero).put(0, [-2.7, 0, 2.7], 2.4).on('sad', 0, 5).on('down', 0, 3, .5).walk(.4, 4.4, HOME).face(4.5, YAW).on('look', 5, 9.6, .6).put(10, HOME, YAW).on('reach', 11, 18).on('talk', 11, 17.5).on('hug', 18, 19.9, .5).on('look', 20, 29.9, .4).put(30, HOME, .5).on('gaze', 31, 33.4, -.7).on('spread', 31, 33.4, .5).on('down', 34, 34.9, .7, .4).on('down', 35.1, 36, .7, .4).on('talk', 36.4, 38.6)
          .on('look', 40, 49, .5).on('down', 51, 53.4, .4).on('reach', 53, 56, .7).put(60, HOME, .5).leap(60.6, 61.5, [-1.3, 0, 1.5], .6, .4).leap(62, 62.9, HOME, .6, .5).on('joy', 63, 65).on('wave', 64.8, 69.6).on('look', 64.8, 69.6, .7)],
        [fairy, { play: t => { route.play(t); fairy.state.show = t < 2 ? 0 : Math.min(1, (t - 2) / 1.6) * (1 - Math.max(0, Math.min(1, (t - 67) / 2))); } }],
      ], cues: [[2.2, 'sparkle'], [7, 'sparkle'], [11.2, 'tweet'], [14.5, 'tweet'], [34.4, 'sparkle'], [36.6, 'tweet'], [40.4, 'magic'], [44, 'magic'], [47, burst], [51, 'sparkle'], [54, burst], [60.8, 'cheer'], [65.5, 'chatter']],
        act(t) { become(t, [46, 50.4, 53.4]); stars(t, [40.5, 49.6]); } },
      tap: { parts: [[hero, part(hero).on('reach', .4, 2.4).on('talk', .4, 2.2).on('down', 2.7, 3.5, .7, .4).leap(10.5, 11.3, [-1.4, 0, 1.5], .6, .5).leap(11.7, 12.5, HOME, .6, YAW).on('joy', 12.4, 13.5)], [fairy, part(fairy).on('bow', 1, 3.4, .8).on('cast', 3.8, 9.6).on('open', 10.4, 13)]],
        cues: [[.5, 'tweet'], [3.8, 'magic'], [5.8, burst], [8.6, 'sparkle'], [10.7, 'cheer']], act(t) { if (t < 1.6) { const k = smooth(t / 1.4); hero.base = Object.fromEntries(Object.entries(BIRDISH).map(([key, v]) => [key, Math.max(hero.base[key], v * k)])); Object.assign(hero.state, hero.base); } else become(t, [5.4, 6.8, 8.2]); stars(t, [3.8, 7.6]); if (t >= 13.5) hero.base = HIMSELF; } } };
  },
});
