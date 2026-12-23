import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';

// Rapunzel for AR, seen from up close (user, 2026-12-23: "a nicer model with more
// polygons"): smooth, sculpted parts on the joints of the story's Rapunzel, so every pose
// of characters.js still works. The scenes keep their own simpler figure.
// Each joint holds one mesh for cloth and skin and one for hair; colours are per vertex.
// Lengths are story units (one is about 57 cm), in the space of the joint named.
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const C = {
  skin: 0xf0c4a0, blush: 0xec9484, nose: 0xecb494, lip: 0xc65f5c, mouth: 0x7c2a34, tongue: 0xe07f86, white: 0xfffaf2,
  lash: 0x4a2f22, brow: 0xb9852f, green: 0x6f9a58, greenDark: 0x557d44, cream: 0xf6ecd2, gold: 0xd8b46a, leaf: 0x5f8f4a,
  hair: 0xeabb52, hairLight: 0xf8da80, hairDark: 0xc08a30,
};
const PETALS = [0xffffff, 0xf59ac0, 0xc79af0];
const rgb = hex => [16, 8, 0].map(bit => ((hex >> bit & 255) / 255) ** 2.2);
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const tone = Object.fromEntries(Object.entries(C).map(([name, hex]) => [name, rgb(hex)]));
const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const n = Math.hypot(...a) || 1; return a.map(v => v / n); };

/**
 * A smooth surface: `nu` x `nv` cells of `at(u, v)` ([x, y, z], u and v in 0..1). `wrap`
 * joins u = 1 to u = 0 without a seam, `caps` closes both ends. `color` is an [r, g, b] or
 * a function of (u, v). A wrapped surface faces outward; an open one away from `from`.
 */
export function surface(THREE, nu, nv, at, color, { wrap = true, caps = false, from = [0, 0, 0] } = {}) {
  const points = [], colors = [], index = [], cols = wrap ? nu : nu + 1;
  const paint = typeof color === 'function' ? color : () => color;
  for (let j = 0; j <= nv; j++) for (let i = 0; i < cols; i++) { points.push(at(i / nu, j / nv)); colors.push(paint(i / nu, j / nv)); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * cols + i, b = j * cols + (i + 1) % cols;
    index.push(a, a + cols, b, b, a + cols, b + cols);
  }
  if (caps) for (const j of [0, nv]) {
    const ring = points.slice(j * cols, (j + 1) * cols), centre = points.length;
    points.push([0, 1, 2].map(k => ring.reduce((sum, p) => sum + p[k], 0) / cols));
    colors.push(paint(0, j / nv));
    for (let i = 0; i < nu; i++) {
      const a = j * cols + i, b = j * cols + (i + 1) % cols;
      index.push(...(j ? [centre, b, a] : [centre, a, b]));
    }
  }
  let facing = 0;
  const middle = wrap ? points[0] : from;
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => sub(points[index[i + k]], middle));
    facing += wrap ? dot(a, cross(b, c)) : dot(a, cross(sub(b, a), sub(c, a)));
  }
  if (facing < 0) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1], index[i]];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors.flat(), 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** An egg shape of half-sizes `size` round `centre`, in the axes `frame` (three unit vectors). */
function ellipsoid(THREE, centre, size, color, { nu = 20, nv = 12, frame = [[1, 0, 0], [0, 1, 0], [0, 0, 1]] } = {}) {
  return surface(THREE, nu, nv, (u, v) => {
    const f = (v * .98 + .01 - .5) * Math.PI, a = u * TAU;
    const p = [size[0] * Math.cos(f) * Math.sin(a), size[1] * Math.sin(f), size[2] * Math.cos(f) * Math.cos(a)];
    return centre.map((c, k) => c + frame[0][k] * p[0] + frame[1][k] * p[1] + frame[2][k] * p[2]);
  }, color, { caps: true });
}

/** A value at `y` in `rows` ([y, a, b, …], y rising), eased between the rows. */
function curve(rows) {
  const slope = (i, k) => {
    const a = rows[Math.max(0, i - 1)], b = rows[Math.min(rows.length - 1, i + 1)];
    return (b[k] - a[k]) / (b[0] - a[0]);
  };
  return y => {
    let i = 0;
    while (i < rows.length - 2 && y > rows[i + 1][0]) i++;
    const a = rows[i], b = rows[i + 1], h = b[0] - a[0], t = Math.max(0, Math.min(1, (y - a[0]) / h));
    return a.slice(1).map((v, n) => {
      const k = n + 1, t2 = t * t, t3 = t2 * t;
      return v * (2 * t3 - 3 * t2 + 1) + b[k] * (3 * t2 - 2 * t3) + h * (slope(i, k) * (t3 - 2 * t2 + t) + slope(i + 1, k) * (t3 - t2));
    });
  };
}

