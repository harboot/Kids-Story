import { addGroup } from '../../core/geometry.js';

function shell(THREE, vertices, indices) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** What a camera and a plant keep clear of round a house, before its scale. */
export const GADANG = Object.freeze({ side: 3.75, back: 2.1, front: 2.65, top: 5.95 });
export const GRANARY = Object.freeze({ side: 1.55, back: 1.45, front: 2.1, top: 4.8 });

const smoothPeak = u => Math.abs(u) ** 3.4;

/**
 * A rumah gadang (or, with `granary`, its rice barn, the rangkiang): a stilt house with
 * carved walls on all four sides and a saddle roof whose horns (gonjong) end in gold
 * spires. No two faces share a plane: every layer on a wall stands out by its own depth.
 */
export function createGadang(THREE, scene, kit, x, z, scale = 1, granary = false) {
  const root = addGroup(THREE, scene, granary ? 'Rangkiang' : 'Rumah gadang', x, 0, z);
  root.scale.setScalar(scale);
  const { mesh, matte, box, facet } = kit;
  const width = granary ? 2.15 : 5.95, depth = granary ? 1.85 : 2.85;
  const floor = granary ? 1.07 : .69, wall = granary ? 1.04 : 1.92, eave = floor + wall;
  const timber = matte(0x5a3427), panel = matte(0xa8452f), deep = matte(0x7f3326), gold = matte(0xe0a748);
  const dark = matte(0x33272a), cream = matte(0xf0d49a), green = matte(0x3f7d5c), stone = matte(0x99907f), tread = matte(0x9a6a48);
  // Posts on flat stones, a floor that stands out past the walls, and the walls on top of it.
  const across = granary ? [-.42, .42] : [-.46, -.23, 0, .23, .46], posts = granary ? [-.4, .4] : [-.42, 0, .42];
  for (const px of across) for (const pz of posts) {
    mesh(box, timber, width * px, floor / 2 - .05, pz * depth, .17, floor - .1, .17, root);
    mesh(facet, stone, width * px, .04, pz * depth, .2, .1, .2, root);
  }
  mesh(box, timber, 0, floor - .08, 0, width + .2, .16, depth + .2, root);
  mesh(box, gold, 0, floor - .07, 0, width + .25, .05, depth + .25, root);
  mesh(box, panel, 0, floor + wall / 2, 0, width, wall, depth, root);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(box, timber, sx * width / 2, floor + wall / 2 - .015, sz * depth / 2, .2, wall - .03, .2, root);

  // Places a part on a wall: `a` along it, `out` how far its middle stands out.
  const faces = [
    { half: width / 2, turn: 0, at: (a, out) => [a, depth / 2 + out], front: true },
    { half: width / 2, turn: Math.PI, at: (a, out) => [-a, -depth / 2 - out] },
    { half: depth / 2, turn: Math.PI / 2, at: (a, out) => [width / 2 + out, -a] },
    { half: depth / 2, turn: -Math.PI / 2, at: (a, out) => [-width / 2 - out, a] },
  ];
  for (const { half, turn, at, front } of faces) {
    const put = (material, a, y, out, w, h, d, tilt = 0) => {
      const [px, pz] = at(a, out);
      const part = mesh(box, material, px, y, pz, w, h, d, root);
      part.rotation.set(0, turn, tilt);
      return part;
    };
    const diamond = (a, y, size, outer, inner) => {
      put(outer, a, y, .075, size, size, .03, Math.PI / 4);
      put(inner, a, y, .09, size * .5, size * .5, .03, Math.PI / 4);
    };
    const doorway = front ? (granary ? .42 : .66) : 0, room = half - .16;
    // Carved bands along the foot and the top of the wall.
    for (const y of [floor + .15, eave - .17]) {
      put(timber, 0, y, .025, half * 2 - .1, .26, .07);
      for (const edge of [-.108, .108]) put(gold, 0, y + edge, .035, half * 2 - .14, .028, .07);
      const count = Math.floor(room / .235);
      for (let i = -count; i <= count; i++) if (Math.abs(i * .235) > doorway) diamond(i * .235, y, .115, i % 2 ? gold : cream, i % 2 ? green : panel);
    }
    const middle = floor + wall / 2 + .01;
    if (granary) {
      if (!front) diamond(0, middle, .3, gold, green);
      continue;
    }
    // Windows between carved fields, with slim pillars; the narrow walls have one window.
    const windows = half > 2 ? [-2.12, -1.18, 1.18, 2.12] : [0];
    for (const a of half > 2 ? [-1.65, 1.65, ...(front ? [] : [-.71, .71])] : [-.72, .72]) put(timber, a, middle, .02, .1, wall - .5, .07);
    if (half > 2 && !front) for (const a of [-.32, .32]) {
      put(deep, a, middle, .02, .5, .92, .05);
      for (const y of [-.28, 0, .28]) diamond(a, middle + y, .16, y ? gold : cream, y ? green : panel);
    }
    for (const a of windows) {
      put(gold, a, middle + .04, .03, .7, .94, .08);
      put(dark, a, middle + .04, .05, .54, .78, .08);
      put(timber, a, middle + .04, .065, .05, .76, .08);
      put(timber, a, middle + .04, .065, .52, .045, .072);
      put(timber, a, middle - .46, .08, .8, .07, .16);
      for (const side of [-1, 1]) put(green, a + side * .41, middle + .04, .055, .12, .86, .09);
      put(cream, a, middle + .56, .04, .5, .05, .08);
    }
  }

  // The door, its carved frame and the stairs.
  const face = depth / 2, doorWidth = granary ? .6 : .89, doorHeight = wall * .93;
  const door = mesh(box, timber, 0, floor + doorHeight / 2, face + .05, doorWidth, doorHeight, .13, root);
  door.name = granary ? 'Granary door' : 'House entrance';
  for (const side of [-1, 1]) {
    mesh(box, gold, side * (doorWidth / 2 + .04), floor + doorHeight / 2, face + .06, .09, doorHeight, .17, root);
    mesh(box, tread, side * doorWidth * .235, floor + doorHeight * .5, face + .075, doorWidth * .36, doorHeight * .78, .11, root);
  }
  mesh(box, gold, 0, floor + .04, face + .075, .03, .05, .13, root);
  for (let i = 0; i < 5; i++) {
    const top = floor * (5 - i) / 5 - .05;
    mesh(box, timber, 0, top / 2, face + .22 + i * .18, .82, top, .19, root);
    mesh(box, tread, 0, top + .01, face + .23 + i * .18, .96, .055, .2, root);
  }
  for (const side of [-1, 1]) {
    for (const step of [0, 4]) mesh(box, timber, side * .52, floor * (5 - step) / 5 + .2, face + .24 + step * .18, .07, .56, .07, root);
    const run = .72, fall = floor * .8;
    mesh(box, gold, side * .52, floor * .6 + .46, face + .6, .06, .06, Math.hypot(run, fall) + .12, root).rotation.x = Math.atan2(fall, run);
  }

  // The roof: a long saddle and a raised one over the middle, in dark palm fibre.
  const thatch = new THREE.MeshLambertMaterial({ color: 0x4a3d3c, side: THREE.DoubleSide, flatShading: true });
  const singok = new THREE.MeshLambertMaterial({ color: 0x9c3e2b, side: THREE.DoubleSide, flatShading: true });
  const bays = granary ? [{ half: 1.42, lift: 0, horn: 1.3 }] : [{ half: 3.55, lift: 0, horn: 1.42 }, { half: 2.1, lift: .42, horn: 1.3 }];
  const over = depth / 2 + .44;
  for (const { half, lift, horn } of bays) {
    const spot = (u, v, raise = 0) => {
      const rise = smoothPeak(u), taper = Math.max(0, (Math.abs(u) - .81) / .19);
      return new THREE.Vector3(u * half, eave + .89 + lift + horn * rise - (.86 - .64 * rise) * Math.abs(v) ** .7 + raise, v * over * (1 - .94 * taper ** 1.35));
    };
    const vertices = [], indices = [], rows = 24, cols = 8;
    for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
      vertices.push(...spot(2 * i / rows - 1, 2 * j / cols - 1).toArray());
      if (i < rows && j < cols) {
        const k = i * (cols + 1) + j;
        indices.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1);
      }
    }
    mesh(shell(THREE, vertices, indices), thatch, 0, 0, 0, 1, 1, 1, root);
    const line = (v, radius, material, raise) => {
      const points = Array.from({ length: 21 }, (_, i) => spot(i / 10 - 1, v, raise));
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 24, radius, 4, false), material, 0, 0, 0, 1, 1, 1, root);
    };
    line(0, .05, timber, .02);
    for (const side of [-1, 1]) {
      line(side, .034, gold, 0);
      line(side * .4, .02, dark, .012);
      line(side * .72, .02, dark, .012);
      // Horn tips: a slender spire with a gold ball.
      const tip = spot(side, 0);
      mesh(new THREE.ConeGeometry(.05, .4, 6), gold, tip.x, tip.y + .17, 0, 1, 1, 1, root).rotation.z = -side * .3;
      mesh(facet, cream, tip.x + side * .01, tip.y + .05, 0, .07, .07, .07, root);
    }
    // The carved gable (singok) closes both ends of the long roof above the wall.
    if (!lift) for (const side of [-1, 1]) {
      const u = side * (width / 2 + .012) / half, profile = [];
      for (let k = 0; k <= 8; k++) profile.push(spot(u, .82 * (k / 4 - 1), -.02));
      const shape = [], links = [];
      profile.forEach((point, k) => {
        shape.push(point.x, eave - .01, point.z, ...point.toArray());
        if (k < 8) links.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      });
      mesh(shell(THREE, shape, links), singok, 0, 0, 0, 1, 1, 1, root);
      for (const [y, size] of [[.3, .24], [.62, .16]]) {
        const jewel = mesh(box, gold, side * (width / 2 + .03), eave + y, 0, size, size, .04, root);
        jewel.rotation.set(0, side * Math.PI / 2, Math.PI / 4);
        const heart = mesh(box, green, side * (width / 2 + .045), eave + y, 0, size * .5, size * .5, .04, root);
        heart.rotation.set(0, side * Math.PI / 2, Math.PI / 4);
      }
    }
  }
  return root;
}

