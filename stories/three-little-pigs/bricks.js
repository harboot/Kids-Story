import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';

// Scene 4's building site at night (this story's own models): Penny's half-built
// brick house with scaffolding, brick stacks, a wheelbarrow, mortar and torches,
// an owl, sheep, birch and poplar woods, stars and the moon.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
const BRICKS = [0xb84a32, 0xa8402c, 0xc85a3a, 0x9a3a28, 0xb85238];
const BRICK = { length: .3, height: .13, thick: .22 };

/** One wooden beam from a to b (local points). */
function beam(THREE, kit, parent, material, [ax, ay, az], [bx, by, bz], w = .08, d = w) {
  const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz), dir = b.clone().sub(a), length = dir.length();
  const m = kit.mesh(kit.box, material, (ax + bx) / 2, (ay + by) / 2, (az + bz) / 2, w, length, d, parent);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

/** A torch on a pole with a flickering flame and a warm light. update(dt, flare 0..1). */
export function createTorch(THREE, parent, { x, z, height = 1.7 }) {
  const root = addGroup(THREE, parent, 'Torch', x, 0, z);
  const wood = lambert(THREE, 0x6e4a2c), wrap = lambert(THREE, 0x8a6a48), iron = lambert(THREE, 0x3a3a40);
  root.add(Object.assign(new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, height, 6).translate(0, height / 2, 0), wood), { name: 'Torch pole' }));
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.13, .08, .2, 7), iron);
  cup.position.y = height;
  root.add(cup);
  const rag = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .12, 7), wrap);
  rag.position.y = height + .1;
  root.add(rag);
  const flame = addGroup(THREE, root, 'Torch flame', 0, height + .14, 0);
  const outer = new THREE.Mesh(new THREE.ConeGeometry(.15, .5, 7).translate(0, .25, 0), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: .9 }));
  const inner = new THREE.Mesh(new THREE.ConeGeometry(.08, .3, 6).translate(0, .15, 0), new THREE.MeshBasicMaterial({ color: 0xffe07a }));
  flame.add(outer, inner);
  const light = new THREE.PointLight(0xffa850, 4, 11, 1.2); // a wide warm pool of light
  light.position.y = height + .4;
  root.add(light);
  let clock = x * 3 + z;
  return {
    root, flame, top: () => flame.getWorldPosition(new THREE.Vector3()),
    update(dt, flare = 0, calm = 1) {
      clock += dt;
      const flicker = (Math.sin(clock * 7.3) + Math.sin(clock * 11.7 + 1.3) * .6 + Math.sin(clock * 3.1)) * .07 * calm;
      flame.scale.set(1 + flicker * .5 + flare * .3, 1 + flicker + flare * .8, 1 + flicker * .5 + flare * .3);
      flame.rotation.z = Math.sin(clock * 2.3) * .06 * calm;
      light.intensity = 4 + flicker * 5 + flare * 2;
    },
  };
}

/**
 * Penny's brick house, still being built: brick walls laid course by course in
 * running bond with mortar between, stepped where the work stopped, a door frame
 * and windows set in, a tall chimney, the roof frame with only part of the tiles on,
 * scaffolding with a ladder, and torches round it. Decoration only (no fading walls).
 * Taps: the top bricks hop and settle as if laid again; then the torches flare up.
 * With `finished` (scene 8) it is the same house done: full walls and brick gables,
 * a whole tiled roof, open windows (the pigs can peek out), no scaffold; a tap or
 * `withstand()` (Wolfie's huff) only makes it shiver a tiny bit, dust at its feet.
 * With `cutaway` too (scene 9), the front wall is taken away like a doll's house and
 * only drawn as thin lines (its outline, bricks, door and windows), and the fireplace
 * opens into the chimney, so the rooms can be seen and furnished.
 * With `finished` and `openingDoor` (scene 7) the plank door is a part of its own on a
 * hinge: `door` is its group and `setDoor(0..1)` swings it open into the house.
 * Returns the tap target, plus `chimneyTop` (world point) and `windows` (local spots).
 */
