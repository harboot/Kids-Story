import { addGroup } from '../../core/geometry.js';

// The stone houses of Isaac's England, one model for every scene: a plinth and corner
// stones, a pitched roof with overhanging eaves and rows of tiles, closed gable ends,
// framed windows with mullions, an arched door with its step and hood, and tall chimneys.
// The front faces +z, the ridge runs along x.

/** Materials shared by the houses of one scene; `lit` windows glow (evening and night). */
export function houseMaterials(THREE, kit, { wall = 0xd8c6a0, roof = 0x8a4e3a, lit = false, glow = 0xffd070 } = {}) {
  const tone = (color, k) => new THREE.Color(color).multiplyScalar(k).getHex();
  return {
    wall: kit.matte(wall), stone: kit.matte(tone(wall, .82)), trim: kit.matte(0xece0c4), plinth: kit.matte(tone(wall, .66)),
    roof: kit.matte(roof), tile: kit.matte(tone(roof, 1.18)), ridge: kit.matte(tone(roof, .72)), wood: kit.matte(0x5a3a26),
    glass: lit ? kit.matte(glow, { emissive: 0xa06c1c }) : kit.matte(0x5a7894), bar: kit.matte(0x4a3424), pot: kit.matte(0xb4663e),
  };
}

export function createHouse(THREE, parent, kit, paint, { x = 0, y = 0, z = 0, yaw = 0, w = 5, h = 3, d = 3.4, name = 'House', chimneys = 2, door = true, detail = true } = {}) {
  const { mesh, box, round } = kit, house = addGroup(THREE, parent, name, x, y, z, yaw);
  const put = (material, px, py, pz, sx, sy, sz) => mesh(box, material, px, py, pz, sx, sy, sz, house);
  const front = d / 2, rise = d * .52, eave = .28, slope = Math.atan2(rise, d / 2), long = Math.hypot(d / 2, rise) * (1 + eave / (d / 2));
  put(paint.wall, 0, h / 2, 0, w, h, d);
  put(paint.plinth, 0, .16, 0, w + .16, .32, d + .16);
  put(paint.trim, 0, h - .06, 0, w + .1, .12, d + .1);
  // Both gable ends, closed to the ridge.
  const shape = new THREE.Shape(); shape.moveTo(-d / 2, 0); shape.lineTo(d / 2, 0); shape.lineTo(0, rise); shape.closePath();
  const gable = new THREE.ExtrudeGeometry(shape, { depth: .14, bevelEnabled: false }).translate(0, 0, -.07).rotateY(Math.PI / 2);
  for (const s of [-1, 1]) mesh(gable, paint.wall, s * (w / 2 - .07), h, 0, 1, 1, 1, house);
  // The two sides of the roof with their rows of tiles, the ridge and the eave boards.
  const span = w + eave * 2;
  for (const s of [-1, 1]) {
    const at = (along, lift) => [h + rise - Math.sin(slope) * along + Math.cos(slope) * lift, s * (Math.cos(slope) * along + Math.sin(slope) * lift)];
    const [py, pz] = at(long / 2, .05);
    put(paint.roof, 0, py, pz, span, .1, long).rotation.x = s * slope;
    const rows = detail ? Math.max(4, Math.round(long / .42)) : 3;
    for (let i = 1; i <= rows; i++) { const [ry, rz] = at(long * i / rows - .05, .12); put(i % 2 ? paint.tile : paint.ridge, 0, ry, rz, span + .02, .05, .1).rotation.x = s * slope; }
  }
  put(paint.ridge, 0, h + rise + .1, 0, span + .1, .16, .2);
  // Chimneys rising from the ends of the roof, each with its pots.
  for (const s of [1, -1].slice(0, chimneys)) {
    const cx = s * (w / 2 - .42);
    put(paint.stone, cx, h + rise * .5 + .55, 0, .5, rise + 1.1, .56); put(paint.trim, cx, h + rise + 1.14, 0, .64, .12, .7);
    for (const dz of [-.15, .15]) mesh(new THREE.CylinderGeometry(.08, .11, .34, 8), paint.pot, cx, h + rise + 1.36, dz, 1, 1, 1, house);
  }
  // A window in its stone frame, with a sill, a lintel and leaded bars.
  const window = (px, py, face, ww = .7, wh = .72) => {
    const zf = face * front;
    put(paint.trim, px, py, zf + face * .02, ww + .18, wh + .14, .06); put(paint.glass, px, py, zf + face * .055, ww, wh, .02);
    put(paint.bar, px, py, zf + face * .07, .05, wh, .02); if (detail) put(paint.bar, px, py, zf + face * .07, ww, .04, .02);
    if (detail) { put(paint.stone, px, py - wh / 2 - .1, zf + face * .08, ww + .28, .09, .16); put(paint.stone, px, py + wh / 2 + .12, zf + face * .05, ww + .26, .11, .1); }
  };
  const bays = Math.max(2, Math.round(w / 1.6)), upper = h > 2.7;
  const places = Array.from({ length: bays }, (_, i) => -w / 2 + (i + .5) * w / bays);
  const doorAt = door ? places[Math.floor((bays - 1) / 2)] : null;
  for (const px of places) {
    if (px !== doorAt) window(px, upper ? h * .3 : h * .5, 1);
    if (upper) window(px, h * .73, 1, .62, .6);
    if (detail) window(px, upper ? h * .3 : h * .5, -1);
  }
  if (door) {
    const tall = Math.min(1.55, h * .6);
    put(paint.trim, doorAt, tall / 2, front + .03, .96, tall, .08); put(paint.wood, doorAt, tall / 2, front + .075, .72, tall - .06, .05);
    mesh(new THREE.CircleGeometry(.48, 14, 0, Math.PI), paint.trim, doorAt, tall, front + .08, 1, 1, 1, house); mesh(new THREE.CircleGeometry(.36, 14, 0, Math.PI), paint.wood, doorAt, tall - .03, front + .11, 1, 1, 1, house);
    mesh(round, paint.pot, doorAt + .22, tall * .5, front + .12, .045, .045, .045, house);
    put(paint.stone, doorAt, .07, front + .3, 1.15, .14, .46);
    if (detail) for (const s of [-1, 1]) { put(paint.wood, doorAt + s * .56, tall + .2, front + .2, .07, .07, .42); put(paint.roof, doorAt + s * .33, tall + .62, front + .24, .8, .08, .55).rotation.z = -s * .42; }
  }
  if (detail) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i * .34 + .5 < h - .2; i++) put(paint.trim, sx * (w / 2 - (i % 2 ? .1 : .17)), .5 + i * .34, sz * (d / 2 - (i % 2 ? .17 : .1)), i % 2 ? .24 : .38, .22, i % 2 ? .38 : .24);
    // A little round window high in each gable.
    for (const s of [-1, 1]) { mesh(new THREE.CircleGeometry(.24, 14), paint.glass, s * (w / 2 + .012), h + rise * .34, 0, 1, 1, 1, house).rotation.y = s * Math.PI / 2; mesh(new THREE.TorusGeometry(.26, .045, 5, 18), paint.trim, s * (w / 2 + .02), h + rise * .34, 0, 1, 1, 1, house).rotation.y = Math.PI / 2; }
  }
  return house;
}

