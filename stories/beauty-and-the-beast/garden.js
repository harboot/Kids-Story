import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { hash2 } from '../../core/terrain.js';
import { castle } from './castle.js';
import { scatter } from './greenery.js';
import { CREAM, PINK, RED, createEnchantedRose, createRoseBushes, roseGeometry } from './roses.js';
import { createSwallowGate } from './swallow-gate.js';
import { createWoods } from './woods.js';

// The Beast's rose garden (scenes 3, 9 and 10): gravel paths round the enchanted rose, beds of roses,
// clipped hedges, a balustrade, a rose arch, the Gate of Swallows and the castle behind it.
const TAU = Math.PI * 2;
export const GARDEN = Object.freeze({ rose: Object.freeze([0, -2.9]), bush: Object.freeze([-2.05, .2]), gate: -10.6, arch: -6.9, tree: Object.freeze([5.3, -4.4]), castle: Object.freeze([-7.5, -27, -.3]), rail: 10.4 });
const G = GARDEN;
const path = (x, z) => { const r = Math.hypot(x, z); return r < 4.2 || (r > 7.5 && r < 8.7) || (Math.abs(x) < 1.5 && Math.abs(z) < 17) || (Math.abs(z) < 1.2 && r < 8); };
const clear = (x, z) => Math.hypot(x, z) < 12.6 || (Math.abs(x) < 3.6 && z < 0 && z > -18) || Math.hypot(x - G.castle[0], z - G.castle[1]) < 13;
export function gardenGround(x, z) {
  const r = Math.hypot(x, z);
  if (Math.hypot(x - G.rose[0], z - G.rose[1]) < .7) return 2.1;
  if (Math.hypot(x - G.tree[0], z - G.tree[1]) < 1.6) return 5.2;
  if (Math.abs(z - G.arch) < .6 && Math.abs(x) < 2.3) return 4.2;
  if (Math.abs(z - G.gate) < 1.1) return 8;
  return r > 11.5 ? 8 : 0;
}

