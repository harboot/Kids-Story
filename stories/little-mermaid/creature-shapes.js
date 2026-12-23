import * as THREE from '../../vendor/three.module.min.js';
import { RAD, TAU, blend, curve, darker, ellipsoid, join, lighter, rgb, surface } from './sculpt.js';

// Sculpted bodies for the fish, dolphins and the shark (models face +Z): one smooth taper from
// nose to tail with the colours painted on, rayed fins and bright eyes, all in one mesh.
export function creatureMesh(parent, parts, name, { fine = false } = {}) {
  const mesh = new THREE.Mesh(join(parts), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: !fine, side: THREE.DoubleSide }));
  mesh.name = name;
  parent.add(mesh);
  return mesh;
}

/**
 * A body along z. `rows` are [z, half-width, half-height, middle y]; `paint(a, z, up)` gives
 * the colour at angle `a` (0 on top), distance z and up (1 on the back, -1 on the belly).
 */
export function taperedBody(rows, paint, { fine = false } = {}) {
  const at = curve(rows), low = rows[0][0], high = rows.at(-1)[0];
  const point = (a, z) => { const [w, h, y] = at(z); return [w * Math.sin(a), y + h * Math.cos(a), z]; };
  return surface(fine ? 28 : 12, fine ? 30 : 11, (u, v) => point(u * TAU, low + (high - low) * v), (u, v) => paint(u * TAU, low + (high - low) * v, Math.cos(u * TAU)), { caps: true });
}

/**
 * A rayed fin from `base`: a fan in the plane of the unit vectors `along` and `across`, from
 * angle `a0` to `a1` (degrees, 0 along `along`), `reach(k)` long, coloured from root to edge.
 */
export function rayedFin(base, along, across, [a0, a1], reach, [root, edge], { fine = false, rays = 4, thick = .01 } = {}) {
  const out = [along[1] * across[2] - along[2] * across[1], along[2] * across[0] - along[0] * across[2], along[0] * across[1] - along[1] * across[0]];
  return surface(rays * (fine ? 6 : 2), fine ? 8 : 3, (u, v) => {
    const a = (a0 + (a1 - a0) * u) * RAD, r = reach(u) * v, c = Math.cos(a) * r, s = Math.sin(a) * r, fold = thick * Math.cos(u * TAU * rays) * v;
    return base.map((b, k) => b + along[k] * c + across[k] * s + out[k] * fold);
  }, (u, v) => blend(blend(root, edge, v), darker(edge, .3), Math.max(0, -Math.cos(u * TAU * rays)) * .35 * v), { wrap: false, from: base.map((b, k) => b - out[k]) });
}

/** A bright round eye that looks to the side `s`, with a coloured ring and a glint. */
export function sideEye([x, y, z], r, s, { iris = 0x3a2a1a, fine = false } = {}) {
  const turn = s * 62 * RAD, frame = [[Math.cos(turn), 0, -Math.sin(turn)], [0, 1, 0], [Math.sin(turn), 0, Math.cos(turn)]];
  const ball = (dx, dy, off, size, flat, color) => ellipsoid([0, 1, 2].map(k => [x, y, z][k] + frame[0][k] * dx * r + frame[1][k] * dy * r + frame[2][k] * off * r), [size * r, size * r, flat * r], color, { nu: fine ? 18 : 8, nv: fine ? 10 : 5, frame });
  return [ball(0, 0, 0, 1, .55, rgb(0xffffff)), ball(.05 * s, 0, .32, .74, .36, rgb(iris)), ball(.05 * s, 0, .5, .5, .27, rgb(0x14141f)), ball(-.18, .25, .74, .2, .1, rgb(0xffffff))];
}

const FISH = {
  clown: { body: 0xff8a2a, fin: 0xff6a1a, stripe: 0xffffff, size: [.22, .26, .42] },
  tang: { body: 0x2f6fe0, fin: 0xffd23f, stripe: 0x1d3f8f, size: [.12, .34, .46] },
  yellow: { body: 0xffd23f, fin: 0xffe680, stripe: 0xf2a93b, size: [.12, .34, .46] },
  puffer: { body: 0xffd84a, fin: 0xf2b134, stripe: 0xc98a2a, size: [.3, .3, .34] },
};

