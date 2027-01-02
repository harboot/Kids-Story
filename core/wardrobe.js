import { bodyRows, cloth, drape } from './cloth.js';
import { addGroup } from './geometry.js';

// Clothes as real cloth over the Universal Humanoid (first made for Cinderella's cast). `tools` is
// { THREE, kit, joint, k, head }: k is the scale of the body (1 = 1.82 tall), head that of the
// head. Sizes here are for a body of scale 1. What swings is a named group.
const TAU = Math.PI * 2;

/**
 * Cloth fitted to the rig. `part(joint, name)` reads a humanoid part: `fit` lays cloth over it,
 * `ring(y, grow)` is its outline at a height, `spot(y, a, out)` a point on it (a: 0 = front).
 */
export function tailor({ THREE, kit, joint, k }) {
  const lay = (parent, geometry, color, name = '') => {
    const one = new THREE.Mesh(geometry, typeof color === 'number' ? cloth(THREE, kit, color) : color);
    one.name = name; parent.add(one);
    return one;
  };
  const sized = ([y, rx, rz, dz = 0]) => [y * k, rx * k, rz * k, dz * k];
  return {
    lay,
    /** Free cloth on a joint: rings of [y, half width, half depth, z offset], the hem first. */
    on: (name, rings, color, options = {}) => lay(typeof name === 'string' ? joint(name) : name, drape(THREE, rings.map(sized), { segments: 24, ...options, off: (options.off ?? 0) * k }), color),
    part(name, mesh) {
      const parent = joint(name), rows = bodyRows(parent.children.find(child => child.name === mesh), { grow: 0 }).map(row => row.map(n => n / k));
      const ring = (y, grow = 0) => {
        let i = 1; while (i < rows.length - 1 && rows[i][0] < y) i++;
        const a = rows[i - 1], b = rows[i], u = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0])));
        const [, rx, rz, dz] = a.map((v, n) => v + (b[n] - v) * u);
        return [y, rx + grow, rz + grow, dz];
      };
      return {
        ring,
        fit(color, { grow = .009, low = rows[0][0], high = rows.at(-1)[0], ...options } = {}) {
          const list = [ring(low, grow), ...rows.filter(([y]) => y > low + .004 && y < high - .004).map(([y]) => ring(y, grow)), ring(high, grow)];
          return lay(parent, drape(THREE, list.map(sized), { segments: 24, ...options }), color);
        },
        spot(y, a = 0, out = 0) { const [, rx, rz, dz] = ring(y, out); return [Math.sin(a) * rx * k, y * k, (Math.cos(a) * rz + dz) * k]; },
      };
    },
  };
}

/**
 * A skirt in folds in a group `Skirt` at the waist, `length` long. It swells like a bell
 * (`curve` under 1) from `top` to `wide`. `layers` are [colour, from, to, out, half opening]:
 * more cloth over it, open in front when a half opening is given; `scallop` curves their hem.
 */
export function skirt({ THREE, joint, k, kit }, { color, hem, top = .175, wide = .36, length = .77, pleats = 11, depth = .05, curve = .8, band = .07, layers = [] }) {
  const group = addGroup(THREE, joint('hips'), 'Skirt', 0, .06 * k, 0);
  const width = y => top + (wide - top) * Math.max(0, y / length) ** curve;
  const sheet = (tint, from, to, out, open = 0, scallop = 0) => {
    const rows = Math.max(2, Math.round((to - from) / .11)), columns = pleats * 5, points = [], index = [], n = open ? columns + 1 : columns;
    for (let j = 0; j <= rows; j++) for (let i = 0; i < n; i++) {
      const a = open + (TAU - 2 * open) * i / columns, down = from + (to - from) * j / rows, share = down / length;
      const r = (width(down) + out * (.35 + .65 * (down - from) / (to - from))) * (1 + depth * (.15 + .85 * share) * Math.cos(a * pleats) + .012 * share * Math.sin(a * 3 + 1));
      const y = down - scallop * (j / rows) ** 2 * Math.abs(Math.cos(a * pleats / 2));
      points.push(Math.sin(a) * r * k, -y * k, Math.cos(a) * r * .88 * k);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) { const p = j * n + i, q = j * n + (i + 1) % n; index.push(p, p + n, q, q, p + n, q + n); }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
    const one = new THREE.Mesh(geometry, cloth(THREE, kit, tint)); group.add(one);
    return one;
  };
  sheet(color, 0, length, 0);
  sheet(hem, length - band, length + .004, .009);
  for (const [tint, from, to, out, open, scallop] of layers) sheet(tint, from, to, out, open, scallop);
  /** A point on the skirt, `down` from the waist at the angle `a`. */
  const spot = (down, a, out = .01) => { const r = (width(down) + out) * k; return [Math.sin(a) * r, -down * k, Math.cos(a) * r * .88]; };
  return { skirt: group, length: length * k, spot, sheet };
}

/** A bow: two loops, a knot and two tails. */
export function bow({ THREE, kit }, parent, [x, y, z], r, color, { knot = color, yaw = 0, tails = 1 } = {}) {
  const { mesh, round, box, matte } = kit, group = addGroup(THREE, parent, 'Bow', x, y, z, yaw);
  for (const s of [-1, 1]) {
    mesh(round, matte(color), s * r * .95, r * .12, 0, r, r * .6, r * .36, group).rotation.z = s * .28;
    if (tails) { const tail = mesh(box, matte(color), s * r * .5, -r * .95 * tails, 0, r * .5, r * 1.7 * tails, r * .14, group); tail.rotation.z = s * .3; }
  }
  mesh(round, matte(knot), 0, 0, r * .16, r * .36, r * .4, r * .32, group);
  return group;
}

