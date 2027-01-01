import { addGroup } from '../../core/geometry.js';
import { addFence, addReeds, addShrub } from './flora.js';
import { lakeGround } from './lake.js';

// Scene 7's extras on the frozen lake set (lake.js with `winter`): the farmer's
// cottage on the south-east shore with a glowing yellow window and a smoking chimney,
// its snowy fence and woodpile, a snowman and a snowy bush where a fox hides.
export const WINTER = Object.freeze({
  house: { x: 10.8, z: 13.2, yaw: -2.4, scale: 1.28 },
  snowman: { x: -1.4, z: 8.4 },
  bush: { x: 8.4, z: 2.6 },
  fence: [[6.4, 9.6], [8.6, 7.4]],
  // Snowy fir trees (the only green in the white), a bird feeder on a post, frozen reeds
  // by the duckling's spot, and fox tracks from the bush to the ice.
  firs: [[-3.4, 10.6, 4.4], [13.8, 8.2, 4.8], [-7.8, 9.4, 4.2], [4.6, 13.8, 4.6], [16.2, 14.6, 5]],
  feeder: { x: -2.6, z: 2.2 },
  reeds: [[-4.4, 2.8], [7.6, .2]],
  tracks: [[7.6, 2.4], [4.4, 2]],
});
const W = WINTER;

/** The height the camera must clear at (x, z). */
export function winterGround(x, z) {
  const H = W.house;
  if (Math.hypot(x - H.x, z - H.z) < 4.6 * H.scale) return 6 * H.scale;
  if (Math.hypot(x - W.snowman.x, z - W.snowman.z) < 1) return 1.9;
  if (Math.hypot(x - W.bush.x, z - W.bush.z) < 1.2) return 1.2;
  for (const [fx, fz, h] of W.firs) if (Math.hypot(x - fx, z - fz) < 1.8) return h;
  if (Math.hypot(x - W.feeder.x, z - W.feeder.z) < .8) return 1.8;
  for (const [rx, rz] of W.reeds) if (Math.hypot(x - rx, z - rz) < .9) return 1.5;
  return lakeGround(x, z);
}

