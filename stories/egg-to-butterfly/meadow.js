import { addGroup } from '../../core/geometry.js';
import { createButterfly } from './butterfly.js';
import { TAU, chance, createInstances, lambert, shapeOf } from './props.js';

// The wide flower meadow with its river (scene 9), seen by somebody who can fly.
export const FLOWER = Object.freeze({ top: 9, petals: 3.3, otto: Object.freeze([3.3, 7.05, -.9]) }); // Mila's flower at the origin, and the lower one where Otto sits
export const PERCH = Object.freeze([-7.4, 12.7, -6.6]); // the twig's tip
export const SPOTS = Object.freeze({ poppies: [-10.8, 4.8], rabbit: [9.6, 9.8], windmill: [25, -43] });
const RING = 8.4; // tall flowers stay outside the ring the camera turns in
export const riverAt = x => -19 + 5 * Math.sin(x * .08);
export const landAt = (x, z) => { const r = Math.hypot(x, z), bank = Math.max(0, 1 - Math.abs(z - riverAt(x)) / 6.5); return .35 * Math.sin(x * .19) * Math.cos(z * .16) + Math.max(0, r - 34) * .13 * (1 + .6 * Math.sin(x * .07 + z * .05)) * (1 - bank) - 2.1 * bank * bank * (3 - 2 * bank); };
/** Lowest height for the camera. */
export const meadowGround = (x, z) => (Math.hypot(x, z) < RING ? 8.5 : 8.8);

/** One flower head of `n` petals, `cup` high at the rim: a flat star of little kites. */
function headShape(THREE, n, wide, cup) {
  const corners = [], p = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, l = p(a - wide, .68, cup * .55), r = p(a + wide, .68, cup * .55), tip = p(a, 1, cup), low = p(a, .6, cup * .3); corners.push([0, 0, 0], l, low, [0, 0, 0], low, r, l, tip, low, low, tip, r); }
  return shapeOf(THREE, corners);
}

/** A coneflower with its stem: the middle of the flower is `at`, the stem starts at height `foot`. Turn its `petals` round x to let them hang (about .3). */
export function createConeflower(THREE, parent, kit, { name, at: [x, y, z], size = 1, tints = [0xff8cc4, 0xf678b4, 0xffc0e0], foot = -.6 }) {
  const { mesh, round, matte } = kit, pink = tints.map(tint => matte(tint)), top = y - .1;
  mesh(new THREE.CylinderGeometry(.2, .3, top - foot, 8), matte(0x64ae48), x, (top + foot) / 2, z, 1, 1, 1, parent);
  const flower = addGroup(THREE, parent, name, x, y, z); flower.scale.setScalar(size);
  const petals = Array.from({ length: 13 }, (_, i) => { const petal = addGroup(THREE, flower, 'Big petal', 0, -.3, 0, i / 13 * TAU), blade = addGroup(THREE, petal, 'Petal blade', 0, 0, 1); mesh(round, i % 2 ? pink[0] : pink[1], 0, 0, 1.15, .46, .07, 1.3, blade); mesh(round, pink[2], 0, .06, .9, .07, .03, .95, blade); return blade; });
  mesh(round, matte(0xe88428), 0, -.35, 0, 1.35, .62, 1.35, flower);
  for (let i = 0; i < 40; i++) { const r = 1.25 * Math.sqrt((i + .5) / 40), a = i * 2.39996; mesh(new THREE.ConeGeometry(.085, .22, 5), i % 3 ? matte(0xffb42e) : matte(0xff8a3a), Math.sin(a) * r, -.3 + .62 * Math.sqrt(Math.max(0, 1 - (r / 1.35) ** 2)), Math.cos(a) * r, 1, 1, 1, flower); }
  return { flower, petals };
}

