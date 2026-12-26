// The hospital playroom: warm walls, a big window with rain, a round rug and soft things.
import { createOutside, sideFrame, wallWithHoles } from '../../core/outside.js';
import { TAU } from './props.js';

export const PLAYROOM = Object.freeze({ half: 7, back: -5.6, front: 7.4, height: 5.4 });
export const WINDOW = Object.freeze({ x: 0, y: 3, w: 4.6, h: 2.6 });
/** The window in each side wall: { c, y, w, h } (core/outside.js). */
export const SIDE_WINDOW = Object.freeze({ c: 1.2, y: 3, w: 3.4, h: 2.2 });

export function createPlayroom(THREE, scene, kit) {
  const hall = kit.group(scene, 'Playroom'), own = kit.shapes(kit.group(hall, 'Playroom parts', .0037, .0023, .0029)), { half: H, back: B, front: F, height: T } = PLAYROOM;
  for (let i = 0; i < 14; i++) own.box(i % 2 ? 0xd9a873 : 0xe0b27e, -H + .5 + i, -.1, (B + F) / 2, .985, .2, F - B);
  wallWithHoles(own, 0xfbe8c8, 'x', { at: B - .2, from: -H - .4, to: H + .4, height: T, holes: [{ c: WINDOW.x, y: WINDOW.y, w: WINDOW.w, h: WINDOW.h }] });
  for (const side of [-1, 1]) { wallWithHoles(own, 0xf6dcc0, 'z', { at: side * (H + .2), from: B, to: F, height: T, holes: [SIDE_WINDOW] }); sideFrame(own, 0xffffff, side * (H + .2), SIDE_WINDOW); }
  createRainyTown(THREE, scene, kit);
  own.box(0x9fd0c8, 0, .55, B + .02, H * 2, 1.1, .05); own.box(0xffffff, 0, 1.13, B + .05, H * 2, .08, .08);
  const { x, y, w, h } = WINDOW;
  for (const dx of [-w / 2, 0, w / 2]) own.box(0xffffff, x + dx, y, B + .14, .11, h + .11, .08); for (const dy of [-h / 2, h / 2]) own.box(0xffffff, x, y + dy, B + .14, w + .11, .11, .08); own.box(0xe8dcc8, x, y - h / 2 - .12, B + .2, w + .5, .1, .34);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) own.pipe(i % 2 ? 0xff9a7a : 0xff8a6a, side * (w / 2 + .2 + i * .22), y - .05, B + .22, .12, .15, h + .5, 8);
  // Drawings on the wall, a round rug and a potted plant.
  for (const [px, tint] of [[-5, 0xffd23a], [-3.7, 0x6fb0f0], [4.4, 0xff8fb4]]) { own.box(0xffffff, px, 2.7 + (px % 1) * .2, B + .03, .95, .75, .03); own.ball(tint, px, 2.7 + (px % 1) * .2, B + .07, .24, .2, .012); }
  own.pipe(0xff9a7a, 0, .012, .2, 3.3, 3.3, .02, 48); own.pipe(0xffe0b0, 0, .026, .2, 2.7, 2.7, .012, 48);
  own.pipe(0xd9704a, 6.2, .35, -4.8, .36, .28, .7, 14); for (let i = 0; i < 7; i++) own.ball(i % 2 ? 0x3f9e4a : 0x57b85a, 6.2 + Math.sin(i) * .3, 1 + (i % 3) * .25, -4.8 + Math.cos(i * 2) * .25, .28, .34, .2);
}

