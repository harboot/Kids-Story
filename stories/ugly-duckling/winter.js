import { addGroup } from '../../core/geometry.js';
import { addFence, addShrub } from './flora.js';
import { lakeGround } from './lake.js';

// Scene 6's extras on the frozen lake set (lake.js with `winter`): the farmer's
// cottage on the south-east shore with a glowing yellow window and a smoking chimney,
// its snowy fence and woodpile, a snowman and a snowy bush where a fox hides.
export const WINTER = Object.freeze({
  house: { x: 10.8, z: 13.2, yaw: -2.4 },
  snowman: { x: -.2, z: 6.8 },
  bush: { x: 6.9, z: 4 },
  fence: [[6.4, 9.6], [8.6, 7.4]],
});
const W = WINTER;

/** The height the camera must clear at (x, z). */
export function winterGround(x, z) {
  if (Math.hypot(x - W.house.x, z - W.house.z) < 4.6) return 6;
  if (Math.hypot(x - W.snowman.x, z - W.snowman.z) < 1) return 1.9;
  if (Math.hypot(x - W.bush.x, z - W.bush.z) < 1.2) return 1.2;
  return lakeGround(x, z);
}

/** The farmer's cottage, fence, snowman and bush; returns the chimney's smoke puffs. */
export function createWinterFarm(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const H = W.house;
  const house = addGroup(THREE, scene, 'Farmhouse', H.x, 0, H.z, H.yaw);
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
  addShrub(kit, bush, 0, 0, .9, 0x4a6a4a, 0xa83a3a);
  mesh(round, snow, 0, .95, 0, .8, .22, .7, bush);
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
