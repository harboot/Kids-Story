import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createInstances, createReaction, lambert } from './props.js';

// The Kecak chorus: rows of men sitting cross-legged in rings round a lamp, bare-chested with
// checked poleng cloth, who make all the music with their voices: "cak, cak, cak". Instanced, so
// thirty singers cost a handful of draws. The ring is open toward the reader (+z).
export const RING = Object.freeze({ x: 0, z: -3.2, radii: Object.freeze([2.1, 3.15]), counts: Object.freeze([11, 17]), gap: .85 });
const SKINS = [0xb87a50, 0xa86a44, 0xc08458, 0xb0764c];

export function createChorus(THREE, scene, kit, { sound = () => {} } = {}) {
  const spots = RING.radii.flatMap((r, row) => Array.from({ length: RING.counts[row] }, (_, i) => {
    const a = RING.gap + (i + .5) * (TAU - RING.gap * 2) / RING.counts[row];
    return { x: RING.x + Math.sin(a) * r, z: RING.z + Math.cos(a) * r, yaw: a + Math.PI, a, row, i, y: row * .12 };
  }));
  const N = spots.length, part = (name, geometry, color, count = N) => createInstances(THREE, scene, name, geometry, lambert(THREE, color), count);
  const torso = part('Singer chests', new THREE.CylinderGeometry(.23, .17, .66, 8), 0xffffff), heads = part('Singer heads', new THREE.IcosahedronGeometry(.19, 1), 0xffffff);
  const hair = part('Singer hair', new THREE.SphereGeometry(.2, 8, 5, 0, TAU, 0, Math.PI * .55), 0x201410), flowers = part('Singer flowers', new THREE.IcosahedronGeometry(.06, 0), 0xf0405a), eyes = part('Singer eyes', new THREE.IcosahedronGeometry(.025, 0), 0x241c20, N * 2), mouths = part('Singer mouths', new THREE.IcosahedronGeometry(.05, 0), 0x5a2420);
  const laps = part('Singer laps', new THREE.CylinderGeometry(.34, .4, .28, 9), 0xf4f0e8), checks = part('Poleng checks', new THREE.BoxGeometry(.11, .11, .04), 0x26242c, N * 8), sashes = part('Singer sashes', new THREE.CylinderGeometry(.19, .19, .09, 9), 0xd8402e);
  const upper = part('Singer upper arms', new THREE.CylinderGeometry(.065, .055, .38, 6), 0xffffff, N * 2), fore = part('Singer forearms', new THREE.CylinderGeometry(.055, .045, .36, 6), 0xffffff, N * 2), hands = part('Singer hands', new THREE.IcosahedronGeometry(.07, 0), 0xffffff, N * 2);
  const tint = new THREE.Color();
  spots.forEach((_, i) => { tint.setHex(SKINS[i % SKINS.length]); torso.mesh.setColorAt(i, tint); heads.mesh.setColorAt(i, tint); for (let j = 0; j < 2; j++) { upper.mesh.setColorAt(i * 2 + j, tint); fore.mesh.setColorAt(i * 2 + j, tint); hands.mesh.setColorAt(i * 2 + j, tint); } });

  // One invisible body to tap: the whole ring.
  const object = addGroup(THREE, scene, 'Kecak circle', RING.x, 0, RING.z), react = createReaction(() => sound('cak'), { duration: 2.6 });
  const hit = createHitBox(THREE, object, { y: .8, radius: 1.9, name: 'Kecak circle hit area' });
  const v = new THREE.Vector3(), euler = new THREE.Euler(), now = spots.map(() => ({ up: 0, lean: 0 }));
  let time = 0, lastBeat = -1;
  const chorus = {
    id: 'kecak', object, hit, spots, onTap: react.onTap,
    /** What the story asks: `sing` 0..1 the chant, `up` 0..1 arms raised, `wave` 0..1 a wave round the ring. */
    sing: 0, up: 0, wave: 0,
    update(dt) {
      time += dt; const tapped = react.step(dt), sing = Math.max(chorus.sing, tapped), up = Math.max(chorus.up, tapped), wave = chorus.wave;
      const beat = Math.floor(time * 3.2);
      if (beat !== lastBeat) { lastBeat = beat; if (sing > .4 && beat % 6 === 0) sound('cak'); }
      spots.forEach(({ x, z, y, yaw, a, row, i }, n) => {
        const s = Math.sin(yaw), c = Math.cos(yaw), sweep = Math.sin(time * 2.6 - a * 2 + row), state = now[n];
        state.up = approach(state.up, Math.max(up * (1 - wave), wave * Math.max(0, sweep)), dt * 1.8);
        state.lean = approach(state.lean, wave * .34 * sweep + sing * .1 * Math.sin(time * 5 + row * Math.PI), dt * 1.2);
        const bob = y + .03 * sing * Math.abs(Math.sin(time * 10 + (i % 2) * Math.PI / 2)), lean = state.lean;
        const at = (dx, dy, dz) => [x + c * dx + s * (dz + lean * dy * .6), bob + dy, z - s * dx + c * (dz + lean * dy * .6)];
        laps.put(n, at(0, .15, .03), 1, [0, yaw, 0]); for (let k = 0; k < 8; k++) { const b = k / 8 * TAU, level = k % 2 ? .1 : .21; checks.put(n * 8 + k, at(Math.sin(b) * .37, level, .03 + Math.cos(b) * .37), 1, [0, yaw + b, 0]); }
        sashes.put(n, at(0, .34, 0), 1, [0, yaw, 0]); torso.put(n, at(0, .66, 0), [1, 1, .72], [lean * .6, yaw, 0]);
        heads.put(n, at(0, 1.2, 0), 1, [-.2 * state.up, yaw, 0]); hair.put(n, at(0, 1.23, -.015), 1, [-.3, yaw, 0]); flowers.put(n, at(.19, 1.24, .03), 1);
        eyes.put(n * 2, at(-.065, 1.23, .175), 1); eyes.put(n * 2 + 1, at(.065, 1.23, .175), 1); mouths.put(n, at(0, 1.12, .17), [1, .35 + .9 * sing * Math.abs(Math.sin(time * 10 + (i % 3))), .4], [0, yaw, 0]);
        for (const [j, side] of [[0, -1], [1, 1]]) {
          const swing = -.55 - 2.3 * state.up, spread = side * (.18 + .3 * state.up + .12 * state.up * Math.sin(time * 14 + n + j)), bend = swing - (.9 - .7 * state.up);
          euler.set(swing, yaw, spread, 'YXZ'); const shoulder = v.set(...at(side * .26, .92, 0)).clone(), elbow = v.set(0, -.36, 0).applyEuler(euler).add(shoulder).clone();
          upper.put(n * 2 + j, v.clone().add(shoulder).multiplyScalar(.5).toArray(), 1, [swing, yaw, spread]);
          euler.set(bend, yaw, spread * .5, 'YXZ'); const hand = v.set(0, -.36, 0).applyEuler(euler).add(elbow).clone();
          fore.put(n * 2 + j, v.clone().add(elbow).multiplyScalar(.5).toArray(), 1, [bend, yaw, spread * .5]); hands.put(n * 2 + j, hand.toArray(), 1);
        }
      });
    },
    reset() { react.reset(); time = 0; lastBeat = -1; chorus.sing = chorus.up = chorus.wave = 0; for (const state of now) state.up = state.lean = 0; chorus.update(0); },
  };
  chorus.update(0);
  return chorus;
}
