import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createPatternGround, hash2 } from '../../core/terrain.js';
import { createGreenery, scatter, SEASONS } from './greenery.js';

// The pine forest round the Beast's castle, by season and time of day: scenes 2 to 4, 7, 9 and 10.
const TAU = Math.PI * 2;

/**
 * `road(x, z)` is true on a path, `clear(x, z)` where no tree or undergrowth may stand. `near` adds
 * hand-placed trees as [x, z, size, kind]. Returns the group of everything that grows.
 */
export function createWoods(THREE, scene, { season = 'morning', road = () => false, clear = () => false, from = 11, to = 56, count = 430, tall = 1.45, tufts = 1500, reach = 18, pines = .84, poplars = 0, near = [], wild = 130 } = {}) {
  const { ground, road: way } = SEASONS[season], snow = season === 'snow';
  const floor = createPatternGround(THREE, { size: 224, segments: 144, tint: (x, z, h) => (road(x, z) ? way[+(h > .5)] : ground[Math.floor(h * 4)]) }); scene.add(floor);
  const land = createGreenery(THREE, scene, { season, from, to, count, tall, tufts, reach, pines, poplars, near, open: (x, z) => !road(x, z) && !clear(x, z), trees: (x, z) => !road(x, z) && !clear(x, z) });
  // Ferns, mushrooms, mossy stones and fallen logs at the edge of the clearing.
  const fern = createPainter(THREE), blade = new THREE.ConeGeometry(.09, 1, 3, 1).translate(0, .5, 0), greens = snow ? [0xe8f0f8, 0xc8d8dc] : SEASONS[season].pine;
  for (let i = 0; i < 9; i++) fern.add(blade, (x, y) => (y > .5 ? greens[1] : greens[0]), { turn: [.85 + .12 * (i % 2), i / 9 * TAU, 0], scale: [1, .8 + .2 * (i % 3), .35] });
  const cap = createPainter(THREE), dome = new THREE.SphereGeometry(1, 9, 5, 0, TAU, 0, Math.PI / 2), stalk = new THREE.CylinderGeometry(.16, .22, 1, 6).translate(0, .5, 0), dot = new THREE.IcosahedronGeometry(1, 0);
  for (const [x, z, s] of [[0, 0, 1], [.62, .2, .66], [-.4, .5, .5]]) { cap.add(stalk, 0xf6ead4, { at: [x, 0, z], scale: [s, s, s] }); cap.add(dome, 0xd2574c, { at: [x, s * .85, z], scale: [.62 * s, .48 * s, .62 * s] }); for (let i = 0; i < 5; i++) { const a = i * 2.4, r = .2 + .07 * i; cap.add(dot, 0xfff6e6, { at: [x + Math.sin(a) * r * s, s * (.85 + .42 * Math.sqrt(1 - (r / .62) ** 2)), z + Math.cos(a) * r * s], scale: [.07 * s, .045 * s, .07 * s] }); } }
  const ferns = [], caps = [], stones = [], logs = [];
  for (let i = 0; i < wild; i++) {
    const a = i * 2.39996 + .7, r = 4.6 + 15 * Math.sqrt((i + .5) / wild), x = Math.sin(a) * r, z = Math.cos(a) * r, h = hash2(i, 21); if (road(x, z) || clear(x, z)) continue;
    if (h < .5) ferns.push([x, 0, z, .7 + h, .8 + h, .7 + h, h * 40, 0xffffff]); else if (h < .68 && !snow) caps.push([x, 0, z, .2 + .2 * hash2(i, 3), .24 + .2 * hash2(i, 3), .2 + .2 * hash2(i, 3), h * 30, 0xffffff]);
    else if (h < .93) stones.push([x, .06, z, .24 + .34 * hash2(i, 5), .18 + .22 * hash2(i, 6), .22 + .3 * hash2(i, 7), h * 50, snow ? [0xf4f8fc, 0xdbe6f0][i % 2] : [0x8d9a98, 0x7f9a80, 0xa0a4a4][i % 3]]);
    else if (r > 7) logs.push([x, .2, z, 1, 1, 1, h * 60, 0xffffff]);
  }
  const log = createPainter(THREE), trunk = new THREE.CylinderGeometry(.22, .25, 2.1, 9).rotateZ(Math.PI / 2), end = new THREE.CircleGeometry(.2, 9).rotateY(Math.PI / 2);
  log.add(trunk, (x, y) => (y > .1 ? (snow ? 0xf6fafe : 0x8a9a62) : 0x7a5a46)); log.add(end, 0xd9b184, { at: [1.055, 0, 0] }); log.add(end, 0xd9b184, { at: [-1.055, 0, 0], turn: [0, Math.PI, 0] });
  scatter(THREE, land, fern.geometry(), 'Ferns', ferns, { painted: true }); if (caps.length) scatter(THREE, land, cap.geometry(), 'Mushrooms', caps, { painted: true });
  scatter(THREE, land, new THREE.IcosahedronGeometry(1, 0), 'Mossy stones', stones); scatter(THREE, land, log.geometry(), 'Fallen logs', logs, { painted: true });
  return { land, floor };
}