export function createBrickHouse({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false, sparkles }, { x, z, yaw = 0, width = 7, depth = 5.6, courses = 26, torches: torchSpots = [], finished = false, cutaway = false, openingDoor = false }) {
  const root = addGroup(THREE, scene, 'Brick house', x, 0, z, yaw);
  const random = seededRandom(29);
  const W = width / 2, D = depth / 2, { length: BL, height: BH, thick: BT } = BRICK, full = courses * BH;
  const wood = lambert(THREE, 0x8a6440), darkWood = lambert(THREE, 0x5a3a22), stone = lambert(THREE, 0x8a8a90), white = lambert(THREE, 0xeeeae0), glass = lambert(THREE, 0x6a8ab0);
  // The walls: where each wall stopped (in courses) and where its openings are.
  const rise = width * .33, gable = finished ? Math.floor(rise / BH) : 0;
  // A finished gable wall goes up in a triangle under the roof slopes.
  const gableTop = u => courses + Math.max(0, Math.floor(gable * (1 - Math.abs(u) / W)));
  const walls = [
    { name: 'back', length: width + BT, at: u => [u, -D], yaw: 0, top: finished ? gableTop : () => courses, holes: [{ a: -1.9, b: -1.3, y0: 7, y1: 13 }, { a: 1.3, b: 1.9, y0: 7, y1: 13 }] },
    { name: 'right', length: depth - BT, at: u => [W, u], yaw: Math.PI / 2, top: () => courses, holes: [{ a: .3, b: 1.3, y0: 7, y1: 14 }, ...(cutaway ? [{ a: -D * .45 - .42, b: -D * .45 + .42, y0: 0, y1: 9 }] : [])] },
    { name: 'left', length: depth - BT, at: u => [-W, u], yaw: Math.PI / 2, top: finished ? () => courses : u => courses - Math.floor((u / (depth - BT) + .5) * 5) * 2, holes: finished ? [{ a: -.8, b: .2, y0: 7, y1: 14 }] : [] },
    { name: 'front', length: width + BT, at: u => [u, D], yaw: 0, top: cutaway ? () => 0 : finished ? gableTop : u => 12 + Math.floor((u / (width + BT) + .5) * 6) * 2, holes: [{ a: -.56, b: .56, y0: 0, y1: 14 }, { a: -2.4, b: -1.8, y0: 7, y1: 13 }, { a: 1.8, b: 2.4, y0: 7, y1: 13 }] },
  ];
  const cells = [];
  for (const wall of walls) {
    for (let c = 0; c < courses + gable; c++) {
      const offset = c % 2 ? BL / 2 : 0, L = wall.length;
      for (let u0 = -L / 2 - offset; u0 < L / 2; u0 += BL) {
        const a = Math.max(-L / 2, u0), b = Math.min(L / 2, u0 + BL);
        if (b - a < .05) continue;
        const mid = (a + b) / 2;
        if (c >= wall.top(mid)) continue;
        if (wall.holes.some(h => mid > h.a && mid < h.b && c >= h.y0 && c < h.y1)) continue;
        const [px, pz] = wall.at(mid);
        cells.push({ x: px, y: (c + .5) * BH + .2, z: pz, len: b - a, yaw: wall.yaw, top: c === wall.top(mid) - 1, below: wall.top(mid) - 1 - c });
      }
    }
  }
  const bricks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lambert(THREE, 0xffffff), cells.length);
  bricks.name = 'House bricks';
  const mortar = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lambert(THREE, 0xc8c0b0), cells.length);
  mortar.name = 'Mortar';
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), size = new THREE.Vector3(), color = new THREE.Color();
  // The bricks Penny lays in the story (scene 4): the top two courses of the stepped
  // front wall at her end, in laying order (low courses first). `laid` (0..1) says how many are in; the newest
  // drops into place. The others are always there.
  const work = finished ? [] : cells.map((cell, i) => ({ cell, i })).filter(({ cell }) => Math.abs(cell.z - D) < .05 && cell.x > -W && cell.x < -1.2);
  const laying = work.filter(({ cell }) => cell.below < 2).sort((a, b) => a.cell.y - b.cell.y || a.cell.x - b.cell.x).map(w => w.i);
  const order = new Map(laying.map((i, k) => [i, k]));
  let laid = 1;
  const place = (i, lift = 0, tilt = 0) => {
    const cell = cells[i], k = order.get(i);
    let scale = 1;
    if (k !== undefined) { const frac = Math.max(0, Math.min(1, laid * laying.length - k)); scale = frac > 0 ? 1 : 0; lift += (1 - smooth(frac)) * .4; }
    q.setFromAxisAngle(up, cell.yaw + tilt);
    bricks.setMatrixAt(i, m.compose(at.set(cell.x, cell.y + lift, cell.z), q, size.set((cell.len - .022) * scale, (BH - .022) * scale, BT * scale)));
  };
  cells.forEach((cell, i) => {
    place(i);
    bricks.setColorAt(i, color.set(BRICKS[Math.floor(random() * BRICKS.length)]).multiplyScalar(.9 + random() * .2));
    q.setFromAxisAngle(up, cell.yaw);
    mortar.setMatrixAt(i, m.compose(at.set(cell.x, cell.y, cell.z), q, size.set(cell.len, BH, BT * .8)));
  });
  root.add(bricks, mortar);
  const topCells = cells.map((c, i) => (c.top ? i : -1)).filter(i => i >= 0).filter((_, k) => k % 3 === 0);
  const topSet = new Set(topCells);
  const body = addGroup(THREE, root, 'Brick house body');
  let door = null;
  // Stone footing and a dark inside floor.
  kit.mesh(kit.box, stone, 0, .1, 0, width + BT + .16, .2, depth + .16, body);
  kit.mesh(kit.box, lambert(THREE, 0x4a3a30), 0, .205, 0, width - BT, .01, depth - BT, body);
  // The door frame (taller than the wall around it) with a plank door, and window frames.
  if (!cutaway) {
    for (const s of [-1, 1]) kit.mesh(kit.box, darkWood, s * .62, 1.15, D, .12, 1.95, BT + .04, body);
    kit.mesh(kit.box, darkWood, 0, 2.15, D, 1.45, .16, BT + .06, body);
    const leaf = openingDoor ? (door = addGroup(THREE, body, 'House door', -.55, 0, D + .03)) : body, lx = openingDoor ? .55 : 0, lz = openingDoor ? 0 : D + .03;
    if (door) door.userData.dynamic = true; // it swings on its hinge: not baked into the walls
    for (let k = 0; k < 5; k++) kit.mesh(kit.box, k % 2 ? wood : darkWood, lx - .44 + k * .22, 1.12, lz, .21, 1.82, .05, leaf);
    kit.mesh(kit.round, lambert(THREE, 0xe8b84a), lx + .36, 1.1, lz + .05, .05, .05, .05, leaf);
  }
  const windows = [];
  const windowFrame = (wx, wy, wz, ry, w, h) => {
    const g = addGroup(THREE, body, 'Window', wx, wy, wz, ry);
    windows.push({ x: wx, y: wy, z: wz, yaw: ry, sill: wy - h / 2 });
    if (!finished) kit.mesh(kit.box, glass, 0, 0, 0, w - .08, h - .08, .03, g); // finished: open, with shutters
    for (const s of [-1, 1]) { kit.mesh(kit.box, white, s * w / 2, 0, 0, .07, h, BT + .03, g); kit.mesh(kit.box, white, 0, s * h / 2, 0, w + .07, .07, BT + .03, g); }
    if (!finished) kit.mesh(kit.box, white, 0, 0, .02, .04, h, .04, g);
    else for (const s of [-1, 1]) { const shutter = kit.mesh(kit.box, lambert(THREE, 0x4a7a5a), s * (w * .75 + .04), 0, BT / 2 + .1, w / 2, h, .04, g); shutter.rotation.y = s * -.5; }
    kit.mesh(kit.box, stone, 0, -h / 2 - .06, .06, w + .2, .07, BT + .14, g);
  };
  for (const s of [-1, 1]) {
    if (!cutaway) windowFrame(s * 2.1, .2 + 10 * BH, D, 0, .6, 6 * BH);
    windowFrame(s * 1.6, .2 + 10 * BH, -D, Math.PI, .6, 6 * BH);
  }
  windowFrame(W, .2 + 10.5 * BH, .8, Math.PI / 2, 1, 7 * BH); // in the right wall's opening (z .3 to 1.3)
  if (finished) {
    windowFrame(-W, .2 + 10.5 * BH, -.3, -Math.PI / 2, 1, 7 * BH);
    if (!cutaway) kit.mesh(kit.box, new THREE.MeshLambertMaterial({ color: 0x3a3028, side: THREE.BackSide, flatShading: true }), 0, full / 2 + .2, 0, width - BT - .1, full, depth - BT - .1, body); // a dim inside
  }
  if (cutaway) { // the missing front wall, drawn as thin lines: outline, gable, courses, door and windows
    const lines = [], top = full + .2, F = D + BT / 2, left = -W - BT / 2, right = W + BT / 2;
    const seg = (ax, ay, bx, by) => lines.push(ax, ay, F, bx, by, F);
    const rect = (cx, cy, w, h) => { seg(cx - w / 2, cy - h / 2, cx + w / 2, cy - h / 2); seg(cx + w / 2, cy - h / 2, cx + w / 2, cy + h / 2); seg(cx + w / 2, cy + h / 2, cx - w / 2, cy + h / 2); seg(cx - w / 2, cy + h / 2, cx - w / 2, cy - h / 2); };
    seg(left, .2, right, .2); seg(left, .2, left, top); seg(right, .2, right, top); seg(left, top, right, top);
    seg(left, top, 0, top + rise); seg(0, top + rise, right, top);
    const faint = [];
    for (let c = 2; c < courses; c += 2) {
      const y = .2 + c * BH;
      if (y < 2.2) { faint.push(left, y, F, -.7, y, F, .7, y, F, right, y, F); } else faint.push(left, y, F, right, y, F);
    }
    rect(0, 1.15, 1.3, 1.95); // the door
    rect(0, 1.15, 1.06, 1.8);
    for (const s of [-1, 1]) { rect(s * 2.1, .2 + 10 * BH, .6, 6 * BH); seg(s * 2.1, .2 + 7 * BH, s * 2.1, .2 + 13 * BH); }
    const outline = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)), new THREE.LineBasicMaterial({ color: 0xfff0d8, transparent: true, opacity: .85 }));
    const courseLines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(faint, 3)), new THREE.LineBasicMaterial({ color: 0xffd8b0, transparent: true, opacity: .22 }));
    outline.name = 'Front wall outline'; courseLines.name = 'Front wall courses';
    root.add(outline, courseLines);
  }
  // A big, wide chimney against the right wall: hollow (wide enough for a wolf to
  // climb down later), with a dark flue inside and a wider rim at the top.
  const chimney = addGroup(THREE, body, 'Chimney', W + .5, 0, -D * .45);
  const chimneyBricks = Math.ceil((full + rise + 1.1) / BH);
  for (let c = 0; c < chimneyBricks; c++) for (const [cx, cz, sx, sz] of [[0, -.52, 1.3, .24], [0, .52, 1.3, .24], [-.53, 0, .24, .8], [.53, 0, .24, .8]])
    if (!(cutaway && cx < 0 && c < 9)) kit.mesh(kit.box, kit.matte(BRICKS[(c + Math.round(cx * 10) + 10) % BRICKS.length]), cx + (c % 2 ? .02 : -.02), .2 + (c + .5) * BH, cz, sx, BH - .02, sz, chimney);
  const chimneyHeight = .2 + chimneyBricks * BH;
  if (cutaway) { // the fireplace inside: a stone surround, a mantel shelf, a hearth and the sooty back
    const fx = W - BT / 2 - .06, fz = -D * .45, soot = lambert(THREE, 0x2a2420);
    for (const s of [-1, 1]) kit.mesh(kit.box, stone, fx, .75, fz + s * .55, .16, 1.3, .24, body);
    kit.mesh(kit.box, stone, fx, 1.42, fz, .2, .2, 1.4, body);
    kit.mesh(kit.box, darkWood, fx - .08, 1.58, fz, .34, .08, 1.6, body); // the mantel shelf
    kit.mesh(kit.box, stone, fx - .45, .24, fz, .9, .06, 1.5, body); // the hearth stone
    kit.mesh(kit.box, soot, W + .9, .9, 0 + fz, .06, 1.4, .8, body); // the chimney's sooty back
  }
  kit.mesh(kit.box, lambert(THREE, 0x1e1a1a), 0, chimneyHeight - .5, 0, .82, 1, .8, chimney); // the sooty flue
  for (const [cx, cz, sx, sz] of [[0, -.6, 1.5, .2], [0, .6, 1.5, .2], [-.65, 0, .2, 1.4], [.65, 0, .2, 1.4]]) kit.mesh(kit.box, stone, cx, chimneyHeight + .06, cz, sx, .12, sz, chimney);
  // The roof frame: gable posts, a ridge beam and rafters; tiles on only part of it.
  const eave = .3, ridgeY = full + .2 + rise, wallTop = full + .2;
  const angle = Math.atan2(rise, W), tile = lambert(THREE, 0xc0583a), tileDark = lambert(THREE, 0xa84a30);
  if (finished) { // the whole roof: rows of clay tiles down both slopes, a ridge cap and a little overhang
    const slope = (W + eave) / Math.cos(angle), rows = 9;
    for (const s of [-1, 1]) for (let row = 0; row < rows; row++) {
      const f = (row + .5) / rows, tx = s * (W + eave) * (1 - f), ty = wallTop - eave * rise / W * (1 - f) + (ridgeY - wallTop + eave * rise / W) * f + .1;
      const t = kit.mesh(kit.box, row % 2 ? tile : tileDark, tx, ty, 0, slope / rows * 1.12, .09, depth + .7, body);
      t.rotation.z = -s * angle;
    }
    kit.mesh(new THREE.CylinderGeometry(.16, .16, depth + .8, 6).rotateX(Math.PI / 2), tileDark, 0, ridgeY + .2, 0, 1, 1, 1, body);
    for (const s of [-1, 1]) kit.mesh(kit.box, darkWood, 0, wallTop + .02, s * (D + .3), width + .7, .12, .1, body); // fascia boards
  } else {
  // (Only over the back of the house, where the walls are already full height.)
  const frameFrom = -D - .1, frameTo = -D + depth * .28, frameMid = (frameFrom + frameTo) / 2, frameLength = frameTo - frameFrom;
  beam(THREE, kit, body, wood, [0, wallTop, -D], [0, ridgeY, -D], .12);
  beam(THREE, kit, body, wood, [0, wallTop - .2, frameTo], [0, ridgeY, frameTo], .1); // a prop holding the ridge until the walls are up
  kit.mesh(kit.box, wood, 0, ridgeY, frameMid, .14, .16, frameLength + .3, body);
  const rafters = 4;
  for (let k = 0; k < rafters; k++) {
    const rz = frameFrom + k * frameLength / (rafters - 1);
    for (const s of [-1, 1]) beam(THREE, kit, body, wood, [s * (W + eave), wallTop - eave * rise / W, rz], [0, ridgeY, rz], .08, .12);
  }
  for (const s of [-1, 1]) for (let k = 1; k < 4; k++) { // battens across the rafters
    const f = k / 4, bx = s * (W + eave) * (1 - f), by = wallTop - eave * rise / W * (1 - f) + (ridgeY - wallTop + eave * rise / W) * f;
    kit.mesh(kit.box, darkWood, bx, by + .07, frameMid, .06, .05, frameLength + .2, body);
  }
  // Clay roof tiles on the back half of the right slope (the rest is still to do).
  for (let row = 0; row < 6; row++) for (let k = 0; k < 6; k++) {
    if (row > 3 && k > 3) continue; // a ragged edge where the tiling stopped
    const f = (row + .5) / 7, tx = (W + eave) * (1 - f), ty = wallTop - eave * rise / W * (1 - f) + (ridgeY - wallTop + eave * rise / W) * f + .13;
    const t = kit.mesh(kit.box, (row + k) % 2 ? tile : tileDark, tx, ty, -D - .15 + k * .26, (W + eave) / Math.cos(angle) / 7 * 1.15, .05, .26, body);
    t.rotation.z = -angle;
  }
  // Scaffolding along the unfinished left wall, with planks, a ladder and bricks waiting.
  const scaffold = addGroup(THREE, body, 'Scaffold', -W - .7, 0, 0);
  for (const sz of [-1, 1]) for (const sx of [-.3, .3]) beam(THREE, kit, scaffold, wood, [sx, 0, sz * (D - .2)], [sx, full + .4, sz * (D - .2)], .07);
  const levels = [full * .4, full * .78];
  for (const y of levels) {
    for (let k = 0; k < 3; k++) kit.mesh(kit.box, k % 2 ? wood : darkWood, -.3 + k * .3, y, 0, .27, .05, depth - .2, scaffold);
    for (const sx of [-.3, .3]) kit.mesh(kit.box, darkWood, sx, y - .06, 0, .06, .06, depth - .3, scaffold);
  }
  beam(THREE, kit, scaffold, darkWood, [-.33, .2, -D + .2], [-.33, levels[1], D - .2], .04);
  beam(THREE, kit, scaffold, darkWood, [.33, .2, D - .2], [.33, levels[1], -D + .2], .04);
  for (let k = 0; k < 6; k++) kit.mesh(kit.box, kit.matte(BRICKS[k % BRICKS.length]), -.1 + (k % 3) * .12, levels[0] + .09 + Math.floor(k / 3) * .14, .6, .1, .12, .28, scaffold);
  kit.mesh(new THREE.CylinderGeometry(.14, .11, .26, 8), lambert(THREE, 0x8a8a90), .15, levels[1] + .16, -.6, 1, 1, 1, scaffold);
  const ladder = addGroup(THREE, scaffold, 'Ladder', -1.25, 0, 1.2);
  ladder.rotation.z = -.28;
  for (const s of [-1, 1]) kit.mesh(kit.box, wood, 0, 1.75, s * .22, .06, 3.5, .06, ladder);
  for (let k = 0; k < 11; k++) kit.mesh(kit.box, wood, 0, .25 + k * .3, 0, .05, .04, .44, ladder);
  }
  batchStaticMeshes(THREE, body);
  // Torches round the house (they flare on a tap).
  const torches = torchSpots.map(spot => createTorch(THREE, root, spot));
  const hit = createHitBox(THREE, root, { radius: finished ? depth * .45 : width * .55, y: finished ? 2.6 : 2, name: 'brick-house hit area' }); // finished: inside the walls, so it never covers the pigs at the windows
  let pop = 0, flare = 0, flared = false, shiver = 0, shiverPhase = 0, dusted = false;
  const sturdy = createTapReaction({ duration: 1.8, variations: 1, apply(t) { shiver = smooth(t / .1) * (1 - smooth(t)); }, rest() { shiver = 0; } });
  const base = root.rotation.clone(), dustAt = new THREE.Vector3();
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { pop = variation ? 0 : t; flare = variation ? hold(t, 0, .78) : 0; },
    rest() { pop = 0; flare = 0; } });
  root.updateWorldMatrix(true, true);
  const chimneyTop = root.localToWorld(new THREE.Vector3(W + .5, chimneyHeight + .1, -D * .45));
  // Where a wolf comes down the chimney (world points): the top, the bottom of the flue, the hearth.
  const flueBottom = root.localToWorld(new THREE.Vector3(W + .5, .4, -D * .45)), hearth = root.localToWorld(new THREE.Vector3(W - .9, .25, -D * .45));
  if (finished) return {
    id: 'brick-house', object: root, hit, root, torches, chimneyTop, windows, wallTop, flueBottom, hearth,
    door,
    setDoor(open) { if (door) door.rotation.y = 1.5 * Math.max(0, Math.min(1, open)); },
    /** Wolfie's huff (or a tap): the house hardly moves, a puff of dust at its feet. */
    withstand() { dusted = false; sturdy.trigger(); },
    onTap() { dusted = false; sturdy.trigger(); sound('bricksStack'); },
    update(dt) {
      sturdy.update(dt);
      shiverPhase += dt * 30;
      const w = Math.sin(shiverPhase) * shiver * .006 * (reducedMotion() ? .4 : 1);
      root.rotation.set(base.x + w, base.y, base.z + w * .6);
      if (shiver > .5 && !dusted && sparkles) {
        dusted = true;
        for (const s of [-1, 1]) sparkles.emit(root.localToWorld(dustAt.set(s * W * .6, .3, D + .2)), { amount: 8, spread: 1.2, speed: .6, size: .1, life: 1.2, tint: 0xc8b49a });
      }
      for (const torch of torches) torch.update(dt, 0, 1);
    },
    reset() { sturdy.reset(); shiver = 0; root.rotation.copy(base); },
  };
  return {
    id: 'brick-house', object: root, hit, root, torches, chimneyTop,
    /** How many of the bricks Penny lays are in (0..1), set by the story; `bricks` is how many that is. */
    get laid() { return laid; },
    bricks: laying.length,
    setLaid(value) {
      const was = Math.floor(laid * laying.length + 1e-9), next = Math.max(0, Math.min(1, value));
      if (next === laid) return 0;
      laid = next;
      const now = Math.floor(laid * laying.length + 1e-9);
      for (const i of laying) { // the mortar bed shows with its brick
        const shown = order.get(i) < laid * laying.length, cell = cells[i];
        q.setFromAxisAngle(up, cell.yaw);
        mortar.setMatrixAt(i, m.compose(at.set(cell.x, cell.y, cell.z), q, shown ? size.set(cell.len, BH, BT * .8) : size.set(0, 0, 0)));
      }
      mortar.instanceMatrix.needsUpdate = true;
      return now - was; // bricks put in since the last call
    },
    onTap() { flared = false; sound(reaction.trigger() ? 'torch' : 'bricksStack'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      topCells.forEach((i, k) => {
        const hop = pop ? Math.sin(Math.PI * Math.max(0, Math.min(1, (pop - (k % 12) * .05) / .3))) : 0;
        place(i, hop * .25 * calm, hop * .15);
      });
      for (const i of laying) if (!topSet.has(i)) place(i); // the bricks being laid drop in
      bricks.instanceMatrix.needsUpdate = true;
      for (const torch of torches) torch.update(dt, flare, calm);
      if (flare > .6 && !flared && sparkles) { flared = true; for (const torch of torches) sparkles.emit(torch.top(), { amount: 8, spread: .2, speed: 1, size: .07, life: 1.2, tint: 0xffc060 }); }
    },
    reset() { reaction.reset(); },
  };
}

