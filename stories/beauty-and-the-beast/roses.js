import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { hash2 } from '../../core/terrain.js';
import { scatter } from './greenery.js';

const TAU = Math.PI * 2;
export const RED = Object.freeze([0xa81d42, 0xcc3054, 0xe8546c]), PINK = Object.freeze([0xd76a86, 0xee93a4, 0xfbc0c6]), CREAM = Object.freeze([0xe8c49a, 0xf8e0bc, 0xfff4de]);

/** One open bloom, about 1 across its radius, facing up: three rings of cupped petals round a closed heart. */
export function roseGeometry(THREE, tones = [0xb8b8b8, 0xdedede, 0xffffff], low = false) {
  const rings = low ? [[5, .56, .95, .2], [3, .28, .5, .36]] : [[6, .6, .95, .18], [5, .42, .62, .3], [4, .24, .34, .42]];
  const paint = createPainter(THREE), petal = new THREE.SphereGeometry(1, low ? 5 : 7, low ? 2 : 5, 0, TAU, 0, Math.PI * .5), heart = new THREE.IcosahedronGeometry(1, low ? 0 : 1);
  rings.forEach(([count, r, lean, y], ring) => { for (let i = 0; i < count; i++) { const a = (i + ring * .5) / count * TAU; paint.add(petal, (x, py) => tones[Math.min(2, (py > .35) + ring * (ring > 1 ? 1 : 0))], { at: [Math.sin(a) * r, y, Math.cos(a) * r], turn: [lean, a, 0], scale: [.44 - ring * .07, .4, .17] }); } });
  paint.add(heart, (x, y) => tones[y > .3 ? 2 : 0], { at: [0, .42, 0], scale: [.2, .28, .2] });
  return paint.geometry();
}

/** Rose bushes: `spots` are [x, z, size, tones?]; two instanced meshes for all of them. `bloom(k)` opens the flowers. */
export function createRoseBushes(THREE, parent, spots, { name = 'Rose bushes', blooms = 8 } = {}) {
  const leaf = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), greens = [0x356a48, 0x4b8556, 0x68a064], leaves = [], flowers = [];
  for (const [x, y, z, r] of [[0, .46, 0, .46], [.34, .36, .1, .32], [-.33, .38, -.06, .33], [.05, .34, .34, .31], [-.04, .36, -.34, .32], [.1, .74, .04, .27]]) leaf.add(ball, (px, py) => greens[py < -.2 ? 0 : py < .5 ? 1 : 2], { at: [x, y, z], turn: [x * 7, z * 9, 0], scale: [r, r * .86, r] });
  spots.forEach(([x, z, s, tones = PINK], i) => {
    leaves.push([x, 0, z, s, s, s, hash2(i, 3) * 6, [0xffffff, 0xeaf3dc, 0xdcecd8][i % 3]]);
    for (let j = 0; j < blooms; j++) { const a = j * 2.4 + i, up = .35 + .6 * (1 - j / blooms), r = .62 * Math.sqrt(1 - ((up - .4) / .75) ** 2), k = s * (.12 + .05 * hash2(i, j)); flowers.push([x + Math.sin(a) * r * s, up * s, z + Math.cos(a) * r * s, k, k, k, a, tones[1 + (j % 2)]]); }
  });
  scatter(THREE, parent, leaf.geometry(), name, leaves, { painted: true });
  const bloomed = scatter(THREE, parent, roseGeometry(THREE, undefined, true), `${name} in bloom`, flowers, { painted: true }), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), size = new THREE.Vector3();
  let shown = 1;
  const bloom = k => { if (Math.abs(k - shown) < .002) return; shown = k; flowers.forEach(([x, y, z, s, , , a], i) => { const grow = Math.max(.02, smooth(k * 1.7 - .7 * hash2(i, 77))); bloomed.setMatrixAt(i, m.compose(at.set(x, y, z), q.setFromEuler(e.set(.5 * Math.cos(a), a, -.5 * Math.sin(a))), size.setScalar(s * grow))); }); bloomed.instanceMatrix.needsUpdate = true; };
  shown = 0; bloom(1);
  return { bloom };
}

