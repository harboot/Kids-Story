// The bathroom around the sink. Everything here is scenery that stands still; the
// things that move (rubber duck, brushes, soap, slippers) come from createFriends.
export const GROUND = -3.2, WALL = -2.75, DECK = 1.9;

// Rounded rectangle loops, identical point counts at every height: a hollow
// ceramic shell (sink, bathtub), not intersecting boxes.
function perimeter(w, d, r, z = 0) {
  const points = [], segments = 8;
  for (let corner = 0; corner < 4; corner++) {
    const cx = (corner === 0 || corner === 3 ? 1 : -1) * (w - r);
    const cz = (corner < 2 ? 1 : -1) * (d - r) + z;
    for (let j = 0; j <= segments; j++) {
      const a = (corner + j / segments) * Math.PI / 2;
      points.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]);
    }
  }
  return points;
}
export function shell(THREE, profile, cap = true) {
  const positions = [], indices = [], n = perimeter(1, 1, .2).length;
  for (const [y, w, d, r, z = 0] of profile)
    for (const [x, pz] of perimeter(w, d, r, z)) positions.push(x, y, pz);
  if (cap) {
    const center = positions.length / 3;
    positions.push(0, profile[0][0], profile[0][4] ?? 0);
    for (let j = 0; j < n; j++) indices.push(center, (j + 1) % n, j);
  }
  for (let i = 0; i < profile.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = i*n+j, b = (i+1)*n+j, c = (i+1)*n+(j+1)%n, d = i*n+(j+1)%n;
    indices.push(a,c,b,a,d,c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); geo.setIndex(indices);
  geo.computeVertexNormals(); return geo;
}

// Small modelling helpers on shared unit shapes.
export function createMaker(THREE, kit) {
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 20), sphere = new THREE.SphereGeometry(1, 16, 10);
  const mat = color => typeof color === 'number' ? kit.matte(color) : color;
  function add(geo, color, x, y, z, parent, shadow = true) {
    const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
  }
  return {
    add, cylinder, sphere,
    box(w, h, d, x, y, z, color, parent, shadow) { const m = add(kit.box, color, x, y, z, parent, shadow); m.scale.set(w, h, d); return m; },
    tube(r, h, x, y, z, color, parent) { const m = add(cylinder, color, x, y, z, parent); m.scale.set(r, h, r); return m; },
    ball(rx, ry, rz, x, y, z, color, parent) { const m = add(sphere, color, x, y, z, parent); m.scale.set(rx, ry, rz); return m; },
    ring(r, thick, x, y, z, color, parent, arc = Math.PI * 2) { return add(new THREE.TorusGeometry(r, thick, 8, 28, arc), color, x, y, z, parent); },
    lathe(points, x, y, z, color, parent) { return add(new THREE.LatheGeometry(points.map(p => new THREE.Vector2(...p)), 24), color, x, y, z, parent); },
  };
}

function smile(make, parent, y, z, size = 1) {
  for (const side of [-1, 1]) make.ball(.045 * size, .06 * size, .03 * size, side * .13 * size, y, z, 0x2f4a52, parent);
  make.ring(.075 * size, .018 * size, 0, y - .07 * size, z, 0x2f4a52, parent, Math.PI).rotation.z = Math.PI;
}