/** The painted body and the tail fin (in its own pivot's space) of one kind of fish. */
export function fishParts(kind, { fine = false } = {}) {
  const look = FISH[kind], [w, h, len] = look.size, body = rgb(look.body), stripe = rgb(look.stripe), fin = rgb(look.fin), white = rgb(0xffffff), ink = rgb(0x2a2320);
  const shape = kind === 'puffer' ? [[-1, .14], [-.75, .5], [-.35, .93], [.15, 1], [.6, .84], [.88, .5], [1, .14]] : [[-1, .15], [-.78, .3], [-.4, .76], [.05, 1], [.45, .92], [.8, .56], [.95, .26], [1, .08]];
  const paint = (a, z, up) => {
    const k = z / len, base = up > 0 ? blend(body, darker(body, .3), up * .5) : blend(body, lighter(body, .7), -up * .8);
    if (kind === 'clown') for (const [at, half] of [[.48, .1], [-.08, .12], [-.68, .08]]) { const d = Math.abs(k - at); if (d < half) return white; if (d < half + .05) return ink; }
    if (kind === 'tang' && k < .5 && up > -.35 && Math.abs(up - .25 - k * .5) < .42) return stripe;
    if (kind === 'yellow' && Math.abs(k + .05) < .08) return blend(base, stripe, .7);
    if (kind === 'puffer' && up > .1 && Math.sin(a * 5) * Math.sin(k * 11) > .35) return stripe;
    return base;
  };
  const parts = [taperedBody(shape.map(([z, r]) => [z * len, r * w, r * h, 0]), paint, { fine })], o = { fine };
  const up = [0, 1, 0], back = [0, 0, -1], tones = [blend(body, fin, .5), fin];
  parts.push(rayedFin([0, h * .74, len * .32], up, back, [-4, 86], u => h * (.62 + .5 * Math.sin(Math.PI * u) + .5 * u), tones, { ...o, thick: .008 }));
  parts.push(rayedFin([0, -h * .7, -len * .1], [0, -1, 0], back, [8, 78], u => h * (.4 + .3 * Math.sin(Math.PI * u)), tones, { ...o, rays: 3, thick: .008 }));
  for (const s of [-1, 1]) {
    parts.push(rayedFin([s * w * .88, -h * .15, len * .16], [s * .55, -.3, -.78], [0, .93, -.36], [-42, 42], () => h * .62, tones, { ...o, rays: 3, thick: .006 }));
    parts.push(...sideEye([s * w * (kind === 'puffer' ? .74 : .66), h * .22, len * .6], kind === 'puffer' ? .088 : .078, s, { iris: kind === 'tang' ? 0xffd23f : 0x4a3020, fine }));
    parts.push(ellipsoid([s * w * .5, -h * .16, len * .8], [.026, .02, .02], blend(body, rgb(0xff6f8a), .6), { nu: fine ? 12 : 6, nv: fine ? 7 : 4 })); // rosy cheeks
  }
  parts.push(ellipsoid([0, -h * .06, len * .985], [w * .3, h * .1, .026], blend(darker(body, .25), rgb(0xe0607a), .5), { nu: fine ? 14 : 7, nv: fine ? 8 : 4 })); // lips
  if (kind === 'puffer') for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { // little soft spines
    const a = (i + row / 2) / 9 * TAU, z = -.35 + row * .32, r = [.95, 1, .93][row];
    const out = [Math.sin(a), Math.cos(a), 0];
    parts.push(ellipsoid([out[0] * w * r, out[1] * h * r, z * len], [.014, .045, .014], stripe, { nu: 5, nv: 3, frame: [[out[1], -out[0], 0], out, [0, 0, 1]] }));
  }
  const tail = [ellipsoid([0, 0, -.01], [w * .16, h * .17, len * .14], body, { nu: fine ? 12 : 6, nv: fine ? 8 : 4 })];
  for (const s of [-1, 1]) tail.push(rayedFin([0, 0, 0], back, [0, s, 0], [2, 64], u => len * (.45 + .35 * Math.sin(Math.PI * (.15 + .6 * u))), tones, { ...o, rays: 3, thick: .008 }));
  return { parts, tail, size: look.size };
}

/** A smooth fin blade from `base` to `tip` (a dolphin's or shark's), `wide` at its root, swept back. */
export function blade(base, tip, wide, thick, color, { fine = false, back = [0, 0, -1] } = {}) {
  const long = tip.map((v, k) => v - base[k]), n = Math.hypot(...long), y = long.map(v => v / n);
  const d = back[0] * y[0] + back[1] * y[1] + back[2] * y[2], raw = back.map((v, k) => v - y[k] * d), m = Math.hypot(...raw), z = raw.map(v => v / m);
  const x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]];
  return surface(fine ? 16 : 7, fine ? 14 : 4, (u, v) => {
    const a = u * TAU, r = Math.sqrt(Math.max(.004, 1 - v ** 2.2)), sweepBack = .35 * wide * v * v;
    return base.map((b, k) => b + long[k] * v + z[k] * (Math.cos(a) * wide * .5 * r + sweepBack) + x[k] * Math.sin(a) * thick * r);
  }, color, { caps: true });
}