/** The farmer's cottage, fence, snowman and bush; returns the chimney's smoke puffs. */
export function createWinterFarm(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const H = W.house;
  const house = addGroup(THREE, scene, 'Farmhouse', H.x, 0, H.z, H.yaw);
  house.scale.setScalar(H.scale);
  const snow = matte(0xf8fbff), wall = matte(0xd8b88a), timber = matte(0x6a4a34);
  mesh(box, wall, 0, 1.5, 0, 5, 3, 3.6, house);
  for (const x of [-2.45, 2.45]) mesh(box, timber, x, 1.5, 0, .14, 3, 3.66, house);
  mesh(box, timber, 0, 3, 0, 5.1, .14, 3.7, house);
  // A steep roof under thick snow.
  const roof = new THREE.CylinderGeometry(.01, 1, 1, 4, 1);
  const r = mesh(roof, matte(0x8a5a44), 0, 4, 0, 4, 2, 3.2, house);
  r.rotation.y = Math.PI / 4;
  r.scale.set(3.9, 2, 2.9);
  const s = mesh(roof, snow, 0, 4.12, 0, 3.7, 1.8, 2.7, house);
  s.rotation.y = Math.PI / 4;
  s.scale.set(3.75, 1.95, 2.8);
  mesh(box, matte(0x8a7a70), 1.4, 4.4, -.4, .6, 1.6, .6, house);
  mesh(box, snow, 1.4, 5.24, -.4, .7, .12, .7, house);
  // Warm yellow windows and a wooden door facing the lake.
  const glow = new THREE.MeshBasicMaterial({ color: 0xffd25a });
  for (const x of [-1.5, 1.4]) {
    mesh(box, glow, x, 1.7, 1.81, .9, .8, .04, house);
    mesh(box, timber, x, 1.7, 1.84, .06, .84, .04, house);
    mesh(box, timber, x, 1.7, 1.84, .94, .06, .04, house);
    mesh(box, snow, x, 1.24, 1.9, 1.04, .1, .2, house);
  }
  mesh(box, matte(0x7a4a30), 0, .95, 1.81, .9, 1.9, .06, house);
  mesh(round, matte(0xe8c060), .3, .95, 1.86, .05, .05, .05, house);
  const light = new THREE.PointLight(0xffc060, 6, 9, 2);
  light.position.set(0, 1.8, 2.8);
  house.add(light);
  // A woodpile by the wall and snow drifts round the house.
  for (let i = 0; i < 9; i++) mesh(new THREE.CylinderGeometry(.14, .14, 1, 7), matte(i % 2 ? 0x9a7048 : 0x8a6440), -3.1 + (i % 3) * .02, .16 + Math.floor(i / 3) * .27, -.9 + (i % 3) * .3, 1, 1, 1, house).rotation.x = Math.PI / 2;
  mesh(box, snow, -3.1, .98, -.6, .5, .1, 1.1, house);
  for (const [x, z, w] of [[-2.6, 1.9, 1.4], [2.7, 1.7, 1.2], [0, -2, 3.4]]) mesh(round, snow, x, .05, z, w, .25, .6, house);
  // The chimney's smoke: soft puffs that rise and fade at a steady pace.
  const smoke = addGroup(THREE, house, 'Chimney smoke', 1.4, 5.3, -.4);
  const puffs = Array.from({ length: 6 }, (_, i) => {
    const puff = mesh(round, new THREE.MeshBasicMaterial({ color: 0xe8ecf2, transparent: true, opacity: .7, depthWrite: false }), 0, 0, 0, .3, .3, .3, smoke);
    puff.name = 'Smoke puff';
    return { puff, phase: i / 6 };
  });
  // A snowy fence by the house, a snowman with a carrot nose and a snowy bush.
  addFence(kit, scene, W.fence[0][0], W.fence[0][1], W.fence[1][0], W.fence[1][1], { color: 0x7a6250 });
  mesh(box, snow, (W.fence[0][0] + W.fence[1][0]) / 2, .98, (W.fence[0][1] + W.fence[1][1]) / 2, .14, .06, 3.1, scene).rotation.y = Math.atan2(W.fence[1][0] - W.fence[0][0], W.fence[1][1] - W.fence[0][1]);
  const bush = addGroup(THREE, scene, 'Snowy bush', W.bush.x, 0, W.bush.z);
  addShrub(THREE, kit, bush, 0, 0, .9, 0x4a6a4a, [0xc83a3a, 0xa82a2a]);
  mesh(round, snow, 0, .95, 0, .8, .22, .7, bush);

  // Fir trees under snow: tiers of dark green with white caps.
  const fir = matte(0x2f5a44), firDark = matte(0x264a3a), trunk = matte(0x5a4030);
  const cone = new THREE.ConeGeometry(1, 1, 7);
  for (const [x, z, h] of W.firs) {
    mesh(box, trunk, x, .4, z, .3, .8, .3, scene);
    for (let k = 0; k < 3; k++) {
      const y = .7 + k * h * .26, r = (1.5 - k * .38) * h / 4.4, tall = h * .34;
      mesh(cone, k % 2 ? firDark : fir, x, y + tall / 2, z, r, tall, r, scene);
      mesh(cone, snow, x, y + tall * .72, z, r * .62, tall * .42, r * .62, scene);
    }
  }
  // A bird feeder on a post, with seed and two little birds (blue tit and robin) on it.
  const F = W.feeder;
  const feeder = addGroup(THREE, scene, 'Bird feeder', F.x, 0, F.z, .5);
  mesh(box, timber, 0, .75, 0, .1, 1.5, .1, feeder);
  mesh(box, matte(0xa87a50), 0, 1.52, 0, .7, .05, .5, feeder);
  mesh(box, matte(0xd8b060), 0, 1.57, 0, .5, .04, .34, feeder);
  for (const side of [-1, 1]) mesh(box, matte(0x8a5a3a), side * .2, 1.9, 0, .45, .05, .62, feeder).rotation.z = side * -.6;
  mesh(box, snow, 0, 2.07, 0, .12, .08, .64, feeder);
  for (const [x, body, chest] of [[-.22, 0x4a7ac8, 0xf0d850], [.24, 0x8a6a50, 0xe0603a]]) {
    mesh(round, matte(body), x, 1.66, .16, .07, .07, .09, feeder);
    mesh(round, matte(chest), x, 1.64, .22, .05, .05, .04, feeder);
    mesh(round, matte(body), x, 1.75, .2, .05, .05, .05, feeder);
  }
  // A lantern glowing warm on the fence post nearest the lake.
  const [lx, lz] = W.fence[0];
  mesh(box, timber, lx, .8, lz, .12, 1.6, .12, scene);
  mesh(box, matte(0x3a3030), lx, 1.72, lz, .26, .04, .26, scene);
  mesh(box, new THREE.MeshBasicMaterial({ color: 0xffcc66 }), lx, 1.88, lz, .2, .28, .2, scene);
  mesh(new THREE.ConeGeometry(.2, .16, 4), matte(0x3a3030), lx, 2.1, lz, 1, 1, 1, scene).rotation.y = Math.PI / 4;
  // Frozen reeds by the ice and fox tracks across the snow.
  for (const [x, z] of W.reeds) addReeds(THREE, kit, scene, x, z, 1.1, { count: 6, color: 0xb8a878, cattails: 2, dry: true });
  const [[t0x, t0z], [t1x, t1z]] = W.tracks, print = matte(0xc8d2e2);
  for (let i = 0; i < 9; i++) {
    const k = i / 8, side = i % 2 ? .12 : -.12;
    const a = Math.atan2(t1x - t0x, t1z - t0z);
    mesh(round, print, t0x + (t1x - t0x) * k + Math.cos(a) * side, .005, t0z + (t1z - t0z) * k - Math.sin(a) * side, .07, .01, .1, scene);
  }
  // Pale shining patches and fine cracks on the ice.
  const sheen = new THREE.MeshBasicMaterial({ color: 0xf4faff, transparent: true, opacity: .45, depthWrite: false });
  for (const [x, z, r] of [[-1.6, -2.2, 1.6], [2.6, -4.4, 1.2], [-5, -6, 2], [-.6, -8.6, 1.4]])
    mesh(new THREE.CylinderGeometry(1, 1, .01, 16), sheen, x, .035, z, r, 1, r * .6, scene);
  const crack = matte(0xb8c8dc);
  for (const [x, z, len, a] of [[0, -1.2, 1.6, .5], [.9, -1.6, 1, -.7], [-2.6, -3.8, 1.8, 1.1], [3.2, -2.6, 1.3, .2], [-.8, -4.6, 1.4, -.4]])
    mesh(box, crack, x, .03, z, .025, .01, len, scene).rotation.y = a;
  return { house, puffs };
}

