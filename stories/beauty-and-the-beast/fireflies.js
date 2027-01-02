import { hash2 } from '../../core/terrain.js';
import { smooth } from '../../core/story-timeline.js';

const TAU = Math.PI * 2;
/** A rose of light: a spiral flower, a stem and two leaves, 1.6 tall, as points [x, y]. */
const ROSE = Array.from({ length: 64 }, (_, i) => {
  if (i < 42) { const u = i / 41, a = u * TAU * 2.6, r = .07 + .4 * u; return [Math.sin(a) * r, .5 + Math.cos(a) * r * (.84 + .1 * Math.sin(a * 2))]; }
  if (i < 54) return [.05 * Math.sin((i - 42) * .5), .06 - (i - 42) * .085];
  const k = (i - 54) % 5, s = i < 59 ? -1 : 1; return [s * (.08 + k * .075), -.5 + .1 * Math.sin(k / 4 * Math.PI) + k * .03 + (s > 0 ? .12 : 0)];
});

/**
 * Fireflies: `count` drift over the whole wood, 64 more are the guides. Each frame `show(dt, { at, gather,
 * rose, spot, shine })`: the guides wander round `at` [x, y, z]; `gather` 0..1 pulls them close together and
 * `rose` 0..1 lines them up as a shining rose at `spot`.
 */
export function createFireflies(THREE, scene, { count = 150, reach = 32 } = {}) {
  const n = ROSE.length + count, bugs = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), n), dummy = new THREE.Object3D(), tone = new THREE.Color();
  bugs.name = 'Fireflies'; bugs.frustumCulled = false; bugs.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(bugs);
  const home = Array.from({ length: n }, (_, i) => { const r = i < 60 + ROSE.length ? 9 : reach, a = hash2(i, 34) * TAU, d = r * Math.sqrt(hash2(i, 42)); return [Math.sin(a) * d, .4 + hash2(i, 21) * (r > 9 ? 6 : 3), Math.cos(a) * d - (r > 9 ? 8 : 0), hash2(i, 19) * TAU]; });
  for (let i = 0; i < n; i++) bugs.setColorAt(i, tone.set(i % 4 ? 0xffe38a : 0xd4f0a0));
  let time = 0;
  return { object: bugs,
    show(dt, { at = [0, 2, 0], gather = 0, rose = 0, spot = [0, 3, 0] } = {}) {
      time += dt; const near = smooth(gather), shape = smooth(rose);
      for (let i = 0; i < n; i++) {
        const [hx, hy, hz, phase] = home[i], pulse = .45 + .55 * (.5 + .5 * Math.sin(time * 1.6 + phase)) ** 2; let x = hx + .55 * Math.sin(time * .46 + phase), y = hy + .4 * Math.cos(time * .68 + phase), z = hz + .5 * Math.cos(time * .39 + phase), size = i < 60 + ROSE.length ? .045 : .075;
        if (i < ROSE.length) {
          const a = phase + time * (.5 + .3 * hash2(i, 5)), r = .45 + 1.1 * hash2(i, 8);
          x += (at[0] + Math.sin(a) * r - x) * near; y += (at[1] + .75 * Math.sin(time * .9 + phase * 2) - y) * near; z += (at[2] + Math.cos(a) * r - z) * near;
          const [rx, ry] = ROSE[i], late = smooth(shape * 1.6 - .6 * i / ROSE.length); x += (spot[0] + rx * 1.25 - x) * late; y += (spot[1] + ry * 1.25 - y) * late; z += (spot[2] - z) * late; size = .045 + .012 * near;
        }
        dummy.position.set(x, y, z); dummy.scale.setScalar(size * (i < ROSE.length ? Math.max(pulse, .8 * shape) : pulse)); dummy.updateMatrix(); bugs.setMatrixAt(i, dummy.matrix);
      }
      bugs.instanceMatrix.needsUpdate = true;
    },
    reset() { time = 0; } };
}
