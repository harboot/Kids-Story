import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { addDuck, addFox, addFrog, addHeron } from './critters.js';
import { createPainter } from './painted.js';
import { leafGeometry } from './garden-props.js';
import { addStream } from './woods-bridge.js';

// What lives in the clearing at dusk (scene 4): the prince's hiding bush, an owl on a dead
// tree, the moon with bats before it, fireflies, and the stream with its plants and animals.

/** A leafy bush, about `size` across, with `count` five-petalled flowers that can open. */
export function addFlowerBush(THREE, parent, name, x, z, { size = 1, count = 18, greens = [0x2f5a3a, 0x3f6e46, 0x4f8052, 0x62935c], petals = [0xffffff, 0xf2a6c8, 0xffd6ea], flowerName = 'Bush flower' } = {}) {
  const bush = addGroup(THREE, parent, name, x, 0, z), painter = createPainter(THREE), clump = new THREE.IcosahedronGeometry(1, 1), leaf = leafGeometry(THREE);
  const lumps = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = i ? .55 * size : 0; return [Math.cos(a) * r, (.42 + (i % 3) * .14) * size, Math.sin(a) * r * .75, (.46 + hash2(i, 5) * .14) * size]; });
  for (const [lx, ly, lz, r] of lumps) painter.add(clump, greens[0], { at: [lx, ly, lz], scale: [r, r * .85, r * .9] });
  const skin = i => { // a point on the outside of the bush
    const [lx, ly, lz, r] = lumps[i % lumps.length], up = -.25 + 1.2 * ((i * .618) % 1), a = i * 2.39996, flat = Math.sqrt(Math.max(0, 1 - Math.min(1, up) ** 2));
    return [[lx + Math.cos(a) * flat * r, Math.max(.06, ly + Math.min(1, up) * r * .85), lz + Math.sin(a) * flat * r * .9], a, up];
  };
  for (let i = 0; i < 230; i++) {
    const [at, a, up] = skin(i), k = (.75 + .5 * hash2(i, 8)) * size;
    painter.add(leaf, pickTone(greens, .25 + .6 * Math.max(0, up) * hash2(i, 2) + .2), { at, turn: [.9 - up * .9, Math.PI / 2 - a, (hash2(i, 3) - .5)], scale: [k * .9, k * .7, k * .7] });
  }
  painter.mesh('Bush leaves', bush, { side: THREE.DoubleSide });
  const shape = petals.map(tone => { const p = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1); for (let k = 0; k < 5; k++) p.add(ball, tone, { at: [Math.cos(k * 1.257) * .055, Math.sin(k * 1.257) * .055, 0], turn: [0, 0, k * 1.257], scale: [.048, .034, .014] }); p.add(ball, 0xf6d465, { at: [0, 0, .012], scale: [.024, .024, .016] }); return p.geometry(); });
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  const blooms = Array.from({ length: count }, (_, i) => {
    const [at, a, up] = skin(i * 3 + 1), bloom = addGroup(THREE, bush, flowerName, at[0] * 1.06, at[1] + .03, at[2] * 1.08);
    bloom.rotation.set(-Math.max(0, up) * .8, Math.PI / 2 - a, 0, 'YXZ');
    const flower = new THREE.Mesh(shape[i % shape.length], material);
    flower.name = 'Petals';
    flower.scale.setScalar(size * 1.15);
    bloom.add(flower);
    return bloom;
  });
  return { bush, blooms };
}

