import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction } from './props.js';

// A reef manta ray: wide wings that beat slowly, dark above and white below, two head fins that
// guide tiny food into its mouth, and a thin harmless tail. It swims toward +z.
export function createManta(THREE, scene, kit, { id, name, x, y, z, yaw = 0, size = 1, sound = () => {} }) {
  const { mesh, round, box, matte } = kit, dark = matte(0x26344a), pale = matte(0xf4f8fa), eye = matte(0x101418), patch = matte(0x8aa0c0);
  const object = addGroup(THREE, scene, name, x, y, z, yaw); object.scale.setScalar(size); object.rotation.order = 'YXZ';
  mesh(round, dark, 0, .04, 0, .62, .2, .95, object); mesh(round, pale, 0, -.07, .02, .55, .16, .86, object);
  for (const s of [-1, 1]) { mesh(round, pale, s * .22, .19, .38, .16, .03, .2, object); mesh(round, dark, s * .36, -.02, .92, .1, .08, .34, object).rotation.y = s * .25; mesh(round, eye, s * .56, .03, .55, .06, .06, .07, object); for (let i = 0; i < 3; i++) mesh(box, eye, s * (.16 + i * .03), -.215, .45 - i * .14, .14, .02, .025, object); }
  mesh(new THREE.CylinderGeometry(.015, .05, 1.5, 6).rotateX(Math.PI / 2), dark, 0, 0, -1.6, 1, 1, 1, object);
  const wing = (s, points, material, dy) => { const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flatMap(([px, pz]) => [s * px, dy, pz]), 3)); geometry.computeVertexNormals(); const skin = material.clone(); skin.side = THREE.DoubleSide; return [geometry, skin]; };
  const wings = [-1, 1].map(s => {
    const inner = addGroup(THREE, object, `${name} wing`, s * .4, 0, 0), outer = addGroup(THREE, inner, `${name} wing tip`, s * .95, 0, 0);
    mesh(...wing(s, [[0, .75], [.95, .28], [.95, -.3], [0, .75], [.95, -.3], [0, -.65]], dark, .03), 0, 0, 0, 1, 1, 1, inner); mesh(...wing(s, [[0, .7], [.95, .24], [.95, -.26], [0, .7], [.95, -.26], [0, -.6]], pale, -.03), 0, 0, 0, 1, 1, 1, inner);
    mesh(...wing(s, [[0, .28], [.95, -.3], [0, -.3]], dark, .03), 0, 0, 0, 1, 1, 1, outer); mesh(...wing(s, [[0, .24], [.88, -.3], [0, -.26]], pale, -.03), 0, 0, 0, 1, 1, 1, outer);
    mesh(round, patch, s * .42, .05, -.02, .14, .015, .1, inner);
    return { inner, outer, s };
  });
  const react = createReaction(() => sound('bubbles'), { duration: 2.8 }), hit = createHitBox(THREE, object, { y: 0, radius: 1.4, name: `${name} hit area` });
  let time = x + z, beat = 0;
  const manta = {
    id, object, hit, onTap: react.onTap, amount: 0,
    update(dt) {
      time += dt; const amount = manta.amount = react.step(dt); beat += dt * (2.2 + 2.6 * amount);
      for (const { inner, outer, s } of wings) { inner.rotation.z = s * .34 * Math.sin(beat); outer.rotation.z = s * .4 * Math.sin(beat - .8); }
    },
    reset() { react.reset(); time = x + z; beat = manta.amount = 0; object.position.set(x, y, z); object.rotation.set(0, yaw, 0); manta.update(0); },
  };
  manta.update(0);
  return manta;
}
