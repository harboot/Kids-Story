import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createBicycle } from './bicycle.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// A corner in Dayton, Ohio, about 1896: the brothers' bicycle shop, cut open at the front like
// a doll's house, a side street beside it and an avenue with an electric trolley behind.
export const SHOP = Object.freeze({ left: -6.6, right: 1.25, back: -6.2, front: -.95, height: 3.6, top: 7.6 });
export const STREET = Object.freeze({
  side: Object.freeze([2.7, 7.6]), avenue: Object.freeze([-14.5, -9.5]), press: Object.freeze([-5.1, -3.2]), tools: Object.freeze([-1.6, -5.95]), stove: Object.freeze([.45, -5]),
  high: Object.freeze([-5.1, .55]), lamp: Object.freeze([8.4, 1.3]), pump: Object.freeze([.98, 1.18]), perch: Object.freeze([1.72, 3.42, -.45]),
});
const P = SHOP;

/** What the camera must clear at (x, z): the shop, the houses over the road and the lamp. */
export function streetGround(x, z) {
  if (x < P.right + .5 && z < P.front + .5) return 9;
  if (x > 9 || z < -15) return 9;
  if (Math.hypot(x - STREET.lamp[0], z - STREET.lamp[1]) < .6) return 4.4;
  return Math.hypot(x - STREET.high[0], z - STREET.high[1]) < 1 ? 1.9 : 0;
}

const LETTERS = { W: [[0, 1, .25, 0], [.25, 0, .5, .7], [.5, .7, .75, 0], [.75, 0, 1, 1]], R: [[.1, 0, .1, 1], [.1, 1, .8, .85], [.8, .85, .8, .6], [.8, .6, .1, .48], [.35, .48, .9, 0]], I: [[.5, 0, .5, 1]], G: [[.9, .85, .3, 1], [.3, 1, .08, .5], [.08, .5, .3, 0], [.3, 0, .9, .12], [.9, .12, .9, .48], [.9, .48, .55, .48]], H: [[.12, 0, .12, 1], [.88, 0, .88, 1], [.12, .5, .88, .5]], T: [[0, 1, 1, 1], [.5, 0, .5, 1]], C: [[.9, .88, .35, 1], [.35, 1, .08, .5], [.08, .5, .35, 0], [.35, 0, .9, .12]], Y: [[0, 1, .5, .5], [1, 1, .5, .5], [.5, .5, .5, 0]], L: [[.12, 1, .12, 0], [.12, 0, .85, 0]], E: [[.12, 0, .12, 1], [.12, 1, .85, 1], [.12, .5, .7, .5], [.12, 0, .85, 0]], O: [[.5, 1, .1, .5], [.1, .5, .5, 0], [.5, 0, .9, .5], [.9, .5, .5, 1]] };
/** Painted letters of thin boxes, centred on x: no fonts or pictures needed. */
function write(kit, parent, text, material, { x = 0, y = 0, z = 0, size = .4 }) {
  const step = size * .92, start = x - (text.length - 1) * step / 2 - size * .3;
  [...text].forEach((letter, i) => { for (const [ax, ay, bx, by] of LETTERS[letter] ?? []) { const dx = (bx - ax) * size * .62, dy = (by - ay) * size, one = kit.mesh(kit.box, material, start + i * step + (ax + bx) / 2 * size * .62, y + (ay + by) / 2 * size, z, size * .13, Math.hypot(dx, dy) + size * .1, .03, parent); one.rotation.z = -Math.atan2(dx, dy); } });
}

