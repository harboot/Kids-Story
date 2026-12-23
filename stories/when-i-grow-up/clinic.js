import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { heartGeometry, starGeometry } from './teddy.js';

// The children's hospital (scene 2): one bright, high room under a closed ceiling, open to
// the front, with the building's facade above the opening; a garden lies outside. x is left to right, the back wall at z = -4.6, the
// entrance in the left wall.
export const CLINIC = Object.freeze({
  half: 6.4, back: -4.6, front: 4.6, height: 6.6, floor: 10.4, // walls and ceiling end at `front`, the floor runs on to `floor`
  door: Object.freeze([-.35, 1.95]),
  bed: Object.freeze({ x: 2.15, z: 0, length: 2.5, width: 1.15, height: .92 }),
  desk: Object.freeze([4.7, -2.0]), scale: Object.freeze([4.7, 1.5]), giraffe: Object.freeze([-4.9, -4.35]),
  tank: Object.freeze([-2.5, -3.75]), skeleton: Object.freeze([2.4, -3.5]),
  horse: Object.freeze([-4.3, 3]), chair: Object.freeze([5.2, 3.3]), mobile: Object.freeze([-1.4, 4.9, .9]), ambulance: Object.freeze([-9.8, 6.6]),
});

/** The height the camera must clear at (x, z): it stays in front of or between the walls. */
export function clinicGround(x, z) {
  const C = CLINIC;
  if (Math.hypot(x - C.ambulance[0], z - C.ambulance[1]) < 2.2) return 2.4;
  if (z > C.front + .5) return 0;
  if (Math.abs(x) > C.half - .5 || z < C.back + .5) return C.height + 5;
  if (Math.abs(x - C.bed.x) < C.bed.length / 2 + .3 && Math.abs(z) < 1) return 1.2;
  return 0;
}

