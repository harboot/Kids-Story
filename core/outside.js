// The world outside: a sky dome and a ground up to the horizon, room walls with real openings, and
// builders for the houses, trees, hills and clouds that are seen through them and past an open front.
import { addGroup } from './geometry.js';

const TAU = Math.PI * 2;
export const FAR = 240; // the camera's view distance for a place with a horizon
const hex = (THREE, c) => new THREE.Color(c);

/** A dome: `below` under the height `split`, then from `horizon` up to `above`. */
export function createDome(THREE, parent, { below, horizon, above, split = 0, name = 'Sky dome' }) {
  const geometry = new THREE.SphereGeometry(95, 32, 48), p = geometry.attributes.position, colors = [];
  const low = hex(THREE, below), mid = hex(THREE, horizon), high = hex(THREE, above), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) - split;
    if (y < 0) c.copy(low); else c.copy(mid).lerp(high, Math.min(1, y / 28));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false, fog: false }));
  dome.name = name; dome.renderOrder = -1; parent.add(dome);
  return dome;
}

/** A round ground with its top at 0: patches of `tints`, turning into `edge` far away. `hole`: a radius left open for a scene's own ground. */
export function createFloor(THREE, parent, { tints, edge, hole = 0, name = 'Ground' }) {
  const rings = [0, 3, 6, 9, 12, 16, 21, 27, 34, 43, 55, 70, 94], ROUND = 72, position = [], color = [], far = hex(THREE, edge), c = new THREE.Color();
  const at = (r, i) => [Math.sin(i / ROUND * Math.PI * 2) * r, 0, Math.cos(i / ROUND * Math.PI * 2) * r];
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < ROUND && rings[j] >= hole; i++) {
    const a = at(rings[j], i), b = at(rings[j + 1], i), d = at(rings[j + 1], i + 1), e = at(rings[j], i + 1);
    for (const tri of j ? [[a, b, d], [a, d, e]] : [[a, b, d]]) {
      c.set(tints[Math.floor(Math.abs(Math.sin(i * 12.9 + j * 4.7 + tri[2][0])) * tints.length) % tints.length]);
      for (const point of tri) { const fade = Math.max(0, Math.min(1, (Math.hypot(point[0], point[2]) - 24) / 55)), t = c.clone().lerp(far, fade); position.push(...point); color.push(t.r, t.g, t.b); }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
  geometry.computeVertexNormals();
  const floor = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  floor.name = name; floor.receiveShadow = true; parent.add(floor);
  return floor;
}

/** The land lies this far under the floors of rooms, below their slabs. */
export const LAND = -.3;

/**
 * A wall with rectangular openings. `axis` 'x' runs left to right at z = `at`; 'z' runs back to
 * front at x = `at`. Each hole is { c, y, w, h }: its middle along the wall, its middle height, its size.
 */
export function wallWithHoles(own, tint, axis, { at, from, to, height, holes = [] }) {
  const piece = (a, b, low, high) => { if (b - a < .001 || high - low < .001) return; const middle = (a + b) / 2, y = (low + high) / 2; if (axis === 'x') own.box(tint, middle, y, at, b - a, high - low, .4); else own.box(tint, at, y, middle, .4, high - low, b - a); };
  let along = from;
  for (const { c, y, w, h } of [...holes].sort((a, b) => a.c - b.c)) {
    piece(along, c - w / 2, 0, height); piece(c - w / 2, c + w / 2, 0, y - h / 2); piece(c - w / 2, c + w / 2, y + h / 2, height);
    along = c + w / 2;
  }
  piece(along, to, 0, height);
}

/** The frame of a hole in a side wall: its border, `bars` upright bars and one bar across. */
export function sideFrame(own, tint, at, { c, y, w, h }, bars = 1) {
  for (let i = 0; i <= bars + 1; i++) own.box(tint, at, y, c - w / 2 + i * w / (bars + 1), .46, h + .12, i % (bars + 1) ? .09 : .16);
  for (const dy of [-h / 2, 0, h / 2]) own.box(tint, at, y + dy, c, .46, dy ? .16 : .09, w + .12);
}

/**
 * Sky, land and builders for what stands on it. `shapes(object)` gives a story's box, ball, pipe and
 * cone builders for `object`. Positions are world x and z; the land's top is y 0 for the builders.
 * Everything goes into one group that is merged with the rest of the scene. Leave out `sky` where a
 * scene has its own, and set `floor` to false where it has its own ground. `tone` { color, amount } pulls every colour toward dusk, night or rain, but not
 * those built with `raw` (lit windows, lamps).
 */
export function createOutside(THREE, scene, shapes, { sky, tints, edge, land: level = LAND, tone, floor = true, hole }) {
  if (sky) createDome(THREE, scene, sky);
  const land = addGroup(THREE, scene, 'Outside', 0, level, 0), raw = shapes(addGroup(THREE, land, 'Outside parts', .0031, .0027, .0019));
  if (floor) createFloor(THREE, land, { tints, edge, hole, name: 'Land' });
  const toned = new Map(), dim = tint => { if (!tone) return tint; if (!toned.has(tint)) toned.set(tint, hex(THREE, tint).lerp(hex(THREE, tone.color), tone.amount).getHex()); return toned.get(tint); };
  const own = Object.fromEntries(Object.entries(raw).map(([name, make]) => [name, (tint, ...rest) => make(dim(tint), ...rest)]));
  /** Shapes turned by `yaw` round (x, z). */
  const local = (x, z, yaw = 0) => {
    const cos = Math.cos(yaw), sin = Math.sin(yaw), place = (dx, dz) => [x + dx * cos + dz * sin, z - dx * sin + dz * cos];
    const turned = make => (tint, dx, y, dz, ...size) => { const [px, pz] = place(dx, dz), part = make(tint, px, y, pz, ...size); part.rotation.y = yaw; return part; };
    return { box: turned(own.box), ball: turned(own.ball), pipe: turned(own.pipe), cone: turned(own.cone), light: turned(raw.box) };
  };
  const out = {
    land, own, raw, local,
    tree(x, z, k = 1, tint = 0x4f9a4a, pointed = false) {
      own.pipe(0x8a5a38, x, .7 * k, z, .13 * k, .2 * k, 1.4 * k, 6);
      if (pointed) for (let n = 0; n < 3; n++) own.cone(tint, x, (1.6 + n * .85) * k, z, (1.25 - n * .3) * k, 1.5 * k, 8);
      else { own.ball(tint, x, 2.2 * k, z, 1.15 * k, 1.1 * k, 1.15 * k); own.ball(tint, x + .55 * k, 2.8 * k, z + .2 * k, .7 * k, .65 * k, .7 * k); }
    },
    /** A house with a door, windows, a pitched roof and a chimney, its front along +z before the turn. */
    house(x, z, yaw, { w = 4, h = 2.8, d = 3.4, wall = 0xfff0d8, roof = 0xd8604a, glass = 0x8fc8e8, door = 0x6a8ad8 } = {}) {
      const o = local(x, z, yaw), slope = Math.atan2(1.5, d / 2 + .3), long = Math.hypot(1.5, d / 2 + .3);
      o.box(wall, 0, h / 2, 0, w, h, d); for (let i = 0; i < 4; i++) o.box(wall, 0, h + .16 + i * .33, 0, w - .06, .34, d * (1 - (i + .5) / 4.6));
      for (const side of [-1, 1]) { const slab = o.box(roof, 0, h + .75, side * (d / 4 + .1), w + .5, .16, long + .1); slab.rotation.order = 'YXZ'; slab.rotation.x = side * slope; }
      o.box(0xb8684a, w * .28, h + 1.6, -.4, .5, 1.1, .5); o.box(door, 0, .85, d / 2 + .02, .85, 1.7, .08);
      for (const dx of [-.32, .32]) for (const dz of [-1, 1]) { o.box(0xffffff, dx * w, h * .56, dz * (d / 2 + .01), 1, 1, .06); o.light(glass, dx * w, h * .56, dz * (d / 2 + .04), .8, .8, .06); }
    },
    /** A plain tall building with rows of windows on the side that faces the middle. */
    block(x, z, w, h, tint, glass) {
      const o = local(x, z, Math.atan2(-x, -z)); o.box(tint, 0, h / 2, 0, w, h, w); o.box(0xf0f0f0, 0, h + .1, 0, w + .2, .2, w + .2);
      for (let y = 1.4; y < h - .6; y += 1.5) for (let i = 0; i < 3; i++) o.light(glass, (i - 1) * w * .3, y, w / 2 + .03, w * .2, .8, .06);
    },
    car(x, z, yaw, tint) {
      const o = local(x, z, yaw); o.box(tint, 0, .62, 0, 2.5, .5, 1.15); o.box(tint, -.1, 1.02, 0, 1.4, .46, 1.02); o.box(0x8fc8e8, -.1, 1.02, 0, 1.44, .3, .9);
      for (const dx of [-.78, .78]) for (const dz of [-.55, .55]) o.ball(0x2a2f3a, dx, .34, dz, .34, .34, .12);
      for (const dz of [-.36, .36]) o.box(0xfff2a0, 1.26, .66, dz, .05, .16, .2);
    },
    /** A slim cypress. */
    cypress(x, z, k = 1, tint = 0x3f6a4a) { own.pipe(0x7a5436, x, .4 * k, z, .1 * k, .14 * k, .8 * k, 6); own.ball(tint, x, 2.4 * k, z, .5 * k, 2 * k, .5 * k); },
    /** A palm with a crown of long leaves. */
    palm(x, z, tall = 5, tint = 0x4a9a48) {
      own.pipe(0xa87a4c, x, tall / 2, z, .11, .2, tall, 7);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, leaf = own.ball(tint, x + Math.sin(a) * .9, tall - .05, z + Math.cos(a) * .9, .16, .06, 1.05); leaf.rotation.order = 'YXZ'; leaf.rotation.y = a; leaf.rotation.x = .38; }
      for (const s of [-1, 1]) own.ball(0x8a5a34, x + s * .17, tall - .24, z + .1, .15);
    },
    /** Pickets with two rails from (x, z), `count` of them, along x or, with `side`, along z. */
    fence(x, z, count, side = false, tint = 0xffffff) {
      const step = .8, mid = (count - 1) * step / 2, long = count * step;
      for (let i = 0; i < count; i++) own.box(tint, x + (side ? 0 : i * step), .5, z + (side ? i * step : 0), side ? .1 : .34, 1, side ? .34 : .1);
      for (const y of [.3, .75]) own.box(tint, x + (side ? .07 : mid), y, z + (side ? mid : .07), side ? .08 : long, .12, side ? long : .08);
    },
    /** Trees all round between two distances, except where `keep(x, z)` says no. */
    trees(count, near, far, tints, keep = () => true) {
      for (let i = 0; i < count; i++) {
        const a = i * 2.39996, r = near + (far - near) * Math.sqrt((i * .618) % 1), x = Math.sin(a) * r, z = Math.cos(a) * r;
        if (keep(x, z)) out.tree(x, z, .8 + .6 * ((i * .37) % 1), tints[i % tints.length], i % 4 === 0);
      }
    },
    hills(tints, count = 24, height = 5) { for (let i = 0; i < count; i++) { const a = i / count * TAU, r = 64 + (i % 3) * 5; own.ball(tints[i % tints.length], Math.sin(a) * r, -.5, Math.cos(a) * r, 11, height + (i * 1.9) % 5, 9); } },
    clouds(tint, count = 12) { for (let i = 0; i < count; i++) { const a = i / count * TAU + .2, y = 17 + (i * 5) % 13; for (const [d, up, r] of [[-.05, 0, 2.2], [0, .8, 3.2], [.06, .1, 2.4]]) own.ball(tint, Math.sin(a + d) * 78, y + up, Math.cos(a + d) * 78, r, r * .6, r); } },
  };
  return out;
}