/** The body's outline: rows of [y, half-width, half-depth, forward]; gives (angle, y, off) -> point. */
function outline(rows, ruffle = () => 1) {
  const row = curve(rows);
  return (a, y, off = 0) => {
    const [w, d, z] = row(y), k = ruffle(a, y);
    return [(w * k + off) * Math.sin(a), y, z + (d * k + off) * Math.cos(a)];
  };
}

/** A tube through `points`; `width(v)` and `thick(v)` are its half-sizes across and away from `centre`. */
function sweep(THREE, points, width, thick, color, { nu = 12, nv = 24, centre = null, ridges = 0 } = {}) {
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const rings = Array.from({ length: nv + 1 }, (_, j) => {
    const at = path.getPoint(j / nv).toArray(), along = path.getTangent(j / nv).toArray();
    const away = centre ? sub(at, centre) : Math.abs(along[2]) > .9 ? [0, 1, 0] : [0, 0, 1];
    const side = unit(cross(along, away));
    return { at, side, out: unit(cross(side, along)) };
  });
  return surface(THREE, nu, nv, (u, v) => {
    const { at, side, out } = rings[Math.round(v * nv)], a = u * TAU, groove = 1 + ridges * Math.cos(a * 6 + v * 5);
    return at.map((c, k) => c + side[k] * Math.cos(a) * width(v) * groove + out[k] * Math.sin(a) * thick(v) * groove);
  }, color, { caps: true });
}
/** A tube's half-size that rounds off at both ends. */
const rounded = (r, start = .12, end = .12) => v => r * Math.sqrt(Math.max(.002, Math.min(1, v / start) * (2 - Math.min(1, v / start)) * Math.min(1, (1 - v) / end) * (2 - Math.min(1, (1 - v) / end))));

// --- The head --------------------------------------------------------------------

const MID = [0, .125, 0]; // the middle of the skull above the head joint
/** The skin at angle `a` (0 in front, + to her left) and elevation `f`, `off` above it. */
function headAt(a, f, off = 0) {
  const s = Math.sin(f), c = Math.cos(f), below = Math.max(0, -s);
  return [(.134 * (1 - .27 * below ** 1.3) + off) * c * Math.sin(a), MID[1] + (.137 + off) * s, (.122 * (1 - .1 * below) + off) * c * Math.cos(a) + .005 * below];
}
/** The point of the face at (x, y), `off` in front of the skin. */
export function faceAt(x, y, off = 0) {
  const f = Math.asin(Math.max(-1, Math.min(1, (y - MID[1]) / .137))), rim = headAt(Math.PI / 2, f)[0];
  const [, , z] = headAt(Math.asin(Math.max(-1, Math.min(1, x / rim))), f);
  return [x, y, z + off];
}
/** Directions on the head at (a, f): sideways, up and outward. */
function headFrame(a, f) {
  const e = .01, side = unit(sub(headAt(a + e, f), headAt(a - e, f))), rise = sub(headAt(a, f + e), headAt(a, f - e));
  const out = unit(cross(side, rise));
  return [side, unit(cross(out, side)), out];
}
// Where the hair begins: elevation in degrees at each angle from the front.
const hairline = curve([[0, 41], [30, 37], [55, 23], [80, 2], [100, -12], [130, -38], [180, -58]]);

const strand = k => blend(tone.hair, k > 0 ? tone.hairLight : tone.hairDark, Math.min(1, Math.abs(k)) * .75);

