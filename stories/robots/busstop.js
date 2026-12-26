// The bus stop in the rain: a shelter on a wide pavement, a wet road behind it and the town round about.
import { createOutside } from '../../core/outside.js';
import { TAU } from './props.js';

export const STOP = Object.freeze({ half: 7, back: -5.6, front: 7.4, height: 3.9 });
/** The shelter: its posts stand at x = +-half and z = back and front; `edge` is where the roof drips. */
export const SHELTER = Object.freeze({ half: 4.5, back: -2.2, front: 1.4, edge: 1.75, height: 3.9 });

export function createBusStop(THREE, scene, kit) {
  const hall = kit.group(scene, 'Bus stop'), own = kit.shapes(kit.group(hall, 'Bus stop parts', .0037, .0023, .0029)), { half: H, back: B, front: F, height: T, edge } = SHELTER;
  // A long pavement of big slabs, with a kerb at the road.
  own.box(0x8b93a2, 0, -.18, 7.2, 90, .34, 23.2);
  for (let i = -14; i <= 14; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) own.box(0x98a0ae, i * 1.5, -.008, -3.4 + j * 1.6, 1.44, .02, 1.54);
  own.box(0xd8dce4, 0, -.04, -4.45, 90, .1, .28);
  // Puddles.
  for (const [x, z, r] of [[-6.6, 1.2, .9], [6.2, -.4, .7], [-2.2, 4.6, .8], [4.4, 5.6, 1], [8.4, 2.8, .8], [-8.8, -2.4, .7]]) { own.pipe(0x7fa4c8, x, .006, z, r, r, .012, 20); own.pipe(0xb8d4ec, x + r * .2, .016, z - r * .15, r * .35, r * .35, .008, 14); }
  // The shelter: posts, a red roof, a frame for the glass at the back, a bench and a sign.
  for (const x of [-H, H]) for (const z of [B, F]) { own.pipe(0x3a4458, x, T / 2, z, .07, .08, T, 10); own.pipe(0x2a2f3a, x, .05, z, .16, .18, .1, 12); }
  own.box(0xe8493f, 0, T + .09, (B + edge) / 2, H * 2 + .7, .18, edge - B + .3); own.box(0xffffff, 0, T + .02, edge + .14, H * 2 + .7, .12, .06); own.box(0xfff2b0, 0, T - .03, -.2, 2.4, .05, .3);
  for (const x of [-H, -H / 3, H / 3, H]) own.box(0x3a4458, x, T / 2 + .35, B, .08, T - .7, .08); for (const y of [.75, T - .12]) own.box(0x3a4458, 0, y, B, H * 2, .08, .08);
  for (const x of [-3, 3]) { own.box(0xb07c4c, x, .62, B + .42, 2, .1, .5); own.box(0xb07c4c, x, 1.02, B + .14, 2, .34, .07); for (const dx of [-.8, .8]) own.box(0x4a5468, x + dx, .3, B + .42, .1, .56, .42); }
  own.box(0x3f8fd8, -1, 2.9, B + .07, 1.5, .62, .05); own.box(0xffffff, -1, 2.92, B + .11, 1.05, .34, .03); for (const dx of [-.3, 0, .3]) own.box(0x3f8fd8, -1 + dx, 2.95, B + .135, .2, .16, .012); for (const dx of [-.3, .3]) own.ball(0x2a2f3a, -1 + dx, 2.74, B + .13, .08, .08, .03);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(H * 2, T - .85), new THREE.MeshBasicMaterial({ color: 0xcfeaff, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false }));
  glass.name = 'Shelter glass'; glass.position.set(0, (T - .12 + .75) / 2, B - .02); hall.add(glass);
  createRainyTown(THREE, scene, kit);
}

