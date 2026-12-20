import { addGroup } from '../../core/geometry.js';

// Extra life and decor for scenes 1 and 2 (user, 2026-12-20: "tambah objek/dekor").
// Nothing here is a tap target. Everything inside the camera's reach (r < 16.5) stays
// low (under about .9), so the cameras never need to clear it; tall pieces stand out
// by the cliffs and cave walls, or are listed in the scene's ground function.
const TAU = Math.PI * 2;

/** Small fluttering butterflies over `spots` ([x, z]), each on its own little loop. */
export function addButterflies(THREE, parent, kit, spots) {
  const colors = [0xf6d24a, 0xf3a9bd, 0xffffff, 0x8ac8f0, 0xf08a5a];
  const flies = spots.map(([x, z], i) => {
    const object = addGroup(THREE, parent, 'Butterfly', x, .8, z);
    const wings = [-1, 1].map(s => {
      const wing = addGroup(THREE, object, 'Butterfly wing');
      const part = new THREE.Mesh(kit.round, kit.matte(colors[i % colors.length]));
      part.name = 'Butterfly wing part';
      part.position.x = s * .07;
      part.scale.set(.07, .01, .055);
      wing.add(part);
      return { wing, s };
    });
    return { object, wings, x, z, phase: i * 1.7 };
  });
  return t => {
    for (const fly of flies) {
      const p = t * .6 + fly.phase;
      fly.object.position.set(fly.x + Math.sin(p) * .9, .7 + .25 * Math.sin(p * 1.7), fly.z + Math.sin(p * 2) * .45);
      fly.object.rotation.y = Math.atan2(Math.cos(p) * .9, Math.cos(p * 2) * .9);
      for (const { wing, s } of fly.wings) wing.rotation.z = s * (.2 + .7 * (.5 + .5 * Math.sin(t * 9 + fly.phase)));
    }
  };
}

/** Birds gliding in a wide circle high above (`count` of them), wings beating slowly. */
export function addBirds(THREE, parent, kit, { count = 5, radius = 9, y = 9.5, color = 0x3a3a40 } = {}) {
  const mat = kit.matte(color);
  const birds = Array.from({ length: count }, (_, i) => {
    const object = addGroup(THREE, parent, 'Bird');
    const body = new THREE.Mesh(kit.round, mat);
    body.name = 'Bird body';
    body.scale.set(.09, .07, .22);
    object.add(body);
    const wings = [-1, 1].map(s => {
      const wing = addGroup(THREE, object, 'Bird wing');
      const part = new THREE.Mesh(kit.round, mat);
      part.name = 'Bird wing part';
      part.position.x = s * .25;
      part.scale.set(.26, .02, .1);
      wing.add(part);
      return { wing, s };
    });
    return { object, wings, phase: i / count * TAU, lift: (i % 3) * .7 };
  });
  return t => {
    for (const bird of birds) {
      const a = t * .16 + bird.phase;
      bird.object.position.set(Math.sin(a) * radius, y + bird.lift + .3 * Math.sin(t * .8 + bird.phase), Math.cos(a) * radius);
      bird.object.rotation.set(0, a + Math.PI / 2, -.25);
      for (const { wing, s } of bird.wings) wing.rotation.z = s * .45 * Math.sin(t * 3 + bird.phase);
    }
  };
}

