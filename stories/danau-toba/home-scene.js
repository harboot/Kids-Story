import { addGroup } from '../../core/geometry.js';
import { createPathMover } from '../../core/path-mover.js';
import { hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { wonderPlan } from '../../core/story-stage.js';
import { createBuffalo } from './buffalo.js';
import { stage } from './cast.js';
import { createBanana, createFrangipani, createHen } from './farmyard.js';
import { createHighlands, placeAt } from './highlands.js';
import { createBolonHouse, createCrops, createFence, nearHouse } from './homestead.js';
import { HOME_PLACE } from './promise-scene.js';

// Scene 3, "A Happy Home": where the hut stood there is a fine Ruma Bolon now. Little Samosir toddles
// into his mother's arms, grows up, runs after the hen, and is always, always hungry. A tap on him:
// he chases the hen and her chicks round the yard.
const place = placeAt(HOME_PLACE, 11), HOUSE = Object.freeze({ x: -4.6, z: -7.6, yaw: .42 }), TREE = Object.freeze([2.7, -4]), POOL = Object.freeze({ x: -6, z: -1.1 }), YARD = Object.freeze([0, .9]);
export const HOME_LAYOUT = Object.freeze({ samosir: Object.freeze({ x: YARD[0], z: YARD[1], yaw: .15 }), woman: Object.freeze({ x: 1.35, z: -.25, yaw: -.3 }), toba: Object.freeze({ x: -1.4, z: -.35, yaw: .35 }) });
const L = HOME_LAYOUT, HEN = Object.freeze({ x: -1.55, z: 2, yaw: 1.4 }), TODDLER = .6;
export const homeGround = (x, z) => (nearHouse(HOUSE, x, z, 2.9, 4.4) ? 7 : Math.hypot(x - TREE[0], z - TREE[1]) < 2.1 ? 4.2 : Math.hypot(x - POOL.x, z - POOL.z) < 1.5 ? 1.9 : place.wet(x, z));
export const HOME_POSE = Object.freeze({ position: [1.7, 2.65, 7], target: [0, 1, .5] });
/** The film's chapters, in seconds. */
export const HOME_FILM = Object.freeze({ toddle: 0, hug: 7, grow: 14, chase: 21, round: 28, buffalo: 35, hungry: 42, munch: 49, laugh: 56, dance: 63, secret: 70, end: 77 });
const F = HOME_FILM, W = { run: [.4, 7], end: 8.6 };
export const CHASE_REPLAY = wonderPlan(W.end, { t: 1.4, look: [0, .8, .9], angle: .15, distance: 5.4, height: 1.7 }, { t: 5.6, look: [0, .8, .9], angle: -.1, distance: 5.2, height: 1.5 }, { t: 7.6, look: [0, .95, .9], angle: .12, distance: 4, height: .8 });

/** Running round the yard, `s` units along: the boy, and the hen that keeps ahead. */
const LOOP = createPathMover([[1.5, 0, .9], [1.05, 0, 2.05], [-.2, 0, 2.3], [-1.35, 0, 1.9], [-1.6, 0, .75], [-.9, 0, -.2], [.4, 0, -.35]], { closed: true });
const SPEED = 1.75, LEAD = 1.35;
const loopAt = s => LOOP.progress(((s / LOOP.length) % 1 + 1) % 1);

const FILM = {
  end: F.end, captions: [F.toddle, F.hug, F.grow, F.chase, F.round, F.buffalo, F.hungry, F.munch, F.laugh, F.dance, F.secret],
  shots: [
    [F.toddle, [-.6, .95, -.6], .25, 6, 1.5], [F.hug, [.85, .85, .3], -.35, 3.2, .7], [F.grow, [0, 1.05, .3], .12, 4.5, .7], [F.chase, [0, .8, .9], .35, 5.6, 1.7], [F.round, [0, .85, .9], -.35, 5, 1.2],
    [F.buffalo, [-4.7, .95, -.8], .2, 4.6, .8], [F.hungry, [.25, .9, .7], .3, 3.9, .8], [F.munch, [0, .85, .8], -.12, 3.2, .6], [F.laugh, [-.35, 1, .5], .25, 3.7, .6], [F.dance, [.55, 1.25, -.7], -.1, 5.4, 1], [F.secret, [.1, 1.25, .2], .2, 4.3, .5],
  ],
  marks: {
    samosir: [{ at: 0, x: -2.9, z: -3.6, yaw: .6 }, { at: .1, to: 6.9, x: .38, z: .2, yaw: 1.3, via: [[-1.9, -1.7], [-.8, -.3]] }, { at: F.hug, x: .52, z: .34, yaw: 1.5 }, { at: F.grow, x: 0, z: .55, yaw: .1 }, { at: F.chase, x: 1.5, z: .9, yaw: 0 }, { at: F.buffalo, x: -3.75, z: -.35, yaw: -1.9 }, { at: F.buffalo + 4, yaw: -.3 },
      { at: F.hungry, x: -.05, z: .8, yaw: .35 }, { at: F.munch, x: 0, z: .85, yaw: .1 }, { at: F.laugh, x: .15, z: .7, yaw: -.25 }, { at: F.dance, x: .55, z: -.1, yaw: 0 }, { at: F.secret, x: .05, z: .65, yaw: .1 }],
    woman: [{ at: 0, x: 1, z: .35, yaw: -1.5 }, { at: F.hug, x: 1.1, z: .32, yaw: -1.5 }, { at: F.grow, x: 1.05, z: .2, yaw: -.75 }, { at: F.chase, x: 1.5, z: -1.6, yaw: -.35 }, { at: F.hungry, x: .95, z: .55, yaw: -1.1 }, { at: F.munch, x: .95, z: -.25, yaw: -.5 }, { at: F.dance, x: 1.45, z: -.75, yaw: -.3 }, { at: F.secret, x: .8, z: .1, yaw: -.1 }],
    toba: [{ at: 0, x: 2, z: -.6, yaw: -1 }, { at: F.grow, x: -1, z: .2, yaw: .8 }, { at: F.chase, x: -1.3, z: -1.7, yaw: .35 }, { at: F.hungry, x: -1.15, z: -.3, yaw: .7 }, { at: F.laugh, x: -.85, z: .45, yaw: .75 }, { at: F.dance, x: -.45, z: -.75, yaw: .3 }, { at: F.secret, x: -.75, z: .1, yaw: .3 }],
  },
  poses: {
    samosir: { hug: [[F.hug - .4, F.hug + 6, .6], [F.laugh + 1, F.laugh + 3.4, .7, .5]], cheer: [[F.grow + 3.6, F.grow + 5.8, .8], [F.dance + 4, F.secret, .8]], run: [[F.chase - 1, F.buffalo, .5]], wave: [[F.buffalo + 1, F.buffalo + 3.6, .8]], joy: [[0, F.hungry], [F.laugh, F.end + 1]], wow: [[F.hungry + .6, F.hungry + 3.4]], receive: [[F.hungry + 2, F.hungry + 4.4, .8]], munch: [[F.hungry + 4.8, F.laugh - .3, .7]], sit: [[F.munch - 2, F.laugh, .7]], talk: [[F.buffalo + 1, F.buffalo + 3.4, .5]], dance: [[F.dance - .6, F.dance + 3.8, .8]] },
    woman: { kneel: [[-2, F.grow, .7]], carry: [[-1, 6.6, .8]], hug: [[F.hug - .4, F.hug + 6, .6]], clap: [[F.grow + 3, F.grow + 6, .7], [F.round + .6, F.buffalo, .7]], joy: [[0, F.end + 1]], offer: [[F.hungry + .8, F.hungry + 3.6, .8]], wow: [[F.munch + 2.4, F.munch + 5.4]], dance: [[F.dance - .6, F.secret, .8]], heart: [[F.secret + 2, F.end + 1, .9]], look: [[F.secret + 1, F.secret + 3.6, .9, .5]] },
    toba: { clap: [[2, 6, .7]], hips: [[F.grow + .5, F.grow + 3, .8]], wow: [[F.grow + 2.4, F.grow + 5.6], [F.munch + 1.4, F.munch + 4.4]], joy: [[0, F.munch], [F.laugh, F.end + 1]], cheer: [[F.round + 1, F.round + 4, .8]], lean: [[F.laugh + .6, F.secret - 1, .8, .7]], talk: [[F.laugh + .6, F.laugh + 4, .5]], nod: [[F.laugh + 3.4, F.laugh + 6, .7]], dance: [[F.dance - .6, F.secret, .8]] },
  },
  cues: [[.6, 'giggle'], [F.hug + .8, 'greet'], [F.grow + 2.2, 'magic'], [F.chase + .3, 'cluck'], [F.chase + 3, 'giggle'], [F.round + 1, 'cluck'], [F.buffalo + 1, 'greet'], [F.buffalo + 2.4, ({ set }) => set.buffalo.onTap()], [F.hungry + 1.4, 'sniff'], [F.munch + .6, 'bite'], [F.munch + 2.6, 'bite'], [F.munch + 4.6, 'bite'], [F.laugh + 1, 'giggle'], [F.dance + .4, 'petals'], [F.dance + 1.4, 'lullaby'], [F.secret + 2.4, 'promise'],
    [F.grow + 2.4, ({ sparkle }) => sparkle(0, 1, .55, { amount: 14, spread: .7, tint: 0xffe6a6 })], [F.secret + 2.6, ({ sparkle }) => sparkle(.85, 1.75, .1, { amount: 9, spread: .25, tint: 0xffd873 })]],
};

export function createHomeScene(tools) {
  return stage(tools, {
    id: 'home', hero: 'samosir', pose: HOME_POSE, ground: homeGround, homes: L, view: { lookUpLimit: 60 }, profile: 'daylight',
    lighting: { sky: 0xbfe2ee, fog: [40, 112], fogColor: 0xd3ebe6, hemisphere: [0xfff6e2, 0x8fa66c, 1.95], sun: { color: 0xffefcc, intensity: 2.2, position: [7, 12, 8] } },
    shadow: { center: [-.6, -.8], half: 9 },
    build(ctx) {
      const { THREE, scene, kit, actors, sound } = ctx, path = (x, z) => Math.hypot(x, (z - .9) * 1.05) < 2.7 + .3 * Math.sin(x * 2 + z * 1.4) || (Math.abs(x + 1.9 + (z + 1.2) * -.42) < .62 && z < -1 && z > -4.6) || (x > 2 && Math.abs(z - 1.6 - .1 * x) < .6 && x < 16);
      const mud = (x, z) => Math.hypot((x - POOL.x) / 2.3, (z - POOL.z) / 1.7) < 1, corn = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) corn.push([5.6 + c * .9, -5.4 + r * 1.1, 1.8 + .25 * Math.sin(r * 3 + c)]); const field = (x, z) => x > 5 && x < 11 && z > -6 && z < -1.5;
      const land = createHighlands(THREE, scene, { mood: 'day', place, path, paint: (x, z, h) => (mud(x, z) ? (h > .5 ? 0x8a6a48 : 0x7b5d40) : field(x, z) ? (h > .5 ? 0x8f6b47 : 0xa17a52) : null), clear: (x, z) => mud(x, z) || field(x, z) || nearHouse(HOUSE, x, z, 3, 4.6) || Math.hypot(x - TREE[0], z - TREE[1]) < 1.1 || (Math.hypot(x - 1.4, z - 6.2) < 3.4),
        plants: { banana: [[-8.2, -4.9, 3.2], [-8.9, -5.9, 3.6], [-.9, -9.2, 3.2], [-.1, -9.9, 3.6]], palm: [[6.4, -9.2, 7.2], [-9.8, 3.4, 6.6], [10.6, 3.8, 6.8]], bamboo: [[-9.6, -10.6, 6.4], [3.4, -11, 6.2]] }, near: [[-11.6, -3, 5.6], [12.4, -6.4, 6], [8.2, 6.8, 4.8]] });
      createBolonHouse(THREE, scene, HOUSE); createCrops(THREE, scene, { corn }, place.height); createFence(THREE, scene, [[4.7, .2], [4.7, -1.3], [11.2, -1.3]], place.height); createFence(THREE, scene, [[-3.6, 3.1], [-5.4, 3.6], [-8.4, 3]], place.height);
      const pool = addGroup(THREE, scene, 'Buffalo pool', POOL.x, .03, POOL.z); kit.mesh(new THREE.CylinderGeometry(1, 1, .02, 20), new THREE.MeshLambertMaterial({ color: 0x9db3a2 }), 0, 0, 0, 1.75, 1, 1.25, pool);
      const buffalo = createBuffalo(THREE, scene, kit, { x: POOL.x, z: POOL.z, yaw: .95, onMoo: () => sound('moo') }), hen = createHen(ctx, { ...HEN, chicks: 3 }), tree = createFrangipani(ctx, ...TREE, { size: 1.15, area: [.9, -.9, 2.6] }), banana = createBanana(ctx, actors.samosir.rightHand, 1.15), gift = createBanana(ctx, actors.woman.rightHand, 1.15); banana.visible = gift.visible = false; gift.name = 'Ibu’s banana';
      const bunch = addGroup(THREE, scene, 'Banana bunch', .75, 0, 1.2), fruit = kit.matte(0xffd63e); for (let i = 0; i < 6; i++) { const one = kit.mesh(new THREE.TorusGeometry(.17, .032, 5, 7, 1.3), fruit, Math.sin(i) * .08, .05 + .03 * (i % 2), Math.cos(i) * .08, 1, 1, 1, bunch); one.rotation.set(1.2, i * .7, .3); } bunch.visible = false;
      const feet = { yaw: L.samosir.yaw, hen: HEN.yaw };
      return {
        buffalo, tree, targets: [hen.target, tree.target, { id: 'buffalo', object: buffalo.object, hit: buffalo.hit, onTap: buffalo.onTap }], hen,
        update(dt, { t, w, time }) {
          const boy = actors.samosir, chasing = t >= F.chase && t < F.buffalo; land.update(dt); tree.rain = 0; let small = 1;
          if (t >= 0) {
            small = TODDLER + (1 - TODDLER) * smooth(span(t, [F.grow + 2, F.grow + 4.2])); tree.rain = hold(t, [F.dance, F.end + 1], 1.5); const eating = t > F.hungry + 3.8 && t < F.laugh;
            banana.visible = eating; gift.visible = t > F.hungry - .1 && t <= F.hungry + 3.8; bunch.visible = t >= F.munch && t < F.laugh;
            if (chasing) { const s = (t - F.chase) * SPEED + LEAD, { position, yaw } = loopAt(s); Object.assign(hen.travel, { x: position[0], z: position[2], yaw, walk: 1, flap: .35 + .3 * Math.sin(time * 1.3) }); }
            else Object.assign(hen.travel, { ...HEN, x: t < F.chase ? -2.2 : t < F.hungry ? -2.4 : -2, z: 1.9, walk: 0, flap: 0 });
          } else {
            banana.visible = gift.visible = bunch.visible = false; const on = hold(w, W.run, .9), s = (Math.max(W.run[0], w) - W.run[0]) * SPEED;
            if (w >= 0 && on > 0) { const { position, yaw } = loopAt(LOOP.length * .72 + s + LEAD); feet.hen = turnToward(feet.hen, on > .6 ? yaw : HEN.yaw, dt, 5); Object.assign(hen.travel, { x: HEN.x + (position[0] - HEN.x) * on, z: HEN.z + (position[2] - HEN.z) * on, yaw: feet.hen, walk: on, flap: .4 * on }); }
            else { feet.hen = turnToward(feet.hen, HEN.yaw, dt, 4); Object.assign(hen.travel, { ...HEN, yaw: feet.hen, walk: 0, flap: 0 }); }
          }
          boy.object.scale.setScalar(small); hen.update(dt); tree.update(dt); buffalo.update(dt);
        },
        reset() { feet.yaw = L.samosir.yaw; feet.hen = HEN.yaw; land.reset(); hen.reset(); tree.reset(); buffalo.reset(); actors.samosir.object.scale.setScalar(1); },
        // The boy's place in a chase, before he is drawn.
        chase(travel, w, dt) { const on = hold(w, W.run, .9), s = (Math.max(W.run[0], w) - W.run[0]) * SPEED, { position, yaw } = loopAt(LOOP.length * .72 + s); feet.yaw = turnToward(feet.yaw, on > .6 ? yaw : L.samosir.yaw, dt, 5); Object.assign(travel, { x: YARD[0] + (position[0] - YARD[0]) * on, z: YARD[1] + (position[2] - YARD[1]) * on, yaw: feet.yaw, walk: on, run: on }); },
      };
    },
    film: { ...FILM, act(t, dt, { actors }) { if (t >= F.chase && t < F.buffalo) { const { position, yaw } = loopAt((t - F.chase) * SPEED); Object.assign(actors.samosir.travel, { x: position[0], z: position[2], yaw, walk: 1 }); } } },
    wonder: { end: W.end, plan: CHASE_REPLAY, poses: { samosir: { cheer: [[7.2, 8.4, .6]], joy: [[0, W.end]] }, woman: { clap: [[1.5, 6.5, .7]], joy: [[0, W.end]] }, toba: { cheer: [[2, 5, .8]], joy: [[0, W.end]] } }, cues: [[.3, 'giggle'], [.8, 'cluck'], [3.6, 'cluck'], [5, 'giggle']], act(w, dt, { set, actors }) { set.chase(actors.samosir.travel, w, dt); } },
    closeUps: { woman: [[1.35, 1.2, -.25], -.1, 3.2, .5], toba: [[-1.4, 1.3, -.35], .2, 3.4, .5], 'home-hen': [[-1.6, .35, 2], .3, 2.5, 1], frangipani: [[2.7, 2.1, -4], -.05, 5.2, .6], buffalo: [[-5.8, 1.1, -.9], .5, 4.4, .9] },
  });
}
