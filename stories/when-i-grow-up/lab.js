import { addGroup } from '../../core/geometry.js';
import { createPathMover } from '../../core/path-mover.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createInstances, createPlacer, createReaction } from './ambient.js';
import { addLetters } from './clinic.js';
import { TOWERS, createSkyline } from './skyline.js';

// The robot lab of scene 6 on a starry evening: a high room under a closed ceiling, open to
// the front, the city at night behind its big window, and the building's glowing facade
// above the opening. The back wall is at z = -5; the engineer's desk stands in the middle.
export const LAB = Object.freeze({
  half: 6.8, back: -5, front: 4.6, height: 6.6, floor: 10.4,
  desk: Object.freeze([1.07, -.76, 2.2]), // x, z and the way the engineer looks when she types
  screen: Object.freeze([-2.7, 3.75]), window: Object.freeze([1.1, 6.1, 1.7, 5.3]), // x from, x to, y from, y to
  code: Object.freeze({ x: 1.05, y: 3.35, z: -1.5, step: .62, count: 7, bug: 3 }),
  servers: Object.freeze([6.15, -2.5]), printer: Object.freeze([5, 1]), board: Object.freeze([-5.5, .7]), lamp: Object.freeze([-6, -4]), plant: Object.freeze([-.9, -2.3]), beanbag: Object.freeze([-4.1, -2.4]), cushion: Object.freeze([4.1, 3.1]),
});
export const PICTURES = Object.freeze({
  sad: ['......yy......', '...rrrrrrrr...', '..rrrrrrrrrr..', '..rrkkrrkkrr..', '..rrkkrrkkrr..', '..rrrrrrrrrr..', '..rrrwwwwrrr..', '..rrwrrrrwrr..', '...rrrrrrrr...'],
  smile: ['......yy......', '...gggggggg...', '..gggggggggg..', '..ggkkggkkgg..', '..ggkkggkkgg..', '..gggggggggg..', '..ggwggggwgg..', '..gggwwwwggg..', '...gggggggg...'],
  heart: ['..............', '...ppp..ppp...', '..pwpppppppp..', '..pppppppppp..', '...pppppppp...', '....pppppp....', '.....pppp.....', '......pp......', '..............'],
  rocket: ['......ww......', '.....wwww.....', '.....wbbw.....', '.....wbbw.....', '.....wwww.....', '....rwwwwr....', '...rrwwwwrr...', '......yy......', '......oo......'],
  cat: ['...o......o...', '...oo....oo...', '...oooooooo...', '...okooooko...', '...oooooooo...', '...wwoppoww...', '....oowwoo....', '.....oooo.....', '..............'],
});
const PAINT = Object.freeze({ '.': 0x24305e, r: 0xf2604a, g: 0x5ad88a, y: 0xffd84a, k: 0x18204a, w: 0xffffff, p: 0xff7aa8, b: 0x5ab8f8, o: 0xffa040 });
const CODE = Object.freeze([0x5ab8f8, 0xffc83a, 0xb08af8, 0x5ad88a, 0xff8ab0, 0x4ae0d8, 0xffa050]);
const lerp = (a, b, k) => a + (b - a) * k;
/** Where code block number `place` hangs. */
export const codeSpot = place => [LAB.code.x + place * LAB.code.step, LAB.code.y + .14 * Math.sin(place * 1.1), LAB.code.z];

/** The height the camera must clear at (x, z): it stays in front of or between the walls. */
export function labGround(x, z) {
  const C = LAB;
  if (z > C.front + .5) return 0;
  if (Math.abs(x) > C.half - .5 || z < C.back + .5) return C.height + 5;
  if (Math.hypot(x - C.desk[0], z - C.desk[1]) < 1.4) return 2;
  if (Math.hypot(x - C.printer[0], z - C.printer[1]) < 1.1) return 2.1;
  return 0;
}

