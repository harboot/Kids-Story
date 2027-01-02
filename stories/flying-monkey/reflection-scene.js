import { BIRDISH } from './characters.js';
import { koko, lulu, miko } from './friends.js';
import { addPeaks, addUndergrowth, createClimbTree, createFireflies, createFrog, createLand, createWater, LIGHTS, painted, rolling } from './land.js';
import { createStage } from './stage.js';
import { part } from './director.js';
import { addGroup } from '../../core/geometry.js';
import { hash2 } from '../../core/terrain.js';

// Scene 8: the lotus pond at night. What he sees in the water is a second Miko, upside down under it.
const HOME = [0, 0, .75], BACK = [-.1, 0, .25], POND = { x: .2, z: 3.55, rx: 3.9, rz: 2.3 }, LEVEL = -.1, DEEP = 2.8, FORWARD = 1.35, TREE = { x: 3.4, z: -2.6 };
const pond = (x, z) => Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
// The coarse ground falls away under the pond; a fine ring of grass makes its edge.
const height = (x, z) => (pond(x, z) < 1.2 ? -DEEP - 1.5 : rolling(x, z));
export const pondGround = (x, z) => (Math.hypot(x - TREE.x, z - TREE.z) < .9 ? 7 : Math.max(0, height(x, z)));
export const REGRET_POSE = { position: [.1, 3.9, 9.4], target: [0, 1, .9], orbitGround: pondGround, lookUpLimit: 50, framing: { far: 190 } };
export const REGRET_CINEMATIC = Object.freeze({ duration: 14, fromPose: true, absolute: true, keys: [
  { t: 2.4, look: [0, .35, 1.3], angle: .1, distance: 5.6, height: 2.3 }, { t: 5, look: [0, .7, 1.1], angle: -.05, distance: 5.4, height: 1.7 }, { t: 8, look: [0, .9, .8], angle: -.2, distance: 4.2, height: .7 }, { t: 11, look: [0, .9, .8], angle: -.1, distance: 4.5, height: .8 }] });
const SHOTS = [
  { at: 0, look: [-.3, 1.2, .8], angle: -.1, distance: 6.4, height: 1.2 }, { at: 10, look: [0, .4, 1.3], angle: .08, distance: 5.6, height: 2.2 },
  { at: 20, look: [0, .2, 1.5], angle: -.08, distance: 4.9, height: 2.1 }, { at: 30, look: [.6, 1.1, .2], angle: -.15, distance: 5.4, height: .8 },
  { at: 40, look: [0, .95, .7], angle: .12, distance: 4, height: .5 }, { at: 50, look: [.4, 1.1, .3], angle: -.2, distance: 5.2, height: .8 },
  { at: 60, look: [0, 1.3, .7], angle: .05, distance: 4.4, height: .3 },
];

/** Miko's image in the pond: a second figure that does what he does, mirrored in the water. */
function createReflection(set, hero, more) {
  const { THREE, scene } = set, mirror = addGroup(THREE, scene, 'Mirror world', 0, 2 * LEVEL, FORWARD); mirror.scale.y = -1;
  const image = miko({ ...set, scene: mirror, sound: () => {} }, { ...more, id: 'reflection', name: 'Reflection' });
  image.hit.removeFromParent();
  const dim = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xb4c4ec });
  image.object.traverse(node => { if (node.isMesh && node.material.vertexColors) node.material = dim; });
  return { update(dt) { Object.assign(image.state, hero.state); image.update(dt); }, reset() { image.reset(); } };
}

