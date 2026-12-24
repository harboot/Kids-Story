import { smooth, span } from '../../core/story-timeline.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The big moment when the genie comes out of the lamp (scene 4): jets of smoke from the
// rattling lamp, a mushroom of coloured smoke, rings of smoke over the floor, rays of light
// and a whirl of stars. Everything follows one number, the seconds since the lamp burst open.
export const ERUPTION_TIME = 5.4;
const COLORS = [0x9a5cdc, 0xffd45a, 0xc88af8, 0xff8ad0, 0x7a4ad0, 0xffb45a, 0x6ad8f0];
const fade = (u, rise = 7, fall = 2.2) => Math.max(0, Math.min(1, rise * u, fall * (1 - u)));

/** `spout` is where it comes from, `over` the middle of the cloud above it. */
export function createEruption(THREE, scene, spout, over) {
  const puff = new THREE.IcosahedronGeometry(1, 1), smoke = lambert(THREE, 0xffffff, { emissive: 0x5a2a90, emissiveIntensity: .45 }), basic = extra => new THREE.MeshBasicMaterial({ color: 0xffffff, ...extra });
  const clouds = 96, circles = 3, each = 30, beams = 10, many = 84;
  const jets = createInstances(THREE, scene, 'Lamp jets', puff, smoke, 26), burst = createInstances(THREE, scene, 'Smoke burst', puff, smoke, clouds), rings = createInstances(THREE, scene, 'Smoke rings', puff, smoke, circles * each);
  const rays = createInstances(THREE, scene, 'Light rays', new THREE.ConeGeometry(.3, 1, 5, 1, true).rotateX(Math.PI).translate(0, .5, 0), basic({ transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), beams), stars = createInstances(THREE, scene, 'Star whirl', new THREE.OctahedronGeometry(.1, 0).scale(.7, 1.3, .7), basic(), many);
  for (let i = 0; i < 26; i++) jets.color(i, COLORS[i % 3]);
  for (let i = 0; i < clouds; i++) burst.color(i, COLORS[i % 7]);
  for (let i = 0; i < circles * each; i++) rings.color(i, [0xc88af8, 0xffd45a, 0xff9ad8][Math.floor(i / each)]);
  for (let i = 0; i < beams; i++) rays.color(i, [0xffe07a, 0xff9ae0, 0xb08aff][i % 3]);
  for (let i = 0; i < many; i++) stars.color(i, [0xfff0a0, 0xffb0e8, 0xa0f0ff, 0xffffff][i % 4]);
  const only = (thing, on) => { thing.mesh.visible = on; return on; };

  return {
    /** Small jets while the lamp rattles, 0..1. */
    jets(amount, time) {
      if (!only(jets, amount > .004)) return;
      for (let i = 0; i < 26; i++) { const u = (time * 1.5 + i / 26) % 1, a = i * 2.4, r = .1 + .5 * u * chance(i); jets.put(i, [spout[0] + Math.sin(a) * r, spout[1] + 1.2 * u * (.5 + chance(i + 3)), spout[2] + Math.cos(a) * r], Math.max(.0001, amount * (.05 + .15 * u) * fade(u, 8, 3)), [a, i, 0]); }
    },
    /** `n`: seconds since it began; nothing shows before 0 or after ERUPTION_TIME. `size` makes a smaller one. */
    show(n, time, size = 1) {
      const live = n > 0 && n < ERUPTION_TIME;
      if (only(burst, live && n < 4.6)) for (let i = 0; i < clouds; i++) { // first straight up, then outward like a mushroom
        const u = (n - 1.5 * chance(i)) / (2 + chance(i + 40)), a = i * 2.4 + 1.1 * u, up = smooth(span(u, [0, .55])), out = smooth(span(u, [.12, 1])) * (.9 + 2.8 * chance(i + 7)) * size, high = (1 + 3.6 * chance(i + 21)) * size;
        const x = spout[0] + (over[0] - spout[0]) * up, z = spout[2] + (over[2] - spout[2]) * up;
        burst.put(i, [x + Math.sin(a) * out, spout[1] + high * up + .5 * u, z + Math.cos(a) * out * (Math.cos(a) > 0 ? .45 : 1)], Math.max(.0001, u > 0 && u < 1 ? size * (.24 + .66 * smooth(u * 2)) * fade(u, 7, 1.7) : 0), [a, i, 0]);
      }
      if (only(rings, live && n < 3.8)) for (let c = 0; c < circles; c++) { // one ring after the other rolls over the floor
        const u = Math.max(0, Math.min(1, (n - .1 - .55 * c) / 2.4)), r = .3 + 6 * size * (1 - (1 - u) ** 2);
        for (let i = 0; i < each; i++) { const a = i / each * TAU + c * .4 + .5 * u; rings.put(c * each + i, [spout[0] + Math.sin(a) * r, .16 + .12 * Math.sin(u * 9 + i), spout[2] + Math.cos(a) * r], Math.max(.0001, size * (.2 + .32 * u) * fade(u, 8, 1.6)), [a, u * 5, 0]); }
      }
      if (only(rays, live && n < 4.4)) { const on = smooth(n / .7) * (1 - smooth((n - 3) / 1.3)); for (let i = 0; i < beams; i++) { const lean = .22 + .5 * chance(i), long = (4 + 2.4 * chance(i + 5) + .5 * Math.sin(time * 5 + i * 2)) * size; rays.put(i, spout, [Math.max(.0001, 1.1 * on), Math.max(.0001, long * on), Math.max(.0001, 1.1 * on)], [lean, i / beams * TAU + time * .7, 0]); } }
      if (only(stars, live)) for (let i = 0; i < many; i++) { // round and round the genie, wider and higher
        const u = (n - .4 - 1.9 * i / many) / 2.8, a = i * .52 + n * 3.2, r = (.5 + 1.7 * smooth(u)) * size, k = u > 0 && u < 1 ? fade(u, 6, 3) : 0; stars.put(i, [over[0] + Math.sin(a) * r, spout[1] + 4.6 * size * smooth(u), over[2] + Math.cos(a) * r], Math.max(.0001, (1 + .4 * Math.sin(time * 9 + i)) * 1.25 * k), [0, time * 4 + i, 0]);
      }
    },
  };
}
