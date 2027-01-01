import { createPainter } from '../../core/painter.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances } from './props.js';

// What surrounds the hill of scene 7: its slope down to the valley, the river, the fields and
// the sand hills, flowers, rocks and olive trees on the hill, and lamps along the path to the
// palace. Still things are painted into one mesh. The front of the hill (z > 5.5) stays low.

/** The height of the land `r` from the middle, outside the lawn: down the slope, over the valley, up the far hills. */
export const hillSlope = (a, r) => -.3 - 5.4 * smooth(Math.max(0, Math.min(1, (r - 28.5) / 9))) + (r < 60 ? 0 : (1 - Math.exp(-(r - 60) / 14)) * (11 + 5 * Math.sin(a * 4 + 1) + 3 * Math.sin(a * 9 - r * .07)));
const LAMPS = Object.freeze([...[-5.9, -8.3, -10.7].flatMap(z => [[-1.75, z], [1.75, z]]), ...[8.6, 11.6, 14.6].flatMap(z => [[-1.5, z], [1.5, z]])]);
const turned = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];

function addValley(THREE, parent) {
  const corners = [], colors = [], tint = new THREE.Color(), tones = { grass: 0x4f7a42, sand: 0xc89a68, field: 0x8fa050, far: 0xb88a78, river: 0x5a9cc8 }, hue = Object.fromEntries(Object.entries(tones).map(([name, hex]) => [name, new THREE.Color(hex)])), around = 90, rings = 30;
  const far = i => 28 + 84 * (i / rings) ** 1.2, at = (i, j) => { const a = j / around * TAU, r = far(i), [x, z] = turned(a, r); return [x, hillSlope(a, r), z]; };
  for (let i = 0; i < rings; i++) for (let j = 0; j < around; j++) for (const three of [[at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]]) {
    const x = (three[0][0] + three[1][0] + three[2][0]) / 3, z = (three[0][2] + three[1][2] + three[2][2]) / 3, r = Math.hypot(x, z), noise = .25 * chance(i * around + j);
    tint.copy(hue.grass).lerp(hue.sand, Math.min(1, Math.max(0, (r - 31) / 7) + noise)); if (r > 54) tint.lerp(hue.far, Math.min(1, (r - 54) / 14)); if (r > 37 && r < 60 && Math.sin(x * .17) * Math.cos(z * .21) > .55) tint.lerp(hue.field, .7); if (r > 36 && r < 62 && Math.abs(r - 55 - 3 * Math.sin(Math.atan2(x, z) * 5)) < 1.8) tint.copy(hue.river);
    for (const p of three) { corners.push(...p); colors.push(tint.r, tint.g, tint.b); }
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3)); geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  const land = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); land.name = 'Valley ground'; parent.add(land);
}