/** Rain: drops that run down the window, and long streaks falling all over the town outside. */
export function createRain(THREE, scene, kit) {
  const { x, y, w, h } = WINDOW, drops = Array.from({ length: 26 }, (_, i) => {
    const drop = kit.group(scene, 'Rain drop'); kit.shapes(drop).box(0xd5ecff, 0, 0, 0, .022, .2, .01);
    return { drop, x: x - w / 2 + .15 + (i * .73) % (w - .3), phase: (i * .37) % 1 };
  });
  // The streaks repeat every STEP units of height, so their fall never shows a seam.
  const STEP = 6, COUNT = 260, streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(.035, .9, .035), new THREE.MeshBasicMaterial({ color: 0xa9c0d8 }), COUNT * 3), matrix = new THREE.Matrix4();
  for (let i = 0; i < COUNT; i++) { const a = Math.PI + ((i * .618034) % 1 - .5) * 4.6, r = 11.5 + 30 * Math.sqrt((i * .4142) % 1), up = (i * 2.7) % STEP; /* none in front, where the camera is */ for (let k = 0; k < 3; k++) streaks.setMatrixAt(i * 3 + k, matrix.makeTranslation(Math.sin(a) * r, up + k * STEP, Math.cos(a) * r)); }
  streaks.name = 'Falling rain'; streaks.frustumCulled = false; scene.add(streaks);
  let time = 0;
  return {
    update(dt) { time += dt; streaks.position.y = -(time * 11) % STEP; for (const { drop, x: at, phase } of drops) { const u = (time * .55 + phase) % 1; drop.position.set(at, y + h / 2 - .14 - u * (h - .28), PLAYROOM.back + .08); } },
    reset() { time = 0; },
  };
}