export function createStreet(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), basic = color => new THREE.MeshBasicMaterial({ color, fog: false });
  const wood = matte(0x8a5a34), oak = matte(0xb07c48), dark = matte(0x4a3428), iron = matte(0x34343e), steel = matte(0xb8bcc6), brass = matte(0xe0b044), white = matte(0xf8f0e0), cream = matte(0xf0dcb0), red = matte(0xb8443a), green = matte(0x2f6a54), blue = matte(0x3f6a9a), glass = matte(0x7aa4b8), stone = matte(0xc8bca8);
  // Morning sky with a low sun and small clouds.
  const geometry = new THREE.SphereGeometry(100, 24, 18), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xffe8c8), high = new THREE.Color(0x6ab0e0), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / 100 / .5))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Morning sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(4, 28), basic(0xfff2c0), 46, 24, -76).lookAt(0, 2, 0);
  const clouds = createInstances(THREE, scene, 'Clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xfffaf0, emissive: 0x8a8a8a, flatShading: true, fog: false }), 40);
  const blow = time => { for (let i = 0; i < 40; i++) { const g = Math.floor(i / 5), j = i % 5, x = -70 + ((g * 21 + time * .5) % 160), s = 2.4 + 1.8 * hash2(i, 3); clouds.put(i, [x + (j - 2) * 3, 26 + 14 * hash2(g, 5) + (j % 2) * 1.4, -70 + 8 * hash2(g, 7)], [s * 1.3, s * .65, s]); } };

  const [s0, s1] = STREET.side, [a0, a1] = STREET.avenue;
  scene.add(createPatternGround(THREE, { size: 90, segments: 150, jitter: .12, name: 'Dayton streets',
    tint(x, z, h) {
      const road = (x > s0 && x < s1) || (z > a0 && z < a1) || z > 3.4;
      if (z > P.back && z < P.front && x > P.left && x < P.right) return pickTone([0xa87a4c, 0x9a6c42, 0xb48656], hash2(Math.floor(x / .5), 3) * .8 + h * .2);
      if (road) return pickTone([0xa88e7c, 0x9a8272, 0xb49a88, 0x8e7868], hash2(Math.floor(x / .6), Math.floor(z / .6)) * .75 + h * .25);
      return pickTone([0xd0c4b0, 0xc4b8a4, 0xdacebc], hash2(Math.floor(x / 1.2), Math.floor(z / 1.2)) * .8 + h * .2);
    } }));
  for (const x of [s0 - .06, s1 + .06]) for (const [z0, z1] of [[a1, 3.4], [-40, a0]]) mesh(box, stone, x, .05, (z0 + z1) / 2, .16, .12, z1 - z0); // kerbs

  shop(THREE, scene, kit, { drum, write });
  // Shops and houses over the side street, along the avenue and behind the reader.
  const front = (x, z, yaw, w, h, tint, { awning, roof = 0x5a4a44, porch = false } = {}) => {
    const house = addGroup(THREE, scene, 'Town house', x + .0137, .0043, z + .0113, yaw), wall = matte(tint), storeys = Math.max(2, Math.round(h / 2.6));
    mesh(box, wall, 0, h / 2, -2, w, h, 4, house); mesh(box, matte(roof), 0, h + .12, -1.9, w + .3, .3, 4.4, house); mesh(box, white, 0, h - .25, .06, w + .1, .2, .2, house); for (let i = 0; i < Math.floor(w / .5); i++) mesh(box, white, -w / 2 + .3 + i * .5, h - .45, .06, .12, .22, .14, house);
    for (let floor = 1; floor < storeys; floor++) for (let i = 0; i < 3; i++) { const wx = (i - 1) * w * .3, wy = .9 + floor * h / storeys; mesh(box, white, wx, wy, .03, .78, 1.3, .1, house); mesh(box, glass, wx, wy, .07, .58, 1.1, .08, house); mesh(box, white, wx, wy, .11, .58, .05, .05, house); mesh(box, wall === red ? white : stone, wx, wy + .72, .06, .95, .14, .16, house); }
    mesh(box, dark, -w * .3, 1.05, .04, .95, 2.1, .1, house); mesh(box, glass, w * .14, 1.35, .04, w * .5, 1.5, .1, house); mesh(box, wood, w * .14, .5, .06, w * .54, .25, .16, house);
    if (awning) for (let i = 0; i < 7; i++) { const cloth = mesh(box, i % 2 ? white : matte(awning), -w * .42 + (i + .5) * w * .12, 2.45, .62, w * .12, .06, 1.35, house); cloth.rotation.x = .42; }
    if (porch) { for (const s of [-1, 1]) mesh(drum(.08, .1, 2.5, 8), white, s * w * .4, 1.25, 1.2, 1, 1, 1, house); mesh(box, matte(roof), 0, 2.6, .7, w, .14, 1.6, house); }
    return house;
  };
  [[0, 0xb8604a, 0xc8483e], [-6.2, 0xe0c890, 0x3f7a6a], [6.6, 0x8a5a78, 0xe0a83c]].forEach(([z, tint, awning], i) => front(9.9, z, -Math.PI / 2, 5.6, 5.6 + i * .9, tint, { awning }));
  [[-22, 6.2, 0xc87a58, 0], [-15.6, 7.4, 0xb0503e, 0x3f6a9a], [-9.2, 5.8, 0xe4d2a8, 0xb8443a], [-2.8, 8, 0xa85a48, 0], [10.6, 7.2, 0xc06a4c, 0x2f6a54], [17, 5.8, 0xd8c098, 0], [23.4, 6.8, 0x9a5244, 0xe0a83c]].forEach(([x, h, tint, awning]) => front(x, -17, 0, 5.9, h, tint, { awning }));
  for (const [x, z, yaw, tint] of [[-12, 11, Math.PI, 0xe8dcc0], [-4, 12, Math.PI, 0xc8d4c0], [4.6, 12, Math.PI, 0xf0d8b8], [12.5, 11, Math.PI, 0xd0c8dc]]) front(x, z, yaw, 5.4, 5, tint, { roof: 0x6a4a40, porch: true });
  const church = addGroup(THREE, scene, 'Church', 5.2, 0, -30); mesh(box, stone, 0, 4.5, 0, 3, 9, 3, church); mesh(new THREE.ConeGeometry(2.3, 6.5, 4).rotateY(Math.PI / 4), matte(0x4a5a64), 0, 12.2, 0, 1, 1, 1, church); mesh(drum(.7, .7, .12, 18).rotateX(Math.PI / 2), white, 0, 7.2, 1.52, 1, 1, 1, church); mesh(box, dark, 0, 7.4, 1.6, .08, .45, .04, church); mesh(box, dark, .16, 7.2, 1.6, .34, .08, .04, church);
  // Street trees, and poles with telephone wires along the avenue.
  for (const [x, z, h] of [[-9.6, 1.6, 3.6], [-10.4, -8.3, 4.2], [9, -4.4, 3.3], [9, 4.2, 3.4], [-1.4, -8, 3.4], [14, -8.3, 4]]) { mesh(drum(.12, .18, h * .55, 7), wood, x, h * .27, z); for (const [dx, dy, dz, r] of [[0, .78, 0, .3], [-.18, .62, .1, .22], [.19, .64, -.08, .23], [.03, .95, .03, .2]]) mesh(round, matte(dx > 0 ? 0x7ab054 : 0x68a04a), x + dx * h, dy * h, z + dz * h, r * h, r * h * .85, r * h); }
  for (let i = 0; i < 6; i++) { const x = -26 + i * 10.5; mesh(drum(.08, .12, 7, 7), dark, x, 3.5, -15.1); for (const y of [6.3, 6.7]) { mesh(box, dark, x, y, -15.1, .08, .08, 1.3); if (i < 5) for (const dz of [-.55, .55]) mesh(box, iron, x + 5.25, y + .06, -15.1 + dz, 10.5, .015, .015); } }
  mesh(box, iron, 0, 4.6, -12, 90, .02, .02); for (const s of [-1, 1]) mesh(box, steel, 0, .035, -12 + s * .6, 90, .05, .07);

  // The trolley passes on the avenue and rings its gong.
  prop('trolley', 'Trolley', [0, -12], 0, { y: 1.7, radius: 2.4 }, 'gong', object => {
    const car = addGroup(THREE, object, 'Trolley car'); mesh(box, green, 0, 1, 0, 5.4, .9, 1.7, car); mesh(box, cream, 0, 1.95, 0, 5.2, 1.05, 1.6, car); mesh(box, matte(0xa83c36), 0, 2.6, 0, 6, .2, 2, car); mesh(box, cream, 0, 2.82, 0, 3.6, .28, 1.2, car); mesh(box, brass, 0, 1.44, 0, 5.46, .06, 1.76, car);
    for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) mesh(box, glass, -2.05 + i * .82, 1.98, s * .82, .58, .74, .05, car); mesh(box, glass, s * 2.62, 1.98, 0, .05, .74, 1.1, car); mesh(round, matte(0xffe8a0), s * 2.76, 1.1, 0, .1, .16, .16, car); mesh(box, wood, s * 2.95, .55, 0, .55, .1, 1.5, car); for (const x of [-1.5, 1.5]) mesh(drum(.36, .36, .1, 14).rotateX(Math.PI / 2), iron, x, .38, s * .62, 1, 1, 1, car); }
    for (const [x, tint, hair] of [[-1.6, 0x8a4a6a, 0x3a2418], [.1, 0x3f6a9a, 0x8a5a30], [1.4, 0xc87a3a, 0x241814]]) { mesh(round, matte(0xe8b494), x, 2, .55, .15, .18, .15, car); mesh(round, matte(hair), x, 2.09, .52, .165, .13, .16, car); mesh(round, matte(tint), x, 1.66, .5, .22, .2, .18, car); }
    const pole = mesh(drum(.03, .04, 2.3, 6), iron, -.7, 3.75, 0, 1, 1, 1, car); pole.rotation.z = .55;
    let last = 0, x = -24;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; if (time === 0) x = -24; x += dt * (2.4 - 1.2 * amount); if (x > 42) x = -42; car.position.x = x; car.position.y = .03 * amount * Math.sin(time * 9); };
  });
  // A delivery horse waits over the road with a wagon of barrels.
  prop('horse', 'Delivery horse', [6.613, -5.411], .1, { y: 1.3, radius: 1.3 }, 'neigh', object => {
    const horse = addGroup(THREE, object, 'Horse', 0, 0, 1), coat = matte(0x9a6238), mane = matte(0x3a261c), pale = matte(0xf0e0c8);
    mesh(round, coat, 0, 1.25, 0, .4, .42, .85, horse); for (const x of [-.22, .22]) for (const z of [-.55, .55]) { mesh(drum(.1, .07, 1, 7), coat, x, .55, z, 1, 1, 1, horse); mesh(drum(.09, .11, .12, 7), mane, x, .06, z, 1, 1, 1, horse); } mesh(box, dark, 0, 1.3, .35, .84, .12, .12, horse); mesh(box, dark, 0, 1.62, .1, .3, .07, .5, horse);
    const neck = addGroup(THREE, horse, 'Horse neck', 0, 1.45, .65); mesh(drum(.17, .27, .85, 8), coat, 0, .3, .16, 1, 1, 1, neck).rotation.x = .5; mesh(round, coat, 0, .7, .52, .16, .18, .36, neck); mesh(round, pale, 0, .66, .8, .12, .12, .12, neck); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.055, .2, 5), coat, s * .09, .93, .34, 1, 1, 1, neck); mesh(round, mane, s * .145, .76, .52, .028, .038, .038, neck); } for (let i = 0; i < 5; i++) mesh(round, mane, 0, .82 - i * .17, .2 - i * .09, .06, .13, .12, neck);
    const tail = addGroup(THREE, horse, 'Horse tail', 0, 1.45, -.8); mesh(round, mane, 0, -.38, -.08, .1, .45, .1, tail);
    mesh(box, green, 0, .95, -1.75, 1.5, .5, 2.3, object); mesh(box, brass, 0, 1.18, -1.75, 1.54, .06, 2.34, object); for (const s of [-1, 1]) { for (const z of [-2.5, -1]) { mesh(new THREE.TorusGeometry(.5, .055, 6, 18).rotateY(Math.PI / 2), red, s * .85, .55, z, 1, 1, 1, object); for (let i = 0; i < 4; i++) mesh(box, red, s * .85, .55, z, .05, 1, .05, object).rotation.x = i * Math.PI / 4; } mesh(box, wood, s * .42, .95, .3, .06, .06, 2.3, object); }
    for (const [x, z] of [[-.36, -2.4], [.36, -2.3], [0, -1.55]]) { mesh(drum(.3, .3, .75, 12), oak, x, 1.55, z, 1, 1, 1, object); for (const y of [1.32, 1.78]) mesh(drum(.315, .315, .06, 12), iron, x, y, z, 1, 1, 1, object); }
    return (amount, time) => { neck.rotation.x = .1 * Math.sin(time * .8) - .35 * amount + .2 * amount * Math.sin(time * 5); tail.rotation.z = .25 * Math.sin(time * 1.6); };
  });

  // In the shop: a printing press (the brothers were printers too), the tool wall and a stove.
  prop('press', 'Printing press', STREET.press, .75, { y: 1.1, radius: .95 }, 'press', object => {
    mesh(box, iron, 0, .5, 0, 1.1, 1, .7, object); mesh(box, dark, 0, 1.04, .05, 1.3, .1, .95, object); mesh(new THREE.TorusGeometry(.48, .05, 6, 22).rotateY(Math.PI / 2), red, .72, .95, -.1, 1, 1, 1, object); for (let i = 0; i < 3; i++) mesh(box, red, .72, .95, -.1, .04, .92, .05, object).rotation.x = i * Math.PI / 3;
    mesh(drum(.36, .36, .06, 18), steel, 0, 1.72, -.3, 1, 1, 1, object).rotation.x = .9; mesh(box, iron, 0, 1.35, -.32, .3, .6, .12, object);
    const plate = addGroup(THREE, object, 'Press plate', 0, 1.1, -.25); mesh(box, steel, 0, .28, 0, .8, .56, .05, plate); const page = addGroup(THREE, object, 'Printed page', 0, 1.14, .3); mesh(box, white, 0, 0, 0, .46, .012, .6, page); for (let i = 0; i < 6; i++) mesh(box, iron, 0, .01, -.2 + i * .075, .34 - .1 * (i % 3 === 2), .006, .02, page); for (let i = 0; i < 5; i++) mesh(box, white, -.95, .45 + i * .02, .3, .46, .015, .6, object).rotation.y = i * .06; mesh(box, wood, -.95, .22, .3, .6, .44, .7, object);
    return (amount, time, phase) => { plate.rotation.x = 1.35 * amount * Math.max(0, Math.sin(phase * .7)); page.position.set(-.35 * amount, 1.14 + .55 * amount * Math.abs(Math.sin(phase * .35)), .3 + .2 * amount); page.rotation.x = .3 * amount * Math.sin(phase * .7); };
  });
  prop('tools', 'Tool wall', STREET.tools, 0, { y: 2.1, radius: 1.2 }, 'clink', object => {
    mesh(box, oak, 0, 2.1, 0, 2.7, 1.5, .08, object); mesh(box, wood, 0, 1.02, .4, 3, .12, .85, object); for (const s of [-1, 1]) for (const z of [.1, .7]) mesh(box, wood, s * 1.35, .5, z, .12, 1, .12, object); mesh(box, blue, .95, 1.22, .45, .34, .28, .3, object); mesh(box, steel, .95, 1.4, .45, .5, .1, .14, object); mesh(drum(.08, .1, .22), red, -.9, 1.19, .4, 1, 1, 1, object); mesh(box, red, -.35, 1.17, .4, .5, .16, .3, object);
    const hung = Array.from({ length: 8 }, (_, i) => { const tool = addGroup(THREE, object, 'Hung tool', -1.15 + i * .33, 2.65, .08); mesh(box, i % 3 === 1 ? wood : steel, 0, -.28, 0, .05, .5, .03, tool); if (i % 3 === 0) { mesh(new THREE.TorusGeometry(.065, .025, 5, 10, 4.6), steel, 0, -.56, 0, 1, 1, 1, tool); mesh(new THREE.TorusGeometry(.05, .02, 5, 10), steel, 0, -.03, 0, 1, 1, 1, tool); } else if (i % 3 === 1) mesh(box, iron, 0, -.52, 0, .24, .1, .08, tool); else { mesh(box, red, 0, -.12, 0, .07, .24, .05, tool); mesh(box, steel, 0, -.55, 0, .03, .12, .02, tool); } return tool; });
    return (amount, time, phase) => hung.forEach((tool, i) => { tool.rotation.z = .42 * amount * Math.sin(phase * .8 - i * .5) + .015 * Math.sin(time + i); });
  });
  // The old high-wheeler outside, kept for show.
  prop('high-wheeler', 'High-wheel bicycle', STREET.high, 1.15, { y: 1, radius: .95 }, 'ring', object => {
    const spin = (r, z, name) => { const tyre = mesh(new THREE.TorusGeometry(r, .035, 6, 30).rotateY(Math.PI / 2), iron, 0, r + .035, z, 1, 1, 1, object); tyre.name = name; for (let i = 0; i < 8; i++) mesh(box, steel, 0, 0, 0, .01, r * 2, .01, tyre).rotation.x = i / 8 * Math.PI; mesh(drum(.06, .06, .14, 8).rotateZ(Math.PI / 2), brass, 0, 0, 0, 1, 1, 1, tyre); return tyre; };
    const big = spin(.82, .3, 'High wheel'), small = spin(.24, -.95, 'Little wheel'); mesh(new THREE.TorusGeometry(1, .035, 6, 16, 1.5).rotateY(-Math.PI / 2), blue, 0, .75, .02, 1, 1.05, 1, object).rotation.x = -1.5; for (const s of [-1, 1]) mesh(box, blue, s * .07, 1.3, .3, .03, .95, .04, object); mesh(box, steel, 0, 1.86, .32, .72, .035, .035, object); for (const s of [-1, 1]) mesh(round, dark, s * .36, 1.86, .3, .06, .045, .045, object); mesh(round, matte(0x6a3e24), 0, 1.82, -.02, .12, .05, .2, object); mesh(box, wood, 0, .03, .3, .5, .06, .7, object); mesh(box, wood, .16, .35, .3, .05, .7, .05, object).rotation.z = .18;
    let turn = 0, last = 0; return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * 5 * amount; big.rotation.x = turn; small.rotation.x = turn * 3; };
  });
  prop('lamp', 'Street lamp', STREET.lamp, 0, { y: 3, radius: .8 }, 'lamp', object => {
    mesh(drum(.16, .22, .4, 8), green, 0, .2, 0, 1, 1, 1, object); mesh(drum(.06, .08, 2.8, 8), green, 0, 1.7, 0, 1, 1, 1, object); mesh(box, green, 0, 2.75, 0, .6, .05, .05, object); mesh(new THREE.ConeGeometry(.3, .26, 6), green, 0, 3.68, 0, 1, 1, 1, object); const pane = new THREE.MeshLambertMaterial({ color: 0xfff0c0, emissive: 0x3a2a08 }), shade = mesh(drum(.24, .15, .45, 6), pane, 0, 3.34, 0, 1, 1, 1, object); shade.name = 'Lamp glass';
    return amount => { pane.emissive.setHex(0x3a2a08).lerp(c.setHex(0xf0b040), amount); };
  });
  const parked = [[-3.5, -2.35, .55, 0x3f6a9a], [-2.35, -2.5, .55, 0x2f7a5a], [-1.2, -2.65, .55, 0xd89a34]].map(([x, z, yaw, color], i) => createBicycle(THREE, scene, kit, { id: i ? `bicycle-${i + 1}` : 'bicycle', name: `Bicycle for sale ${i + 1}`, x, z, yaw, color, sound }));
  let time = 0; blow(0);
  return {
    targets: [...props.targets, ...parked],
    update(dt) { time += dt; blow(time); props.update(dt); for (const one of parked) one.update(dt); },
    reset() { time = 0; blow(0); props.reset(); for (const one of parked) one.reset(); },
  };
}

