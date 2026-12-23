// The golden fish seen up close in AR: a rounder, richer model than the small fish of the
// story, in one mesh. Every vertex has a place along the fish (`along`, meters behind the
// nose), so its body can bend along any path: it curves through a leap and slips out of
// the floor head first (see ar-adapter.js).
import { hash2, pickTone } from '../../core/terrain.js';

export const AR_FISH_LENGTH = .46; // meters, from the nose to the tips of the tail
const BODY = .32, SIDES = 12;
// Along the body (0 nose, 1 tail root): half height, half width, height of the middle.
const PROFILE = [[0, .008, .008, -.006], [.05, .026, .024, -.004], [.13, .049, .040, 0], [.24, .068, .050, .003], [.36, .076, .053, .004], [.48, .073, .049, .004],
  [.60, .062, .040, .004], [.72, .047, .029, .004], [.84, .032, .018, .004], [.94, .024, .011, .004], [1, .025, .008, .004]];
const GOLD = [0xf7a81f, 0xffb92e, 0xffc845, 0xf99a1c], BACK = [0xe8751a, 0xf08420, 0xdd6614], BELLY = [0xffe08a, 0xffeaa8, 0xffd873];
const FIN = [0xf2691f, 0xff8a2e, 0xffa845, 0xffc56a];

function buildParts(THREE) {
  const along = [], up = [], side = [], flap = [], colors = [], color = new THREE.Color();
  // A corner is [along, up, side, flap]; `flap` says how far a side fin beats there.
  const triangle = (a, b, c, tone) => {
    color.set(tone);
    for (const corner of [a, b, c]) { along.push(corner[0]); up.push(corner[1]); side.push(corner[2]); flap.push(corner[3] ?? 0); colors.push(color.r, color.g, color.b); }
  };
  const corner = (i, k) => {
    const [u, high, wide, middle] = PROFILE[i], a = (k + (i % 2) * .5) / SIDES * Math.PI * 2;
    return [u * BODY, middle + Math.cos(a) * high, Math.sin(a) * wide];
  };
  for (let i = 0; i < PROFILE.length - 1; i++) for (let k = 0; k < SIDES; k++) {
    const p = corner(i, k), q = corner(i, k + 1), r = corner(i + 1, k), s = corner(i + 1, k + 1);
    for (const [n, face] of [[p, q, r], [q, s, r]].entries()) {
      const height = (face[0][1] + face[1][1] + face[2][1]) / 3 / .07, h = hash2(i * 3.1 + n, k * 1.7);
      triangle(...face, pickTone(height > .5 ? BACK : height < -.48 ? BELLY : GOLD, h));
    }
  }
  // A fan of long rays between a root line and a curved edge, darker at the root.
  const fan = (roots, tips, tones = FIN) => {
    for (let i = 0; i < tips.length - 1; i++) {
      const a = roots[Math.min(i, roots.length - 1)], b = roots[Math.min(i + 1, roots.length - 1)], c = tips[i], d = tips[i + 1];
      const mid = (v, w) => v.map((n, j) => (n + w[j]) / 2), am = mid(a, c), bm = mid(b, d);
      triangle(a, b, am, tones[0]); triangle(b, bm, am, tones[1]);
      triangle(am, bm, c, tones[(i % 2) + 1]); triangle(bm, d, c, tones[3]);
    }
  };
  // The flowing double tail, the high back fin and the fins underneath.
  for (const way of [1, -1]) {
    fan([[BODY - .012, .004 + way * .018, 0, 0], [BODY - .004, .004 + way * .010, 0, 0], [BODY, .004, 0, 0]],
      [[.385, way * .118, .010, 0], [.425, way * .122, .004, 0], [AR_FISH_LENGTH, way * .098, -.006, 0], [.442, way * .062, 0, 0], [.412, way * .030, .004, 0], [.392, .004, 0, 0]]);
  }
  fan([[.075, .066, 0, 0], [.105, .076, 0, 0], [.140, .078, 0, 0], [.175, .072, 0, 0], [.210, .060, 0, 0], [.240, .046, 0, 0]],
    [[.100, .108, 0, 0], [.135, .136, 0, 0], [.175, .132, 0, 0], [.212, .112, 0, 0], [.245, .090, 0, 0], [.268, .064, 0, 0]]);
  fan([[.205, -.050, 0, 0], [.225, -.042, 0, 0], [.245, -.034, 0, 0]], [[.232, -.094, 0, 0], [.262, -.088, 0, 0], [.280, -.052, 0, 0]]);
  for (const s of [-1, 1]) {
    fan([[.088, -.022, s * .040, 0], [.098, -.030, s * .041, 0], [.106, -.038, s * .038, 0]], // side fins that beat
      [[.128, -.010, s * .098, 1], [.150, -.026, s * .108, 1.1], [.156, -.046, s * .094, 1], [.142, -.058, s * .070, .7]]);
    fan([[.130, -.062, s * .018, 0], [.145, -.062, s * .017, 0]], [[.156, -.104, s * .040, .3], [.176, -.098, s * .036, .3], [.180, -.074, s * .024, .2]]);
  }
  const ball = (x, y, z, sx, sy, sz, tone) => {
    const shape = new THREE.IcosahedronGeometry(1, 1), at = shape.attributes.position;
    const point = i => [x + at.getX(i) * sx, y + at.getY(i) * sy, z + at.getZ(i) * sz];
    for (let i = 0; i < at.count; i += 3) triangle(point(i), point(i + 1), point(i + 2), tone);
    shape.dispose();
  };
  for (const s of [-1, 1]) { // big friendly eyes, rosy cheeks, a small mouth
    ball(.040, .020, s * .0365, .0150, .0155, .0085, 0xfff8e6);
    ball(.038, .020, s * .0430, .0098, .0108, .0050, 0x2a1a16);
    ball(.0345, .0245, s * .0470, .0034, .0036, .0020, 0xffffff);
    ball(.060, -.006, s * .0430, .0095, .0060, .0040, 0xff8f6b);
  }
  ball(.001, -.010, 0, .0055, .0042, .0100, 0xd9571e);
  ball(.001, -.002, 0, .0060, .0040, .0095, 0xe87a2c);
  return { along, up, side, flap, colors };
}

