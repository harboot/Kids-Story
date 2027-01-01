import { addGroup } from '../../core/geometry.js';
import { createPainter } from './painted.js';

// Small still props and animals that fill a set so it feels lived in: hens, sheep, deer,
// rabbits, ducks, a hedgehog, frogs, snails, songbirds and butterflies, plus flower
// clumps, ferns and flowering bushes. None of them move, so the static-part merge folds
// them into a few draw calls. Every builder faces the animal along +z before `yaw`.

export function addHen(THREE, kit, parent, x, z, yaw, { pecking = false, color = 0xf2ece0 } = {}) {
  const { mesh, matte, round, facet } = kit;
  const hen = addGroup(THREE, parent, 'Hen', x, 0, z, yaw);
  mesh(round, matte(color), 0, .2, 0, .14, .13, .18, hen);
  mesh(facet, matte(color), 0, .26, -.17, .06, .1, .08, hen);
  const head = pecking ? [0, .12, .2] : [0, .36, .13];
  mesh(round, matte(color), head[0], head[1], head[2], .07, .07, .07, hen);
  mesh(facet, matte(0xd8423a), head[0], head[1] + .07, head[2], .02, .04, .04, hen);
  mesh(facet, matte(0xe8a33a), head[0], head[1] - .01, head[2] + .07, .02, .02, .04, hen);
  for (const side of [-1, 1]) mesh(kit.box, matte(0xe8a33a), side * .05, .05, 0, .02, .1, .02, hen);
  return hen;
}

export function addChick(THREE, kit, parent, x, z, yaw) {
  const { mesh, matte, round, facet } = kit;
  const chick = addGroup(THREE, parent, 'Chick', x, 0, z, yaw);
  mesh(round, matte(0xf6dc6a), 0, .06, 0, .06, .055, .065, chick);
  mesh(round, matte(0xf6dc6a), 0, .12, .04, .04, .04, .04, chick);
  mesh(facet, matte(0xe8963a), 0, .12, .085, .012, .012, .02, chick);
  return chick;
}

const flocks = new WeakMap(); // one fleece for every sheep of a scene

/** A sheep in a curly fleece with a dark face; its `head` (and neck) turns at the shoulder. */
export function createSheep(THREE, kit, parent, x, z, yaw, scale = 1) {
  if (!flocks.has(kit)) {
    const ball = new THREE.SphereGeometry(1, 8, 6), leg = new THREE.CylinderGeometry(.034, .028, 1, 6), wool = [0xf6f2e8, 0xebe5d6, 0xfffcf4], face = 0x3f3733;
    const fleece = createPainter(THREE), head = createPainter(THREE);
    fleece.add(ball, wool[1], { at: [0, .62, 0], scale: [.3, .28, .44] });
    for (let i = 0; i < 46; i++) { // curls over the whole back and sides
      const up = 1 - (i + .5) / 46 * 1.72, a = i * 2.39996, r = Math.sqrt(1 - up * up);
      fleece.add(ball, wool[i % 3], { at: [Math.cos(a) * r * .29, .62 + up * .26, Math.sin(a) * r * .43], turn: [a, 0, 0], scale: [.105, .095, .105] });
    }
    for (const [lx, lz] of [[-.15, .27], [.15, .27], [-.15, -.27], [.15, -.27]]) fleece.add(leg, face, { at: [lx, .21, lz], scale: [1, .42, 1] }).add(ball, 0x2a2422, { at: [lx, .03, lz + .012], scale: [.042, .032, .052] });
    fleece.add(ball, wool[0], { at: [0, .6, -.48], turn: [0, .5, 0], scale: [.07, .11, .07] });
    head.add(ball, wool[1], { at: [0, 0, .02], scale: [.14, .15, .15] })
      .add(ball, face, { at: [0, .07, .17], turn: [0, .5, 0], scale: [.095, .1, .17] }).add(ball, 0x54494a, { at: [0, 0, .29], scale: [.06, .05, .06] });
    for (const [cx, cy, cz] of [[0, .18, .1], [-.06, .17, .06], [.06, .17, .06], [0, .18, .02], [0, .14, .17]]) head.add(ball, wool[(cx > 0) + (cz > .08)], { at: [cx, cy, cz], scale: [.062, .055, .062] });
    for (const side of [-1, 1]) head.add(ball, face, { at: [side * .135, .1, .1], turn: [side * .3, 0, side * -.35], scale: [.075, .024, .04] }).add(ball, 0xffffff, { at: [side * .074, .11, .225], scale: [.024, .028, .02] }).add(ball, 0x17120f, { at: [side * .086, .11, .24], scale: [.014, .018, .014] });
    flocks.set(kit, { fleece: fleece.geometry(), head: head.geometry(), coat: new THREE.MeshLambertMaterial({ vertexColors: true }) });
  }
  const shape = flocks.get(kit), one = addGroup(THREE, parent, 'Sheep', x, 0, z, yaw);
  one.scale.setScalar(scale);
  one.add(new THREE.Mesh(shape.fleece, shape.coat));
  const head = addGroup(THREE, one, 'Sheep head', 0, .7, .42);
  head.add(new THREE.Mesh(shape.head, shape.coat));
  return { one, head };
}