/** A rabbit that nibbles and twitches its ears. */
function addRabbit(THREE, parent, kit, x, z, yaw, coat = 0xe9e2d6) {
  const { mesh, matte, round } = kit;
  const fur = matte(coat), pink = matte(0xe8a0a0), dark = matte(0x2a1a14);
  const object = addGroup(THREE, parent, 'Rabbit', x, 0, z, yaw);
  const body = addGroup(THREE, object, 'Rabbit body', 0, .16, 0);
  mesh(round, fur, 0, 0, 0, .14, .14, .19, body);
  mesh(round, fur, 0, .02, -.18, .06, .06, .06, body);
  const head = addGroup(THREE, body, 'Rabbit head', 0, .12, .15);
  mesh(round, fur, 0, 0, 0, .09, .085, .1, head);
  mesh(round, pink, 0, -.01, .095, .018, .014, .01, head);
  for (const s of [-1, 1]) mesh(round, dark, s * .05, .025, .07, .014, .016, .01, head);
  const ears = [-1, 1].map(s => {
    const ear = addGroup(THREE, head, 'Rabbit ear', s * .035, .07, -.02);
    mesh(round, fur, 0, .1, 0, .025, .1, .015, ear);
    mesh(round, pink, 0, .1, .008, .014, .075, .01, ear);
    ear.rotation.z = -s * .15;
    return ear;
  });
  for (const s of [-1, 1]) mesh(round, fur, s * .07, -.12, .1, .03, .03, .05, body);
  const phase = x + z;
  return t => {
    const nib = Math.max(0, Math.sin(t * .7 + phase)) ** 2;
    head.rotation.x = .5 * nib;
    body.position.y = .16 + .1 * Math.max(0, Math.sin(t * 1.1 + phase)) ** 12;
    ears.forEach((ear, i) => { ear.rotation.x = -.15 + .2 * Math.max(0, Math.sin(t * 2.3 + i + phase)) ** 6; });
  };
}

/** A round bush with a few berries or blossoms. */
export function addBush(kit, parent, x, z, s, leaf, dot) {
  const { mesh, round } = kit;
  mesh(round, leaf, x, s * .45, z, s * .8, s * .6, s * .75, parent);
  mesh(round, leaf, x + s * .5, s * .32, z + s * .2, s * .5, s * .42, s * .5, parent);
  mesh(round, leaf, x - s * .45, s * .3, z - s * .1, s * .48, s * .38, s * .45, parent);
  if (dot) for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + x;
    mesh(round, dot, x + Math.sin(a) * s * .6, s * (.45 + (i % 2) * .3), z + Math.cos(a) * s * .55, s * .08, s * .08, s * .08, parent);
  }
}

/** A cluster of little mushrooms. */
export function addMushrooms(kit, parent, x, z, cap, stem, glow = null, size = 1) {
  const { mesh, round } = kit;
  for (let i = 0; i < 4; i++) {
    const a = i * 2.1 + x, r = (i ? .18 + i * .05 : 0) * size, s = (1 - i * .18) * size;
    const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    mesh(round, stem, px, .06 * s, pz, .03 * s, .07 * s, .03 * s, parent);
    mesh(round, glow ?? cap, px, .13 * s, pz, .085 * s, .04 * s, .085 * s, parent);
  }
}

/** A woven basket full of fruit. */
function addBasket(kit, parent, x, z, fruit, scale = 1) {
  const { mesh, matte, round } = kit;
  const weave = matte(0xb08a4a), band = matte(0x8a6630);
  mesh(new kit.THREE.CylinderGeometry(.26 * scale, .2 * scale, .24 * scale, 10), weave, x, .12 * scale, z, 1, 1, 1, parent);
  mesh(new kit.THREE.TorusGeometry(.26 * scale, .025 * scale, 4, 12).rotateX(Math.PI / 2), band, x, .24 * scale, z, 1, 1, 1, parent);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05;
    mesh(round, matte(fruit[i % fruit.length]), x + Math.sin(a) * .12 * scale, (.27 + (i % 2) * .05) * scale, z + Math.cos(a) * .12 * scale, .08 * scale, .08 * scale, .08 * scale, parent);
  }
}

/**
 * Scene 1 decor on Flower Fruit Mountain: lotus pads in the pool, a little arched bridge
 * over the river, stepping stones to the magic stone, bushes, mushrooms, a mossy log,
 * fruit baskets, rabbits and a turtle, butterflies, birds high above, mist round the
 * cliffs, hanging vines and a thin side waterfall. Returns { update(dt), reset() }.
 */