/** A flower with five petals and a heart, facing along `frame`[2]. */
function flower(THREE, at, frame, size, petal, { heart = tone.gold, nu = 10, nv = 5 } = {}) {
  const put = (x, y, z) => at.map((c, k) => c + frame[0][k] * x + frame[1][k] * y + frame[2][k] * z);
  const parts = [ellipsoid(THREE, put(0, 0, size * .22), [size * .3, size * .3, size * .22], heart, { nu: 8, nv: 5, frame })];
  for (let p = 0; p < 5; p++) {
    const a = p / 5 * TAU, c = Math.cos(a), s = Math.sin(a);
    const long = frame[0].map((v, k) => v * c + frame[1][k] * s), wide = frame[1].map((v, k) => v * c - frame[0][k] * s);
    parts.push(ellipsoid(THREE, put(c * size * .62, s * size * .62, size * .08), [size * .46, size * .34, size * .14], petal, { nu, nv, frame: [long, wide, frame[2]] }));
  }
  return parts;
}

function buildHair(THREE) {
  const parts = [];
  // The cap of hair: combed from the parting to the braid, in fine strands.
  parts.push(surface(THREE, 144, 28, (u, v) => {
    const a = (u - .5) * TAU, line = hairline(Math.abs(a) / RAD)[0] * RAD, f = Math.PI / 2 + (line - Math.PI / 2) * (.01 + .99 * v);
    const edge = smooth((1 - v) / .1), back = Math.max(0, -Math.cos(a));
    const comb = .0024 * Math.sin(a * 24 + v * 4) * Math.min(1, v * 2.5);
    const parting = .008 * Math.exp(-((a / .07) ** 2)) * Math.min(1, v * 3);
    return headAt(a, f, -.003 + edge * (.016 + .008 * (1 - v) + .012 * back * Math.sin(Math.PI * v) + comb - parting));
  }, (u, v) => strand(Math.sin((u - .5) * TAU * 24 + v * 4) * Math.min(1, v * 2.5) * .8), { caps: true }));
  const lock = (points, wide, thick) => parts.push(sweep(THREE, points,
    v => wide * Math.min(1, .25 + v * 3) * Math.sqrt(Math.max(.01, 1 - v ** 3)), v => thick * Math.min(1, .3 + v * 3) * Math.sqrt(Math.max(.01, 1 - v ** 3)),
    (u, v) => strand(Math.cos(u * TAU * 6 + v * 5)), { nu: 24, nv: 36, centre: [0, .08, -.01], ridges: .1 }));
  for (const s of [-1, 1]) {
    const on = list => list.map(([a, f, off]) => headAt(s * a * RAD, f * RAD, off));
    // Two long locks sweep from the parting past the temples to her shoulders, and a wisp.
    lock([...on([[3, 74, .018], [17, 58, .02], [35, 43, .02], [57, 25, .018], [77, 4, .018], [88, -22, .02]]), [s * .138, .025, .008], [s * .147, -.03, .022], [s * .136, -.075, .04], [s * .118, -.095, .042]], .025, .013);
    lock([...on([[8, 80, .016], [32, 64, .022], [60, 44, .023], [84, 20, .022], [101, -4, .022], [108, -28, .022]]), [s * .134, -.012, -.03], [s * .137, -.055, -.022], [s * .122, -.095, -.004]], .029, .015);
    lock(on([[13, 50, .012], [25, 39, .015], [41, 25, .014], [55, 10, .014], [62, -5, .017], [58, -16, .022]]), .008, .006);
  }
  // The hair is gathered at the back, where the long braid begins.
  parts.push(surface(THREE, 40, 14, (u, v) => {
    const f = (v * .98 + .01 - .5) * Math.PI, a = u * TAU, k = 1 + .05 * Math.cos(a * 9);
    return [.074 * k * Math.cos(f) * Math.sin(a), .022 + .078 * Math.sin(f), -.088 + .056 * k * Math.cos(f) * Math.cos(a)];
  }, u => strand(Math.cos(u * TAU * 9)), { caps: true }));
  return parts;
}