export function buildRoom(THREE, make, parent, { ceramic, chrome }) {
  const { box, tube, ball, ring, lathe, add } = make;
  // Floor tiles and a wall that is tiled up to the shelf and painted above it.
  box(76, .2, 36, 0, GROUND - .1, 14, 0xd3e6ee, parent, false);
  for (let x = -36; x <= 36; x += 2) box(.05, .012, 34.6, x, GROUND + .006, 14.6, 0xf4fafc, parent, false);
  for (let z = -1.6; z < 32; z += 2) box(76, .012, .05, 0, GROUND + .004, z, 0xf4fafc, parent, false);
  box(76, 7.9, .2, 0, GROUND + 3.95, WALL - .1, 0xbfe4e1, parent, false);
  box(76, 24, .2, 0, 16.7, WALL - .1, 0xfde6cf, parent, false);
  for (let x = -37; x <= 37; x += 1.5) box(.045, 7.9, .02, x, GROUND + 3.95, WALL, 0xeefaf8, parent, false);
  for (let y = GROUND + 1.5; y < 4.5; y += 1.5) box(76, .045, .02, 0, y, WALL, 0xeefaf8, parent, false);
  box(76, .2, .14, 0, 4.72, WALL, 0x6fb9b4, parent, false);
  box(76, .34, .12, 0, GROUND + .17, WALL, 0xf7fbfa, parent, false);

  // Cabinet under the sink: a door under each faucet.
  box(9.9, 3.1, 4.3, 0, -1.24, .02, 0x78b9b4, parent);
  box(9.3, .42, 3.9, 0, -2.99, 0, 0x428f8a, parent);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 2.42;
    box(2.2, 2.5, .1, x, -1.3, 2.19, 0x9dd3c7, parent);
    box(1.72, 2.0, .05, x, -1.3, 2.25, 0xb4dfd5, parent);
    ball(.1, .1, .1, x + (i % 2 ? -.9 : .9), -.9, 2.33, 0xf7c95c, parent);
  }

  // Counter on the left with drawers, for the big brushing things.
  box(4.5, 4.5, 4.1, -7.62, -.62, -.1, 0x78b9b4, parent);
  box(4.7, .2, 4.5, -7.66, 1.74, -.05, 0xfff3df, parent);
  for (let i = 0; i < 3; i++) {
    box(3.9, 1.22, .1, -7.62, 1 - i * 1.4, 2, 0x9dd3c7, parent);
    ball(.34, .09, .09, -7.62, 1 - i * 1.4, 2.1, 0xf7c95c, parent);
  }
  const top = 1.84;
  // Toothpaste tube with its crimped end, cap and a blue stripe.
  const paste = new THREE.Group(); paste.position.set(-7.1, top + .24, 1.3); paste.rotation.y = .32; parent.add(paste);
  const body = add(new THREE.CylinderGeometry(.27, .3, 1.5, 20), 0xffffff, 0, 0, 0, paste); body.rotation.z = Math.PI / 2; body.scale.z = 1.1;
  const stripe = add(new THREE.CylinderGeometry(.288, .297, .42, 20), 0x4a9fe0, .12, 0, 0, paste); stripe.rotation.z = Math.PI / 2; stripe.scale.z = 1.1;
  box(.14, .5, .72, -.8, .02, 0, 0xe2f0f5, paste);
  const cap = tube(.15, .3, .9, 0, 0, 0xf27776, paste); cap.rotation.z = Math.PI / 2;
  // Rinsing glass, jar of cotton, folded towels, comb.
  lathe([[0, 0], [.34, 0], [.42, .95], [.37, .95], [.3, .1], [0, .1]], -6.05, top, -.9, 0xa7dcf0, parent);
  lathe([[0, 0], [.46, 0], [.52, .2], [.5, .8], [.42, .86], [0, .86]], -7.2, top, -1.5, 0xf6c7d0, parent);
  for (const [x, z] of [[-.2, .1], [.2, .08], [0, -.18], [.02, .1]]) ball(.23, .2, .23, -7.2 + x, top + .92 + (x > 0 && x < .1 ? .14 : 0), -1.5 + z, 0xffffff, parent);
  [0xf2a65a, 0xfff1cf, 0x63bca1].forEach((color, i) => {
    box(1.5, .3, 1.4, -9, top + .16 + i * .32, -1.1, color, parent);
    tube(.15, 1.5, -9, top + .16 + i * .32, -.4, color, parent).rotation.z = Math.PI / 2;
  });
  box(1.3, .1, .16, -8.7, top + .06, 1.2, 0xe28fb0, parent);
  for (let i = 0; i < 9; i++) box(.06, .08, .34, -9.25 + i * .135, top + .06, 1.42, 0xe28fb0, parent);
  // A hand towel on its ring.
  ring(.5, .05, -7.7, 4.02, WALL + .2, chrome, parent);
  box(1.05, 1.3, .14, -7.7, 2.98, WALL + .2, 0xffb35c, parent);
  box(1.06, .16, .15, -7.7, 2.62, WALL + .2, 0xfff1cf, parent);

  // Toilet, lid up, with its paper roll on the wall.
  const wc = new THREE.Group(); wc.position.set(8.5, 0, 0); parent.add(wc);
  box(2.3, 2.5, 1, 0, .1, -2.15, ceramic, wc);
  box(2.45, .2, 1.14, 0, 1.45, -2.13, ceramic, wc);
  tube(.17, .08, 0, 1.58, -2.1, chrome, wc);
  const bowl = lathe([[0, -.72], [.68, -.72], [.55, 0], [.8, .55], [1.08, 1.2], [1.1, 1.5], [.86, 1.5], [.78, 1.15], [.42, .6], [0, .55]], 0, GROUND + .72, -.2, ceramic, wc); bowl.scale.z = 1.3;
  box(1.3, 1.9, 1.2, 0, -2.2, -1.2, ceramic, wc);
  const water = tube(.6, .02, 0, GROUND + 1.55, -.2, 0x7fd6ec, wc); water.scale.z = .78;
  const seat = ring(.95, .13, 0, GROUND + 2.27, -.2, 0x8fcfe0, wc); seat.rotation.x = Math.PI / 2; seat.scale.set(1, 1.3, .7);
  const lid = tube(1.02, .12, 0, -.15, -1.5, 0x8fcfe0, wc); lid.rotation.x = Math.PI / 2 - .12; lid.scale.z = 1.2;
  const roll = tube(.44, .62, 6.25, 1.5, WALL + .55, 0xffffff, parent); roll.rotation.z = Math.PI / 2;
  const core = tube(.14, .64, 6.25, 1.5, WALL + .55, 0xc89b6d, parent); core.rotation.z = Math.PI / 2;
  tube(.05, .95, 6.25, 1.5, WALL + .55, chrome, parent).rotation.z = Math.PI / 2;
  box(.56, .8, .03, 6.25, 1.1, WALL + .99, 0xffffff, parent);
  // A little boat picture above it.
  box(2.1, 1.7, .1, 8.5, 3.35, WALL + .06, 0xf7c95c, parent);
  box(1.8, 1.4, .05, 8.5, 3.35, WALL + .12, 0xcdeefa, parent);
  box(1.8, .4, .03, 8.5, 2.85, WALL + .16, 0x4fb3d8, parent);
  add(new THREE.CylinderGeometry(.42, .26, .24, 4, 1), 0xf27776, 8.5, 3.1, WALL + .17, parent).scale.z = .2;
  add(new THREE.ConeGeometry(.34, .6, 3), 0xffffff, 8.5, 3.56, WALL + .18, parent).scale.z = .15;

  // Shelf and mirror above the faucets: seen in the films and on upright screens.
  box(8.4, .2, 1, 0, 5.35, WALL + .5, 0xfff3df, parent);
  for (const x of [-3.6, 3.6]) box(.18, .5, .7, x, 5.02, WALL + .36, 0xf7c95c, parent);
  const shelf = 5.45, back = WALL + .5;
  for (let i = 0; i < 3; i++) {
    const towel = tube(.32, .85, -3.3 + (i === 2 ? .33 : i * .66), shelf + (i === 2 ? .87 : .32), back, [0xf27776, 0x619de0, 0xf2be52][i], parent);
    towel.rotation.x = Math.PI / 2;
  }
  tube(.34, 1.1, -1.5, shelf + .55, back, 0xa78bd6, parent); tube(.16, .24, -1.5, shelf + 1.2, back, 0xffffff, parent);
  box(.62, .95, .42, -.6, shelf + .48, back, 0x6fcf97, parent); tube(.14, .22, -.6, shelf + 1.06, back, 0xffffff, parent);
  lathe([[0, 0], [.34, 0], [.46, .7], [.38, .7], [0, .6]], .7, shelf, back, 0xf2a65a, parent);
  for (let i = 0; i < 7; i++) {
    const a = i * 2 * Math.PI / 7, leaf = ball(.13, .5, .06, .7 + .24 * Math.cos(a), shelf + 1.05, back + .2 * Math.sin(a), i % 2 ? 0x4fae74 : 0x72c98a, parent);
    leaf.rotation.z = -.5 * Math.cos(a); leaf.rotation.x = .5 * Math.sin(a);
  }
  box(.95, .36, .6, 2, shelf + .19, back, 0xffe08a, parent); box(.8, .34, .55, 2.05, shelf + .54, back, 0xf6a5b8, parent);
  tube(.3, .8, 3.3, shelf + .4, back, 0x63bca1, parent); ball(.3, .16, .3, 3.3, shelf + .82, back, 0xfff3df, parent);
  box(8, 5.3, .16, 0, 9.9, WALL + .08, 0xf7c95c, parent);
  box(7.4, 4.7, .06, 0, 9.9, WALL + .18, 0xd6f1fa, parent);
  for (const [x, w] of [[-1.7, .5], [-.8, .2], [1.9, .34]]) box(w, 3.5, .02, x, 9.9, WALL + .22, 0xf3fcff, parent, false).rotation.z = -.42;
  box(3.4, .2, .3, 0, 13.3, WALL + .2, chrome, parent);
  const glow = new THREE.MeshBasicMaterial({ color: 0xfff6d8 });
  for (const x of [-1.2, 0, 1.2]) add(make.sphere, glow, x, 13.05, WALL + .55, parent, false).scale.setScalar(.34);

  // Left end of the room: bathtub full of foam under a window.
  const tub = new THREE.Group(); tub.position.set(-15.6, GROUND + .3, -.4); parent.add(tub);
  add(shell(THREE, [[.5, 3, 1.1, .6], [2.3, 3.5, 1.6, .7], [2.45, 3.6, 1.7, .7], [2.45, 3.9, 2, .7], [2.25, 3.95, 2.05, .7], [0, 3.3, 1.5, .6]]), ceramic, 0, 0, 0, tub);
  for (const x of [-2.5, 2.5]) for (const z of [-.9, .9]) ball(.3, .34, .3, x, 0, z, 0xf7c95c, tub);
  for (let i = 0; i < 20; i++) ball(.62, .5, .55, -2.9 + (i % 10) * .64, 2.3 + .22 * Math.sin(i * 2.3), (i < 10 ? -.55 : .6) + .2 * Math.cos(i * 1.7), 0xffffff, tub);
  tube(.1, 7, -18.6, 1.9, WALL + .25, chrome, parent); tube(.55, .14, -18.3, 5.3, WALL + 1.2, chrome, parent);
  tube(.08, 1.1, -18.5, 5.4, WALL + .75, chrome, parent).rotation.x = Math.PI / 2;
  box(5, 4.4, .16, -14.8, 7.6, WALL + .08, 0xffffff, parent);
  box(4.4, 3.8, .06, -14.8, 7.6, WALL + .17, 0x9adcf6, parent);
  for (const [x, y, s] of [[-15.6, 8.4, .5], [-15, 8.5, .62], [-14.4, 8.35, .46]]) ball(s, s * .75, .05, x, y, WALL + .22, 0xffffff, parent);
  box(.14, 3.8, .1, -14.8, 7.6, WALL + .24, 0xffffff, parent); box(4.4, .14, .1, -14.8, 7.6, WALL + .24, 0xffffff, parent);
  // Right end: a plant and the door.
  lathe([[0, 0], [.6, 0], [.85, 1.3], [.7, 1.3], [0, 1.15]], 11.6, GROUND, -1.3, 0xf2a65a, parent);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4, tilt = .25 + .05 * i, leaf = ball(.3, 1.25, .1, 11.6 + .75 * tilt * 1.5 * Math.cos(a), GROUND + 2.35, -1.3 + .6 * tilt * Math.sin(a), i % 2 ? 0x4fae74 : 0x72c98a, parent);
    leaf.rotation.z = -tilt * 1.3 * Math.cos(a); leaf.rotation.x = tilt * Math.sin(a);
  }
  box(5, 9.9, .2, 15.8, GROUND + 4.95, WALL + .1, 0xfffaf0, parent); box(4.3, 9.4, .14, 15.8, GROUND + 4.7, WALL + .22, 0xf0a98c, parent);
  for (const y of [-.9, 3.3]) box(3, 3.2, .06, 15.8, y, WALL + .31, 0xf7c0a6, parent);
  ball(.24, .24, .24, 14.1, 1.1, WALL + .5, 0xf7c95c, parent);

  // On the floor: bath mat, step stool and a basket of towels.
  const mat = tube(1, .08, 0, GROUND + .05, 5.1, 0xf6a5b8, parent); mat.scale.set(3.5, .08, 1.75);
  const inner = tube(1, .04, 0, GROUND + .1, 5.1, 0xfff1f3, parent); inner.scale.set(2.9, .04, 1.3);
  box(2.1, .24, 1.3, -4.3, GROUND + 1.2, 7.4, 0xf2be52, parent);
  for (const x of [-5.1, -3.5]) box(.24, 1.1, 1.1, x, GROUND + .55, 7.4, 0xe0a53c, parent);
  box(1.4, .2, .24, -4.3, GROUND + .55, 7.4, 0xe0a53c, parent);
  lathe([[0, 0], [.85, 0], [1.1, 1.3], [.98, 1.3], [.75, .1], [0, .1]], 4.3, GROUND, 7.4, 0xd8a766, parent);
  for (const y of [.45, .9]) { const band = ring(.94 + y * .16, .05, 4.3, GROUND + y, 7.4, 0xb9854a, parent); band.rotation.x = Math.PI / 2; }
  ball(.62, .42, .5, 4, GROUND + 1.3, 7.3, 0x619de0, parent); ball(.5, .4, .55, 4.75, GROUND + 1.28, 7.5, 0xfff1cf, parent);
}

