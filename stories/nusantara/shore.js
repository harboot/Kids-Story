import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';

// The boatbuilding beach of Bulukumba: white sand, a turquoise sea behind and to the right, a
// second hull still in its ribs, stacked timber, stilt houses, coconut palms, crabs and dolphins.
export const SHORE = Object.freeze({ edge: 9.5, back: -8.4, frame: Object.freeze([-7, -6.4]), timber: Object.freeze([-7.4, 1.8]), crab: Object.freeze([2.6, 3.1]), palms: Object.freeze([Object.freeze([-10.6, -4.8]), Object.freeze([-9.4, 3.6])]), houses: Object.freeze([Object.freeze([-11.5, -10]), Object.freeze([-5.5, -12.5])]) });
/** The sea lies right of `edge` and beyond `back`. */
export const wet = (x, z) => x > SHORE.edge || z < SHORE.back && x > -4;
export function shoreGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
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
    for (let k = 0; k < 7; k++) mesh(drum(.19 - k * .012, .21 - k * .012, .75), k % 2 ? thatch : dark, (k / 7) ** 2 * .9, .37 + k * .7, 0, 1, 1, 1, object);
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
  const dolphins = [0, 1, 2].map(i => { const dolphin = addGroup(THREE, scene, 'Dolphin', -3 + i * 3, -1, -14 - i), skin = matte(0x5a88b0); mesh(round, skin, 0, 0, 0, .75, .24, .22, dolphin); mesh(round, white, .08, -.08, 0, .6, .18, .19, dolphin); mesh(new THREE.ConeGeometry(.09, .42, 6), skin, .88, -.02, 0, 1, 1, 1, dolphin).rotation.z = -Math.PI / 2; mesh(new THREE.ConeGeometry(.14, .34, 4), skin, -.05, .3, 0, 1, 1, .3, dolphin).rotation.z = .5; mesh(box, skin, -.82, 0, 0, .2, .06, .56, dolphin); for (const s of [-1, 1]) mesh(round, matte(0x26242c), .55, .03, s * .18, .035, .035, .02, dolphin); return dolphin; });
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
    dolphins.forEach((dolphin, i) => { const u = shore.leap < 0 ? -1 : (shore.leap - i * .5) % 2.4 / 1.5, up = u >= 0 && u <= 1; dolphin.visible = up; dolphin.position.set(-4 + i * 3 + 2 * (up ? u : 0), up ? -.5 + 2.4 * Math.sin(Math.PI * u) : -1, -14 - i); dolphin.rotation.z = up ? Math.cos(Math.PI * u) * 1 : 0; });
  }
  draw();
  return shore;
}
