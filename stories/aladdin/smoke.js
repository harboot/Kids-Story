import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// What the genie makes out of smoke (scene 4): pictures in the air, and a cloud to ride on.
const MANY = 78, STAR = (a, r = Math.abs(((a / TAU * 5) % 1 + 1) % 1 - .5) * 2) => .48 + .62 * r;
/** Pictures by (angle, ring size): a star, a fish and a heart, about 2.2 wide. */
const PICTURES = [
  (a, k) => { const r = STAR(a) * k; return [Math.sin(a) * r, Math.cos(a) * r]; },
  (a, k) => { const c = Math.cos(a), s = Math.sin(a); return [-(1.2 * (c - s * s / Math.SQRT2) * k) - .15, 1.45 * c * s * k]; },
  (a, k) => [1.02 * Math.sin(a) ** 3 * k, (.83 * Math.cos(a) - .32 * Math.cos(2 * a) - .13 * Math.cos(3 * a) - .06 * Math.cos(4 * a)) * k + .08],
];
const RINGS = Array.from({ length: MANY }, (_, i) => (i < 42 ? [i / 42 * TAU, 1] : i < 66 ? [(i - 42) / 24 * TAU, .62] : [(i - 66) / 12 * TAU, .28]));

/** `show(out, which, time, mouth, at)`: smoke flies from his mouth to `at` and forms picture `which` (0..2; between two numbers it changes over). */
export function createSmokePictures(THREE, scene) {
  const puffs = createInstances(THREE, scene, 'Smoke pictures', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0xa05080, emissiveIntensity: .35 }), MANY); for (let i = 0; i < MANY; i++) puffs.color(i, i < 42 ? 0xffd45a : i < 66 ? 0xff9ad0 : 0xfff0c0);
  return { show(out, which, time, mouth, at) {
    puffs.mesh.visible = out > .004; if (!puffs.mesh.visible) return; const n = Math.min(1, Math.floor(which)), mix = smooth(which - n);
    RINGS.forEach(([a, k], i) => { const p = PICTURES[n](a, k), q = PICTURES[n + 1](a, k), u = smooth(out * 1.6 - .6 * chance(i)), burst = Math.sin(Math.PI * mix) * .35 * (chance(i + 4) - .5), x = p[0] + (q[0] - p[0]) * mix + burst, y = p[1] + (q[1] - p[1]) * mix + burst; puffs.put(i, [mouth[0] + (at[0] + x - mouth[0]) * u, mouth[1] + (at[1] + y - mouth[1]) * u + .3 * Math.sin(Math.PI * u), mouth[2] + (at[2] - mouth[2]) * u + .05 * Math.sin(time * 2 + i)], Math.max(.0001, Math.min(1, out * 5) * (.06 + .05 * u + .012 * Math.sin(time * 3 + i))), [0, i, 0]); });
  } };
}

/** A cloud under his feet with a trail of puffs behind it: `show(amount, time, [x, y, z], drift)`; `drift` is the sideways speed. */
export function createRideCloud(THREE, scene) {
  const base = 15, trail = 12, puffs = createInstances(THREE, scene, 'Ride cloud', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0x6a3ab0, emissiveIntensity: .35 }), base + trail); for (let i = 0; i < base + trail; i++) puffs.color(i, [0xd8b0ff, 0xffe08a, 0xf4e4ff][i % 3]);
  return { show(amount, time, [x, y, z] = [0, 0, 0], drift = 0) {
    puffs.mesh.visible = amount > .004; if (!puffs.mesh.visible) return; const k = smooth(amount);
    for (let i = 0; i < base; i++) { const a = i * 2.4, r = .17 * Math.sqrt(i); puffs.put(i, [x + Math.sin(a) * r * k, y - .2 + .03 * Math.sin(time * 3 + i), z + Math.cos(a) * r * .8 * k], Math.max(.0001, k * (.27 - .012 * i)), [0, i, 0]); }
    for (let i = 0; i < trail; i++) { const u = (time * .8 + i / trail) % 1; puffs.put(base + i, [x - drift * .9 * u + .3 * (chance(i) - .5), y - .25 - .5 * u, z + .4 * (chance(i + 5) - .5)], Math.max(.0001, k * .15 * (1 - u) * Math.min(1, 8 * u)), [0, i, 0]); }
  } };
}
