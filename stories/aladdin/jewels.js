import { smooth } from '../../core/story-timeline.js';
import { CAVERN, crownOf } from './cavern.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The three surprises of the jewel garden (scene 3) when Aladdin is tapped, all round (0, 0).
const TINTS = [0xff4a6a, 0xffb02e, 0xffe45a, 0x4ad88a, 0x4aa8ff, 0xb07aff, 0xff8ad0];

/** Jewels fly out of the trees and become a great butterfly over his head: `show(gather, time)`, gather 0..1. */
export function createJewelButterfly(THREE, scene) {
  const places = []; // [side, x, y] of every jewel in the open wings; side 0 is the body
  for (const s of [-1, 1]) for (const [cx, cy, a, b, lean, n] of [[.85, .42, .72, .46, .5, 15], [.85, .42, .4, .22, .5, 7], [.62, -.42, .46, .36, -.6, 10], [.62, -.42, .18, .14, -.6, 4]]) for (let i = 0; i < n; i++) { const t = i / n * TAU, x = Math.cos(t) * a, y = Math.sin(t) * b; places.push([s, cx + x * Math.cos(lean) - y * Math.sin(lean), cy + x * Math.sin(lean) + y * Math.cos(lean)]); }
  for (let i = 0; i < 7; i++) places.push([0, 0, .55 - i * .17]); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) places.push([0, s * (.07 + .09 * i), .72 + .13 * i]);
  const n = places.length, jewels = createInstances(THREE, scene, 'Jewel butterfly', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xffffff, { emissive: 0xffffff, emissiveIntensity: .18 }), n); places.forEach(([s, x], i) => jewels.color(i, s ? TINTS[Math.floor(x * 4.4) % TINTS.length] : 0xffd84a));
  return { show(gather, time) {
    jewels.mesh.visible = gather > .004; if (!jewels.mesh.visible) return;
    const flap = .15 + .62 * Math.sin(time * 4.2), rise = 3.35 + .14 * Math.sin(time * 4.2 - .8);
    places.forEach(([s, x, y], i) => {
      const u = smooth(gather * 1.5 - .5 * chance(i)), from = crownOf(i), wing = s ? [s * x * Math.cos(flap), rise + y * .92 + .2 * x * Math.sin(flap), x * Math.sin(flap)] : [x, rise + y, 0], turn = (1 - u) * 2.6, c = Math.cos(turn), d = Math.sin(turn), px = from[0] + (wing[0] - from[0]) * u, pz = from[2] + (wing[2] - from[2]) * u;
      jewels.put(i, [px * c + pz * d, from[1] + (wing[1] - from[1]) * u + .5 * Math.sin(Math.PI * u), pz * c - px * d], (s ? .1 : .13) * Math.min(1, 6 * gather) * (1 + .12 * Math.sin(time * 5 + i)), [0, time * 1.4 + i, 0]);
    });
  } };
}

/** A ring of coloured crystals that grows out of the floor and rings in turn: `show(rise, chase)`, chase in turns of the ring. */
export function createCrystalRing(THREE, scene) {
  const n = 15, [sx, sz] = CAVERN.stand, all = Array.from({ length: n }, (_, i) => i / n * TAU).filter(a => Math.hypot(Math.sin(a) * 2 - sx, Math.cos(a) * 2 - sz) > .85), many = all.length, spikes = createInstances(THREE, scene, 'Crystal ring', new THREE.CylinderGeometry(.13, .19, .75, 6).translate(0, .37, 0), lambert(THREE, 0xffffff, { emissive: 0xffffff, emissiveIntensity: .12 }), many * 3), tips = createInstances(THREE, scene, 'Crystal tips', new THREE.ConeGeometry(.13, .25, 6).translate(0, .87, 0), lambert(THREE, 0xffffff, { emissive: 0xffffff, emissiveIntensity: .28 }), many * 3);
  for (let i = 0; i < many * 3; i++) for (const one of [spikes, tips]) one.color(i, TINTS[Math.floor(i / 3) % TINTS.length]);
  return { show(rise, chase) {
    spikes.mesh.visible = tips.mesh.visible = rise > .004; if (rise <= .004) return;
    all.forEach((a, i) => { const up = smooth(rise * 1.8 - .8 * i / many), hop = Math.max(0, Math.cos(chase * TAU - a)) ** 8, tall = (.65 + .45 * (1 - Math.cos(a)) / 2) * up * (1 + .7 * hop);
      for (let m = 0; m < 3; m++) { const b = a + (m - 1) * .13, r = 2 + .12 * (m % 2), h = Math.max(.001, tall * (m === 1 ? 1 : .55)); for (const one of [spikes, tips]) one.put(i * 3 + m, [Math.sin(b) * r, 0, Math.cos(b) * r], [m === 1 ? 1 : .7, h, m === 1 ? 1 : .7], [.12, b, (1 - m) * .2]); } });
  } };
}

/** Coloured light from the lamp that turns through the cave: `show(amount, time, from)`. */
export function createLampRays(THREE, scene) {
  const n = 9, glow = extra => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, ...extra }), rays = createInstances(THREE, scene, 'Lamp rays', new THREE.ConeGeometry(1, 1, 14, 1, true).rotateX(Math.PI).translate(0, .5, 0), glow({ opacity: .2 }), n), spots = createInstances(THREE, scene, 'Spots of light', new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), glow({ opacity: .5 }), n), up = new THREE.Vector3(0, 1, 0), aim = new THREE.Vector3(), turn = new THREE.Quaternion(), tilt = new THREE.Euler();
  for (let i = 0; i < n; i++) for (const one of [rays, spots]) one.color(i, TINTS[i % TINTS.length]);
  return { show(amount, time, [x, y, z] = [0, 2.6, 0]) {
    rays.mesh.visible = spots.mesh.visible = amount > .004; if (amount <= .004) return;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + time * .7, r = (4.6 + 1.7 * Math.sin(time * .9 + i * 2.1)), fx = Math.sin(a) * r, fz = Math.cos(a) * r; aim.set(fx - x, .03 - y, fz - z); const long = aim.length() * amount; turn.setFromUnitVectors(up, aim.normalize()); tilt.setFromQuaternion(turn, 'YXZ'); rays.put(i, [x, y, z], [.55 * amount, long, .55 * amount], [tilt.x, tilt.y, tilt.z]); spots.put(i, [fx, .05 + i * .002, fz], Math.max(.0001, .85 * smooth(amount * 2 - 1))); }
  } };
}
