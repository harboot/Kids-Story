import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The small intestine: a round clearing in a maze of villi, the soft fingers that take in
// what is good in food. The dome is whole, so nothing shows through.
export const CLEARING = Object.freeze({ radius: 9.6, wall: 15.5 });
const VILLI = 150;

export function createIntestine(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Small intestine'), color = new THREE.Color();
  const dome = new THREE.SphereGeometry(CLEARING.wall, 48, 16, 0, TAU, 0, Math.PI * .56).toNonIndexed(), at = dome.attributes.position, colors = [];
  const tints = [0xd9707c, 0xe47e86, 0xee8e90].map(hex => new THREE.Color(hex));
  for (let i = 0; i < at.count; i += 3) { color.copy(tints[Math.floor(chance(i) * 3)]); for (let k = 0; k < 3; k++) colors.push(color.r, color.g, color.b); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  mesh(dome, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, object).name = 'Maze wall';
  mesh(new THREE.CircleGeometry(CLEARING.wall, 56).rotateX(-Math.PI / 2), matte(0xf39aa0), 0, -.03, 0, 1, 1, 1, object).name = 'Maze floor';
  // The carpet: tiny bumps (the smallest fingers of all).
  const carpet = createInstances(THREE, object, 'Carpet', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 420);
  for (let i = 0; i < 420; i++) { const r = 14 * Math.sqrt(chance(i + 7)), a = i * 2.39996; carpet.put(i, [Math.sin(a) * r, 0, Math.cos(a) * r], [.14 + .12 * chance(i), .05 + .05 * chance(i + 2), .14 + .12 * chance(i + 4)]); carpet.color(i, [0xffb0b4, 0xf7a0aa, 0xffc0c0][i % 3]); }

  // Villi stand all round, leaving a way in (+z) and a way on (-z). They sway like sea grass.
  const spots = [];
  for (let i = 0; spots.length < VILLI && i < 900; i++) {
    const a = i * 2.39996, r = CLEARING.radius + .4 + 4.4 * chance(i + 11), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (Math.abs(x) < 2.6 && r < 14) continue;
    spots.push({ x, z, high: 1.6 + 3.4 * chance(i + 20) + (r - CLEARING.radius) * .5, wide: .75 + .5 * chance(i + 33), phase: chance(i + 50) * TAU });
  }
  const shape = new THREE.CapsuleGeometry(.5, 1, 4, 10).translate(0, 1, 0); // 2.5 high... from -.25 to 2.25 ... foot sunk in the floor
  const villi = createInstances(THREE, object, 'Villi', shape, new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x806060, shininess: 40 }), spots.length);
  spots.forEach((s, i) => villi.color(i, [0xff8f9c, 0xf77f92, 0xffa0a6, 0xf08898][i % 4]));
  let time = 0;
  const maze = {
    /** How much the fingers lean towards the middle, 0..1: they reach for the food. */ reach: 0,
    update(dt) {
      time += dt;
      spots.forEach(({ x, z, high, wide, phase }, i) => {
        const yaw = Math.atan2(-x, -z), lean = .07 * Math.sin(time * 1.2 + phase) + .22 * maze.reach * (.7 + .3 * Math.sin(time * 3 + phase));
        villi.put(i, [x, 0, z], [wide, high / 2, wide], [lean, yaw, .06 * Math.sin(time * .9 + phase * 2)]);
      });
    },
    reset() { time = 0; maze.reach = 0; },
  };
  maze.update(0);
  return maze;
}

/** Sweet energy and vitamins, little beads that leave Pipo for the fingers: `show(amount, time)`. */
export function createBeads(THREE, scene, { count = 70 } = {}) {
  const beads = createInstances(THREE, scene, 'Vitamin beads', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), count);
  for (let i = 0; i < count; i++) beads.color(i, [0xffd83a, 0xffd83a, 0xff9a2a, 0x9ee04a, 0x6ad8ff][i % 5]);
  return {
    hide() { beads.mesh.visible = false; },
    show(amount, time) {
      beads.mesh.visible = amount > .01;
      for (let i = 0; i < count; i++) {
        const u = (time * .42 + chance(i)) % 1, a = i * 2.39996, r = .6 + 9 * u;
        beads.put(i, [Math.sin(a) * r, .9 + 1.6 * Math.sin(Math.PI * u) * (.5 + chance(i + 6)), Math.cos(a) * r], Math.max(.0001, amount * (.07 + .07 * chance(i + 30)) * Math.min(1, u * 8, (1 - u) * 8)));
      }
    },
    /** Beads that circle round Pipo: `ring(amount, time, [x, y, z])`. */
    ring(amount, time, [x, y, z]) {
      beads.mesh.visible = amount > .01;
      for (let i = 0; i < count; i++) {
        const a = i / count * TAU * 3 + time * 2.4, r = 1.35 + .35 * (i % 3);
        beads.put(i, [x + Math.sin(a) * r, y + .25 + 1.3 * (i / count) + .15 * Math.sin(time * 4 + i), z + Math.cos(a) * r], Math.max(.0001, amount * (.07 + .06 * chance(i + 30))));
      }
    },
  };
}