export function createBoat(THREE, scene, kit) {
  const boat = addGroup(THREE, scene, 'Malin’s wooden sailing boat');
  const hullRoot = addGroup(THREE, boat, 'Planked hull');
  hullRoot.scale.set(1.19, 1, 1.21);
  const { mesh, matte, box } = kit;
  const vertices = [], faces = [];
  const count = 18, levels = 4;
  for (let i = 0; i <= count; i++) {
    const u = i / count * 2 - 1, width = .67 * (1 - .95 * Math.abs(u) ** 2.2);
    for (let j = 0; j <= levels * 2; j++) {
      const v = j / levels - 1;
      vertices.push(2.36 * u, -.32 + .62 * Math.abs(v) ** 1.7 + .34 * Math.abs(u) ** 4, v * width);
      if (i < count && j < levels * 2) {
        const k = i * (levels * 2 + 1) + j;
        faces.push(k, k + levels * 2 + 1, k + 1, k + 1, k + levels * 2 + 1, k + levels * 2 + 2);
      }
    }
  }
  const hull = new THREE.MeshLambertMaterial({ color: 0x935034, side: THREE.DoubleSide, flatShading: true });
  mesh(shell(THREE, vertices, faces), hull, 0, 0, 0, 1, 1, 1, hullRoot);
  for (let i = -4; i <= 4; i++) {
    const x = i * .42, w = 1.25 * (1 - .95 * Math.abs(x / 2.36) ** 2.2);
    mesh(box, matte(0xb78956), x, .27, 0, .419, .075, w, hullRoot);
  }
  for (const side of [-1, 1]) {
    for (const [lower, color, thickness] of [[0, 0x396d62, .048], [.105, 0xe4bc74, .024], [.22, 0x693928, .028]]) {
      const line = new THREE.CatmullRomCurve3(Array.from({ length: 19 }, (_, i) => {
        const u = i / 9 - 1;
        const width = (.67 - lower * .25) * (1 - .95 * Math.abs(u) ** 2.2);
        return new THREE.Vector3(2.36 * u, .314 - lower + .34 * Math.abs(u) ** 4, side * width);
      }));
      mesh(new THREE.TubeGeometry(line, 24, thickness, 5, false), matte(color), 0, 0, 0, 1, 1, 1, hullRoot);
    }
    for (const x of [-1.35, -.83, -.32, .24, .78, 1.35]) {
      const width = .67 * (1 - .95 * Math.abs(x / 2.36) ** 2.2);
      mesh(box, matte(0x6c4935), x, .35, side * width * .88, .047, .23, .048, hullRoot).rotation.x = side * .18;
    }
  }
  for (const x of [-1.12, .04, 1.28]) {
    mesh(box, matte(0xd4a66e), x, .381, 0, .192, .075, x > 1 ? 1.01 : 1.23, hullRoot);
  }
  const rope = matte(0xbda376);
  for (const x of [-2.46, 2.58]) {
    const stay = new THREE.LineCurve3(new THREE.Vector3(.53, 2.86, 0), new THREE.Vector3(x, .49, 0));
    mesh(new THREE.TubeGeometry(stay, 1, .012, 5), rope, 0, 0, 0, 1, 1, 1, boat);
  }
  const coil = mesh(new THREE.TorusGeometry(.157, .044, 5, 14), rope, 1.94, .37, 0, 1, 1, 1, boat);
  coil.rotation.x = Math.PI / 2;
  for (const x of [-2.68, 2.68]) {
    mesh(box, matte(0x483629), x, .42, 0, .086, .61, .145, boat).rotation.z = -Math.sign(x) * .24;
  }
  mesh(new THREE.CylinderGeometry(.044, .067, 2.72, 8), matte(0x745039), .53, 1.63, 0, 1, 1, 1, boat);
  const sail = addGroup(THREE, boat, 'Woven sail', .53, 2.82, 0);
  const cloth = new THREE.MeshLambertMaterial({ color: 0xf3d8a3, side: THREE.DoubleSide, flatShading: true });
  const canvas = shell(THREE, [.25,.01,0, -2.04,-1.87,.02, -.06,-1.97,0, -.86,-1.28,.39, -.2,-.89,.22], [0,1,3,0,3,4,0,4,2,1,2,3,3,2,4]);
  mesh(canvas, cloth, 0, 0, 0, 1, 1, 1, sail);
  const spar = new THREE.LineCurve3(new THREE.Vector3(.25, .01, 0), new THREE.Vector3(-2.04, -1.87, .02));
  mesh(new THREE.TubeGeometry(spar, 1, .026, 6), matte(0x836247), 0, 0, 0, 1, 1, 1, sail);
  return { boat, sail };
}
