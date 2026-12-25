import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The college garden on a clear night: a stone wall with lit windows, Isaac's work table,
// a lantern, a sleeping cat, a sundial and a sky full of stars.
export const GARDEN = Object.freeze({
  table: Object.freeze([-2.2, -.5]), cat: Object.freeze([3.2, .9]), sundial: Object.freeze([-4, 2]), lantern: Object.freeze([-3.6, -2.2]), wall: -7,
});
const R = GARDEN;

/** What the camera must clear at (x, z). */
export function gardenGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < R.wall + 1) return 5.5;
  if (near(R.table, 1.1)) return 1.6;
  if (near(R.lantern, .6)) return 2.8;
  if (near(R.sundial, .7)) return 1.4;
  return near(R.cat, .7) ? .9 : 0;
}

export function createGarden(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  const stone = [matte(0xb4a488), matte(0xa4947a), matte(0xc4b498)], wood = matte(0x8a5a34), dark = matte(0x4e3424), leaf = [matte(0x3f6a48), matte(0x4c7a50)], brass = lambert(THREE, 0xe6b440, { emissive: 0x3a2400 });

  // The night sky.
  const radius = 90, geometry = new THREE.SphereGeometry(radius, 24, 18), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color(0x46589a), high = new THREE.Color(0x0e1436), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / radius / .5))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Night sky'; dome.renderOrder = -2; scene.add(dome);
  const stars = createInstances(THREE, scene, 'Stars', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff6cc, fog: false }), 160);
  const twinkle = time => { for (let i = 0; i < 160; i++) { const a = hash2(i, 1) * TAU, h = .08 + 1.2 * hash2(i, 2), r = 80; stars.put(i, [Math.sin(a) * r * Math.cos(h), r * Math.sin(h), Math.cos(a) * r * Math.cos(h)], (.15 + .25 * hash2(i, 3)) * (.8 + .2 * Math.sin(time * 2 + i))); } };
  twinkle(0);

  scene.add(createPatternGround(THREE, { size: 100, segments: 110, jitter: .2, name: 'Garden ground',
    tint: (x, z, h) => Math.hypot(x, z * 1.2) < 2.6 ? pickTone([0xa89a80, 0x9a8c74, 0xb4a68a], h) : pickTone([0x4c7a4a, 0x548450, 0x447044], waves(x, z) * .5 + h * .5) }));
  // The college wall behind, with warm windows, a door and ivy.
  mesh(box, stone[0], 0, 2.4, R.wall, 22, 4.8, .8); mesh(box, stone[2], 0, 4.9, R.wall, 22.2, .22, 1);
  for (let i = 0; i <= 22; i++) mesh(box, stone[1], -11 + i, 5.15, R.wall + .1, .5, .32, .6);
  const glow = matte(0xffd070, { emissive: 0xa87020 });
  for (const x of [-8.4, -5.6, -2.8, 2.8, 8.4]) { mesh(box, stone[2], x, 2.6, R.wall + .42, 1.1, 1.5, .08); mesh(box, glow, x, 2.6, R.wall + .47, .82, 1.22, .04); mesh(box, dark, x, 2.6, R.wall + .5, .05, 1.22, .02); mesh(box, dark, x, 2.6, R.wall + .5, .82, .05, .02); }
  mesh(box, dark, 5.6, 1.2, R.wall + .42, 1.3, 2.4, .1); mesh(new THREE.TorusGeometry(.68, .09, 6, 20, Math.PI), stone[2], 5.6, 2.4, R.wall + .46);
  for (let i = 0; i < 180; i++) { const x = -10 + hash2(i, 4) * 7 + (i % 3 === 0 ? 14 : 0), y = .2 + hash2(i, 5) * 3.4 * hash2(i, 6); mesh(round, leaf[i % 2], x, y, R.wall + .46, .22, .18, .1); }
  // Hedges, grass tufts and night flowers.
  for (let i = 0; i < 70; i++) { const a = -1.5 + i / 70 * 3, r = 10.5 + hash2(i, 5); mesh(round, leaf[i % 2], Math.sin(a) * r, .45, Math.cos(a) * r, .8, .65, .8); }
  for (let i = 0; i < 130; i++) { const a = hash2(i, 13) * TAU, r = 3.2 + 7 * hash2(i, 14), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z < R.wall + .8 || gardenGround(x, z)) continue; for (const lean of [-.35, .35]) mesh(new THREE.ConeGeometry(.035, .28, 3), leaf[i % 2], x + lean * .2, .13, z).rotation.z = lean; if (i % 3 === 0) mesh(round, matte(i % 2 ? 0xd8d0f8 : 0xf4ecc8), x + .12, .24, z, .05, .035, .05); }
  // The work table with his tools.
  const [tx, tz] = R.table;
  mesh(box, wood, tx, .86, tz, 1.5, .1, .85); for (const dx of [-.65, .65]) for (const dz of [-.32, .32]) mesh(box, dark, tx + dx, .41, tz + dz, .1, .82, .1);
  for (let i = 0; i < 3; i++) mesh(drum(.025, .025, .34, 6), dark, tx - .5 + i * .12, .94, tz + .15).rotation.z = Math.PI / 2 - .3 * i;
  mesh(drum(.17, .17, .025, 20), brass, tx + .45, .93, tz - .15); mesh(box, matte(0xfaf0dc), tx - .15, .92, tz - .22, .45, .01, .32).rotation.y = .2;

  prop('lantern', 'Garden lantern', R.lantern, 0, { y: 2.2, radius: .7 }, 'candle', object => {
    mesh(drum(.07, .11, 2.1, 8), dark, 0, 1.05, 0, 1, 1, 1, object); const flame = addGroup(THREE, object, 'Lantern flame', 0, 2.3, 0); mesh(round, matte(0xffd060, { emissive: 0xd08020 }), 0, 0, 0, .11, .17, .11, flame);
    for (const x of [-.18, .18]) for (const z of [-.18, .18]) mesh(box, dark, x, 2.32, z, .035, .45, .035, object); mesh(new THREE.ConeGeometry(.34, .28, 4), dark, 0, 2.68, 0, 1, 1, 1, object).rotation.y = Math.PI / 4; mesh(box, dark, 0, 2.08, 0, .42, .05, .42, object);
    return (amount, time) => flame.scale.set(1 + .5 * amount, 1 + .5 * amount + .09 * Math.sin(time * 8), 1 + .5 * amount);
  });
  prop('cat', 'College cat', R.cat, -.7, { y: .35, radius: .7 }, 'purr', object => {
    const body = addGroup(THREE, object, 'Cat body'), fur = matte(0xd88a48), pale = matte(0xf4e0c0), black = matte(0x241c1c);
    mesh(round, fur, 0, .24, 0, .36, .24, .27, body); const head = addGroup(THREE, body, 'Cat head', .32, .38, .06);
    mesh(round, fur, 0, 0, 0, .18, .16, .17, head); mesh(round, pale, .13, -.05, 0, .08, .06, .1, head); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.065, .13, 4), fur, 0, .17, s * .09, 1, 1, 1, head); mesh(box, black, .165, .035, s * .065, .012, .014, .06, head); }
    const tail = addGroup(THREE, body, 'Cat tail', -.3, .14, 0); for (let i = 0; i < 7; i++) mesh(round, i === 6 ? pale : fur, -.02 + .07 * i, 0, .2 + .09 * Math.sin(i * .5), .07, .065, .07, tail);
    return (amount, time, phase) => { head.position.y = .38 + .14 * amount; head.rotation.y = .35 * amount * Math.sin(phase * .4); tail.rotation.y = .12 * Math.sin(time * 1.4) + .35 * amount * Math.sin(phase * .6); body.scale.y = 1 + .03 * Math.sin(time * 2); };
  });
  prop('sundial', 'Sundial', R.sundial, .4, { y: 1, radius: .7 }, 'sundial', object => {
    mesh(drum(.22, .3, .9, 8), stone[0], 0, .45, 0, 1, 1, 1, object); const face = addGroup(THREE, object, 'Dial', 0, .96, 0); mesh(drum(.42, .42, .08, 18), stone[2], 0, 0, 0, 1, 1, 1, face); mesh(box, brass, 0, .18, 0, .035, .32, .34, face).rotation.x = .5;
    let turn = 0, last = 0;
    return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * 2.5 * amount; face.rotation.y = turn; };
  });

  let time = 0;
  return { targets: props.targets, update(dt) { time += dt; props.update(dt); twinkle(time); }, reset() { time = 0; props.reset(); twinkle(0); } };
}