/** A heap of loose bricks. Taps: they hop one by one into a neat row; then the row bounces and they go back to the heap. */
export function createBrickPile({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Brick pile', x, 0, z, yaw);
  const random = seededRandom(31);
  const pile = [];
  for (let k = 0; k < 14; k++) {
    const brick = kit.mesh(kit.box, kit.matte(BRICKS[k % BRICKS.length]), 0, 0, 0, BRICK.length, BRICK.height, BRICK.thick * .7, root);
    const heap = { x: (random() - .5) * .7, y: .07 + Math.floor(k / 5) * .13, z: (random() - .5) * .7, yaw: random() * Math.PI };
    const line = { x: -1 + (k % 7) * .32, y: .07 + Math.floor(k / 7) * .13, z: .9, yaw: 0 };
    brick.position.set(heap.x, heap.y, heap.z);
    brick.rotation.y = heap.yaw;
    pile.push({ brick, heap, line, k });
  }
  // A pallet of neat stacks behind the heap (scenery).
  const pallet = addGroup(THREE, root, 'Brick pallet', .2, 0, -.9);
  kit.mesh(kit.box, lambert(THREE, 0x8a6440), 0, .06, 0, 1.3, .12, .9, pallet);
  for (let c = 0; c < 6; c++) for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++)
    kit.mesh(kit.box, kit.matte(BRICKS[(c + k + j) % BRICKS.length]), -.45 + k * .3 + (c % 2) * .1, .18 + c * .13, -.2 + j * .4, .28, .11, .2, pallet);
  batchStaticMeshes(THREE, pallet);
  const hit = createHitBox(THREE, root, { radius: 1.1, y: .4, name: 'brick-pile hit area' });
  let neat = 0, bounce = 0, row = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1,
    apply(t) { row = t; },
    rest() { row = 0; } });
  return {
    id: 'brick-pile', object: root, hit,
    onTap() { reaction.trigger(); sound('bricksStack'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .5 : 1;
      for (const { brick, heap, line, k } of pile) {
        // In order: hop across into the row, wait, then all hop back together.
        const go = smooth((row - k * .025) / .25) * (1 - smooth((row - .72) / .25));
        const arc = Math.sin(Math.PI * go) * .4 * calm;
        brick.position.set(heap.x + (line.x - heap.x) * go, heap.y + (line.y - heap.y) * go + arc, heap.z + (line.z - heap.z) * go);
        brick.rotation.y = heap.yaw + (line.yaw - heap.yaw) * go;
      }
    },
    reset() { reaction.reset(); },
  };
}

