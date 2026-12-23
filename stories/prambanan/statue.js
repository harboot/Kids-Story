import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPalacePerson } from './characters.js';

// Rara's statue in scene 10: the same figure carved in grey stone, standing with closed
// calm hands on a pedestal in a stone niche. `glow(k)` lets it shine softly from within.
export function createRaraStatue(THREE, scene, kit, { x, z, yaw }) {
  const { mesh, matte, box, facet } = kit;
  const root = addGroup(THREE, scene, 'Statue of Rara Jonggrang', x, 0, z, yaw);
  const stone = matte(0x8e8984), pale = matte(0xa9a49b), shade = matte(0x6c686a);
  for (const [y, w, h, material] of [[.09, 1.75, .18, shade], [.24, 1.55, .12, pale], [.45, 1.3, .3, stone], [.66, 1.5, .12, pale]]) {
    mesh(box, material, 0, y, 0, w, h, w * .8, root);
  }
  for (let i = -2; i <= 2; i++) mesh(box, pale, i * .23, .45, .53, .12, .12, .04, root).rotation.z = Math.PI / 4;
  // The niche: a back wall, two pillars and a stepped crown.
  mesh(box, shade, 0, 1.85, -.42, 1.3, 2.3, .16, root);
  for (const side of [-1, 1]) {
    mesh(box, stone, side * .72, 1.8, -.3, .22, 2.2, .3, root);
    for (const y of [.95, 1.8, 2.65]) mesh(box, pale, side * .72, y, -.29, .29, .1, .36, root);
  }
  for (const [y, w, h] of [[3.02, 1.8, .2], [3.2, 1.4, .18], [3.36, 1, .16], [3.5, .6, .14]]) mesh(box, h > .17 ? stone : pale, 0, y, -.32, w, h, .42, root);
  mesh(new THREE.ConeGeometry(.17, .4, 6), pale, 0, 3.76, -.32, 1, 1, 1, root);
  // Marigolds and frangipani laid at her feet by visitors.
  const flowers = [0xf0a53a, 0xf8efdc, 0xe98a9c].map(matte);
  for (let i = 0; i < 13; i++) mesh(facet, flowers[i % 3], -.6 + i * .1, .76 + .015 * (i % 3), .5 + .05 * Math.sin(i * 2), .06, .04, .06, root);

  const figure = createPalacePerson(THREE, root, kit, 'rara', 0, .02, 0, () => {});
  figure.object.name = 'Stone Rara';
  figure.object.position.y = .72;
  figure.pose(0, { bow: .35, gesture: .3 });
  // Every colour of the living figure becomes one of a few greys.
  const greys = new Map();
  figure.object.traverse(node => {
    if (!node.isMesh || !node.material?.visible || !node.material.color) return;
    const step = Math.round(node.material.color.getHSL({}).l * 4);
    if (!greys.has(step)) greys.set(step, new THREE.MeshLambertMaterial({
      color: new THREE.Color(0x8a8880).multiplyScalar(.82 + step * .1), flatShading: true, emissive: 0xffc46a, emissiveIntensity: 0,
    }));
    node.material = greys.get(step);
  });
  return {
    id: 'rara-statue', object: root, hit: createHitBox(THREE, root, { radius: 1, y: 1.8 }),
    glow(k) { for (const material of greys.values()) material.emissiveIntensity = .5 * k; },
  };
}
