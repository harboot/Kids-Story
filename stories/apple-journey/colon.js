import { addGroup } from '../../core/geometry.js';
import { TAU, chance, createInstances, lambert } from './props.js';

// The large intestine: a quiet, roomy place with soft pouches all round, where the last
// water is taken up and friendly germs keep a garden. The dome is whole.
export const ROOM = 15;

export function createColon(THREE, scene, kit) {
  const { mesh, matte } = kit, object = addGroup(THREE, scene, 'Large intestine'), color = new THREE.Color();
  const dome = new THREE.SphereGeometry(ROOM, 56, 28, 0, TAU, 0, Math.PI * .56).toNonIndexed(), at = dome.attributes.position, colors = [];
  const tints = [0xc87a8a, 0xd68a94, 0xe09a9c].map(hex => new THREE.Color(hex));
  for (let i = 0; i < at.count; i++) {
    const x = at.getX(i), y = at.getY(i), z = at.getZ(i), pouch = Math.abs(Math.sin(y * .75)), s = 1 - .07 * (1 - pouch);
    at.setXYZ(i, x * s, y, z * s); color.copy(tints[pouch > .75 ? 2 : pouch > .35 ? 1 : 0]); colors.push(color.r, color.g, color.b);
  }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); dome.computeVertexNormals();
  mesh(dome, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 0, 0, 0, 1, 1, 1, object).name = 'Colon wall';
  mesh(new THREE.CircleGeometry(ROOM, 56).rotateX(-Math.PI / 2), matte(0xd8929a), 0, -.03, 0, 1, 1, 1, object).name = 'Colon floor';
  // The garden of the friendly germs: tufts and little round flowers.
  const tufts = createInstances(THREE, object, 'Garden tufts', new THREE.ConeGeometry(1, 2, 6).translate(0, 1, 0), lambert(THREE, 0xffffff), 160), blooms = createInstances(THREE, object, 'Garden blooms', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), 50);
  for (let i = 0; i < 160; i++) { const a = i * 2.39996, r = 8.4 + 5.2 * chance(i + 5), h = .18 + .35 * chance(i + 9) * (r > 9.5 ? 1 : .4); tufts.put(i, [Math.sin(a) * r, 0, Math.cos(a) * r], [.12, h / 2 + .05, .12]); tufts.color(i, [0x8ab868, 0xa4c878, 0x74a860][i % 3]); if (i < 50) { blooms.put(i, [Math.sin(a) * r, h + .12, Math.cos(a) * r], .14); blooms.color(i, [0xfff09a, 0xffffff, 0xc8b0ff, 0xffb0c8][i % 4]); } }
  return object;
}

/** The last water going into the wall: drops that lift from the floor and drift out: `show(amount, time)`. */
export function createAbsorb(THREE, scene, { count = 64 } = {}) {
  const drops = createInstances(THREE, scene, 'Water going in', new THREE.SphereGeometry(1, 8, 7).scale(.8, 1.15, .8), new THREE.MeshPhongMaterial({ color: 0xaee6ff, specular: 0xffffff, shininess: 90, transparent: true, opacity: .85 }), count);
  return {
    hide() { drops.mesh.visible = false; },
    show(amount, time) {
      drops.mesh.visible = amount > .01;
      for (let i = 0; i < count; i++) {
        const u = (time * .3 + chance(i)) % 1, a = i * 2.39996, r = 1.5 + 11 * u;
        drops.put(i, [Math.sin(a) * r, .2 + 3.4 * u * u + .1 * Math.sin(time * 3 + i), Math.cos(a) * r], Math.max(.0001, amount * (.08 + .09 * chance(i + 30)) * Math.min(1, u * 6, (1 - u) * 6)));
      }
    },
  };
}