function buildHead(THREE) {
  const parts = [];
  // The face, with a blush on the cheeks painted into it.
  parts.push(surface(THREE, 72, 48, (u, v) => headAt((u - .5) * TAU, (v * .985 + .0075 - .5) * Math.PI), (u, v) => {
    const [x, y, z] = headAt((u - .5) * TAU, (v - .5) * Math.PI);
    const cheek = z > 0 ? Math.exp(-(((Math.abs(x) - .074) / .026) ** 2) - ((y - .079) / .02) ** 2) : 0;
    return blend(tone.skin, tone.blush, cheek * .55);
  }, { caps: true }));
  parts.push(ellipsoid(THREE, faceAt(0, .089, .004), [.0115, .0095, .0115], tone.nose));
  parts.push(ellipsoid(THREE, faceAt(0, .107, -.001), [.0075, .024, .007], tone.skin));
  for (const s of [-1, 1]) {
    const f = -9 * RAD;
    parts.push(ellipsoid(THREE, headAt(s * 92 * RAD, f, .004), [.014, .031, .02], tone.skin));
    parts.push(ellipsoid(THREE, headAt(s * 86 * RAD, f, .014), [.006, .019, .011], tone.nose));
  }
  // A wreath of small flowers and leaves, like the flowers in her braid.
  [-146, -116, -86, -56, -27, 27, 56, 86, 116, 146].forEach((deg, i) => {
    const a = deg * RAD, f = 57 * RAD, frame = headFrame(a, f);
    parts.push(...flower(THREE, headAt(a, f, .034), frame, i % 2 ? .021 : .025, rgb(PETALS[i % 3])));
    for (const d of [-11, 11]) parts.push(ellipsoid(THREE, headAt(a + d * RAD * 1.5, f - .06, .034), [.018, .008, .004], tone.leaf, { nu: 10, nv: 6, frame: headFrame(a + d * RAD * 1.5, f - .06) }));
  });
  // The ribbon that ties the braid: a band and a bow.
  parts.push(sweep(THREE, Array.from({ length: 9 }, (_, i) => [.056 * Math.sin(i / 8 * TAU), -.022, -.122 + .046 * Math.cos(i / 8 * TAU)]), () => .013, () => .007, tone.greenDark, { nu: 10, nv: 32, centre: [0, -.022, -.122] }));
  for (const s of [-1, 1]) {
    parts.push(ellipsoid(THREE, [s * .04, -.016, -.172], [.036, .021, .011], tone.green, { frame: [unit([s, .35, .2]), unit([-.35 * s, 1, 0]), [0, 0, 1]] }));
    parts.push(sweep(THREE, [[s * .008, -.02, -.172], [s * .035, -.055, -.182], [s * .05, -.1, -.172]], v => .006 + .011 * v, () => .004, tone.green, { nu: 8, nv: 12 }));
  }
  parts.push(ellipsoid(THREE, [0, -.018, -.176], [.013, .015, .011], tone.greenDark));
  return parts;
}