/** Builder's things: a wheelbarrow of bricks, a mortar tub with a trowel, a sand heap and buckets (scenery, batched). */
export function createBuilderProps({ THREE, scene, kit }, { barrow, tub, sand }) {
  const group = addGroup(THREE, scene, 'Builder props');
  const metal = lambert(THREE, 0x6a7a8a), wood = lambert(THREE, 0x8a6440), tyre = lambert(THREE, 0x2a2a2e), mortar = lambert(THREE, 0xc8c0b0), sandy = lambert(THREE, 0xd8c08a);
  const b = addGroup(THREE, group, 'Wheelbarrow', barrow.x, 0, barrow.z, barrow.yaw ?? 0);
  kit.mesh(new THREE.CylinderGeometry(.45, .3, .35, 4, 1, true).rotateY(Math.PI / 4), lambert(THREE, 0x4a7a5a, { side: THREE.DoubleSide }), 0, .55, 0, 1.2, 1, .8, b);
  kit.mesh(new THREE.TorusGeometry(.18, .06, 5, 10).rotateY(Math.PI / 2), tyre, .7, .2, 0, 1, 1, 1, b);
  for (const s of [-1, 1]) { kit.mesh(kit.box, wood, -.4, .5, s * .22, 1.3, .05, .05, b); kit.mesh(kit.box, metal, -.25, .2, s * .22, .04, .4, .04, b); }
  for (let k = 0; k < 6; k++) kit.mesh(kit.box, kit.matte(BRICKS[k % BRICKS.length]), -.15 + (k % 3) * .15, .7 + Math.floor(k / 3) * .12, (k % 2 - .5) * .2, .14, .1, .24, b);
  const t = addGroup(THREE, group, 'Mortar tub', tub.x, 0, tub.z, tub.yaw ?? 0);
  kit.mesh(new THREE.CylinderGeometry(.45, .38, .3, 10), lambert(THREE, 0x3a3a40), 0, .15, 0, 1, 1, 1, t);
  kit.mesh(new THREE.CylinderGeometry(.42, .42, .02, 10), mortar, 0, .28, 0, 1, 1, 1, t);
  const trowel = addGroup(THREE, t, 'Trowel', .1, .32, .05);
  trowel.rotation.z = .5;
  kit.mesh(kit.box, metal, 0, 0, 0, .22, .015, .14, trowel);
  kit.mesh(kit.box, wood, .18, .04, 0, .14, .04, .04, trowel);
  kit.mesh(new THREE.CylinderGeometry(.16, .13, .3, 8), lambert(THREE, 0x8a8a90), .75, .15, .3, 1, 1, 1, t);
  kit.mesh(new THREE.CylinderGeometry(.14, .14, .02, 8), lambert(THREE, 0x6a8ab0), .75, .29, .3, 1, 1, 1, t);
  kit.mesh(kit.facet, sandy, sand.x, .1, sand.z, .9, .45, .8, group);
  kit.mesh(kit.box, wood, sand.x + .6, .3, sand.z + .2, .05, .6, .05, group).rotation.z = .5; // a spade in the sand
  batchStaticMeshes(THREE, group);
  return group;
}

