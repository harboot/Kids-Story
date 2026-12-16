import { addGroup } from '../../core/geometry.js';
import { around, place } from './layout.js';

// The little Moon base round the deck. These are the look-alikes the letters hide
// among: round dome houses beside the A house, gas bottles beside the B tower, solar
// panels and a glass greenhouse beside the E tower, crates and an ordinary antenna.
export const BASE_LAYOUT = Object.freeze({
  domes: [around(9, 13), around(41, 13.5)],
  bottles: [around(84, 9.4), around(88, 9.8), around(103, 9.3), around(107, 9.9)],
  rover: around(196, 9),
  greenhouse: around(266, 12.5),
  panels: [around(298, 8.6), around(306, 8.8), around(314, 9)],
  crates: around(322, 8),
  antenna: around(331, 9.5),
  flag: around(60, 4.6),
  lamps: [around(45, 3.2), around(135, 3.2), around(225, 3.2), around(315, 3.2)],
});

const WHITE = 0xe9ecf3, GREY = 0x9aa3b5, ORANGE = 0xf07a2e, BLUE = 0x2b4fa8, WINDOW = 0x79d2ff;

/** A round dome house with a round door and a little window. */
export function createDomeHouse(THREE, kit, parent, spot, name = 'Dome house') {
  const { mesh, matte, round } = kit;
  const house = place(addGroup(THREE, parent, name), spot);
  mesh(new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), matte(WHITE), 0, 0, 0, 1.7, 1.7, 1.7, house);
  mesh(new THREE.CylinderGeometry(1, 1, 1, 14), matte(GREY), 0, .1, 0, 1.78, .2, 1.78, house);
  const glow = new THREE.MeshLambertMaterial({ color: WINDOW, emissive: 0x1b5d88, flatShading: true });
  mesh(round, glow, .75, 1.05, 1.15, .26, .26, .08, house).name = 'Dome window';
  mesh(new THREE.TorusGeometry(.5, .08, 4, 14), matte(ORANGE), 0, .5, 1.63, 1, 1, 1, house);
  const door = addGroup(THREE, house, 'Dome door', -.5, .5, 1.62);
  mesh(new THREE.CylinderGeometry(.48, .48, .06, 14), matte(GREY), .5, 0, 0, 1, 1, 1, door).rotation.x = Math.PI / 2;
  return { house, door, glow };
}

/** A pipe between two points on the ground, raised on little legs. */
function pipe(THREE, kit, parent, a, b, y = .45) {
  const { mesh, matte, box } = kit;
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const run = addGroup(THREE, parent, '', (a.x + b.x) / 2, y, (a.z + b.z) / 2, Math.atan2(b.x - a.x, b.z - a.z));
  mesh(new THREE.CylinderGeometry(.13, .13, 1, 8), matte(GREY), 0, 0, 0, 1, length, 1, run).rotation.x = Math.PI / 2;
  for (let k = -1; k <= 1; k++) mesh(box, matte(0x6d7486), 0, -y / 2, k * length * .35, .1, y, .1, run);
}

