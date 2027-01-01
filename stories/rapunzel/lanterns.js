import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPainter } from './painted.js';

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
  const curve = new THREE.CatmullRomCurve3([a, ...spots, b].map(p => new THREE.Vector3(...p)));
  kit.mesh(new THREE.TubeGeometry(curve, spots.length * 3 + 3, .009, 4), kit.matte(0x4a3a34), 0, 0, 0, 1, 1, 1, parent).name = 'Lantern string';
}

/** Ribbed paper, brighter low down where the candle stands. */
function paperShape(THREE) {
  const profile = Array.from({ length: 15 }, (_, i) => {
    const a = i / 14 * Math.PI, r = .155 * Math.sin(a) ** .75 * (i % 2 ? 1 : .93);
    return new THREE.Vector2(Math.max(.045, r), -.18 * Math.cos(a));
  });
  const shape = new THREE.LatheGeometry(profile, 12), at = shape.attributes.position, tones = [];
  for (let i = 0; i < at.count; i++) { const k = (Math.round((at.getY(i) + .18) * 60) % 2 ? .93 : 1) * (1 - .22 * (at.getY(i) + .18) / .36); tones.push(k, k, k); }
  shape.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3));
  return shape;
}
/** The wooden rims, the hook and a red tassel. */
function capShape(THREE) {
  const painter = createPainter(THREE), rim = new THREE.CylinderGeometry(.056, .056, .03, 9), thread = new THREE.CylinderGeometry(.016, .026, .1, 6);
  painter.add(rim, 0x5a4038, { at: [0, .185, 0] }).add(rim, 0x5a4038, { at: [0, -.185, 0] }).add(new THREE.CylinderGeometry(.007, .007, .07, 5), 0x3a2c28, { at: [0, .225, 0] });
  painter.add(new THREE.SphereGeometry(.018, 7, 5), 0xd6aa55, { at: [0, -.215, 0] }).add(thread, 0xc8423a, { at: [0, -.275, 0] });
  return painter.geometry();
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
  const paper = make(paperShape(THREE), new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true }), 'Lantern paper');
  const caps = make(capShape(THREE), new THREE.MeshLambertMaterial({ vertexColors: true }), 'Lantern caps');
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
