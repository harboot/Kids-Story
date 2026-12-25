import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createReaction, lambert } from './props.js';

/** The colours of the kites: four quarters of paper (top left, top right, low left, low right) and the bows. */
export const PAPERS = Object.freeze({
  sun: [0xf2b93a, 0xd8503e, 0xd8503e, 0xf2b93a, 0x3f7fc8], sky: [0x4a90d0, 0xf6f0e0, 0xf6f0e0, 0x4a90d0, 0xe0703a], leaf: [0x5aa860, 0x5aa860, 0xf2d24e, 0xf2d24e, 0xc8485a],
  rose: [0xe0708a, 0xf8e4da, 0xe0708a, 0xf8e4da, 0x5a7ac0], plum: [0x8a5ab0, 0xf2a03c, 0xf2a03c, 0x8a5ab0, 0x4aa88a],
});

/** One paper quarter of a kite, cut in strips so that it can bend: z = -x², scaled later. */
function quarterGeometry(THREE, sx, top) {
  const points = [], cols = 5, wide = .62, tip = top ? .8 : -.95, y0 = .12;
  const at = (i, edge) => { const x = i / cols; return [sx * x * wide, edge ? y0 + (tip - y0) * (1 - x) : y0, -x * x]; };
  for (let i = 0; i < cols; i++) { const a = at(i, 0), b = at(i + 1, 0), c = at(i + 1, 1), d = at(i, 1); points.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.computeVertexNormals();
  return geometry;
}

/** The still parts of a kite, for one that flies or one that waits on the stall. `bend` 0..1. */
export function modelKite(THREE, parent, kit, paper, bend = .12) {
  const { mesh } = kit, colors = PAPERS[paper], sheet = addGroup(THREE, parent, 'Kite sheet'), rod = kit.matte(0x8a5a34);
  [[-1, true], [1, true], [-1, false], [1, false]].forEach(([sx, top], i) => mesh(quarterGeometry(THREE, sx, top), lambert(THREE, colors[i], { side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, sheet));
  mesh(kit.box, rod, 0, -.075, .03, .028, 1.75, .02, sheet);
  for (let i = -4; i <= 4; i++) { const x = i / 4.5 * .62, rib = mesh(kit.box, rod, x, .12, -((x / .62) ** 2) + .03, .15, .024, .02, sheet); rib.rotation.y = 0; }
  sheet.scale.z = bend;
  return sheet;
}

/**
 * One of Orville's kites. He shaved the sticks so thin that the wind bent them into an arc,
 * and they flew all the better for it (Fred C. Kelly). Each frame the scene gives `update`
 * `at` where it is, `flying` 0..1 (still or up in the wind), `lean` its roll and `hand`, the end of its string (or null).
 */
export function createKite(THREE, scene, kit, { id = 'kite', name = 'Kite', paper = 'sun', size = 1, phase = 0, sound = () => {} } = {}) {
  const { mesh } = kit, object = addGroup(THREE, scene, name), sheet = modelKite(THREE, object, kit, paper), color = PAPERS[paper][4];
  object.scale.setScalar(size);
  const bows = Array.from({ length: 7 }, (_, i) => { const bow = addGroup(THREE, object, 'Kite bow'); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.075, .15, 4).rotateZ(s * Math.PI / 2), lambert(THREE, i % 2 ? PAPERS[paper][0] : color), s * .07, 0, 0, 1, 1, .4, bow); return bow; });
  const hit = createHitBox(THREE, object, { y: -.2, radius: 1.1, name: `${name} hit area` }), react = createReaction(() => sound('kite'));
  const string = mesh(new THREE.CylinderGeometry(.009, .009, 1, 4), kit.matte(0xf8f0dc), 0, 0, 0); string.name = 'Kite string';
  const up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3();
  let time = phase;
  return {
    id, object, hit, onTap: react.onTap,
    update(dt, { at, flying = 1, lean = 0, hand = null }) {
      const tapped = react.step(dt); time += dt;
      const sway = flying * (1 + .8 * tapped);
      object.position.set(at[0] + flying * (.16 * Math.sin(time * .9) + .45 * tapped * Math.sin(time * 3)), at[1] + flying * (.13 * Math.sin(time * 1.4) - .3 * tapped), at[2]);
      sheet.rotation.set(.3 * flying, 0, lean + sway * .1 * Math.sin(time * 1.1)); sheet.scale.z = .1 + flying * (.28 + .07 * Math.sin(time * 2.3) + .16 * tapped); // the bending frame
      bows.forEach((bow, i) => {
        const swing = sway * .09 * Math.sin(time * 2.6 - i * .75) * (i + 1) * .45, drop = .95 + (i + 1) * .19 * (.35 + .65 * flying), c = Math.cos(lean), s = Math.sin(lean);
        bow.position.set(swing * c + drop * s, swing * s - drop * c, -.05 * i * flying); bow.rotation.z = lean + swing;
      });
      string.visible = Boolean(hand);
      if (!hand) return;
      way.copy(object.position).sub(hand); const length = Math.max(.01, way.length());
      string.position.copy(hand).addScaledVector(way, .5); string.scale.y = length; string.quaternion.setFromUnitVectors(up, way.normalize());
    },
    reset() { react.reset(); time = phase; },
  };
}
