import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// The little town of "When I Grow Up" (scene 1): a main street from left to right, the
// fire station on its far side, a big golden plane tree, shops and houses all round.
// The set is made of plain parts so mergeRigidParts can bake them together.
export const TOWN = Object.freeze({
  road: Object.freeze([-4.1, .9]), // z of the street's two kerbs
  bay: Object.freeze({ x: 3.2, width: 3.3, height: 3.45, front: -5.4, back: -11.6 }),
  tower: Object.freeze({ x: 6.9, front: -5.4, back: -8.2, width: 2.6, height: 6.4, floor: 3 }),
  pole: Object.freeze([6.9, -6.25]), bell: Object.freeze([6.9, 7.55, -6.8]),
  tree: Object.freeze([-5.2, -6.7]), branch: Object.freeze([-3.05, 4.4, -4.9]), branchYaw: Math.atan2(2.15, 1.8), // the cat stands along it
  bin: Object.freeze([-3.1, 2.2]), hydrant: Object.freeze([5.4, 1.7]),
});

// Houses, trees and hills keep clear of the street, which runs on to the horizon.
export const HOUSES = Object.freeze([ // x, z, yaw, width, depth, height, wall, roof
  [-9.6, -10.4, .3, 5, 4.4, 4, 0xf6d9a8, 0xc8553c], [-2.6, -11.6, 0, 4.6, 4.2, 4.6, 0xa9d3c8, 0x4a6a8a], [13, -11, -.5, 5.4, 4.6, 4.8, 0xf2b8a0, 0x8a4a3a],
  [-17, -9.8, .65, 5.6, 4.8, 4.4, 0xc4d8f0, 0x3f5f86], [-19.4, 7, 1.8, 5, 4.6, 5.2, 0xf4e6c4, 0xb8583c], [-14.6, 13.4, 2.3, 5.6, 4.8, 4.2, 0xf0b4b8, 0x7a4a6a],
  [-8.4, 18, 2.75, 5.4, 4.8, 4.8, 0xd8e4b0, 0x5a7a4a], [.6, 19.6, 3.14, 5.6, 4.8, 4.3, 0xf6d9a8, 0xc8553c], [9.6, 17.6, -2.65, 5.2, 4.8, 5.1, 0xb8cdec, 0x46618a],
  [15.4, 13.2, -2.25, 5.6, 4.8, 4.4, 0xf2c79a, 0x9a4a34], [19.6, 7, -1.8, 5, 4.6, 5, 0xbfe0c4, 0x4a7a6a], [19.4, -10, -.75, 5.4, 4.6, 4.5, 0xf4e6c4, 0xb8583c],
]);
export const TOWN_TREES = Object.freeze([[-13.4, -11.6], [-6, -13], [8.8, -13.4], [16.2, -12.8], [-22, -9], [-22.8, 10], [-11.2, 14.6], [-3.8, 20], [5.2, 19.8], [12.2, 14.9], [23, 10], [23.6, -9]]);
export const TOWN_HILLS = Object.freeze(Array.from({ length: 18 }, (_, i) => { const a = (i + .5) / 18 * Math.PI * 2; return [Math.sin(a) * 47, -2, Math.cos(a) * 47, 11 + i % 3 * 2, 6 + i % 4 * 1.6]; })
  .filter(([, , z, r]) => Math.abs(z + 1.6) > r + 3.2));
export const FLOWER_TUBS = Object.freeze([[-4.9, 6.6], [0, 7.6], [4.9, 6.8], [-1.2, -5], [9.4, -4.9]]);

/** The height the camera must clear at (x, z). */
export function townGround(x, z) {
  const { bay, tower, tree } = TOWN;
  if (x > .7 && x < 5.8 && z < bay.front + .4 && z > -12.2) return 5.1;
  if (x > tower.x - 1.6 && x < tower.x + 1.6 && z < tower.front + .4 && z > tower.back - .4) return 9.6;
  if (Math.hypot(x - tree[0], z - tree[1]) < 3.1) return 8.4;
  for (const [hx, hz, , w, d, h] of HOUSES) if (Math.hypot(x - hx, z - hz) < Math.max(w, d) * .72) return h + 2.4;
  return 0;
}