/** An owl that sits on `perch` (a group): round eyes that blink, a head that turns far. `onTap` makes it hoot. */
export function createOwl(THREE, parent, kit, [x, y, z], yaw, sound) {
  const { mesh, round, matte } = kit, owl = addGroup(THREE, parent, 'Owl', x, y, z, yaw), feather = matte(0x8d6f5c), light = matte(0xe7d3b4), dark = matte(0x6a5148), gold = matte(0xf7c75c), ink = matte(0x2b2a33);
  mesh(round, feather, 0, .3, 0, .24, .32, .22, owl); mesh(round, light, 0, .26, .09, .17, .24, .15, owl);
  for (let i = 0; i < 6; i++) mesh(round, feather, (i % 2 ? .06 : -.06) + (i > 3 ? .03 : 0), .17 + .09 * Math.floor(i / 2), .225 - .01 * i, .03, .022, .02, owl);
  for (const s of [-1, 1]) { mesh(round, dark, s * .22, .28, -.02, .07, .24, .16, owl).rotation.z = s * .12; for (const dx of [-.03, .03]) mesh(round, gold, s * .09 + dx, .0, .1, .02, .025, .05, owl); }
  const head = addGroup(THREE, owl, 'Owl head', 0, .6, .01); mesh(round, feather, 0, .05, 0, .235, .2, .2, head);
  const lids = []; for (const s of [-1, 1]) { mesh(round, light, s * .095, .06, .12, .1, .105, .09, head); mesh(round, gold, s * .095, .065, .185, .062, .065, .035, head); mesh(round, ink, s * .09, .065, .212, .032, .036, .016, head); const lid = addGroup(THREE, head, 'Owl lid', s * .095, .13, .15); mesh(round, feather, 0, 0, 0, .1, .1, .075, lid); lid.scale.y = .12; lids.push(lid); mesh(new THREE.ConeGeometry(.06, .17, 4), dark, s * .15, .235, 0, 1, 1, .6, head).rotation.z = -s * .35; }
  mesh(new THREE.ConeGeometry(.035, .09, 4), matte(0xe09a45), 0, .01, .215, 1, 1, 1, head).rotation.x = Math.PI - .35;
  let time = 0, age = 9; const soft = u => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
  return { object: owl, hoot() { age = 0; sound('owl'); },
    /** `look` turns its head (radians); `up` lifts it to attention. */
    update(dt, look = 0) { time += dt; age += dt; const k = soft(age / .5) * (1 - soft((age - 2) / .7)), blink = Math.max(0, 1 - Math.abs(time % 4.2 - 2) * 8); head.rotation.y = look + .35 * Math.sin(time * .5) * (1 - k); head.rotation.z = .35 * k * Math.sin(age * 3); owl.scale.y = 1 + .08 * k * Math.abs(Math.sin(age * 5)); for (const lid of lids) { lid.scale.y = .12 + .88 * blink; lid.position.y = .13 - .065 * blink; } },
    reset() { time = 0; age = 9; } };
}