export function createClinic(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, C = CLINIC, room = addGroup(THREE, scene, 'Clinic');
  const block = (color, x, y, z, w, h, d, parent = room) => mesh(box, matte(color), x, y, z, w, h, d, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 10, parent = room) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent);
  const mint = 0xbfe6dc, cream = 0xfdf6e6, white = 0xffffff, wood = 0xd8a870, teal = 0x4ab0a8, coral = 0xf58a78, sun = 0xffd24a, dark = 0x34404e;
  const mid = (C.back + C.front) / 2, depth = C.front - C.back, wide = C.half * 2, H = C.height;

  // Garden outside: lawn, the path to the door, round trees and hills.
  tube(0x9ace78, 0, -.24, 0, 44, 44, .2, 36); block(0xeadcc0, -10.5, -.12, .8, 8.4, .06, 2.2);
  const matrix = new THREE.Matrix4(), scatter = (name, geometry, color, list) => {
    const m = new THREE.InstancedMesh(geometry, matte(color), list.length); m.name = name; m.frustumCulled = false;
    list.forEach(([x, y, z, sx, sy = sx], i) => m.setMatrixAt(i, matrix.makeScale(sx, sy, sx).setPosition(x, y, z))); room.add(m);
  };
  const trees = [[-10.5, -4.5], [-13.5, -1.6], [-12.4, 4.2], [-9.4, -9], [-3, -9.6], [3.6, -10], [9.6, -7.6], [10.6, -2], [12.6, 3], [-16.5, 1.8], [10.4, 8.4], [14, 11.6], [-14.6, 9.4]];
  scatter('Garden trunks', new THREE.CylinderGeometry(.16, .24, 2, 6), 0x9a7450, trees.map(([x, z]) => [x, .8, z, 1]));
  scatter('Garden trees', new THREE.IcosahedronGeometry(1, 1), 0x7cbf62, trees.flatMap(([x, z], i) => [[x, 2.8, z, 1.4 + i % 3 * .2], [x + .5, 3.9, z, .95]]));
  scatter('Garden blossoms', new THREE.IcosahedronGeometry(1, 0), 0xf7a8c0, Array.from({ length: 26 }, (_, i) => [-14 + i % 13 * .6, .05, i < 13 ? -.7 : 2.4, .13]));
  scatter('Hills', new THREE.IcosahedronGeometry(1, 2), 0xa8d490, Array.from({ length: 13 }, (_, i) => { const a = i / 13 * Math.PI * 2; return [Math.sin(a) * 42, -2, Math.cos(a) * 42, 11 + i % 3 * 2, 6 + i % 4 * 1.4]; }));

  // Floor in two soft tones, walls with a painted band, skirting and a cream top edge.
  block(0xe9d8bc, 0, -.1, (C.back + C.floor) / 2, wide + .5, .18, C.floor - C.back + .4);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) block(0xf6ead2, -5.6 + i * 1.6, -.008, C.back + .75 + j * 1.5, 1.6, .01, 1.5);
  tube(0x8fd0e8, -1.4, .004, .95, 2.1, 2.1, .02, 28); tube(0xcdeefa, -1.4, .012, .95, 1.7, 1.7, .02, 28); // a round rug
  const wall = (x, z, w, d, y = C.height / 2, h = C.height) => { block(mint, x, y, z, w, h, d); if (h === C.height) { block(teal, x, 1.15, z, w + .04, .12, d + .04); block(cream, x, .12, z, w + .05, .24, d + .05); } };
  wall(0, C.back - .12, wide + .5, .25); wall(C.half + .12, mid, .25, depth);
  const [d0, d1] = C.door;
  wall(-C.half - .12, (C.back + d0) / 2, .25, d0 - C.back); wall(-C.half - .12, (d1 + C.front) / 2, .25, C.front - d1); wall(-C.half - .12, (d0 + d1) / 2, .25, d1 - d0, (C.height + 2.9) / 2, C.height - 2.9);
  block(cream, 0, C.height + .06, C.back - .12, wide + .6, .14, .36); for (const s of [-1, 1]) block(cream, s * (C.half + .12), C.height + .06, mid, .36, .14, depth + .1);
  for (const z of [d0, d1]) block(white, -C.half - .1, 1.45, z, .34, 2.9, .14); block(white, -C.half - .1, 2.94, (d0 + d1) / 2, .34, .14, d1 - d0 + .3);
  const leaf = addGroup(THREE, room, 'Open door', -C.half - .3, 0, d0, .15); block(coral, -1.05, 1.4, 0, 2.1, 2.75, .1, leaf); block(0xbfe8fa, -1.05, 1.95, .02, 1.2, 1, .1, leaf); mesh(round, matte(sun), -1.85, 1.3, .1, .08, .08, .08, leaf);
  // A cross made of hearts' red over the desk, windows with clouds, bunting.
  block(white, 4.7, 3.35, C.back + .03, 1.3, 1.3, .06); block(0xe8503c, 4.7, 3.35, C.back + .08, .9, .28, .05); block(0xe8503c, 4.7, 3.35, C.back + .08, .28, .9, .05);
  for (const x of [-.4]) { block(white, x, 2.75, C.back + .03, 2.5, 1.9, .08); block(0x9ad8f6, x, 2.75, C.back + .06, 2.26, 1.66, .06); for (const [dx, dy, s] of [[-.5, .2, .24], [-.2, .28, .3], [.14, .2, .22], [.6, -.25, .2], [.82, -.22, .15]]) mesh(round, matte(white), x + dx, 2.75 + dy, C.back + .1, s, s * .7, .03, room); block(white, x, 2.75, C.back + .11, .07, 1.7, .04); block(white, x, 1.78, C.back + .14, 2.7, .08, .24); }
  for (let i = 0; i < 17; i++) mesh(new THREE.ConeGeometry(.15, .3, 3).rotateX(Math.PI), matte([coral, sun, teal, 0x8ab4f0][i % 4]), -6 + i * .75, 4.1 - .16 * Math.sin((i % 4) / 4 * Math.PI), C.back + .08, 1, 1, .25, room);

  createBuilding(THREE, kit, room, { block, tube });

  // The examination bed, with a step and a pillow.
  const bed = C.bed;
  block(white, bed.x, bed.height - .1, bed.z, bed.length, .2, bed.width); block(0x8ac8f0, bed.x - .02, bed.height + .004, bed.z, bed.length * .98, .02, bed.width * .96); block(0xfff2b8, bed.x + .95, bed.height + .1, bed.z, .5, .18, .85);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) block(0xa8b4bc, bed.x + sx * (bed.length / 2 - .12), .4, bed.z + sz * (bed.width / 2 - .1), .08, .8, .08);
  block(teal, bed.x, .5, bed.z, bed.length - .4, .3, bed.width - .3); block(coral, bed.x + .1, .15, bed.z + .95, .8, .3, .45); block(0xf7b0a2, bed.x + .1, .31, bed.z + .95, .74, .03, .4);
  // Reception desk with a screen and flowers; shelves of toys and medicine on the right wall.
  const [dx, dz] = C.desk;
  block(wood, dx, .5, dz, 2.4, 1, .7); block(white, dx, 1.03, dz, 2.6, .08, .86); for (const s of [-1, 0, 1]) mesh(round, matte([coral, sun, teal][s + 1]), dx + s * .7, .52, dz + .36, .16, .16, .03, room);
  block(dark, dx + .55, 1.42, dz - .05, .7, .46, .05); block(dark, dx + .55, 1.14, dz - .05, .08, .16, .08); tube(coral, dx - .85, 1.17, dz, .09, .07, .2); for (let i = 0; i < 5; i++) mesh(round, matte(i % 2 ? sun : 0xf7a8c0), dx - .85 + Math.cos(i * 1.26) * .1, 1.38 + i % 2 * .07, dz + Math.sin(i * 1.26) * .1, .07, .07, .07, room);
  for (const y of [1.7, 2.5]) { block(wood, 6.2, y, .2, .4, .07, 2.6); [0, 1, 2, 3, 4].forEach(i => { const c = [coral, sun, teal, 0x8ab4f0, 0xf7a8c0][(i + (y > 2 ? 2 : 0)) % 5]; if (i % 2) mesh(round, matte(c), 6.2, y + .19, -.8 + i * .5, .15, .15, .15, room); else tube(c, 6.2, y + .2, -.8 + i * .5, .11, .11, .32); }); }
  // Waiting corner: a bench and a leafy plant.
  block(coral, -5.7, .5, -2.4, .8, .14, 2.1); for (const z of [-3.2, -1.6]) block(wood, -5.7, .22, z, .7, .44, .12);
  tube(sun, -5.7, .25, 2.45, .3, .24, .5); for (let i = 0; i < 7; i++) mesh(round, matte(0x5aa85a), -5.7 + Math.cos(i * .9) * .24, .85 + (i % 3) * .22, 2.45 + Math.sin(i * .9) * .24, .16, .34, .16, room);

  // Things to tap.
  let spin = 0;
  const react = (id, object, hit, cue, move) => {
    let amount = 0, wanted = 0, phase = 0;
    const tap = createTapReaction({ duration: 2.4, apply(t) { wanted = hold(t * 2.4, [.02, 1.6], .5); }, rest() { wanted = 0; } });
    return { id, object, hit, onTap() { tap.trigger(); sound(cue); },
      update(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); phase += dt; move(amount, phase, dt); },
      reset() { tap.reset(); amount = wanted = phase = 0; move(0, 0, 0); } };
  };
  const box3 = (object, radius, y, name) => createHitBox(THREE, object, { radius, y, name });

  // A giraffe to measure how tall you are: his neck is the ruler.
  const giraffe = addGroup(THREE, scene, 'Giraffe chart', C.giraffe[0], 0, C.giraffe[1]);
  const yellow = 0xf8c850, patch = 0xc8803a;
  mesh(round, matte(yellow), .35, .95, 0, .7, .42, .16, giraffe); for (const x of [-.1, .2, .55, .85]) block(yellow, x, .4, 0, .13, .8, .12, giraffe);
  const neck = addGroup(THREE, giraffe, 'Giraffe neck', -.05, 1, .04);
  block(yellow, 0, 1.05, 0, .34, 2.2, .12, neck); for (let i = 0; i < 9; i++) block(dark, i % 2 ? .1 : .06, .25 + i * .22, .07, i % 2 ? .1 : .18, .025, .02, neck);
  mesh(round, matte(yellow), -.12, 2.25, .02, .34, .24, .15, neck); mesh(round, matte(0xffe6b0), -.36, 2.18, .05, .17, .14, .14, neck); mesh(round, matte(dark), -.1, 2.32, .16, .04, .05, .025, neck);
  for (const x of [-.02, .14]) { tube(patch, x, 2.54, 0, .025, .025, .2, 5, neck); mesh(round, matte(patch), x, 2.66, 0, .05, .05, .05, neck); }
  for (const [x, y, s] of [[.1, 1, .12], [.45, 1.1, .14], [.75, .92, .11], [.35, .78, .1]]) mesh(round, matte(patch), x, y, .15, s, s * .8, .03, giraffe);

  // An aquarium with five little fish.
  const tank = addGroup(THREE, scene, 'Aquarium', C.tank[0], 0, C.tank[1]);
  block(wood, 0, .42, 0, 2.1, .84, .85, tank); block(white, 0, .88, 0, 2.2, .08, .95, tank); block(0xf2dca0, 0, .97, 0, 1.9, .1, .7, tank); block(dark, 0, 1.98, 0, 2, .08, .8, tank);
  const back = block(0x5ab8e0, 0, 1.45, -.34, 1.9, 1, .04, tank); back.name = 'Tank back';
  for (const [x, h, c] of [[-.7, .5, 0x4aa85a], [-.55, .35, 0x6ac46a], [.72, .55, 0x4aa85a], [.1, .25, coral], [.25, .18, 0xf7a8c0]]) mesh(round, matte(c), x, 1 + h / 2, -.12, .07, h / 2, .07, tank);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1, .72), new THREE.MeshLambertMaterial({ color: 0xbfeaff, transparent: true, opacity: .22, depthWrite: false })); glass.name = 'Tank glass'; glass.position.y = 1.45; tank.add(glass);
  const fish = [coral, sun, 0xffffff, 0xff9a3a, 0xb08af0].map((color, i) => {
    const one = addGroup(THREE, tank, 'Fish', 0, 1.2 + i * .13, .05 - i * .06);
    mesh(round, matte(color), 0, 0, 0, .13, .08, .04, one); mesh(new THREE.ConeGeometry(.07, .12, 3).rotateZ(-Math.PI / 2), matte(color), -.15, 0, 0, 1, 1, .4, one); mesh(round, matte(dark), .07, .02, .035, .015, .015, .015, one);
    return { one, phase: i * 1.3 };
  });

  // A friendly skeleton on a stand, with a party hat.
  const bones = addGroup(THREE, scene, 'Skeleton', C.skeleton[0], 0, C.skeleton[1], -.1), ivory = 0xfbf4e0;
  tube(dark, 0, .06, 0, .36, .4, .12, 14, bones); tube(dark, 0, .95, -.1, .025, .025, 1.8, 6, bones);
  mesh(round, matte(ivory), 0, 1.72, 0, .17, .18, .16, bones); block(ivory, 0, 1.56, .05, .16, .07, .14, bones); for (const s of [-1, 1]) mesh(round, matte(dark), s * .065, 1.73, .135, .04, .045, .03, bones);
  mesh(new THREE.ConeGeometry(.12, .3, 8), matte(coral), 0, 2, 0, 1, 1, 1, bones); mesh(round, matte(sun), 0, 2.16, 0, .04, .04, .04, bones);
  for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.17 - i * .015, .02, 4, 12).rotateX(Math.PI / 2), matte(ivory), 0, 1.36 - i * .09, 0, 1, 1, .7, bones); tube(ivory, 0, 1.2, 0, .035, .035, .6, 6, bones); mesh(round, matte(ivory), 0, .9, 0, .17, .08, .09, bones);
  for (const s of [-1, 1]) { tube(ivory, s * .1, .68, 0, .03, .03, .4, 6, bones); tube(ivory, s * .1, .3, 0, .027, .027, .36, 6, bones); block(ivory, s * .1, .13, .05, .09, .05, .2, bones); mesh(round, matte(ivory), s * .1, .48, 0, .045, .045, .045, bones); }
  const boneArms = [-1, 1].map(s => { const arm = addGroup(THREE, bones, 'Bone arm', s * .21, 1.4, 0); tube(ivory, 0, -.16, 0, .025, .025, .3, 6, arm); const fore = addGroup(THREE, arm, 'Bone forearm', 0, -.32, 0); tube(ivory, 0, -.14, 0, .022, .022, .27, 6, fore); mesh(round, matte(ivory), 0, -.31, 0, .05, .06, .025, fore); return { arm, fore, s }; });

  // A weighing scale with a smiling dial.
  const scale = addGroup(THREE, scene, 'Weighing scale', C.scale[0], 0, C.scale[1], -.5);
  block(teal, 0, .09, .15, .9, .18, .9, scale); block(dark, 0, .19, .2, .7, .03, .65, scale); tube(white, 0, .8, -.25, .07, .09, 1.3, 8, scale);
  mesh(new THREE.CylinderGeometry(.36, .36, .12, 20).rotateX(Math.PI / 2), matte(coral), 0, 1.6, -.25, 1, 1, 1, scale); mesh(new THREE.CylinderGeometry(.3, .3, .14, 20).rotateX(Math.PI / 2), matte(white), 0, 1.6, -.24, 1, 1, 1, scale);
  for (let i = 0; i < 9; i++) { const a = -2 + i * .5; block(dark, Math.sin(a) * .25, 1.6 + Math.cos(a) * .25, -.165, .025, .025, .02, scale); }
  const needle = addGroup(THREE, scale, 'Needle', 0, 1.6, -.15); block(0xe8503c, 0, .1, 0, .03, .22, .02, needle); mesh(round, matte(dark), 0, 0, 0, .035, .035, .025, needle);

  // An eye chart with pictures: the rows swell one after the other.
  const chart = addGroup(THREE, scene, 'Eye chart', 2.3, 3.45, C.back + .04);
  block(teal, 0, 0, 0, 1.5, 1.9, .06, chart); block(white, 0, 0, .03, 1.36, 1.76, .06, chart);
  const rows = [1, 2, 3, 4].map(n => { const row = addGroup(THREE, chart, 'Chart row', 0, .95 - n * .37, .08); for (let i = 0; i < n; i++) { const size = .34 - n * .045; mesh((i + n) % 2 ? starGeometry(THREE, size, .02) : heartGeometry(THREE, size * .8, .02), matte([coral, teal, 0x5a8ae0, 0xf0a83a][(i * 3 + n) % 4]), (i - (n - 1) / 2) * .33, 0, 0, 1, 1, .4, row); } return row; });

  // A rocking horse in the waiting corner.
  const horse = addGroup(THREE, scene, 'Rocking horse', C.horse[0], 0, C.horse[1], .9), rocker = addGroup(THREE, horse, 'Rocking horse body');
  const coat = 0xf6e6d0, mane = 0xe88a4a;
  mesh(round, matte(coat), 0, .82, 0, .26, .27, .5, rocker); mesh(round, matte(coat), 0, 1.12, .42, .15, .34, .18, rocker).rotation.x = .5; mesh(round, matte(coat), 0, 1.42, .66, .14, .14, .24, rocker);
  for (let i = 0; i < 5; i++) mesh(round, matte(mane), 0, 1.5 - i * .13, .42 - i * .06, .06, .1, .1, rocker); mesh(round, matte(mane), 0, .8, -.55, .08, .26, .1, rocker);
  for (const s of [-1, 1]) { mesh(round, matte(dark), s * .12, 1.47, .7, .025, .035, .025, rocker); mesh(new THREE.ConeGeometry(.045, .13, 5), matte(coat), s * .07, 1.6, .52, 1, 1, 1, rocker); for (const z of [-.3, .3]) block(coat, s * .17, .42, z, .09, .5, .1, rocker);
    for (let i = -3; i <= 3; i++) block(coral, s * .2, .07 + .012 * i * i, i * .22, .07, .07, .24, rocker).rotation.x = -i * .11; }
  block(teal, 0, 1.07, -.06, .4, .06, .42, rocker); block(sun, 0, 1.3, .42, .5, .05, .05, rocker);

  // Two more soft patients on the bench: a rabbit with a plaster and an elephant with a scarf.
  const friends = addGroup(THREE, scene, 'Toy friends', -5.62, .57, -2.4, Math.PI / 2);
  const toys = [[-.5, 0xf4ece4, 0], [.45, 0x9ab4d8, 1]].map(([x, color, kind]) => {
    const toy = addGroup(THREE, friends, 'Soft toy', x, 0, 0), skin = matte(color);
    mesh(round, skin, 0, .3, 0, .26, .31, .23, toy); mesh(round, skin, 0, .74, .04, .23, .21, .21, toy); for (const s of [-1, 1]) { mesh(round, skin, s * .15, .09, .24, .1, .09, .19, toy); mesh(round, skin, s * .27, .36, .08, .08, .17, .08, toy).rotation.z = s * .5; mesh(round, matte(dark), s * .085, .79, .235, .025, .032, .02, toy); }
    if (kind) { for (const s of [-1, 1]) mesh(round, skin, s * .28, .76, 0, .17, .19, .05, toy); for (let i = 0; i < 4; i++) mesh(round, skin, 0, .68 - i * .08, .25 + i * .03, .065 - i * .007, .06, .06, toy); mesh(new THREE.TorusGeometry(.17, .05, 5, 12).rotateX(Math.PI / 2), matte(coral), 0, .56, .02, 1, 1, 1, toy); }
    else { for (const s of [-1, 1]) { mesh(round, skin, s * .09, 1.1, 0, .06, .22, .045, toy); mesh(round, matte(0xf7a8c0), s * .09, 1.1, .035, .032, .15, .02, toy); } mesh(round, matte(coral), 0, .71, .245, .03, .025, .02, toy); block(sun, .1, .9, .17, .16, .06, .03, toy).rotation.z = .5; }
    return toy;
  });

  // A wheelchair with a bunch of balloons.
  const chair = addGroup(THREE, scene, 'Wheelchair', C.chair[0], 0, C.chair[1], -.75);
  block(0x3f8ae0, 0, .58, 0, .68, .1, .62, chair); block(0x3f8ae0, 0, .98, -.31, .68, .74, .08, chair); for (const s of [-1, 1]) {
    mesh(new THREE.TorusGeometry(.36, .035, 6, 18).rotateY(Math.PI / 2), matte(dark), s * .42, .38, -.12, 1, 1, 1, chair); for (let i = 0; i < 3; i++) block(0xb8c4cc, s * .42, .38, -.12, .02, .68, .03, chair).rotation.x = i * Math.PI / 3;
    mesh(new THREE.TorusGeometry(.1, .03, 5, 10).rotateY(Math.PI / 2), matte(dark), s * .32, .13, .4, 1, 1, 1, chair); block(0xb8c4cc, s * .36, .82, 0, .06, .06, .5, chair); block(0xb8c4cc, s * .32, .35, .33, .04, .44, .04, chair); block(dark, s * .16, .16, .52, .24, .03, .2, chair); }
  const bunch = [[-.3, 2.1, 0xf58a78], [.3, 2.2, 0xffd24a], [0, 2.6, 0x4ab0a8], [-.42, 2.75, 0x8ab4f0], [.4, 2.8, 0xf7a8c0]].map(([x, y, color], i) => {
    const one = addGroup(THREE, chair, 'Balloon', 0, 1.3, -.34); mesh(round, matte(color), x, y - 1.3, 0, .23, .28, .23, one); mesh(new THREE.ConeGeometry(.05, .08, 5), matte(color), x, y - 1.61, 0, 1, 1, 1, one);
    const length = Math.hypot(x, y - 1.6), string = block(0xf4f0e6, x / 2, (y - 1.6) / 2, 0, .012, length, .012, one); string.rotation.z = -Math.atan2(x, y - 1.6); return { one, phase: i * 1.4 };
  });

  // A mobile under the high ceiling: clouds, stars and a moon that always turn slowly.
  const mobile = addGroup(THREE, scene, 'Ceiling mobile', ...C.mobile), ringAt = addGroup(THREE, mobile, 'Mobile ring');
  block(white, 0, (H - C.mobile[1]) / 2, 0, .03, H - C.mobile[1], .03, mobile); mesh(new THREE.TorusGeometry(1.15, .035, 5, 24).rotateX(Math.PI / 2), matte(sun), 0, 0, 0, 1, 1, 1, ringAt); block(sun, 0, 0, 0, 2.3, .04, .04, ringAt); block(sun, 0, 0, 0, .04, .04, 2.3, ringAt);
  const hung = Array.from({ length: 6 }, (_, i) => {
    const a = i / 6 * Math.PI * 2, drop = .45 + i % 3 * .12, one = addGroup(THREE, ringAt, 'Mobile charm', Math.sin(a) * 1.15, 0, Math.cos(a) * 1.15); block(white, 0, -drop / 2, 0, .012, drop, .012, one);
    if (i % 3 === 0) for (const [x, y, r] of [[-.16, 0, .13], [0, .06, .18], [.17, 0, .13]]) mesh(round, matte(white), x, -drop - .1 + y, 0, r, r * .85, r * .8, one); else mesh(i % 3 === 1 ? starGeometry(THREE, .42, .08) : heartGeometry(THREE, .32, .08), matte(i % 3 === 1 ? sun : coral), 0, -drop - .16, -.04, 1, 1, 1, one);
    return one;
  });

  return {
    chart: react('eye-chart', chart, createHitBox(THREE, chart, { radius: .95, name: 'Eye chart hit area' }), 'chime', (k, t) => { rows.forEach((row, i) => row.scale.setScalar(1 + .35 * k * Math.max(0, Math.sin(t * 5 - i * 1.1)))); }),
    horse: react('rocking-horse', horse, box3(horse, 1, .9, 'Rocking horse hit area'), 'creak', (k, t) => { rocker.rotation.x = .26 * k * Math.sin(t * 5); }),
    friends: react('toy-friends', friends, box3(friends, 1, .5, 'Toy friends hit area'), 'teddy', (k, t) => { toys.forEach((toy, i) => { toy.position.y = .2 * k * Math.sin(t * 5 + i * 1.6) ** 2; toy.rotation.z = .12 * k * Math.sin(t * 5 + i * 1.6); }); }),
    balloons: react('balloons', chair, box3(chair, 1.1, 1.5, 'Balloons hit area'), 'boing', (k, t) => { bunch.forEach(({ one, phase }) => { one.rotation.set(.05 * Math.sin(t * 1.1 + phase), 0, .06 * Math.sin(t * 1.3 + phase) + .2 * k * Math.sin(t * 4 + phase)); }); }),
    mobile: react('mobile', mobile, createHitBox(THREE, mobile, { radius: 1.4, y: -.4, name: 'Mobile hit area' }), 'chime', (k, _, dt) => { spin = dt ? spin + dt * (.22 + 1.5 * k) : 0; ringAt.rotation.y = spin; hung.forEach((one, i) => { one.rotation.z = .3 * k * Math.sin(spin * 3 + i); }); }),
    giraffe: react('giraffe', giraffe, box3(giraffe, 1.1, 1.9, 'Giraffe hit area'), 'boing', (k, t) => { neck.rotation.z = .13 * k * Math.sin(t * 5); neck.scale.y = 1 + .07 * k * Math.sin(t * 5 + 1); }),
    tank: react('aquarium', tank, box3(tank, 1.15, 1.2, 'Aquarium hit area'), 'bubbles', (k, _, dt) => {
      fish.forEach((f, i) => { f.phase = dt ? f.phase + dt * (.5 + i * .07 + 1.5 * k) : i * 1.3; f.one.position.x = .72 * Math.sin(f.phase); f.one.position.y = 1.18 + i * .13 + .04 * Math.sin(f.phase * 2.3); f.one.rotation.y = Math.PI / 2 * (1 - Math.max(-1, Math.min(1, 1.3 * Math.cos(f.phase)))); });
    }),
    skeleton: react('skeleton', bones, box3(bones, .8, 1.1, 'Skeleton hit area'), 'bones', (k, t) => {
      for (const { arm, fore, s } of boneArms) { arm.rotation.z = s * (.12 + (s > 0 ? 1.9 : .9) * k); fore.rotation.z = s * k * (.5 + .4 * Math.sin(t * 6)); }
      bones.rotation.z = .035 * k * Math.sin(t * 6);
    }),
    scale: react('scale', scale, box3(scale, .85, 1, 'Scale hit area'), 'ding', (k, t) => { needle.rotation.z = -1.7 * k * (.7 + .3 * Math.sin(t * 4)) + .5; }),
  };
}