/** Lashes, rosy cheeks and lips: a friendly face seen from afar. `head` is the headdress group. */
export function makeUp({ kit, head: s }, head, { lash = 0x3a2620, blush = 0xe89a86, lips = null, freckles = null, eye = 1.2 } = {}) {
  const { mesh, round, matte } = kit;
  for (const side of [-1, 1]) {
    mesh(round, matte(lash), side * .05 * s, .0335 * s, .1 * s, .0235 * eye * s, .0042 * s, .0085 * s, head).rotation.set(0, side * .18, side * -.06);
    mesh(round, matte(lash), side * (.05 + .023 * eye) * s, .036 * s, .092 * s, .009 * s, .0036 * s, .006 * s, head).rotation.set(0, side * .5, side * .7);
    if (blush !== null) mesh(round, matte(blush), side * .077 * s, -.032 * s, .079 * s, .023 * s, .015 * s, .0085 * s, head).rotation.y = side * .72;
    if (freckles) for (const [x, y] of [[.056, -.014], [.07, -.018], [.063, -.026]]) mesh(round, matte(freckles), side * x * s, y * s, .094 * s, .0032 * s, .0032 * s, .003 * s, head);
  }
  if (lips) mesh(round, matte(lips), 0, -.0665 * s, .0935 * s, .015 * s, .0042 * s, .006 * s, head);
}

/**
 * A clean young face: no freckles and no raised cheek spots (on a phone they read as pimples and
 * moles), and one small mouth in `lips` in place of the core's pale one.
 */
export function cleanFace(tools, head, { lips = 0xcc6a66, ...make } = {}) {
  const { kit, joint } = tools, rose = kit.matte(lips);
  makeUp(tools, head, { blush: null, ...make });
  for (const part of joint('head').children) {
    if (part.name === 'mouth' || part.name === 'mouth corner') part.material = rose;
    // The little pale bead under the mouth reads as a spot too.
    else if (part.isMesh && Math.abs(part.position.x) < 1e-6 && part.position.y < part.parent.getObjectByName('mouth').position.y - .005) part.visible = false;
  }
}

/** Where hats, hair and jewellery hang: the head joint is at the neck, this group in the middle of the head, between the ears (`s` is the scale of the head). */
export const headdress = (THREE, joint, s) => addGroup(THREE, joint('head'), 'Headdress', 0, .098 * s, 0);

/** A strand of hair (or a ribbon) through points, `r` thick, thinner at its end. */
export function strand({ THREE }, parent, points, r, material, { sides = 6, steps = 12, flat = 1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), geometry = new THREE.TubeGeometry(curve, steps, r, sides, false), at = geometry.attributes.position, middle = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, thin = .25 + .75 * Math.sin(Math.PI * Math.min(1, .22 + u * .76)) ** .7; curve.getPointAt(u, middle);
    for (let j = 0; j <= sides; j++) { const n = i * (sides + 1) + j; at.setXYZ(n, middle.x + (at.getX(n) - middle.x) * thin * flat, middle.y + (at.getY(n) - middle.y) * thin, middle.z + (at.getZ(n) - middle.z) * thin); }
  }
  geometry.computeVertexNormals();
  const one = new THREE.Mesh(geometry, material); parent.add(one);
  return one;
}

/** A plait along points: two rows of slanting lobes that overlap, thinner toward the end. */
export function plait({ THREE, kit }, parent, points, r, [dark, light], count = 16) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), along = new THREE.Vector3(), at = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0), q = new THREE.Quaternion(), lean = new THREE.Quaternion(), front = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < count; i++) {
    const u = (i + .5) / count, side = i % 2 ? 1 : -1, size = r * (1 - .42 * u); curve.getPointAt(u, at); curve.getTangentAt(u, along);
    const lobe = kit.mesh(kit.round, i % 2 ? light : dark, 0, 0, 0, size * .78, size * 1.25, size * .8, parent);
    q.setFromUnitVectors(down, along); lobe.quaternion.copy(q).multiply(lean.setFromAxisAngle(front, side * .62));
    lobe.position.copy(at).add(new THREE.Vector3(side * size * .44, 0, 0).applyQuaternion(q));
  }
  return curve.getPointAt(1, new THREE.Vector3());
}

/** A fitted gown's upper part: bodice, a panel with bows or laces in front, a ruffle round the neckline, ruffles at the elbows, a waistband. */
export function bodice(tools, { color, panel = null, neck = .13, ruffle = null, cuff = null, band = null, grow = .011 }) {
  const { part, on } = tailor(tools), chest = part('chest', 'top'), waist = part('spine', 'waist'), hips = part('hips', 'top hem');
  waist.fit(color, { grow }); chest.fit(color, { grow, high: neck });
  if (panel !== null) { waist.fit(panel, { grow: grow + .007, from: -.4, to: .4, segments: 8 }); chest.fit(panel, { grow: grow + .007, high: neck, from: -.46, to: .46, segments: 8 }); }
  if (ruffle !== null) {
    const a = chest.ring(neck - .022, grow + .03), b = chest.ring(neck + .004, grow + .012), c = chest.ring(Math.min(.2, neck + .034), .03);
    on('chest', [a, b, c], ruffle, { folds: 17, amp: .07, segments: 68, taper: false });
  }
  if (band !== null) on('hips', [hips.ring(.075, .018), hips.ring(.125, .016), hips.ring(.17, .012)], band, { taper: false });
  if (cuff !== null) for (const side of ['left', 'right']) {
    on(`${side}Elbow`, [[-.15, .105, .108, -.006], [-.085, .086, .09], [-.02, .07, .074]], cuff, { folds: 9, amp: .09, segments: 36 });
  }
  return { chest, waist, hips };
}