/** An owl on an old birch stump. Taps: two soft hoots and a slow look round; then she spreads her wings and settles. */
export function createOwl({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Owl', x, 0, z, yaw);
  const birch = lambert(THREE, 0xe8e4dc), mark = lambert(THREE, 0x2a2a2e), brown = lambert(THREE, 0x8a6a4a), cream = lambert(THREE, 0xe8d8b8), eyeRing = lambert(THREE, 0xffd84a), pupil = lambert(THREE, 0x1f1a24), beak = lambert(THREE, 0x5a4a3a);
  const stump = addGroup(THREE, root, 'Birch stump');
  kit.mesh(new THREE.CylinderGeometry(.2, .26, 1.3, 7).translate(0, .65, 0), birch, 0, 0, 0, 1, 1, 1, stump);
  for (let k = 0; k < 6; k++) kit.mesh(kit.box, mark, Math.sin(k * 2) * .2, .2 + k * .19, Math.cos(k * 2) * .2, .12, .03, .05, stump).rotation.y = k * 2;
  kit.mesh(kit.box, birch, .3, 1.05, 0, .5, .06, .06, stump).rotation.z = .5;
  batchStaticMeshes(THREE, stump);
  const owl = addGroup(THREE, root, 'Owl body', 0, 1.3, 0);
  kit.mesh(kit.round, brown, 0, .2, 0, .18, .24, .16, owl);
  kit.mesh(kit.round, cream, 0, .17, .08, .12, .17, .09, owl);
  const head = addGroup(THREE, owl, 'Owl head', 0, .45, 0);
  kit.mesh(kit.round, brown, 0, 0, 0, .17, .14, .15, head);
  for (const s of [-1, 1]) {
    kit.mesh(kit.round, cream, s * .07, 0, .1, .07, .07, .04, head);
    kit.mesh(kit.round, eyeRing, s * .07, 0, .13, .045, .045, .02, head);
    kit.mesh(kit.round, pupil, s * .07, 0, .145, .022, .022, .01, head);
    kit.mesh(new THREE.ConeGeometry(.04, .1, 4), brown, s * .11, .14, 0, 1, 1, 1, head).rotation.z = -s * .3;
  }
  kit.mesh(new THREE.ConeGeometry(.02, .06, 4).rotateX(Math.PI), beak, 0, -.05, .14, 1, 1, 1, head);
  const wings = [-1, 1].map(s => { const p = addGroup(THREE, owl, 'Owl wing', s * .16, .3, 0); kit.mesh(kit.round, brown, s * .05, -.1, 0, .06, .18, .13, p); return { p, s }; });
  const hit = createHitBox(THREE, root, { radius: .7, y: 1.1, name: 'owl hit area' });
  let look = 0, spread = 0, clock = x, beat = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { look = variation ? 0 : t; spread = variation ? hold(t, 0, .7, .3) : 0; },
    rest() { look = 0; spread = 0; } });
  return {
    id: 'owl', object: root, hit,
    get busy() { return reaction.active; }, // a story action should not tap it again mid-reaction
    onTap() { sound(reaction.trigger() ? 'owlFlap' : 'hoot'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      clock += dt * .6; beat += dt * 5;
      // Idle: a slow turn of the head now and then; on a tap, a look all round.
      head.rotation.y = Math.sin(clock) * .5 * calm + Math.sin(Math.PI * 2 * smooth(look)) * 1.2 * calm;
      head.rotation.z = Math.sin(clock * 1.7) * .08 * calm;
      for (const { p, s } of wings) p.rotation.z = s * spread * (1.1 + Math.sin(beat) * .2);
      owl.position.y = 1.3 + spread * .05;
    },
    reset() { reaction.reset(); },
  };
}

