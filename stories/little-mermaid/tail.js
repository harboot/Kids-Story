import * as THREE from '../../vendor/three.module.min.js';
import { addGroup } from '../../core/geometry.js';
import { TAU, blend, curve, darker, ellipsoid, join, lighter, rgb, surface, sweep, unit } from './sculpt.js';

// A mermaid's tail: six joints (the scene's poses drive them), a smooth taper covered in
// rows of overlapping scales, small fins at the hips and a wide, fanned tail fin with rays.
// Lengths are in the character's own units (`height` is her height).
export const TAIL_SEGMENTS = 6;
// Along the tail (0 at the hips, 1 at the fin): half-width and half-depth, as parts of the hip width.
const SHAPE = curve([[-.1, .8, .56], [-.04, .93, .62], [.06, 1, .7], [.25, .9, .7], [.5, .64, .55], [.75, .4, .36], [.92, .25, .22], [1, .2, .15], [1.1, .19, .12]]);

export function buildTail(hips, look, height, { fine = false, pilot = false } = {}) {
  const length = height * .62, step = length / TAIL_SEGMENTS, hipWidth = .165 * height / 1.4;
  const shiny = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, flatShading: !fine && !pilot, roughness: pilot ? .36 : .42, metalness: pilot ? .04 : .12, side: THREE.DoubleSide });
  const body = rgb(look.tail), scale = rgb(look.scale), finColor = rgb(look.fin), pale = lighter(finColor, .45);
  const mesh = (parent, parts, name) => {
    const piece = new THREE.Mesh(join(parts), shiny);
    piece.name = name;
    piece.castShadow = true;
    parent.add(piece);
    return piece;
  };
  /** A point of the tail at angle `a` and distance `t` along it, in the space of joint `s`. */
  const skin = (a, t, s, off = 0) => { const [w, d] = SHAPE(t); return [(w * hipWidth + off) * Math.sin(a), (s / TAIL_SEGMENTS - t) * length, (d * hipWidth + off) * Math.cos(a)]; };
  // Rows of scales, each row half a scale round from the last, fewer where the tail is thin.
  const rowsPerJoint = fine ? 4 : 2, joints = [];
  let parent = addGroup(THREE, hips, 'Mermaid tail', 0, -.02, 0);
  for (let s = 0; s < TAIL_SEGMENTS; s++) {
    const joint = addGroup(THREE, parent, 'Mermaid tail joint', 0, s ? -step : 0, 0);
    const from = (s ? s - .16 : -.55) / TAIL_SEGMENTS, to = (s + 1.1) / TAIL_SEGMENTS;
    const parts = [surface(fine ? 48 : pilot ? 20 : 14, fine ? 14 : pilot ? 6 : 4, (u, v) => skin(u * TAU, from + (to - from) * v, s, v === 0 && s ? -.02 * hipWidth : 0),
      (u, v) => blend(body, darker(body, .3), (s + v) / TAIL_SEGMENTS * .7), { caps: true })];
    for (let r = 0; r < rowsPerJoint; r++) {
      const row = s * rowsPerJoint + r, t = (row + .35) / (TAIL_SEGMENTS * rowsPerJoint), [w] = SHAPE(t);
      const count = Math.max(fine ? 9 : 5, Math.round((fine ? 20 : 10) * w)), size = TAU * w * hipWidth / count;
      for (let i = 0; i < count; i++) {
        const a = (i + (row % 2) / 2) / count * TAU, out = unit([Math.sin(a) * .7, .16, Math.cos(a)]), side = unit([Math.cos(a), 0, -Math.sin(a) * .7]);
        const tint = blend(blend(scale, body, (row % 2) * .55), finColor, ((i * 7 + row * 5) % 9 === 0 ? .6 : 0) + t * .15);
        parts.push(ellipsoid(skin(a, t, s, .004 * height), [size * .52, step / rowsPerJoint * .72, size * .13], tint,
          { nu: fine ? 12 : pilot ? 7 : 5, nv: fine ? 7 : pilot ? 4 : 3, frame: [side, unit([-out[0] * .16, 1, -out[2] * .16]), out] }));
      }
    }
    mesh(joint, parts, 'Mermaid tail scales');
    joints.push(joint);
    parent = joint;
  }

  /** A fanned, softly rippling fin: rays from `base`, from angle `a0` to `a1` (0 is down, + to +x), as long as `reach(k)`. */
  const fan = (base, a0, a1, reach, { ripple = .02, rays = 5, lean = 0 } = {}) => surface(fine ? rays * 8 : rays * (pilot ? 3 : 2), fine ? 16 : pilot ? 7 : 5, (u, v) => {
    const a = a0 + (a1 - a0) * u, r = reach(u) * v;
    return [base[0] + Math.sin(a) * r, base[1] - Math.cos(a) * r, base[2] + (ripple * Math.cos(u * TAU * rays) * v + lean * v * v) * height];
  }, (u, v) => blend(blend(body, finColor, Math.min(1, v * 2.2)), pale, Math.max(0, v - .45) * 1.2 + .3 * Math.max(0, Math.cos(u * TAU * rays)) * v), { wrap: false, from: [base[0], base[1], base[2] - 1] });

  // The tail fin: two broad lobes that meet in a notch, a small one between them.
  const fin = addGroup(THREE, parent, 'Mermaid tail fin', 0, -step, 0), finParts = [];
  const lobe = height * .25;
  for (const side of [-1, 1]) {
    finParts.push(fan([0, .02 * height, 0], side * .08, side * 1.32, u => lobe * (.5 + .52 * Math.sin(Math.PI * (.12 + .74 * u)) + .035 * Math.cos(u * TAU * 5)), { ripple: .011 }));
    // A firm front edge that curls outward.
    finParts.push(sweep([[side * .1, 0, 0], [side * .36, .015, .004], [side * .68, -.01, .01], [side * .93, .06, .02]].map(([x, y, z]) => [x * lobe, y * lobe - (1 - Math.abs(x)) * .02, z * height]),
      v => .013 * height * (1 - v * .85), v => .009 * height * (1 - v * .85), lighter(body, .15), { nu: fine ? 12 : 5, nv: fine ? 24 : 6 }));
  }
  finParts.push(fan([0, .01 * height, .004 * height], -.34, .34, u => lobe * (.42 + .16 * Math.sin(Math.PI * u)), { ripple: .006, rays: 3 }));
  mesh(fin, finParts, 'Mermaid fin fan');

  // Small fins at her hips and one behind, that ripple with the first joint.
  const hipFins = [];
  for (const side of [-1, 1]) hipFins.push(fan(skin(side * 1.5, .1, 0, -.01), side * .25, side * 1.15, u => height * .1 * (.62 + .5 * Math.sin(Math.PI * u)), { ripple: .008, rays: 3, lean: -.03 }));
  mesh(joints[0], hipFins, 'Mermaid hip fins');
  return { joints, fin };
}