// Block letters, three by five cells each.
const FONT = Object.freeze({ C: '111100100100111', Z: '111001010100111', R: '110101110101101', B: '110101110101110', H: '101101111101101', O: '111101101101111', S: '111100111001111', P: '111101111100100', I: '111010010010111', T: '111010010010010', A: '010101111101101', L: '100100100100111' });
/** A word in block letters, `cell` metres per cell, centred on (x, y) and facing +z. */
export function addLetters(THREE, kit, parent, word, color, x, y, z, cell, material = kit.matte(color)) {
  const left = x - (word.length * 4 - 1) * cell / 2;
  [...word].forEach((letter, n) => [...(FONT[letter] ?? '')].forEach((on, i) => { if (on === '1') kit.mesh(kit.box, material, left + (n * 4 + i % 3 + .5) * cell, y + (2 - Math.floor(i / 3)) * cell, z, cell, cell, cell * .7, parent); }));
}

/** The building round the room: ceiling with lamps, upper storey, facade with its sign, and what hangs on the walls. */
function createBuilding(THREE, kit, room, { block, tube }) {
  const { mesh, round, matte } = kit, C = CLINIC, H = C.height, F = C.front, mid = (C.back + F) / 2, depth = F - C.back, W = C.half * 2 + .5;
  const white = 0xffffff, cream = 0xfdf6e6, teal = 0x4ab0a8, coral = 0xf58a78, red = 0xe8503c, sun = 0xffd24a, glass = 0xaee0f8, leaf = 0x5aa85a;
  const cross = (x, y, z, size) => { block(red, x, y, z, size, size * .32, .08); block(red, x, y, z, size * .32, size, .08); };

  // Closed ceiling: cream panels between beams, round lamps that glow.
  block(0xf4f8f4, 0, H + .12, mid, W, .2, depth + .3); for (let i = 0; i < 5; i++) block(0xd8ece4, 0, H - .04, C.back + .9 + i * 1.85, W, .16, .16);
  const lamp = new THREE.MeshLambertMaterial({ color: 0xfff8dc, emissive: 0xffe9a8, emissiveIntensity: .7 });
  for (const x of [-3.9, 1.3, 4.3]) for (const z of [-2.8, 2.7]) { mesh(new THREE.CylinderGeometry(.52, .52, .1, 18), lamp, x, H - .16, z, 1, 1, 1, room); tube(teal, x, H - .1, z, .6, .6, .08, 18); }

  // Inside: the hospital's name high on the back wall, a rainbow, a sun and clouds, a window in each side wall.
  addLetters(THREE, kit, room, 'HOSPITAL', 0x3a9a94, 0, 5.4, C.back + .06, .15);
  [red, sun, 0x5ab86a, 0x5a9ae0].forEach((color, i) => mesh(new THREE.TorusGeometry(1.1 - i * .15, .08, 4, 18, Math.PI), matte(color), -4.5, 4.75, C.back + .04, 1, 1, .4, room));
  mesh(round, matte(sun), 4.7, 5.35, C.back + .04, .5, .5, .05, room); for (const [x, y, r] of [[-5.7, 4.75, .3], [-5.35, 4.85, .34], [-3.6, 4.8, .34], [-3.3, 4.72, .26], [5.05, 5.05, .3], [5.4, 5.1, .36], [5.75, 5.02, .26]]) mesh(round, matte(white), x, y, C.back + .1, r, r * .7, .05, room);
  for (const s of [-1, 1]) { block(white, s * (C.half - .02), 3, 3.3, .08, 1.9, 1.7); block(glass, s * (C.half - .05), 3, 3.3, .08, 1.66, 1.46); block(white, s * (C.half - .08), 3, 3.3, .06, 1.7, .07); block(white, s * (C.half - .08), 3, 3.3, .06, .07, 1.5); }

  // Corner pillars, the band with the sign, an upper storey with windows and flower boxes, the roof with a big cross.
  for (const s of [-1, 1]) { block(cream, s * (C.half + .1), H / 2, F + .1, .7, H, .6); block(coral, s * (C.half + .1), .3, F + .1, .8, .6, .7); for (const y of [2.2, 4.4]) block(teal, s * (C.half + .1), y, F + .1, .74, .16, .64); }
  block(0xbfe6dc, 0, H + 1.9, mid, W, 3.4, depth + .2); block(teal, 0, H + .2, F + .16, W + .5, .3, .5); block(white, 0, H + .98, F + .14, 8.2, 1.25, .16); addLetters(THREE, kit, room, 'HOSPITAL', red, 0, H + .98, F + .26, .2);
  for (let i = 0; i < 26; i++) mesh(new THREE.CylinderGeometry(.26, .26, .1, 8, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), matte(i % 2 ? white : coral), -6.5 + i * .52, H + .1, F + .42, 1, 1, 1, room); // scalloped awning edge
  for (const x of [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4]) { block(white, x, H + 2.55, F + .12, 1.24, 1.3, .1); block(glass, x, H + 2.55, F + .16, 1.04, 1.1, .1); block(white, x, H + 2.55, F + .2, .06, 1.1, .06); block(0xc88a54, x, H + 1.85, F + .26, 1.2, .18, .26); for (let k = 0; k < 5; k++) mesh(round, matte(k % 2 ? [coral, 0xf7a8c0, sun][Math.abs(Math.round(x)) % 3] : leaf), x - .46 + k * .23, H + 2, F + .28, .13, .12, .12, room); }
  for (const s of [-1, 1]) for (const z of [-3, -.9, 1.2, 3.3]) { block(white, s * (W / 2 + .02), H + 2.4, z, .1, 1.4, 1.2); block(glass, s * (W / 2 + .06), H + 2.4, z, .1, 1.2, 1); }
  block(coral, 0, H + 3.7, mid, W + .7, .26, depth + .9); block(cream, 0, H + 3.92, mid, W + .3, .2, depth + .5);
  mesh(new THREE.CylinderGeometry(1.15, 1.15, .3, 26).rotateX(Math.PI / 2), matte(white), 0, H + 5, F - .3, 1, 1, 1, room); mesh(new THREE.TorusGeometry(1.15, .12, 6, 26), matte(teal), 0, H + 5, F - .14, 1, 1, 1, room); cross(0, H + 5, F - .1, 1.4);
  for (const s of [-1, 1]) { tube(0xb8c4cc, s * 5, H + 5, F - .4, .04, .05, 2.2, 6); block(s < 0 ? coral : sun, s * 5 + .5, H + 5.75, F - .4, .95, .6, .04); }

  // The forecourt: planters with round bushes along the edge of the floor; plants inside the front corners.
  for (const s of [-1, 1]) {
    for (const z of [6.4, 8.8]) { block(cream, s * 6.05, .25, z, .7, .5, 1.7); block(teal, s * 6.05, .48, z, .78, .08, 1.78); for (let k = 0; k < 6; k++) mesh(round, matte(k % 2 ? [coral, sun, 0xf7a8c0][k >> 1] : leaf), s * 6.05 + (k % 2 ? -.12 * s : .05), .68 + k % 2 * .14, z - .62 + k * .25, k % 2 ? .13 : .27, k % 2 ? .13 : .24, k % 2 ? .13 : .27, room); }
  }
  // A drip stand behind the bed and the trolley with the doctor's things.
  const bx = C.bed.x + .95; tube(0xb8c4cc, bx, 1.1, -1, .025, .025, 2.2, 6); tube(0xb8c4cc, bx, .06, -1, .3, .32, .08, 12); block(0xb8c4cc, bx, 2.18, -1, .5, .03, .03); mesh(round, matte(0xff9ac0), bx - .2, 1.92, -1, .13, .2, .06, room); mesh(round, matte(0x9ad8f6), bx + .2, 1.92, -1, .13, .2, .06, room);
  const tx = 4.05, tz = -.55; for (const y of [.35, .85]) { block(0xdfe8ec, tx, y, tz, .85, .06, .55); block(teal, tx, y + .06, tz + .27, .85, .08, .03); } for (const sx of [-1, 1]) for (const sz of [-1, 1]) { tube(0xb8c4cc, tx + sx * .39, .5, tz + sz * .24, .02, .02, .9, 6); mesh(round, matte(0x34404e), tx + sx * .39, .05, tz + sz * .24, .05, .05, .05, room); }
  tube(coral, tx - .26, .99, tz, .09, .09, .22); tube(0x8ab4f0, tx, 1.02, tz - .08, .08, .08, .28); tube(sun, tx + .25, .97, tz, .1, .1, .18); block(red, tx - .26, 1, tz + .09, .08, .025, .02); block(red, tx - .26, 1, tz + .09, .025, .08, .02); block(white, tx, .48, tz, .5, .18, .34);
}
