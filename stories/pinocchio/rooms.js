import { addGroup } from '../../core/geometry.js';
import { createJoinery, plasterTexture, woodMaterial } from './finish.js';

/**
 * Thin lines for a wall that has been taken away (the doll's house rule): pass
 * pairs of points [[x, y, z], [x, y, z]] in the parent's space.
 */
export function createOutline(THREE, parent, segments, { color = 0xfff3dc, opacity = .85, name = 'Outline' } = {}) {
  const points = segments.flatMap(([a, b]) => [...a, ...b]);
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
  lines.name = name;
  lines.raycast = () => {}; // drawn only: taps go through to the room
  parent.add(lines);
  return lines;
}

const rectangle = (x0, y0, x1, y1, z) => [[[x0, y0, z], [x1, y0, z]], [[x1, y0, z], [x1, y1, z]], [[x1, y1, z], [x0, y1, z]], [[x0, y1, z], [x0, y0, z]]];
const circle = (cx, cy, r, z, steps = 20) => Array.from({ length: steps }, (_, i) => {
  const a = i / steps * Math.PI * 2, b = (i + 1) / steps * Math.PI * 2;
  return [[cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [cx + Math.cos(b) * r, cy + Math.sin(b) * r, z]];
});

/**
 * Geppetto's workshop as a doll's house (the fixed cutaway rule of this story):
 * plaster back and side walls stay solid, with a round window in the back wall
 * (the gable end) and a square window with shutters in the right wall; the front
 * wall, its door and its window are only drawn as thin lines. A terracotta tiled
 * roof, a little chimney, a plank floor and two tie beams. No wall ever fades.
 *
 * The room's front faces +Z. Returns the root group and the spots the scene needs
 * (in world space): the round window, the floor area and the wall tops.
 */
export function createWorkshopRoom({ THREE, scene, kit }, {
  x = 0, z = 0, width = 7, depth = 5, height = 3, rise = 1.5, thick = .2,
  plaster = 0xf0cd8c, trim = 0x7a4e2e, tile = 0xc8643c, floor = 0xb98a58, name = 'Geppetto workshop',
  openSides = false, // the side walls taken away too, drawn as lines (scene 10: friends outside)
} = {}) {
  const { mesh, matte } = kit;
  const W = width / 2, D = depth / 2, H = height, T = thick;
  const root = addGroup(THREE, scene, name, x, 0, z);
  const shell = addGroup(THREE, root, 'Workshop walls');
  const cloudy = plasterTexture(THREE);
  cloudy.repeat.set(.35, .35);
  const wall = new THREE.MeshLambertMaterial({ color: plaster, map: cloudy, flatShading: true }), wood = matte(trim);
  kit.wood ??= woodMaterial(THREE);
  const extrude = shape => new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -T / 2);

  // Back wall with its gable and the round window (the one the stars shine through).
  const roundWindow = { x: 0, y: 2.05, r: .72 };
  const back = new THREE.Shape([[-W - T / 2, 0], [W + T / 2, 0], [W + T / 2, H], [0, H + rise], [-W - T / 2, H]].map(([a, b]) => new THREE.Vector2(a, b)));
  back.holes.push(new THREE.Path().absarc(roundWindow.x, roundWindow.y, roundWindow.r, 0, Math.PI * 2, true));
  mesh(extrude(back), wall, 0, 0, -D, 1, 1, 1, shell).name = 'Back wall';
  const frame = addGroup(THREE, root, 'Round window', roundWindow.x, roundWindow.y, -D);
  for (const side of [-1, 1]) mesh(new THREE.TorusGeometry(roundWindow.r + .02, .07, 5, 24), wood, 0, 0, side * (T / 2 + .02), 1, 1, 1, frame);
  mesh(kit.box, wood, 0, 0, 0, roundWindow.r * 2, .06, .06, frame); // the cross bars
  mesh(kit.box, wood, 0, 0, 0, .06, roundWindow.r * 2, .06, frame);
  mesh(kit.box, wood, 0, -roundWindow.r - .08, T / 2 + .1, 1.1, .08, .26, frame); // the sill, inside

  // Side walls: the right one has a square window with shutters outside.
  const sideWindow = { u: .4, y: 1.15, w: 1, h: 1 };
  const sideShape = hole => {
    const shape = new THREE.Shape([[-D, 0], [D, 0], [D, H], [-D, H]].map(([a, b]) => new THREE.Vector2(a, b)));
    if (hole) shape.holes.push(new THREE.Path([[hole.u - hole.w / 2, hole.y], [hole.u - hole.w / 2, hole.y + hole.h], [hole.u + hole.w / 2, hole.y + hole.h], [hole.u + hole.w / 2, hole.y]].map(([a, b]) => new THREE.Vector2(a, b))));
    return shape;
  };
  for (const s of openSides ? [] : [-1, 1]) {
    const side = mesh(extrude(sideShape(s > 0 && sideWindow)), wall, s * W, 0, 0, 1, 1, 1, shell);
    side.rotation.y = -Math.PI / 2; // local x runs along +Z
    side.name = s > 0 ? 'Right wall' : 'Left wall';
  }
  const win = addGroup(THREE, root, 'Side window', W, sideWindow.y, sideWindow.u);
  for (const [dy, dz, sy, sz] of [[0, -sideWindow.w / 2, sideWindow.h + .12, .08], [0, sideWindow.w / 2, sideWindow.h + .12, .08], [-sideWindow.h / 2, 0, .08, sideWindow.w + .12], [sideWindow.h / 2, 0, .08, sideWindow.w + .12], [0, 0, sideWindow.h, .05], [sideWindow.h * .5 - sideWindow.h / 2, 0, .05, sideWindow.w]])
    mesh(kit.box, wood, 0, dy + sideWindow.h / 2, dz, T + .06, sy, sz, win);
  const shutter = matte(0x4f8a5a);
  for (const s of [-1, 1]) mesh(kit.box, shutter, T / 2 + .05, sideWindow.h / 2, s * (sideWindow.w * .78), .05, sideWindow.h, sideWindow.w * .5, win);
  if (openSides) root.remove(win); // no wall, no window frame (its outline is drawn below)

  // A stone plinth round the outside, and corner quoins.
  const stone = matte(0xcdb592);
  mesh(kit.box, stone, 0, .14, -D - T / 2 - .03, width + T + .1, .28, .08, shell);
  for (const s of openSides ? [] : [-1, 1]) mesh(kit.box, stone, s * (W + T / 2 + .03), .14, 0, .08, .28, depth, shell);

  // The floor: planks, and a dark skirting board along the walls inside.
  const planks = addGroup(THREE, root, 'Workshop floor'), floorWood = createJoinery(THREE, planks, kit.wood, { name: 'Floor boards', bevel: .008 });
  const plank = [floor, 0xa97a4a, 0xc49462, 0xb08050], count = Math.round(width / .5), pitch = width / count, seams = [.38, .64, .28, .55];
  mesh(kit.box, matte(0x4a3020), 0, .035, 0, width, .07, depth, planks); // the dark of the gaps
  for (let i = 0; i < count; i++) { // two boards in each row, their ends staggered
    const cut = depth * seams[i % 4], px = -W + (i + .5) * pitch;
    floorWood.box(plank[i % 4], px, .06, -D + cut / 2, pitch - .012, .08, cut - .012);
    floorWood.box(plank[(i + 2) % 4], px, .06, -D + (cut + depth) / 2, pitch - .012, .08, depth - cut - .012);
  }
  floorWood.box(0x5e3b22, 0, .16, -D + T / 2 + .02, width - T, .12, .04);
  for (const s of [-1, 1]) floorWood.box(0x5e3b22, s * (W - T / 2 - .02), .16, 0, .04, .12, depth - T);
  floorWood.build().castShadow = false;

  // Two tie beams across the room with their braces, and a wall plate along each side.
  const beams = createJoinery(THREE, root, kit.wood, { name: 'Workshop beams', bevel: .03 });
  for (const bz of [-D * .4, D * .45]) beams.box(trim, 0, H - .1, bz, width, .2, .22);
  for (const s of [-1, 1]) beams.box(trim, s * (W - .05), H - .06, 0, .22, .14, depth + .2);
  for (const s of [-1, 1]) beams.box(0x6a4226, s * (W - .42), H - .42, -D * .4, .8, .1, .1).rotation.z = s * .8;
  beams.build().castShadow = false;
  // Two spots where the plaster has come off and the bricks show.
  const brick = [0xc07a50, 0xb06a44, 0xcc8a5e].map(matte);
  for (const [bx, by, rows] of [[-W + .75, 2.55, [3, 2, 1]], [W - .55, 1.5, [1, 2, 1]]]) rows.forEach((n, row) => {
    for (let k = 0; k < n; k++) mesh(kit.box, brick[(k + row) % 3], bx + (k - (n - 1) / 2) * .25 + (row % 2) * .04, by - row * .12, -D + T / 2, .23, .1, .03, shell);
  });

  // The tiled roof: two slopes of terracotta with rows of tiles and a ridge cap.
  const roof = addGroup(THREE, root, 'Workshop roof');
  const over = .4, slope = Math.atan2(rise, W), length = Math.hypot(W + over, rise + over * Math.tan(slope)), roofDepth = depth + T + .7;
  const tiles = [tile, 0xb85a36, 0xd47048].map(matte);
  for (const s of [-1, 1]) {
    const side = addGroup(THREE, roof, s > 0 ? 'Right roof slope' : 'Left roof slope', s * (W + over) / 2, H + .14 + (rise - over * Math.tan(slope)) / 2, 0);
    side.rotation.z = -s * slope;
    mesh(kit.box, tiles[0], 0, 0, 0, length, .12, roofDepth, side);
    for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(.09, .09, 1, 6, 1, false, 0, Math.PI).rotateX(Math.PI / 2), tiles[1 + (k % 2)], -length / 2 + (k + .5) * length / 6, .06, 0, 1, 1, roofDepth, side);
  }
  mesh(new THREE.CylinderGeometry(.14, .14, roofDepth + .05, 8).rotateX(Math.PI / 2), tiles[1], 0, H + rise + .18, 0, 1, 1, 1, roof);
  // A plaster chimney on the left slope, right above the fireplace on the left wall.
  const chimney = addGroup(THREE, roof, 'Chimney', -W + .45, H + rise * .45 / W, -.3);
  mesh(kit.box, wall, 0, .55, 0, .55, 1.4, .55, chimney);
  mesh(kit.box, tiles[1], 0, 1.3, 0, .7, .1, .7, chimney);

  // The front wall that was taken away: its outline, gable, door and window as lines.
  const fz = D + T / 2, door = { x: 1.6, w: 1.05, h: 2.1 }, front = { x: -1.8, y: 1.15, w: 1, h: 1 };
  const segments = [
    [[-W - T / 2, 0, fz], [W + T / 2, 0, fz]], [[-W - T / 2, 0, fz], [-W - T / 2, H, fz]], [[W + T / 2, 0, fz], [W + T / 2, H, fz]],
    [[-W - T / 2, H, fz], [W + T / 2, H, fz]], [[-W - T / 2, H, fz], [0, H + rise, fz]], [[0, H + rise, fz], [W + T / 2, H, fz]],
    ...rectangle(door.x - door.w / 2, 0, door.x + door.w / 2, door.h, fz).slice(0, 3),
    ...rectangle(front.x - front.w / 2, front.y, front.x + front.w / 2, front.y + front.h, fz),
    [[front.x, front.y, fz], [front.x, front.y + front.h, fz]], [[front.x - front.w / 2, front.y + front.h / 2, fz], [front.x + front.w / 2, front.y + front.h / 2, fz]],
    ...circle(0, H + rise * .45, .28, fz, 14), // a little round vent in the gable
  ];
  const outline = createOutline(THREE, root, segments, { name: 'Front wall outline' });
  let sideLines = null;
  if (openSides) { // both side walls as lines: their edges, and the right one's window
    const sx = W + T / 2, wz = sideWindow.u, sides = [];
    for (const s of [-1, 1]) sides.push([[s * sx, 0, -D - T / 2], [s * sx, 0, fz]], [[s * sx, H, -D - T / 2], [s * sx, H, fz]], [[s * sx, 0, -D - T / 2], [s * sx, H, -D - T / 2]]);
    for (const [a, b] of [[[sx, sideWindow.y, wz - sideWindow.w / 2], [sx, sideWindow.y, wz + sideWindow.w / 2]], [[sx, sideWindow.y + sideWindow.h, wz - sideWindow.w / 2], [sx, sideWindow.y + sideWindow.h, wz + sideWindow.w / 2]],
      [[sx, sideWindow.y, wz - sideWindow.w / 2], [sx, sideWindow.y + sideWindow.h, wz - sideWindow.w / 2]], [[sx, sideWindow.y, wz + sideWindow.w / 2], [sx, sideWindow.y + sideWindow.h, wz + sideWindow.w / 2]],
      [[sx, sideWindow.y + sideWindow.h / 2, wz - sideWindow.w / 2], [sx, sideWindow.y + sideWindow.h / 2, wz + sideWindow.w / 2]], [[sx, sideWindow.y, wz], [sx, sideWindow.y + sideWindow.h, wz]]]) sides.push([a, b]);
    sideLines = createOutline(THREE, root, sides, { name: 'Side wall outlines' });
  }
  const boards = [];
  for (let k = 1; k < 4; k++) boards.push([[door.x - door.w / 2 + k * door.w / 4, 0, fz], [door.x - door.w / 2 + k * door.w / 4, door.h, fz]]);
  boards.push(...circle(door.x + door.w * .32, door.h * .48, .05, fz, 8));
  const doorLines = createOutline(THREE, root, boards, { opacity: .3, name: 'Front door boards' });

  const world = (px, py, pz) => ({ x: x + px, y: py, z: z + pz });
  return {
    root, outline, doorLines, sideLines,
    walls: shell.children.filter(child => /wall$/i.test(child.name)),
    roundWindow: { ...world(roundWindow.x, roundWindow.y, -D), r: roundWindow.r, object: frame },
    sideWindow: world(W, sideWindow.y + sideWindow.h / 2, sideWindow.u),
    fireplace: world(-W + T / 2, 0, -.3),
    chimneyTop: world(chimney.position.x, chimney.position.y + 1.4, chimney.position.z),
    inside: { x0: x - W + T, x1: x + W - T, z0: z - D + T, z1: z + D, floor: .1, height: H },
    size: { width, depth, height, rise, front: z + fz, roofTop: H + rise + .35 },
  };
}
