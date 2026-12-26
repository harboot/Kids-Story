import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { approach, createReaction } from './props.js';

// A pinisi of South Sulawesi: a broad wooden hull, two masts and seven sails (three foresails, a
// main and a mizzen, each with a topsail). The big sails are drawn out along their gaffs from the
// mast, like curtains. The bow points +x; `y` 0 is the bottom of the keel.
export const SAILS = 7;
export function createPinisi(THREE, scene, kit, { x, z, size = 1, sound = () => {} }) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0xa86a3a), dark = matte(0x7a4a2a), pale = matte(0xd8a868), white = matte(0xfaf4e4), blue = matte(0x2a6a9a), red = matte(0xd8402e), rope = matte(0x8a6a40);
  const object = addGroup(THREE, scene, 'Pinisi', x, 0, z), body = addGroup(THREE, object, 'Pinisi body');
  object.scale.setScalar(size);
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
  dress(THREE, body, kit, { spar, rope, wood, dark, pale, white, blue, red });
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

/** Everything a working pinisi carries: rails, ladders of rope, cabin, cargo, anchor, rudder, lamps and crew. */
function dress(THREE, body, kit, { spar, rope, wood, dark, pale, white, blue, red }) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const gold = matte(0xf2c03a), green = matte(0x2f8a6a), skin = matte(0xc08a60), black = matte(0x26242c), put = (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) => mesh(geometry, material, x, y, z, sx, sy, sz, body);
  // Planking seams and rails with posts along both sides.
  const edge = [[-4.1, 2.25, 1.05], [-3.3, 2.05, 1.3], [-1.6, 1.75, 1.45], [.4, 1.7, 1.45], [2.2, 1.82, 1.15], [3.5, 2.1, .6], [4.35, 2.45, .06]];
  for (const s of [-1, 1]) for (let i = 0; i < edge.length - 1; i++) {
    const [ax, ay, ah] = edge[i], [bx, by, bh] = edge[i + 1];
    spar([ax, ay + .42, s * ah], [bx, by + .42, s * bh], .035, pale);
    spar([ax, ay - .62, s * ah * .93], [bx, by - .62, s * bh * .93], .018, dark);
    for (let k = 0; k < 3; k++) { const u = k / 3, px = ax + (bx - ax) * u, py = ay + (by - ay) * u, pz = s * (ah + (bh - ah) * u); put(drum(.028, .028, .44, 6), white, px, py + .2, pz); }
  }
  // Ratlines: shrouds from the mast heads to both sides, with rungs.
  for (const [mast, top, feet] of [[.9, 7.1, 1.6], [-1.9, 6.1, -1.2]]) for (const s of [-1, 1]) {
    for (const off of [-.3, .3]) spar([mast, top, 0], [feet + off, 1.75, s * 1.38], .012, rope);
    for (let k = 1; k < 10; k++) { const u = k / 10, y = 1.75 + (top - 1.75) * u, z = s * 1.38 * (1 - u), mid = feet + (mast - feet) * u, wide = .3 * (1 - u); spar([mid - wide, y, z], [mid + wide, y, z], .01, rope); }
  }
  // A lookout on the main mast and lanterns that hang fore and aft.
  put(drum(.34, .26, .08, 10), wood, .9, 7.18, 0); put(new THREE.TorusGeometry(.33, .025, 5, 14).rotateX(Math.PI / 2), pale, .9, 7.45, 0);
  for (let k = 0; k < 6; k++) put(drum(.018, .018, .26, 5), pale, .9 + Math.sin(k) * .33, 7.32, Math.cos(k) * .33);
  for (const [x, y, z] of [[-4.05, 3.05, .8], [-4.05, 3.05, -.8], [3.7, 2.75, 0]]) { put(drum(.02, .02, .5, 5), black, x, y - .25, z); put(box, gold, x, y, z, .16, .22, .16); put(new THREE.ConeGeometry(.15, .12, 4), black, x, y + .17, z); }
  // The captain's house: eaves, windows, a door, a ladder up and a wheel.
  put(box, gold, -3.1, 2.57, 0, 2.02, .05, 2.02);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { put(box, white, -3.7 + i * .4, 2.2, s * .86, .3, .38, .03); put(box, blue, -3.7 + i * .4, 2.2, s * .88, .2, .28, .03); put(box, white, -3.7 + i * .4, 2.2, s * .9, .02, .28, .02); }
  put(box, wood, -2.22, 2.05, .1, .05, .78, .44); put(round, gold, -2.19, 2.05, .26, .035, .035, .035);
  for (let k = 0; k < 5; k++) put(box, pale, -2.08, 1.68 + k * .22, -.55, .08, .04, .34);
  put(new THREE.TorusGeometry(.26, .035, 5, 14).rotateY(Math.PI / 2), wood, -2.1, 3.05, 0); for (let k = 0; k < 4; k++) put(box, wood, -2.1, 3.05, 0, .03, .5, .03).rotation.x = k * Math.PI / 4;
  // Cargo: barrels, sacks, crates of spice and coils of rope.
  for (const [x, z] of [[-.2, -.7], [.25, -.75], [1.8, .55], [-1.2, -.8]]) { put(drum(.2, .2, .46, 10), wood, x, 1.85, z); for (const y of [1.74, 1.98]) put(new THREE.TorusGeometry(.205, .018, 4, 12).rotateX(Math.PI / 2), black, x, y, z); }
  for (const [x, z, m] of [[2.3, -.3, green], [-.6, .6, red], [1.6, -.55, blue]]) { put(box, pale, x, 1.82, z, .48, .4, .48); put(box, m, x, 2.04, z, .5, .06, .5); }
  for (const [x, z] of [[.1, .65], [.45, .5], [.28, .6]]) put(round, matte(0xe0d0a0), x, x === .28 ? 2.05 : 1.77, z, .24, .18, .2);
  for (const x of [2.9, -1]) put(new THREE.TorusGeometry(.2, .07, 6, 14).rotateX(Math.PI / 2), rope, x, 1.7, .2);
  // Anchors at the bow, the rudder astern, and gold leaf on the stem.
  for (const s of [-1, 1]) { const z = s * .84; spar([3.35, 2.2, z], [3.35, 1.25, z], .045, black); spar([3.12, 1.45, z], [3.35, 1.22, z], .04, black); spar([3.58, 1.45, z], [3.35, 1.22, z], .04, black); put(new THREE.TorusGeometry(.09, .025, 5, 10), black, 3.35, 2.28, z); }
  put(box, dark, -4.35, .95, 0, .34, 1.4, .12); spar([-4.3, 1.6, 0], [-3.7, 2.5, 0], .05);
  for (let k = 0; k < 3; k++) put(round, gold, 4.42 + k * .07, 2.52 + k * .14, 0, .13 - k * .03, .09, .05);
  // Sailors: two on deck, one at the wheel, one in the lookout.
  [[1.5, 1.6, -.25, red], [-.9, 1.6, .85, blue], [-1.75, 1.6, 0, green], [.9, 7.22, .16, red]].forEach(([x, y, z, shirt], i) => {
    for (const s of [-1, 1]) { put(drum(.055, .05, .34, 6), black, x, y + .17, z + s * .07); put(drum(.038, .03, .34, 5), skin, x + .02, y + .56, z + s * .17).rotation.x = -s * (i % 2 ? 2.4 : .35); }
    put(drum(.11, .14, .4, 8), shirt, x, y + .53, z); put(round, skin, x, y + .86, z, .13, .13, .13); put(drum(.1, .14, .09, 8), i % 2 ? white : black, x, y + .97, z);
  });
  // A string of little flags from mast to mast.
  for (let i = 1; i < 12; i++) { const u = i / 12; put(new THREE.ConeGeometry(.11, .24, 3).rotateX(Math.PI), [red, gold, blue, green, white][i % 5], .9 - 2.8 * u, 7.5 - u - .45 * Math.sin(Math.PI * u), 0, 1, 1, .2); }
  spar([.9, 7.62, 0], [-1.9, 6.62, 0], .008, rope);
}