export function createMeadow(THREE, scene, kit) {
  const { mesh, round, matte } = kit;
  const ground = new THREE.PlaneGeometry(200, 200, 72, 72).rotateX(-Math.PI / 2).toNonIndexed(), at = ground.attributes.position, tint = new THREE.Color(), colors = [], greens = [0x549836, 0x62a63e, 0x74b244, 0x468a32];
  for (let i = 0; i < at.count; i++) at.setY(i, landAt(at.getX(i), at.getZ(i)));
  for (let i = 0; i < at.count; i += 3) { const x = at.getX(i), z = at.getZ(i), wet = Math.abs(z - riverAt(x)) < 5; tint.set(wet ? 0xdcc88c : Math.sin(x * .2 + 2 * Math.sin(z * .11)) * Math.cos(z * .17 - x * .07) > .3 ? 0x946c46 : greens[Math.floor(2 + 1.99 * Math.sin(x * .11 + 1.3 * Math.sin(z * .09)))]).multiplyScalar(.95 + .09 * chance(i)); for (let k = 0; k < 3; k++) colors.push(tint.r, tint.g, tint.b); }
  ground.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); ground.computeVertexNormals();
  mesh(ground, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 0, 0, 0, 1, 1, 1, scene).name = 'Meadow ground';
  const water = []; for (let x = -100; x < 100; x += 2.5) { const a = riverAt(x), b = riverAt(x + 2.5); water.push([x, -.75, a - 5.5], [x, -.75, a + 5.5], [x + 2.5, -.75, b + 5.5], [x, -.75, a - 5.5], [x + 2.5, -.75, b + 5.5], [x + 2.5, -.75, b - 5.5]); }
  mesh(shapeOf(THREE, water), lambert(THREE, 0x58b8e4, { emissive: 0x123a50 }), 0, 0, 0, 1, 1, 1, scene).name = 'River';
  const GLINTS = 46, glints = createInstances(THREE, scene, 'River glints', new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xeafaff }), GLINTS);

  // Hundreds of flowers. `open` lets a wave run through them; the last ones only come out in the wave.
  const COUNT = 330, LATE = 90, spots = [], shapes = [headShape(THREE, 9, .3, .16), headShape(THREE, 6, .5, .75), headShape(THREE, 13, .22, .05)], tints = [[0xffffff, 0xfff0a0, 0xffd2e4], [0xff6a5a, 0xffb43a, 0xff8ac0], [0x9a8cf0, 0x6ab4f8, 0xd48af0]];
  for (let i = 0; spots.length < COUNT && i < 3000; i++) {
    const a = i * 2.39996, r = 4 + 58 * Math.sqrt(chance(i)) * (.3 + .7 * chance(i + 900)), x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (Math.abs(z - riverAt(x)) < 6.4 || Object.values(SPOTS).some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 4.2) || Math.hypot(x - FLOWER.otto[0], z - FLOWER.otto[2]) < 2.6 || Math.hypot(x + 17, z + 14) < 3) continue;
    const kind = (Math.floor(chance(i + 5) * 5) + Math.floor(2 + 1.5 * Math.sin(x * .12 + z * .1))) % 3, size = .85 + .75 * chance(i + 70), high = r < RING + 2 ? 2.2 + 3 * chance(i + 30) : 2.6 + 4 * chance(i + 30);
    spots.push({ i, x, z, r, y: landAt(x, z), high, kind, size, late: spots.length >= COUNT - LATE, tint: tints[kind][Math.floor(chance(i + 8) * 3)] });
  }
  shapes.forEach((shape, kind) => { const own = spots.filter(spot => spot.kind === kind), set = createInstances(THREE, scene, 'Flower heads', shape, lambert(THREE, 0xffffff, { side: THREE.DoubleSide, emissive: 0x2a2620 }), own.length); own.forEach((spot, n) => { spot.head = set; spot.n = n; set.color(n, spot.tint); }); });
  const stems = createInstances(THREE, scene, 'Flower stems', new THREE.CylinderGeometry(.06, .1, 1, 5, 1, true).translate(0, .5, 0), lambert(THREE, 0x5ea844), spots.length), hearts = createInstances(THREE, scene, 'Flower hearts', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffc83a, { emissive: 0x3a2400 }), spots.length);
  const GRASS = 520, grass = createInstances(THREE, scene, 'Grass', new THREE.ConeGeometry(.16, 1, 4).translate(0, .5, 0), lambert(THREE, 0xffffff), GRASS); for (let i = 0; i < GRASS; i++) { const a = i * 2.39996, r = 3 + 50 * Math.sqrt(i / GRASS), x = Math.sin(a) * r, z = Math.cos(a) * r, dry = Math.abs(z - riverAt(x)) > 5.5; grass.color(i, greens[i % 4]); grass.put(i, [x, landAt(x, z) - .1, z], dry ? [1.4, 1.4 + 2 * chance(i), 1.4] : .001, [.25 * Math.sin(i), a, .25 * Math.cos(i * 1.7)]); }

  // Mila's flower: a big pink coneflower with a golden middle, and a lower one beside it.
  const main = createConeflower(THREE, scene, kit, { name: 'Big flower', at: [0, FLOWER.top, 0] }), low = createConeflower(THREE, scene, kit, { name: 'Otto flower', at: FLOWER.otto, size: .62, tints: [0xb89cf8, 0xa688ee, 0xdccfff] });
  for (const [y, yaw] of [[3.4, .7], [4.8, 3.6]]) { const leaf = addGroup(THREE, scene, 'Stem leaf', 0, y, 0, yaw); mesh(round, matte(0x6cb84c), 0, .3, 1.5, .55, .08, 1.5, leaf).rotation.x = -.3; }

  // The apple twig she starts from, on a tree at the edge of the meadow.
  const bark = matte(0x8e664c), tube = (list, r) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list.map(p => new THREE.Vector3(...p))), 14, r, 7), bark, 0, 0, 0, 1, 1, 1, scene);
  tube([[-17, -1, -14], [-17.3, 6, -14.4], [-16.6, 13, -13.8], [-17.4, 20, -15]], .95); tube([[-16.8, 11.4, -14], [-13.5, 12.9, -11.6], [-10, 12.4, -8.8], [-7, 12.5, -6.3]], .2);
  const crown = createInstances(THREE, scene, 'Tree crown', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0xffffff), 26); for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 5.4 * Math.sqrt(chance(i + 2)); crown.color(i, greens[i % 4]); crown.put(i, [-18.5 + Math.sin(a) * r, 18 + 6 * chance(i + 50), -16 + Math.cos(a) * r], 1.9 + 1.2 * chance(i + 20)); }
  for (const [x, y, z, s] of [[-9.8, 12.9, -8.6, .6], [-11.4, 13.2, -10.3, .8], [-8.7, 12.1, -8, .5]]) mesh(round, matte(0x7cc060), x, y, z, s, .1, s * .6, scene).rotation.set(.3, x, .3);

  let time = 0, painted = false;
  function draw(wave, late) {
    spots.forEach((spot, n) => {
      const { i, x, z, r, y, high, size } = spot, push = wave ? Math.max(0, 1 - Math.abs(r - wave) / 6) : 0, bump = push * push * (3 - 2 * push), grown = spot.late ? late * Math.max(0, Math.min(1, (wave - r + 3) / 5)) : 1, near = r < 45, lean = near ? .07 * Math.sin(time * 1.1 + x * .2) : 0, tall = high * Math.max(.001, grown) + (r > RING + 2 ? 1.6 : .5) * bump * grown, s = Math.max(.001, size * grown * (1 + .55 * bump));
      stems.put(n, [x, y - .1, z], [Math.max(.001, grown), tall, Math.max(.001, grown)], [lean, 0, lean]);
      spot.head.put(spot.n, [x + Math.sin(-lean) * tall, y + tall - .1, z + Math.sin(lean) * tall], s, [.35 + lean, i + 1.2 * bump, 0]);
      hearts.put(n, [x + Math.sin(-lean) * tall, y + tall - .05, z + Math.sin(lean) * tall], s * .27);
    });
  }
  const meadow = {
    main, wave: 0, late: 0, // `wave`: how far the wave of flowers has run
    update(dt) {
      time += dt; if (!painted || dt > 0) draw(meadow.wave, meadow.late); painted = true;
      for (const [n, { petals }] of [main, low].entries()) petals.forEach((petal, i) => { petal.rotation.x = .3 + .04 * Math.sin(time * 1.2 + i * .5 + n); });
      for (let i = 0; i < GLINTS; i++) { const x = ((i / GLINTS * 110 + time * 1.6) % 110) - 55; glints.put(i, [x, -.7, riverAt(x) + 7 * (chance(i) - .5)], [.7 * Math.max(.02, Math.sin(time * 1.7 + i * 2)), .04, .1]); }
    },
    reset() { time = 0; painted = false; meadow.wave = meadow.late = 0; meadow.update(0); },
  };
  meadow.reset();
  return meadow;
}