export function addSheep(THREE, kit, parent, x, z, yaw, { grazing = false } = {}) {
  const { one, head } = createSheep(THREE, kit, parent, x, z, yaw, .92);
  if (grazing) { head.rotation.x = 1.15; head.position.y = .52; }
  return one;
}

export function addDeer(THREE, kit, parent, x, z, yaw, { scale = 1, drinking = false } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  const deer = addGroup(THREE, parent, 'Deer', x, 0, z, yaw);
  deer.scale.setScalar(scale);
  const coat = matte(0xa8703e), belly = matte(0xf0dcc0), hoof = matte(0x3a2c24);
  mesh(round, coat, 0, .95, 0, .22, .24, .5, deer);
  mesh(round, belly, 0, .86, .02, .17, .14, .38, deer);
  mesh(round, belly, 0, 1.02, -.48, .07, .09, .05, deer);
  for (const [lx, lz] of [[-.12, .34], [.12, .34], [-.12, -.34], [.12, -.34]]) {
    mesh(box, coat, lx, .5, lz, .07, .7, .07, deer);
    mesh(box, hoof, lx, .06, lz, .08, .1, .08, deer);
  }
  const neck = drinking ? { y: .72, z: .62, tilt: 1.15 } : { y: 1.28, z: .5, tilt: -.5 };
  mesh(box, coat, 0, neck.y, neck.z, .12, .48, .14, deer).rotation.x = neck.tilt;
  const head = drinking ? [0, .42, .86] : [0, 1.55, .62];
  mesh(round, coat, head[0], head[1], head[2], .1, .11, .17, deer);
  mesh(round, hoof, head[0], head[1] - .02, head[2] + .17, .03, .03, .03, deer);
  for (const side of [-1, 1]) {
    mesh(facet, coat, side * .1, head[1] + .14, head[2] - .06, .05, .11, .03, deer).rotation.z = side * -.6;
    mesh(round, hoof, side * .06, head[1] + .04, head[2] + .06, .018, .02, .018, deer);
  }
  return deer;
}

export function addRabbit(THREE, kit, parent, x, z, yaw, { color = 0xb8a48a } = {}) {
  const { mesh, matte, round } = kit;
  const rabbit = addGroup(THREE, parent, 'Rabbit', x, 0, z, yaw);
  const fur = matte(color), pale = matte(0xf4efe6), pink = matte(0xe0a8a0), dark = matte(0x2a201c);
  mesh(round, fur, 0, .14, -.02, .115, .125, .165, rabbit);
  mesh(round, pale, 0, .13, .08, .07, .09, .07, rabbit);
  mesh(round, fur, 0, .27, .11, .08, .078, .09, rabbit);
  mesh(round, pale, 0, .25, .17, .045, .035, .04, rabbit);
  mesh(round, pink, 0, .268, .21, .013, .01, .01, rabbit);
  for (const side of [-1, 1]) {
    mesh(round, fur, side * .036, .41, .07, .026, .095, .018, rabbit).rotation.set(-.15, 0, -side * .14);
    mesh(round, pink, side * .037, .41, .083, .014, .07, .01, rabbit).rotation.set(-.15, 0, -side * .14);
    mesh(round, dark, side * .062, .29, .155, .013, .016, .014, rabbit);
    mesh(round, fur, side * .085, .09, -.07, .055, .09, .095, rabbit);
    mesh(round, fur, side * .08, .022, -.02, .032, .022, .075, rabbit);
    mesh(round, pale, side * .045, .03, .13, .026, .03, .04, rabbit);
  }
  mesh(round, pale, 0, .16, -.185, .045, .045, .042, rabbit);
  return rabbit;
}