/** Rain: drips from the roof's edge, and streaks falling round the stop and all over the town. */
export function createRain(THREE, scene, kit) {
  const { half, edge, height } = SHELTER, drops = Array.from({ length: 26 }, (_, i) => {
    const drop = kit.group(scene, 'Rain drop'); kit.shapes(drop).box(0xd5ecff, 0, 0, 0, .022, .2, .01);
    return { drop, x: -half + .2 + i * (half * 2 - .4) / 25, phase: (i * .37) % 1 };
  });
  // The streaks repeat every STEP units of height, so their fall never shows a seam.
  const STEP = 6, FAR_OFF = 260, NEAR = 130, streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(.028, .7, .028), new THREE.MeshBasicMaterial({ color: 0xbfd4ec }), (FAR_OFF + NEAR) * 3), matrix = new THREE.Matrix4();
  for (let i = 0; i < FAR_OFF + NEAR; i++) {
    const a = (i * .618034) % 1 * TAU, r = 11.5 + 30 * Math.sqrt((i * .4142) % 1), up = (i * 2.7) % STEP;
    let x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (i >= FAR_OFF) { x = -13 + (i * 7.31) % 26; z = -9 + (i * 3.17) % 18; if (Math.abs(x) < half + 3 && z > SHELTER.back - .6 && z < 8) z = SHELTER.back - .6 - (i % 7); }
    for (let k = 0; k < 3; k++) streaks.setMatrixAt(i * 3 + k, matrix.makeTranslation(x, up + k * STEP, z));
  }
  streaks.name = 'Falling rain'; streaks.frustumCulled = false; scene.add(streaks);
  let time = 0;
  return {
    update(dt) { time += dt; streaks.position.y = -(time * 11) % STEP; for (const { drop, x, phase } of drops) { const u = (time * .9 + phase) % 1; drop.position.set(x, height - .1 - u * u * (height - .2), edge + .16); } },
    reset() { time = 0; },
  };
}

