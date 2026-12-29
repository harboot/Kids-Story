// The racing duck: an original low-poly duck with a helmet on a two-wheeled engine body.
// It looks along +Z, stands on y = 0 and is about 4.5 units tall. Parts that move have a
// name; all others are merged at the end of the build.
import { mergeColoredParts } from '../../core/merge-parts.js';

const TAU = Math.PI * 2;
const add = (a, b, k = 1) => a.map((n, i) => n + b[i] * k);
const sub = (a, b) => a.map((n, i) => n - b[i]);
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => a.map(n => n / (Math.hypot(...a) || 1));
const middle = points => points.reduce((sum, p) => add(sum, p, 1 / points.length), [0, 0, 0]);

const HEAD = [0, 3.29, .05];
const SHELL = [.84, .86, .92]; // helmet radii
const AXLE = Math.cos(Math.PI / 18); // the 18-sided tyre rests on a flat side
const PIPE = [[.78, 1.52, -.44], [1, 1.52, -.47], [1.1, 1.62, -.72], [1.12, 1.92, -1.04]];

// Body: eight-sided rings from the belly to the collar.
const RINGS = [
  { y: .5, w: .46, f: .6, b: -.62, c: .2 },
  { y: .84, w: .8, f: 1, b: -1.08, c: .34 },
  { y: 1.8, w: .8, f: .92, b: -1.08, c: .34 },
  { y: 2, w: .64, f: .72, b: -.86, c: .28 },
  { y: 2.16, w: .44, f: .46, b: -.46, c: .18 },
].map(({ y, w, f, b, c }) => [[w - c, f], [w, f - c], [w, b + c], [w - c, b], [c - w, b], [-w, b + c], [-w, f - c], [c - w, f]].map(([x, z]) => [x, y, z]));
// One colour per side of a level: front chamfer, side, rear chamfer, rear, … , front.
const PANELS = [
  ['steel', 'wine', 'wine', 'wine', 'wine', 'wine', 'steel', 'silver'],
  ['silver', 'red', 'red', 'wine', 'red', 'red', 'silver', 'silver'],
  ['silver', 'red', 'silver', 'red', 'silver', 'red', 'silver', 'red'],
  ['red', 'silver', 'red', 'red', 'red', 'silver', 'red', 'red'],
];

