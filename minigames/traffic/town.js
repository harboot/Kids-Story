// The town around the crossing. Everything here stands still and is merged into one picture;
// createOfficer makes the puppy at the corner, who moves.
import { ROAD } from './game.js';

const KERB = .12;
const WALLS = [0xf7c9a0, 0xa9d8e6, 0xf3e2a4, 0xf2b0a8, 0xc5dca0, 0xd6c3ea, 0xfbefdc, 0x9fd3c3];
const ROOFS = [0xe0694f, 0x4f8fb8, 0xc9574d, 0x5aa382, 0x8a6bb0, 0xe59a3c];
/** Building lots: middles of a grid on each side of the roads, x and z from the middle of the crossing. */
export const LOTS = Object.freeze({ first: 7.4, step: 6.2 });

function chance(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** make: shared/maker.js. Parts hang on `parent` itself, so that they merge. */
export function buildTown(THREE, make, kit, parent) {
  const random = chance(4711), pick = list => list[Math.floor(random() * list.length)];
  const { box, tube, ball, ring, add } = make;
  const flat = (w, h, d, x, y, z, color) => box(w, h, d, x, y, z, color, parent, false);
  const solid = (w, h, d, x, y, z, color) => box(w, h, d, x, y, z, color, parent);
  const leaf = (r, x, y, z, color) => { const m = add(kit.round, color, x, y, z, parent); m.scale.set(r, r * .92, r); m.rotation.y = x * 3 + z; return m; };

  // Roads to the edge of the world, blocks with round corners, markings.
  flat(190, .2, 190, 0, -.1, 0, 0x66727f);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const block = (from, to, r, h, color) => {
      const s = new THREE.Shape();
      s.moveTo(from + r, from); s.lineTo(to, from); s.lineTo(to, to); s.lineTo(from, to); s.lineTo(from, from + r); s.quadraticCurveTo(from, from, from + r, from);
      const points = s.getPoints(6).map(p => new THREE.Vector2(p.x * sx, -p.y * sz));
      const geo = new THREE.ExtrudeGeometry(new THREE.Shape(points), { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2);
      add(geo, color, 0, 0, 0, parent, false);
    };
    block(ROAD, 92, 1.1, KERB, 0xe9dfcd);
    block(ROAD + 1.5, 92, .9, KERB + .04, 0xa6d581);
  }
  for (let i = 0; i < 42; i++) for (const side of [-1, 1]) {
    const at = side * (4.5 + i * 1.9);
    flat(1, .03, .11, at, .01, 0, 0xfdf7e6); flat(.11, .03, 1, 0, .01, at, 0xfdf7e6);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const across = -1.4 + i * .56;
    flat(.3, .03, .85, across, .01, side * 2.55, 0xfdf7e6); flat(.85, .03, .3, side * 2.55, .01, across, 0xfdf7e6);
  }

  const windows = (x, z, w, d, h, y0) => {
    const count = Math.max(1, Math.floor(w / 1.25)), side = x > 0 ? -1 : 1;
    for (let y = y0; y < h - .55; y += 1.35) {
      for (let i = 0; i < count; i++) flat(.62, .7, .08, x + (i - (count - 1) / 2) * 1.2, y, z + d / 2, random() < .25 ? 0xffe59a : 0x6fa9c9);
      for (const k of [-1, 1]) flat(.08, .7, .62, x + side * w / 2, y, z + k * d / 4, 0x6fa9c9);
    }
  };
  function roofTop(x, z, w, d, h) {
    const kind = Math.floor(random() * 5), at = h + .22;
    if (kind === 0) { tube(.62, .95, x - w / 5, at + .6, z, 0xd9a05a, parent); add(new THREE.ConeGeometry(.74, .5, 14), 0xb5713f, x - w / 5, at + 1.32, z, parent); }
    if (kind === 1) for (const k of [-1, 1]) { solid(w * .32, .18, d * .55, x + k * w * .22, at + .09, z, 0x8a6a4a); solid(w * .28, .2, d * .5, x + k * w * .22, at + .24, z, 0x6fbf62); }
    if (kind === 2) { solid(.9, .6, .8, x + w / 5, at + .3, z - d / 6, 0xe8eef0); tube(.28, .06, x + w / 5, at + .62, z - d / 6, 0x8fa3ab, parent); }
    if (kind === 3) { add(new THREE.ConeGeometry(.95, .45, 8), pick(ROOFS), x, at + 1.15, z, parent); tube(.05, 1, x, at + .5, z, 0xffffff, parent); solid(.4, .25, .9, x + .75, at + .12, z, 0xfff3df); }
    if (kind === 4) { const pool = flat(w * .55, .08, d * .5, x, at + .05, z, 0x5fc6e6); pool.receiveShadow = true; }
  }
  function tower(x, z, w, d, h) {
    const wall = pick(WALLS);
    solid(w, h, d, x, h / 2, z, wall);
    solid(w + .24, .3, d + .24, x, h + .02, z, 0xfffaf0);
    flat(w - .3, .06, d - .3, x, h + .17, z, 0xcfc8bd);
    windows(x, z, w, d, h, 2.1);
    // Shop front with a striped awning.
    const color = pick(ROOFS), n = 6;
    flat(w * .8, 1, .08, x, .75, z + d / 2, 0x4d7f9c);
    for (let i = 0; i < n; i++) { const m = solid(w * .86 / n, .07, .85, x + (i - (n - 1) / 2) * w * .86 / n, 1.5, z + d / 2 + .34, i % 2 ? 0xffffff : color); m.rotation.x = .38; }
    roofTop(x, z, w, d, h);
  }
  function house(x, z, w, d, h) {
    const color = pick(ROOFS), wall = pick(WALLS), rise = 1.15, over = .32;
    solid(w, h, d, x, h / 2, z, wall);
    const s = new THREE.Shape([[-d / 2 - over, 0], [d / 2 + over, 0], [0, rise]].map(p => new THREE.Vector2(...p)));
    const geo = new THREE.ExtrudeGeometry(s, { depth: w + over, bevelEnabled: false }).translate(0, 0, -(w + over) / 2).rotateY(Math.PI / 2);
    add(geo, color, x, h - .05, z, parent);
    flat(w + over + .06, .12, .2, x, h + rise - .06, z, 0xfffaf0);
    solid(.45, 1, .45, x + w / 4, h + .85, z - d / 5, 0xb06a55);
    windows(x, z, w, d, h, 1.2);
    flat(.75, 1.3, .1, x, .8, z + d / 2, 0x8a5a3c);
  }
  function tree(x, z, size = 1) {
    const green = pick([0x58b368, 0x74c365, 0x3f9d6b, 0x8fce5b]);
    const m = add(kit.trunk, 0x95673f, x, .6 * size, z, parent); m.scale.set(.15 * size, 1.1 * size, .15 * size);
    leaf(.78 * size, x, 1.55 * size, z, green); leaf(.52 * size, x + .3 * size, 2.05 * size, z - .12, green);
  }
  const flowers = (x, z) => { solid(1.5, .22, .6, x, .24, z, 0xb98a5f); for (let i = 0; i < 5; i++) leaf(.17, x - .56 + i * .28, .44, z + (i % 2 ? .1 : -.1), [0xff8f8f, 0xffd35c, 0xffffff, 0xd58be0, 0xff8f8f][i]); };

  // Near side: low houses, so that no roof hides the road. Far side: taller and taller.
  const { first, step } = LOTS;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < (sz > 0 ? 5 : 7); j++) {
    if (sz < 0 && sx > 0 && i < 2 && j === 0) continue; // the park
    if (sz > 0 && sx > 0 && i === 1 && j === 0) continue; // the playground
    const x = sx * (first + i * step), z = sz * (first + j * step), w = 3.9 + random() * .5, d = 3.5 + random() * .5;
    if (i + j > 1 && random() < .16) { for (let k = 0; k < 4; k++) tree(x - 1.3 + 2.6 * (k % 2), z - 1.2 + 2.4 * (k >> 1), .9 + random() * .4); continue; }
    if (sz > 0) { if (j === 0 || random() < .6) house(x, z, w, d, 1.9 + random() * .4); else tower(x, z, w, d, 2.8 + random() * .8); }
    else if (j + i > 0 && random() < .3) house(x, z, w, d, 2.1 + random() * .5);
    else tower(x, z, w, d, 3 + Math.min(j, 4) * .9 + random() * 1.6);
  }

  // Park with a pond, a fountain and benches.
  const px = first + step / 2, pz = -first;
  const disc = (rx, rz, h, y, color) => { const m = tube(1, h, px, y, pz, color, parent); m.scale.set(rx, h, rz); m.castShadow = false; };
  disc(4.1, 2.15, .12, .2, 0xe8dcc0); disc(3.7, 1.8, .1, .24, 0x62c8e4); disc(.85, .85, .5, .4, 0xf6efe2); disc(.66, .66, .06, .66, 0x8fe0f2);
  tube(.16, 1.1, px, .95, pz, 0xf6efe2, parent); ball(.3, .16, .3, px, 1.5, pz, 0xbdeefa, parent);
  for (const [x, z] of [[-4.9, -1.9], [-4.7, 1.3], [4.7, -2], [5, 1.5], [1.8, -2.7], [-2.2, -2.8]]) tree(px + x, pz + z, 1);
  for (const x of [-2.2, 2.2]) { solid(1.5, .1, .45, px + x, .5, pz + 2.65, 0xc98d55); solid(1.5, .45, .08, px + x, .72, pz + 2.45, 0xc98d55); solid(.1, .35, .4, px + x - .6, .3, pz + 2.65, 0x6b7a83); solid(.1, .35, .4, px + x + .6, .3, pz + 2.65, 0x6b7a83); }
  // Playground: slide, sandbox, merry-go-round.
  const gx = first + step, gz = first + .4;
  solid(2.1, .22, 1.9, gx - 1.3, .24, gz + .6, 0xe59a3c); flat(1.8, .06, 1.6, gx - 1.3, .34, gz + .6, 0xf7e3a8);
  solid(.9, .12, .9, gx + .9, 1.35, gz - .9, 0xe0694f);
  for (const [a, b] of [[-.38, -.38], [.38, -.38], [-.38, .38], [.38, .38]]) solid(.1, 1.3, .1, gx + .9 + a, .7, gz - .9 + b, 0x4f8fb8);
  const slide = solid(.75, .1, 2, gx + .9, .78, gz + .35, 0xffd35c); slide.rotation.x = .62;
  tube(.85, .14, gx - 1.2, .36, gz - 1.5, 0x4f8fb8, parent); ring(.6, .05, gx - 1.2, .78, gz - 1.5, 0xffffff, parent).rotation.x = Math.PI / 2;

  // Trees, lamps and flowers along the roads, clear of the lights and of every lane.
  for (let i = 0; i < 6; i++) for (const side of [-1, 1]) {
    const along = side * (8.6 + i * step - (i ? 1.2 : 0));
    tree(along, 4.15, .78); tree(along, -3.05, .8);
    if (i) tree(3.25, along, .78); if (i) tree(-3.25, along, .78);
  }
  flowers(-6.2, 3.65); flowers(6.4, -2.75); flowers(-6.6, -2.75);
  for (const [x, z] of [[11.3, 4], [-11.6, 4], [11.5, -2.6], [-11.5, -2.6]]) {
    tube(.06, 2.2, x, 1.2, z, 0x50616b, parent); ball(.2, .2, .2, x, 2.35, z, 0xfff2bd, parent);
  }
}