/** An owl on a dead tree: `head` turns, `wings` lift. */
export function addOwlTree(THREE, parent, x, z) {
  const perch = addGroup(THREE, parent, 'Owl perch', x, 0, z), wood = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), cone = new THREE.CylinderGeometry(.35, 1, 1, 7).translate(0, .5, 0);
  const limb = (at, turn, long, thick, tone = 0x5f4a3c) => wood.add(cone, tone, { at, turn, scale: [thick, long, thick] });
  limb([0, 0, 0], [0, 0, .05], 3.5, .2);
  for (let k = 0; k < 5; k++) limb([Math.cos(k * 1.26) * .1, 0, Math.sin(k * 1.26) * .1], [0, -k * 1.26, -1.25], .5, .09, 0x53402f);
  limb([-.06, 2.35, 0], [0, 0, -1.32], 1.25, .09);
  limb([.72, 2.52, 0], [0, .3, -.5], .6, .045);
  limb([-.1, 2.7, 0], [0, .4, .95], .95, .07);
  limb([-.75, 3.2, .1], [0, .2, .2], .5, .04);
  limb([-.12, 3.1, 0], [.5, 0, -.35], .8, .05);
  for (const [mx, my, s] of [[.16, .5, .14], [-.15, 1.2, .11], [.1, 1.9, .09]]) wood.add(ball, 0x5d7350, { at: [mx, my, .05], scale: [s, s * .6, s] });
  wood.mesh('Dead wood', perch, { flatShading: true });
  const owl = addGroup(THREE, perch, 'Owl', .45, 2.49, .03), owlHead = addGroup(THREE, owl, 'Owl head', 0, .36, 0);
  const body = createPainter(THREE), face = createPainter(THREE), brown = 0x8a6e52, pale = 0xe0cfa8, dark = 0x5f4835;
  body.add(ball, brown, { at: [0, .17, 0], scale: [.15, .21, .14] });
  body.add(ball, pale, { at: [0, .16, .045], scale: [.11, .165, .11] });
  for (let i = 0; i < 9; i++) body.add(ball, dark, { at: [((i % 3) - 1) * .05, .09 + Math.floor(i / 3) * .06, .145 - Math.abs((i % 3) - 1) * .018], scale: [.012, .02, .008] });
  body.add(ball, dark, { at: [0, 0, -.1], turn: [.4, 0, 0], scale: [.07, .13, .03] });
  for (const side of [-1, 1]) for (const k of [-1, 0, 1]) body.add(ball, 0xe0a43c, { at: [side * .055 + k * .018, -.005, .06], scale: [.01, .018, .028] });
  body.mesh('Owl feathers', owl);
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, owl, 'Owl wing', side * .12, .28, -.01), p = createPainter(THREE);
    for (let k = 0; k < 3; k++) p.add(ball, [brown, 0x775c43, dark][k], { at: [side * (.03 - k * .006), -.1 - k * .05, -.01 - k * .02], turn: [.12, 0, side * .12], scale: [.035, .12 - k * .012, .09 - k * .012] });
    p.mesh('Owl wing feathers', wing);
    return { wing, side };
  });
  face.add(ball, brown, { scale: [.145, .125, .13] });
  for (const side of [-1, 1]) {
    face.add(ball, pale, { at: [side * .058, .005, .085], turn: [0, side * .3, 0], scale: [.068, .072, .035] });
    face.add(ball, 0xf2c83c, { at: [side * .06, .012, .113], scale: [.036, .036, .016] });
    face.add(ball, 0x1a1414, { at: [side * .061, .012, .127], scale: [.019, .021, .008] });
    face.add(ball, 0xffffff, { at: [side * .067, .021, .134], scale: [.006, .006, .004] });
    face.add(ball, dark, { at: [side * .085, .13, .02], turn: [0, 0, side * -.5], scale: [.022, .055, .02] });
  }
  face.add(ball, 0xd8943a, { at: [0, -.02, .135], scale: [.014, .026, .02] });
  face.mesh('Owl face', owlHead);
  return { perch, owl, owlHead, wings };
}

/** The moon with its seas and two soft rings of light. */
export function addMoon(THREE, parent, name, at, size, { color = 0xfff2c8, sea = 0xe9d9ab, ring = 0xe8dcf4 } = {}) {
  const moon = addGroup(THREE, parent, name, ...at), flat = new THREE.CircleGeometry(1, 24);
  const disc = (tone, opacity, x, y, z, r, wide = 1) => {
    const face = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ color: tone, fog: false, transparent: opacity < 1, opacity, depthWrite: opacity === 1 }));
    face.name = 'Moon face';
    face.position.set(x * size, y * size, z);
    face.scale.set(r * size * wide, r * size, 1);
    moon.add(face);
    return face;
  };
  disc(color, 1, 0, 0, 0, 1);
  for (const [x, y, r, wide] of [[-.32, .3, .26, 1.2], [.18, .42, .15, 1], [-.1, -.12, .2, 1.4], [.38, -.02, .2, .9], [.1, -.5, .13, 1.5], [-.5, -.25, .1, 1]]) disc(sea, 1, x, y, .05, r, wide);
  const halo = disc(ring, .3, 0, 0, -.1, 1.7);
  halo.name = 'Moon halo';
  disc(ring, .13, 0, 0, -.2, 2.6);
  return { moon, halo };
}