export const createReflectionScene = ctx => createStage(ctx, {
  id: 'reflection', pose: REGRET_POSE, light: LIGHTS.night, shots: SHOTS, plan: REGRET_CINEMATIC, end: 13.2, shadow: { half: 8 },
  build(set) {
    const { THREE, scene, sound } = set, dry = (x, z) => pond(x, z) > 1.35;
    createLand(THREE, scene, { time: 'night', height, open: (x, z) => dry(x, z) && Math.hypot(x, z) > 2, trees: (x, z) => dry(x, z) && Math.hypot(x, z) > 15, greenery: { from: 15, pines: .3, near: [[-9, -5, 5.4], [9.6, -6, 5.6], [-10.5, 4, 4.8], [11, 3.5, 5], [-3.5, -12, 6], [5, -13, 6.2]] } });
    addPeaks(THREE, scene, [[-40, -74, 20, 24], [-12, -84, 18, 20], [22, -80, 22, 28], [52, -66, 16, 18]], { rock: 0x4c6698, shade: 0x40588a, snow: 0xc8d8fa });
    // The bank, the dark bowl of the pond and the water itself.
    const grass = new THREE.RingGeometry(1, 2.3, 56, 6), at = grass.attributes.position, colors = [], tint = new THREE.Color();
    for (let i = 0; i < at.count; i++) { const r = Math.hypot(at.getX(i), at.getY(i)), k = (r - 1) / r; at.setXY(i, at.getX(i) / r * (POND.rx + (r - 1) * 3.4) , at.getY(i) / r * (POND.rz + (r - 1) * 3.4)); tint.setHex(k < .03 ? 0x6a7a66 : hash2(i, 3) > .5 ? 0x3c7358 : 0x356850); colors.push(tint.r, tint.g, tint.b); }
    grass.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); grass.rotateX(-Math.PI / 2); grass.computeVertexNormals();
    const bank = new THREE.Mesh(grass, new THREE.MeshLambertMaterial({ vertexColors: true })); bank.name = 'Pond bank'; bank.position.set(POND.x, .015, POND.z); scene.add(bank);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1, .9, DEEP, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x142a52, side: THREE.BackSide })); bowl.name = 'Pond wall'; bowl.scale.set(POND.rx, 1, POND.rz); bowl.position.set(POND.x, .015 - DEEP / 2, POND.z); scene.add(bowl);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x10234a })); floor.name = 'Pond floor'; floor.scale.set(POND.rx, 1, POND.rz); floor.position.set(POND.x, -DEEP + .03, POND.z); scene.add(floor);
    createWater(THREE, scene, { time: 'night', y: LEVEL, round: [POND.rx, POND.rz, POND.x, POND.z], name: 'Pond water' }).material.opacity = .34;
    const edge = (n, k, seed) => Array.from({ length: n }, (_, i) => { const a = (i + .6 * hash2(i, seed)) / n * Math.PI * 2; return [POND.x + Math.cos(a) * (POND.rx + k), POND.z + Math.sin(a) * (POND.rz + k), a, i]; }).filter(([x, z]) => z > 1.6 || Math.abs(x) > 1.5);
    painted(THREE, scene, 'Lotus and reeds', (p, ball) => {
      for (const [x, z, a, i] of edge(30, .12, 1)) p.add(ball, i % 2 ? 0x7c86a0 : 0x69738e, { at: [x, .05, z], turn: [0, a, .2], scale: [.22 + .1 * hash2(i, 2), .13, .18] });
      for (const [x, z, , i] of edge(34, .4, 5)) if (z < 4.6 && Math.abs(x) > 2.2) { p.add(ball, 0x4c8a5c, { at: [x, .5, z], turn: [.1, i, .1 * Math.sin(i)], scale: [.04, .62, .04] }); if (i % 2) p.add(ball, 0x8a6a50, { at: [x, 1.05, z], scale: [.075, .2, .075] }); }
      // Leaves and flowers leave the middle free, where he looks.
      for (const [x, z, s, flower] of [[-2.6, 3, .5, 1], [-1.9, 4.3, .42, 0], [-3.1, 4, .36, 0], [2.9, 2.9, .55, 0], [2.4, 4.4, .44, 1], [3.3, 4, .36, 1], [-.9, 5.2, .4, 1], [.9, 5.35, .34, 0], [-2.2, 2.2, .34, 0]]) {
        p.add(ball, (px, py, pz) => (Math.hypot(px, pz) > .8 ? 0x67a878 : 0x4c9066), { at: [x, LEVEL + .03, z], turn: [0, x, 0], scale: [s, .03, s * .92] });
        if (flower) for (const [n, r, high, lean] of [[8, .16, .12, .9], [6, .09, .17, .45]]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + high; p.add(ball, (px, py) => (py > .3 ? 0xff9ad0 : 0xffd6ee), { at: [x + Math.sin(a) * r, LEVEL + high, z + Math.cos(a) * r], turn: [lean, a, 0], scale: [.06, .15, .03] }); }
      }
    });
    const ring = (n, r, wide, seed) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + seed, d = r + wide * hash2(i, seed); return [Math.sin(a) * d, Math.cos(a) * d, .6 + .5 * hash2(seed, i)]; }).filter(([x, z]) => pond(x, z) > 1.9);
    addUndergrowth(THREE, scene, { time: 'night', height: rolling, stones: ring(9, 7, 5, 4), plants: [...ring(16, 6.4, 5, 5), [-3.4, -2.6, 1], [1.2, -3.4, .9]], mushrooms: [[-2.3, -1, .6], [-2.8, -.6, .45], [1.7, -1.6, .55]], blooms: ring(60, 4, 8, 6).map(([x, z, s], i) => [x, z, s, [0xbfd0ff, 0xf0c4ff, 0xffffff, 0xa8e4f4][i % 4]]) });
    const tree = createClimbTree(THREE, scene, { id: 'tree-pond', name: 'Pond tree', ...TREE, time: 'night', bark: 0x6f5a5c, old: 0x574650, roots: .7, hitY: 2, sound,
      boughs: [[[[0, -.1, 0], [-.1, 1.1, 0], [.05, 2.4, 0], [0, 4.4, -.1]], [.66, .5, .42, .22]], [[[0, 2.5, 0], [-1.3, 3.5, .5], [-2.3, 3.9, .8]], [.28, .18, .08]], [[[0, 2.8, 0], [1.3, 3.9, .3]], [.26, .1]], [[[0, 3, 0], [.1, 4, -1.5]], [.24, .1]]],
      crown: [[0, 5, 0, 1.7], [-1.9, 4.4, .6, 1.2], [1.6, 4.5, .3, 1.3], [.1, 4.6, -1.5, 1.3], [-.2, 6.1, -.2, 1.25]], fruitColor: [0xfff0b0, 0xffe080], fruit: [[-1.5, 3.15, .9], [1.3, 3.2, .9], [-2.5, 3.2, 1]] });
    const look = { x: HOME[0], z: HOME[2], yaw: 0, base: BIRDISH }, hero = miko(set, look), lu = lulu(set, { x: 2.1, z: -1.2, yaw: -.3, base: { sit: 1, sleep: 1 }, cue: 'snore' }), ko = koko(set, { x: 3.4, z: -1, yaw: -.5, base: { sit: 1, sleep: 1 }, cue: 'snore' });
    return { cast: [hero, lu, ko], props: [tree, createReflection(set, hero, look), createFireflies(THREE, scene, {}), createFrog(THREE, scene, { x: 2.9, y: LEVEL + .05, z: 2.9, yaw: -.9, sound })],
      film: { parts: [
        [hero, part(hero).put(0, [-4, 1.5, -1.2], 1).go(0, 5.4, [-.3, .5, .4], { gait: 'hover' }).go(5.4, 6.6, HOME, { gait: 'hover', yaw: 0 }).on('down', 7, 10, .6).put(10, HOME, 0).on('down', 10, 14, .9).leap(14.2, 15, BACK, .3).on(['spread', 'sad'], 14.2, 17, .9).go(17, 18.4, HOME, { gait: 'walk', yaw: 0 }).on('down', 18, 19.9, .7)
          .put(20, HOME, 0).on('down', 20, 29.9, .9).on('gaze', 22, 24.5, .6).on('gaze', 24.5, 27, -.6).on('reach', 23, 26, .6).on('spread', 26.4, 29.4, .8).put(30, [.2, 0, .5], 2).on('talk', 30.8, 33.4).on('reach', 30.8, 34).face(35.4, .5).on('talk', 36, 38).on('sad', 34, 39.8)
          .put(40, HOME, .05).on(['sit', 'cry', 'sad'], 40, 49.9).on('down', 41, 49.9, .5).put(50, HOME, .25).on(['sit', 'sad'], 50, 59.9).on('cry', 50, 54).on('gaze', 51.5, 59, .8).on('hug', 54, 59, .7).put(60, HOME, 0).on('sit', 60, 63).on('look', 62, 69.6, .7).on('talk', 63.6, 67).on('hug', 64, 69.5, .8)],
        [lu, part(lu)], [ko, part(ko)],
      ], cues: [[1, 'flap'], [8, 'splash'], [14.2, 'oops'], [23, 'tweet'], [31, 'tweet'], [33, 'snore'], [36.3, 'tweet'], [42, 'sob'], [46, 'sob'], [51, 'sob'], [57, 'snore'], [64, 'tweet']] },
      tap: { parts: [[hero, part(hero).on('down', .2, 3.2, .9).leap(3.3, 4.2, [-.8, 0, -.15], .4, .4).on(['spread', 'sad'], 3.3, 5.2, .9).on('talk', 4.6, 6.2).walk(5.4, 6.8, HOME, 0).on(['sit', 'cry', 'sad'], 7, 11.8).on('down', 7.4, 11.6, .5)]], cues: [[3.3, 'oops'], [4.7, 'tweet'], [7.6, 'sob'], [9.6, 'sob']] } };
  },
});
