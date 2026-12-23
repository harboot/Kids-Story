import { addGroup } from '../../core/geometry.js';
import { TOWERS, createMeadow, createSkyline } from './skyline.js';

// The little airport of scene 4 at sunrise. The runway lies along x with the plane at the
// origin; the apron, the terminal and the tower are behind it. The whole group slides back
// under the plane at take-off, so nothing may stand on the runway anywhere (tested).
export const AIRPORT = Object.freeze({ runway: 5, clear: 7.2, apron: 14 });
export const AIRPORT_BUILDINGS = Object.freeze({ terminal: Object.freeze([-10, -18, 15, 5, 4.6]), tower: Object.freeze([2.6, -18, 3, 3, 9]), hangar: Object.freeze([13, -18.5, 10, 6, 5]), }); // x, z, width, depth, height
export const AIRPORT_TREES = Object.freeze([[-21, -16.5], [-24, -19], [-20.5, -21], [21.5, -17], [24.5, -20], [-14, 14], [-18, 17], [13, 15], [17.5, 13], [22, 18], [31, -12], [36, 12], [46, -11], [52, 13]]);
const CITY = TOWERS.filter(([, z]) => z < -20);

export function createAirport(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, A = AIRPORT, B = AIRPORT_BUILDINGS, port = addGroup(THREE, scene, 'Airport');
  const block = (color, x, y, z, w, h, d, parent = port) => mesh(box, matte(color), x, y, z, w, h, d, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 12, parent = port) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent);
  const asphalt = 0x707688, white = 0xf8f6ee, glass = 0xbfe4f6, coral = 0xf08a6a, teal = 0x4aa8b0, dark = 0x34404e;
  const inside = ([x, z, w, d], px, pz, gap) => Math.abs(px - x) < w / 2 + gap && Math.abs(pz - z) < d / 2 + gap;

  tube(0x84bc62, 0, -.2, 0, 108, 108, .2, 44);
  createMeadow(THREE, port, kit, { half: A.clear, paved: false, blocked: (x, z) => (z < 0 && z > -A.apron - .5 && Math.abs(x) < 28) || Object.values(B).some(b => inside(b, x, z, 1)) || CITY.some(([tx, tz, w]) => Math.hypot(x - tx, z - tz) < w) });
  createSkyline(THREE, port, kit, CITY);

  // Runway with its markings and edge lamps, the apron in front of the buildings.
  block(asphalt, 34, -.06, 0, 146, .1, A.runway * 2); block(0x7e8496, 0, -.055, -(A.apron + A.runway) / 2, 56, .1, A.apron - A.runway); for (const s of [-1, 1]) block(white, 34, .002, s * (A.runway - .3), 146, .014, .18);
  for (let x = -34; x < 104; x += 5) block(white, x, .002, 0, 2.6, .014, .3); for (let i = 0; i < 6; i++) if (i < 6) block(white, -26, .002, -3.2 + i * 1.28, 5, .014, .5);
  block(0xffd24a, 0, .002, -8.4, 54, .014, .16); block(0xffd24a, 0, .002, -6.7, .16, .014, 3.4);
  const matrix = new THREE.Matrix4(), scatter = (name, geometry, material, list) => { const m = new THREE.InstancedMesh(geometry, material, list.length); m.name = name; m.frustumCulled = false; list.forEach(([x, y, z, s], i) => m.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(x, y, z))); port.add(m); };
  scatter('Runway lamps', new THREE.IcosahedronGeometry(.13, 0), new THREE.MeshLambertMaterial({ color: 0xfff0a0, emissive: 0xe0a020 }), Array.from({ length: 66 }, (_, i) => [-36 + (i >> 1) * 4.2, .12, (i % 2 ? 1 : -1) * (A.runway + .4), 1]));
  scatter('Airport tree trunks', new THREE.CylinderGeometry(.16, .22, 1.8, 6), matte(0x8a6448), AIRPORT_TREES.map(([x, z]) => [x, .8, z, 1]));
  scatter('Airport trees', new THREE.IcosahedronGeometry(1, 1), matte(0x5a9e58), AIRPORT_TREES.flatMap(([x, z], i) => [[x, 2.5, z, 1.3 + i % 3 * .15], [x + .3, 3.6, z, .9]]));

  // Terminal: a long glass front under a curved roof; the control tower; the hangar.
  const [tx, tz, tw, td, th] = B.terminal, front = tz + td / 2;
  block(white, tx, th / 2, tz, tw, th, td); block(coral, tx, th + .15, tz, tw + .8, .3, td + 1.2); mesh(new THREE.CylinderGeometry(td * .62, td * .62, tw * .6, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), matte(teal), tx, th + .25, tz, 1, .5, 1, port);
  for (let i = 0; i < 9; i++) { block(glass, tx - tw / 2 + 1.1 + i * 1.6, 2.3, front + .03, 1.36, 3, .08); } block(coral, tx, 4.15, front + .05, tw, .3, .12); block(dark, tx, 1.1, front + .09, 1.6, 2.2, .06);
  // A little plane over the door says what this place is.
  block(0xffd24a, tx, 5.7, front + .75, 1.9, .3, .2); block(0xffd24a, tx - .1, 5.7, front + .75, .42, 1.6, .16); block(0xffd24a, tx - .82, 5.86, front + .75, .26, .7, .16);
  const [cx, cz, , , ch] = B.tower; tube(white, cx, ch / 2 - 1, cz, 1, 1.4, ch - 2, 12); for (const y of [2.4, 4.6]) tube(coral, cx, y, cz, 1.24, 1.3, .5, 12); tube(teal, cx, ch - 1.8, cz, 2, 1.2, .7, 12); tube(glass, cx, ch - .75, cz, 2.2, 1.9, 1.4, 12); tube(coral, cx, ch + .15, cz, 1.7, 2.4, .4, 12); block(dark, cx, ch + 1.1, cz, .08, 1.6, .08); mesh(round, matte(0xff5a4a), cx, ch + 1.95, cz, .16, .16, .16, port);
  const [hx, hz, hw, hd, hh] = B.hangar; block(0x8fb8d0, hx, hh * .3, hz, hw, hh * .6, hd); mesh(new THREE.CylinderGeometry(hw / 2, hw / 2, hd, 18, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), matte(0x6a9cbc), hx, hh * .58, hz, 1, .5, 1, port); block(dark, hx, 1.7, hz + hd / 2 + .03, 6.4, 3.4, .08); block(0xffd24a, hx, 1.2, hz + hd / 2 + .1, 1, 1, .3); block(0xffd24a, hx, 1.2, hz + hd / 2 + .08, 5, .16, .3);
  // An airliner waiting by the terminal, bags on a cart, cones, a windsock.
  const liner = addGroup(THREE, port, 'Airliner', -17, 0, -10.8, Math.PI / 2 + .1);
  mesh(new THREE.CylinderGeometry(1, 1, 7, 14).rotateX(Math.PI / 2), matte(white), 0, 1.9, 0, 1, 1, 1, liner); mesh(round, matte(white), 0, 1.9, 3.5, 1, 1, 1.4, liner); mesh(new THREE.CylinderGeometry(1, .3, 2.6, 14).rotateX(Math.PI / 2), matte(white), 0, 2.1, -4.7, 1, 1, 1, liner); block(teal, 0, 1.9, .3, 2.04, .24, 7, liner); block(dark, 0, 2.35, 4.35, 1.2, .3, .5, liner);
  block(teal, 0, 3.6, -5.2, .16, 2.2, 1.2, liner); block(white, 0, 2.3, -5.3, 3.4, .12, .9, liner); block(white, 0, 1.35, .2, 5.6, .14, 1.6, liner); for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.34, .3, 1.1, 10).rotateX(Math.PI / 2), matte(teal), s * 1.9, 1, .6, 1, 1, 1, liner); block(dark, s * .7, .45, -.3, .16, .9, .5, liner); } block(dark, 0, .45, 3.2, .14, .9, .4, liner);
  block(0xffd24a, -4.5, .5, -10.8, 1.3, .2, .8); [[-4.8, coral, .45], [-4.35, teal, .55], [-4.1, 0x8a6ac0, .38]].forEach(([x, color, h]) => block(color, x, .6 + h / 2, -10.8, .36, h, .55)); for (const x of [-4.95, -4.05]) for (const z of [-11.1, -10.5]) mesh(round, matte(dark), x, .2, z, .16, .2, .1, port);
  for (const x of [5, 7, 9]) { mesh(new THREE.ConeGeometry(.2, .6, 8), matte(0xff7a2a), x, .3, -10.4, 1, 1, 1, port); block(0xff7a2a, x, .03, -10.4, .5, .06, .5); }
  tube(white, 8.6, 1.7, -13.2, .05, .07, 3.4, 6); const sock = addGroup(THREE, port, 'Windsock', 8.6, 3.3, -13.2, -Math.PI / 2); for (let i = 0; i < 4; i++) mesh(new THREE.CylinderGeometry(.27 - i * .045, .31 - i * .045, .42, 10).rotateX(Math.PI / 2), matte(i % 2 ? white : 0xff7a2a), 0, -i * .04, .25 + i * .42, 1, 1, 1, sock);
  let time = 0;
  return { object: port, update(dt) { time += dt; sock.rotation.y = -Math.PI / 2 + .16 * Math.sin(time * 1.3); sock.rotation.x = .1 + .06 * Math.sin(time * 2.1); }, reset() { time = 0; port.visible = true; port.position.set(0, 0, 0); } };
}
