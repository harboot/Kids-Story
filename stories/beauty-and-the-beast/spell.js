import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createVillagePerson } from './characters.js';

// The change of scene 10. Both forms of a person share one object, so one place, one tap area and one
// shadow: the prince stands inside the Beast's object, and Belle in her garden gown inside Belle's.

/** A second look for `actor`: update(dt, true) shows `id` in `costume` instead of it, with the same poses. */
export function createSecondForm({ THREE, scene, kit }, actor, id, costume, name) {
  const other = createVillagePerson(THREE, scene, kit, id, { x: 0, z: 0, yaw: 0 }, { costume, carryBook: false }); other.object.name = name; actor.object.add(other.object);
  function update(dt, changed) { Object.assign(other.travel, actor.travel); other.update(dt); other.object.position.set(0, 0, 0); other.object.rotation.set(0, 0, 0); other.object.visible = changed; actor.rig.root.visible = !changed; }
  return { person: other, update, reset() { other.reset(); update(0, false); } };
}

/** The prince's open crown, above his brow. */
export function crownPrince({ THREE, kit }, prince) {
  const { mesh, round, matte } = kit, gold = matte(0xe3b45f), s = prince.headScale, crown = addGroup(THREE, prince.rig.joints.get('head'), 'Open golden crown', 0, .222 * s, -.006 * s); crown.rotation.x = -.08;
  mesh(new THREE.TorusGeometry(.112 * s, .012 * s, 7, 26), gold, 0, 0, 0, 1, .94, 1, crown).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = .111 * s * Math.sin(a), z = .104 * s * Math.cos(a); mesh(new THREE.ConeGeometry(.026 * s, .062 * s, 5), gold, x, .034 * s, z, 1, 1, 1, crown); mesh(round, gold, x, .068 * s, z, .011 * s, .011 * s, .011 * s, crown); if (i % 2 === 0) mesh(kit.facet, matte(0xb27baf), 1.1 * x, .006 * s, 1.1 * z, .013 * s, .017 * s, .011 * s, crown); }
  return crown;
}

/** The golden light round whoever changes: `show(power 0..1, {x, y, z}, time)`. */
export function createSpellLight(THREE, scene, count = 130) {
  const halo = addGroup(THREE, scene, 'Spell light'), sparks = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), count), dummy = new THREE.Object3D(), tone = new THREE.Color(); sparks.name = 'Spell sparks'; sparks.frustumCulled = false; halo.add(sparks); for (let i = 0; i < count; i++) sparks.setColorAt(i, tone.set([0xffdf88, 0xfff4cc, 0xffc06a][i % 3]));
  const paint = createPainter(THREE), ribbon = new THREE.TorusGeometry(1, .03, 5, 40, 4.2); for (const [y, r, a] of [[-.9, 1.1, 0], [-.2, 1.25, 2], [.5, 1.15, 4], [1.15, .9, 5.4]]) paint.add(ribbon, 0xffe6a0, { at: [0, y, 0], turn: [Math.PI / 2 + .12, 0, a], scale: [r, r, 1.6] }); const bands = new THREE.Mesh(paint.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); bands.name = 'Light ribbons'; halo.add(bands);
  const veil = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff2bc, transparent: true, opacity: 0, depthWrite: false, fog: false })); veil.name = 'Spell veil'; veil.scale.set(1.05, 1.8, 1.05); halo.add(veil);
  return { object: halo, show(power, { x, y, z }, time) {
    halo.visible = power > .002; if (!halo.visible) return; halo.position.set(x, y + 1.5, z); veil.material.opacity = Math.min(1, power) ** 3; bands.scale.setScalar(.35 + .75 * power); bands.rotation.y = time * 1.5; bands.visible = power > .15;
    for (let i = 0; i < count; i++) { const u = (i / count + time * .12) % 1, a = i * 2.4 + time * 1.6, r = (1.25 + .5 * Math.sin(i * 1.7)) * (.5 + .5 * power), s = .05 * power * Math.sin(Math.PI * u); dummy.position.set(Math.sin(a) * r, -1.5 + 3.6 * u, Math.cos(a) * r); dummy.scale.set(s + 1e-4, s * 2 + 1e-4, s + 1e-4); dummy.updateMatrix(); sparks.setMatrixAt(i, dummy.matrix); } sparks.instanceMatrix.needsUpdate = true;
  } };
}
