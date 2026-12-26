import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';

// The boatbuilding beach of Bulukumba: white sand, a turquoise sea behind and to the right, a
// second hull still in its ribs, stacked timber, stilt houses, coconut palms, crabs and dolphins.
export const SHORE = Object.freeze({ edge: 9.5, back: -8.4, frame: Object.freeze([-8.6, -7]), timber: Object.freeze([-7.4, 1.8]), crab: Object.freeze([3.4, 5.4]), palms: Object.freeze([Object.freeze([-10.6, -4.8]), Object.freeze([-9.4, 3.6])]), houses: Object.freeze([Object.freeze([-11.5, -10]), Object.freeze([-12, -18.5])]) });
/** The sea lies right of `edge` and beyond `back`. */
export const wet = (x, z) => x > SHORE.edge || z < SHORE.back && x > -4;
export function shoreGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z > 12 && x < 10) return 7; // the grove
  if (near(SHORE.frame, 2.2)) return 2.8;
  if (near(SHORE.timber, 1.2) || near(SHORE.crab, .6)) return 1.2;
  if (SHORE.palms.some(spot => near(spot, 2))) return 6;
  if (SHORE.houses.some(spot => near(spot, 2.6))) return 4.5;
  return wet(x, z) ? -.15 : 0;
}

export function createShore(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0xa86a3a), dark = matte(0x7a4a2a), pale = matte(0xd8a868), thatch = matte(0x8a6a48), red = matte(0xd8503e), white = matte(0xfaf4e4), leafy = matte(0x3f9a50), deep = matte(0x2f8044);
  const sky = createSky(THREE, scene, kit, { low: 0xcfeefa, high: 0x4a98e0, sun: [-38, 44, -80], glow: 0xfff0b0, rise: .5, height: 24, banks: 12 });
  scene.add(createPatternGround(THREE, { size: 130, segments: 120, jitter: .15, name: 'Beach and sea', height: (x, z) => (wet(x, z) ? -.9 : z < SHORE.back - 12 ? 1.2 * hash2(Math.round(x / 6), Math.round(z / 6)) : 0),
    tint(x, z, h) {
      if (wet(x, z)) return pickTone([0x2aa8c0, 0x35b8c8, 0x58ccd0, 0x2290b4], waves(x * .6, z, 1.2) * .6 + h * .3);
      if (z < SHORE.back - 8) return pickTone([0x58a050, 0x6ab058, 0x4a9048], h);
      if (x > SHORE.edge - .9 || z < SHORE.back + .9 && x > -4.9) return pickTone([0xd8c490, 0xcdb884], h);
      return pickTone([0xf4e4b8, 0xf0dcac, 0xfaecc4], waves(x, z, 1.6) * .5 + h * .5);
    } }));
  const water = mesh(new THREE.PlaneGeometry(130, 130, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x40c0d0, transparent: true, opacity: .55, depthWrite: false }), SHORE.edge + 65, -.14, 0); water.name = 'Sea';
  const bay = mesh(new THREE.PlaneGeometry(SHORE.edge + 4, 55).rotateX(-Math.PI / 2), water.material, (SHORE.edge - 4) / 2, -.14, SHORE.back - 27.5); bay.name = 'Bay';
  // Islands on the sea's rim.
  for (const [x, z, r] of [[34, -46, 9], [52, -20, 7], [12, -62, 11]]) { mesh(new THREE.ConeGeometry(r, r * .7, 9), leafy, x, r * .22, z); mesh(drum(r * 1.05, r * 1.15, .6, 12), matte(0xf4e4b8), x, 0, z); }
  SHORE.houses.forEach(([x, z], i) => { const house = addGroup(THREE, scene, 'Stilt house', x, 0, z, .5 - i * .4);
    for (const px of [-1.4, 0, 1.4]) for (const pz of [-.9, .9]) mesh(drum(.1, .1, 1.4), dark, px, .7, pz, 1, 1, 1, house); mesh(box, i ? matte(0x3a90a0) : matte(0xc87a4a), 0, 2.1, 0, 3.2, 1.4, 2.2, house);
    for (const s of [-1, 1]) mesh(box, thatch, 0, 3.25, s * .65, 3.6, .14, 1.7, house).rotation.x = s * .62; mesh(box, pale, 0, 3.72, 0, 3.7, .12, .16, house); for (const px of [-1, 0, 1]) mesh(box, white, px, 2.2, 1.12, .5, .55, .04, house); for (let k = 0; k < 4; k++) mesh(box, wood, -1.75 - k * .24, 1.25 - k * .32, .5, .26, .08, .9, house); });
  SHORE.palms.forEach((spot, i) => prop(`palm-${i + 1}`, `Coconut palm ${i + 1}`, spot, i, { y: 3.4, radius: 1.5 }, 'leaves', object => {
    // One leaning trunk: each ringed piece starts exactly where the last one ends.
    const bend = k => new THREE.Vector3((k / 10) ** 2 * .9, k * .5, 0), up = new THREE.Vector3(0, 1, 0);
    for (let k = 0; k < 10; k++) { const from = bend(k), along = bend(k + 1).sub(from), piece = mesh(drum(.19 - k * .009, .215 - k * .009, along.length() + .03, 10), k % 2 ? thatch : dark, 0, 0, 0, 1, 1, 1, object); piece.position.copy(from).addScaledVector(along, .5); piece.quaternion.setFromUnitVectors(up, along.normalize()); }
    const crown = addGroup(THREE, object, 'Palm crown', .9, 5, 0); for (let k = 0; k < 7; k++) { const frond = addGroup(THREE, crown, 'Frond', 0, 0, 0, k / 7 * TAU); mesh(round, k % 2 ? leafy : deep, .9, .05, 0, 1.05, .08, .3, frond).rotation.z = -.18; mesh(round, k % 2 ? leafy : deep, 1.9, -.4, 0, .55, .06, .2, frond).rotation.z = -.65; }
    for (let k = 0; k < 4; k++) mesh(round, matte(0x6aa040), Math.sin(k * 1.6) * .22, -.25, Math.cos(k * 1.6) * .22, .2, .24, .2, crown);
    return (amount, time, phase) => { crown.rotation.z = .04 * Math.sin(time * 1.1 + i) + .1 * amount * Math.sin(phase); crown.rotation.x = .03 * Math.sin(time * .9); };
  }));
  prop('frame', 'Half-built boat', SHORE.frame, .25, { y: 1.1, radius: 1.8 }, 'knock', object => {
    for (const px of [-1.6, 0, 1.6]) mesh(box, dark, px, .14, 0, .3, .28, 2.4, object); mesh(box, wood, 0, .42, 0, 4.4, .24, .26, object); mesh(box, wood, 2.35, .95, 0, .24, 1.4, .24, object).rotation.z = -.5; mesh(box, wood, -2.3, .95, 0, .24, 1.3, .24, object).rotation.z = .4;
    for (let k = 0; k < 7; k++) { const px = -1.8 + k * .6, w = 1.15 - Math.abs(k - 3) * .14; for (const s of [-1, 1]) { mesh(box, pale, px, .62, s * w * .45, .12, .12, w * .9, object).rotation.x = -s * .35; mesh(box, pale, px, 1.25, s * w, .12, 1.15, .12, object).rotation.x = s * .16; } }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) mesh(box, k % 2 ? wood : dark, -.3 * k, .65 + k * .24, s * (.9 + k * .09), 3.6 - k * .5, .2, .08, object);
    const pegs = Array.from({ length: 5 }, (_, k) => { const peg = addGroup(THREE, object, 'Wooden peg', -1.3 + k * .6, 1.14, 1.12); mesh(drum(.055, .055, .26), dark, 0, 0, 0, 1, 1, 1, peg).rotation.x = Math.PI / 2; return peg; });
    const hammer = addGroup(THREE, object, 'Mallet', -1.3, 1.2, 1.7); mesh(drum(.05, .05, .6), pale, 0, -.2, 0, 1, 1, 1, hammer); mesh(drum(.16, .16, .36, 10), dark, 0, .16, 0, 1, 1, 1, hammer).rotation.z = Math.PI / 2;
    return (amount, time, phase) => { const k = Math.floor(time * 1.8) % 5; pegs.forEach((peg, i) => { peg.position.z = 1.12 - (i === k ? .08 * amount : 0); }); hammer.visible = amount > .02; hammer.position.x = -1.3 + k * .6; hammer.rotation.x = -.9 * amount * Math.abs(Math.sin(phase * 1.2)); };
  });
  prop('timber', 'Timber stack', SHORE.timber, .5, { y: .5, radius: 1.1 }, 'knock', object => {
    for (let k = 0; k < 9; k++) mesh(box, [wood, pale, dark][k % 3], (k % 3 - 1) * .08, .1 + Math.floor(k / 3) * .2, (k % 3 - 1) * .34, 2.3 - (k % 2) * .2, .17, .3, object);
    const saw = addGroup(THREE, object, 'Saw', .2, .72, 0); mesh(box, matte(0xb8c4cc), 0, 0, 0, .9, .2, .03, saw); mesh(box, red, .55, .05, 0, .2, .26, .08, saw); const chips = Array.from({ length: 6 }, () => { const chip = addGroup(THREE, object, 'Chip'); mesh(box, pale, 0, 0, 0, .09, .02, .06, chip); return chip; });
    return (amount, time, phase) => { saw.position.x = .2 + .35 * amount * Math.sin(phase * 2); chips.forEach((chip, i) => { const u = (time * 1.1 + i / 6) % 1; chip.visible = amount > .05; chip.position.set(-.4 + .2 * Math.sin(i * 2), .7 + .8 * Math.sin(Math.PI * u) * amount, (i - 2.5) * .14); chip.rotation.z = u * TAU; }); };
  });
  prop('crab', 'Little crab', SHORE.crab, -.3, { y: .2, radius: .6 }, 'pop', object => {
    const bod = addGroup(THREE, object, 'Crab body', 0, .16, 0); mesh(round, red, 0, 0, 0, .28, .13, .2, bod); for (const s of [-1, 1]) { mesh(drum(.025, .025, .14), red, s * .09, .16, .08, 1, 1, 1, bod); mesh(round, white, s * .09, .25, .08, .055, .055, .055, bod); mesh(round, matte(0x26242c), s * .09, .26, .13, .025, .025, .02, bod); for (let k = 0; k < 3; k++) mesh(box, red, s * .3, -.06, -.1 + k * .1, .22, .035, .04, bod).rotation.z = -s * .4; }
    const claws = [-1, 1].map(s => { const claw = addGroup(THREE, bod, 'Claw', s * .3, .06, .16); mesh(round, red, s * .08, .05, .02, .12, .09, .07, claw); return claw; });
    return (amount, time, phase) => { bod.position.x = .5 * Math.sin(time * .7) * (1 - amount); bod.position.y = .16 + .25 * amount * Math.abs(Math.sin(phase)); claws.forEach((claw, i) => { claw.rotation.z = (i ? -1 : 1) * (.2 * Math.sin(time * 2 + i) + 1.1 * amount); }); };
  });
  // Shells, pebbles and grass tufts.
  const shells = createInstances(THREE, scene, 'Shells', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffd8c8), 70), grass = createInstances(THREE, scene, 'Beach grass', new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), lambert(THREE, 0x6aa858), 120);
  for (let i = 0; i < 70; i++) shells.put(i, [-13 + 16 * hash2(i, 2), .03, -9 + 14 * hash2(i, 4)], [.07, .03, .06], [0, i, 0]);
  for (let i = 0; i < 120; i++) { const x = -20 + 15 * hash2(i, 6), z = i < 80 ? -11 - 7 * hash2(i, 8) : -9 + 15 * hash2(i, 8); grass.put(i, [i < 80 ? x : -10 - 8 * hash2(i, 9), 0, z], [.3, .25 + .35 * hash2(i, 10), .3], [0, i, 0]); }
  const gulls = createInstances(THREE, scene, 'Gulls', new THREE.CircleGeometry(.45, 3).scale(1, .3, 1).rotateX(-Math.PI / 2).translate(.33, 0, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x808890, side: THREE.DoubleSide }), 10), foam = createInstances(THREE, scene, 'Foam', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), 70);
  const dolphins = [0, 1, 2].map(i => { const dolphin = addGroup(THREE, scene, 'Dolphin', -3 + i * 3, -1, -18 - i), skin = matte(0x5a88b0); mesh(round, skin, 0, 0, 0, .75, .24, .22, dolphin); mesh(round, white, .08, -.08, 0, .6, .18, .19, dolphin); mesh(new THREE.ConeGeometry(.09, .42, 6), skin, .88, -.02, 0, 1, 1, 1, dolphin).rotation.z = -Math.PI / 2; mesh(new THREE.ConeGeometry(.14, .34, 4), skin, -.05, .3, 0, 1, 1, .3, dolphin).rotation.z = .5; mesh(box, skin, -.82, 0, 0, .2, .06, .56, dolphin); for (const s of [-1, 1]) mesh(round, matte(0x26242c), .55, .03, s * .18, .035, .035, .02, dolphin); return dolphin; });
  createVillage(THREE, scene, kit);
  createGrove(THREE, scene);
  let time = 0;
  const shore = {
    targets: props.targets, leap: -1,
    update(dt) { time += Math.max(0, dt); props.update(dt); draw(); },
    reset() { time = 0; shore.leap = -1; props.reset(); draw(); },
  };
  function draw() {
    sky.draw(time);
    for (let i = 0; i < 5; i++) { const a = time * (.16 + .02 * i) + i * 1.3, r = 9 + i * 1.4, y = 8.5 + i * .5 + .4 * Math.sin(time + i), beat = .5 * Math.sin(time * 4 + i), at = [5 + Math.sin(a) * r, y, -12 + Math.cos(a) * r * .5]; gulls.put(i * 2, at, 1, [0, a, beat]); gulls.put(i * 2 + 1, at, [-1, 1, 1], [0, a, -beat]); }
    for (let i = 0; i < 70; i++) { const along = i < 45, t = along ? SHORE.back + i * .45 : -4 + (i - 45) * .55, wash = .22 * Math.sin(time * 1.4 + i * .5); foam.put(i, along ? [SHORE.edge + .1 + wash, -.1, t] : [t, -.1, SHORE.back + .1 - wash], [.2, .04, .2]); }
    dolphins.forEach((dolphin, i) => { const u = shore.leap < 0 ? -1 : (shore.leap - i * .5) % 2.4 / 1.5, up = u >= 0 && u <= 1; dolphin.visible = up; dolphin.position.set(-4 + i * 3 + 2 * (up ? u : 0), up ? -.5 + 2.4 * Math.sin(Math.PI * u) : -1, -18 - i); dolphin.rotation.z = up ? Math.cos(Math.PI * u) * 1 : 0; });
  }
  draw();
  return shore;
}

