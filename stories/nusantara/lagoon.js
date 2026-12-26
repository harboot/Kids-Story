import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';
import { createSky } from './sky.js';

// A lagoon of Raja Ampat: a beach in front, clear water with a coral garden below it, round green
// karst islands, fish, a turtle, clownfish, a bird of paradise and, at night, stars.
export const LAGOON = Object.freeze({ edge: -3.6, surface: -.35, bed: -5, tree: Object.freeze([-9.4, -1.8]), turtle: Object.freeze([5.2, -2.2, -9.5]), anemone: Object.freeze([-5, -4.6, -9]), canoe: Object.freeze([8.4, 1.6]), palm: Object.freeze([9.6, -1.6]) });
export const wet = z => z < LAGOON.edge;
export function lagoonGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (wet(z)) return LAGOON.bed;
  if (near(LAGOON.tree, 2.4) || near(LAGOON.palm, 2)) return 6;
  if (near(LAGOON.canoe, 2.2)) return 1.2;
  return 0;
}

export function createLagoon(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props, B = LAGOON.bed, W = LAGOON.surface;
  const drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x8a5a30), dark = matte(0x5a3a24), leafy = matte(0x3f9050), deep = matte(0x2f7040), rock = matte(0x8a8a80), sand = matte(0xf0e0b0), white = matte(0xfaf8ee), red = matte(0xd8402e), gold = matte(0xf2c03a), black = matte(0x1c1c24);
  const sky = createSky(THREE, scene, kit, { low: 0xd4f4f8, high: 0x3a98e0, sun: [26, 36, -84], glow: 0xfff0b0, rise: .5, height: 24, banks: 9 });
  const dome = scene.getObjectByName('Sky');
  // The beach, its edge down into the water and the sandy sea bed.
  scene.add(createPatternGround(THREE, { size: 130, segments: 120, jitter: .15, name: 'Beach and sea bed', height: (x, z) => (wet(z) ? B : 0),
    tint(x, z, h) {
      if (wet(z)) return pickTone([0x8ac8c0, 0x9ad0c4, 0xb8d8c0, 0x78b8b8], waves(x * .7, z, 1.4) * .6 + h * .4);
      if (Math.abs(x) < 8 && z < 5) return pickTone([0xf6e8c0, 0xf0dcac, 0xfaeecc], waves(x, z, 1.7) * .5 + h * .5);
      return pickTone([0x58a858, 0x68b460, 0x4c984c, 0xe8d8a0], waves(x, z, 1.2) * .6 + h * .35);
    } }));
  mesh(box, sand, 0, B / 2, LAGOON.edge - .15, 130, -B, .3);
  const water = mesh(new THREE.PlaneGeometry(130, 62).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x48c4d4, transparent: true, opacity: .42, depthWrite: false, side: THREE.DoubleSide }), 0, W, LAGOON.edge - 31); water.name = 'Sea surface';
  // The blue of the deep around the coral garden.
  { const geometry = new THREE.CylinderGeometry(24, 24, -B + W - .05, 36, 4, true, Math.PI / 2, Math.PI), at = geometry.attributes.position, colors = [], low = new THREE.Color(0x14507a), high = new THREE.Color(0x58c0d0), c = new THREE.Color();
    for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, at.getY(i) / (-B + W) + .5); colors.push(c.r, c.g, c.b); } geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const wall = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })); wall.name = 'Deep water'; wall.position.set(0, (B + W) / 2, -6); scene.add(wall); }
  // Coral garden: branches, domes, fans and sea grass, all instanced.
  const tints = [0xf06a80, 0xf2a83a, 0xb878e0, 0xf2e060, 0x58c8a0, 0xf08050], spot = i => [-13 + 26 * hash2(i, 3), -6 - 16 * hash2(i, 5)];
  const branches = createInstances(THREE, scene, 'Branch coral', new THREE.ConeGeometry(.5, 1, 5).translate(0, .5, 0), lambert(THREE, 0xffffff), 220), domes = createInstances(THREE, scene, 'Brain coral', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), 70), grass = createInstances(THREE, scene, 'Sea grass', new THREE.ConeGeometry(.5, 1, 3).translate(0, .5, 0), lambert(THREE, 0x3a9a60), 150);
  const tint = new THREE.Color();
  for (let i = 0; i < 220; i++) { const [x, z] = spot(Math.floor(i / 5)), a = i * 2.4; branches.mesh.setColorAt(i, tint.setHex(tints[Math.floor(i / 5) % 6])); branches.put(i, [x + .25 * Math.sin(a), B, z + .25 * Math.cos(a)], [.2, .5 + .8 * hash2(i, 7), .2], [.45 * Math.cos(a), 0, -.45 * Math.sin(a)]); }
  for (let i = 0; i < 70; i++) { const [x, z] = spot(i + 60), r = .25 + .45 * hash2(i, 9); domes.mesh.setColorAt(i, tint.setHex(tints[(i + 2) % 6])); domes.put(i, [x, B + r * .3, z], [r, r * .65, r]); }
  // Fish schools and bubbles.
  const fish = createInstances(THREE, scene, 'Reef fish', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff, { emissive: 0x303030 }), 60), tails = createInstances(THREE, scene, 'Reef fish tails', new THREE.ConeGeometry(.5, .8, 3).rotateZ(-Math.PI / 2), lambert(THREE, 0xffffff), 60), bubbles = createInstances(THREE, scene, 'Bubbles', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xe8ffff, emissive: 0x608090, transparent: true, opacity: .6 }), 40);
  for (let i = 0; i < 60; i++) { fish.mesh.setColorAt(i, tint.setHex([0xf2e040, 0x40a0f0, 0xf07030][Math.floor(i / 20)])); tails.mesh.setColorAt(i, tint.setHex([0xf2a030, 0xf2e040, 0xfaf4e4][Math.floor(i / 20)])); }
  // Karst islands: grey rock undercut at the water, thick green tops.
  const birds = createInstances(THREE, scene, 'Island birds', new THREE.CircleGeometry(.42, 3).scale(1, .3, 1).rotateX(-Math.PI / 2).translate(.3, 0, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x808890, side: THREE.DoubleSide }), 12);
  [[-16, -34, 4.2], [-7, -44, 3], [9, -37, 3.6], [19, -30, 4.6], [1, -52, 5], [-30, -24, 5], [31, -44, 5.5], [15, -55, 3.4]].forEach(([x, z, r], i) => { mesh(drum(r * .7, r * .5, 2, 9), rock, x, .4, z); mesh(new THREE.IcosahedronGeometry(1, 1), i % 2 ? leafy : deep, x, 1.6 + r * .35, z, r, r * .8, r); mesh(new THREE.IcosahedronGeometry(1, 1), i % 2 ? deep : leafy, x + r * .5, 1.5 + r * .2, z + r * .3, r * .55, r * .5, r * .55); });
  prop('cendrawasih', 'Bird of paradise', LAGOON.tree, .8, { y: 3.4, radius: 1.4 }, 'cendrawasih', object => {
    mesh(drum(.22, .34, 3, 8), dark, 0, 1.5, 0, 1, 1, 1, object); mesh(drum(.07, .1, 1.8, 6), wood, .7, 2.8, 0, 1, 1, 1, object).rotation.z = -Math.PI / 2 + .12; for (const [x, y, z, r] of [[-.5, 4.3, -.2, 1.2], [.5, 4.6, -.3, .9]]) mesh(round, leafy, x, y, z, r, r * .7, r, object);
    const bird = addGroup(THREE, object, 'Paradise bird', 1.25, 3.15, .05), back = matte(0xb0522a), green = matte(0x2a9a60); mesh(round, back, 0, 0, 0, .28, .22, .18, bird); const head = addGroup(THREE, bird, 'Paradise head', .24, .2, 0); mesh(round, gold, 0, 0, 0, .14, .13, .13, head); mesh(round, green, .06, -.07, 0, .09, .07, .1, head); mesh(new THREE.ConeGeometry(.045, .16, 5), rock, .18, -.02, 0, 1, 1, 1, head).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) mesh(round, black, .08, .03, s * .1, .025, .025, .02, head);
    const plumes = [-1, 1].map(s => { const plume = addGroup(THREE, bird, 'Plume', -.15, .02, s * .1); for (let i = 0; i < 4; i++) mesh(round, i % 2 ? white : gold, -.4 - i * .06, -.12 - i * .1, s * i * .03, .42, .05, .05, plume).rotation.z = .45 + i * .14; return plume; });
    return (amount, time, phase) => { plumes.forEach((plume, i) => { plume.rotation.z = -1.5 * amount + .05 * Math.sin(time * 2 + i); }); head.rotation.y = .5 * Math.sin(time * 1.1); bird.position.y = 3.15 + .14 * amount * Math.abs(Math.sin(phase * .8)); };
  });
  prop('palm', 'Coconut palm', LAGOON.palm, 2, { y: 3.4, radius: 1.4 }, 'leaves', object => {
    for (let k = 0; k < 7; k++) mesh(drum(.19 - k * .012, .21 - k * .012, .75), k % 2 ? wood : dark, (k / 7) ** 2 * .9, .37 + k * .7, 0, 1, 1, 1, object);
    const crown = addGroup(THREE, object, 'Palm crown', .9, 5, 0); for (let k = 0; k < 7; k++) { const frond = addGroup(THREE, crown, 'Frond', 0, 0, 0, k / 7 * TAU); mesh(round, k % 2 ? leafy : deep, .9, .05, 0, 1.05, .08, .3, frond).rotation.z = -.18; mesh(round, k % 2 ? leafy : deep, 1.9, -.4, 0, .55, .06, .2, frond).rotation.z = -.65; }
    return (amount, time, phase) => { crown.rotation.z = .04 * Math.sin(time * 1.1) + .1 * amount * Math.sin(phase); };
  });
  prop('canoe', 'Outrigger canoe', LAGOON.canoe, -.5, { y: .6, radius: 1.5 }, 'knock', object => {
    const hull = addGroup(THREE, object, 'Canoe hull'); mesh(box, matte(0x2a7ab0), 0, .3, 0, 3, .36, .7, hull); mesh(box, gold, 0, .5, 0, 3.05, .07, .74, hull); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.36, .9, 4).rotateX(Math.PI / 4), matte(0x2a7ab0), s * 1.9, .3, 0, 1, 1, 1, hull).rotation.z = -s * Math.PI / 2; mesh(box, wood, 0, .14, s * .85, 2.4, .1, .1, hull); for (const px of [-.8, .8]) mesh(box, wood, px, .36, s * .55, .08, .06, .65, hull); }
    return (amount, time, phase) => { hull.rotation.x = .12 * amount * Math.sin(phase); hull.position.y = .12 * amount * Math.abs(Math.sin(phase * .5)); };
  });
  prop('turtle', 'Sea turtle', [LAGOON.turtle[0], LAGOON.turtle[2]], -1, { y: LAGOON.turtle[1], radius: 1.1 }, 'bubbles', object => {
    const swimmer = addGroup(THREE, object, 'Turtle body', 0, LAGOON.turtle[1], 0), shell = matte(0x5a7a38), plate = matte(0x8a9a48), skin = matte(0x9ac090); mesh(round, shell, 0, .06, 0, .6, .26, .75, swimmer); mesh(round, matte(0xe8d8a0), 0, -.08, 0, .5, .14, .64, swimmer); for (let i = 0; i < 7; i++) mesh(round, plate, i ? .32 * Math.sin(i * 1.05) : 0, i ? .25 : .31, i ? .42 * Math.cos(i * 1.05) : 0, .15, .05, .17, swimmer); mesh(round, skin, 0, .08, .88, .2, .18, .24, swimmer); for (const s of [-1, 1]) mesh(round, black, s * .15, .13, 1, .04, .045, .035, swimmer);
    const flippers = [[-1, .4], [1, .4], [-1, -.5], [1, -.5]].map(([s, z], i) => { const flipper = addGroup(THREE, swimmer, 'Flipper', s * .45, 0, z); mesh(round, skin, s * (i < 2 ? .42 : .24), 0, -.08, i < 2 ? .48 : .28, .05, .18, flipper).rotation.y = s * .35; return flipper; });
    return (amount, time) => { const t = time * 2 + amount * 3; flippers.forEach((flipper, i) => { flipper.rotation.z = (i % 2 ? 1 : -1) * .35 * Math.sin(t + (i > 1 ? 1.4 : 0)); }); swimmer.position.y = LAGOON.turtle[1] + .2 * Math.sin(time * .8) + .9 * amount; swimmer.position.x = .6 * Math.sin(time * .35); swimmer.rotation.x = -.25 * amount; };
  });
  prop('clownfish', 'Clownfish home', [LAGOON.anemone[0], LAGOON.anemone[2]], .3, { y: LAGOON.anemone[1], radius: 1 }, 'bubbles', object => {
    const by = LAGOON.anemone[1], pink = matte(0xf090b0), orange = matte(0xf27a20); mesh(round, rock, 0, B + .25, 0, .8, .45, .7, object);
    const arms = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = .5 * Math.sqrt(i / 22), arm = addGroup(THREE, object, 'Anemone arm', Math.sin(a) * r, B + .55, Math.cos(a) * r); mesh(drum(.035, .06, .5, 5), pink, 0, .25, 0, 1, 1, 1, arm); return arm; });
    const clowns = [0, 1, 2].map(i => { const clown = addGroup(THREE, object, 'Clownfish', 0, by, 0); mesh(round, orange, 0, 0, 0, .24, .15, .09, clown); for (const x of [-.04, .12]) mesh(round, white, x, 0, 0, .035, .152, .095, clown); mesh(new THREE.ConeGeometry(.11, .18, 3), orange, -.29, 0, 0, 1, 1, .4, clown).rotation.z = -Math.PI / 2; mesh(round, black, .19, .03, .07, .025, .025, .02, clown); return clown; });
    return (amount, time) => { arms.forEach((arm, i) => { arm.rotation.z = .25 * Math.sin(time * 1.6 + i); arm.rotation.x = .2 * Math.cos(time * 1.3 + i * .7); }); clowns.forEach((clown, i) => { const a = time * .9 + amount * 2 + i * 2.1, r = .55 + .5 * amount; clown.position.set(Math.sin(a) * r, by + .12 * i + .1 * Math.sin(time * 3 + i), Math.cos(a) * r * .7); clown.rotation.y = a; }); };
  });
  const shells = createInstances(THREE, scene, 'Shells', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffd8c8), 60), tufts = createInstances(THREE, scene, 'Beach grass', new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), lambert(THREE, 0x58a050), 90);
  for (let i = 0; i < 60; i++) shells.put(i, [-9 + 18 * hash2(i, 2), .03, -3.2 + 8 * hash2(i, 4)], [.07, .03, .06], [0, i, 0]);
  for (let i = 0; i < 90; i++) { const s = i % 2 ? 1 : -1; tufts.put(i, [s * (8.5 + 9 * hash2(i, 6)), 0, -3 + 12 * hash2(i, 8)], [.3, .3 + .4 * hash2(i, 10), .3], [0, i, 0]); }
  const stars = createInstances(THREE, scene, 'Stars', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff8d8, fog: false }), 110), comet = createInstances(THREE, scene, 'Falling stars', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff0a8, fog: false }), 36);
  const dusk = new THREE.Color(0x283070), day = new THREE.Color(0xffffff), shade = new THREE.Color();
  let time = 0;
  const lagoon = {
    targets: props.targets, night: 0, falling: -1,
    update(dt) { time += Math.max(0, dt); props.update(dt); draw(); },
    reset() { time = 0; lagoon.night = 0; lagoon.falling = -1; props.reset(); draw(); },
  };
  function draw() {
    const { night, falling } = lagoon;
    sky.draw(time); dome.material.color.copy(shade.copy(day).lerp(dusk, night));
    for (let i = 0; i < 150; i++) { const u = (time * .25 + hash2(i, 11)) % 1; grass.put(i, [-12 + 24 * hash2(i, 13), B, -5 - 15 * hash2(i, 15)], [.12, .5 + .6 * hash2(i, 17), .1], [.12 * Math.sin(time * 1.5 + i), 0, .18 * Math.sin(time + i * 2 + u * 0)]); }
    for (let i = 0; i < 60; i++) { const school = Math.floor(i / 20), k = i % 20, a = time * (.22 + school * .05) * (school % 2 ? -1 : 1) + school * 2.2, r = 4 + school * 1.6 + (k % 4) * .25, along = a - (k % 5) * .07 * (school % 2 ? -1 : 1), x = Math.sin(along) * r * 1.3, z = -12 + Math.cos(along) * r * .6, y = -3.6 + school * .8 + (k % 3) * .2 + .08 * Math.sin(time * 3 + k), face = along + (school % 2 ? Math.PI : 0); fish.put(i, [x, y, z], [.18, .1, .06], [0, face, 0]); tails.put(i, [x - Math.cos(face) * .22, y, z + Math.sin(face) * .22], [.14, .16, .04], [0, face, 0]); }
    for (let i = 0; i < 40; i++) { const u = (time * (.16 + .08 * hash2(i, 19)) + hash2(i, 21)) % 1; bubbles.put(i, [-10 + 20 * hash2(i, 23) + .12 * Math.sin(time * 2 + i), B + u * (-B + W - .1), -5 - 13 * hash2(i, 25)], .03 + .05 * hash2(i, 27)); }
    for (let i = 0; i < 6; i++) { const a = time * (.15 + .02 * i) + i * 1.3, r = 9 + i * 1.4, at = [Math.sin(a) * r, 7.5 + i * .4 + .3 * Math.sin(time + i), -24 + Math.cos(a) * r * .5], beat = .5 * Math.sin(time * 4 + i), k = night > .6 ? .001 : 1; birds.put(i * 2, at, k, [0, a, beat]); birds.put(i * 2 + 1, at, [-k, k, k], [0, a, -beat]); }
    for (let i = 0; i < 110; i++) { const a = hash2(i, 51) * TAU, k = night * (.18 + .18 * hash2(i, 53)) * (1 + .4 * Math.sin(time * 3 + i)); stars.put(i, [Math.sin(a) * 70, 8 + 44 * hash2(i, 52), Math.cos(a) * 70], Math.max(.001, k)); }
    for (let i = 0; i < 36; i++) { const star = Math.floor(i / 12), k = i % 12, u = falling < 0 ? -1 : (falling - star * 1.1) / 1.4 - k * .025, on = u >= 0 && u <= 1; comet.put(i, [-22 + star * 16 + u * 18, 24 - star * 3 - u * 13, -46], on ? .4 * (1 - k / 12) * Math.sin(Math.PI * Math.min(1, u * 1.1 + .05)) + .001 : .001); }
  }
  draw();
  return lagoon;
}