/** The moving things. Each is a group so the scene can hop, tip or float it. */
export function createFriends(THREE, make, scene, { chrome }) {
  const { box, tube, ball, ring, lathe, add } = make;
  const group = (name, x, y, z) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); g.userData.home = { x, y, z }; scene.add(g); return g; };

  const duck = group('Rubber duck', 0, DECK, .8), yellow = 0xffcf3f;
  ball(.52, .36, .44, 0, .33, 0, yellow, duck);
  ball(.2, .2, .14, -.46, .5, 0, yellow, duck).rotation.z = .6;
  for (const side of [-1, 1]) ball(.28, .2, .1, -.08, .4, side * .4, 0xf5b82e, duck);
  ball(.32, .32, .31, .26, .88, 0, yellow, duck);
  ball(.07, .13, .05, .2, 1.21, 0, yellow, duck).rotation.z = .5;
  const beak = ball(.17, .06, .15, .6, .84, 0, 0xf27b35, duck); beak.rotation.z = .1;
  for (const side of [-1, 1]) {
    ball(.055, .075, .05, .47, .97, side * .19, 0x26343a, duck);
    ball(.018, .024, .018, .515, 1, side * .2, 0xffffff, duck);
    ball(.06, .04, .03, .43, .8, side * .25, 0xf79a6b, duck);
  }

  function brush(parent, x, z, tilt, color) {
    const b = new THREE.Group(); b.position.set(x, .12, z); b.rotation.z = tilt; parent.add(b);
    tube(.065, 1.5, 0, .75, 0, color, b); ball(.1, .28, .075, 0, 1.68, 0, color, b);
    box(.15, .42, .16, 0, 1.68, .13, 0xffffff, b); box(.155, .13, .165, 0, 1.68, .13, 0x7fd0ee, b);
  }
  function cup(name, x, y, z, color, size) {
    const g = group(name, x, y, z); g.scale.setScalar(size);
    lathe([[0, 0], [.34, 0], [.4, .85], [.34, .85], [.29, .08], [0, .08]], 0, 0, 0, color, g);
    smile(make, g, .5, .38);
    return g;
  }
  const mug = cup('Toothbrush cup', -2.36, DECK, -1.85, 0x8fd3f0, 1);
  brush(mug, -.08, -.05, .16, 0xf27776); brush(mug, .08, .05, -.15, 0x63bca1);
  const bigMug = cup('Big toothbrush cup', -6.3, 1.84, .35, 0xffd778, 1.25);
  brush(bigMug, -.1, 0, .17, 0x619de0); brush(bigMug, .1, .04, -.14, 0xa78bd6);

  const soap = group('Soap', 0, DECK, -1.9);
  const dish = tube(.5, .1, 0, .06, 0, 0x8ed8c3, soap); dish.scale.z = .36;
  const bar = ball(.4, .19, .27, 0, .27, 0, 0xf6a0b8, soap); bar.rotation.y = .1;
  for (const [x, y, z, r] of [[-.24, .42, .08, .11], [-.1, .47, -.02, .13], [.06, .46, .08, .09]]) ball(r, r, r, x, y, z, 0xffffff, soap);

  const pump = group('Soap bottle', 2.36, DECK, -1.9);
  lathe([[0, 0], [.34, 0], [.38, .12], [.38, .72], [.24, .95], [.13, 1], [0, 1]], 0, 0, 0, 0x7fcfa0, pump);
  tube(.13, .14, 0, 1.06, 0, 0xffffff, pump); tube(.05, .24, 0, 1.22, 0, chrome, pump);
  ball(.17, .07, .14, 0, 1.37, 0, 0xffffff, pump); box(.1, .07, .3, 0, 1.36, .18, 0xffffff, pump);
  smile(make, pump, .5, .375);

  const slippers = [-1, 1].map(side => {
    const g = group('Slipper', .9 + side * .42, GROUND + .14, 5.2); g.rotation.y = side * .1;
    ball(.32, .1, .62, 0, 0, 0, 0x619de0, g); ball(.33, .24, .3, 0, .1, -.25, 0x8fc0f0, g); ball(.08, .06, .08, 0, .34, -.2, 0xffffff, g);
    return g;
  });
  // Shadows are drawn once; what leaves its place must not leave a shadow behind.
  for (const g of [duck, ...slippers]) g.traverse(m => { m.castShadow = false; });
  return { duck, mug, bigMug, soap, pump, slippers, all: [duck, mug, bigMug, soap, pump, ...slippers] };
}