/** `court: false` leaves out the lamps and the round stones of the court; nothing low grows where `open(x, z)` is false. */
export function addHillLand(THREE, parent, { court = true, open = () => true } = {}) {
  addValley(THREE, parent);
  const paint = createPainter(THREE), cube = new THREE.BoxGeometry(1, 1, 1), ball = new THREE.IcosahedronGeometry(1, 1), bead = new THREE.IcosahedronGeometry(1, 0), pipe = new THREE.CylinderGeometry(.8, 1, 1, 8).translate(0, .5, 0), blade = new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), cone = new THREE.ConeGeometry(1, 1, 8).translate(0, .5, 0);
  const LEAF = [0x5c9a4c, 0x74ac58, 0x4a8848], ROCK = [0xb8a4a8, 0xa08c98, 0xccb8b4], PETAL = [0xffe07a, 0xff9ab8, 0xd8c4ff, 0xfff4f0, 0xff9a5a], put = (shape, color, at, scale, turn) => paint.add(shape, color, { at, scale, turn });
  const clear = (x, z) => Math.hypot(x, z) > 6 && Math.abs(x) > 2.2 && !(Math.abs(x) < 9.4 && z < -11) && open(x, z);
  for (let i = 0; i < 210; i++) { const [x, z] = turned(i * 2.39996, 6.2 + 20 * Math.sqrt((i * .618) % 1)); if (!clear(x, z)) continue; for (let n = 0; n < 3; n++) put(blade, LEAF[(i + n) % 3], [x + .08 * (n - 1), -.1, z], [.07, .2 + .16 * chance(i + n), .07], [.3 * (n - 1), n * 2, .2]); if (i % 2) for (let n = 0; n < 3; n++) put(bead, PETAL[i % 5], [x + .16 * Math.sin(n * 2.1 + i), .12 + .04 * n, z + .16 * Math.cos(n * 2.1 + i)], [.055, .045, .055]); }
  // Low round stones along the court, and rocks with bushes further out.
  if (court) for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + .04; if (Math.abs(Math.sin(a)) < .25) continue; const [x, z] = turned(a, 5.75), s = .15 + .09 * chance(i); put(ball, ROCK[i % 3], [x, .02, z], [s * 1.2, s * .8, s], [0, i, 0]); }
  for (let i = 0; i < 46; i++) { const a = i * 2.39996 + 1, r = 17 + 10 * ((i * .618) % 1), [x, z] = turned(a, r); if (!clear(x, z) || Math.abs(x) < 2.6) continue; const low = z > 5.5, s = (low ? .42 : .6) + .35 * chance(i); put(ball, ROCK[i % 3], [x, s * .1, z], [s * 1.2, s * .8, s], [0, i, 0]); for (let n = 0; n < 4; n++) put(ball, LEAF[(i + n) % 3], [x + s * Math.sin(n * 1.6 + i) * 1.1, s * .25, z + s * Math.cos(n * 1.6 + i) * 1.1], [s * .7, s * .6, s * .7]); }
  // Olive trees at both sides, and a wood of them on the slope.
  for (let i = 0; i < 44; i++) {
    const side = i < 12, a = side ? (i % 2 ? 1 : -1) * (1.45 + Math.floor(i / 2) * .17) : i * 2.39996, r = side ? 21 + 2 * (i % 3) : 32 + 4.5 * chance(i), [x, z] = turned(a, r), y = side ? -.1 : hillSlope(a, r), s = .9 + .4 * chance(i + 4);
    put(pipe, 0x8a684c, [x, y - .2, z], [.2, 1.7 * s, .2], [.1, i, .12]); for (let n = 0; n < 6; n++) { const b = n * 1.257 + i, far = n < 5 ? .75 * s : 0; put(ball, LEAF[(n + i) % 3], [x + Math.sin(b) * far, y + (n < 5 ? 1.9 : 2.45) * s, z + Math.cos(b) * far], [.72 * s, .6 * s, .72 * s], [n, i, 0]); }
  }
  // Down in the valley: palms by the river, boats on it, and the towers of the city.
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = 55 + 3 * Math.sin(Math.atan2(Math.sin(a), Math.cos(a)) * 5) + (i % 2 ? 3 : -3), [x, z] = turned(a, r), y = hillSlope(a, r), h = 3 + 1.6 * chance(i); put(pipe, 0xa07248, [x, y, z], [.22, h, .22], [.06, i, 0]); for (let n = 0; n < 7; n++) put(blade, LEAF[n % 3], [x, y + h, z], [.7, 2, .16], [1.4 + .25 * (n % 2), n / 7 * TAU, 0]); }
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .25, r = 41 + 3 * chance(i), [x, z] = turned(a, r), y = hillSlope(a, r), h = 9 + 4 * chance(i + 2); put(pipe, [0xf4dcb8, 0xe8c8a0][i % 2], [x, y, z], [1, h, 1]); put(pipe, 0xffc23a, [x, y + h * .7, z], [1.35, .3, 1.35]); put(ball, [0x2aa8a8, 0x5a78c8][i % 2], [x, y + h, z], [1.05, 1.3, 1.05]); put(cone, 0xffc23a, [x, y + h + 1.1, z], [.16, 1.1, .16]); }
  const lampAt = court ? LAMPS : [];
  for (const [x, z] of lampAt) { put(pipe, 0x8a5a3c, [x, -.1, z], [.05, .36, .05]); put(cone, 0xffc23a, [x, .5, z], [.16, .14, .16]); put(cube, 0xffc23a, [x, .27, z], [.22, .04, .22]); }
  paint.mesh('Hill scenery', parent, { flatShading: true });
  if (!court) return () => {};
  const lights = createInstances(THREE, parent, 'Path lamps', new THREE.IcosahedronGeometry(.11, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), LAMPS.length);
  /** The lamps burn at night and go pale in the morning. */
  return (day, time) => LAMPS.forEach(([x, z], i) => { lights.put(i, [x, .39, z], (1 - .3 * day) * (1 + .1 * Math.sin(time * 5 + i * 2))); lights.color(i, day > .6 ? 0xfff0c8 : 0xffc24a); });
}
