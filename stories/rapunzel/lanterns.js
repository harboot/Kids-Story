import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';

// Paper lanterns for a garden party: any number of them in three draw calls (paper,
// caps and a soft glow, all instanced). They hang on strings between posts or stand on a
// wall; `update` lights them one after another, sways them, and can lift them a little.
const COLORS = [0xffb347, 0xff8a5c, 0xffd86b, 0xf58ab0, 0xffc890];

/** `count` lantern spots along a string from `a` to `b` that sags by `sag` in the middle. */
export function stringSpots(a, b, count, sag = .5) {
  return Array.from({ length: count }, (_, i) => {
    const k = (i + .5) / count;
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - sag * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k];
  });
}

/** Draws the string itself through its ends and its lantern spots. */
export function addString(THREE, kit, parent, a, b, spots) {
  const points = [a, ...spots, b].map(p => new THREE.Vector3(...p));
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1], to = points[i];
    const piece = kit.mesh(kit.box, kit.matte(0x4a3a34), (from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2, .015, .015, from.distanceTo(to), parent);
    piece.lookAt(to);
  }
}

/**
 * Lanterns at `spots` ([x, y, z], the point each hangs from). `update(idle, lit, lift)`:
 * `lit` 0..1 lights them one after another, `lift` 0..1 lets them bob up on their strings.
 */
export function createLanterns(THREE, scene, spots, { drop = .24 } = {}) {
  const group = addGroup(THREE, scene, 'Party lanterns');
  const make = (geometry, material, name) => {
    const part = new THREE.InstancedMesh(geometry, material, spots.length);
    part.name = name;
    part.frustumCulled = false;
    part.raycast = () => {}; // taps go to the hit areas below, which know where each lantern is
    group.add(part);
    return part;
  };
  const paper = make(new THREE.SphereGeometry(.15, 9, 6).scale(1, 1.2, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), 'Lantern paper');
  const caps = make(new THREE.CylinderGeometry(.06, .06, .4, 7), new THREE.MeshLambertMaterial({ color: 0x5a4038, flatShading: true }), 'Lantern caps');
  const glow = make(new THREE.SphereGeometry(.3, 10, 7), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .22, depthWrite: false }), 'Lantern glow');
  const hits = spots.map(([x, y, z]) => createHitBox(THREE, addGroup(THREE, group, 'Lantern spot', x, y - drop, z), { radius: .26 }));
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), euler = new THREE.Euler();
  const position = new THREE.Vector3(), scale = new THREE.Vector3(), color = new THREE.Color();
  return {
    group, hits,
    update(idle, lit, lift = 0) {
      spots.forEach(([x, y, z], i) => {
        const order = i / spots.length;
        const on = Math.max(0, Math.min(1, lit * 1.5 - order * .5)), k = on * on * (3 - 2 * on);
        const up = lift * (.28 + .12 * Math.sin(idle * 2.4 + i * .7));
        turn.setFromEuler(euler.set(.1 * Math.sin(idle * 1.1 + i), 0, .1 * Math.sin(idle * .9 + i * 1.7)));
        position.set(x, y - drop + up, z);
        paper.setMatrixAt(i, matrix.compose(position, turn, scale.setScalar(1)));
        caps.setMatrixAt(i, matrix);
        glow.setMatrixAt(i, matrix.compose(position, turn, scale.setScalar(Math.max(.001, k * (1 + .05 * Math.sin(idle * 3 + i) + .35 * lift)))));
        paper.setColorAt(i, color.set(COLORS[i % COLORS.length]).multiplyScalar(.45 + .55 * k));
      });
      for (const part of [paper, caps, glow]) part.instanceMatrix.needsUpdate = true;
      paper.instanceColor.needsUpdate = true;
    },
  };
}