const EYE = { x: .053, y: .117, yaw: .34 };
/** Both eyes, the brows and the mouth, on groups of their own. Returns `move(dt, …)`. */
function createFace(THREE, head, attach) {
  const eyes = [-1, 1].map(s => {
    const eye = addGroup(THREE, head, 'AR eye', ...faceAt(s * EYE.x, EYE.y, -.001));
    eye.rotation.y = s * EYE.yaw;
    const ball = addGroup(THREE, eye, 'AR iris');
    const lid = Array.from({ length: 9 }, (_, i) => { const a = (12 + i * 19.5) * RAD; return [.0275 * Math.cos(a), .0315 * Math.sin(a), .0065]; });
    const lashes = [[24, .010], [42, .009], [60, .007]].map(([deg, long]) => {
      const a = deg * RAD, x = s * .0275 * Math.cos(a), y = .0315 * Math.sin(a);
      return sweep(THREE, [[x, y, .007], [x + s * long * .7, y + long * .5, .009], [x + s * long, y + long, .009]], v => .0022 * (1 - v * .8), v => .0022 * (1 - v * .8), tone.lash, { nu: 6, nv: 6 });
    });
    attach(eye, [ellipsoid(THREE, [0, 0, 0], [.0265, .0305, .0095], tone.white, { nu: 28, nv: 18 }),
      sweep(THREE, lid, rounded(.0032, .3, .3), rounded(.003, .3, .3), tone.lash, { nu: 8, nv: 28 }), ...lashes]);
    const inner = rgb(0x86bf6c), rim = rgb(0x2c5a34), shine = tone.white;
    attach(ball, [ellipsoid(THREE, [0, 0, .0065], [.0172, .0205, .0062], (u, v) => {
      const f = (v - .5) * Math.PI, r = Math.hypot(Math.cos(f) * Math.sin(u * TAU), Math.sin(f));
      return r > .86 ? rim : blend(inner, rgb(0x4f8a4a), r);
    }, { nu: 32, nv: 20 }),
    ellipsoid(THREE, [0, 0, .0105], [.0088, .011, .0036], rgb(0x1d1a1c)),
    ellipsoid(THREE, [-.0055, .0085, .0132], [.0048, .0052, .002], shine, { nu: 12, nv: 8 }), ellipsoid(THREE, [.006, -.0085, .0122], [.0024, .0026, .0015], shine, { nu: 10, nv: 6 })]);
    return { eye, ball };
  });
  const brows = addGroup(THREE, head, 'AR brows');
  attach(brows, [-1, 1].map(s => sweep(THREE, [[.03, .164], [.045, .172], [.062, .172], [.078, .163]].map(([x, y]) => faceAt(s * x, y, .003)), v => .0048 * Math.sqrt(Math.max(.03, 1 - v * .9)), () => .003, tone.brow, { nu: 8, nv: 16, centre: MID })));
  const smile = addGroup(THREE, head, 'AR smile');
  attach(smile, [sweep(THREE, [-1, -.66, -.33, 0, .33, .66, 1].map(k => faceAt(.027 * k, .055 + .0115 * k * k, .0005)), rounded(.0034, .25, .25), rounded(.0034, .25, .25), tone.lip, { nu: 10, nv: 28, centre: MID })]);
  // The open mouth hangs from the smile's line and grows downward as she sings.
  const top = .0555, open = addGroup(THREE, head, 'AR open mouth', 0, top, 0);
  const patch = (half, from, depth, off, color) => surface(THREE, 20, 8, (u, v) => {
    const k = u * 2 - 1, high = .0085 * (k * half / .027) ** 2, low = from - depth * Math.sqrt(Math.max(0, 1 - k * k));
    const [x, y, z] = faceAt(half * k, top + high * (1 - v) + (v ? low * v : 0), off);
    return [x, y - top, z];
  }, color, { wrap: false });
  attach(open, [patch(.0205, 0, .024, .0008, tone.mouth), patch(.0165, 0, .006, .0022, tone.white),
    ellipsoid(THREE, [0, -.0165, faceAt(0, top - .0165)[2]], [.0105, .0052, .0028], tone.tongue, { nu: 14, nv: 8 })]);

  let time = 0;
  return {
    move(dt, { singing = 0, talking = false, look = 0 } = {}) {
      time += dt;
      const phase = time % 3.9, blink = phase < .2 ? 1 - .95 * Math.sin(Math.PI * phase / .2) : 1;
      for (const { eye, ball } of eyes) {
        eye.scale.y = blink;
        ball.position.x = .006 * look;
      }
      const wide = talking ? .35 + .65 * Math.abs(Math.sin(time * (singing > .5 ? 4.2 : 9))) : 0;
      open.visible = wide > 0;
      open.scale.y = Math.max(.01, wide);
      brows.position.y = .006 * singing + .002 * wide;
    },
  };
}

// --- The body --------------------------------------------------------------------

const SKIRT = { top: .1, hem: -.768 };
const folds = (a, y) => 1 + .062 * smooth((SKIRT.top - .04 - y) / .6) * Math.cos(13 * a + .7 * Math.sin(3 * a));
// Rows from the hem up: [y, half-width, half-depth, forward], at the hips.
const skirtAt = outline([[-.768, .345, .285, 0], [-.5, .277, .232, 0], [-.25, .217, .18, 0], [-.06, .165, .137, 0], [.04, .129, .106, 0], [.1, .117, .093, 0]], folds);
const waistAt = outline([[-.09, .122, .097, 0], [0, .113, .089, 0], [.08, .113, .088, 0], [.16, .124, .095, .003], [.21, .13, .1, .006]]);
const bodiceAt = outline([[-.17, .116, .091, 0], [-.08, .129, .1, .006], [0, .15, .111, .015], [.06, .158, .111, .013], [.11, .152, .1, .005], [.16, .125, .082, 0]]);
const chestAt = outline([[.02, .14, .092, .006], [.07, .149, .097, .005], [.11, .147, .09, 0], [.145, .126, .074, -.004], [.175, .082, .059, -.004], [.2, .056, .05, -.002], [.25, .047, .045, 0]]);

/** A closed sleeve of cloth between two heights of an outline. */
const wrapped = (THREE, at, low, high, nu, nv, color, off = 0) => surface(THREE, nu, nv, (u, v) => at((u - .5) * TAU, low + (high - low) * v, off), color);