/** Two woolly sheep. Taps: they lift their heads and baa; then they give happy little hops. */
export function createSheep({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Sheep', x, 0, z, yaw);
  const wool = lambert(THREE, 0xf2eee6), face = lambert(THREE, 0x2a2628), eye = lambert(THREE, 0xffffff);
  const flock = [0, 1].map(k => {
    const sheep = addGroup(THREE, root, 'Sheep body', (k - .5) * 1, 0, k * .3);
    sheep.rotation.y = (k - .5) * .8;
    for (let p = 0; p < 7; p++) kit.mesh(kit.round, wool, (p % 3 - 1) * .14, .5 + (p % 2) * .1, -.2 + Math.floor(p / 2) * .14, .2, .18, .2, sheep);
    for (const [lx, lz] of [[-.1, .18], [.1, .18], [-.1, -.18], [.1, -.18]]) kit.mesh(kit.box, face, lx, .2, lz, .05, .4, .05, sheep);
    const head = addGroup(THREE, sheep, 'Sheep head', 0, .55, .32);
    kit.mesh(kit.round, face, 0, 0, .06, .09, .1, .12, head);
    kit.mesh(kit.round, wool, 0, .08, 0, .1, .06, .1, head);
    for (const s of [-1, 1]) { kit.mesh(kit.round, face, s * .1, .02, 0, .07, .025, .035, head); kit.mesh(kit.round, eye, s * .05, .03, .14, .015, .015, .01, head); }
    return { sheep, head, k };
  });
  const hit = createHitBox(THREE, root, { radius: .9, y: .5, name: 'sheep hit area' });
  let baa = 0, hop = 0, graze = z;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { baa = variation ? 0 : hold(t, 0, .75); hop = variation ? t : 0; },
    rest() { baa = 0; hop = 0; } });
  return {
    id: 'sheep', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'sheepHop' : 'baa'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      graze += dt * .5;
      for (const { sheep, head, k } of flock) {
        const down = (.5 + .5 * Math.sin(graze + k * 2)) * (1 - baa);
        head.rotation.x = .7 * down - .3 * baa;
        const jump = hop ? Math.sin(Math.PI * Math.max(0, Math.min(1, (hop - k * .3) / .35))) : 0;
        sheep.position.y = jump * .35 * calm;
      }
    },
    reset() { reaction.reset(); },
  };
}

