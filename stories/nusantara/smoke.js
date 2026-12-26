import { TAU, approach, createInstances, lambert } from './props.js';

// The smoke of the crater: a rising plume that can gather into a heart, a ring or a star.
const COUNT = 48;
const SHAPES = {
  heart: u => { const a = u * TAU; return [16 * Math.sin(a) ** 3 / 5.4, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 5.4]; },
  ring: u => [Math.sin(u * TAU) * 2.8, Math.cos(u * TAU) * 2.8],
  star: u => { const i = Math.floor(u * 10), f = u * 10 - i, at = k => { const r = k % 2 ? 1.5 : 3.6, a = k / 10 * TAU; return [Math.sin(a) * r, Math.cos(a) * r]; }, a = at(i), b = at(i + 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; },
};

/** `smoke.shape` (a name of SHAPES) and `smoke.gather` 0..1 bring the puffs into that shape. */
export function createSmoke(THREE, scene, { x, y, z }) {
  const puffs = createInstances(THREE, scene, 'Crater smoke', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xf4eee8, { emissive: 0x605860 }), COUNT);
  let time = 0, near = 0;
  const smoke = {
    shape: 'heart', gather: 0,
    update(dt) {
      time += dt; near = approach(near, smoke.gather, dt * .9); const k = near * near * (3 - 2 * near);
      for (let i = 0; i < COUNT; i++) {
        const u = (time * .09 + i / COUNT) % 1, a = i * 2.4 + time * .2, r = .4 + 2.2 * u, [sx, sy] = SHAPES[smoke.shape](i / COUNT), px = x + Math.sin(a) * r + u * 2.2, py = y + u * 8, pz = z + Math.cos(a) * r, big = (.35 + 1.1 * u) * Math.sin(Math.PI * Math.min(1, u * .9 + .08));
        puffs.put(i, [px + (x + sx - px) * k, py + (y + 5.2 + sy - py) * k, pz + (z - pz) * k], big + (.5 - big) * k, [a, i, 0]);
      }
    },
    reset() { time = near = 0; smoke.gather = 0; smoke.shape = 'heart'; smoke.update(0); },
  };
  smoke.update(0);
  return smoke;
}
