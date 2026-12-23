import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// The children's clinic (scene 2): one bright room like a doll's house, open to the
// front; a garden lies outside. x is left to right, the back wall at z = -4.6, the
// entrance in the left wall.
export const CLINIC = Object.freeze({
  half: 6.4, back: -4.6, front: 2.9, height: 4.5, door: Object.freeze([-.35, 1.95]),
  bed: Object.freeze({ x: 2.15, z: 0, length: 2.5, width: 1.15, height: .92 }),
  desk: Object.freeze([4.7, -2.0]), scale: Object.freeze([4.7, 1.5]), giraffe: Object.freeze([-4.9, -4.35]),
  tank: Object.freeze([-2.5, -3.75]), skeleton: Object.freeze([2.4, -3.5]),
});

/** The height the camera must clear at (x, z): it stays in front of or between the walls. */
export function clinicGround(x, z) {
  const C = CLINIC;
  if (z > C.front + .3) return 0;
  if (Math.abs(x) > C.half - .5 || z < C.back + .5) return C.height + .6;
  if (Math.abs(x - C.bed.x) < C.bed.length / 2 + .3 && Math.abs(z) < 1) return 1.2;
  return 0;
}

export function createClinic(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, C = CLINIC, room = addGroup(THREE, scene, 'Clinic');
  const block = (color, x, y, z, w, h, d, parent = room) => mesh(box, matte(color), x, y, z, w, h, d, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 10, parent = room) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent);
  const mint = 0xbfe6dc, cream = 0xfdf6e6, white = 0xffffff, wood = 0xd8a870, teal = 0x4ab0a8, coral = 0xf58a78, sun = 0xffd24a, dark = 0x34404e;
  const mid = (C.back + C.front) / 2, depth = C.front - C.back, wide = C.half * 2;

  // Garden outside: lawn, the path to the door, round trees and hills.
  tube(0x9ace78, 0, -.24, 0, 44, 44, .2, 36); block(0xeadcc0, -10.5, -.12, .8, 8.4, .06, 2.2);
  const matrix = new THREE.Matrix4(), scatter = (name, geometry, color, list) => {
    const m = new THREE.InstancedMesh(geometry, matte(color), list.length); m.name = name; m.frustumCulled = false;
    list.forEach(([x, y, z, sx, sy = sx], i) => m.setMatrixAt(i, matrix.makeScale(sx, sy, sx).setPosition(x, y, z))); room.add(m);
  };
  const trees = [[-10.5, -4.5], [-13.5, -1.6], [-12.4, 4.2], [-9.4, -9], [-3, -9.6], [3.6, -10], [9.6, -7.6], [10.6, -2], [12.6, 3], [-16.5, 1.8]];
  scatter('Garden trunks', new THREE.CylinderGeometry(.16, .24, 2, 6), 0x9a7450, trees.map(([x, z]) => [x, .8, z, 1]));
  scatter('Garden trees', new THREE.IcosahedronGeometry(1, 1), 0x7cbf62, trees.flatMap(([x, z], i) => [[x, 2.8, z, 1.4 + i % 3 * .2], [x + .5, 3.9, z, .95]]));
  scatter('Garden blossoms', new THREE.IcosahedronGeometry(1, 0), 0xf7a8c0, Array.from({ length: 26 }, (_, i) => [-14 + i % 13 * .6, .05, i < 13 ? -.7 : 2.4, .13]));
  scatter('Hills', new THREE.IcosahedronGeometry(1, 2), 0xa8d490, Array.from({ length: 13 }, (_, i) => { const a = i / 13 * Math.PI * 2; return [Math.sin(a) * 42, -2, Math.cos(a) * 42, 11 + i % 3 * 2, 6 + i % 4 * 1.4]; }));

  // Floor in two soft tones, walls with a painted band, skirting and a cream top edge.
  block(0xe9d8bc, 0, -.1, mid, wide + .5, .18, depth + .4);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) block(0xf6ead2, -5.6 + i * 1.6, -.008, C.back + .75 + j * 1.5, 1.6, .01, 1.5);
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

  return {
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