/** A round limb from a joint toward `child` (that joint's position); rows of [distance, radius]. */
function limb(THREE, child, rows, color, { nu = 24, nv = 24, ruffle = () => 1 } = {}) {
  const radius = curve(rows), down = unit(child), side = unit(cross(down, [0, 0, 1])), front = cross(side, down);
  const [first] = rows[0], [last] = rows.at(-1);
  return surface(THREE, nu, nv, (u, v) => {
    const t = first + (last - first) * v, a = u * TAU, r = Math.max(.0005, radius(t)[0]) * ruffle(a, v);
    return [0, 1, 2].map(k => down[k] * t + side[k] * Math.cos(a) * r + front[k] * Math.sin(a) * r);
  }, color);
}

function buildTorso(THREE) {
  // The neckline dips in front.
  const neckline = a => .118 - .034 * Math.exp(-((a / .5) ** 2)) + .012 * Math.max(0, -Math.cos(a));
  const chest = [wrapped(THREE, chestAt, .02, .25, 48, 20, tone.skin),
    surface(THREE, 56, 28, (u, v) => { const a = (u - .5) * TAU; return bodiceAt(a, -.17 + (neckline(a) + .17) * v); }, tone.green),
    // A frill of lace round the neckline.
    surface(THREE, 150, 6, (u, v) => {
      const a = (u - .5) * TAU, t = v * TAU, r = .0075 * (1 + .4 * Math.cos(a * 30));
      const p = bodiceAt(a, neckline(a), .001 + r * Math.cos(t));
      return [p[0], p[1] + r * 1.5 * Math.sin(t), p[2]];
    }, tone.cream)];
  // The cream front panel, its gold edges and the crossed gold laces.
  const front = (x, y, off) => { const a = x / .125; return bodiceAt(a, y, off); };
  const panel = y => .026 + .1 * Math.max(0, y + .15) * .25, low = -.15, high = .076;
  chest.push(surface(THREE, 12, 20, (u, v) => { const y = low + (high - low) * v; return front((u * 2 - 1) * panel(y), y, .003); }, tone.cream, { wrap: false }));
  const lace = points => chest.push(sweep(THREE, points, rounded(.0032, .1, .1), rounded(.0032, .1, .1), tone.gold, { nu: 8, nv: 16 }));
  for (const s of [-1, 1]) lace(Array.from({ length: 7 }, (_, i) => { const y = low + (high - low) * i / 6; return front(s * panel(y), y, .004); }));
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const y0 = low + .02 + i * .038, y1 = y0 + .034, z = s > 0 ? .008 : .006;
    lace([0, .5, 1].map(k => { const y = y0 + (y1 - y0) * k; return front(s * (1 - 2 * k) * panel(y) * .94, y, z); }));
    chest.push(ellipsoid(THREE, front(s * panel(y0), y0, .006), [.005, .005, .004], tone.gold, { nu: 8, nv: 6 }));
  }
  return { chest, spine: [wrapped(THREE, waistAt, -.09, .21, 48, 20, tone.green)], neck: [surface(THREE, 32, 12, (u, v) => {
    const a = u * TAU, y = -.05 + .16 * v, r = .045 + .006 * (1 - v) ** 2;
    return [r * Math.sin(a), y, r * Math.cos(a) - .002];
  }, tone.skin)] };
}

