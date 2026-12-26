import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { approach, createReaction } from './props.js';

// A pinisi of South Sulawesi: a broad wooden hull, two masts and seven sails (three foresails, a
// main and a mizzen, each with a topsail). The big sails are drawn out along their gaffs from the
// mast, like curtains. The bow points +x; `y` 0 is the bottom of the keel.
export const SAILS = 7;
export function createPinisi(THREE, scene, kit, { x, z, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0xa86a3a), dark = matte(0x7a4a2a), pale = matte(0xd8a868), white = matte(0xfaf4e4), blue = matte(0x2a6a9a), red = matte(0xd8402e), rope = matte(0x8a6a40);
  const object = addGroup(THREE, scene, 'Pinisi', x, 0, z), body = addGroup(THREE, object, 'Pinisi body');
  // The hull, lofted through cross-sections from stern to bow.
  const SECTIONS = [[-4.2, 1.05, .55, 2.25], [-3.3, 1.3, .2, 2.05], [-1.6, 1.45, 0, 1.75], [.4, 1.45, 0, 1.7], [2.2, 1.15, .1, 1.82], [3.5, .6, .5, 2.1], [4.4, .03, 1.5, 2.45]];
  const ring = ([px, half, keel, top]) => [[px, top, -half], [px, keel + (top - keel) * .45, -half * .92], [px, keel, -half * .25], [px, keel, half * .25], [px, keel + (top - keel) * .45, half * .92], [px, top, half]];
  const loft = (from, to, material, name) => { const points = []; for (let i = 0; i < SECTIONS.length - 1; i++) { const a = ring(SECTIONS[i]), b = ring(SECTIONS[i + 1]); for (let j = from; j < to; j++) points.push(...a[j], ...b[j], ...b[j + 1], ...a[j], ...b[j + 1], ...a[j + 1]); }
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.computeVertexNormals(); const side = material.clone(); side.side = THREE.DoubleSide; const part = mesh(geometry, side, 0, 0, 0, 1, 1, 1, body); part.name = name; return part; };
  loft(0, 1, white, 'Hull rail'); loft(1, 4, wood, 'Hull bottom'); loft(4, 5, white, 'Hull rail');
  { const a = ring(SECTIONS[0]); const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5].flatMap(i => a[i]), 3)); geometry.computeVertexNormals(); const side = dark.clone(); side.side = THREE.DoubleSide; mesh(geometry, side, 0, 0, 0, 1, 1, 1, body).name = 'Hull stern'; }
  for (let i = 0; i < SECTIONS.length - 1; i++) for (const s of [-1, 1]) { const [ax, ah, , at] = SECTIONS[i], [bx, bh, , bt] = SECTIONS[i + 1], long = Math.hypot(bx - ax, bt - at, bh - ah); for (const [drop, thick, material] of [[0, .13, dark], [.34, .08, blue]]) { const k = 1 - drop * .1; const plank = mesh(box, material, (ax + bx) / 2, (at + bt) / 2 - drop, s * ((ah + bh) / 2 * k + .02), long + .04, thick, .08, body); plank.rotation.set(0, -s * Math.atan2(bh - ah, bx - ax), Math.atan2(bt - at, bx - ax), 'YZX'); } }
  mesh(box, pale, -.6, 1.55, 0, 5.6, .1, 2.45, body); mesh(box, white, -3.1, 2.1, 0, 1.7, 1, 1.7, body); mesh(box, red, -3.1, 2.68, 0, 1.95, .16, 1.95, body); for (let i = 0; i < 4; i++) mesh(box, blue, -3.7 + i * .4, 2.2, .87, .22, .3, .04, body);
  for (let i = 0; i < 9; i++) mesh(drum(.035, .035, .34, 6), dark, -2 + i * .55, 1.93, 1.28 - Math.max(0, i - 5) * .12, 1, 1, 1, body);
  const spar = (from, to, r, material = dark) => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a), part = mesh(drum(r, r, d.length(), 6), material, ...a.clone().add(b).multiplyScalar(.5).toArray(), 1, 1, 1, body); part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return part; };
  spar([.9, 1.5, 0], [.9, 7.6, 0], .11, pale); spar([-1.9, 1.5, 0], [-1.9, 6.6, 0], .1, pale); spar([3.9, 2.05, 0], [6.6, 2.9, 0], .08, pale);
  for (const [from, to] of [[[.9, 7.6, 0], [6.6, 2.9, 0]], [[.9, 7.6, 0], [-1.9, 6.6, 0]], [[-1.9, 6.6, 0], [-4.1, 2.8, 0]]]) spar(from, to, .016, rope);
  // Each sail hangs on its own group at the mast (or the forestay) and opens by stretching out of it.
  const canvas = matte(0xfff2d4).clone(), edge = matte(0xe8c888).clone(); canvas.side = edge.side = THREE.DoubleSide;
  const sail = (name, at, corners, material = canvas) => { const group = addGroup(THREE, body, name, ...at), geometry = new THREE.BufferGeometry(), local = corners.map(([px, py]) => [px - at[0], py - at[1], 0]), points = [];
    for (let i = 1; i < local.length - 1; i++) points.push(...local[0], ...local[i], ...local[i + 1]); geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); geometry.computeVertexNormals();
    mesh(geometry, material, 0, 0, 0, 1, 1, 1, group).name = `${name} canvas`; return group; };
  const yard = (from, to) => spar([...from, 0], [...to, 0], .055);
  yard([.9, 5.3], [-1.55, 6.15]); yard([.9, 2.35], [-1.6, 2.35]); yard([-1.9, 4.6], [-3.9, 5.35]); yard([-1.9, 2.95], [-3.95, 2.95]);
  const sails = [
    sail('Jib 1', [3.1, 4.4, .05], [[6.55, 2.98], [2.2, 6.45], [3.15, 2.75]]), sail('Jib 2', [2.4, 4.2, .09], [[5.1, 2.72], [1.6, 6.3], [2.15, 2.6]], edge), sail('Jib 3', [1.6, 3.9, .13], [[3.6, 2.4], [1.05, 6], [1.1, 2.4]]),
    sail('Main sail', [.85, 4, 0], [[.85, 2.45], [.85, 5.2], [-1.5, 6], [-1.55, 2.45]]), sail('Main topsail', [.85, 6.4, -.02], [[.85, 5.45], [.85, 7.45], [-1.45, 6.28]], edge),
    sail('Mizzen sail', [-1.95, 3.7, 0], [[-1.95, 3.05], [-1.95, 4.5], [-3.85, 5.22], [-3.9, 3.05]]), sail('Mizzen topsail', [-1.95, 5.4, -.02], [[-1.95, 4.75], [-1.95, 6.45], [-3.75, 5.45]], edge),
  ];
  const flag = addGroup(THREE, body, 'Pinisi flag', .9, 7.75, 0); mesh(box, red, -.32, .09, 0, .62, .18, .03, flag); mesh(box, white, -.32, -.09, 0, .62, .18, .03, flag);
  for (const s of [-1, 1]) { mesh(round, white, 3.5, 1.7, s * .66, .13, .13, .05, body); mesh(round, dark, 3.52, 1.7, s * .7, .055, .055, .04, body); }
  // The last plank, held out until the builders lay it on.
  const plank = addGroup(THREE, body, 'Last plank'); mesh(box, pale, 0, 0, 0, 2.6, .24, .09, plank);
  const PLANK = [-.6, 1.18, 1.42];
  const react = createReaction(() => sound('heave'), { duration: 2.6 }), hit = createHitBox(THREE, object, { y: 1.3, radius: 1.5, name: 'Pinisi hit area' });
  let time = 0; const open = new Array(SAILS).fill(0);
  const boat = {
    id: 'pinisi', object, hit, sails, onTap: react.onTap,
    /** `open(i)` 0..1 per sail, `lay` 0..1 the last plank going home, `float` 0..1 how much she rides the water. */
    open: () => 0, lay: 1, float: 0,
    update(dt) {
      time += dt; const amount = react.step(dt);
      sails.forEach((group, i) => { open[i] = approach(open[i], Math.max(0, Math.min(1, boat.open(i))), dt * 2.2); const u = open[i]; group.visible = u > .02; const wide = Math.max(.02, u); group.scale.set(wide, i < 3 ? wide : 1, 1); group.rotation.y = .1 * u * Math.sin(time * 1.6 + i) * .5 + .06 * amount * Math.sin(time * 8 + i); });
      flag.rotation.y = .35 * Math.sin(time * 3.1);
      body.position.y = boat.float * .07 * Math.sin(time * 1.7); body.rotation.x = boat.float * .025 * Math.sin(time * 1.2) + .03 * amount * Math.sin(time * 6);
      const u = boat.lay; plank.position.set(PLANK[0], PLANK[1] - .6 * (1 - u), PLANK[2] + 1.1 * (1 - u)); plank.rotation.z = .1 * (1 - u);
    },
    reset() { react.reset(); time = 0; open.fill(0); boat.open = () => 0; boat.lay = 1; boat.float = 0; object.position.set(x, 0, z); boat.update(0); },
  };
  boat.update(0);
  return boat;
}
