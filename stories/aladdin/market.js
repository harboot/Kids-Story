import { createPainter } from '../../core/painter.js';
import { TAU, chance } from './props.js';

// What makes the market a market (scene 1, painted parts in a few meshes): canopies of real
// cloth, and round the square the sacks, crates, carpets and shade sails of the other sellers.
const box = THREE => new THREE.BoxGeometry(1, 1, 1);
export const CARPETS = Object.freeze([[0xb8304a, 0xffc93c, 0x2a7a9a], [0x2a6a8a, 0xfff0d0, 0xe8703c], [0x7a3a6a, 0xf0b030, 0xfff0d0], [0x2f8a6a, 0xffe08a, 0xc8443c]]);

/**
 * A striped cloth roof that sags between its four posts, with a scalloped edge: `w` wide, `d`
 * deep, its front edge at `y` and its back `lift` higher.
 */
export function addAwning(THREE, object, { w, d, y, z = 0, lift = .32, color, light = 0xfff4dc, stripes = 8 }) {
  const paint = createPainter(THREE), ACROSS = stripes * 3, DEEP = 7, half = w / 2, far = d / 2 + .18;
  const point = (u, v) => { const x = (u - .5) * 2, sag = (1 - x * x) * (1 - (2 * v - 1) ** 2); return [x * half, y + lift * (1 - v) - .17 * sag, z - far + 2 * far * v]; };
  const sheet = new THREE.BufferGeometry(), spots = [], tints = [], c = new THREE.Color();
  const face = (a, b, e, f, tint) => { c.set(tint); for (const p of [a, b, e, b, f, e]) { spots.push(...p); tints.push(c.r, c.g, c.b); } };
  for (let i = 0; i < ACROSS; i++) {
    const tint = Math.floor(i / 3) % 2 ? light : color, dark = new THREE.Color(tint).multiplyScalar(.9).getHex();
    for (let j = 0; j < DEEP; j++) face(point(i / ACROSS, j / DEEP), point(i / ACROSS, (j + 1) / DEEP), point((i + 1) / ACROSS, j / DEEP), point((i + 1) / ACROSS, (j + 1) / DEEP), tint);
    // The edge hangs down in scallops, one to a stripe.
    for (const [v, out] of [[1, 1], [0, -1]]) {
      const drop = n => .17 + .13 * Math.sin(Math.PI * n), a = point(i / ACROSS, v), b = point((i + 1) / ACROSS, v), at = (p, n) => [p[0], p[1] - drop(n), p[2] + .04 * out];
      face(a, at(a, i % 3 / 3), b, at(b, (i % 3 + 1) / 3), dark);
    }
  }
  sheet.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); sheet.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3)); sheet.computeVertexNormals();
  const roof = new THREE.Mesh(sheet, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true })); roof.name = 'Awning cloth'; object.add(roof);
  const post = new THREE.CylinderGeometry(.05, .068, 1, 8), knob = new THREE.IcosahedronGeometry(1, 1), rope = new THREE.CylinderGeometry(.012, .012, 1, 5);
  for (const sx of [-1, 1]) for (const v of [.06, .94]) {
    const [x, top, pz] = point(sx < 0 ? .02 : .98, v);
    paint.add(post, (px, py) => (py > .3 && py < .36 ? 0xf0b030 : 0x96603c), { at: [x, top / 2, pz], scale: [1, top, 1] }).add(knob, 0xffc93c, { at: [x, top + .06, pz], scale: [.075, .09, .075] });
    paint.add(rope, 0xe8d0a0, { at: [x + sx * .1, top - .18, pz], turn: [0, 0, sx * .5], scale: [1, .42, 1] });
  }
  for (const v of [.06, .94]) { const [, top, pz] = point(.5, v); paint.add(box(THREE), 0x8a5636, { at: [0, top + .1, pz], scale: [w - .1, .055, .055] }); }
  paint.mesh('Awning frame', object, { flatShading: true });
}