function buildSkirt(THREE) {
  const { top, hem } = SKIRT, parts = [], shaded = blend(tone.green, tone.greenDark, .8);
  const crease = (u, v) => blend(tone.green, shaded, smooth((1 - v) * 1.6) * (.5 - .5 * Math.cos(13 * (u - .5) * TAU + .7 * Math.sin(3 * (u - .5) * TAU))));
  parts.push(wrapped(THREE, skirtAt, hem, top, 156, 28, crease));
  parts.push(wrapped(THREE, skirtAt, hem - .022, hem + .06, 182, 3, tone.cream, -.008)); // the petticoat
  parts.push(wrapped(THREE, skirtAt, hem + .001, hem + .05, 182, 4, tone.cream, .004)); // the hem band
  for (const y of [hem + .003, hem + .05]) parts.push(surface(THREE, 182, 6, (u, v) => {
    const p = skirtAt((u - .5) * TAU, y, .004 + .004 * Math.cos(v * TAU));
    return [p[0], p[1] + .004 * Math.sin(v * TAU), p[2]];
  }, tone.gold));
  // Little flowers embroidered on the band.
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU, out = unit([Math.sin(a), 0, Math.cos(a)]);
    parts.push(...flower(THREE, skirtAt(a, hem + .026, .006), [[out[2], 0, -out[0]], [0, 1, 0], out], .012, rgb(i % 2 ? 0xf59ac0 : 0xc79af0), { nu: 6, nv: 4 }).slice(1));
  }
  // The cream apron follows the folds, with rounded corners and a scalloped edge.
  const half = .72, long = -.58, edge = k => long + .1 * Math.abs(k) ** 5;
  const apron = (k, v, off) => skirtAt(k * half * (.55 + .45 * smooth(v * 1.6)), .06 + (edge(k) - .06) * v, off);
  parts.push(surface(THREE, 48, 32, (u, v) => apron(u * 2 - 1, v, .009), tone.cream, { wrap: false }));
  const lace = (k, v) => parts.push(ellipsoid(THREE, apron(k, v, .009), [.0105, .0105, .005], tone.white, { nu: 8, nv: 6 }));
  for (let i = 0; i <= 26; i++) lace(i / 13 - 1, 1);
  for (let i = 5; i < 26; i++) for (const s of [-1, 1]) lace(s, i / 26);
  for (const k of [-.55, 0, .55]) parts.push(...flower(THREE, apron(k, .86, .011), headFrame(k * half, 0), .02, rgb(k ? 0xf59ac0 : 0xc79af0)));
  // A gold sash with a flower.
  parts.push(surface(THREE, 64, 10, (u, v) => skirtAt((u - .5) * TAU, .035 + .045 * v, .006 + .006 * Math.sin(Math.PI * v)), tone.gold));
  parts.push(...flower(THREE, skirtAt(0, .058, .013), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], .02, tone.white));
  return parts;
}

function buildArm(THREE, side, elbow, wrist) {
  const s = side === 'left' ? 1 : -1, upper = Math.hypot(...elbow), fore = Math.hypot(...wrist);
  const gathers = a => 1 + .03 * Math.cos(a * 12);
  const hand = [ellipsoid(THREE, [s * .001, -.043, .003], [.0265, .04, .0145], tone.skin, { nu: 24, nv: 16 })];
  // Slightly curled fingers and a thumb, bent toward the palm (+z).
  const finger = (points, r) => hand.push(sweep(THREE, points, rounded(r, .1, .2), rounded(r * .95, .1, .2), tone.skin, { nu: 12, nv: 18 }));
  [[-.0185, .041], [-.0062, .047], [.0062, .044], [.0182, .034]].forEach(([x, long]) => finger([[s * x, -.062, .003], [s * x * 1.12, -.07 - long * .45, .005], [s * x * 1.15, -.07 - long, .014]], .0068));
  finger([[-s * .018, -.026, .006], [-s * .034, -.047, .014], [-s * .037, -.07, .021]], .0076);
  return {
    shoulder: [
      limb(THREE, elbow, [[.1, .046], [upper * .7, .043], [upper, .042], [upper + .03, .03], [upper + .04, .001]], tone.cream),
      limb(THREE, elbow, [[-.062, .001], [-.05, .036], [-.012, .068], [.04, .083], [.085, .077], [.122, .05]], tone.green, { nu: 48, nv: 28, ruffle: gathers }),
      limb(THREE, elbow, [[.112, .048], [.118, .054], [.13, .054], [.136, .046]], tone.gold, { nv: 8 }),
    ],
    elbow: [
      limb(THREE, wrist, [[-.043, .001], [-.033, .027], [0, .042], [.05, .043], [.15, .036], [fore - .03, .034]], tone.cream),
      limb(THREE, wrist, [[fore - .035, .034], [fore - .015, .039], [fore + .008, .052]], tone.white, { nu: 72, nv: 8, ruffle: (a, v) => 1 + .09 * v * Math.cos(a * 12) }),
      limb(THREE, wrist, [[fore - .044, .034], [fore - .038, .039], [fore - .03, .039], [fore - .024, .034]], tone.gold, { nv: 8 }),
      limb(THREE, wrist, [[fore - .06, .027], [fore, .0225], [fore + .03, .021]], tone.skin),
    ],
    wrist: hand,
  };
}