/** A village church: the nave, a square tower with battlements and a slender spire. */
export function createChurch(THREE, parent, kit, paint, { x = 0, y = 0, z = 0, yaw = 0 } = {}) {
  const { mesh, box, round } = kit, church = addGroup(THREE, parent, 'Church', x, y, z, yaw);
  createHouse(THREE, church, kit, paint, { name: 'Church nave', x: 4, w: 8, h: 5, d: 4.5, chimneys: 0, door: false, detail: false });
  const put = (material, px, py, pz, sx, sy, sz) => mesh(box, material, px, py, pz, sx, sy, sz, church);
  put(paint.stone, -1.4, 5.2, 0, 3, 10.4, 3); put(paint.trim, -1.4, 10.45, 0, 3.3, .25, 3.3);
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) { put(paint.stone, -1.4 + i * 1.2, 10.85, s * 1.45, .55, .55, .3); put(paint.stone, -1.4 + s * 1.45, 10.85, i * 1.2, .3, .55, .55); }
  for (const y0 of [3, 6.2]) put(paint.trim, -1.4, y0, 0, 3.12, .16, 3.12);
  mesh(new THREE.ConeGeometry(1.45, 7.5, 8), paint.roof, -1.4, 14.3, 0, 1, 1, 1, church); mesh(round, paint.pot, -1.4, 18.2, 0, .2, .2, .2, church);
  for (const s of [-1, 1]) for (const px of [-.55, .55]) { put(paint.trim, -1.4 + px, 8.4, s * 1.52, .7, 1.6, .05); put(paint.bar, -1.4 + px, 8.35, s * 1.56, .44, 1.3, .03); }
  put(paint.wood, -1.4, 1.2, 1.53, 1.1, 2.4, .08);
  return church;
}