/** A single cut rose on its stem; its own origin is where a hand holds it. */
export function createCutRose(THREE, parent, name = 'Gift rose', tones = RED) {
  const rose = addGroup(THREE, parent, name), paint = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 0);
  paint.add(new THREE.CylinderGeometry(.011, .014, .46, 6), 0x3f7a4c, { at: [0, .05, 0] }); for (const [y, s] of [[-.02, 1], [.1, -1]]) paint.add(ball, 0x4f9158, { at: [s * .055, y + .03, 0], turn: [0, 0, s * -.7], scale: [.065, .012, .035] }); paint.add(ball, 0x4f9158, { at: [0, .27, 0], scale: [.045, .03, .045] });
  paint.mesh('Rose stem', rose, { flatShading: true });
  const head = new THREE.Mesh(roseGeometry(THREE, tones), new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); head.name = 'Rose bloom'; head.scale.setScalar(.125); head.position.y = .27; rose.add(head);
  return rose;
}

/**
 * The enchanted rose of the castle on its pedestal, under a glass bell. `petals` are left on it; the
 * `Last crimson petal` falls with `fall` 0..1, `glow` lights the flower, `wilt` lets it hang.
 */
export function createEnchantedRose(THREE, scene, kit, [x, z], { petals = 9, sound } = {}) {
  const { matte } = kit, stand = addGroup(THREE, scene, 'Enchanted rose', x, 0, z), marble = createPainter(THREE), disk = new THREE.CylinderGeometry(1, 1, 1, 18), cube = new THREE.BoxGeometry(1, 1, 1);
  for (const [y, r, h, c] of [[.07, .56, .14, 0xd9d3c8], [.2, .44, .12, 0xefe8dc], [.55, .25, .6, 0xe6ded0], [.9, .4, .12, 0xefe8dc], [1, .5, .09, 0xd9ad5c]]) marble.add(disk, c, { at: [0, y, 0], scale: [r, h, r] }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; marble.add(cube, 0xd6cbb9, { at: [Math.sin(a) * .25, .55, Math.cos(a) * .25], turn: [0, a, 0], scale: [.05, .58, .03] }); }
  marble.mesh('Rose pedestal', stand, { flatShading: true });
  const flower = addGroup(THREE, stand, 'Magic rose', 0, 1.05, 0), stem = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 0); stem.add(new THREE.CylinderGeometry(.014, .018, .5, 6), 0x3f7a4c, { at: [0, .25, 0] }); for (const [y, s] of [[.16, 1], [.27, -1]]) stem.add(ball, 0x4f9158, { at: [s * .075, y + .03, .01], turn: [0, 0, s * -.7], scale: [.09, .014, .045] }); stem.add(ball, 0x4f9158, { at: [0, .5, 0], scale: [.05, .035, .05] }); stem.mesh('Magic stem', flower, { flatShading: true });
  const bloom = addGroup(THREE, flower, 'Magic bloom', 0, .5, 0), red = new THREE.MeshLambertMaterial({ color: 0xd93459, emissive: 0xc02048, emissiveIntensity: .35, flatShading: true }), leaf = new THREE.SphereGeometry(1, 8, 6, 0, TAU, 0, Math.PI * .5); red.userData.recolors = true;
  const put = (parent, i, n) => { const ring = i < 5 ? 0 : 1, a = (i + ring * .5) / Math.min(5, n) * TAU, r = ring ? .045 : .085, petal = new THREE.Mesh(leaf, red); petal.name = `Magic petal ${i}`; petal.position.set(Math.sin(a) * r, .04 + ring * .05, Math.cos(a) * r); petal.rotation.set(ring ? .35 : .8, a, 0, 'YXZ'); petal.scale.set(ring ? .055 : .075, .09, .03); parent.add(petal); return petal; };
  for (let i = 0; i < petals; i++) put(bloom, i, petals); const heart = new THREE.Mesh(ball, red); heart.name = 'Magic heart'; heart.scale.set(.035, .055, .035); heart.position.y = .07; bloom.add(heart);
  const last = new THREE.Mesh(leaf, red); last.name = 'Last crimson petal'; last.scale.set(.085, .1, .03); stand.add(last);
  const glass = new THREE.Mesh(new THREE.CapsuleGeometry(.34, .5, 8, 20), new THREE.MeshPhongMaterial({ color: 0xdff6ff, transparent: true, opacity: .2, shininess: 90, specular: 0xffffff, depthWrite: false })); glass.name = 'Glass bell'; glass.position.y = 1.42; stand.add(glass); const knob = new THREE.Mesh(ball, matte(0xe2b25a)); knob.scale.setScalar(.055); knob.position.y = 2.04; knob.name = 'Bell knob'; stand.add(knob);
  const dust = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffd6a0 }), 16), dummy = new THREE.Object3D(); dust.name = 'Rose dust'; dust.frustumCulled = false; stand.add(dust);
  let time = 0, age = 9, spin = 0;
  const rose = { object: stand, flower, glass, glow: 0, fall: 0, wilt: 0, last,
    target: { id: 'rose', object: stand, hit: createHitBox(THREE, stand, { radius: .72, y: 1.35 }), onTap() { age = 0; sound?.('glimmer'); } },
    update(dt) {
      time += dt; age += dt; const k = hold(age, [0, 1.9], .8), g = Math.max(rose.glow, k), f = rose.fall; red.emissiveIntensity = .22 + .1 * Math.sin(time * 1.5) + .75 * g; spin += dt * (.12 + 1.5 * k); flower.rotation.y = spin; bloom.rotation.x = .9 * rose.wilt; bloom.position.y = .5 - .05 * rose.wilt; bloom.scale.setScalar(1.25 + .16 * g);
      const sway = Math.sin(f * 9); last.position.set(.13 + .09 * sway * smooth(f * 3) * (1 - f), 1.6 + .03 - .52 * f * f * (3 - 2 * f) - .03, .1 + .1 * f); last.rotation.set(.9 + f * .65, .8 + 2.2 * f, .5 * sway * (1 - f), 'YXZ');
      for (let i = 0; i < 16; i++) { const u = (time * .22 + i / 16) % 1, a = i * 2.4 + time * .5; dummy.position.set(Math.sin(a) * .2 * (1 - u * .4), 1.12 + .7 * u, Math.cos(a) * .2 * (1 - u * .4)); dummy.scale.setScalar(.014 * Math.sin(Math.PI * u) * (.7 + g) + .0001); dummy.updateMatrix(); dust.setMatrixAt(i, dummy.matrix); } dust.instanceMatrix.needsUpdate = true;
    },
    reset() { time = spin = 0; age = 9; rose.glow = rose.fall = rose.wilt = 0; } };
  return rose;
}