/** A woven carpet, painted flat: a border, a field and a row of diamonds. Lies in the x-y plane, `w` by `h`. */
function carpet(paint, geometry, [field, edge, mark], w, h, place) {
  const { at, turn } = place, lay = (x, y, sx, sy, out, tint, roll = 0) => {
    // Parts are placed in the carpet's own plane first.
    const c = Math.cos(turn[1]), s = Math.sin(turn[1]), tilt = turn[0], ly = y * Math.cos(tilt) - out * Math.sin(tilt), lz = y * Math.sin(tilt) + out * Math.cos(tilt);
    paint.add(geometry, tint, { at: [at[0] + x * c + lz * s, at[1] + ly, at[2] - x * s + lz * c], turn: [tilt, turn[1], roll], scale: [sx, sy, .02] });
  };
  lay(0, 0, w, h, 0, edge); lay(0, 0, w * .84, h * .9, .012, field); lay(0, 0, w * .72, h * .8, .02, edge); lay(0, 0, w * .66, h * .76, .028, field);
  const n = Math.max(2, Math.round(h / .5)); for (let i = 0; i < n; i++) { const y = ((i + .5) / n - .5) * h * .72, size = w * .24; lay(0, y, size, size, .036, mark, Math.PI / 4); lay(0, y, size * .45, size * .45, .046, edge, Math.PI / 4); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) lay(((i + .5) / 9 - .5) * w, s * (h / 2 + .06), .02, .12, 0, 0xfff0d0);
}

