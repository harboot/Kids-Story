import { addGroup } from '../../core/geometry.js';
import { createPainter } from './painted.js';
import { addFurniture, addRoomDecor, puffed } from './room-things.js';
import { addRoomView } from './room-view.js';

// The round room at the top of the tower (scenes 5 and 6), drawn larger than the
// tower's outside so a camera can stand inside it and turn in place: a ring of stone
// wall blocks with one window (facing -z, toward the camera's start), a plank floor,
// a rug, a beamed ceiling, a bed, a spinning wheel, a bookshelf, a little table with
// a candle, a chest, a framed mirror, a tapestry, hanging plants, dried flowers, wall
// candles, a basket of yarn, and a peg beside the window where Rapunzel's silk ladder
// hangs at the height of her hands. Outside the window: the forest at night or by day.
export const ROOM = Object.freeze({
  radius: 4.2, height: 3.6, window: { width: 1.5, sill: .9, top: 2.5 },
  bed: { x: 2.7, z: .9, yaw: -Math.PI / 2 },
  wheel: { x: -2.6, z: -1.6, yaw: .9 },
  shelf: { angle: -2.1 }, table: { x: -2.6, z: 1.6 }, chest: { x: 1.2, z: 3.2 },
  // Beside the window (to its right seen from inside), so she weaves within reach.
  peg: { x: 1.55, z: -3.63 },
  basket: { x: -1.75, z: -2.65 },
  // Rapunzel's easel by the wall between the table and the tapestry.
  easel: { x: -2.27, z: 2.62 },
});
const R = ROOM;

/** The height the camera must clear at (x, z): the walls, bed and furniture. */
export function roomGround(x, z) {
  if (Math.hypot(x, z) > R.radius - .45) return R.height + 2;
  if (Math.abs(x - R.bed.x) < 1.3 && Math.abs(z - R.bed.z) < 1.6) return .9;
  if (Math.hypot(x - R.wheel.x, z - R.wheel.z) < .9) return 1.3;
  if (Math.hypot(x - R.table.x, z - R.table.z) < .7) return 1.1;
  if (Math.hypot(x - R.easel.x, z - R.easel.z) < .5) return 1.6;
  return .05;
}

/** Shades of one colour, picked by a number, so stones and boards do not all look the same. */
const shades = (hex, spread) => n => {
  const k = 1 + spread * (((n * 7919) % 17) / 8 - 1), part = shift => Math.max(0, Math.min(255, Math.round(((hex >> shift) & 255) * k)));
  return (part(16) << 16) | (part(8) << 8) | part(0);
};