/** Petals that rise and whirl round a place: `show(k, x, z, time)` with k 0..1. */
export function createPetalWhirl(THREE, scene, { count = 46, tones = [0xd93459, 0xf08a9c, 0xffd0d4], name = 'Petal whirl' } = {}) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4, 0, TAU, 0, Math.PI * .5), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, flatShading: true }), count), dummy = new THREE.Object3D(), tone = new THREE.Color(); mesh.name = name; mesh.frustumCulled = false; scene.add(mesh);
  for (let i = 0; i < count; i++) mesh.setColorAt(i, tone.set(tones[i % tones.length]));
  return { mesh, show(k, x, z, time, { wide = 1.05, tall = 2.9 } = {}) {
    mesh.visible = k > .002; if (!mesh.visible) return;
    for (let i = 0; i < count; i++) { const u = (hash2(i, 9) + time * .17) % 1, a = i * 2.4 + time * (1.3 + .5 * hash2(i, 4)), r = wide * (.75 + .5 * hash2(i, 6)), s = .085 * smooth(k * 1.6 - .6 * hash2(i, 2)) * Math.sin(Math.PI * u) ** .5; dummy.position.set(x + Math.sin(a) * r, .1 + tall * u, z + Math.cos(a) * r); dummy.rotation.set(a * 1.7, a, time * 2 + i); dummy.scale.set(s, s * .5, s * .8); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); }
    mesh.instanceMatrix.needsUpdate = true;
  } };
}
