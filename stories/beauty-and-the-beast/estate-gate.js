import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { hash2 } from '../../core/terrain.js';
import { castle } from './castle.js';
import { scatter, treeGeometry } from './greenery.js';
import { PINK, createRoseBushes } from './roses.js';
import { createSwallowGate } from './swallow-gate.js';
import { createWoods } from './woods.js';

// The outer gate of the Beast's land: a stone-edged avenue of cypresses that runs from the forest,
// through the Gate of Swallows, to the castle far behind.
export const GATE_Z = -4, CASTLE_Z = -42;
export function gateGround(x, z) {
  const side = Math.abs(x);
  if (Math.abs(z - GATE_Z) < 1.05 && side >= 3.3 && side <= 5.4) return 8;
  if (Math.abs(z - GATE_Z) < .55 && side > 5.3 && side < 15) return 2.4;
  if (Math.hypot(x + 4.1, z - 2.2) < .5) return 3;
  if (z < CASTLE_Z + 3 && z > CASTLE_Z - 9 && side < 12) return 14;
  return Math.hypot(x, z) > 15 && !(side < 3 && z < 0) ? 9 : 0;
}
const road = (x, z) => Math.abs(x) < 3.1 && z < 30;
const clear = (x, z) => (Math.abs(x) < 6.6 && z > -30 && z < 14) || (Math.abs(z - GATE_Z) < 2.3 && Math.abs(x) < 17) || (Math.abs(x) < 15 && z < -28 && z > -56) || Math.hypot(x, z) < 11;

export function createEstateGate({ THREE, scene, kit, sound }) {
  const { land } = createWoods(THREE, scene, { season: 'morning', road, clear, from: 11, tufts: 1500, reach: 17, pines: .7, poplars: .12 });
  const keep = castle(THREE, scene, kit, CASTLE_Z, { roses: true }); keep.object.scale.setScalar(1.3); keep.object.rotation.y = .12;
  const gate = createSwallowGate(THREE, scene, kit, GATE_Z, { walls: true }), cube = new THREE.BoxGeometry(1, 1, 1);
  // Paving slabs between kerbs.
  const slabs = []; for (let j = 0, z = 9.5; z > -37; z -= 1.02, j++) for (let i = 0; i < 4; i++) { const h = hash2(i, j), x = (i - 1.5) * 1.5 + (j % 2 ? .2 : -.2); slabs.push([x, .012, z, 1.42, .05, .95, (h - .5) * .05, [0xd8c8ac, 0xcdbb9e, 0xe2d4ba, 0xc8b89e][Math.floor(h * 4)]]); }
  scatter(THREE, land, cube, 'Avenue paving', slabs);
  const kerb = []; for (let z = 9.5; z > -37; z -= 1.2) for (const s of [-1, 1]) if (Math.abs(z - GATE_Z) > 1.2) kerb.push([s * 3.2, .1, z, .3, .24, 1.12, 0, [0xe9e0d0, 0xd9cfbe][Math.round(z) & 1]]); scatter(THREE, land, cube, 'Avenue kerb', kerb);
  const rows = []; for (let i = 0; i < 13; i++) for (const s of [-1, 1]) { const z = -7.4 - i * 2.3, h = 5 + .8 * hash2(i, s + 4); rows.push([s * 4.7, 0, z, h * .8, h, h * .8, i, [0xd8ead0, 0xc4dcc4][i % 2]]); } for (const [x, z] of [[-6.6, 3.6], [6.6, 3.6], [-6.9, 7.4], [6.9, 7.4]]) rows.push([x, 0, z, 3.8, 5.2, 3.8, z, 0xd8ead0]);
  scatter(THREE, land, treeGeometry(THREE, 'poplar', { greens: [0x2f6a50, 0x468464, 0x66a078] }), 'Avenue cypresses', rows, { painted: true });
  const ivy = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 0); for (let i = 0; i < 150; i++) { const s = i % 2 ? 1 : -1, u = hash2(i, 51), x = s * (5.6 + 9 * u), y = 1.9 * hash2(i, 52); ivy.add(ball, [0x3f7552, 0x5a9460, 0x4c8658][i % 3], { at: [x, y, GATE_Z + .42], turn: [i, i * 2, 0], scale: [.34, .24, .12] }); } for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, y = 4.6 * hash2(i, 53); ivy.add(ball, [0x3f7552, 0x5a9460][i % 4 >> 1], { at: [s * (4.3 + .8 * Math.sin(i * 3)) * .98, y, GATE_Z + .95], turn: [i, i, 0], scale: [.26, .24, .1] }); } ivy.mesh('Ivy', land, { flatShading: true });
  createRoseBushes(THREE, land, [[-4.5, -2.2, .9, PINK], [4.5, -2.2, .95, PINK], [-6.3, -2.6, .8, PINK], [6.4, -2.5, .85, PINK], [-4.6, 5.6, .8, PINK], [4.7, 5.2, .85, PINK]]);
  // The road lantern.
  const { mesh, box, matte } = kit, metal = matte(0x294e58), gold = matte(0xe1b06b), lamp = addGroup(THREE, scene, 'Road lantern', -4.1, 0, 2.2), light = new THREE.MeshLambertMaterial({ color: 0xffdaa1, emissive: 0xfbbb59, emissiveIntensity: .42 });
  mesh(new THREE.CylinderGeometry(.07, .1, 2.2, 8), metal, 0, 1.1, 0, 1, 1, 1, lamp); mesh(new THREE.CylinderGeometry(.2, .26, .2, 8), metal, 0, .1, 0, 1, 1, 1, lamp); mesh(box, light, 0, 2.42, 0, .32, .44, .32, lamp); for (const y of [2.17, 2.67]) mesh(box, metal, 0, y, 0, .46, .07, .46, lamp); for (const x of [-.18, .18]) for (const z of [-.18, .18]) mesh(box, metal, x, 2.42, z, .035, .46, .035, lamp); mesh(new THREE.ConeGeometry(.33, .29, 4).rotateY(Math.PI / 4), metal, 0, 2.84, 0, 1, 1, 1, lamp); mesh(kit.round, gold, 0, 3.02, 0, .06, .09, .06, lamp);
  let gateAge = 9, lampAge = 9, castleAge = 9;
  return { keep, gate, open: .35,
    targets: [{ id: 'estate-gate', object: gate.object, hit: createHitBox(THREE, gate.object, { radius: 1.9, y: 1.65 }), onTap() { gateAge = 0; sound('door'); } }, { id: 'road-lantern', object: lamp, hit: createHitBox(THREE, lamp, { radius: .7, y: 2 }), onTap() { lampAge = 0; sound('glimmer'); } }, { id: 'castle', object: keep.object, hit: createHitBox(THREE, keep.object, { radius: 7, y: 6 }), onTap() { castleAge = 0; sound('door'); } }],
    update(dt) { gateAge += dt; lampAge += dt; castleAge += dt; gate.open(Math.max(this.open, hold(gateAge, [0, 2.4], .9))); light.emissiveIntensity = .42 + 1.3 * hold(lampAge, [0, 1.8], .7); const k = hold(castleAge, [0, 2.4], .9); keep.light(k); keep.door(k); },
    reset() { gateAge = lampAge = castleAge = 9; this.open = .35; } };
}