/** The hospital garden and the town in the rain, with warm lights in the windows. */
function createRainyTown(THREE, scene, kit) {
  const out = createOutside(THREE, scene, kit.shapes, { sky: { below: 0x5f7a72, horizon: 0x9fb2c4, above: 0x566a86 }, tints: [0x5f9a68, 0x578f60, 0x68a470, 0x4f8659], edge: 0x7f9a98 }), { own, local } = out, LIT = 0xffdc8a;
  // The garden: a winding path with puddles, benches, flower beds, lamps and a small fountain.
  for (let i = 0; i < 30; i++) own.pipe(0xa8a8b0, 3.4 * Math.sin(i * .24), .02, -7.4 - i * .62, .95, .95, .05, 9);
  for (let i = 0; i < 22; i++) { const x = -15 + (i * 6.7) % 30, z = -8.4 - (i * 3.3) % 15; own.pipe(0x9fc0dc, x, .035, z, .5 + (i % 3) * .25, .5 + (i % 3) * .25, .03, 14); own.pipe(0xc8e0f0, x + .1, .055, z, .22, .22, .02, 12); }
  for (const side of [-1, 1]) for (let bed = 0; bed < 3; bed++) { const x = side * (7.4 + bed * 1.6), z = -10 - bed * 3.6; own.pipe(0x7a5a48, x, .08, z, 1.3, 1.4, .16, 16); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .2 + .9 * ((i * .618) % 1); own.pipe(0x4f9a4a, x + Math.sin(a) * r, .35, z + Math.cos(a) * r, .03, .03, .5, 5); own.ball([0xff8fb4, 0xffd23a, 0xffffff, 0xb07af0][(i + bed) % 4], x + Math.sin(a) * r, .64, z + Math.cos(a) * r, .17, .13, .17); } }
  for (const [x, z, yaw] of [[-4.6, -11, .4], [4.8, -14.5, -.4], [-5, -18, .5]]) { const o = local(x, z, yaw); o.box(0xb07c4c, 0, .5, 0, 1.9, .1, .55); o.box(0xb07c4c, 0, .9, -.26, 1.9, .45, .08); for (const dx of [-.75, .75]) o.box(0x4a5468, dx, .25, 0, .1, .5, .5); }
  for (const [x, z] of [[-3.4, -8.8], [3.8, -11.4], [-3.6, -15], [3.6, -18.6], [-11, -13], [11.6, -14], [-13, -21], [13, -22]]) { own.pipe(0x3a4458, x, 1.4, z, .06, .1, 2.8, 7); own.ball(LIT, x, 2.95, z, .3); own.cone(0x3a4458, x, 3.32, z, .36, .3, 10); }
  own.pipe(0xc8ccd4, 0, .25, -21, 2.3, 2.5, .5, 20); own.pipe(0x7fb0d0, 0, .5, -21, 2, 2, .06, 20); own.pipe(0xc8ccd4, 0, 1, -21, .2, .3, 1.4, 10); own.pipe(0xc8ccd4, 0, 1.7, -21, .9, .4, .3, 14);
  // People under bright umbrellas.
  for (const [i, [x, z]] of [[-1.6, -13.4], [2.2, -16.8], [-7.6, -15.6], [8.8, -18.4], [-9, -24.2], [5.6, -24.4], [14.4, -24.2], [-17, -24.4]].entries()) { const tint = [0xe8493f, 0xffc21f, 0x3f8fd8, 0xff8fb4, 0x57b85a, 0xff8a1f, 0x8a6ae0, 0x35b5a8][i]; own.pipe([0x3f6fa8, 0xffb03a, 0xc85a7a][i % 3], x, .75, z, .2, .32, .95, 9); for (const dx of [-.13, .13]) own.pipe(0x3a4458, x + dx, .18, z, .08, .1, .36, 6); own.ball([0xf2c49a, 0xc98a5a, 0x8a5a3a][i % 3], x, 1.42, z, .24); own.pipe(0x8a5a38, x + .28, 1.6, z, .025, .025, 1.3, 5); own.cone(tint, x + .2, 2.36, z, 1, .5, 10); }
  // A wet street with cars, a red bus and shops, and the other wings of the hospital.
  own.box(0x5f6a7a, 0, .03, -28, 120, .06, 5); for (let i = 0; i < 30; i++) own.box(0xe8ecf0, -58 + i * 4, .07, -28, 1.6, .02, .16); own.box(0xb0b4bc, 0, .08, -25, 120, .16, 1);
  for (const [x, z, yaw, tint] of [[-15, -27, 0, 0x3f8fd8], [9, -27, 0, 0xffc21f], [-6, -29.2, Math.PI, 0x57b85a], [20, -29.2, Math.PI, 0xf0f0f0], [-30, -29.2, Math.PI, 0xe8493f]]) out.car(x, z, yaw, tint);
  const bus = local(0, -26.8); bus.box(0xd8443a, 0, 1.6, 0, 6.4, 2.4, 1.8); bus.box(0xffffff, 0, 2.85, 0, 6.4, .14, 1.8); for (let i = 0; i < 6; i++) for (const side of [-1, 1]) bus.box(LIT, -2.6 + i * 1.04, 1.95, side * .92, .8, .8, .04); for (const dx of [-2, 2]) for (const side of [-1, 1]) bus.ball(0x2a2f3a, dx, .45, side * .85, .45, .45, .14);
  for (let i = 0; i < 13; i++) { const x = -36 + i * 6, h = 3.4 + (i * 1.7) % 2.4, z = -34; own.box([0xc89a84, 0x9aa8bc, 0xd0b88c, 0xa88aa0][i % 4], x, h / 2, z, 5.2, h, 4.6); own.box(0x5a5468, x, h + .15, z, 5.6, .3, 5); own.box(LIT, x, 1.2, z + 2.33, 3.6, 1.5, .06); own.box([0xe8493f, 0x35b5a8, 0xffc21f][i % 3], x, 2.15, z + 2.7, 4.2, .14, .9).rotation.x = .25; for (const dx of [-1.4, 0, 1.4]) own.box(i % 3 ? LIT : 0x6a7a94, x + dx, h - .7, z + 2.33, .8, .8, .06); }
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, r = 46 + (i % 4) * 3, x = Math.sin(a) * r, z = Math.cos(a) * r; out.block(x, z, 3.6, 6 + (i * 3.7) % 9, [0x7a8aa2, 0x8a94a8, 0x6a7c96][i % 3], i % 3 ? LIT : 0x5f7090); }
  for (const side of [-1, 1]) { const o = local(side * 21, 2, side * -Math.PI / 2); o.box(0xe8dcc8, 0, 3.6, 0, 22, 7.2, 6); o.box(0x9fd0c8, 0, 7.3, 0, 22.5, .3, 6.5); for (let i = 0; i < 9; i++) for (let row = 0; row < 3; row++) { o.box(0xffffff, -9.6 + i * 2.4, 1.5 + row * 2.2, 3.02, 1.5, 1.4, .06); o.box((i * 3 + row) % 4 ? LIT : 0x6a7a94, -9.6 + i * 2.4, 1.5 + row * 2.2, 3.06, 1.25, 1.15, .06); } }
  out.trees(90, 16, 44, [0x4f8a58, 0x457c50, 0x5f9862], (x, z) => !(z < -24 && z > -38) && !(Math.abs(x) > 14 && z > -12) && !(Math.abs(x) < 7 && z < 0) && z < 14);
  // Low rain clouds.
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 40 + (i * 7) % 38; own.ball([0x74859c, 0x8292a8, 0x687a92][i % 3], Math.sin(a) * r, 25 + (i % 4) * 2.4, Math.cos(a) * r, 8, 2.2, 5); }
}