export function addMountainDecor(THREE, scene, kit, layout) {
  kit.THREE = THREE;
  const { mesh, matte, round, box, facet } = kit;
  const group = addGroup(THREE, scene, 'Mountain decor');
  const pad = matte(0x5f9a44), lotus = matte(0xf6b4c8), gold = matte(0xf6d24a), wood = matte(0x9a6a3a), wood2 = matte(0x7a5230);
  const stoneMat = matte(0xb4ae9f), leaf = matte(0x5e9440), leaf2 = matte(0x6aa24a), berry = matte(0xd8343a), blossom = matte(0xf4a9c4);
  const P = layout.pool;
  // Lotus pads and flowers on the pool.
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, r = .7 + (i * 13 % 7) * .25;
    mesh(new THREE.CylinderGeometry(.32, .32, .02, 9), pad, P.x + Math.sin(a) * r, .1, P.z + Math.cos(a) * r, 1, 1, 1, group);
    if (i % 2 === 0) {
      const fx = P.x + Math.sin(a) * r, fz = P.z + Math.cos(a) * r;
      for (let k = 0; k < 5; k++) {
        const petal = mesh(round, lotus, fx + Math.sin(k * 1.26) * .07, .17, fz + Math.cos(k * 1.26) * .07, .05, .1, .03, group);
        petal.rotation.set(Math.cos(k * 1.26) * .5, 0, -Math.sin(k * 1.26) * .5);
      }
      mesh(round, gold, fx, .18, fz, .04, .03, .04, group);
    }
  }
  // A little red-railed wooden bridge arching over the river.
  const bridge = addGroup(THREE, group, 'River bridge', -10, 0, .1, Math.PI / 2 - .23);
  for (let i = 0; i < 9; i++) {
    const u = i / 8 - .5;
    const plank = mesh(box, i % 2 ? wood : wood2, 0, .16 + .38 * Math.cos(u * Math.PI), u * 2.8, .9, .06, .32, bridge);
    plank.rotation.x = Math.sin(u * Math.PI) * .45;
  }
  const red = matte(0xc8352a);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const u = i / 4 - .5;
    mesh(box, red, s * .44, .48 + .38 * Math.cos(u * Math.PI), u * 2.8, .05, .5, .05, bridge);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const u0 = i / 4 - .5, u1 = (i + 1) / 4 - .5, um = (u0 + u1) / 2;
    const rail = mesh(box, red, s * .44, .74 + .38 * Math.cos(um * Math.PI), um * 2.8, .06, .06, .74, bridge);
    rail.rotation.x = Math.sin(um * Math.PI) * .45;
  }
  // Stepping stones from the meadow up to the magic stone's ledge.
  for (let i = 0; i < 6; i++) {
    const z = 6.6 - i * .85, x = .35 * Math.sin(i * 1.4);
    mesh(new THREE.CylinderGeometry(.34, .38, .1, 7), stoneMat, x, .05, z, 1, 1, .85, group).rotation.y = i;
  }
  // Bushes (berries, blossoms) round the meadow's edge, mushrooms in the shade.
  const bushes = [[-11.6, 6.6, .9], [11.8, 2, .8], [-7.6, 10.6, .7], [9.8, 9.6, .85], [-13.2, -6.8, .9], [13.6, -5.4, .8], [1.8, 12.2, .7], [-3.2, 12.8, .75], [6.6, -13.4, .9], [-0.6, -11.6, .6]];
  bushes.forEach(([x, z, s], i) => addBush(kit, group, x, z, s, i % 2 ? leaf : leaf2, i % 3 === 0 ? berry : i % 3 === 1 ? blossom : null));
  const cap = matte(0xd8483a), stem = matte(0xf4ead6), cap2 = matte(0xe8b04a);
  for (const [x, z, c] of [[-6.8, 6.6, cap], [7.4, -4.4, cap2], [-8.8, -8, cap], [10.4, -10.6, cap2], [3.2, 9.4, cap]]) addMushrooms(kit, group, x, z, c, stem);
  // A mossy fallen log and a couple of fruit baskets the monkeys filled.
  const log = addGroup(THREE, group, 'Fallen log', 6.4, 0, 7.6, .7);
  mesh(new THREE.CylinderGeometry(.28, .32, 2.6, 8), wood2, 0, .3, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.24, .24, .02, 8), matte(0xd8b47a), s * 1.31, .3, 0, 1, 1, 1, log).rotation.z = Math.PI / 2;
  mesh(round, matte(0x6f9a4a), -.3, .55, 0, .7, .1, .26, log);
  addMushrooms(kit, log, .7, .3, cap2, stem);
  addBasket(kit, group, 1.4, 3.6, [0xf6a46a, 0xf0c060, 0xe87a5a]);
  addBasket(kit, group, -1.9, 3.2, [0xf6a46a, 0xd8e070], .85);
  for (let i = 0; i < 4; i++) mesh(round, matte(0xf6a46a), 2 + i * .22, .07, 3.9 + (i % 2) * .2, .08, .08, .08, group);
  // A turtle sunning itself on a pool stone.
  const turtle = addGroup(THREE, group, 'Turtle', P.x + 2.4, .2, P.z + 1.6, -.8);
  mesh(round, matte(0x5a7a3a), 0, .1, 0, .22, .12, .26, turtle);
  mesh(facet, matte(0x7a9a4a), 0, .17, 0, .14, .06, .18, turtle);
  const turtleHead = addGroup(THREE, turtle, 'Turtle head', 0, .08, .26);
  mesh(round, matte(0x9ab86a), 0, 0, .05, .06, .05, .08, turtleHead);
  for (const [lx, lz] of [[-.17, .14], [.17, .14], [-.17, -.14], [.17, -.14]]) mesh(round, matte(0x9ab86a), lx, .03, lz, .06, .03, .06, turtle);
  const rabbits = [addRabbit(THREE, group, kit, -1.4, 7.4, .5), addRabbit(THREE, group, kit, -.7, 7.9, -1.4, 0xb89a7a), addRabbit(THREE, group, kit, 8.6, 5.2, -2.2)];
  const butterflies = addButterflies(THREE, group, kit, [[2.4, 5.4], [-3.6, 6], [6.8, 3.6], [-6, -1], [1, -4.4], [-1.6, 9.6]]);
  const birds = addBirds(THREE, group, kit, { count: 5, radius: 10, y: 10 });
  // Beyond the meadow (r > 16.5, where the cameras never go): flowering shrubs at the
  // cliff feet, vines hanging from the pillars, drifting mist and a thin side waterfall.
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU + .2, r = 17.4 + (i % 3) * .5;
    if (Math.abs(Math.sin(a) * r - layout.waterfall.x) < 5 && Math.cos(a) < 0) continue;
    addBush(kit, group, Math.sin(a) * r, Math.cos(a) * r, 1.3 + (i % 2) * .4, i % 2 ? leaf2 : leaf, i % 2 ? blossom : matte(0xf6e6f0));
  }
  const vine = matte(0x4f8a3a);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + .1, r = 18.4;
    for (let k = 0; k < 3; k++) mesh(box, vine, Math.sin(a) * r + k * .3 - .3, 9 - k * .8 - (i % 3), Math.cos(a) * r, .1, 3 + k, .1, group);
  }
  const side = addGroup(THREE, group, 'Side waterfall', 13.2, 0, -14.2, -.75);
  const sideWater = new THREE.MeshLambertMaterial({ color: 0xa8dcf0, emissive: 0x1f4a5a, flatShading: true });
  mesh(box, sideWater, 0, 4.5, 0, .9, 9, .08, side);
  mesh(round, matte(0xffffff), 0, .2, .2, .9, .25, .5, side);
  const mistMat = new THREE.MeshBasicMaterial({ color: 0xf6fbff, transparent: true, opacity: .4, depthWrite: false });
  const mist = Array.from({ length: 9 }, (_, i) => {
    const puff = new THREE.Mesh(kit.round, mistMat);
    puff.name = 'Mist';
    puff.scale.set(3.2, 1.1, 2.2);
    group.add(puff);
    return { puff, a: i / 9 * TAU, y: 5.5 + (i % 3) * 1.6 };
  });
  let time = 0;
  const apply = () => {
    butterflies(time); birds(time);
    for (const rabbit of rabbits) rabbit(time);
    turtleHead.position.z = .26 + .05 * Math.sin(time * .5);
    for (const m of mist) {
      const a = m.a + time * .012;
      m.puff.position.set(Math.sin(a) * 19, m.y, Math.cos(a) * 19);
      m.puff.rotation.y = a;
    }
  };
  apply();
  return {
    group,
    update(dt) { time += dt > 0 ? dt : 0; apply(); },
    reset() { time = 0; apply(); },
  };
}

