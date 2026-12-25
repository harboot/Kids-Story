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
  // The pouches: soft bands round the wall, one above the other.
  const band = new THREE.MeshLambertMaterial({ color: 0xb8627a });
  for (const y of [1.2, 4.6, 8.3, 11.6]) mesh(new THREE.TorusGeometry(Math.sqrt(ROOM * ROOM - y * y) * .95, .42, 8, 72).rotateX(Math.PI / 2), band, 0, y, 0, 1, 1, 1, object).name = 'Pouch band';

  // Germs of the good kind everywhere: lying on the floor, and floating round the wall.
  const tint = [0x6ac8a0, 0xb08ae8, 0x8ac8f0, 0xf0c060, 0xf0a0c0, 0x9ad86a];
  const many = (name, shape, count, place) => { const bits = createInstances(THREE, object, name, shape, lambert(THREE, 0xffffff), count); for (let i = 0; i < count; i++) { bits.color(i, tint[i % tint.length]); place(bits, i); } return bits; };
  const rod = new THREE.CapsuleGeometry(.5, 1.2, 4, 8).rotateZ(Math.PI / 2);
  // Clear of the middle, where Pipo comes in and sweeps to and fro.
  const floorSpot = (i, seed) => { const a = i * 2.39996 + seed, r = 2.9 + 5.6 * chance(i + seed * 100), x = Math.sin(a) * r, z = Math.cos(a) * r; return [Math.abs(x) < 1.4 && z > 0 ? x + (x < 0 ? -1.8 : 1.8) : x, z]; };
  many('Floor germs', rod, 70, (bits, i) => { const [x, z] = floorSpot(i, 1), s = .2 + .14 * chance(i + 3); bits.put(i, [x, s * .4, z], [s, s * .8, s], [0, i * 1.7, 0]); });
  many('Floor buttons', new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), 50, (bits, i) => { const [x, z] = floorSpot(i, 2), s = .14 + .22 * chance(i + 8); bits.put(i, [x, 0, z], [s, s * .7, s]); });
  const puddle = new THREE.MeshPhongMaterial({ color: 0xbfe0f0, specular: 0xffffff, shininess: 90, transparent: true, opacity: .55, depthWrite: false });
  for (let i = 0; i < 9; i++) { const [x, z] = floorSpot(i, 3); mesh(new THREE.CircleGeometry(.5 + .5 * chance(i), 20).rotateX(-Math.PI / 2), puddle, x, .01 + .001 * i, z, 1, 1, 1, object).name = 'Puddle'; }

  // Tall weeds and toadstools of the garden, behind the friends.
  const ring = (i, n, r) => { const a = (i + .5 * chance(i + r)) / n * TAU; return [Math.sin(a) * r, Math.cos(a) * r]; };
  many('Tall weeds', new THREE.CapsuleGeometry(.5, 2, 4, 8).translate(0, 1.5, 0), 70, (bits, i) => { const [x, z] = ring(i, 70, 11.6 + 1.9 * chance(i + 2)), h = .5 + .9 * chance(i + 6); bits.put(i, [x, 0, z], [.3, h, .3], [.25 * (chance(i + 1) - .5), 0, .25 * (chance(i + 2) - .5)]); });
  const stems = createInstances(THREE, object, 'Toadstool stems', new THREE.CylinderGeometry(.6, .8, 1, 8).translate(0, .5, 0), lambert(THREE, 0xfff0dc), 26);
  many('Toadstool caps', new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2), 26, (bits, i) => { const [x, z] = ring(i, 26, 10.9 + 2 * chance(i + 4)), h = .7 + 1.5 * chance(i + 12), s = .45 + .4 * chance(i + 14); stems.put(i, [x, 0, z], [s * .4, h, s * .4]); bits.put(i, [x, h, z], [s, s * .75, s]); });
  const floating = many('Floating germs', rod, 90, () => {});
  let time = 0;
  const colon = {
    object,
    update(dt) {
      time += dt;
      for (let i = 0; i < 90; i++) { const a = i * 2.39996 + time * (i % 2 ? .03 : -.025), y = 2.2 + 8 * chance(i + 50), r = Math.min(9.6 + 2.6 * chance(i + 60), Math.sqrt(12.8 * 12.8 - y * y)), s = .2 + .22 * chance(i + 70); floating.put(i, [Math.sin(a) * r, y + .3 * Math.sin(time * .9 + i), Math.cos(a) * r], s, [0, a, Math.sin(time * .7 + i) + i]); }
    },
    reset() { time = 0; },
  };
  colon.update(0);
  return colon;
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