export function addHedgehog(THREE, kit, parent, x, z, yaw) {
  const { mesh, matte, round, facet } = kit;
  const hog = addGroup(THREE, parent, 'Hedgehog', x, 0, z, yaw);
  mesh(round, matte(0x6a5444), 0, .1, 0, .14, .1, .18, hog);
  for (let i = 0; i < 7; i++) mesh(facet, matte(0x4f3e32), Math.cos(i * .9) * .09, .16, -.04 + Math.sin(i * .9) * .1, .05, .06, .05, hog);
  mesh(round, matte(0xd8c0a0), 0, .07, .16, .06, .05, .07, hog);
  mesh(round, matte(0x2a2420), 0, .07, .23, .02, .02, .02, hog);
  return hog;
}

export function addDuck(THREE, kit, parent, x, y, z, yaw, { small = false, drake = false } = {}) {
  const { mesh, matte, round } = kit;
  const duck = addGroup(THREE, parent, 'Duck', x, y, z, yaw);
  const s = small ? .6 : 1;
  const body = small ? 0xe8d070 : drake ? 0xd8d0c0 : 0xb89a70;
  const headTone = small ? 0xe8d070 : drake ? 0x2f7a4a : 0xa08460, wing = small ? 0xd8bc58 : drake ? 0xb0a694 : 0x967a54;
  const put = (shape, tone, x0, y0, z0, sx, sy, sz) => mesh(shape, matte(tone), x0 * s, y0 * s, z0 * s, sx * s, sy * s, sz * s, duck);
  put(round, body, 0, .1, 0, .145, .1, .22);
  put(round, body, 0, .13, .11, .1, .1, .1);
  put(round, wing, 0, .15, -.19, .06, .035, .1).rotation.x = .5;
  for (const side of [-1, 1]) {
    put(round, wing, side * .115, .13, -.03, .045, .07, .15).rotation.z = side * .2;
    put(round, 0x1e1a18, side * .066, .27, .18, .011, .012, .012);
  }
  put(round, headTone, 0, .19, .13, .055, .08, .055);
  if (drake) put(round, 0xf4f0e6, 0, .165, .13, .066, .016, .066);
  put(round, headTone, 0, .255, .145, .076, .074, .082);
  put(round, 0xe8963a, 0, .238, .245, .036, .013, .055);
  return duck;
}

export function addFrog(THREE, kit, parent, x, y, z, yaw) {
  const { mesh, matte, round } = kit;
  const frog = addGroup(THREE, parent, 'Frog', x, y, z, yaw);
  const green = matte(0x5fa84a);
  mesh(round, green, 0, .05, 0, .08, .05, .09, frog);
  for (const side of [-1, 1]) {
    mesh(round, green, side * .045, .09, .05, .03, .03, .03, frog);
    mesh(round, matte(0x1f2a1a), side * .045, .1, .07, .012, .012, .012, frog);
    mesh(round, green, side * .08, .02, -.04, .05, .02, .04, frog);
  }
  return frog;
}

export function addSnail(THREE, kit, parent, x, y, z, yaw) {
  const { mesh, matte, round } = kit;
  const snail = addGroup(THREE, parent, 'Snail', x, y, z, yaw);
  mesh(round, matte(0xc8b088), 0, .015, 0, .025, .015, .08, snail);
  mesh(round, matte(0xb06a3a), 0, .05, -.015, .045, .045, .025, snail);
  mesh(round, matte(0xe8c070), .026, .05, -.015, .02, .02, .01, snail);
  return snail;
}