/** The boatyard village and its greenery, well behind and beside everything that moves. */
function createVillage(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const yard = addGroup(THREE, scene, 'Boatyard village', .004, .004, .004), wood = matte(0xa86a3a), dark = matte(0x7a4a2a), pale = matte(0xd8a868), thatch = matte(0x8a6a48), white = matte(0xfaf4e4), red = matte(0xd8503e), blue = matte(0x2a6a9a), green = matte(0x2f8a6a), rope = matte(0x8a6a40);
  const put = (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1, parent = yard) => mesh(geometry, material, x, y, z, sx, sy, sz, parent);
  // More stilt houses back among the trees.
  [[-17, -5, .9, 0xc85a4a], [-18, -15, .5, 0x4a8a5a], [-10, -16.5, .2, 0xe0b04a], [-24, -9, .8, 0x3a90a0], [-15, 7, 1.3, 0xc87a4a]].forEach(([x, z, yaw, color]) => {
    const house = addGroup(THREE, yard, 'Village house', x, 0, z, yaw);
    for (const px of [-1.3, 1.3]) for (const pz of [-.8, .8]) put(drum(.1, .1, 1.3), dark, px, .65, pz, 1, 1, 1, house);
    put(box, matte(color), 0, 1.95, 0, 3, 1.3, 2, house); for (const s of [-1, 1]) put(box, thatch, 0, 3, s * .6, 3.4, .13, 1.55, house).rotation.x = s * .62;
    put(box, pale, 0, 3.43, 0, 3.5, .11, .14, house); put(box, dark, .8, 1.75, 1.02, .5, .9, .04, house); for (const px of [-.9, -.1]) put(box, white, px, 2.05, 1.02, .45, .45, .04, house);
  });
  // The boatbuilders' open workshop, with planks on trestles and curved ribs waiting.
  const shed = addGroup(THREE, yard, 'Workshop', -13.6, 0, -2.4, .9);
  for (const px of [-1.8, 1.8]) for (const pz of [-1.2, 1.2]) put(drum(.11, .13, 2.6), dark, px, 1.3, pz, 1, 1, 1, shed);
  for (const s of [-1, 1]) put(box, thatch, 0, 2.95, s * .8, 4.4, .14, 2, shed).rotation.x = s * .45;
  for (let k = 0; k < 5; k++) put(box, k % 2 ? pale : wood, -.1, .75 + k * .09, -.5 + (k % 3) * .28, 2.8, .07, .24, shed); for (const px of [-1, .9]) put(box, dark, px, .36, -.2, .14, .72, 1, shed);
  for (let k = 0; k < 5; k++) put(new THREE.TorusGeometry(.75, .08, 5, 10, Math.PI * .8), wood, -1.4 + k * .5, .8, .9, 1, 1, 1, shed).rotation.set(0, Math.PI / 2, .3);
  // Small painted sampans, on the sand and on the water.
  [[-12.6, 6, .5, .28, red], [12.5, 2.6, 1.3, -.08, blue], [13.5, -3, 1.9, -.08, green], [-9, -13.5, .3, -.08, red], [20, -12, -.4, -.08, blue], [17, 6, 2.2, -.08, green]].forEach(([x, z, yaw, y, paint]) => {
    const boat = addGroup(THREE, yard, 'Sampan', x, y, z, yaw);
    put(box, white, 0, .22, 0, 1.9, .34, .72, boat); put(box, paint, 0, .38, 0, 1.94, .1, .76, boat); for (const s of [-1, 1]) put(new THREE.ConeGeometry(.38, .8, 4).rotateX(Math.PI / 4), paint, s * 1.34, .24, 0, 1, .62, 1, boat).rotation.z = -s * Math.PI / 2;
    put(box, pale, .2, .42, 0, .3, .05, .7, boat); put(drum(.03, .03, 1.3, 5), dark, -.1, .5, .1, 1, 1, 1, boat).rotation.z = 1.35;
  });
  // A jetty into the sea, fishing nets on racks, barrels, crates, coils and an old anchor.
  for (let k = 0; k < 16; k++) { put(box, k % 2 ? wood : pale, 10 + k * .5, .2, 5.6, .46, .1, 1.4); if (k % 3 === 0) for (const s of [-1, 1]) put(drum(.1, .1, 1.4), dark, 10 + k * .5, -.2, 5.6 + s * .65); }
  for (const [x, z, yaw] of [[-11.4, 1.2, 1.2], [-12.4, -7.4, .4]]) { const rack = addGroup(THREE, yard, 'Net rack', x, 0, z, yaw); for (const px of [-1.1, 1.1]) put(drum(.06, .07, 1.7), dark, px, .85, 0, 1, 1, 1, rack); put(drum(.04, .04, 2.4, 5), wood, 0, 1.68, 0, 1, 1, 1, rack).rotation.z = Math.PI / 2; for (let k = 0; k < 9; k++) put(box, green, -1 + k * .25, 1.1, 0, .02, 1.15, .02, rack); for (let k = 0; k < 5; k++) put(box, green, 0, .65 + k * .24, 0, 2.1, .02, .02, rack); for (let k = 0; k < 6; k++) put(round, red, -1 + k * .4, .52, .03, .08, .08, .08, rack); }
  for (const [x, z] of [[-9.8, -1], [-10.4, -.6], [-9.9, -.3], [-11.8, -4.4], [8.4, 4.6], [-6.6, -10.4]]) { put(drum(.3, .3, .7, 10), wood, x, .35, z); for (const y of [.18, .52]) put(new THREE.TorusGeometry(.31, .025, 4, 12).rotateX(Math.PI / 2), dark, x, y, z); }
  for (const [x, y, z] of [[-10.8, .28, 2.8], [-10.2, .28, 3.1], [-10.5, .82, 2.95], [8.8, .28, 3.6]]) { put(box, pale, x, y, z, .55, .52, .55); put(box, dark, x, y + .22, z, .58, .06, .58); }
  for (const [x, z] of [[-8.6, 3.8], [8.2, -1]]) for (let k = 0; k < 3; k++) put(new THREE.TorusGeometry(.34 - k * .03, .07, 5, 14).rotateX(Math.PI / 2), rope, x, .08 + k * .12, z);
  // Palms, bananas, pandan and flowering bushes, thick behind the village and along the front sides.
  const many = (name, geometry, color, count) => createInstances(THREE, yard, name, geometry, lambert(THREE, color), count);
  const lump = new THREE.IcosahedronGeometry(1, 1);
  const stems = many('Grove trunks', new THREE.CylinderGeometry(.7, 1, 1, 6).translate(0, .5, 0), 0x8a6a48, 70), fronds = many('Grove fronds', lump, 0x3f9a50, 420), leaves = many('Banana leaves', lump, 0x6ab050, 150);
  const bushes = many('Bushes', lump, 0x3a8448, 240), flowers = many('Hibiscus', new THREE.OctahedronGeometry(1), 0xe84a6a, 140), pandan = many('Pandan', new THREE.ConeGeometry(.5, 1, 5).translate(0, .5, 0), 0x78a848, 260), rocks = many('Rocks', new THREE.DodecahedronGeometry(1, 0), 0x9a9488, 90);
  for (let i = 0; i < 70; i++) {
    const back = i < 44, x = back ? -40 + 34 * hash2(i, 21) : -30 + 14 * hash2(i, 21), z = back ? -34 + 15 * hash2(i, 22) : -16 + 30 * hash2(i, 22), h = 3 + 2.4 * hash2(i, 23), lean = (hash2(i, 24) - .5) * .5;
    const top = [x - Math.sin(lean) * h, Math.cos(lean) * h, z];
    stems.put(i, [x, 0, z], [.18, h, .18], [0, 0, lean]);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + i; fronds.put(i * 6 + k, [top[0] + Math.sin(a) * .85, top[1] - .12, top[2] + Math.cos(a) * .85], [.24, .07, 1.05], [.32, a, 0]); }
  }
  for (let i = 0; i < 150; i++) { const clump = Math.floor(i / 6), x = -22 + 12 * hash2(clump, 31), z = -13 + 22 * hash2(clump, 32), a = i % 6 / 6 * TAU; leaves.put(i, [x + Math.sin(a) * .5, .9 + .25 * (i % 3), z + Math.cos(a) * .5], [.26, .05, .82], [-.55, a, 0]); }
  for (let i = 0; i < 240; i++) { const x = -32 + 22 * hash2(i, 41), z = -26 + 38 * hash2(i, 42), k = .3 + .5 * hash2(i, 43); bushes.put(i, [x, k * .5, z], [k, k * .7, k], [0, i, 0]); if (i < 140) flowers.put(i, [x + .25 * k, k * 1.15, z + .5 * k], .09, [0, i, 0]); }
  for (let i = 0; i < 260; i++) { const clump = Math.floor(i / 5), x = -11.5 - 10 * hash2(clump, 51), z = -12 + 20 * hash2(clump, 52); pandan.put(i, [x, 0, z], [.14, .5 + .5 * hash2(i, 53), .14], [(hash2(i, 54) - .5), i, (hash2(i, 55) - .5)]); }
  for (let i = 0; i < 90; i++) { const x = i < 50 ? -10 + 19 * hash2(i, 61) : SHORE.edge - .6 + .5 * hash2(i, 61), z = i < 50 ? 6.4 + 4 * hash2(i, 62) : -7 + 17 * hash2(i, 62), k = .08 + .22 * hash2(i, 63); rocks.put(i, [x, k * .3, z], [k * 1.3, k * .7, k], [0, i, 0]); }
}