/** Banner poles beside the throne in scene 2 (the cave ground lists them for the cameras). */
export const CAVE_DECOR_LAYOUT = Object.freeze({
  banners: [[-1.6, -4.7], [1.6, -4.7]],
  braziers: [[-2.1, -1.9], [2.1, -1.9]],
});

/**
 * Scene 2 decor in the Water Curtain Cave: stalagmites by the walls, red-and-gold banners
 * with a string of pennants behind the throne, a rug, two braziers with flickering
 * flames, stone stools, fruit baskets and clay pots, glowing mushrooms, two monkeys
 * resting on a bed, and motes of light drifting under the skylight.
 * `createMonkey` is passed in to keep this module free of the monkeys' imports.
 */
export function addCaveDecor(THREE, scene, kit, layout, { createMonkey } = {}) {
  kit.THREE = THREE;
  const { mesh, matte, round, box, facet } = kit;
  const group = addGroup(THREE, scene, 'Cave decor');
  const rock = matte(0x9c9588), rock2 = matte(0x86807a), red = matte(0xc8352a), gold = matte(0xe8b83a), wood = matte(0x7a5230);
  // Stalagmites in clusters along the walls.
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU + .25, r = 16.6 + (i % 3) * .4;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < .35) continue;
    for (let k = 0; k < 2; k++) {
      const h = 1.4 + ((i + k) % 3) * .7;
      mesh(new THREE.ConeGeometry(.35 - k * .1, h, 6), k ? rock2 : rock, Math.sin(a + k * .08) * (r - k * .5), h / 2, Math.cos(a + k * .08) * (r - k * .5), 1, 1, 1, group);
    }
  }
  // Banners on poles beside the throne, joined by a string of pennants.
  const D = CAVE_DECOR_LAYOUT;
  for (const [x, z] of D.banners) {
    mesh(new THREE.CylinderGeometry(.06, .07, 3.4, 6), wood, x, 1.7, z, 1, 1, 1, group);
    mesh(round, gold, x, 3.45, z, .1, .1, .1, group);
    mesh(box, red, x, 2.4, z + .08, .7, 1.6, .04, group);
    mesh(box, gold, x, 1.62, z + .08, .7, .12, .05, group);
    mesh(round, gold, x, 2.5, z + .11, .16, .16, .03, group);
  }
  const [b0, b1] = D.banners, flags = [0xc8352a, 0xf6d24a, 0x4a9a5a, 0xf08a5a];
  for (let i = 1; i < 10; i++) {
    const u = i / 10, x = b0[0] + (b1[0] - b0[0]) * u, y = 3.25 - .35 * Math.sin(u * Math.PI);
    const flag = mesh(new THREE.ConeGeometry(.11, .26, 3), matte(flags[i % flags.length]), x, y - .14, b0[1] + .05, 1, 1, .3, group);
    flag.rotation.x = Math.PI;
  }
  for (let i = 0; i < 6; i++) {
    const u0 = i / 6, u1 = (i + 1) / 6, xm = b0[0] + (b1[0] - b0[0]) * (u0 + u1) / 2;
    const y0 = 3.25 - .35 * Math.sin(u0 * Math.PI), y1 = 3.25 - .35 * Math.sin(u1 * Math.PI);
    const cord = mesh(box, matte(0x5a3a22), xm, (y0 + y1) / 2, b0[1] + .05, (b1[0] - b0[0]) / 6 + .02, .02, .02, group);
    cord.rotation.z = Math.atan2(y1 - y0, (b1[0] - b0[0]) / 6);
  }
  // A rug before the throne.
  mesh(new THREE.CylinderGeometry(1.5, 1.5, .02, 20), gold, 0, .015, -1.1, 1, 1, .62, group);
  mesh(new THREE.CylinderGeometry(1.36, 1.36, .02, 20), red, 0, .04, -1.1, 1, 1, .6, group);
  mesh(new THREE.CylinderGeometry(.5, .5, .02, 12), gold, 0, .065, -1.1, 1, 1, .6, group);
  // Two braziers with flickering flames.
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffa83a });
  const flameCore = new THREE.MeshBasicMaterial({ color: 0xfff0a0 });
  const flames = D.braziers.map(([x, z], i) => {
    for (let k = 0; k < 3; k++) {
      const a = k / 3 * TAU;
      const legMesh = mesh(box, matte(0x5a4a3a), x + Math.sin(a) * .2, .3, z + Math.cos(a) * .2, .04, .62, .04, group);
      legMesh.rotation.set(Math.cos(a) * -.25, 0, Math.sin(a) * .25);
    }
    mesh(new THREE.CylinderGeometry(.32, .18, .22, 8), matte(0xa8743a), x, .68, z, 1, 1, 1, group);
    const flame = addGroup(THREE, group, 'Brazier flame', x, .78, z);
    const outer = new THREE.Mesh(new THREE.ConeGeometry(.2, .5, 6), flameMat);
    outer.name = 'Flame'; outer.position.y = .22; flame.add(outer);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(.1, .3, 6), flameCore);
    inner.name = 'Flame core'; inner.position.y = .15; flame.add(inner);
    return { flame, phase: i * 2.1 };
  });
  // Stone stools round the tables, baskets and clay pots by the beds and walls.
  for (const [tx, tz] of layout.tables) for (let k = 0; k < 3; k++) {
    const a = k / 3 * TAU + .5;
    mesh(new THREE.CylinderGeometry(.22, .28, .34, 7), rock, tx + Math.sin(a) * 1.15, .17, tz + Math.cos(a) * 1.15, 1, 1, 1, group);
  }
  addBasket(kit, group, -6.6, -4.6, [0xf6a46a, 0xf0c060]);
  addBasket(kit, group, -6, 4.8, [0xe87a5a, 0xd8e070], .9);
  addBasket(kit, group, 4.4, .2, [0xf6a46a, 0x9a5ab8, 0xf0c060]);
  const clay = matte(0xb8653a), clay2 = matte(0x9a5230);
  for (const [x, z, s] of [[7.6, 1.6, 1], [8, 2.4, .8], [-9.8, -6.2, 1.1], [-9.2, 6.6, .9], [9.2, -7.4, 1]]) {
    mesh(round, s > .95 ? clay : clay2, x, .3 * s, z, .3 * s, .32 * s, .3 * s, group);
    mesh(new THREE.CylinderGeometry(.13 * s, .17 * s, .14 * s, 8), clay2, x, .62 * s, z, 1, 1, 1, group);
  }
  // Glowing mushrooms near the walls.
  const glowCap = new THREE.MeshLambertMaterial({ color: 0x8ae8f0, emissive: 0x2a8a9a, flatShading: true });
  const stem = matte(0xe8e0d0);
  for (const [x, z] of [[11.6, -6.4], [-12.4, -3.6], [10.2, 8.6], [-10.6, 8.2], [13.4, 1.4], [-6.4, -11.6], [7.2, -11.4]]) addMushrooms(kit, group, x, z, null, stem, glowCap, 2.6);
  // Two monkeys resting on the leaf bed (decor only).
  const resting = [];
  if (createMonkey) {
    const [bx, bz] = layout.beds[0];
    resting.push(createMonkey(THREE, kit, group, { x: bx - .3, z: bz + .2, yaw: .8, activity: 'sit', fur: 0x8f5a2c, name: 'Resting monkey', phase: 1 }));
    resting.push(createMonkey(THREE, kit, group, { x: bx + .4, z: bz + .5, yaw: -.4, size: .55, activity: 'groom', fur: 0xc08a4a, name: 'Little monkey', phase: 3 }));
  }
  // Motes of light drifting in the skylight's beam.
  const count = 26;
  const motes = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({ color: 0xfff2c0 }), count);
  motes.name = 'Light motes';
  group.add(motes);
  const matrix = new THREE.Matrix4();
  let time = 0;
  const apply = () => {
    for (const { flame, phase } of flames) {
      const f = .5 + .5 * Math.sin(time * 7 + phase) * Math.sin(time * 4.3 + phase * 2);
      flame.scale.set(1 - .12 * f, .85 + .3 * f, 1 - .12 * f);
    }
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996, r = .6 + (i * 7 % 13) * .25;
      const y = (i * .37 + time * .18) % 6 + .6;
      matrix.makeTranslation(Math.sin(a + time * .1) * r, y, 1 + Math.cos(a + time * .1) * r);
      motes.setMatrixAt(i, matrix);
    }
    motes.instanceMatrix.needsUpdate = true;
  };
  apply();
  return {
    group, resting,
    update(dt) {
      time += dt > 0 ? dt : 0; apply();
      for (const monkey of resting) monkey.update(dt);
    },
    reset() { time = 0; apply(); for (const monkey of resting) monkey.reset(); },
  };
}