/** A puppy in a police cap. Returns the group with its moving parts in userData. */
export function createOfficer(THREE, make, kit) {
  const g = new THREE.Group(); g.name = 'Officer';
  const { ball, tube, box } = make, fur = 0xd99a5b, cream = 0xfff0d8, blue = 0x2f6fb5, dark = 0x3a2b25;
  for (const x of [-.17, .17]) { tube(.12, .3, x, .18, 0, 0x27598f, g); ball(.15, .09, .2, x, .07, .05, dark, g); }
  ball(.36, .42, .31, 0, .62, 0, blue, g); ball(.2, .24, .1, 0, .66, .25, 0xffd35c, g);
  const head = new THREE.Group(); head.position.set(0, 1.18, 0); g.add(head);
  ball(.42, .38, .38, 0, 0, 0, fur, head); ball(.21, .16, .18, 0, -.1, .32, cream, head); ball(.075, .06, .05, 0, -.03, .5, dark, head);
  for (const x of [-.16, .16]) ball(.055, .075, .04, x, .08, .355, dark, head);
  for (const x of [-1, 1]) { const ear = ball(.11, .27, .17, x * .42, -.04, 0, 0xa96a35, head); ear.rotation.z = x * .3; }
  tube(.37, .17, 0, .33, 0, blue, head); ball(.47, .1, .45, 0, .45, 0, blue, head); box(.44, .05, .26, 0, .27, .4, dark, head); ball(.09, .09, .04, 0, .36, .37, 0xffd35c, head);
  const arms = [-1, 1].map(side => {
    const arm = new THREE.Group(); arm.position.set(side * .33, .84, 0); g.add(arm);
    ball(.1, .25, .1, 0, -.22, 0, blue, arm); ball(.11, .11, .11, 0, -.48, 0, 0xffffff, arm);
    return arm;
  });
  g.userData = { head, arms };
  return g;
}