export function createTown(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit;
  const town = addGroup(THREE, scene, 'Town');
  const block = (color, x, y, z, w, h, d, parent = town) => mesh(box, matte(color), x, y, z, w, h, d, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 10, parent = town) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent);
  const { road, bay, tower, pole, bell, tree, branch, bin, hydrant } = TOWN;

  // Ground: lawn, paving, the street with its kerbs, lane marks and a zebra crossing.
  tube(0x8cc06a, 0, -.16, 0, 60, 60, .2, 44);
  block(0xe6d8c0, 0, -.045, .4, 42, .09, 17.4);
  block(0x6a707c, 0, -.03, (road[0] + road[1]) / 2, 118, .09, road[1] - road[0]);
  for (const z of road) block(0xcfc6b8, 0, .02, z, 118, .12, .22);
  for (let x = -57; x <= 57; x += 3) if (Math.abs(x + 9) > 2) block(0xf4f0e2, x, .02, -1.6, 1.3, .012, .16);
  for (let i = 0; i < 5; i++) block(0xf4f0e2, -9, .021, -3.4 + i * .92, 2.2, .012, .48);
  block(0x8a8f98, bay.x, .012, -4.8, 3.6, .1, 1.7); // the station's drive
  for (let i = -5; i <= 5; i++) block(0xd2c2a6, i * 2.6, .004, 3.3, .04, .012, 4.6);
  for (const z of [2.2, 3.6]) block(0xd2c2a6, 0, .004, z, 30, .012, .04);

  // The fire station: an open bay with the door rolled up.
  const brick = 0xc4513e, cream = 0xf6ead2, stone = 0xd8cdbb, depth = bay.front - bay.back, mid = (bay.front + bay.back) / 2, left = bay.x - bay.width / 2, right = bay.x + bay.width / 2;
  block(brick, left - .35, 2.2, mid, .7, 4.4, depth); block(brick, right + .3, 2.2, mid, .6, 4.4, depth); block(brick, bay.x, 2.2, bay.back, bay.width, 4.4, .3);
  block(brick, bay.x, 3.95, bay.front - .2, bay.width, 1, .4); block(cream, bay.x + .02, 4.45, mid, 4.8, .18, depth + .3); block(stone, bay.x, .03, mid, bay.width, .06, depth);
  block(cream, bay.x, bay.height + .08, bay.front + .03, bay.width + .3, .16, .12);
  for (const x of [left - .08, right + .08]) block(cream, x, 1.75, bay.front + .03, .16, 3.5, .12);
  for (let i = 0; i < 3; i++) tube(0xb8c0c8, bay.x, 3.32 - i * .0, bay.front - .35 - i * .18, .09, .09, bay.width, 8).rotation.z = Math.PI / 2;
  block(0x7a4a34, bay.x, 1.5, bay.back + .35, 2.8, .08, .4); block(0x7a4a34, bay.x, 2.3, bay.back + .35, 2.8, .08, .4);
  [0xd8362c, 0xffd23a, 0xd8362c, 0x4a90d8].forEach((c, i) => mesh(round, matte(c), bay.x - 1 + i * .66, 2.5, bay.back + .36, .2, .17, .2, town));
  // Emblem: a gold shield with a flame.
  mesh(new THREE.CylinderGeometry(.42, .2, .08, 6).rotateX(Math.PI / 2), matte(0xffd23a), bay.x, 4.0, bay.front + .06, 1, 1, 1, town);
  mesh(new THREE.ConeGeometry(.17, .42, 6), matte(0xd8362c), bay.x, 4.03, bay.front + .12, 1, 1, .3, town);

  // The tower: open in front, a landing upstairs, the brass pole and the alarm bell.
  const tx = tower.x, tw = tower.width, tz = (tower.front + tower.back) / 2, td = tower.front - tower.back;
  for (const s of [-1, 1]) block(brick, tx + s * (tw / 2 - .15), tower.height / 2, tz, .3, tower.height, td);
  block(0xe8c9a4, tx, tower.height / 2, tower.back + .1, tw - .6, tower.height, .2); block(stone, tx, .03, tz, tw - .6, .06, td);
  block(brick, tx, 6.05, tower.front - .15, tw - .6, .7, .3); block(cream, tx, tower.height + .08, tz, tw + .3, .16, td + .3);
  block(0x9a6a42, tx, tower.floor - .08, tower.back + .72, tw - .6, .16, 1.3); block(cream, tx, tower.floor - .08, tower.back + 1.39, tw - .6, .2, .08);
  for (const s of [-1, 1]) block(cream, tx + s * (tw / 2 - .15), 2.85, tower.front + .03, .34, 5.7, .08);
  tube(0xe6b84a, pole[0], 2.95, pole[1], .06, .06, 5.9, 8);
  for (const sx of [-1, 1]) for (const sz of [-.8, .8]) block(cream, tx + sx * .95, 7.3, bell[2] + sz, .16, 1.7, .16);
  mesh(new THREE.ConeGeometry(1.75, 1.15, 4).rotateY(Math.PI / 4), matte(0x46618a), tx, 8.7, bell[2], 1, 1, .92, town);
  const bellGroup = addGroup(THREE, scene, 'Alarm bell', bell[0], bell[1] + .5, bell[2]);
  mesh(new THREE.CylinderGeometry(.14, .46, .72, 12), matte(0xe6b84a), 0, -.42, 0, 1, 1, 1, bellGroup); mesh(new THREE.TorusGeometry(.45, .06, 5, 16).rotateX(Math.PI / 2), matte(0xc8963a), 0, -.76, 0, 1, 1, 1, bellGroup);
  mesh(round, matte(0x5a4a3a), 0, -.84, 0, .11, .11, .11, bellGroup);

  // The plane tree and its golden crown; one long bare branch for the cat, level and thick enough for its four paws where it stands.
  const bark = 0x8a6a4e;
  tube(bark, tree[0], 2.2, tree[1], .3, .48, 4.6, 8);
  const limb = (a, b, r, end = r * .6, sides = 7) => { const from = new THREE.Vector3(...a), to = new THREE.Vector3(...b), part = tube(bark, 0, 0, 0, end, r, from.distanceTo(to), sides);
    part.position.copy(from).lerp(to, .5); part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize()); };
  const perch = along => [branch[0] + Math.sin(TOWN.branchYaw) * along, branch[1] - .155, branch[2] + Math.cos(TOWN.branchYaw) * along];
  limb([tree[0], 3.5, tree[1]], perch(-.5), .24, .2, 12); limb(perch(-.56), perch(.42), .205, .195, 12);
  limb([tree[0], 3.8, tree[1]], [tree[0] - 1.2, 5.6, tree[1] - .2], .2); limb([tree[0], 4, tree[1]], [tree[0] + .5, 6, tree[1] - .5], .2);
  const crown = addGroup(THREE, scene, 'Plane tree crown', tree[0], 5.9, tree[1]);
  const golds = [0xf0b040, 0xe89638, 0xf6c658];
  [[0, .5, 0, 1.5], [-1.3, .1, .3, 1.2], [1.05, .45, -.55, 1.1], [.2, .3, -1.3, 1.15], [-.5, .35, 1.15, 1], [-.7, 1.4, -.3, 1], [.6, 1.45, .2, .95], [-2.1, -.4, -.4, .7]].forEach(([x, y, z, s], i) => mesh(round, matte(golds[i % 3]), x, y, z, s, s * .82, s, crown));

  // Houses and shops: gabled roofs, lit windows, doors, chimneys; a striped awning on the first two.
  HOUSES.forEach((spec, i) => addHouse(THREE, kit, town, spec, [0xe8604a, 0x4a90d8][i]));

  // Street furniture: lamps, benches, flower tubs, cones round the fire.
  for (const [x, z] of [[-7.2, 1.5], [8.4, 1.5], [-12, -4.9], [10.8, -4.9], [15, 1.5], [-15, 1.5]]) {
    tube(0x34506a, x, 1.7, z, .06, .1, 3.4, 8); tube(0x34506a, x, .12, z, .2, .26, .24, 8); mesh(round, matte(0xfff0c0), x, 3.55, z, .24, .28, .24, town); tube(0x34506a, x, 3.86, z, .05, .26, .14, 8);
  }
  for (const [x, z, yaw] of [[-7.6, 5.6, 2.7], [7.8, 5.4, -2.6]]) {
    const bench = addGroup(THREE, town, 'Bench', x, 0, z, yaw);
    for (const dz of [-.18, 0, .18]) block(0xb87a4a, 0, .52, dz, 1.9, .06, .15, bench);
    for (const y of [.8, 1]) block(0xb87a4a, 0, y, -.3, 1.9, .14, .06, bench);
    for (const s of [-.75, .75]) { block(0x34506a, s, .26, 0, .1, .52, .5, bench); block(0x34506a, s, .8, -.34, .08, .7, .06, bench); }
  }
  for (const [x, z] of FLOWER_TUBS) {
    tube(0xc87a52, x, .24, z, .5, .38, .48, 8); mesh(round, matte(0x5a9a4e), x, .55, z, .46, .24, .46, town);
    for (let k = 0; k < 6; k++) mesh(round, matte([0xf2667e, 0xffd84a, 0xffffff][k % 3]), x + Math.cos(k * 1.05) * .3, .74 + (k % 2) * .06, z + Math.sin(k * 1.05) * .3, .12, .1, .12, town);
  }
  for (const [x, z] of [[-4.5, 1.6], [-4.3, 3.3], [-1.9, 1.35]]) { block(0xe8602a, x, .04, z, .46, .06, .46); tube(0xf27a34, x, .36, z, .05, .19, .62, 8); tube(0xffffff, x, .4, z, .095, .13, .14, 8); }
  // Small round trees between the houses, and a green hill ring beyond them (instanced).
  const matrix = new THREE.Matrix4(), scatter = (name, geometry, material, list) => {
    const m = new THREE.InstancedMesh(geometry, material, list.length); m.name = name; m.frustumCulled = false;
    list.forEach(([x, y, z, sx, sy = sx], i) => m.setMatrixAt(i, matrix.makeScale(sx, sy, sx).setPosition(x, y, z))); town.add(m);
  };
  const spots = TOWN_TREES;
  scatter('Town tree trunks', new THREE.CylinderGeometry(.16, .24, 1.8, 6), matte(bark), spots.map(([x, z]) => [x, .9, z, 1]));
  scatter('Town tree tops', new THREE.IcosahedronGeometry(1, 1), matte(0x6aa856), spots.flatMap(([x, z], i) => [[x, 2.6, z, 1.25 + i % 3 * .15], [x + .4, 3.5, z - .2, .85]]));
  scatter('Hills', new THREE.IcosahedronGeometry(1, 2), matte(0x9cc47e), TOWN_HILLS);

  // Things to tap: the bin that burns, the hydrant.
  const can = addGroup(THREE, scene, 'Litter bin', bin[0], 0, bin[1]);
  tube(0x4a8a6a, 0, .5, 0, .46, .38, 1, 12, can); for (const y of [.12, .5, .94]) mesh(new THREE.TorusGeometry(.4 + y * .07, .035, 4, 16).rotateX(Math.PI / 2), matte(0x34644e), 0, y, 0, 1, 1, 1, can);
  tube(0x2a2a30, 0, .97, 0, .41, .41, .05, 12, can); for (let i = 0; i < 4; i++) mesh(box, matte(0xf4ecd8), Math.cos(i * 1.7) * .2, 1.03, Math.sin(i * 1.7) * .2, .2, .22, .02, can).rotation.set(.4, i, .3);
  const plug = addGroup(THREE, scene, 'Fire hydrant', hydrant[0], 0, hydrant[1]);
  tube(0xffc23a, 0, .55, 0, .2, .24, 1.0, 10, plug); mesh(round, matte(0xffc23a), 0, 1.08, 0, .23, .2, .23, plug); tube(0xe8602a, 0, 1.3, 0, .06, .08, .1, 6, plug); tube(0xe8a02a, 0, .07, 0, .34, .36, .14, 10, plug);
  tube(0xe8602a, 0, .72, 0, .1, .1, .62, 8, plug).rotation.z = Math.PI / 2; tube(0xe8602a, 0, .72, .2, .13, .13, .14, 8, plug).rotation.x = Math.PI / 2;

  // Reactions: each is an amount 0..1 with its own phase clock.
  const react = (id, object, hit, cue, move, onStart = () => {}) => {
    let amount = 0, wanted = 0, phase = 0;
    const tap = createTapReaction({ duration: 2.4, apply(t) { wanted = hold(t * 2.4, [.02, 1.5], .4); }, rest() { wanted = 0; } });
    return { id, object, hit, get amount() { return amount; }, onTap() { tap.trigger(); sound(cue); onStart(); },
      update(dt) { tap.update(dt); amount += Math.max(-dt * 3, Math.min(dt * 3, wanted - amount)); phase += dt; move(amount, phase); }, ring() { tap.trigger(); },
      reset() { tap.reset(); amount = wanted = phase = 0; move(0, 0); } };
  };
  const things = {
    bell: react('alarm-bell', bellGroup, createHitBox(THREE, bellGroup, { radius: .85, y: -.4, name: 'Bell hit area' }), 'alarm', (k, t) => { bellGroup.rotation.z = .55 * k * Math.sin(t * 7); }),
    tree: react('plane-tree', crown, createHitBox(THREE, crown, { radius: 1.9, y: .5, name: 'Tree hit area' }), 'rustle', (k, t) => { crown.rotation.set(.05 * k * Math.sin(t * 5), 0, .06 * k * Math.sin(t * 4) + .012 * Math.sin(t * 1.1)); }),
    bin: react('litter-bin', can, createHitBox(THREE, can, { radius: .75, y: .7, name: 'Bin hit area' }), 'clang', (k, t) => { can.rotation.z = .12 * k * Math.sin(t * 7); can.position.y = .1 * k * Math.sin(t * 7) ** 2; }),
    hydrant: react('hydrant', plug, createHitBox(THREE, plug, { radius: .75, y: .7, name: 'Hydrant hit area' }), 'splash', (k, t) => { plug.scale.set(1 + .05 * k * Math.sin(t * 8), 1 - .06 * k * Math.sin(t * 8), 1 + .05 * k * Math.sin(t * 8)); }),
  };
  return things;
}