export function addSongbird(THREE, kit, parent, x, y, z, yaw, { color = 0x5a8ac8, breast = 0xf0a050 } = {}) {
  const { mesh, matte, round, facet } = kit;
  const bird = addGroup(THREE, parent, 'Songbird', x, y, z, yaw);
  mesh(round, matte(color), 0, .06, 0, .05, .05, .07, bird);
  mesh(round, matte(breast), 0, .055, .03, .04, .035, .04, bird);
  mesh(round, matte(color), 0, .12, .04, .035, .035, .035, bird);
  mesh(facet, matte(0xe8a33a), 0, .115, .08, .01, .01, .02, bird);
  mesh(kit.box, matte(color), 0, .07, -.08, .03, .01, .06, bird).rotation.x = -.4;
  return bird;
}

export function addButterfly(THREE, kit, parent, x, y, z, yaw, color = 0xf2a03a) {
  const { mesh, matte, box } = kit;
  const fly = addGroup(THREE, parent, 'Still butterfly', x, y, z, yaw);
  for (const side of [-1, 1]) mesh(box, matte(color), side * .055, .02, 0, .1, .01, .09, fly).rotation.z = side * .5;
  mesh(box, matte(0x2a2420), 0, 0, 0, .015, .015, .08, fly);
  return fly;
}

/** A clump of stems with round blooms (height about `h`). */
export function addFlowerClump(kit, parent, x, z, colors, { count = 7, spread = .3, h = .3, stem = 0x4f7d48 } = {}) {
  const { mesh, matte, box, round } = kit;
  for (let i = 0; i < count; i++) {
    const a = i * 2.4 + x, r = spread * (.35 + (i % 3) * .3), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    const height = h * (.75 + (i % 3) * .15);
    mesh(box, matte(stem), px, height / 2, pz, .02, height, .02, parent);
    mesh(round, matte(colors[i % colors.length]), px, height, pz, .055, .045, .055, parent);
  }
}

/** A fern: a fan of leaning fronds. */
export function addFern(THREE, kit, parent, x, z, size = 1, color = 0x4f7a42) {
  const { mesh, matte } = kit;
  const frond = kit.cone ??= new THREE.ConeGeometry(1, 1, 4);
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2 + x;
    const leaf = mesh(frond, matte(k % 2 ? color : 0x5d8a4a), x + Math.cos(a) * .14 * size, .2 * size, z + Math.sin(a) * .14 * size, .07 * size, .5 * size, .03 * size, parent);
    leaf.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7);
  }
}

/** A round bush dotted with blossoms or berries (height about 2 × `size`). */
export function addBush(kit, parent, x, z, size, green, dots) {
  const { mesh, matte, round, facet } = kit;
  for (let k = 0; k < 4; k++) {
    const a = k * 1.9 + x;
    mesh(facet, matte(k % 2 ? green : 0x4a7a44), x + Math.cos(a) * size * .45, size * (.8 + (k % 2) * .35), z + Math.sin(a) * size * .45, size * .75, size * .7, size * .75, parent);
  }
  if (dots) for (let i = 0; i < 9; i++) {
    const a = i * 2.1 + z, y = size * (.6 + (i % 3) * .4);
    mesh(round, matte(dots[i % dots.length]), x + Math.cos(a) * size * .95, y, z + Math.sin(a) * size * .95, .06, .06, .06, parent);
  }
}

/** A mossy rock (height about .75 × `size`). */
export function addRock(kit, parent, x, z, size, yaw = 0, { moss = 0x6d8d58, stone = 0x8f8a80 } = {}) {
  const { mesh, matte, round, facet } = kit;
  mesh(facet, matte(stone), x, size * .35, z, size, size * .7, size * .8, parent).rotation.y = yaw;
  if (moss) mesh(round, matte(moss), x, size * .66, z, size * .65, size * .1, size * .55, parent);
}