function buildLeg(THREE, knee, ankle) {
  const thigh = Math.hypot(...knee), shin = Math.hypot(...ankle);
  const foot = [ellipsoid(THREE, [0, -.012, .042], [.034, .031, .078], tone.skin)];
  for (let i = 0; i < 5; i++) foot.push(ellipsoid(THREE, [(i - 2) * .0135, -.0315, .116 - Math.abs(i - 1.5) * .006], [.0075, .0105, .014], tone.skin, { nu: 10, nv: 6 }));
  return {
    hip: [limb(THREE, knee, [[.12, .056], [thigh * .6, .056], [thigh, .047], [thigh + .03, .034]], tone.skin, { nv: 12 })],
    knee: [limb(THREE, ankle, [[-.03, .03], [0, .046], [shin * .35, .046], [shin * .85, .028], [shin + .01, .029]], tone.skin, { nv: 14 })],
    ankle: foot,
  };
}

/** One geometry out of several, all with positions, normals, colours and an index. */
function join(THREE, parts) {
  const out = new THREE.BufferGeometry(), index = [];
  let base = 0;
  for (const part of parts) {
    for (const i of part.index.array) index.push(base + i);
    base += part.attributes.position.count;
  }
  for (const name of ['position', 'normal', 'color']) {
    const array = new Float32Array(base * 3);
    let at = 0;
    for (const part of parts) { array.set(part.attributes[name].array, at); at += part.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(array, 3));
  }
  out.setIndex(index);
  return out;
}

/** The golden hair's two materials: a little glow of its own, strands in the vertex colours. */
export function hairMaterials(THREE) {
  const make = (color, emissive) => new THREE.MeshStandardMaterial({ color, emissive, vertexColors: true, roughness: .55 });
  return { gold: make(0xffffff, 0x33200a), light: make(0xfff0cc, 0x402a0c) };
}

/** One plait of the long braid (length along y, unit half-sizes), combed into fine strands. */
export function plaitGeometry(THREE) {
  return surface(THREE, 16, 6, (u, v) => {
    const f = (v * .96 + .02 - .5) * Math.PI, a = u * TAU, k = 1 + .08 * Math.cos(a * 6 + v * 3);
    return [k * Math.cos(f) * Math.sin(a), Math.sin(f), k * Math.cos(f) * Math.cos(a)];
  }, (u, v) => strand(Math.cos(u * TAU * 6 + v * 3)), { caps: true });
}

/** A smooth petal for the braid's flowers (unit half-sizes; the colour comes from its material). */
export const petalGeometry = THREE => new THREE.SphereGeometry(1, 10, 6);

/**
 * Replaces the visible parts of `person` (createPerson's Rapunzel) with the detailed ones,
 * on the same joints. Returns { face }, whose `move` is called every frame.
 */
export function dressRapunzel(THREE, person, hair) {
  const { joints } = person.rig, old = [];
  person.object.traverse(node => { if (node.isMesh && node !== person.hit) old.push(node); });
  for (const mesh of old) mesh.removeFromParent();
  const cloth = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .78, side: THREE.DoubleSide });
  const attach = (parent, parts, material = cloth, name = `AR ${parent.name.replace(/^AR /, '')} surface`) => {
    const mesh = new THREE.Mesh(join(THREE, parts), material);
    mesh.name = name;
    parent.add(mesh);
  };
  const place = (joint, parts, ...rest) => attach(joints.get(joint), parts, ...rest);
  const to = joint => joints.get(joint).position.toArray();
  place('head', buildHead(THREE));
  place('head', buildHair(THREE), hair.gold, 'AR hair');
  const torso = buildTorso(THREE);
  for (const joint of ['neck', 'chest', 'spine']) place(joint, torso[joint]);
  place('hips', buildSkirt(THREE));
  for (const side of ['left', 'right']) {
    const arm = buildArm(THREE, side, to(`${side}Elbow`), to(`${side}Wrist`)), leg = buildLeg(THREE, to(`${side}Knee`), to(`${side}Ankle`));
    place(`${side}Shoulder`, arm.shoulder);
    place(`${side}Elbow`, arm.elbow);
    place(`${side}Wrist`, arm.wrist);
    place(`${side}Hip`, leg.hip);
    place(`${side}Knee`, leg.knee);
    place(`${side}Ankle`, leg.ankle);
  }
  return { face: createFace(THREE, joints.get('head'), attach) };
}