export function createTowerRoom(THREE, scene, kit, { day = false } = {}) {
  const { mesh, matte, box, round } = kit;
  const room = addGroup(THREE, scene, 'Tower room'), w = R.window, half = w.width / 2, TAU = Math.PI * 2;
  const stone = shades(day ? 0xdcc8a8 : 0xa89a8c, .09), mortar = day ? 0xb59f80 : 0x7d7268;
  // The wall: courses of rounded stones of uneven width on mortar, open at the window (-z).
  const shell = createPainter(THREE), block = puffed(THREE, .1), courses = [0, .46, w.sill, 1.3, 1.7, 2.1, 2.56, 3.08, R.height], gap = .25;
  courses.slice(1).forEach((top, row) => {
    const low = courses[row], open = low >= w.sill && top <= 2.56;
    const from = open ? Math.PI + gap : Math.PI + row * .37, length = open ? TAU - gap * 2 : TAU;
    shell.add(new THREE.CylinderGeometry(R.radius - .1, R.radius - .1, top - low, 40, 1, true, from, length), mortar, { at: [0, (low + top) / 2, 0] });
    const count = 24 - (row % 2), widths = Array.from({ length: count }, (_, i) => 1 + .32 * Math.sin(i * 2.7 + row * 1.9));
    const total = widths.reduce((sum, value) => sum + value, 0);
    let a = from;
    widths.forEach((value, i) => {
      const arc = length * value / total, mid = a + arc / 2, r = R.radius + .012 * Math.sin(i * 5 + row * 3);
      shell.add(block, stone(i * 3 + row * 11), { at: [Math.sin(mid) * r, (low + top) / 2, Math.cos(mid) * r], turn: [0, mid + Math.PI, 0], scale: [arc * R.radius - .035, top - low - .035, .3] });
      a += arc;
    });
  });
  // The window: an arch of wedge stones and jamb stones in a deep opening, and a worn sill.
  const spring = w.top - half, face = -R.radius + .27, arch = new THREE.Shape();
  arch.moveTo(-1.12, w.sill - .02); arch.lineTo(1.12, w.sill - .02); arch.lineTo(1.12, 2.6); arch.lineTo(-1.12, 2.6); arch.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-half, w.sill - .02); hole.lineTo(-half, spring); hole.absarc(0, spring, half, Math.PI, 0, true); hole.lineTo(half, w.sill - .02); hole.closePath();
  arch.holes.push(hole);
  shell.add(new THREE.ExtrudeGeometry(arch, { depth: .55, bevelEnabled: false, curveSegments: 14 }), mortar, { at: [0, 0, face - .55] });
  for (let i = 0; i < 9; i++) {
    const a = (i + .5) / 9 * Math.PI;
    shell.add(block, i === 4 ? (day ? 0xeadbc0 : 0xbcae9e) : stone(i + 5), { at: [Math.cos(a) * (half + .14), spring + Math.sin(a) * (half + .14), face], turn: [0, 0, a - Math.PI / 2], scale: [.3, i === 4 ? .36 : .28, .12] });
  }
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) shell.add(block, stone(i * 5 + side), { at: [side * (half + (i % 2 ? .17 : .13)), w.sill + .15 + i * .29, face], scale: [i % 2 ? .34 : .26, .27, .12] });
  const slab = day ? 0xc2b196 : 0x8f857a;
  shell.add(block, slab, { at: [0, w.sill - .05, -R.radius + .1], turn: [-Math.PI / 2, 0, 0], scale: [w.width + .5, .82, .12] });
  for (const side of [-1, 1]) shell.add(block, slab, { at: [side * .62, w.sill - .2, -R.radius + .3], scale: [.18, .2, .34] });
  // The floor: boards of uneven length over the joists, and a woven rug with a fringe.
  const board = shades(day ? 0x9a7650 : 0x7e6044, .1), plank = .38;
  shell.add(new THREE.CircleGeometry(R.radius, 32), 0x3c2c22, { at: [0, -.035, 0], turn: [-Math.PI / 2, 0, 0] });
  for (let i = -11; i <= 11; i++) {
    const x = i * plank, reach = Math.sqrt(Math.max(.4, R.radius ** 2 - x * x)), joints = [-reach, -reach * .3 + .9 * Math.sin(i * 2.1), reach * .5 + .5 * Math.sin(i * 3.7), reach];
    if (Math.abs(x) > R.radius) continue;
    for (let k = 0; k < 3; k++) {
      const a = Math.min(joints[k], reach), b = Math.min(joints[k + 1], reach);
      if (b - a < .1) continue;
      shell.add(box, board(i * 5 + k * 3 + 60), { at: [x, -.05, (a + b) / 2], scale: [plank - .018, .1, b - a - .015] });
      for (const z of [a + .08, b - .08]) for (const dx of [-.11, .11]) shell.add(box, 0x4a382c, { at: [x + dx, .001, z], scale: [.02, .004, .02] });
    }
  }
  const rug = day ? [0xb8584a, 0xf0dfb4, 0x6f9a8a, 0xe8c47a, 0x6f9a8a, 0xf0dfb4, 0xb8584a] : [0x94483f, 0xd2bd92, 0x587a70, 0xc09a58, 0x587a70, 0xd2bd92, 0x94483f];
  [1.6, 1.42, 1.36, 1.02, .78, .44, .34].forEach((r, i, all) => {
    shell.add(new THREE.RingGeometry(all[i + 1] ?? 0, r, 48), rug[i], { at: [0, .014, 0], turn: [-Math.PI / 2, 0, 0] });
  });
  const petal = new THREE.CircleGeometry(1, 8);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, s = Math.sin(a), c = Math.cos(a);
    shell.add(petal, i % 2 ? rug[0] : rug[3], { at: [s * 1.19, .018, c * 1.19], turn: [-Math.PI / 2, a, 0], scale: [.07, .13, 1] });
    if (i % 2) shell.add(petal, rug[1], { at: [s * .6, .018, c * .6], turn: [-Math.PI / 2, a, 0], scale: [.06, .11, 1] });
  }
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * TAU;
    shell.add(box, rug[1], { at: [Math.sin(a) * 1.65, .008, Math.cos(a) * 1.65], turn: [0, a + .15 * Math.sin(i * 3), 0], scale: [.022, .012, .13] });
  }
  // The roof from inside: boards up to the point, rafters on a wall plate, a carved boss.
  const roof = shades(day ? 0x8a6e54 : 0x594738, .1), rafter = day ? 0x6a4e3a : 0x4a372c, rise = 2.2;
  for (let i = 0; i < 40; i++) shell.add(new THREE.ConeGeometry(R.radius + .1, rise, 1, 1, true, i / 40 * TAU, TAU / 40 + .002), roof(i * 3), { at: [0, R.height + rise / 2, 0] });
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) / 8 * TAU;
    shell.add(box, rafter, { at: [Math.sin(a) * 2.1, R.height + 1.04, Math.cos(a) * 2.1], turn: [Math.atan2(rise, R.radius), a, 0], scale: [.15, .17, 4.7] });
    shell.add(box, rafter, { at: [Math.sin(a) * 3.86, R.height - .2, Math.cos(a) * 3.86], turn: [-.7, a, 0], scale: [.13, .62, .13] });
  }
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU;
    shell.add(box, rafter, { at: [Math.sin(a) * (R.radius - .14), R.height + .02, Math.cos(a) * (R.radius - .14)], turn: [0, a, 0], scale: [1.1, .16, .2] });
  }
  shell.add(new THREE.SphereGeometry(1, 10, 7), day ? 0xc8a05a : 0xa8803f, { at: [0, R.height + 1.86, 0], scale: [.24, .2, .24] });
  shell.mesh('Room walls', room, { side: THREE.DoubleSide });

  // Linen curtains in folds on a rod, tied back to the stones; they stir in the breeze.
  const curtains = [-1, 1].map(side => {
    const curtain = addGroup(THREE, scene, 'Curtain', side * 1.02, 2.72, -R.radius + .44), sheet = new THREE.PlaneGeometry(1, 1, 22, 14), at = sheet.attributes.position;
    for (let i = 0; i < at.count; i++) {
      const u = at.getX(i) + .5, v = .5 - at.getY(i), y = -2.1 * v;
      const wide = .54 - .36 * Math.exp(-(((v - .6) / .17) ** 2));
      at.setXYZ(i, side * (u * wide - .1 + .1 * Math.exp(-(((v - .6) / .2) ** 2)) * 2), y, .035 * Math.sin(u * 27) * (.6 + .4 * Math.cos(v * 3)));
    }
    sheet.computeVertexNormals();
    const cloth = createPainter(THREE), plain = day ? 0xe09a84 : 0xa04e5c, trim = day ? 0xf4e2c2 : 0xd0b07c;
    cloth.add(sheet, (x, y) => (y < -1.96 || (y < -1.84 && y > -1.9) ? trim : plain));
    cloth.add(round, trim, { at: [side * .1, -1.27, .01], scale: [.12, .045, .075] });
    cloth.mesh('Curtain cloth', curtain, { side: THREE.DoubleSide });
    return curtain;
  });
  const rod = createPainter(THREE);
  rod.add(new THREE.CylinderGeometry(.022, .022, 2.9, 8), 0x3a3340, { at: [0, 2.74, -R.radius + .44], turn: [0, 0, Math.PI / 2] });
  for (const side of [-1, 1]) rod.add(round, 0xb88a48, { at: [side * 1.47, 2.74, -R.radius + .44], scale: [.06, .06, .06] });
  for (const side of [-1, 1]) rod.add(box, 0x3a3340, { at: [side * 1.3, 2.74, -R.radius + .3], scale: [.03, .03, .3] });
  rod.mesh('Curtain rod', room);

  const flames = [];
  const candleFlame = (parent, x, y, z, name) => {
    const flame = addGroup(THREE, parent, name, x, y, z);
    mesh(new THREE.ConeGeometry(.045, .13, 6), new THREE.MeshBasicMaterial({ color: 0xffc04a }), 0, 0, 0, 1, 1, 1, flame);
    mesh(new THREE.SphereGeometry(.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffb040, transparent: true, opacity: .28, depthWrite: false }), 0, .01, 0, 1, 1.3, 1, flame);
    flame.visible = !day;
    flames.push(flame);
    return flame;
  };
  const onWall = (angle, inset, y, name) => addGroup(THREE, scene, name, Math.sin(angle) * (R.radius - inset), y, Math.cos(angle) * (R.radius - inset), angle + Math.PI);
  const things = addFurniture(THREE, scene, kit, R, { day, onWall, candleFlame });
  // A candle on the window sill: it burns down as the evenings pass (scene 5).
  const sillCandle = addGroup(THREE, scene, 'Sill candle', -.18, w.sill + .02, -R.radius + .25);
  mesh(new THREE.CylinderGeometry(.1, .07, .03, 12), matte(0xc8a05a), 0, .015, 0, 1, 1, 1, sillCandle);
  mesh(new THREE.TorusGeometry(.035, .01, 4, 10), matte(0xc8a05a), .12, .025, 0, 1, 1, 1, sillCandle);
  const wax = addGroup(THREE, sillCandle, 'Sill candle wax');
  mesh(new THREE.CylinderGeometry(.045, .055, .3, 10), matte(0xf4ecd8), 0, .15, 0, 1, 1, 1, wax);
  mesh(round, matte(0xf4ecd8), .045, .2, .02, .016, .06, .016, wax);
  const sillFlame = candleFlame(sillCandle, 0, .37, 0, 'Sill candle flame');

  // The peg where the silk ladder hangs; scenes show more rungs as she weaves it.
  const peg = addGroup(THREE, scene, 'Silk ladder', R.peg.x, 2.05, R.peg.z, Math.atan2(R.peg.x, R.peg.z) + Math.PI), pegs = createPainter(THREE);
  pegs.add(block, 0x5e4434, { at: [0, .05, 0], scale: [.56, .1, .14] });
  for (const side of [-1, 1]) pegs.add(new THREE.CylinderGeometry(.018, .022, .14, 8), 0xd8a84a, { at: [side * .22, .05, .1], turn: [1.3, 0, 0] }).add(round, 0xd8a84a, { at: [side * .22, .07, .17], scale: [.034, .034, .034] });
  pegs.mesh('Ladder peg', peg);
  // Silk, not wood: two thin strands twisted into soft cords that hang in curves,
  // tied with a knot at each rung, and the last ends loose in a tassel.
  const SILK = [0xfff6e0, 0xf2d28a], weave = createPainter(THREE);
  const cord = points => {
    const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    SILK.forEach((color, strand) => {
      const twist = Array.from({ length: 25 }, (_, i) => {
        const p = path.getPoint(i / 24), a = i * 1.3 + strand * Math.PI;
        return p.add(new THREE.Vector3(Math.cos(a) * .007, 0, Math.sin(a) * .007));
      });
      weave.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(twist), 36, .0085, 4), color);
    });
  };
  cord([[-.22, 0, 0], [-.11, -.028, .008], [0, -.038, .01], [.11, -.028, .008], [.22, 0, 0]]);
  for (const side of [-1, 1]) {
    cord([[side * .22, .2, 0], [side * .235, .1, .006], [side * .22, 0, 0]]);
    weave.add(round, SILK[0], { at: [side * .22, 0, 0], scale: [.026, .022, .026] }).add(round, SILK[1], { at: [side * .22, -.035, 0], scale: [.012, .034, .012] });
  }
  const rungShape = weave.geometry(), silk = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a2c18 });
  const rungs = Array.from({ length: 9 }, (_, i) => {
    const rung = addGroup(THREE, peg, 'Ladder rung', 0, -.15 - i * .2, .06), rope = new THREE.Mesh(rungShape, silk);
    rope.name = 'Silk cord';
    rung.add(rope);
    return rung;
  });

  addRoomDecor(THREE, scene, kit, R, { day, candleFlame, ...things });
  const view = addRoomView(THREE, scene, R, { day });
  return { room, ...things, ...view, curtains, peg, rungs, flames, sillCandle, wax, sillFlame };
}