/** Trees and rocks on the land behind the child's view: low ones near, tall ones farther off. */
function createGrove(THREE, scene) {
  const grove = addGroup(THREE, scene, 'Beach grove');
  const many = (name, geometry, color, count) => createInstances(THREE, grove, name, geometry, lambert(THREE, color), count);
  const lump = new THREE.IcosahedronGeometry(1, 1), trunk = new THREE.CylinderGeometry(.7, 1, 1, 8).translate(0, .5, 0);
  const trunks = many('Beach trunks', trunk, 0x7a5a3a, 120), crowns = many('Beach tree crowns', lump, 0x3f9048, 270), fronds = many('Beach palm fronds', lump, 0x4aa850, 210);
  const rocks = many('Beach rocks', new THREE.DodecahedronGeometry(1, 0), 0x8e8a80, 170), shrubs = many('Beach shrubs', lump, 0x58984a, 160);
  // Broad trees.
  for (let i = 0; i < 90; i++) {
    const x = -30 + 38 * hash2(i, 81), z = 14 + 28 * hash2(i, 82), h = 2 + 2.2 * hash2(i, 83), r = .9 + .9 * hash2(i, 84);
    trunks.put(i, [x, 0, z], [.22, h, .22]);
    for (let k = 0; k < 3; k++) crowns.put(i * 3 + k, [x + (k - 1) * r * .7, h + (k === 1 ? r * .7 : .2), z + (k % 2) * r * .4], [r, r * .8, r]);
  }
  // Coconut palms, leaning toward the sea.
  for (let i = 0; i < 30; i++) {
    const x = -16 + 25 * hash2(i, 85), z = 10.5 + 14 * hash2(i, 86), h = 3.4 + 2 * hash2(i, 87), lean = -.25 * hash2(i, 88);
    const top = [x - Math.sin(lean) * h, Math.cos(lean) * h, z];
    trunks.put(90 + i, [x, 0, z], [.17, h, .17], [0, 0, lean]);
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + i; fronds.put(i * 7 + k, [top[0] + Math.sin(a) * .9, top[1] - .15, top[2] + Math.cos(a) * .9], [.25, .07, 1.1], [.34, a, 0]); }
  }
  // Rocks from pebbles to boulders, more along the water, and shrubs between them.
  for (let i = 0; i < 170; i++) {
    const shore = i < 60, x = shore ? SHORE.edge - 1.4 + 1.6 * hash2(i, 91) : -22 + 30 * hash2(i, 91), z = 7 + (shore ? 22 : 18) * hash2(i, 92), k = .12 + (i % 9 ? .4 : 1.1) * hash2(i, 93);
    rocks.put(i, [x, k * .35, z], [k * 1.3, k * .8, k], [.2, i, .1]);
  }
  for (let i = 0; i < 160; i++) { const x = -22 + 29 * hash2(i, 95), z = 7.5 + 20 * hash2(i, 96), k = .25 + .45 * hash2(i, 97); shrubs.put(i, [x, k * .5, z], [k, k * .75, k], [0, i, 0]); }
}