export function createRacingDuck(THREE, { merge = true } = {}) {
  const object = new THREE.Group();
  object.name = 'racing duck';
  const paint = (color, roughness = .7, metalness = 0, extra) => new THREE.MeshStandardMaterial({ color, roughness, metalness, flatShading: true, ...extra });
  const look = {
    white: paint(0xf4efe6), face: paint(0xe9e2d8), eye: paint(0xffffff, .3, 0, { flatShading: false }), black: paint(0x17120f, .25, 0, { flatShading: false }),
    iris: paint(0x5a3216, .4), gleam: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    blue: paint(0x2f63bd, .5), navy: paint(0x26509f, .5), sky: paint(0x7fb2ea, .5), trim: paint(0x3b2a26, .6),
    orange: paint(0xf79a1c, .55), amber: paint(0xe57d12, .55), mouth: paint(0x8c2414),
    red: paint(0xd5281c, .42, .15), wine: paint(0x9b1a18, .45, .15), scarf: paint(0xcf2027, .8, 0),
    silver: paint(0xd3d8df, .34, .7), steel: paint(0x8b929d, .38, .75), dark: paint(0x3f434c, .5, .6), bronze: paint(0xa08a72, .42, .65),
    tyre: paint(0x2c2829, .88), turbine: paint(0x2c58b0, .35, .4), barrel: paint(0x5f7796, .36, .65),
    glow: new THREE.MeshBasicMaterial({ color: 0x59e4ff }),
    feather: paint(0xe4e2e0, .8, 0, { side: THREE.DoubleSide }), tip: paint(0x5b4035, .8, 0, { side: THREE.DoubleSide }),
  };

  const place = (geometry, material, parent = object, at = [0, 0, 0], name = '') => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const group = (parent, at = [0, 0, 0], name = '') => {
    const node = new THREE.Group();
    node.position.set(...at);
    node.name = name;
    parent.add(node);
    return node;
  };
  // Flat faces, each turned away from the point `inside`; without it they are wound alike
  // round a closed body, which is turned the right way out as a whole.
  const solid = (faces, inside) => {
    const out = [];
    let volume = 0;
    for (const face of faces) for (let i = 1; i < face.length - 1; i++) {
      const tri = [face[0], face[i], face[i + 1]], normal = cross(sub(tri[1], tri[0]), sub(tri[2], tri[0]));
      if (Math.hypot(...normal) < 1e-7) continue;
      if (inside && dot(normal, sub(middle(tri), inside)) < 0) tri.reverse();
      volume += dot(tri[0], cross(tri[1], tri[2]));
      out.push(tri);
    }
    if (!inside && volume < 0) for (const tri of out) tri.reverse();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(out.flat(2), 3));
    geometry.computeVertexNormals();
    return geometry;
  };
  // A closed outline of [radius, z] turned round the Z axis.
  const turned = (outline, sides) => {
    const at = ([r, z], k) => [r * Math.cos(k / sides * TAU), r * Math.sin(k / sides * TAU), z], faces = [];
    for (let k = 0; k < sides; k++) outline.forEach((p, i) => {
      const q = outline[(i + 1) % outline.length];
      if (p[0] || q[0]) faces.push([at(p, k), at(q, k), at(q, k + 1), at(p, k + 1)]);
    });
    return solid(faces);
  };
  const disc = (radius, from, to, sides, bevel = .02) => turned([[0, from], [radius, from], [radius, to - bevel], [radius - bevel, to], [0, to]], sides);
  // Rings of points, joined and closed at both ends.
  const loft = rings => {
    const faces = [[...rings[0]].reverse(), rings.at(-1)];
    for (let r = 0; r < rings.length - 1; r++) rings[r].forEach((p, i, ring) => {
      const j = (i + 1) % ring.length;
      faces.push([p, ring[j], rings[r + 1][j], rings[r + 1][i]]);
    });
    return solid(faces);
  };
  const tube = (points, radius, sides = 7, steps = 12, closed = false) =>
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed), steps, radius, sides, closed);
  const ball = new THREE.IcosahedronGeometry(1, 0), smoothBall = new THREE.SphereGeometry(1, 20, 14);
  const rivet = (at, parent = object, size = .028, material = look.steel) => place(ball, material, parent, at).scale.setScalar(size);

  // ── Body: a dark core with a bevelled, riveted plate on every side.
  place(loft(RINGS), look.dark);
  const plate = (corners, material, rivets) => {
    const centre = middle(corners);
    let normal = unit(cross(sub(corners[2], corners[0]), sub(corners[3], corners[1])));
    if (dot(normal, sub(centre, [0, 1.3, -.05])) < 0) normal = normal.map(n => -n);
    const inset = (gap, lift) => corners.map(p => add(add(p, unit(sub(centre, p)), Math.min(gap, .3 * Math.hypot(...sub(centre, p)))), normal, lift));
    const low = inset(.012, -.02), rim = inset(.018, .025), top = inset(.045, .042);
    const band = (a, b) => a.map((p, i) => [p, a[(i + 1) % 4], b[(i + 1) % 4], b[i]]);
    place(solid([top, ...band(low, rim), ...band(rim, top)], add(centre, normal, -.3)), material);
    if (rivets) for (const p of inset(.12, .046)) rivet(p);
  };
  for (let level = 0; level < RINGS.length - 1; level++) for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8, low = RINGS[level], high = RINGS[level + 1];
    plate([low[i], low[j], high[j], high[i]], look[PANELS[level][i]], level > 0 && level < 3);
  }

  // Glowing vent on the front plate.
  const vent = group(object, [0, 1.3, .995]);
  vent.rotation.x = -.089;
  const slab = (bottom, top, height, from, to, slim = 0) => loft([from, to].map((z, k) => {
    const h = height / 2 - slim * k, b = bottom - slim * k, t = top - slim * k;
    return [[-b, -h, z], [b, -h, z], [t, h, z], [-t, h, z]];
  }));
  place(slab(.33, .25, .7, 0, .1, .04), look.silver, vent);
  place(slab(.25, .18, .54, .09, .108), look.dark, vent);
  for (let k = 0; k < 6; k++) {
    const y = -.2 + k * .08, half = .215 - (y + .2) * .13;
    place(slab(half, half - .008, .046, .1, .13), look.glow, vent, [0, y, 0], k === 3 ? 'vent' : '').castShadow = false;
  }
  for (const [x, y] of [[-.28, -.31], [.28, -.31], [-.21, .31], [.21, .31]]) rivet([x, y, .085], vent, .024);

  // Collar with bolts, and the neck.
  const collar = group(object, [0, 2.11, .02]);
  collar.rotation.x = -Math.PI / 2 + .08;
  place(turned([[.4, 0], [.55, 0], [.6, .09], [.52, .2], [.4, .2]], 12), look.bronze, collar);
  for (let k = 0; k < 8; k++) {
    const a = (k + .5) / 8 * TAU;
    rivet([.585 * Math.cos(a), .585 * Math.sin(a), .11], collar, .05, look.dark);
  }
  place(new THREE.CylinderGeometry(.37, .4, .75, 9), look.white, object, [0, 2.42, .03]);

  // A cooling barrel behind the neck, and the white tail.
  const barrel = group(object, [0, 2.08, -.72]);
  barrel.rotation.y = Math.PI / 2;
  place(turned([[0, -.4], [.21, -.4], [.21, .4], [0, .4]], 12), look.barrel, barrel);
  for (const side of [-1, 1]) {
    const cap = group(barrel);
    cap.rotation.y = side < 0 ? Math.PI : 0;
    place(turned([[.15, .36], [.25, .36], [.25, .5], [.2, .54], [.15, .54]], 12), look.dark, cap);
    place(disc(.15, .4, .47, 12), look.turbine, cap);
  }
  for (const [x, height, lean, spread] of [[0, 1, -.75, 0], [-.17, .86, -.62, .16], [.17, .86, -.62, -.16], [-.34, .68, -.5, .34], [.34, .68, -.5, -.34], [-.1, .62, -1.1, .1], [.1, .62, -1.1, -.1]]) {
    const plume = place(new THREE.ConeGeometry(.17, height, 4).translate(0, height / 2, 0), look.white, object, [x, 1.78, -.9]);
    plume.rotation.set(lean, 0, spread);
  }

  // ── Both sides: wheel, axle, fan, gears and exhaust.
  const gear = (radius, teeth, parent, at, name) => {
    const shape = new THREE.Shape(), step = TAU / teeth;
    for (let k = 0; k < teeth; k++) for (const [part, r] of [[-.3, .8], [-.18, 1], [.18, 1], [.3, .8]]) {
      const a = (k + part) * step, x = radius * r * Math.cos(a), y = radius * r * Math.sin(a);
      if (k || part !== -.3) shape.lineTo(x, y); else shape.moveTo(x, y);
    }
    shape.closePath();
    shape.holes.push(new THREE.Path().absarc(0, 0, radius * .42, 0, TAU, true));
    const wheel = group(parent, at, name);
    place(new THREE.ExtrudeGeometry(shape, { depth: .07, bevelEnabled: false, curveSegments: 5 }), look.bronze, wheel);
    place(disc(radius * .24, 0, .1, 6), look.steel, wheel);
    for (let k = 0; k < 3; k++) place(new THREE.BoxGeometry(radius * .9, radius * .16, .05), look.bronze, wheel, [0, 0, .035]).rotation.z = k * Math.PI / 3;
  };
  const flames = [], spinners = [];
  for (const side of [-1, 1]) {
    const outward = (at, name) => { const node = group(object, at, name); node.rotation.y = side * Math.PI / 2; return node; };
    const tag = side < 0 ? 'right' : 'left';

    const axle = outward([side * .8, AXLE, 0]);
    place(disc(.09, -.1, .9, 10), look.steel, axle);
    place(disc(.21, 0, .14, 10, .04), look.dark, axle);
    place(disc(.15, .12, .24, 10, .03), look.steel, axle);
    place(disc(.17, .5, .7, 10, .03), look.bronze, axle);

    const wheel = outward([side * 1.72, AXLE, 0], `${tag} wheel`);
    place(turned([[.72, -.2], [.72, .2], [.9, .26], [1, .17], [1, -.17], [.9, -.26]], 18), look.tyre, wheel);
    place(turned([[.63, -.17], [.63, .17], [.68, .23], [.77, .225], [.77, -.225], [.68, -.23]], 18), look.silver, wheel);
    for (let k = 0; k < 6; k++) {
      const spoke = group(wheel);
      spoke.rotation.z = k / 6 * TAU;
      place(loft([[.12, .1, .07], [.66, .065, .045]].map(([x, h, d]) => [[x, -h, -d], [x, h, -d], [x, h, d], [x, -h, d]])), look.bronze, spoke);
    }
    place(turned([[0, -.2], [.18, -.2], [.23, -.08], [.23, .1], [.18, .2], [0, .2]], 12), look.steel, wheel);
    place(disc(.12, .18, .31, 6, .025), look.silver, wheel);

    const engine = outward([side * .835, 0, 0]);
    const z = back => side * -back; // the engine's own x runs along the body
    const fan = group(engine, [z(.04), 1.56, 0]);
    place(turned([[.24, 0], [.33, 0], [.33, .15], [.29, .2], [.24, .2]], 12), look.silver, fan);
    place(disc(.25, 0, .03, 12), look.dark, fan);
    const rotor = group(fan, [0, 0, .1], `${tag} fan`);
    for (let k = 0; k < 8; k++) {
      const blade = group(rotor);
      blade.rotation.z = k / 8 * TAU;
      place(new THREE.BoxGeometry(.18, .075, .015), look.steel, blade, [.14, 0, 0]).rotation.x = .6;
    }
    place(new THREE.ConeGeometry(.09, .12, 8).rotateX(Math.PI / 2), look.turbine, rotor, [0, 0, .04]);
    for (let k = 0; k < 6; k++) rivet([z(.04) + .31 * Math.cos(k / 6 * TAU), 1.56 + .31 * Math.sin(k / 6 * TAU), .175], engine, .022, look.dark);
    gear(.175, 10, engine, [z(-.5), 1.76, .01], `${tag} upper gear`);
    gear(.175, 10, engine, [z(-.5), 1.28, .01], `${tag} lower gear`);
    spinners.push([rotor, 3.2 * side], [engine.children.at(-2), .8 * side], [engine.children.at(-1), -.8 * side]);

    const path = PIPE.map(([x, y, depth]) => [side * x, y, depth]), direction = unit(sub(path[3], path[2]));
    place(tube(path, .068, 8, 12), look.dark);
    const muzzle = group(object, path[3]);
    muzzle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...direction));
    place(turned([[.06, -.16], [.1, -.16], [.09, -.06], [.145, .16], [.105, .16]], 9), look.bronze, muzzle);
    place(turned([[.06, -.2], [.115, -.2], [.115, -.13], [.06, -.13]], 9), look.steel, muzzle);
    flames.push(createFlame(muzzle, `${tag} flame`));
  }

  // Fire: only the far side of each outer shell is drawn, so the hotter one inside shows from everywhere.
  function createFlame(parent, name) {
    const fire = group(parent, [0, 0, .1], name);
    const shell = (color, size, side) => {
      const material = new THREE.MeshBasicMaterial({ color, side });
      for (const [length, radius, x, y] of [[.95, .15, 0, 0], [.62, .1, .32, .1], [.56, .1, -.26, .24], [.5, .1, .02, -.36]]) {
        const tongue = place(new THREE.ConeGeometry(radius * size, length * size, 5).translate(0, length * size / 2, 0).rotateX(Math.PI / 2), material, fire, [x * .15, y * .15, 0], 'tongue');
        tongue.rotation.set(-y, x, 0);
        tongue.castShadow = tongue.receiveShadow = false;
      }
    };
    shell(0xff7a12, 1, THREE.BackSide);
    shell(0xffc21f, .78, THREE.BackSide);
    shell(0xfff2a8, .5, THREE.FrontSide);
    const spark = new THREE.MeshBasicMaterial({ color: 0xffb21e });
    for (const at of [[.16, .1, .78], [-.17, .02, .92], [.03, -.17, 1.08]]) {
      const bit = place(ball, spark, fire, at, 'spark');
      bit.scale.setScalar(.03);
      bit.castShadow = bit.receiveShadow = false;
    }
    return fire;
  }

  // ── Head: the face, a helmet open at the front, eyes and bill.
  const head = group(object, HEAD);
  place(new THREE.IcosahedronGeometry(1, 2), look.face, head, [0, 0, 0], 'face').scale.set(.76, .8, .84);
  const AROUND = 20, ROWS = 6;
  const bend = n => Math.sign(n) * Math.abs(n) ** .8;
  const edge = k => { // direction of the helmet's edge; 0 is the forehead, half way round the chin
    const t = k / AROUND * TAU, across = 58 * bend(Math.sin(t)), up = (Math.cos(t) > 0 ? 24 : 62) * bend(Math.cos(t));
    const angle = Math.hypot(across, up), a = angle * Math.PI / 180;
    return [Math.sin(a) * across / angle, Math.sin(a) * up / angle, Math.cos(a)];
  };
  const crown = unit([0, .12, -1]);
  const shell = (k, row) => {
    const from = edge(k), angle = Math.acos(dot(from, crown)), t = row / ROWS;
    return from.map((n, i) => SHELL[i] * (n * Math.sin((1 - t) * angle) + crown[i] * Math.sin(t * angle)) / Math.sin(angle));
  };
  const patches = { sky: [], blue: [], navy: [], trim: [] };
  for (let k = 0; k < AROUND; k++) for (let row = 0; row < ROWS; row++) {
    const fromTop = Math.min(k, AROUND - 1 - k), color = fromTop < 2 ? 'sky' : fromTop > 7 && row < 2 ? 'trim' : (fromTop + row) % 3 ? 'blue' : 'navy';
    patches[color].push([shell(k, row), shell(k + 1, row), shell(k + 1, row + 1), shell(k, row + 1)]);
  }
  for (const [color, faces] of Object.entries(patches)) place(solid(faces, [0, 0, 0]), look[color], head, [0, 0, 0], color === 'sky' ? 'helmet' : '');
  place(tube(Array.from({ length: AROUND }, (_, k) => shell(k, 0)), .075, 5, 40, true), look.trim, head);

  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'right' : 'left', centre = [side * .3, 0, .62], gaze = unit([-side * .12, -.04, 1]);
    place(smoothBall, look.eye, head, centre, `${tag} eye`).scale.setScalar(.25);
    const front = group(head, centre);
    front.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...gaze));
    for (const [material, radius, depth, at, name] of [[look.iris, .125, .03, [0, 0, .225], ''], [look.black, .098, .03, [0, 0, .239], `${tag} pupil`], [look.gleam, .032, .015, [.035, .045, .262], '']])
      place(smoothBall, material, front, at, name).scale.set(radius, radius, depth);
    // A cross lid and brow: low beside the bill, high at the side.
    place(new THREE.SphereGeometry(.282, 10, 4, 0, TAU, 0, 1.12), look.face, head, centre).rotation.z = side * .42;
    const brow = place(loft([[-.27, .06, .07], [.0, .085, .1], [.27, .05, .06]].map(([x, h, d]) => [[x, -h, -d], [x, h, -d], [x, h, d], [x, -h, d * .7]])), look.white, head, [side * .31, .25, .79]);
    brow.rotation.set(0, side * .32, side * .42, 'YXZ');
  }

  // Bill: a high ridge between the eyes that flattens into a broad tip.
  const bill = group(head, [0, -.13, .1]);
  bill.rotation.x = .13;
  const slice = ([z, half, top, rim, bottom]) => [[0, top, z], [half * .5, top - (top - rim) * .3, z], [half, rim, z], [half * .7, bottom, z], [-half * .7, bottom, z], [-half, rim, z], [-half * .5, top - (top - rim) * .3, z]];
  place(loft([[.5, .42, .14, -.22, -.3], [.76, .43, .04, -.23, -.3], [1.04, .38, -.11, -.26, -.31], [1.32, .44, -.16, -.25, -.31], [1.54, .43, -.16, -.23, -.29], [1.68, .26, -.18, -.23, -.28]].map(slice)), look.orange, bill, [0, 0, 0], 'bill');
  place(loft([[.5, .37, -.28, -.31, -.34], [1.3, .37, -.29, -.32, -.35], [1.52, .3, -.28, -.3, -.33]].map(slice)), look.mouth, bill);
  place(loft([[.5, .38, -.33, -.39, -.47], [1, .35, -.34, -.39, -.45], [1.32, .38, -.34, -.38, -.42], [1.55, .24, -.33, -.36, -.39]].map(slice)), look.amber, bill);
  for (const side of [-1, 1]) {
    const nostril = place(ball, look.mouth, bill, [side * .12, -.08, .92]);
    nostril.scale.set(.026, .02, .055);
    nostril.rotation.x = .5;
  }

  // The feather on the helmet.
  const feather = group(head, [0, .8, -.2]);
  feather.rotation.set(-.85, .9, 0, 'XYZ');
  place(new THREE.CylinderGeometry(.012, .02, .62, 5), look.tip, feather, [0, .31, 0]);
  const sheet = (corners, material) => { const geometry = solid([corners], [0, 0, -9]); place(geometry, material, feather); };
  for (const side of [-1, 1]) {
    sheet([[0, .2, .01], [side * .13, .3, -.04], [side * .16, .56, -.05], [0, .62, .01]], look.feather);
    sheet([[0, .6, .012], [side * .16, .56, -.05], [side * .12, .84, -.03], [0, .92, .012]], look.tip);
  }

  // ── Scarf: a knot behind the neck and two long ends in the wind.
  place(ball, look.scarf, object, [0, 2.56, -.42], 'knot').scale.set(.17, .13, .12);
  const STATIONS = 9;
  const ribbon = ({ x, out, rise, length, phase }) => {
    const position = new THREE.BufferAttribute(new Float32Array(STATIONS * 12), 3), index = [];
    for (let i = 0; i < STATIONS - 1; i++) for (let k = 0; k < 4; k++) {
      const a = i * 4 + k, b = i * 4 + (k + 1) % 4;
      index.push(a, b, a + 4, b, b + 4, a + 4);
    }
    const last = (STATIONS - 1) * 4;
    index.push(0, 2, 1, 0, 3, 2, last, last + 1, last + 2, last, last + 2, last + 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', position);
    geometry.setIndex(index);
    const flutter = time => {
      for (let i = 0; i < STATIONS; i++) {
        const u = i / (STATIONS - 1), loose = Math.min(1, u * 2.5), wave = time * 2.4 - u * 7 + phase, fold = i % 2 ? 1 : -1;
        const middleX = x + out * u + loose * (.07 * fold + .09 * Math.sin(wave));
        const y = 2.56 + rise * u ** .85 + loose * (.085 * fold + .06 * Math.sin(wave + 1)), depth = -.44 - length * u;
        const half = .09 + .1 * Math.min(1, u * 3), thick = .022, lean = .06 * fold * loose;
        // Counter-clockwise as seen from behind, where the scarf ends.
        position.setXYZ(i * 4, middleX - thick - lean, y - half, depth);
        position.setXYZ(i * 4 + 1, middleX - thick + lean, y + half, depth);
        position.setXYZ(i * 4 + 2, middleX + thick + lean, y + half, depth);
        position.setXYZ(i * 4 + 3, middleX + thick - lean, y - half, depth);
      }
      position.needsUpdate = true;
    };
    flutter(0);
    geometry.computeVertexNormals();
    place(geometry, look.scarf, object, [0, 0, 0], 'scarf').frustumCulled = false;
    return flutter;
  };
  const ribbons = [ribbon({ x: -.08, out: -.22, rise: .95, length: 2, phase: 0 }), ribbon({ x: .08, out: .2, rise: .5, length: 2.5, phase: 2 })];

  if (merge) mergeColoredParts(THREE, object);

  return {
    object,
    /** Scarf, fire, fans and gears; the duck itself stands still. */
    update(time) {
      for (const flutter of ribbons) flutter(time);
      for (const [node, speed] of spinners) node.rotation.z = time * speed;
      flames.forEach((fire, i) => {
        const t = time * 9 + i * 2;
        fire.scale.set(1 + .1 * Math.sin(t * 1.3), 1 + .1 * Math.sin(t * 1.7 + 1), 1 + .14 * Math.sin(t) + .07 * Math.sin(t * 2.3));
      });
    },
  };
}