/** Birches (white trunks with dark marks) and tall poplars round the site (scenery, batched). Returns spots. */
export function createNightWoods({ THREE, scene, kit }, { seed = 9, count = 64, keepOut = () => false }) {
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Birch and poplar woods');
  const birch = lambert(THREE, 0xe0dcd4), mark = lambert(THREE, 0x2a2a2e), leaves = [0x5e8a54, 0x6e9a5a, 0x527a4c].map(c => lambert(THREE, c)), poplar = [0x426a4e, 0x4e7654].map(c => lambert(THREE, c)), bark = lambert(THREE, 0x5a4a3a);
  const spots = [];
  for (let i = 0; i < count; i++) {
    const a = random() * TAU, r = 10 + random() * 17, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (keepOut(x, z)) continue;
    const s = .8 + random() * .5;
    if (i % 3) { // a birch: one or two slim white trunks, light round crowns
      for (let t = 0; t < 1 + (i % 2); t++) {
        const tx = x + t * .4, tz = z + t * .2, h = (3 + random()) * s;
        kit.mesh(new THREE.CylinderGeometry(.09, .13, 1, 6).translate(0, .5, 0), birch, tx, 0, tz, s, h, s, group);
        for (let k = 0; k < 4; k++) kit.mesh(kit.box, mark, tx, .4 + k * h * .2, tz + .1 * s, .14 * s, .04, .05, group);
        for (let k = 0; k < 3; k++) kit.mesh(kit.round, leaves[(i + k) % 3], tx + (k - 1) * .4 * s, h * (.85 + k * .08), tz + (random() - .5) * .4, .7 * s, .6 * s, .6 * s, group);
      }
      spots.push({ x, z, h: 3.6 * s, w: 1.4 * s });
    } else { // a poplar: a tall narrow column
      kit.mesh(new THREE.CylinderGeometry(.12, .16, 1.2, 6).translate(0, .6, 0), bark, x, 0, z, s, s, s, group);
      kit.mesh(kit.round, poplar[i % 2], x, 3.2 * s, z, .75 * s, 2.6 * s, .75 * s, group);
      spots.push({ x, z, h: 5.6 * s, w: 1.4 * s });
    }
  }
  batchStaticMeshes(THREE, group);
  return { group, spots };
}