/** A fox sitting up with its tail curled round its paws (about .7 tall). */
export function addFox(THREE, kit, parent, x, z, yaw) {
  const { mesh, matte, round, facet, box } = kit;
  const fox = addGroup(THREE, parent, 'Fox', x, 0, z, yaw);
  const coat = matte(0xd8743a), white = matte(0xf4ece0), dark = matte(0x3a2a24);
  mesh(round, coat, 0, .28, -.04, .15, .24, .16, fox);
  mesh(round, white, 0, .3, .08, .09, .16, .07, fox);
  mesh(round, coat, 0, .55, .04, .12, .11, .12, fox);
  mesh(facet, white, 0, .51, .16, .06, .05, .09, fox);
  mesh(round, dark, 0, .53, .25, .022, .022, .022, fox);
  for (const side of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.05, .13, 4), coat, side * .07, .69, .02, 1, 1, 1, fox);
    mesh(box, dark, side * .06, .09, .1, .04, .18, .04, fox);
  }
  const tail = mesh(round, coat, .17, .08, .04, .07, .07, .22, fox);
  tail.rotation.y = -.5;
  mesh(round, white, .23, .08, .22, .045, .045, .05, fox);
  return fox;
}

/** A grey heron standing on one leg in shallow water (about 1.2 tall). */
export function addHeron(THREE, kit, parent, x, y, z, yaw) {
  const { mesh, matte, round, box, facet } = kit;
  const heron = addGroup(THREE, parent, 'Heron', x, y, z, yaw);
  const grey = matte(0xa8b0b8), pale = matte(0xe8ecee), leg = matte(0x8a7a5a);
  mesh(box, leg, 0, .3, 0, .025, .6, .025, heron);
  mesh(round, grey, 0, .72, -.05, .13, .14, .26, heron);
  mesh(box, pale, 0, .92, .12, .05, .34, .05, heron).rotation.x = .35;
  mesh(round, pale, 0, 1.1, .2, .06, .06, .08, heron);
  mesh(box, matte(0x2a2a30), 0, 1.13, .17, .02, .02, .14, heron).rotation.x = .3;
  mesh(facet, matte(0xe0b040), 0, 1.09, .32, .016, .016, .12, heron);
  mesh(box, grey, 0, .68, -.32, .09, .03, .16, heron).rotation.x = -.4;
  return heron;
}

/** A badger snuffling along with its nose down (about .35 tall), out at night. */
export function addBadger(THREE, kit, parent, x, z, yaw) {
  const { mesh, matte, round, box } = kit;
  const badger = addGroup(THREE, parent, 'Badger', x, 0, z, yaw);
  const grey = matte(0x6e6a68), white = matte(0xf2eee8), black = matte(0x262222);
  mesh(round, grey, 0, .2, 0, .2, .15, .3, badger);
  mesh(round, white, 0, .19, .3, .1, .09, .13, badger);
  for (const side of [-1, 1]) {
    mesh(box, black, side * .045, .22, .33, .03, .05, .16, badger);
    mesh(round, black, side * .06, .29, .25, .03, .02, .02, badger);
    for (const end of [-1, 1]) mesh(box, black, side * .12, .06, end * .17, .06, .12, .07, badger);
  }
  mesh(round, black, 0, .15, .43, .025, .025, .025, badger);
  return badger;
}

/** A cat curled asleep in the sun (about .2 tall). */
export function addCat(THREE, kit, parent, x, y, z, yaw, color = 0xe0954a) {
  const { mesh, matte, round } = kit;
  const cat = addGroup(THREE, parent, 'Sleeping cat', x, y, z, yaw);
  const fur = matte(color);
  mesh(round, fur, 0, .08, 0, .16, .08, .12, cat);
  mesh(round, fur, .13, .1, .05, .07, .065, .065, cat);
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.025, .06, 4), fur, .14 + side * .035, .17, .05, 1, 1, 1, cat);
  mesh(round, fur, -.02, .05, .12, .14, .025, .03, cat).rotation.y = .4;
  mesh(round, matte(0xf4ece0), .17, .08, .1, .03, .025, .02, cat);
  return cat;
}