export function createMoonBase(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit;
  const L = BASE_LAYOUT, base = addGroup(THREE, scene, 'Moon base');
  const domes = L.domes.map((spot, i) => createDomeHouse(THREE, kit, base, spot, `Dome house ${i + 1}`));
  // Pipes join the two domes to the middle of the row (where the A house stands).
  const middle = around(25, 13.2);
  for (const spot of L.domes) pipe(THREE, kit, base, spot, middle);
  pipe(THREE, kit, base, around(25, 10.5), around(95, 8.4), .3);

  // Gas bottles and a low fence round the oxygen corner.
  const bottles = addGroup(THREE, base, 'Gas bottles');
  L.bottles.forEach((spot, i) => {
    mesh(new THREE.CylinderGeometry(.28, .28, 1.3, 10), matte(i % 2 ? WHITE : 0x8fd0ff), spot.x, .65, spot.z, 1, 1, 1, bottles);
    mesh(round, matte(GREY), spot.x, 1.32, spot.z, .26, .16, .26, bottles);
  });
  const fence = addGroup(THREE, base, 'Fence');
  for (let a = 78; a <= 113; a += 5) {
    const post = around(a, 11.6);
    mesh(box, matte(GREY), post.x, .4, post.z, .08, .8, .08, fence);
  }
  for (let a = 78; a < 113; a += 5) {
    const from = around(a, 11.6), to = around(a + 5, 11.6);
    const rail = mesh(box, matte(ORANGE), (from.x + to.x) / 2, .62, (from.z + to.z) / 2, .05, .06, Math.hypot(to.x - from.x, to.z - from.z), fence);
    rail.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
  }

  // The moon rover parked near the telescope hill.
  const rover = place(addGroup(THREE, base, 'Moon rover'), L.rover);
  rover.rotation.y += Math.PI / 2;
  const chassis = addGroup(THREE, rover, 'Rover chassis');
  mesh(box, matte(WHITE), 0, .75, 0, 2.2, .35, 1.3, chassis);
  mesh(box, matte(ORANGE), -.4, 1.05, 0, .9, .3, 1.1, chassis);
  mesh(box, matte(GREY), .7, 1.2, 0, .08, .6, .08, chassis);
  mesh(new THREE.CylinderGeometry(.35, .1, .12, 10), matte(GREY), .7, 1.55, 0, 1, 1, 1, chassis).name = 'Rover dish';
  const wheels = [];
  for (const x of [-.8, .8]) for (const z of [-.72, .72]) {
    const wheel = addGroup(THREE, rover, 'Rover wheel', x, .38, z);
    mesh(new THREE.CylinderGeometry(.38, .38, .25, 10), matte(0x3d4252), 0, 0, 0, 1, 1, 1, wheel).rotation.x = Math.PI / 2;
    mesh(box, matte(GREY), 0, 0, 0, .5, .12, .27, wheel);
    wheels.push(wheel);
  }

  // A glass greenhouse dome with little plants inside.
  const greenhouse = place(addGroup(THREE, base, 'Greenhouse'), L.greenhouse);
  const glass = new THREE.MeshLambertMaterial({ color: 0xbfeaff, emissive: 0x24506a, flatShading: true, transparent: true, opacity: .45, depthWrite: false });
  mesh(new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), glass, 0, .2, 0, 2.1, 2, 2.1, greenhouse).name = 'Greenhouse glass';
  mesh(new THREE.CylinderGeometry(1, 1, 1, 12), matte(GREY), 0, .1, 0, 2.15, .2, 2.15, greenhouse);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    mesh(new THREE.TorusGeometry(2.1, .04, 3, 12, Math.PI), matte(GREY), 0, .2, 0, 1, 1, 1, greenhouse).rotation.y = a;
  }
  const plants = addGroup(THREE, greenhouse, 'Greenhouse plants', 0, .2, 0);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.2, r = i ? 1.1 : 0;
    mesh(kit.facet, matte(i % 2 ? 0x56b85a : 0x7fd16a), Math.cos(a) * r, .45, Math.sin(a) * r, .35, .55, .35, plants);
    if (i % 3 === 0) mesh(round, matte(0xff6a5a), Math.cos(a) * r, .8, Math.sin(a) * r, .12, .12, .12, plants);
  }

  // Ordinary solar panels tilted on the ground (the E tower's look-alikes).
  const panels = addGroup(THREE, base, 'Ground solar panels');
  for (const spot of L.panels) {
    const panel = place(addGroup(THREE, panels, '', spot.x, 0, spot.z), spot);
    mesh(box, matte(GREY), 0, .35, 0, .1, .7, .1, panel);
    const face = mesh(box, matte(BLUE), 0, .75, 0, 1.4, .06, .9, panel);
    face.rotation.x = -.5;
  }

  // Crates and an ordinary antenna mast.
  const crates = place(addGroup(THREE, base, 'Crates'), L.crates);
  const topCrate = addGroup(THREE, crates, 'Top crate', .45, .9, .1);
  for (const [x, y, z, s, parent] of [[0, .45, 0, .9, crates], [1, .4, .2, .8, crates], [0, .4, 0, .8, topCrate], [-.9, .35, .3, .7, crates]]) {
    mesh(box, matte(s > .85 ? 0xd9a35a : 0xc28a45), x, y, z, s, s, s, parent);
    mesh(box, matte(0x8a5f2c), x, y, z, s * 1.02, s * .15, s * 1.02, parent);
  }
  const antenna = place(addGroup(THREE, base, 'Antenna'), L.antenna);
  mesh(box, matte(GREY), 0, 1.6, 0, .12, 3.2, .12, antenna);
  for (let k = 0; k < 4; k++) mesh(box, matte(GREY), 0, 1 + k * .55, 0, .9 - k * .18, .05, .05, antenna);
  const beacon = new THREE.MeshLambertMaterial({ color: 0xff4d4d, emissive: 0xaa1010, flatShading: true });
  mesh(round, beacon, 0, 3.3, 0, .14, .14, .14, antenna).name = 'Antenna beacon';

  // A flag beside the deck, and landing lamps round it.
  const flag = place(addGroup(THREE, base, 'Flag'), L.flag);
  mesh(box, matte(GREY), 0, 1.1, 0, .06, 2.2, .06, flag);
  const cloth = addGroup(THREE, flag, 'Flag cloth', .03, 1.9, 0);
  mesh(box, matte(0xffd24a), .45, 0, 0, .9, .55, .03, cloth);
  mesh(kit.facet, matte(0xf05a5a), .45, 0, .02, .16, .16, .02, cloth);
  const lamp = new THREE.MeshLambertMaterial({ color: 0xffe2a0, emissive: 0xc98a20, flatShading: true });
  for (const spot of L.lamps) {
    mesh(box, matte(GREY), spot.x, .15, spot.z, .25, .3, .25, base);
    mesh(round, lamp, spot.x, .38, spot.z, .12, .12, .12, base).name = 'Landing lamp';
  }
  return { base, domes, bottles, rover, chassis, wheels, greenhouse, plants, panels, crates, topCrate, antenna, beacon, flag, cloth };
}
