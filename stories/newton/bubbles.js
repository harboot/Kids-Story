import { TAU, createInstances } from './props.js';
import { hash2 } from '../../core/terrain.js';

/**
 * Isaac's "why?": soap bubbles, each with a question mark, rising round him. `update(dt, k)`
 * shows them by `k` (0 none, 1 all); `burst()` makes them dance and grow for a moment.
 */
export function createBubbles(THREE, scene, { x = 0, z = 0, count = 26 } = {}) {
  const basic = (color, extra = {}) => new THREE.MeshBasicMaterial({ color, fog: false, ...extra });
  const ink = basic(0x2a4a9a);
  const shell = createInstances(THREE, scene, 'Question bubbles', new THREE.IcosahedronGeometry(1, 2), basic(0xd8f0ff, { transparent: true, opacity: .5, depthWrite: false }), count);
  const hook = createInstances(THREE, scene, 'Question hooks', new THREE.TorusGeometry(.3, .085, 6, 18, Math.PI * 1.5).rotateZ(-Math.PI / 2), ink, count);
  const stem = createInstances(THREE, scene, 'Question stems', new THREE.BoxGeometry(.17, .2, .17), ink, count);
  const dot = createInstances(THREE, scene, 'Question dots', new THREE.IcosahedronGeometry(.11, 0), ink, count);
  for (const part of [shell, hook, stem, dot]) part.mesh.raycast = () => {};
  let time = 0, shown = 0, excite = 0, left = 0;
  function place() {
    for (let i = 0; i < count; i++) {
      // Each rises on its own loop, from near his head up and outwards, and starts again.
      const u = (hash2(i, 51) + time * (.045 + .02 * hash2(i, 52))) % 1, side = i % 2 ? 1 : -1;
      const out = .7 + (1.1 + 3 * hash2(i, 53)) * u, px = x + side * out + .2 * Math.sin(time + i), pz = z - 1.2 * hash2(i, 54) + .5;
      const py = 1.7 + 3.4 * u + .5 * hash2(i, 55), fade = Math.min(1, u * 6, (1 - u) * 6);
      const s = shown * fade * (.22 + .2 * hash2(i, 56)) * (1 + .3 * excite * Math.abs(Math.sin(time * 6 + i)));
      const lean = .2 * Math.sin(time * 1.4 + i * TAU / 7), c = Math.cos(lean), n = Math.sin(lean), at = (dy, k = s) => [px - n * dy * k, py + c * dy * k, pz];
      shell.put(i, [px, py, pz], s);
      hook.put(i, at(.2), s * .85, [0, 0, lean]); stem.put(i, at(-.19), s * .85, [0, 0, lean]); dot.put(i, at(-.47), s * .85, [0, 0, lean]);
    }
  }
  place();
  return {
    mesh: shell.mesh,
    get shown() { return shown; },
    burst() { left = 1.6; },
    update(dt, k) { time += dt; shown = k; left = Math.max(0, left - dt); excite = Math.min(1, left, excite + dt * 3); place(); },
    reset() { time = shown = excite = left = 0; place(); },
  };
}
