import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { TAU, approach, createInstances, createReaction, lambert } from './props.js';

// A ripe nutmeg fruit, drawn very large on a stump: it splits in two and shows the seed wrapped in
// its lacy red mace. Its smell rises as ribbons of colour.
export function createNutmeg(THREE, scene, kit, { x, z, sound = () => {} }) {
  const { mesh, round, matte } = kit, drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const skin = matte(0xf0c850), flesh = matte(0xfff0c8), seed = matte(0x6a4028), mace = matte(0xe8302a), wood = matte(0x8a5a30), ring = matte(0xd8a868), leafy = matte(0x3f9a50);
  const object = addGroup(THREE, scene, 'Nutmeg', x, 0, z);
  mesh(drum(.42, .52, .62), wood, 0, .31, 0, 1, 1, 1, object); mesh(drum(.4, .4, .03), ring, 0, .63, 0, 1, 1, 1, object);
  for (const s of [-1, 1]) mesh(round, leafy, s * .55, .68, .1, .3, .03, .16, object).rotation.y = s * .4;
  const heart = addGroup(THREE, object, 'Nutmeg seed', 0, 1.06, 0); mesh(round, seed, 0, 0, 0, .25, .31, .25, heart);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, lace = mesh(new THREE.TorusGeometry(.27 + (i % 2) * .012, .022, 4, 14, Math.PI * (.8 + (i % 3) * .18)), mace, 0, 0, 0, 1, 1.18, 1, heart); lace.rotation.set(0, a, -Math.PI / 2 + (i % 3) * .2); }
  const halves = [-1, 1].map(s => { const half = addGroup(THREE, object, `Nutmeg half ${s}`, 0, .66, 0); mesh(new THREE.SphereGeometry(.43, 14, 10, s < 0 ? Math.PI * 1.5 : Math.PI / 2, Math.PI), new THREE.MeshLambertMaterial({ color: 0xf0c850, side: THREE.DoubleSide, flatShading: true }), 0, .4, 0, 1, 1.05, 1, half); mesh(new THREE.TorusGeometry(.41, .034, 4, 16, Math.PI).rotateY(Math.PI / 2), flesh, 0, .4, 0, 1, 1.05, 1, half); return { half, s }; });
  mesh(drum(.04, .05, .2, 6), wood, 0, 1.52, 0, 1, 1, 1, object);
  const scent = createInstances(THREE, object, 'Sweet smell', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff, { emissive: 0x404040 }), 48), tint = new THREE.Color();
  for (let i = 0; i < 48; i++) scent.mesh.setColorAt(i, tint.setHex([0xf06050, 0xf2a83a, 0x7ac060, 0xd878c0][i % 4]));
  const react = createReaction(() => sound('pop'), { duration: 2.8 }), hit = createHitBox(THREE, object, { y: .9, radius: .75, name: 'Nutmeg hit area' });
  let time = 0, open = 0, smell = 0;
  const fruit = {
    id: 'nutmeg', object, hit, onTap: react.onTap,
    open: 0, smell: 0,
    update(dt) {
      time += dt; const amount = react.step(dt); open = approach(open, Math.max(fruit.open, amount), dt * 1.8); smell = approach(smell, Math.max(fruit.smell, amount), dt * 1.4);
      for (const { half, s } of halves) { half.rotation.z = -s * .85 * open; half.position.x = s * .14 * open; }
      heart.rotation.y = .5 * Math.sin(time * .8) * open;
      for (let i = 0; i < 48; i++) { const band = i % 4, u = (time * .22 + Math.floor(i / 4) / 12) % 1, a = band * TAU / 4 + u * 4 + .3 * Math.sin(time); scent.put(i, [Math.sin(a) * (.3 + u * 1.5), 1.3 + u * 1.9, Math.cos(a) * (.3 + u * 1.1)], Math.max(.001, smell * Math.sin(Math.PI * u) * .09)); }
    },
    reset() { react.reset(); time = open = smell = 0; fruit.open = fruit.smell = 0; fruit.update(0); },
  };
  fruit.update(0);
  return fruit;
}