/**
 * `pose({ at, swim, beat })` bends the fish: `at(along, out)` writes the place and the
 * direction of the path that far behind the nose into `out` (x, y, z, tx, ty, tz, the
 * direction of length 1), `swim` is the phase of its wave and `beat` that of its fins.
 */
export function createGoldenFishModel(THREE, parent) {
  const { along, up, side, flap, colors } = buildParts(THREE), count = along.length;
  const geometry = new THREE.BufferGeometry(), places = new Float32Array(count * 3);
  geometry.setAttribute('position', new THREE.BufferAttribute(places, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, emissive: 0x3a1c04 }));
  mesh.name = 'AR golden fish';
  mesh.frustumCulled = false; // its shape moves through the scene, not its transform
  parent.add(mesh);
  const p = { x: 0, y: 0, z: 0, tx: 1, ty: 0, tz: 0 };
  return {
    mesh,
    pose({ at, swim, beat }) {
      for (let i = 0; i < count; i++) {
        const back = along[i] / AR_FISH_LENGTH;
        at(along[i], p);
        const flat = Math.hypot(p.tx, p.tz) || 1e-6, hx = p.tx / flat, hz = p.tz / flat;
        const aside = side[i] + (.004 + .036 * back * back) * Math.sin(swim - back * 4.4);
        const high = up[i] + .030 * flap[i] * Math.sin(beat);
        // Up is square to the path; aside is level.
        places[i * 3] = p.x - hx * p.ty * high - hz * aside;
        places[i * 3 + 1] = p.y + flat * high;
        places[i * 3 + 2] = p.z - hz * p.ty * high + hx * aside;
      }
      geometry.attributes.position.needsUpdate = true;
    },
  };
}
