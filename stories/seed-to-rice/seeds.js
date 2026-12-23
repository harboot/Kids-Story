import { smooth } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert } from './props.js';

const lerp = (a, b, k) => a + (b - a) * k;

/**
 * Golden rice seeds that fly: one instanced mesh, shown by one of its moves each frame.
 *   pour(amount, from, to, time)   a stream that trickles down from a hand
 *   swirl(out, hand, centre, time) out of the hand (0) into a ribbon that winds round him (1)
 *   fly(k, from, to, high)         a few seeds in one arc
 */
export function createSeeds(THREE, scene, { count = 90, color = 0xffd04a, emissive = 0x6a4400 } = {}) {
  const seeds = createInstances(THREE, scene, 'Golden seeds', new THREE.IcosahedronGeometry(1, 0).scale(.55, .55, 1), lambert(THREE, color, { emissive }), count);
  const put = (i, position, size) => seeds.put(i, position, Math.max(.0001, size), [i * 1.3, i * 2.1, 0]);
  const api = {
    mesh: seeds.mesh,
    hide() { seeds.mesh.visible = false; },
    pour(amount, from, to, time) {
      seeds.mesh.visible = amount > .01;
      for (let i = 0; i < count; i++) {
        const u = (time * 1.5 + i / count) % 1, a = chance(i) * TAU, r = .025 + .09 * u * chance(i + 300);
        put(i, [lerp(from[0], to[0], u) + Math.sin(a) * r, lerp(from[1], to[1], u * u), lerp(from[2], to[2], u) + Math.cos(a) * r], .034 * amount);
      }
    },
    swirl(out, hand, [x, y, z], time) {
      seeds.mesh.visible = out > .005;
      for (let i = 0; i < count; i++) {
        const u = i / (count - 1), k = smooth(out * 1.8 - (1 - u) * .8), a = u * 2.3 * TAU + time * 1.5, r = 1.25 - .45 * u + .06 * Math.sin(time * 2 + i);
        put(i, [lerp(hand[0], x + Math.sin(a) * r, k), lerp(hand[1], y + .45 + 2.5 * u, k), lerp(hand[2], z + Math.cos(a) * r, k)], .035 + .03 * k);
      }
    },
    fly(k, from, to, high) {
      seeds.mesh.visible = k > 0 && k < 1;
      for (let i = 0; i < count; i++) {
        const u = Math.max(0, Math.min(1, k * 1.3 - i * .04));
        put(i, [0, 1, 2].map(n => lerp(from[n], to[n], u) + (n === 1 ? 4 * high * u * (1 - u) : 0)), i < 7 && u > 0 && u < 1 ? .05 : 0);
      }
    },
  };
  api.hide();
  return api;
}

/** Coins that hop from his hand into the bowl: `show(k)` for k 0..1. */
export function createCoins(THREE, scene, from, to) {
  const count = 4, coins = createInstances(THREE, scene, 'Coins', new THREE.CylinderGeometry(.085, .085, .025, 12), lambert(THREE, 0xffd23a, { emissive: 0x5a3c00 }), count);
  return { mesh: coins.mesh, show(k) {
    coins.mesh.visible = k > 0;
    for (let i = 0; i < count; i++) {
      const u = smooth(k * 1.6 - i * .2), end = [to[0] + (i % 2 - .5) * .1, to[1] + i * .024, to[2] + (i > 1 ? .04 : -.04)];
      coins.put(i, [0, 1, 2].map(n => lerp(from[n], end[n], u) + (n === 1 ? 2.4 * u * (1 - u) : 0)), k > i * .1 ? 1 : .0001, [(1 - u) * u * 9, 0, 0]);
    }
  } };
}