/** Bats round (0, 0, 0) of a group; `fly(time)` beats their wings. */
export function addBats(THREE, parent, at, scale) {
  const bats = addGroup(THREE, parent, 'Bats', ...at), ball = new THREE.IcosahedronGeometry(1, 1), skin = new THREE.MeshLambertMaterial({ color: 0x2a2436, side: THREE.DoubleSide });
  bats.scale.setScalar(scale);
  const sail = new THREE.BufferGeometry();
  sail.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .1, .3, .05, .16, .62, 0, 0, .46, 0, -.06, .32, 0, -.14, .2, 0, -.05, 0, 0, -.12], 3));
  sail.setIndex([0, 1, 5, 1, 2, 3, 1, 3, 4, 1, 4, 5, 0, 5, 6]);
  sail.computeVertexNormals();
  const list = Array.from({ length: 6 }, (_, i) => {
    const r = 2.4 + i * .45, bat = addGroup(THREE, bats, 'Bat', Math.cos(i * 1.26) * r, Math.sin(i * 2.1) * 1.4, Math.sin(i * 1.26) * r, -i * 1.26);
    const body = new THREE.Mesh(ball, skin);
    body.name = 'Bat body';
    body.scale.set(.08, .08, .17);
    bat.add(body);
    return [-1, 1].map(side => {
      const wing = addGroup(THREE, bat, 'Bat wing');
      wing.scale.x = side;
      const mesh = new THREE.Mesh(sail, skin);
      mesh.name = 'Bat sail';
      wing.add(mesh);
      return { wing, side, phase: i * 1.9 };
    });
  }).flat();
  return { bats, fly(time) { bats.rotation.y = time * .18; for (const { wing, side, phase } of list) wing.rotation.z = side * (.15 + .5 * Math.sin(time * 6.4 + phase)); } };
}