/** A gabled house [x, z, yaw, width, depth, height, wall, roof] with flower boxes, or a shop with a striped `awning` (a colour). */
export function addHouse(THREE, kit, town, [x, z, yaw, w, d, h, wall, roof], awning = 0) {
  const { mesh, box, round, matte } = kit, block = (color, bx, by, bz, bw, bh, bd, parent) => mesh(box, matte(color), bx, by, bz, bw, bh, bd, parent);
  const gable = new THREE.CylinderGeometry(1, 1, 1, 3).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2).translate(0, .5, 0); // one edge up
  const house = addGroup(THREE, town, 'House', x, 0, z, yaw);
  block(wall, 0, h / 2, 0, w, h, d, house); block(0xf8f2e4, 0, h + .02, 0, w + .2, .14, d + .2, house);
  mesh(gable, matte(roof), 0, h + .07, 0, w + .5, 1.35, d * .66, house);
  block(0x9a5a48, w * .28, h + 1.5, -.3, .5, 1.1, .5, house);
  block(0x7a4a34, 0, .95, d / 2 + .02, .95, 1.9, .1, house); mesh(round, matte(0xffd23a), .3, .95, d / 2 + .1, .06, .06, .06, house);
  for (const s of [-1, 1]) for (const y of [1.45, h - .95]) { block(0xf8f2e4, s * w * .3, y, d / 2 + .02, 1.05, 1.15, .08, house); block(0xffe7a0, s * w * .3, y, d / 2 + .05, .82, .92, .08, house); block(0xf8f2e4, s * w * .3, y, d / 2 + .1, .06, .92, .04, house); }
  if (awning) for (let k = 0; k < 6; k++) block(k % 2 ? 0xffffff : awning, -w / 2 + (k + .5) * w / 6, 2.42, d / 2 + .55, w / 6, .08, 1.15, house).rotation.x = .32;
  else for (const s of [-1, 1]) { block(0xa8683e, s * w * .3, .78, d / 2 + .2, 1.1, .2, .26, house); for (let k = -1; k < 2; k++) mesh(round, matte(k ? 0xf27a9a : 0xffd84a), s * w * .3 + k * .32, .98, d / 2 + .22, .14, .13, .13, house); }
  // Bake the house into the town, so all houses share their draw calls.
  house.updateMatrix(); for (const part of [...house.children]) { part.applyMatrix4(house.matrix); town.add(part); } house.removeFromParent();
}