/** A white nanny goat with little horns and a beard (about .8 tall). */
export function addGoat(THREE, kit, parent, x, z, yaw, { grazing = false } = {}) {
  const { mesh, matte, round, box, facet } = kit;
  const goat = addGroup(THREE, parent, 'Goat', x, 0, z, yaw);
  const coat = matte(0xf0ebe0), horn = matte(0xb8a888);
  mesh(round, coat, 0, .48, 0, .17, .16, .3, goat);
  for (const [lx, lz] of [[-.1, .2], [.1, .2], [-.1, -.2], [.1, -.2]]) mesh(box, coat, lx, .18, lz, .05, .36, .05, goat);
  const head = grazing ? [0, .2, .38] : [0, .66, .32];
  mesh(round, coat, head[0], head[1], head[2], .08, .09, .12, goat);
  mesh(facet, coat, head[0], head[1] - .1, head[2] + .06, .025, .07, .025, goat);
  for (const side of [-1, 1]) {
    mesh(box, horn, side * .04, head[1] + .1, head[2] - .05, .02, .1, .02, goat).rotation.x = -.5;
    mesh(round, coat, side * .09, head[1] + .02, head[2] - .02, .06, .02, .03, goat);
  }
  mesh(box, coat, 0, .58, -.3, .04, .08, .04, goat).rotation.x = -.6;
  return goat;
}

/** A small bird that can fly and sit: `fly(k, time)` opens its wings by k (0 folded) and beats them. */
export function createFlyingBird(THREE, kit, parent, name, { color = 0x9a6a44, breast = 0xe8d6b4, cap = 0x8a5a3a } = {}) {
  const { mesh, matte, round, facet } = kit, bird = addGroup(THREE, parent, name), body = addGroup(THREE, bird, 'Bird body');
  mesh(round, matte(color), 0, .08, 0, .062, .062, .1, body);
  mesh(round, matte(breast), 0, .068, .032, .05, .048, .07, body);
  mesh(round, matte(cap), 0, .145, .072, .048, .046, .046, body);
  mesh(round, matte(breast), 0, .132, .098, .03, .026, .024, body);
  mesh(facet, matte(0xe0a43c), 0, .14, .128, .012, .011, .024, body);
  for (const side of [-1, 1]) mesh(round, matte(0x1e1a18), side * .034, .155, .098, .009, .009, .008, body);
  const tail = mesh(facet, matte(cap), 0, .085, -.13, .034, .012, .075, body);
  tail.rotation.x = .2;
  const legs = addGroup(THREE, bird, 'Bird legs');
  for (const side of [-1, 1]) mesh(kit.box, matte(0xb8843c), side * .02, .015, .01, .008, .04, .008, legs);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, body, 'Bird wing', side * .045, .1, .01);
    mesh(round, matte(cap), side * .07, 0, -.01, .085, .012, .05, wing);
    mesh(round, matte(color), side * .15, 0, -.03, .07, .009, .036, wing);
    return { wing, side };
  });
  return {
    bird,
    fly(k, time) {
      for (const { wing, side } of wings) {
        wing.rotation.set(0, side * 1.25 * (1 - k), side * (k * .55 * Math.sin(time * 13) - .55 * (1 - k)));
        wing.scale.setScalar(.72 + .28 * k);
      }
      body.rotation.x = -.18 * k;
      legs.visible = k < .6;
    },
  };
}

/** A butterfly that flies: move `fly`, and call `flap(time)` to beat its wings. */
export function createButterfly(THREE, kit, parent, color = 0xf2a03a) {
  const { mesh, matte, round } = kit, fly = addGroup(THREE, parent, 'Butterfly'), edge = new THREE.Color(color).multiplyScalar(.62).getHex();
  mesh(round, matte(0x2a2420), 0, 0, 0, .009, .009, .045, fly);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, fly, 'Butterfly wing');
    mesh(round, matte(edge), side * .052, 0, .022, .052, .003, .04, wing);
    mesh(round, matte(color), side * .048, .002, .022, .04, .004, .03, wing);
    mesh(round, matte(color), side * .038, 0, -.03, .036, .003, .03, wing);
    mesh(round, matte(0xfff6e0), side * .07, .005, .03, .01, .003, .01, wing);
    return { wing, side };
  });
  return { fly, flap(time) { for (const { wing, side } of wings) wing.rotation.z = side * (.45 + .6 * Math.sin(time * 12)); } };
}