/** The shop: brick walls, plank ceiling, sign, awning rail and the upper floor with its windows. */
function shop(THREE, scene, kit, { drum, write }) {
  const { mesh, box, round, matte } = kit, brick = matte(0xb4583f), pale = matte(0xc87456), inside = matte(0xe8d8b4), wood = matte(0x8a5a34), dark = matte(0x4a3428), white = matte(0xf8f0e0), green = matte(0x2a5a4a), gold = matte(0xf0c860), glass = matte(0x7aa4b8), red = matte(0xb8443a), steel = matte(0xb8bcc6), rubber = matte(0x2e2c32), stone = matte(0xd0c4b0);
  const { left: l, right: r, back: b, front: f, height: h, top } = P, w = r - l, cx = (l + r) / 2, cz = (b + f) / 2, d = f - b;
  mesh(box, brick, cx, top / 2, b - .15, w + .6, top, .3); for (const x of [l - .15, r + .15]) mesh(box, brick, x, top / 2, cz, .3, top, d); for (const x of [l + .02, r - .02]) mesh(box, inside, x, h / 2, cz, .04, h, d); mesh(box, inside, cx, h / 2, b + .02, w, h, .04);
  for (const s of [l + .06, r - .06]) mesh(box, wood, s, .55, cz, .08, 1.1, d); mesh(box, wood, cx, .55, b + .06, w, 1.1, .08); mesh(box, wood, cx, h + .05, cz, w, .12, d); for (let i = 0; i < 5; i++) mesh(box, dark, cx, h - .1, b + .6 + i * 1.05, w, .18, .16);
  // Upper floor, sign and cornice.
  mesh(box, brick, cx, (h + top) / 2, f - .1, w + .6, top - h, .3); for (let row = 0; row < 7; row++) for (let i = 0; i < 9; i++) if ((i * 5 + row * 3) % 4 === 0) mesh(box, pale, l + .4 + i * .9 + (row % 2) * .3, h + 1.35 + row * .36, f + .055, .5, .16, .02);
  for (let i = 0; i < 4; i++) { const x = l + 1.05 + i * 1.92; mesh(box, white, x, 6, f + .08, 1, 1.75, .1); mesh(box, glass, x, 6, f + .12, .76, 1.5, .08); mesh(box, white, x, 6, f + .17, .76, .06, .05); mesh(box, white, x, 6, f + .17, .05, 1.5, .05); mesh(box, stone, x, 6.98, f + .1, 1.2, .2, .16); mesh(box, stone, x, 5.05, f + .16, 1.2, .1, .28); for (let j = 0; j < 4; j++) mesh(round, j % 2 ? red : matte(0xf0b0b8), x - .36 + j * .24, 5.22, f + .24, .11, .1, .1); }
  mesh(box, white, cx, top + .1, f + .02, w + .9, .34, .6); for (let i = 0; i < 16; i++) mesh(box, white, l + i * .52, top - .18, f + .14, .16, .26, .22);
  mesh(box, green, cx, h + .48, f + .1, w + .5, .84, .14); mesh(box, gold, cx, h + .92, f + .14, w + .5, .06, .12); mesh(box, gold, cx, h + .04, f + .14, w + .5, .06, .12); write(kit, scene, 'WRIGHT CYCLE CO', gold, { x: cx, y: h + .24, z: f + .2, size: .5 });
  for (const x of [l, r]) mesh(box, green, x, h / 2, f + .02, .34, h, .36); mesh(box, stone, cx, .03, f + .1, w, .06, .3);
  // The hanging wheel sign on the corner, Dot's perch.
  const [px, py, pz] = STREET.perch; mesh(box, dark, px - .05, py - .03, pz, 1.1, .06, .06); mesh(box, dark, r + .1, py - .25, (pz + f) / 2, .06, .06, .6); mesh(new THREE.TorusGeometry(.36, .05, 6, 22), gold, px + .05, py - .52, pz, 1, 1, 1); for (let i = 0; i < 4; i++) mesh(box, gold, px + .05, py - .52, pz, .03, .7, .03).rotation.z = i * Math.PI / 4;
  // Wheels, frames and tyres on the walls; a counter with a till; a stove; boxes of inner tubes.
  for (const [x, y, s] of [[l + .12, 2.5, -4.6], [l + .12, 2.5, -1.9], [r - .12, 2.4, -2], [r - .12, 2.4, -3.4]]) { mesh(new THREE.TorusGeometry(.48, .035, 6, 22).rotateY(Math.PI / 2), rubber, x, y, s); for (let i = 0; i < 4; i++) mesh(box, steel, x, y, s, .012, .92, .012).rotation.x = i * Math.PI / 4; }
  for (let i = 0; i < 5; i++) mesh(new THREE.TorusGeometry(.36, .05, 6, 18), i % 2 ? rubber : matte(0x8a4a3a), -5.6 + i * .42, 2.55 + .05 * (i % 2), b + .16);
  mesh(box, wood, -4.1, .55, -5.2, 2, 1.1, .7); mesh(box, dark, -4.1, 1.13, -5.2, 2.2, .08, .85); mesh(box, matte(0xd0a040), -3.5, 1.38, -5.2, .5, .42, .42); mesh(box, matte(0xd0a040), -3.5, 1.66, -5.3, .42, .2, .1); for (let i = 0; i < 3; i++) mesh(box, dark, -3.62 + i * .12, 1.28, -4.97, .07, .04, .05); mesh(round, gold, -4.6, 1.22, -5.1, .1, .08, .1);
  const [sx, sz] = STREET.stove; mesh(drum(.36, .42, 1.15, 12), matte(0x2e2e38), sx, .7, sz); mesh(drum(.4, .4, .08, 12), steel, sx, 1.3, sz); mesh(drum(.1, .1, 2.3, 8), matte(0x2e2e38), sx, 2.45, sz); mesh(box, matte(0xf08a34), sx, .65, sz + .38, .24, .2, .08); mesh(round, steel, sx, 1.5, sz, .16, .15, .16);
  [[-.2, .14, -1.7, .1], [-.2, .42, -1.72, -.1], [.45, .14, -1.55, .3]].forEach(([x, y, z, yaw]) => { const carton = addGroup(THREE, scene, 'Tube carton', x, y, z, yaw); mesh(box, matte(0xc89a62), 0, 0, 0, .55, .27, .32, carton); mesh(box, red, 0, 0, .165, .3, .1, .01, carton); });
  mesh(new THREE.ConeGeometry(.36, .26, 14, 1, true), matte(0x2a5a4a, {}), -1.2, 3, -3.2); mesh(round, matte(0xffe8a8), -1.2, 2.88, -3.2, .11, .11, .11); mesh(box, dark, -1.2, 3.3, -3.2, .02, .5, .02);
  // Flower tubs, a bench and a mat before the shop.
  for (const [x, z] of [[-6.4, .25], [1.55, .15]]) { mesh(drum(.32, .26, .42, 10), wood, x, .21, z); for (let i = 0; i < 9; i++) mesh(round, [red, matte(0xf6d050), matte(0xf0a0b8), matte(0x5a9a4a)][i % 4], x + .2 * Math.sin(i * 2.4), .5 + .1 * (i % 3), z + .2 * Math.cos(i * 2.4), .11, .1, .11); }
}