/** The road, a garden and the town in the rain, with warm lights in the windows. */
function createRainyTown(THREE, scene, kit) {
  const out = createOutside(THREE, scene, kit.shapes, { sky: { below: 0x5f7a72, horizon: 0x9fb2c4, above: 0x566a86 }, tints: [0x5f9a68, 0x578f60, 0x68a470, 0x4f8659], edge: 0x7f9a98 }), { own, local } = out, LIT = 0xffdc8a;
  // The road behind the stop, and a garden with puddles, benches, flower beds, lamps and a fountain.
  own.box(0x5f6a7a, 0, .03, -6.6, 120, .06, 4.2); for (let i = 0; i < 30; i++) own.box(0xe8ecf0, -58 + i * 4, .07, -6.6, 1.6, .02, .14); out.car(9, -7.4, 0, 0x57b85a); out.car(-12, -5.7, Math.PI, 0xffc21f);
  for (let i = 0; i < 22; i++) { const x = -15 + (i * 6.7) % 30, z = -10.4 - (i * 3.3) % 13; own.pipe(0x9fc0dc, x, .035, z, .5 + (i % 3) * .25, .5 + (i % 3) * .25, .03, 14); own.pipe(0xc8e0f0, x + .1, .055, z, .22, .22, .02, 12); }
  for (const side of [-1, 1]) for (let bed = 0; bed < 3; bed++) { const x = side * (7.4 + bed * 1.6), z = -10 - bed * 3.6; own.pipe(0x7a5a48, x, .08, z, 1.3, 1.4, .16, 16); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .2 + .9 * ((i * .618) % 1); own.pipe(0x4f9a4a, x + Math.sin(a) * r, .35, z + Math.cos(a) * r, .03, .03, .5, 5); own.ball([0xff8fb4, 0xffd23a, 0xffffff, 0xb07af0][(i + bed) % 4], x + Math.sin(a) * r, .64, z + Math.cos(a) * r, .17, .13, .17); } }
  for (const [x, z, yaw] of [[-4.6, -11, .4], [4.8, -14.5, -.4], [-5, -18, .5]]) { const o = local(x, z, yaw); o.box(0xb07c4c, 0, .5, 0, 1.9, .1, .55); o.box(0xb07c4c, 0, .9, -.26, 1.9, .45, .08); for (const dx of [-.75, .75]) o.box(0x4a5468, dx, .25, 0, .1, .5, .5); }
  for (const [x, z] of [[-3.4, -9.6], [3.8, -11.4], [-3.6, -15], [3.6, -18.6], [-11, -13], [11.6, -14], [-13, -21], [13, -22]]) { own.pipe(0x3a4458, x, 1.4, z, .06, .1, 2.8, 7); own.ball(LIT, x, 2.95, z, .3); own.cone(0x3a4458, x, 3.32, z, .36, .3, 10); }
  own.pipe(0xc8ccd4, 0, .25, -21, 2.3, 2.5, .5, 20); own.pipe(0x7fb0d0, 0, .5, -21, 2, 2, .06, 20); own.pipe(0xc8ccd4, 0, 1, -21, .2, .3, 1.4, 10); own.pipe(0xc8ccd4, 0, 1.7, -21, .9, .4, .3, 14);
  // People under bright umbrellas.
  for (const [i, [x, z]] of [[-1.6, -13.4], [2.2, -16.8], [-7.6, -15.6], [8.8, -18.4], [-9, -24.2], [5.6, -24.4], [14.4, -24.2], [-17, -24.4]].entries()) { const tint = [0xe8493f, 0xffc21f, 0x3f8fd8, 0xff8fb4, 0x57b85a, 0xff8a1f, 0x8a6ae0, 0x35b5a8][i]; own.pipe([0x3f6fa8, 0xffb03a, 0xc85a7a][i % 3], x, .75, z, .2, .32, .95, 9); for (const dx of [-.13, .13]) own.pipe(0x3a4458, x + dx, .18, z, .08, .1, .36, 6); own.ball([0xf2c49a, 0xc98a5a, 0x8a5a3a][i % 3], x, 1.42, z, .24); own.pipe(0x8a5a38, x + .28, 1.6, z, .025, .025, 1.3, 5); own.cone(tint, x + .2, 2.36, z, 1, .5, 10); }
  // A wet street with cars, a red bus and shops, and tall buildings at the sides.
  own.box(0x5f6a7a, 0, .03, -28, 120, .06, 5); for (let i = 0; i < 30; i++) own.box(0xe8ecf0, -58 + i * 4, .07, -28, 1.6, .02, .16); own.box(0xb0b4bc, 0, .08, -25, 120, .16, 1);
  for (const [x, z, yaw, tint] of [[-15, -27, 0, 0x3f8fd8], [9, -27, 0, 0xffc21f], [-6, -29.2, Math.PI, 0x57b85a], [20, -29.2, Math.PI, 0xf0f0f0], [-30, -29.2, Math.PI, 0xe8493f]]) out.car(x, z, yaw, tint);
  const bus = local(0, -26.8); bus.box(0xd8443a, 0, 1.6, 0, 6.4, 2.4, 1.8); bus.box(0xffffff, 0, 2.85, 0, 6.4, .14, 1.8); for (let i = 0; i < 6; i++) for (const side of [-1, 1]) bus.box(LIT, -2.6 + i * 1.04, 1.95, side * .92, .8, .8, .04); for (const dx of [-2, 2]) for (const side of [-1, 1]) bus.ball(0x2a2f3a, dx, .45, side * .85, .45, .45, .14);
  for (let i = 0; i < 13; i++) { const x = -36 + i * 6, h = 3.4 + (i * 1.7) % 2.4, z = -34; own.box([0xc89a84, 0x9aa8bc, 0xd0b88c, 0xa88aa0][i % 4], x, h / 2, z, 5.2, h, 4.6); own.box(0x5a5468, x, h + .15, z, 5.6, .3, 5); own.box(LIT, x, 1.2, z + 2.33, 3.6, 1.5, .06); own.box([0xe8493f, 0x35b5a8, 0xffc21f][i % 3], x, 2.15, z + 2.7, 4.2, .14, .9).rotation.x = .25; for (const dx of [-1.4, 0, 1.4]) own.box(i % 3 ? LIT : 0x6a7a94, x + dx, h - .7, z + 2.33, .8, .8, .06); }
  for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, r = 46 + (i % 4) * 3, x = Math.sin(a) * r, z = Math.cos(a) * r; out.block(x, z, 3.6, 6 + (i * 3.7) % 9, [0x7a8aa2, 0x8a94a8, 0x6a7c96][i % 3], i % 3 ? LIT : 0x5f7090); }
  for (const side of [-1, 1]) { const o = local(side * 21, 2, side * -Math.PI / 2); o.box(0xe8dcc8, 0, 3.6, 0, 22, 7.2, 6); o.box(0x9fd0c8, 0, 7.3, 0, 22.5, .3, 6.5); for (let i = 0; i < 9; i++) for (let row = 0; row < 3; row++) { o.box(0xffffff, -9.6 + i * 2.4, 1.5 + row * 2.2, 3.02, 1.5, 1.4, .06); o.box((i * 3 + row) % 4 ? LIT : 0x6a7a94, -9.6 + i * 2.4, 1.5 + row * 2.2, 3.06, 1.25, 1.15, .06); } }
  out.trees(90, 16, 44, [0x4f8a58, 0x457c50, 0x5f9862], (x, z) => !(z < -24 && z > -38) && !(Math.abs(x) > 14 && z > -12) && !(Math.abs(x) < 7 && z < 0) && !(z > 8 && z < 34));
  // Across the pavement, in front of the stop: another street, a row of shops and a little park.
  own.box(0x5f6a7a, 0, .03, 21.5, 120, .06, 4.6); for (let i = 0; i < 30; i++) own.box(0xe8ecf0, -58 + i * 4, .07, 21.5, 1.6, .02, .16);
  for (const [x, z, yaw, tint] of [[-14, 20.5, 0, 0xffc21f], [11, 22.6, Math.PI, 0x3f8fd8], [27, 20.5, 0, 0x57b85a]]) out.car(x, z, yaw, tint);
  for (let i = 0; i < 13; i++) { const x = -36 + i * 6, h = 3.4 + (i * 2.3) % 2.4, z = 29; own.box([0x9aa8bc, 0xc89a84, 0xa88aa0, 0xd0b88c][i % 4], x, h / 2, z, 5.2, h, 4.6); own.box(0x5a5468, x, h + .15, z, 5.6, .3, 5); own.box(LIT, x, 1.2, z - 2.33, 3.6, 1.5, .06); own.box([0x35b5a8, 0xffc21f, 0xe8493f][i % 3], x, 2.15, z - 2.7, 4.2, .14, .9).rotation.x = -.25; for (const dx of [-1.4, 0, 1.4]) own.box(i % 3 ? LIT : 0x6a7a94, x + dx, h - .7, z - 2.33, .8, .8, .06); }
  for (const [x, z] of [[-9, 13], [-3, 17], [5, 16.4], [12, 12.6], [-14, 17]]) { own.pipe(0x3a4458, x, 1.4, z, .06, .1, 2.8, 7); own.ball(LIT, x, 2.95, z, .3); own.cone(0x3a4458, x, 3.32, z, .36, .3, 10); }
  for (const [x, z] of [[-7, 11.5], [8.4, 14], [1.6, 12.4], [-12, 9.6]]) { own.pipe(0x7a5a48, x, .08, z, 1.1, 1.2, .16, 16); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = .2 + .7 * ((i * .618) % 1); own.pipe(0x4f9a4a, x + Math.sin(a) * r, .35, z + Math.cos(a) * r, .03, .03, .5, 5); own.ball([0xff8fb4, 0xffd23a, 0xffffff, 0xb07af0][i % 4], x + Math.sin(a) * r, .64, z + Math.cos(a) * r, .17, .13, .17); } }
  // Low rain clouds.
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 40 + (i * 7) % 38; own.ball([0x74859c, 0x8292a8, 0x687a92][i % 3], Math.sin(a) * r, 25 + (i % 4) * 2.4, Math.cos(a) * r, 8, 2.2, 5); }
}