export function createLab(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, C = LAB, H = C.height, F = C.front, room = addGroup(THREE, scene, 'Lab');
  const lights = new Map(), glow = color => { if (!lights.has(color)) lights.set(color, new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.62), flatShading: true })); return lights.get(color); };
  const block = (color, x, y, z, w, h, d, parent = room) => mesh(box, matte(color), x, y, z, w, h, d, parent), lit = (color, x, y, z, w, h, d, parent = room) => mesh(box, glow(color), x, y, z, w, h, d, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 10, parent = room) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent);
  const lilac = 0xcfcaf2, violet = 0x7a68d0, white = 0xf8f6ff, navy = 0x35437e, dark = 0x2a3358, teal = 0x4ae0d0, sun = 0xffd24a, coral = 0xf58a78, wood = 0xd8a870, grey = 0xb4bcd4, leaf = 0x5ab86a;
  const mid = (C.back + F) / 2, depth = F - C.back, wide = C.half * 2 + .5, matrix = new THREE.Matrix4(), tint = new THREE.Color(), { put } = createPlacer(THREE);

  // Outside: a paved square, lawns, trees with fairy lights, the city and its traffic, stars.
  tube(0x3f6e5c, 0, -.3, 0, 58, 58, .3, 40); block(0x6a6c98, 0, -.16, 16, 18, .1, 15); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) block(0x7c7eac, -6.8 + i * 3.4, -.1, 11.6 + j * 3, 3.2, .02, 2.8);
  createSkyline(THREE, room, kit, [...TOWERS.filter(([, z]) => z < -8), [2.5, -31, 4.6, 12, 0x7a9cc4, 1], [7.6, -29, 4.2, 16, 0xc0b4dc, 0], [12.6, -27, 4.4, 11, 0xe8a898, 2], [17, -31, 4.6, 18, 0x8fb4d8, 3]]);
  const trees = [[-9.6, 6.4], [-11.4, 1.2], [-10, -5.6], [9.6, 6.4], [11.4, 1.2], [10.6, -6], [-13, 11.5], [13, 11.5], [-14.6, 5], [14.8, 5.4]], scatter = (name, geometry, material, list) => { const m = createInstances(THREE, room, name, geometry, material, list.length); list.forEach(([x, y, z, s, h = s], i) => m.setMatrixAt(i, matrix.makeScale(s, h, s).setPosition(x, y, z))); };
  scatter('Park trunks', new THREE.CylinderGeometry(.16, .24, 2, 6), matte(0x6a5870), trees.map(([x, z]) => [x, .8, z, 1])); scatter('Park trees', new THREE.IcosahedronGeometry(1, 1), matte(0x3f8a70), trees.flatMap(([x, z], i) => [[x, 2.7, z, 1.35 + i % 3 * .15], [x + .4, 3.8, z, .9]]));
  scatter('Fairy lights', new THREE.IcosahedronGeometry(.08, 0), glow(sun), trees.flatMap(([x, z], i) => Array.from({ length: 12 }, (_, k) => { const a = k * 2.4 + i, h = -.6 + k * .11; return [x + Math.sin(a) * 1.45 * Math.cos(h), 2.75 + Math.sin(h) * 1.4, z + Math.cos(a) * 1.45 * Math.cos(h), 1]; })));
  const stars = createInstances(THREE, scene, 'Stars', new THREE.IcosahedronGeometry(.2, 0), new THREE.MeshBasicMaterial({ color: 0xfff8dc, fog: false }), 130); for (let i = 0; i < 130; i++) { const a = i * 2.39996, e = .24 + (i * 37 % 100) / 100 * 1.05; put(stars, i, Math.sin(a) * Math.cos(e) * 88, Math.sin(e) * 88, Math.cos(a) * Math.cos(e) * 88, { scale: .6 + i % 4 * .3 }); }
  const traffic = createInstances(THREE, scene, 'Night traffic', new THREE.BoxGeometry(.7, .22, .2), new THREE.MeshBasicMaterial({ color: 0xffffff }), 20); for (let i = 0; i < 20; i++) traffic.setColorAt(i, tint.set(i % 2 ? 0xffe9a0 : 0xff6a5a)); block(0x4a4c70, 0, -.12, -16, 110, .06, 3.4);

  // Floor, walls with a light band, the big window, the closed ceiling with round lamps.
  block(0xb8b8dc, 0, -.1, (C.back + C.floor) / 2, wide, .18, C.floor - C.back + .4); for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2) block(0xcdcdea, -5.95 + i * 1.7, -.008, C.back + .75 + j * 1.5, 1.7, .01, 1.5);
  tube(violet, .5, .004, .3, 2.35, 2.35, .02, 30); tube(0x9a8ae8, .5, .012, .3, 2, 2, .02, 30);
  const [wx0, wx1, wy0, wy1] = C.window, zb = C.back - .12; block(lilac, (-wide / 2 + wx0) / 2, H / 2, zb, wx0 + wide / 2, H, .25); block(lilac, (wx1 + wide / 2) / 2, H / 2, zb, wide / 2 - wx1, H, .25); block(lilac, (wx0 + wx1) / 2, wy0 / 2, zb, wx1 - wx0, wy0, .25); block(lilac, (wx0 + wx1) / 2, (wy1 + H) / 2, zb, wx1 - wx0, H - wy1, .25);
  for (const y of [wy0, wy1]) block(white, (wx0 + wx1) / 2, y, zb + .06, wx1 - wx0 + .3, .14, .36); for (const x of [wx0, wx0 + (wx1 - wx0) / 3, wx0 + (wx1 - wx0) * 2 / 3, wx1]) block(white, x, (wy0 + wy1) / 2, zb + .04, .12, wy1 - wy0, .3);
  for (const s of [-1, 1]) { block(lilac, s * (C.half + .12), H / 2, mid, .25, H, depth); lit(teal, s * (C.half - .02), 1.1, mid, .04, .09, depth); block(violet, s * (C.half - .01), .12, mid, .06, .24, depth); } lit(teal, 0, 1.1, C.back + .02, wide - .5, .09, .04); block(violet, 0, .12, C.back + .02, wide - .5, .24, .06);
  block(0xe4e2f8, 0, H + .12, mid, wide, .2, depth + .3); for (let i = 0; i < 5; i++) block(0xa8a0e0, 0, H - .04, C.back + 1 + i * 1.95, wide, .16, .16); for (const x of [-4.2, 0, 4.2]) for (const z of [-3, 2.8]) { mesh(new THREE.CylinderGeometry(.55, .55, .1, 18), glow(0xfff0c8), x, H - .16, z, 1, 1, 1, room); tube(violet, x, H - .1, z, .63, .63, .08, 18); }
  for (const s of [-1, 1]) for (const z of [-2.9, 2.2]) { block(white, s * (C.half - .02), 4.6, z, .08, 1.5, 1.9); [coral, sun, 0x5ab8f8].forEach((color, i) => lit(color, s * (C.half - .07), 5 - i * .4, z - .2 + i * .15, .05, .2, 1.1 - i * .2)); } // coloured lines of code in frames

  // The facade: pillars, the sign, an upper storey with lit windows, and a big robot head on the roof.
  for (const s of [-1, 1]) { block(navy, s * (C.half + .1), H / 2, F + .1, .7, H, .6); lit(teal, s * (C.half + .1), H / 2, F + .42, .12, H - .6, .05); block(violet, s * (C.half + .1), .3, F + .1, .8, .6, .7); }
  block(0x4a5a9c, 0, H + 1.9, mid, wide, 3.4, depth + .2); block(violet, 0, H + .2, F + .16, wide + .5, .3, .5); lit(teal, 0, H + .2, F + .43, wide + .3, .1, .05); block(dark, 0, H + .98, F + .14, 8.8, 1.25, .16); addLetters(THREE, kit, room, 'ROBOT LAB', 0xffe07a, 0, H + .98, F + .26, .2, glow(0xffe07a));
  for (const x of [-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4]) { block(white, x, H + 2.55, F + .12, 1.24, 1.3, .1); lit(Math.round(x) % 2 ? 0xffe49a : 0x8ad0f4, x, H + 2.55, F + .16, 1.04, 1.1, .1); block(white, x, H + 2.55, F + .2, .06, 1.1, .06); }
  block(violet, 0, H + 3.7, mid, wide + .7, .26, depth + .9); block(0x5ab0c8, 0, H + 5.05, F - .5, 3, 2.2, 1.4); block(dark, 0, H + 5.05, F + .22, 2.5, 1.6, .08); for (const s of [-1, 1]) { mesh(round, glow(teal), s * .6, H + 5.25, F + .28, .26, .32, .06, room); block(violet, s * 1.62, H + 5.05, F - .5, .26, .9, .7); } lit(teal, 0, H + 4.62, F + .28, .8, .12, .05); block(grey, 0, H + 6.5, F - .5, .1, .8, .1); mesh(round, glow(coral), 0, H + 7, F - .5, .24, .24, .24, room);
  mesh(new THREE.CylinderGeometry(1.1, .3, .5, 16).rotateX(1.1), matte(white), 4.8, H + 4.9, F - 1, 1, 1, 1, room); block(grey, 4.8, H + 4.3, F - 1.2, .14, 1, .14); tube(grey, -4.8, H + 4.8, F - 1, .05, .07, 2, 6); for (let i = 0; i < 3; i++) block(grey, -4.8, H + 4.9 + i * .35, F - 1, 1.2 - i * .3, .06, .06);
  for (const s of [-1, 1]) for (const z of [6.6, 8.8]) { block(white, s * 6.4, .25, z, .7, .5, 1.6); lit(teal, s * 6.4, .46, z, .74, .06, 1.64); for (let k = 0; k < 5; k++) mesh(round, matte(k % 2 ? 0xff9ac0 : leaf), s * 6.4, .68 + k % 2 * .14, z - .55 + k * .27, k % 2 ? .13 : .27, k % 2 ? .13 : .24, k % 2 ? .13 : .27, room); }

  // The desk she types at (+z is away from her): three screens full of coloured lines, a keyboard, a mug.
  const [deskX, deskZ, deskYaw] = C.desk, desk = addGroup(THREE, scene, 'Desk', deskX, 0, deskZ, deskYaw); desk.scale.y = 1.15; block(white, 0, 1, 0, 2.2, .08, .82, desk); for (const s of [-1, 1]) { block(violet, s * .9, .5, .05, .12, .96, .5, desk); block(dark, s * .9, .04, .05, .16, .08, .8, desk); }
  for (const s of [-1, 0, 1]) { const one = addGroup(THREE, desk, 'Desk screen', s * .72, 1.42, .2 - Math.abs(s) * .1, s * .42); block(dark, 0, 0, 0, .7, .5, .05, one); block(0x24305e, 0, 0, -.03, .64, .44, .02, one); block(dark, 0, -.31, .02, .08, .16, .06, one); for (let i = 0; i < 5; i++) lit(CODE[(i + s + 1) % 7], .12 - i % 3 * .08, .15 - i * .075, -.045, .3 - i % 3 * .07, .035, .01, one); }
  block(dark, 0, 1.055, -.22, .7, .03, .22, desk); for (let i = 0; i < 21; i++) block(i % 5 ? grey : teal, -.29 + i % 7 * .097, 1.08, -.29 + Math.floor(i / 7) * .07, .07, .02, .05, desk); tube(coral, -.75, 1.12, -.2, .07, .06, .16, 10, desk); block(sun, .72, 1.07, -.2, .26, .05, .2, desk);
  // The beanbag, a shelf, the cat's cushion.
  const [bx, bz] = C.beanbag; mesh(round, matte(coral), bx, .26, bz, .85, .34, .8, room); mesh(round, matte(0xf7a08e), bx - .22, .72, bz - .45, .66, .55, .3, room); const [cx, cz] = C.cushion; mesh(round, matte(sun), cx, .08, cz, .72, .13, .72, room);
  for (const y of [.75, 1.5, 2.2]) block(wood, -6.45, y, -1.9, .55, .07, 2); for (let i = 0; i < 12; i++) { const y = [.75, 1.5, 2.2][i % 3], z = -2.7 + Math.floor(i / 3) * .5; if (i % 4 === 1) mesh(round, matte(CODE[i % 7]), -6.45, y + .19, z, .16, .16, .16, room); else block(CODE[i % 7], -6.45, y + .22, z, .3, .36, .14 + i % 3 * .06); }

  // The big wall screen: 14 x 9 pixels that flip from one picture to the next.
  const [sx, sy] = C.screen, wall = addGroup(THREE, scene, 'Wall screen', sx, sy, C.back + .1); block(dark, 0, 0, 0, 4.9, 3.2, .16, wall); for (const s of [-1, 1]) { lit(violet, 0, s * 1.62, .02, 5, .07, .18, wall); lit(violet, s * 2.47, 0, .02, .07, 3.2, .18, wall); }
  const pixels = createInstances(THREE, wall, 'Pixels', new THREE.BoxGeometry(.3, .3, .06), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 126); let from = 'sad', to = 'sad', turned = 1, shown = 0;
  const ORDER = ['heart', 'rocket', 'cat', 'smile'], picture = name => { if (name === to) return; from = to; to = name; turned = 0; };
  const drawPixels = () => { for (let i = 0; i < 126; i++) { const c = i % 14, r = Math.floor(i / 14), u = smooth(turned * 2 - c / 14), half = u < .5; pixels.setMatrixAt(i, matrix.makeScale(Math.max(.03, Math.abs(Math.cos(u * Math.PI))), 1, 1).setPosition((c - 6.5) * .33, (4 - r) * .33, .1)); pixels.setColorAt(i, tint.set(PAINT[PICTURES[half ? from : to][r][c]])); } pixels.instanceMatrix.needsUpdate = pixels.instanceColor.needsUpdate = true; };

  // The code: blocks of light above the desk, each with two bright lines.
  const cubes = createInstances(THREE, scene, 'Code blocks', new THREE.BoxGeometry(.52, .52, .2), new THREE.MeshBasicMaterial({ color: 0xffffff }), C.code.count), bars = createInstances(THREE, scene, 'Code lines', new THREE.BoxGeometry(1, .06, .03), new THREE.MeshBasicMaterial({ color: 0xffffff }), C.code.count * 2), object3 = new THREE.Object3D(), red = new THREE.Color(0xf23a3a), local = new THREE.Matrix4();
  const code = { /** 0..1 blocks flown out of the desk; one is wrong; the way from the old order to the new. */ out: 1, bad: 0, order: [0, 1, 2, 3, 4, 5, 6], next: [0, 1, 2, 3, 4, 5, 6], swap: 0 };
  const drawCode = time => { for (let i = 0; i < C.code.count; i++) {
    const [ax, ay, az] = codeSpot(code.order[i]), [nx, ny] = codeSpot(code.next[i]), k = smooth(code.swap), out = smooth(code.out * 2.2 - i * .2), wrong = i === C.code.bug ? code.bad : 0, blink = .5 + .5 * Math.sin(time * 5);
    object3.position.set(lerp(deskX, lerp(ax, nx, k), out), lerp(1.4, lerp(ay, ny, k), out) + .05 * Math.sin(time * 1.2 + i) + .3 * wrong + Math.sin(k * Math.PI) * .55 * (i % 2 ? 1 : -.6), lerp(deskZ, az, out) + Math.sin(k * Math.PI) * (i % 2 ? .4 : -.3)); object3.rotation.set(0, 0, .35 * wrong + .04 * Math.sin(time * .9 + i * 2)); object3.scale.setScalar(Math.max(.01, out)); object3.updateMatrix(); cubes.setMatrixAt(i, object3.matrix); cubes.setColorAt(i, tint.set(CODE[i]).lerp(red, wrong * (.45 + .55 * blink)));
    for (const s of [0, 1]) bars.setMatrixAt(i * 2 + s, matrix.multiplyMatrices(object3.matrix, local.makeScale(.34 - (i + s) % 3 * .08, 1, 1).setPosition(-.03 + (i + s) % 3 * -.03, .09 - s * .18, .11)));
  } cubes.instanceMatrix.needsUpdate = bars.instanceMatrix.needsUpdate = cubes.instanceColor.needsUpdate = true; };

  // The server racks, and the light that runs from the code through them to the robot.
  const [vx, vz] = C.servers, servers = addGroup(THREE, scene, 'Servers', vx, 0, vz, -Math.PI / 2); for (const s of [-1, 0, 1]) { block(dark, s * 1.1, 1.35, 0, 1, 2.7, .8, servers); block(violet, s * 1.1, 2.74, 0, 1.04, .08, .84, servers); for (let i = 0; i < 6; i++) block(0x46558e, s * 1.1, .42 + i * .4, .41, .86, .3, .03, servers); }
  const leds = createInstances(THREE, servers, 'Server lights', new THREE.BoxGeometry(.1, .08, .03), new THREE.MeshBasicMaterial({ color: 0xffffff }), 90), ledAt = Array.from({ length: 90 }, (_, i) => [(Math.floor(i / 30) - 1) * 1.1 - .28 + i % 5 * .14, .42 + Math.floor(i % 30 / 5) * .4]);
  const wire = createPathMover([[4.8, 3.3, -1.5], [5.6, 2.9, -2.4], [5.6, .12, -2.2], [4.2, .06, .2], [2.5, .06, 1.1]]), beads = createInstances(THREE, scene, 'Data light', new THREE.IcosahedronGeometry(.11, 0), new THREE.MeshBasicMaterial({ color: 0x8affd8 }), 64), beadAt = Array.from({ length: 64 }, (_, i) => wire.progress(i / 63).position);

  // Disco tiles under the robot, the idea board, the lamp, the 3D printer, the little helpers.
  const disco = createInstances(THREE, scene, 'Dance floor', new THREE.BoxGeometry(.52, .02, .52), new THREE.MeshBasicMaterial({ color: 0xffffff }), 20);
  const board = addGroup(THREE, scene, 'Idea board', C.board[0], 0, C.board[1], 1.05); block(wood, 0, 1.55, 0, 2, 1.4, .08, board); block(white, 0, 1.55, .03, 1.86, 1.26, .05, board); for (const s of [-1, 1]) block(wood, s * .8, .6, -.05, .09, 1.2, .09, board);
  const notes = Array.from({ length: 6 }, (_, i) => { const note = addGroup(THREE, board, 'Idea note', -.58 + i % 3 * .58, 2.08 - Math.floor(i / 3) * .58, .07); block([sun, 0xff9ac0, 0x8ad8f8, 0xa8e08a, coral, 0xc0a8f8][i], 0, -.2, 0, .42, .4, .015, note); if (i % 2) mesh(round, matte(violet), 0, -.2, .015, .1, .1, .01, note); else { block(violet, 0, -.14, .015, .24, .04, .01, note); block(violet, -.04, -.25, .015, .16, .04, .01, note); } return note; });
  const [lx, lz] = C.lamp, lamp = addGroup(THREE, scene, 'Lamp', lx, 0, lz); tube(violet, 0, .05, 0, .34, .38, .1, 14, lamp); tube(grey, 0, 1.2, 0, .04, .04, 2.3, 7, lamp); const bulbs = [coral, sun, 0x5ab8f8].map((color, i) => { const m = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .3, flatShading: true }), ball = mesh(round, m, [0, -.3, .3][i], [2.5, 2.05, 1.75][i], 0, .3 - i * .04, .3 - i * .04, .3 - i * .04, lamp); ball.name = 'Lamp ball'; return m; });
  const printer = addGroup(THREE, scene, 'Printer', C.printer[0], 0, C.printer[1], -.55); block(violet, 0, .4, 0, 1.3, .8, 1, printer); block(white, 0, .84, 0, 1.4, .08, 1.1, printer); block(dark, 0, .9, 0, .9, .05, .8, printer); for (const s of [-1, 1]) block(sun, s * .62, 1.5, -.2, .1, 1.3, .1, printer); block(sun, 0, 2.12, -.2, 1.34, .1, .1, printer); lit(teal, .45, .55, .51, .2, .1, .02, printer); lit(coral, .2, .55, .51, .1, .1, .02, printer);
  const gantry = addGroup(THREE, printer, 'Printer gantry', 0, 1.8, -.2); block(grey, 0, 0, 0, 1.14, .07, .07, gantry); const nozzle = addGroup(THREE, gantry, 'Printer nozzle'); block(coral, 0, 0, .12, .24, .22, .24, nozzle); mesh(new THREE.ConeGeometry(.07, .14, 8).rotateX(Math.PI), glow(sun), 0, -.17, .12, 1, 1, 1, nozzle);
  const toy = addGroup(THREE, printer, 'Toy robot', 0, .93, -.05); block(sun, 0, .2, 0, .3, .28, .22, toy); block(0x5ab8f8, 0, .47, 0, .36, .24, .26, toy); for (const s of [-1, 1]) { block(dark, s * .08, .49, .135, .06, .08, .02, toy); block(dark, s * .08, .04, .02, .1, .09, .16, toy); block(coral, s * .2, .22, 0, .08, .2, .1, toy); } block(coral, 0, .63, 0, .05, .1, .05, toy);
  const drone = addGroup(THREE, scene, 'Drone'); mesh(round, matte(white), 0, 0, 0, .34, .17, .34, drone); mesh(round, glow(teal), 0, .02, .3, .1, .08, .06, drone); const rotors = [-1, 1].flatMap(a => [-1, 1].map(b => { block(violet, a * .25, .05, b * .25, .1, .05, .1, drone); const blade = mesh(box, matte(grey), a * .38, .14, b * .38, .46, .02, .06, drone); blade.name = 'Rotor'; return blade; })); block(wood, 0, -.42, 0, .4, .34, .4, drone); block(coral, 0, -.42, 0, .08, .35, .42, drone); block(dark, 0, -.2, 0, .04, .16, .04, drone);
  const vacuum = addGroup(THREE, scene, 'Vacuum'); tube(violet, 0, .11, 0, .4, .44, .16, 18, vacuum); tube(white, 0, .21, 0, .28, .32, .06, 16, vacuum); for (const s of [-1, 1]) mesh(round, glow(teal), s * .12, .28, .16, .05, .07, .05, vacuum);

  const taps = Object.fromEntries([['screen', 'chime'], ['servers', 'data'], ['ideas', 'flutter'], ['lamp', 'click'], ['printer', 'printer'], ['drone', 'copter'], ['vacuum', 'boing']].map(([id, cue]) => [id, createReaction(() => { sound(cue); if (id === 'screen') { picture(ORDER[shown]); shown = (shown + 1) % ORDER.length; } })]));
  const target = (id, object, radius, y) => ({ id, object, hit: createHitBox(THREE, object, { radius, y, name: `${object.name} hit area` }), onTap: taps[id].onTap });
  const plantAt = C.plant; tube(coral, plantAt[0], .3, plantAt[1], .4, .3, .6, 10); tube(0x7a5a44, plantAt[0], .61, plantAt[1], .34, .34, .03, 10); tube(leaf, plantAt[0], 1.05, plantAt[1], .05, .07, .95, 6); for (let i = 0; i < 9; i++) { const a = i * 2.1; mesh(round, matte(i % 2 ? leaf : 0x7ad07a), plantAt[0] + Math.sin(a) * .34, .95 + i * .075, plantAt[1] + Math.cos(a) * .34, .3, .09, .22, room); }
  let time = 0, turn = 0, ripple = 0, wander = 0;
  const lab = {
    code, picture, /** Driven by the scene: the light on its way to the robot (0..1), the dance floor, the print. */ flow: 0, disco: 0, print: 0, working: 0, hop: 0, calm: 1,
    targets: [target('screen', wall, 2.2, 0), target('servers', servers, 1.7, 1.4), target('ideas', board, 1.1, 1.4), target('lamp', lamp, .9, 1.6), target('printer', printer, 1, 1.2), target('drone', drone, .85, -.1), target('vacuum', vacuum, .75, .3)],
    update(dt) {
      const k = Object.fromEntries(Object.entries(taps).map(([id, tap]) => [id, tap.step(dt)])); time += dt;
      if (turned < 1) turned = Math.min(1, turned + dt / 1.3); drawPixels(); drawCode(time);
      ripple += dt * (1.6 + 5 * k.servers); ledAt.forEach(([x, y], i) => { leds.setMatrixAt(i, matrix.makeTranslation(x, y, .44)); const on = Math.sin(ripple * 1.7 - y * 2.4 + (k.servers > .02 ? 0 : i * 2.1)) > 0; leds.setColorAt(i, tint.set(lab.calm < .5 ? (on ? 0xff6a5a : 0x5a3a5e) : on ? [0x5ad88a, 0x4ae0d0, 0xffd84a][i % 3] : 0x3a4a80)); }); leds.instanceMatrix.needsUpdate = leds.instanceColor.needsUpdate = true;
      beadAt.forEach((at, i) => { const u = i / 63, big = lab.flow > 0 && lab.flow < 1 ? Math.exp(-(((u - lerp(-.2, 1.2, lab.flow)) / .09) ** 2)) : 0, small = lab.calm * .45 * Math.exp(-(((u - (time * .22 % 1.4 - .2)) / .035) ** 2)); beads.setMatrixAt(i, matrix.makeScale(...Array(3).fill(Math.max(.001, big * 1.7, small))).setPosition(...at)); }); beads.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < 20; i++) { const glowing = Math.max(.001, smooth(lab.disco * 2 - (i * 7 % 20) / 20)); disco.setMatrixAt(i, matrix.makeScale(glowing, 1, glowing).setPosition(2.5 + (i % 5 - 2) * .56, .035, 1.3 + (Math.floor(i / 5) - 1.5) * .56)); disco.setColorAt(i, tint.set(CODE[(i + Math.floor(i / 5) + Math.floor(time * 1.6)) % 7])); } disco.instanceMatrix.needsUpdate = disco.instanceColor.needsUpdate = true;
      notes.forEach((note, i) => { note.rotation.x = -.03 - .6 * k.ideas * (.5 + .5 * Math.sin(time * 5 + i * 1.3)); }); bulbs.forEach((m, i) => { m.emissiveIntensity = .3 + .6 * k.lamp * (.5 + .5 * Math.sin(time * 5 - i * 2.1)); });
      const busy = Math.max(lab.working, k.printer); gantry.position.y = 1.83 - .5 * lab.working * (1 - smooth(lab.print)); nozzle.position.x = .3 * busy * Math.sin(time * 4.4); toy.visible = lab.print > .01; toy.scale.set(1, Math.max(.01, lab.print), 1); toy.position.y = .93 + .28 * lab.hop * Math.sin(time * 5) ** 2; toy.rotation.y = .4 * lab.hop * Math.sin(time * 3);
      turn += dt * 16; for (const blade of rotors) blade.rotation.y = turn; const a = time * .32; drone.position.set(4.6 * Math.sin(a), 5.1 + .12 * Math.sin(time * 1.4) - .5 * k.drone * Math.sin(time * 2) ** 2, .4 + 2.2 * Math.cos(a)); drone.rotation.set(0, Math.atan2(4.6 * Math.cos(a), -2.2 * Math.sin(a)), .22 * k.drone * Math.sin(time * 3));
      wander += dt * (.17 + .22 * k.vacuum); vacuum.position.set(.2 + 4.2 * Math.sin(wander), .06 * k.vacuum * Math.sin(time * 5) ** 2, 5.4 + .9 * Math.cos(wander)); vacuum.rotation.y = Math.atan2(4.2 * Math.cos(wander), -.9 * Math.sin(wander));
      for (let i = 0; i < 20; i++) { const way = i % 2 ? 1 : -1; put(traffic, i, way * ((i * 5.3 + time * (3 + i % 3 * .5)) % 100 - 50), .3, -16 + way * .8); }
    },
    reset() { for (const tap of Object.values(taps)) tap.reset(); time = turn = ripple = wander = 0; from = to = 'sad'; turned = 1; shown = 0; Object.assign(lab, { flow: 0, disco: 0, print: 0, working: 0, hop: 0, calm: 1 }); Object.assign(code, { out: 1, bad: 0, order: [0, 1, 2, 3, 4, 5, 6], next: [0, 1, 2, 3, 4, 5, 6], swap: 0 }); lab.update(0); },
  };
  lab.reset();
  return lab;
}