/** `season` of the woods; `petals` on the enchanted rose. `bloom(k)`, `gate.open(k)`, `keep.light(k)`. */
export function createRoseGarden({ THREE, scene, kit, sound }, { season = 'morning', petals = 9 } = {}) {
  const { land } = createWoods(THREE, scene, { season, road: path, clear, from: 13, tufts: 1300, reach: 13, wild: 90, pines: .66, poplars: .1 });
  const keep = castle(THREE, scene, kit, G.castle[1], { roses: true }); keep.object.position.x = G.castle[0]; keep.object.rotation.y = G.castle[2];
  const gate = createSwallowGate(THREE, scene, kit, G.gate); gate.object.scale.setScalar(.86);
  const stone = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), post = new THREE.CylinderGeometry(.09, .13, .62, 8), ball = new THREE.IcosahedronGeometry(1, 1), rail = [];
  // A balustrade all round, open at the four paths.
  const count = 60; for (let i = 0; i < count; i++) { const a = (i + .5) / count * TAU, x = Math.sin(a) * G.rail, z = Math.cos(a) * G.rail; if (Math.abs(x) < 1.9 || (z < 0 && Math.abs(x) < 5.2)) continue; rail.push([x, .5, z, 1, 1, 1, a, 0xffffff]); for (const [y, h, d] of [[.1, .2, .42], [.88, .14, .36]]) stone.add(cube, 0xe7dfd2, { at: [x, y, z], turn: [0, a, 0], scale: [TAU * G.rail / count + .03, h, d] }); if (i % 5 === 0) { stone.add(cube, 0xf1eadf, { at: [x, .55, z], turn: [0, a, 0], scale: [.42, 1.1, .46] }); stone.add(ball, 0xe7dfd2, { at: [x, 1.28, z], scale: [.2, .2, .2] }); } }
  const double = createPainter(THREE); for (const s of [-1, 1]) double.add(post, 0xefe8dc, { at: [s * .26, 0, 0] }); scatter(THREE, land, double.geometry(), 'Balustrade posts', rail, { painted: true });
  // Edging stones round the middle, two benches and four clipped cones in tubs.
  for (let i = 0; i < 52; i++) { const a = i / 52 * TAU, x = Math.sin(a) * 4.45, z = Math.cos(a) * 4.45; if (Math.abs(x) < 1.55 || Math.abs(z) < 1.25) continue; stone.add(cube, [0xd9d0c2, 0xe6ded2, 0xcfc6ba][i % 3], { at: [x, .08, z], turn: [0, a, 0], scale: [.5, .2, .2] }); }
  for (const [x, z, a] of [[-8, 3.2, 1.9], [8, 3.2, -1.9]]) { const s = Math.sin(a), c = Math.cos(a); stone.add(cube, 0xf1eadf, { at: [x, .5, z], turn: [0, a, 0], scale: [1.7, .12, .55] }); for (const k of [-.6, .6]) stone.add(cube, 0xd9d0c2, { at: [x + k * c, .22, z - k * s], turn: [0, a, 0], scale: [.22, .45, .45] }); }
  const green = [0x3c744e, 0x508c5a]; for (const a of [.62, 2.2, -.62, -2.2]) { const x = Math.sin(a) * 9.3, z = Math.cos(a) * 9.3; stone.add(new THREE.CylinderGeometry(.42, .32, .55, 10), 0xc98a62, { at: [x, .28, z] }); stone.add(new THREE.ConeGeometry(.52, 1.9, 9, 4), (px, y) => green[+(Math.sin(y * 9) > 0)], { at: [x, 1.5, z] }); stone.add(ball, green[1], { at: [x, 2.55, z], scale: [.2, .2, .2] }); }
  // The rose arch over the path to the gate.
  const arch = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * Math.PI, x = Math.cos(a) * 1.95, y = i === 0 || i === 22 ? 1.2 : 2.35 + Math.sin(a) * 1.45; arch.push([x, y]); } for (const s of [-1, 1]) for (const dz of [-.3, .3]) stone.add(cube, 0xe7dfd2, { at: [s * 1.95, 1.2, G.arch + dz], scale: [.09, 2.4, .09] });
  arch.forEach(([x, y], i) => { for (let k = 0; k < 3; k++) stone.add(ball, green[(i + k) % 2], { at: [x + .14 * Math.sin(i * 3 + k), y + .12 * Math.cos(i * 2 + k), G.arch - .28 + k * .28], scale: [.27, .24, .25] }); }); for (const s of [-1, 1]) for (let y = .2; y < 2.2; y += .3) stone.add(ball, green[Math.round(y * 9) % 2], { at: [s * (1.95 + .06 * Math.sin(y * 9)), y, G.arch], scale: [.24, .2, .32] });
  stone.mesh('Garden stonework', land, { flatShading: true });
  const arched = arch.flatMap(([x, y], i) => [[x * 1.06, y + .1, G.arch + .42, .13, .13, .13, i, PINK[1 + i % 2]], [x * .97, y - .08, G.arch + .44, .1, .1, .1, i, RED[1 + i % 2]]]);
  // Beds of roses between the paths, colour by colour; low in front so that nobody is hidden.
  const beds = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, r = 5.5 + .55 * (i % 2), x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.abs(x) < 2.15 || Math.abs(z) < 1.9 || Math.hypot(x - G.tree[0], z - G.tree[1]) < 1.1) continue; beds.push([x, z, (z > 1 ? .72 : .95) + .2 * hash2(i, 5), [PINK, CREAM, RED][Math.floor((a + .4) / (TAU / 8)) % 3]]); }
  for (let i = 0; i < 26; i++) { const a = (i + .5) / 26 * TAU, x = Math.sin(a) * 9.5, z = Math.cos(a) * 9.5; if (Math.abs(x) < 2.4 || (z < 0 && Math.abs(x) < 5.6)) continue; beds.push([x, z, .9 + .3 * hash2(i, 8), [RED, PINK][i % 2]]); }
  const bushes = createRoseBushes(THREE, land, beds), own = createRoseBushes(THREE, land, [[G.bush[0], G.bush[1], 1.12, RED]], { name: 'Father’s rose bush', blooms: 9 });
  scatter(THREE, land, roseGeometry(THREE, undefined, true).rotateX(1.2), 'Arch roses', arched, { painted: true });
  const rose = createEnchantedRose(THREE, scene, kit, G.rose, { petals, sound }); let gateAge = 9, castleAge = 9;
  const garden = { land, keep, gate, rose, open: 0, shine: 0, bloom(k) { bushes.bloom(k); own.bloom(k); },
    targets: [rose.target, { id: 'castle', object: keep.object, hit: createHitBox(THREE, keep.object, { radius: 7, y: 6 }), onTap() { castleAge = 0; sound('door'); } }, { id: 'estate-gate', object: gate.object, hit: createHitBox(THREE, gate.object, { radius: 2, y: 2.4 }), onTap() { gateAge = 0; sound('door'); } }],
    update(dt) { gateAge += dt; castleAge += dt; gate.open(Math.max(garden.open, hold(gateAge, [0, 2.4], .9))); const k = hold(castleAge, [0, 2.4], .9); keep.light(Math.max(k, garden.shine)); keep.door(k); rose.update(dt); },
    reset() { gateAge = castleAge = 9; garden.open = garden.shine = 0; rose.reset(); garden.bloom(1); } };
  return garden;
}