/** The stream and the life on its banks. `props` are CLIMB_PROPS (climb-scene.js), `post` where the horse is tied. */
export function addDuskLife(THREE, scene, kit, { stream: path, props: P, post }) {
  const { mesh, matte, round, box } = kit;
  const streamZ = x => { // the polyline, rounded at its bends
    const at = px => { let i = 1; while (i < path.length - 1 && px > path[i][0]) i++; const [x0, z0] = path[i - 1], [x1, z1] = path[i]; return z0 + (z1 - z0) * (px - x0) / (x1 - x0); };
    return [-1.2, -.6, 0, .6, 1.2].reduce((sum, d) => sum + at(x + d), 0) / 5;
  };
  const { flow } = addStream(THREE, scene, kit, { streamZ, width: 1.5, x0: -24, x1: 24, bridge: false, day: .74, tint: [0x8a86a8, 0x6f7fb0, 0x56699c],
    lilies: [[-9.6, .2, 1], [-10.1, -.15, 0], [-9.1, -.25, 0], [-5.65, .1, 1], [-5.9, -.3, 0], [-1.25, .2, 1], [-1.8, -.1, 0], [4.5, -.1, 1], [5, .25, 0]] });
  const dusk = addGroup(THREE, scene, 'Dusk life');
  addFrog(THREE, kit, dusk, -10.1, .045, streamZ(-10.1) - .15, 1.2);
  addFrog(THREE, kit, dusk, -1.8, .045, streamZ(-1.8) - .1, 2.4);
  // Cattails at the bends, a heron fishing, ducks resting on the bank, a fox watching.
  P.slice(0, 5).forEach(([x, z], i) => {
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4 + i, r = .08 + (k % 3) * .11, h = .7 + (k % 3) * .16, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      mesh(kit.facet, matte(k % 2 ? 0x4f7244 : 0x5f824a), px, h / 2, pz, .022, h * .56, .012, dusk).rotation.z = (k - 4) * .04;
      if (k % 2 === 0) mesh(round, matte(0x6a4a2e), px, h, pz, .032, .1, .032, dusk);
    }
  });
  addHeron(THREE, kit, dusk, P[5][0], .03, P[5][1], -2.2);
  addDuck(THREE, kit, dusk, -2.9, 0, -6.55, 2.4, { drake: true });
  addDuck(THREE, kit, dusk, -2.36, 0, -6.85, 2.1);
  addDuck(THREE, kit, dusk, -1.97, 0, -7.06, 2.8, { small: true });
  addFox(THREE, kit, dusk, P[6][0], P[6][1], 1.1);
  // The hitching post with a lit lantern, hay and a water bucket for the horse.
  const wood = createPainter(THREE), ball = new THREE.IcosahedronGeometry(1, 1), cube = new THREE.BoxGeometry(1, 1, 1);
  wood.add(new THREE.CylinderGeometry(.055, .075, 1.3, 7), 0x6a5040, { at: [post[0], .65, post[1]] });
  wood.add(ball, 0x7a5e4a, { at: [post[0], 1.32, post[1]], scale: [.08, .06, .08] });
  wood.add(cube, 0x3a3340, { at: [post[0] + .08, 1.22, post[1]], scale: [.3, .035, .035] });
  for (let k = 0; k < 90; k++) {
    const a = k * 2.4, r = .36 * Math.sqrt(k / 90), h = .3 * (1 - (r / .4) ** 2);
    wood.add(cube, pickTone([0xb8923f, 0xcca850, 0xe0c070], hash2(k, 6)), { at: [P[7][0] + Math.cos(a) * r, .03 + h * hash2(6, k), P[7][1] + Math.sin(a) * r], turn: [hash2(k, 1) - .5, k, hash2(1, k) - .5], scale: [.34, .018, .022] });
  }
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; wood.add(cube, k % 2 ? 0x7a5a3e : 0x8a6848, { at: [P[8][0] + Math.cos(a) * .155, .17, P[8][1] + Math.sin(a) * .155], turn: [0, -a, .06], scale: [.022, .33, .1] }); }
  for (const y of [.08, .27]) wood.add(new THREE.TorusGeometry(.168, .012, 4, 16), 0x4a4450, { at: [P[8][0], y, P[8][1]], turn: [Math.PI / 2, 0, 0] });
  wood.mesh('Hitching post', dusk, { flatShading: true });
  mesh(new THREE.CylinderGeometry(.14, .14, .02, 12), new THREE.MeshBasicMaterial({ color: 0x7a96c0 }), P[8][0], .28, P[8][1], 1, 1, 1, dusk);
  const lantern = addGroup(THREE, dusk, 'Post lantern', post[0] + .18, 1.02, post[1]);
  mesh(new THREE.ConeGeometry(.1, .08, 6), matte(0x3a3340), 0, .15, 0, 1, 1, 1, lantern);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xffd27a }), 0, 0, 0, .09, .19, .09, lantern);
  for (const side of [-1, 1]) for (const end of [-1, 1]) mesh(box, matte(0x3a3340), side * .055, 0, end * .055, .014, .22, .014, lantern);
  mesh(box, matte(0x3a3340), 0, -.11, 0, .14, .025, .14, lantern);
  mesh(new THREE.SphereGeometry(.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .2, depthWrite: false }), 0, 0, 0, 1, 1, 1, lantern);
  // Night flowers that glow pale in the dusk, and glowing toadstools by stones and roots.
  const moonBloom = new THREE.MeshBasicMaterial({ color: 0xf0f2ff }), toadGlow = new THREE.MeshBasicMaterial({ color: 0x9ae8e0 }), capShape = new THREE.SphereGeometry(.07, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [x, z] of [[-9, 2.2], [-3.4, -5.6], [2.8, -8.4], [8.6, -9.2], [-11.4, -3.4], [12.6, 6.4]]) for (let k = 0; k < 6; k++) {
    const a = k * 2.4 + x, r = .12 + (k % 3) * .1, h = .22 + (k % 2) * .1;
    mesh(box, matte(0x3f6a3e), x + Math.cos(a) * r, h / 2, z + Math.sin(a) * r, .02, h, .02, dusk);
    mesh(round, moonBloom, x + Math.cos(a) * r, h, z + Math.sin(a) * r, .06, .035, .06, dusk);
  }
  for (const [x, z] of [[7.6, -5.4], [5.2, -3.6], [-8.8, -6.4], [-10.2, 3.6], [-6.8, -9.4], [10.8, 4.4]]) for (let k = 0; k < 3; k++) {
    mesh(box, matte(0xe8e0d0), x + k * .14, .06, z + (k % 2) * .1, .03, .12, .03, dusk);
    mesh(capShape, toadGlow, x + k * .14, .11, z + (k % 2) * .1, 1, .7, 1, dusk);
  }
  mergeColoredParts(THREE, dusk);
  return { flow };
}