/** Stars over the night sky (one instanced draw) that twinkle softly. */
export function createStars({ THREE, scene, reducedMotion = () => false }, { count = 220, seed = 5, radius = 74 }) {
  const random = seededRandom(seed);
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.16, 0), new THREE.MeshBasicMaterial({ color: 0xfff8e0, fog: false }), count);
  stars.name = 'Stars';
  stars.frustumCulled = false;
  const spots = Array.from({ length: count }, () => {
    const a = random() * TAU, e = .12 + Math.asin(random()) * .95; // more stars higher up
    return { p: new THREE.Vector3(Math.cos(e) * Math.sin(a) * radius, Math.sin(e) * radius, Math.cos(e) * Math.cos(a) * radius), s: .6 + random() * 1.2, phase: random() * TAU };
  });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), scale = new THREE.Vector3();
  let clock = 0;
  const draw = () => {
    spots.forEach(({ p, s, phase }, i) => stars.setMatrixAt(i, m.compose(p, q, scale.setScalar(s * (.75 + .25 * Math.sin(clock * 1.3 + phase))))));
    stars.instanceMatrix.needsUpdate = true;
  };
  draw();
  scene.add(stars);
  return { update(dt) { clock += dt * (reducedMotion() ? .3 : 1); draw(); } };
}
