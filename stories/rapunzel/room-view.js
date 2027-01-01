import { addGroup } from '../../core/geometry.js';
import { addMoon } from './climb-dusk.js';
import { createPainter } from './painted.js';

// What the tower window shows (scenes 5 and 6): the sky, blue mountains, wooded hills and the
// treetops below, far enough away to slide behind the window frame as the camera moves. Only
// this half circle is built; nobody can look anywhere else from the room.
const NIGHT = { top: 0x1a2350, low: 0x54609c, mountain: 0x3a4678, snow: 0x8d9ac8, hills: [0x2c3c60, 0x233a4c, 0x1b3236], tree: [0x1d3a34, 0x24463c, 0x2c5246], cloud: 0x6a76ac, water: 0x8fa4dc };
const DAY = { top: 0x8fc8ee, low: 0xe4f2ee, mountain: 0x9ab2cc, snow: 0xffffff, hills: [0x93b79c, 0x7ba878, 0x5f935c], tree: [0x3f6f4a, 0x4c8052, 0x5b9058], cloud: 0xffffff, water: 0xa8dcf0 };

/** `at(angle, distance, y)`: a point of the view; angle 0 is straight out of the window. */
export const viewPoint = (R, angle, distance, y) => [Math.sin(angle) * distance, y, -R.radius - Math.cos(angle) * distance];

export function addRoomView(THREE, scene, R, { day }) {
  const C = day ? DAY : NIGHT, outside = addGroup(THREE, scene, 'Window view', 0, 0, -R.radius);
  const flat = { side: THREE.DoubleSide }, paint = createPainter(THREE), low = new THREE.Color(C.low), high = new THREE.Color(C.top), tone = new THREE.Color();
  const glow = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
  const half = (r, height, y, color, bump = null) => {
    const strip = new THREE.CylinderGeometry(r, r, height, 56, bump ? 1 : 6, true, Math.PI / 2, Math.PI), at = strip.attributes.position;
    if (bump) for (let i = 0; i < at.count; i++) if (at.getY(i) > 0) at.setY(i, height / 2 + bump(Math.atan2(at.getX(i), -at.getZ(i))));
    paint.add(strip, color, { at: [0, y, 0] });
  };
  half(19, 18, 5, (x, y) => tone.copy(low).lerp(high, Math.max(0, Math.min(1, (y + 3) / 7))).getHex());
  // Mountains with snow on their tops, then three ranges of wooded hills.
  for (let i = 0; i < 13; i++) {
    const a = -1.45 + i * .24, tall = 2.7 + .8 * Math.sin(i * 2.3) + .3 * Math.sin(i * 5.1), wide = 2.3 + .5 * Math.sin(i * 3.3);
    const put = (h, r, y, color) => paint.add(new THREE.ConeGeometry(r, h, 6, 1, true), color, { at: [Math.sin(a) * 16.4, y, -Math.cos(a) * 16.4], turn: [0, i * .9, 0] });
    put(tall, wide, tall / 2 - .5, i % 2 ? C.mountain : tone.setHex(C.mountain).multiplyScalar(.92).getHex());
    put(tall * .34, wide * .36, tall * .84 - .5, C.snow);
  }
  C.hills.forEach((color, i) => half(14.5 - i * 2.2, 6, -2.1 - i * .55, color, a => .5 * Math.sin(a * (3 + i) + i * 2) + .28 * Math.sin(a * (7 + i * 2) + i)));
  const sky = paint.mesh('Far view', outside);
  sky.material = glow;
  // The treetops below the tower, and a bend of the river between them.
  const woods = createPainter(THREE), cone = new THREE.ConeGeometry(1, 1, 7), river = new THREE.CircleGeometry(1, 20);
  woods.add(new THREE.CircleGeometry(10.5, 24, 0, Math.PI), C.hills[2], { at: [0, -1.3, 0], turn: [-Math.PI / 2, 0, 0] });
  woods.add(river, C.water, { at: [-1.6, -1.26, -7.4], turn: [-Math.PI / 2, 0, .3], scale: [2.6, .5, 1] });
  woods.add(river, C.water, { at: [1.6, -1.25, -8.4], turn: [-Math.PI / 2, 0, -.2], scale: [2.3, .4, 1] });
  for (let i = 0; i < 74; i++) {
    const a = -1.45 + ((i * .618) % 1) * 2.9, d = 3.4 + ((i * .387) % 1) * 6.6, tall = 1.7 + .7 * Math.sin(i * 2.9), x = Math.sin(a) * d, z = -Math.cos(a) * d;
    if (Math.hypot((x + 1.6) / 2.7, (z + 7.4) / .8) < 1) continue;
    const top = .25 - .05 * d + .22 * Math.sin(i * 1.7);
    for (let k = 0; k < 3; k++) woods.add(cone, C.tree[(i + k) % 3], { at: [x, top + .55 - k * .42, z], turn: [0, i + k, 0], scale: [(.3 + k * .15) * tall * .55, tall * .48, (.3 + k * .15) * tall * .55] });
  }
  woods.mesh('Treetops', outside, flat);
  // Soft clouds, and at night the stars and the moon (each scene moves it).
  const puff = new THREE.SphereGeometry(1, 9, 6), clouds = createPainter(THREE);
  for (const [a, y, s] of [[-.75, 5.6, 1], [-.2, 7.2, .8], [.35, 5.4, 1.1], [.95, 6.6, .9]]) for (let k = 0; k < 4; k++) {
    clouds.add(puff, C.cloud, { at: [Math.sin(a) * 15 + Math.cos(a) * (k - 1.5) * .9 * s, y + .22 * (k % 2), -Math.cos(a) * 15 + Math.sin(a) * (k - 1.5) * .9 * s], scale: [.9 * s, (.26 + .1 * (k % 2)) * s, .5 * s] });
  }
  const cloudy = clouds.mesh('Window clouds', outside);
  cloudy.material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: !day, opacity: day ? 1 : .55, fog: false });
  if (day) return { outside, moon: null, clouds: cloudy };
  const stars = createPainter(THREE), star = new THREE.OctahedronGeometry(1, 0);
  for (let i = 0; i < 80; i++) {
    const a = -1.5 + ((i * .618) % 1) * 3, y = 3.6 + ((i * .277) % 1) * 9, s = .03 + .035 * ((i * .41) % 1);
    stars.add(star, i % 5 ? 0xf8f4dc : 0xd0dcff, { at: [Math.sin(a) * 18, y, -Math.cos(a) * 18], scale: [s, s, s] });
  }
  stars.mesh('Window stars', outside).material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const { moon } = addMoon(THREE, outside, 'Moon', [0, 6, -13], .95, { ring: 0x8b9ad8 });
  return { outside, moon, clouds: cloudy };
}