/** Light from the window on the floor: the shape of the arch, soft at its edges. */
export function addWindowLight(THREE, room, { color, opacity, x = 0, near = -3.5, far = -1.5, lean = 0 }) {
  const shape = new THREE.Shape(), half = R.window.width / 2;
  shape.moveTo(-half, 0); shape.lineTo(-half, 1); shape.absarc(0, 1, half, Math.PI, 0, true); shape.lineTo(half, 0); shape.closePath();
  const geometry = new THREE.ShapeGeometry(shape, 12);
  [[.9, .5], [1, .3], [1.12, .2]].forEach(([k, share], i) => {
    const patch = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacity * share, depthWrite: false }));
    patch.name = 'Window light';
    patch.rotation.set(-Math.PI / 2, 0, lean, 'YXZ');
    patch.rotation.y = Math.PI;
    patch.scale.set(k, (far - near) / 1.75 * k, 1);
    patch.position.set(x, .024 + i * .002, near);
    room.add(patch);
  });
}

/** A faint beam of daylight, the shape of the window, from the arch down to `far` on the floor. */
export function addWindowBeam(THREE, room, { color, opacity, far = -1.4 }) {
  const arch = new THREE.Shape(), half = R.window.width / 2 - .03, low = R.window.sill + .02, spring = R.window.top - R.window.width / 2;
  arch.moveTo(-half, low); arch.lineTo(-half, spring); arch.absarc(0, spring, half, Math.PI, 0, true); arch.lineTo(half, low); arch.closePath();
  const near = -R.radius + .3, geometry = new THREE.ExtrudeGeometry(arch, { depth: 1, steps: 1, bevelEnabled: false, curveSegments: 10 }), at = geometry.attributes.position;
  for (let i = 0; i < at.count; i++) { // the light slants down to the floor and fades there
    const k = at.getZ(i), y = at.getY(i);
    at.setXYZ(i, at.getX(i) * (1 + .1 * k), y * (1 - k) + .03 * k, near + k * (1.2 + (y - low) / (R.window.top - low) * (far - near - 1.2)));
  }
  const beam = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }));
  beam.name = 'Window beam';
  room.add(beam);
  return beam;
}

/** A sparrow with wings, a tail and a beak, built on `parent` (it hops on a tap). */
export function addSparrow(THREE, kit, parent) {
  const { mesh, matte, round, facet } = kit;
  const brown = matte(0x9a6a44), dark = matte(0x6a4630);
  mesh(round, brown, 0, .08, 0, .08, .07, .12, parent);
  mesh(round, matte(0xe8d6b4), 0, .07, .05, .06, .05, .07, parent);
  mesh(round, brown, 0, .16, .07, .055, .055, .055, parent);
  for (const side of [-1, 1]) {
    mesh(round, dark, side * .07, .1, -.01, .02, .05, .1, parent).rotation.x = .2;
    mesh(round, matte(0x1a1410), side * .03, .18, .11, .012, .012, .012, parent);
  }
  mesh(kit.box, dark, 0, .1, -.15, .07, .015, .1, parent).rotation.x = -.35;
  mesh(facet, matte(0xe0a43c), 0, .16, .13, .016, .016, .035, parent);
}