/** The other sellers' wares between the square and the houses, and shade sails high over the lanes. */
export function addMarket(THREE, parent) {
  const paint = createPainter(THREE), cube = box(THREE), sack = new THREE.LatheGeometry([[.02, 0], [.3, .02], [.36, .2], [.32, .42], [.26, .5], [.3, .56], [.24, .54]].map(([r, y]) => new THREE.Vector2(r, y)), 11), hill = new THREE.ConeGeometry(.27, .24, 11), basket = new THREE.CylinderGeometry(.34, .25, .34, 12, 2), ball = new THREE.IcosahedronGeometry(1, 1), roll = new THREE.CylinderGeometry(.13, .13, 1, 10), jar = new THREE.LatheGeometry([[0, 0], [.16, 0], [.3, .26], [.27, .46], [.12, .62], [.17, .72]].map(([r, y]) => new THREE.Vector2(r, y)), 12);
  const SPICE = [0xe8502c, 0xffb82c, 0x9a5a2c, 0xc8d83c, 0xf07a4c], FRUIT = [0xf07a2c, 0xc83c4a, 0x9ac84a, 0xffc93c];
  for (let i = 0; i < 20; i++) {
    // Little heaps of wares in front of the houses; the lanes of the strollers stay free.
    const a = (i + .32) / 20 * TAU, r = 14.15 + .35 * chance(i + 3), yaw = a + Math.PI, c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (shape, tint, x, y, z, turn = 0, scale = [1, 1, 1], roll = 0) => paint.add(shape, tint, { at: [Math.sin(a) * r + x * c + z * s, y, Math.cos(a) * r - x * s + z * c], turn: [0, yaw + turn, roll], scale });
    const kind = i % 5;
    if (kind === 0) for (const [x, z, n] of [[-.7, 0, 0], [0, .1, 1], [.7, -.05, 2], [.35, -.55, 3]]) { const size = .9 + .2 * chance(i + n); put(sack, 0xe4c898, x, 0, z, n, [size, size, size]); put(hill, SPICE[(i + n) % 5], x, .62 * size, z, n, [size, size, size]); }
    if (kind === 1) { for (const [x, y, z, t] of [[-.5, .25, 0, .1], [.25, .25, .05, -.15], [-.15, .75, 0, .3]]) { put(cube, 0xb8783f, x, y, z, t, [.68, .48, .5]); for (const h of [-.14, .06]) put(cube, 0x94592c, x, y + h, z, t, [.71, .035, .53]); } for (let n = 0; n < 7; n++) put(ball, FRUIT[(n + i) % 4], -.15 + (n % 3 - 1) * .17, 1.05 + .09 * (n > 5), (Math.floor(n / 3) - .8) * .16, n, [.1, .1, .1]); }
    if (kind === 2) for (const [x, z, lean, n] of [[-.55, 0, .12, 0], [-.25, -.08, .05, 1], [.05, 0, -.06, 2], [.35, -.05, -.14, 3]]) { const [field, edge] = CARPETS[(i + n) % 4]; put(roll, (px, py) => (Math.abs(py) > .43 ? 0xfff0d0 : Math.abs(py) > .34 ? edge : field), x, .78, z, n, [1, 1.55, 1], lean); }
    if (kind === 3) for (const [x, z, n] of [[-.6, 0, 0], [.1, .1, 1], [.72, -.1, 2]]) { put(basket, (px, py) => (Math.abs(py) < .06 ? 0xa8743c : 0xd8a45c), x, .17, z, n, [1, 1, 1]); for (let m = 0; m < 6; m++) put(ball, FRUIT[(n + i) % 4], x + .15 * Math.sin(m * TAU / 6), .37, z + .15 * Math.cos(m * TAU / 6), m, [.1, .1, .1]); put(ball, FRUIT[(n + i) % 4], x, .47, z, 0, [.11, .11, .11]); }
    if (kind === 4) for (const [x, z, n] of [[-.5, 0, 0], [.05, -.1, 1], [.6, .05, 2]]) { const tint = [0xd8885c, 0x2a9a9c, 0xf0b83c, 0xc8604a][(i + n) % 4], size = .95 + .4 * chance(i * 3 + n); put(jar, (px, py) => (py > .28 && py < .4 ? 0xfff0d0 : tint), x, 0, z, n, [size, size, size]); }
  }
  // Carpets hang on lines in front of every third house.
  for (let i = 0; i < 5; i++) {
    const a = (i * 3 + 1.5) / 15 * TAU, r = 14.9, yaw = a + Math.PI, c = Math.cos(yaw), s = Math.sin(yaw);
    for (const n of [-1, 0, 1]) carpet(paint, cube, CARPETS[(i + n + 1) % 4], 1.15, 1.9, { at: [Math.sin(a) * r + n * 1.35 * c, 2.25, Math.cos(a) * r - n * 1.35 * s], turn: [0, yaw] });
    paint.add(cube, 0x8a5636, { at: [Math.sin(a) * r, 3.28, Math.cos(a) * r], turn: [0, yaw, 0], scale: [4.3, .06, .06] });
    for (const n of [-1, 1]) paint.add(cube, 0x8a5636, { at: [Math.sin(a) * r + n * 2.1 * c, 1.65, Math.cos(a) * r - n * 2.1 * s], turn: [0, yaw, 0], scale: [.09, 3.3, .09] });
  }
  paint.mesh('Market scenery', parent, { flatShading: true });

  // Shade sails from roof to roof: each one cloth that sags in the middle.
  const spots = [], tints = [], c = new THREE.Color(), N = 6;
  for (let i = 0; i < 7; i++) {
    const a = (i * 2 + 1) / 15 * TAU, tint = c.set([0xe8604a, 0xf0b030, 0x2a9a9c, 0xf07a3c, 0x8a5ab8, 0x3f8ac8, 0xd8578a][i]).clone(), high = 5.3 + .5 * chance(i + 2);
    const at = (u, v) => { const r = 13.2 + 3.2 * v, b = a + (u - .5) * (.52 - .1 * v), sag = (1 - (2 * u - 1) ** 2) * (1 - (2 * v - 1) ** 2); return [Math.sin(b) * r, high + .75 * v - .55 * sag + .25 * (u - .5) * (i % 2 ? 1 : -1), Math.cos(b) * r]; };
    for (let m = 0; m < N; m++) for (let n = 0; n < N; n++) for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { spots.push(...at((m + u) / N, (n + v) / N)); const k = m % 2 ? 1 : .88; tints.push(tint.r * k, tint.g * k, tint.b * k); }
  }
  const sails = new THREE.BufferGeometry(); sails.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3)); sails.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3)); sails.computeVertexNormals();
  const mesh = new THREE.Mesh(sails, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true })); mesh.name = 'Shade sails scenery'; parent.add(mesh);
}