/** A snowman: three balls, coal eyes and buttons, a carrot nose, a scarf, stick arms and a hat. */
export function createSnowman(THREE, scene, kit) {
  const { mesh, matte, box, round } = kit;
  const man = addGroup(THREE, scene, 'Snowman', W.snowman.x, 0, W.snowman.z, -2.6);
  const snow = matte(0xf8fbff), coal = matte(0x2a2626);
  mesh(round, snow, 0, .45, 0, .55, .5, .55, man);
  const top = addGroup(THREE, man, 'Snowman top', 0, .9, 0);
  mesh(round, snow, 0, .2, 0, .4, .38, .4, top);
  for (const y of [.12, .32]) mesh(round, coal, 0, y, .38, .045, .045, .03, top);
  for (const side of [-1, 1]) mesh(box, matte(0x6a4a34), side * .55, .3, 0, .5, .04, .04, top).rotation.z = side * -.5;
  mesh(new THREE.TorusGeometry(.26, .06, 5, 10), matte(0x3d7ab8), 0, .5, 0, 1, 1, 1, top).rotation.x = Math.PI / 2;
  const head = addGroup(THREE, top, 'Snowman head', 0, .78, 0);
  mesh(round, snow, 0, 0, 0, .3, .28, .3, head);
  for (const side of [-1, 1]) mesh(round, coal, side * .1, .06, .26, .035, .035, .03, head);
  mesh(new THREE.ConeGeometry(.05, .26, 5), matte(0xe87a2a), 0, 0, .38, 1, 1, 1, head).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.2, .2, .26, 8), coal, 0, .38, 0, 1, 1, 1, head);
  mesh(new THREE.CylinderGeometry(.3, .3, .03, 8), coal, 0, .26, 0, 1, 1, 1, head);
  return { man, top, head };
}