/** The tappable things of the meadow: friends, an otter, poppies, a rabbit, a windmill. */
export function addMeadowLife(THREE, set, kit) {
  const { mesh, box, round, matte } = kit, ball = (tint, x, y, z, a, b, c, parent) => mesh(round, matte(tint), x, y, z, a, b, c, parent), eye = (parent, x, y, z, r) => { ball(0x241c28, x, y, z, r, r * 1.2, r * .6, parent); ball(0xffffff, x * .85, y + r * .4, z + r * .5, r * .32, r * .36, r * .2, parent); };

  set.prop('friends', 'Butterfly friends', [8.6, 12.4, -9.4], -.6, { y: 0, radius: 3 }, 'friends', object => {
    const friends = [[0x5ab4ff, 0x0a2c50], [0xffe04a, 0x4a3a00], [0xff8ad0, 0x4a1038]].map(([tint, glow], i) => { const one = createButterfly(THREE, object, kit, { name: 'Butterfly friend', size: .62, face: 1.25 }); one.orange.color.set(tint); one.orange.emissive.set(glow); one.flap = 1; one.pitch = -.7; one.gaze = 1; return { one, i }; });
    let last = 0;
    return (k, time, phase) => { const dt = Math.max(0, time - last); last = time; for (const { one, i } of friends) { const a = time * .7 + i / 3 * TAU, r = 1.7 + .5 * k * Math.sin(phase * .4 + i); one.object.position.set(Math.sin(a) * r, .5 * Math.sin(time * 1.3 + i * 2) + 1.3 * k * Math.sin(phase * .5 + i * 2.1), Math.cos(a) * r * .5); one.object.rotation.y = .5 * Math.sin(a + 1.2); one.update(dt); } };
  });

  set.prop('otter', 'Otter', [7, -.5, riverAt(7)], .1, { y: .6, radius: 2.6 }, 'splash', object => {
    const otter = addGroup(THREE, object, 'Otter body'), head = addGroup(THREE, otter, 'Otter head', -1.75, .75, 0), brown = 0x9a6a48, cream = 0xf0d4ac;
    ball(brown, 0, .2, 0, 1.7, .62, .85, otter); ball(cream, -.1, .48, 0, 1.35, .42, .62, otter); ball(brown, 1.9, .2, 0, 1, .2, .34, otter); for (const s of [-1, 1]) { ball(0x7a4e34, 1.3, .72, s * .42, .22, .3, .2, otter); ball(brown, -.55, .82, s * .42, .42, .16, .16, otter).rotation.y = s * .8; }
    ball(brown, 0, 0, 0, .66, .62, .68, head); ball(cream, .1, .12, .5, .42, .3, .3, head); ball(0x3a2620, .1, .28, .76, .13, .09, .08, head); for (const s of [-1, 1]) { ball(brown, s * .5, .48, 0, .16, .16, .1, head); eye(head, s * .3, .28, .55, .1); }
    const shell = addGroup(THREE, otter, 'Otter shell', -.5, 1, 0); ball(0xffb4c8, 0, 0, 0, .34, .2, .3, shell); for (const n of [-1, 0, 1]) ball(0xffe0e8, n * .16, .12, 0, .04, .1, .26, shell);
    const rings = [0, 1].map(() => { const ring = mesh(new THREE.TorusGeometry(1, .035, 4, 24).rotateX(Math.PI / 2), matte(0xe0f6ff), 0, -.2, 0, 1, 1, 1, object); ring.name = 'Otter ring'; return ring; });
    return (k, time, phase) => { otter.position.set(1.4 * Math.sin(time * .3), .1 * Math.sin(time * 1.4) + .5 * k * Math.sin(phase * .5) ** 2, 0); otter.rotation.set(.1 * Math.sin(time * .9) + .5 * k * Math.sin(phase * .5), .2 * Math.sin(time * .3 + 1), .06 * Math.sin(time * 1.1)); shell.position.y = 1 + 1.7 * k * Math.abs(Math.sin(phase * .5)); shell.rotation.z = time + 1.2 * k * Math.sin(phase * .5); rings.forEach((ring, i) => { const u = (time * .25 + i / 2) % 1; ring.position.x = otter.position.x; ring.scale.set(1.8 + 2 * u, Math.max(.001, 1 - u), .9 + 1.4 * u); }); };
  });

  set.prop('poppies', 'Red poppies', [SPOTS.poppies[0], landAt(...SPOTS.poppies), SPOTS.poppies[1]], 1.1, { y: 6.6, radius: 2.8 }, 'poppies', object => {
    const poppies = [[-1.8, 5.8, 0, 1], [1.7, 6.6, -.6, 1.15], [.2, 7.9, .5, 1.05]].map(([x, y, z, s], i) => { const stalk = addGroup(THREE, object, 'Poppy stalk', x, 0, z); mesh(new THREE.CylinderGeometry(.09, .14, y, 6), matte(0x64a848), 0, y / 2, 0, 1, 1, 1, stalk); const cup = addGroup(THREE, stalk, 'Poppy cup', 0, y, 0); cup.scale.setScalar(s); ball(0x3a2a3a, 0, .22, 0, .4, .32, .4, cup); for (let n = 0; n < 8; n++) ball(0xffe04a, Math.sin(n * .785) * .42, .42, Math.cos(n * .785) * .42, .07, .07, .07, cup); const petals = Array.from({ length: 5 }, (_, n) => { const petal = addGroup(THREE, addGroup(THREE, cup, 'Poppy turn', 0, 0, 0, n / 5 * TAU), 'Poppy petal'); ball(n % 2 ? 0xff5040 : 0xf43c34, 0, .1, .85, .72, .1, .85, petal); return petal; }); return { stalk, petals, i }; });
    return (k, time, phase) => { for (const { stalk, petals, i } of poppies) { stalk.rotation.z = .05 * Math.sin(time * .9 + i) + .12 * k * Math.sin(phase * .5 + i); for (const petal of petals) petal.rotation.x = -.5 + .08 * Math.sin(time * 1.1 + i) - .75 * k * (.5 - .5 * Math.cos(phase * .6 + i * .8)); } };
  });

  set.prop('rabbit', 'Rabbit', [SPOTS.rabbit[0], landAt(...SPOTS.rabbit), SPOTS.rabbit[1]], -2.4, { y: 1.7, radius: 2.3 }, 'rabbit', object => {
    const rabbit = addGroup(THREE, object, 'Rabbit body'), head = addGroup(THREE, rabbit, 'Rabbit head', 0, 2.5, .75), fur = 0xe8d0b0, soft = 0xfff4e4;
    ball(fur, 0, 1.1, 0, 1, 1.1, 1.25, rabbit); ball(soft, 0, 1.1, .75, .66, .8, .6, rabbit); ball(0xffffff, 0, .9, -1.3, .45, .45, .45, rabbit); for (const s of [-1, 1]) { ball(fur, s * .7, .5, .3, .42, .5, .85, rabbit); ball(soft, s * .4, .75, 1.05, .2, .45, .22, rabbit); }
    ball(fur, 0, 0, 0, .78, .74, .74, head); ball(soft, 0, -.2, .52, .42, .32, .3, head); ball(0xff8a9a, 0, -.06, .8, .1, .08, .07, head); for (const s of [-1, 1]) { eye(head, s * .34, .14, .62, .13); ball(0xffb0a8, s * .5, -.18, .52, .13, .08, .08, head); }
    const ears = [-1, 1].map(s => { const ear = addGroup(THREE, head, 'Rabbit ear', s * .32, .6, -.05); ball(fur, 0, .8, 0, .24, .9, .16, ear); ball(0xffc0c4, 0, .8, .12, .13, .7, .08, ear); return { ear, s }; });
    return (k, time, phase) => { rabbit.position.y = 2 * k * Math.sin(phase * .5) ** 2; rabbit.scale.y = 1 + .02 * Math.sin(time * 2.4); head.rotation.set(.08 * Math.sin(time * .8) - .3 * k, .3 * Math.sin(time * .5), 0); for (const { ear, s } of ears) ear.rotation.set(-.15 + .06 * Math.sin(time * 1.3 + s), 0, -s * (.14 + .06 * Math.sin(time * .9) + .4 * k * (.5 + .5 * Math.sin(phase * .7)))); };
  });

  set.prop('windmill', 'Windmill', [SPOTS.windmill[0], landAt(...SPOTS.windmill), SPOTS.windmill[1]], -.5, { y: 8, radius: 8 }, 'creak', object => {
    mesh(new THREE.CylinderGeometry(2.4, 3.6, 12, 10), matte(0xfff4e0), 0, 6, 0, 1, 1, 1, object); mesh(new THREE.ConeGeometry(3.1, 3.4, 10), matte(0xe8604a), 0, 13.6, 0, 1, 1, 1, object); mesh(box, matte(0x8a5a3a), 0, 1.7, 3.3, 1.7, 3.4, .4, object); for (const y of [6, 9]) { mesh(round, matte(0x5a4a5a), 0, y, 2.75, .62, .8, .35, object); mesh(round, matte(0xffe49a), 0, y, 2.95, .45, .62, .3, object); }
    const sails = addGroup(THREE, object, 'Windmill sails', 0, 11.6, 3.4); mesh(round, matte(0x8a5a3a), 0, 0, .1, .6, .6, .5, sails); for (let i = 0; i < 4; i++) { const arm = addGroup(THREE, sails, 'Windmill arm'); arm.rotation.z = i * Math.PI / 2; mesh(box, matte(0x8a5a3a), 0, 3.6, 0, .28, 7.2, .2, arm); for (let n = 0; n < 4; n++) mesh(box, matte([0xffffff, 0xffd45a, 0xffffff, 0x7ac8f0][n]), .85, 2 + n * 1.45, .05, 1.5, 1.3, .1, arm); }
    let turn = 0, last = 0;
    return (k, time) => { if (time <= last) turn = 0; else turn += (time - last) * (.45 + 2.4 * k); last = time; sails.rotation.z = -turn; };
  });
}
