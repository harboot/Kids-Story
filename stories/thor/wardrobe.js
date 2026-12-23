import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { TAU, arc, createInstances, createPropSet, ease, lambert } from './props.js';

// Freya's dressing room: a high rose-and-gold hall with a closed ceiling, open only at the
// front (z = WARDROBE.front) like a doll's house, behind a gable full of flowers. Mirror,
// folding screen, dresses, ribbons, hats and shoes.
export const WARDROBE = Object.freeze({
  half: 7, back: -6.4, front: 5.4, height: 7,
  screen: Object.freeze({ x: -1.4, z: -2.2, height: 1.48 }), mirror: Object.freeze([3.1, -3.9]), dolls: Object.freeze([-4.5, -3.9]), shoes: Object.freeze([6, -2.2]), table: Object.freeze([-5.4, -.9]), hats: Object.freeze([5.2, -4.9]), jewels: Object.freeze([1.05, -5.2]), ribbons: Object.freeze([-6.55, -3.1]), basket: Object.freeze([3.5, -.9]), lamp: Object.freeze([0, 5.4, -1.2]), window: Object.freeze([-.9, 3.8]),
});
const A = WARDROBE;

/** What the camera must clear at (x, z). */
export function wardrobeGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < A.front + .6 && (Math.abs(x) > A.half - .6 || z < A.back + .6)) return 9;
  if (Math.abs(x - A.screen.x) < 1.6 && Math.abs(z - A.screen.z) < .5) return 1.6;
  if (near(A.mirror, 1.2)) return 3.6; if (near(A.dolls, 1.3)) return 2.2; if (near(A.shoes, 1.2)) return 2.2; if (near(A.table, 1.1)) return 1.5; if (near(A.hats, 1)) return 2.2; if (near(A.basket, 1)) return 1.1;
  return 0;
}

export function createWardrobe(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, gold = lambert(THREE, 0xe8b23c, { emissive: 0x2a1a00 });
  const cream = matte(0xfbeede), rose = matte(0xe88aa4), blush = matte(0xf6c4cc), wine = matte(0xb0486a), wood = matte(0xa8704a), dark = matte(0x7c4c34), teal = matte(0x3f9aa4), violet = matte(0xa88ae0), white = matte(0xffffff), leaf = matte(0x6cae5a), yellow = matte(0xf8cc58), colors = [rose, teal, yellow, violet, white, wine];
  const drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n), ring = (r, tube, n = 20) => new THREE.TorusGeometry(r, tube, 6, n), disc = (r, h, n = 18) => drum(r, r, h, n).rotateX(Math.PI / 2);
  const depth = A.front - A.back, mid = (A.front + A.back) / 2, H = A.height;

  // Floor: rose and cream tiles with a round flower in the middle, then a terrace and grass.
  scene.add(createPatternGround(THREE, { size: 44, segments: 124, jitter: .08, name: 'Dressing room floor', smooth: (x, z) => z < 9.4,
    tint(x, z, h) {
      if (z < A.front) {
        const r = Math.hypot(x, z - .8), a = Math.atan2(x, z - .8);
        if (r < 2.5) return r < .55 ? 0xf0c24a : r < 1.15 + .75 * Math.abs(Math.cos(a * 4)) ? (h < .5 ? 0xe88aa4 : 0xee9ab0) : r > 2.25 ? 0xe2b04a : 0xfdf2e6;
        const tile = (Math.floor(x / 1.05) + Math.floor(z / 1.05)) % 2; return tile ? pickTone([0xf4cdd2, 0xf0c2ca], h) : pickTone([0xfcf0e4, 0xf6e6da], h);
      }
      if (z < 9.4) return pickTone([0xefe4d6, 0xe4d8c8, 0xf6ece0, 0xdacdbc], hash2(Math.floor(x / .9), Math.floor(z / .9)));
      return pickTone([0x74b45c, 0x84c066, 0x94cc70, 0xa8d880], hash2(Math.floor(x / 1.5), Math.floor(z / 1.5)) * .6 + h * .4);
    } }));

  // Walls in panels, with a wide window open to the sky; golden columns; the closed ceiling.
  const [wx, wy] = A.window, W = 3.4, T = 3, wall = (x, y, w, h, material, z = A.back) => mesh(box, material, x, y, z, w, h, .3);
  wall((-A.half + wx - W / 2) / 2, H / 2, wx - W / 2 + A.half, H, blush); wall((A.half + wx + W / 2) / 2, H / 2, A.half - wx - W / 2, H, blush); wall(wx, (wy - T / 2) / 2, W, wy - T / 2, blush); wall(wx, (H + wy + T / 2) / 2, W, H - wy - T / 2, blush);
  for (const s of [-1, 1]) mesh(box, blush, s * A.half, H / 2, mid, .3, H, depth);
  mesh(box, wine, 0, .45, A.back + .2, A.half * 2, .9, .1); mesh(box, gold, 0, .93, A.back + .24, A.half * 2, .09, .14); mesh(box, gold, 0, 6.5, A.back + .22, A.half * 2, .14, .14);
  for (const s of [-1, 1]) { mesh(box, wine, s * (A.half - .2), .45, mid, .1, .9, depth); mesh(box, gold, s * (A.half - .22), .93, mid, .14, .09, depth); mesh(box, gold, s * (A.half - .22), 6.5, mid, .14, .14, depth); }
  for (const x of [-6.5, -3.6, 1.85, 4.2, 6.5]) { mesh(drum(.17, .2, H, 10), cream, x, H / 2, A.back + .35, 1, 1, 1); for (const h of [.35, 6.3]) mesh(drum(.27, .27, .22, 10), gold, x, h, A.back + .35, 1, 1, 1); }
  for (const s of [-1, 1]) for (const z of [-3.6, -.4, 2.8]) { mesh(drum(.17, .2, H, 10), cream, s * (A.half - .35), H / 2, z, 1, 1, 1); for (const h of [.35, 6.3]) mesh(drum(.27, .27, .22, 10), gold, s * (A.half - .35), h, z, 1, 1, 1); }
  for (const z of [-5, -2, 1.2, 4.2]) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) mesh(round, [rose, white, yellow][i], s * (A.half - .22), 4.4 + .25 * i, z + .2 * i, .16, .15, .12);
  mesh(box, cream, 0, H + .12, mid, A.half * 2 + .6, .24, depth + .6); for (const z of [-4.6, -1.2, 2.2, 5]) mesh(box, gold, 0, H - .1, z, A.half * 2, .2, .24); for (const x of [-4.6, 0, 4.6]) for (const z of [-2.9, .5, 3.6]) { mesh(drum(.6, .55, .08, 14), rose, x, H - .04, z, 1, 1, 1); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; mesh(round, white, x + Math.sin(a) * .34, H - .1, z + Math.cos(a) * .34, .17, .06, .17); } mesh(round, gold, x, H - .12, z, .16, .08, .16); }
  // The facade: columns wound with roses, a white gable with a golden heart and flowers.
  for (const s of [-1, 1]) { mesh(drum(.4, .48, H + .2, 12), cream, s * (A.half + .1), H / 2, A.front, 1, 1, 1); for (const h of [.35, 6.8]) mesh(drum(.6, .6, .3, 12), gold, s * (A.half + .1), h, A.front, 1, 1, 1); for (let i = 0; i < 12; i++) { const a = i * .95; mesh(round, i % 3 ? [rose, white][i % 2] : leaf, s * (A.half + .1) + Math.sin(a) * .42, .8 + i * .5, A.front + Math.cos(a) * .42, .17, .16, .15); } const board = mesh(box, gold, s * 3.75, H + 2.3, A.front + .12, 8.8, .32, .3); board.rotation.z = -s * .5; }
  const gable = new THREE.Shape([new THREE.Vector2(-7.5, 0), new THREE.Vector2(7.5, 0), new THREE.Vector2(0, 4.1)]); mesh(new THREE.ExtrudeGeometry(gable, { depth: .3, bevelEnabled: false }), cream, 0, H + .3, A.front - .25, 1, 1, 1); mesh(box, gold, 0, H + .2, A.front + .1, A.half * 2 + 1.2, .4, .4);
  const heart = new THREE.Shape(); heart.moveTo(0, -.8); heart.bezierCurveTo(-1.5, .2, -.8, 1.2, 0, .45); heart.bezierCurveTo(.8, 1.2, 1.5, .2, 0, -.8); mesh(new THREE.ExtrudeGeometry(heart, { depth: .16, bevelEnabled: false, curveSegments: 6 }), gold, 0, H + 1.7, A.front + .06, 1, 1, 1);
  for (let i = 0; i < 9; i++) if (i !== 4) mesh(round, [rose, white, violet, yellow][i % 4], (i - 4) * 1.35, H + .75, A.front + .16, .28, .26, .14);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { mesh(drum(.42, .32, .6, 10), wine, s * (3.6 + i * 1.5), .3, A.front + 2.6 + i * .5, 1, 1, 1); for (let k = 0; k < 5; k++) mesh(round, k % 2 ? leaf : [rose, yellow, violet][i], s * (3.6 + i * 1.5) + .26 * Math.sin(k * 1.3), .75 + .12 * (k % 3), A.front + 2.6 + i * .5 + .26 * Math.cos(k * 1.3), .22, .22, .22); }

  const set = createPropSet(THREE, scene, sound), { prop } = set, screen = { shake: 0 }, mirror = { shine: 0 };
  prop('window', 'Garden window', [wx, A.back + .2], 0, { y: wy, radius: 1.8 }, 'curtain', object => {
    for (const s of [-1, 1]) mesh(box, gold, s * W / 2, wy, .02, .16, T + .3, .2, object); for (const s of [-1, 1]) mesh(box, gold, 0, wy + s * T / 2, .02, W + .3, .16, .2, object); mesh(box, gold, 0, wy, 0, .08, T, .1, object); mesh(box, gold, 0, wy + .5, 0, W, .08, .1, object); mesh(box, cream, 0, wy - T / 2 - .14, .22, W + .7, .16, .5, object);
    for (let i = 0; i < 9; i++) mesh(round, [rose, leaf, white, yellow][i % 4], -1.5 + i * .37, wy - T / 2 + .05, .3, .17, .17, .15, object);
    const curtains = [-1, 1].map(s => { const curtain = addGroup(THREE, object, 'Curtain', s * (W / 2 + .45), wy + T / 2 + .3, .2); for (let i = 0; i < 4; i++) mesh(drum(.13, .17, 3.6, 7), i % 2 ? rose : wine, -s * i * .19, -1.8, 0, 1, 1, .7, curtain); mesh(box, gold, -s * .28, -2.5, .05, .85, .1, .26, curtain); return { curtain, s }; });
    return (amount, time) => { for (const { curtain, s } of curtains) { curtain.scale.x = 1 - .4 * amount; curtain.rotation.x = .03 * Math.sin(time * .9 + s); curtain.rotation.z = s * .02 * Math.sin(time * 1.1); } };
  });
  // The folding screen he changes behind (only his head shows over it).
  prop('screen', 'Folding screen', [A.screen.x, A.screen.z], 0, { y: .8, radius: 1.3 }, 'creak', object => {
    const { height } = A.screen, leaves = [-1, 0, 1].map(i => { const panel = addGroup(THREE, object, 'Screen panel', i * .86, 0, 0); panel.rotation.y = i * -.22; mesh(box, gold, 0, height / 2 + .04, 0, .88, height, .07, panel); mesh(box, i ? rose : teal, 0, height / 2 + .04, .02, .74, height - .16, .06, panel); mesh(box, i ? rose : teal, 0, height / 2 + .04, -.02, .74, height - .16, .06, panel); for (let k = 0; k < 7; k++) { const a = k / 6 * TAU; mesh(round, k === 6 ? yellow : white, k === 6 ? 0 : Math.sin(a) * .15, .92 + (k === 6 ? 0 : Math.cos(a) * .15), .06, .085, .085, .03, panel); } mesh(box, leaf, 0, .5, .055, .035, .5, .02, panel); for (const s of [-1, 1]) { mesh(round, leaf, s * .12, .45, .06, .11, .05, .02, panel).rotation.z = s * .5; mesh(round, gold, s * .4, height + .1, 0, .06, .06, .06, panel); } return panel; });
    return (amount, time, phase) => leaves.forEach((panel, i) => { const k = Math.max(amount, screen.shake); panel.rotation.y = (i - 1) * -.22 + .07 * k * Math.sin(phase + i * 2); panel.rotation.z = .025 * k * Math.sin(phase * 1.3 + i); panel.position.y = .05 * k * Math.sin(phase * .9 + i) ** 2; });
  });
  prop('mirror', 'Tall mirror', A.mirror, -.45, { y: 1.8, radius: 1.5 }, 'ice', object => {
    const glass = lambert(THREE, 0xbfe6f4, { emissive: 0x24485a }), shine = new THREE.Color(0x5aa8c8); mesh(drum(.85, .85, .14, 26).rotateX(Math.PI / 2), gold, 0, 1.95, 0, 1.12, 1.75, 1, object); const pane = addGroup(THREE, object, 'Mirror glass', 0, 1.95, .06); mesh(drum(.75, .75, .08, 26).rotateX(Math.PI / 2), glass, 0, 0, 0, 1.12, 1.78, 1, pane);
    for (const [x, y, l] of [[-.25, .45, .9], [.05, .3, .6]]) mesh(box, matte(0xf2fcff), x, y, .05, .06, l, .01, pane).rotation.z = -.5; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(round, colors[i % 6], Math.sin(a) * .97, 1.95 + Math.cos(a) * 1.5, .1, .12, .12, .08, object); } for (const s of [-1, 1]) mesh(box, gold, s * .6, .2, 0, .16, .5, .8, object);
    const hearts = createInstances(THREE, object, 'Mirror sparkles', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), 12);
    return (amount, time, phase) => { const k = Math.max(amount, mirror.shine); glass.emissive.copy(shine).multiplyScalar(.35 + .07 * Math.sin(time) + .6 * k); for (let i = 0; i < 12; i++) hearts.put(i, [.7 * Math.sin(i * 2.4), 1.95 + 1.1 * Math.cos(i * 1.7), .2], Math.max(.0001, .1 * k * Math.max(0, Math.sin(phase * .7 + i * 1.3))), [0, phase * .3, 0]); };
  });
  prop('dress-dolls', 'Dresses on stands', A.dolls, .5, { y: 1, radius: 1.35 }, 'dance', object => {
    const dolls = [[-.65, 0, teal, yellow], [.65, .2, violet, white]].map(([x, z, cloth, trim], i) => { const doll = addGroup(THREE, object, 'Dress stand', x, 0, z); mesh(drum(.28, .32, .08), dark, 0, .04, 0, 1, 1, 1, doll); mesh(drum(.04, .05, .6, 7), gold, 0, .3, 0, 1, 1, 1, doll); mesh(drum(.17, .55, .95, 14), cloth, 0, .75, 0, 1, 1, .85, doll); mesh(ring(.54, .035).rotateX(Math.PI / 2), trim, 0, .29, 0, 1, 1, .85, doll); mesh(drum(.23, .17, .42, 12), cloth, 0, 1.42, 0, 1, 1, .8, doll); mesh(drum(.18, .18, .07, 12), trim, 0, 1.22, 0, 1, 1, .85, doll); for (const s of [-1, 1]) mesh(round, trim, s * .25, 1.55, 0, .13, .13, .13, doll); mesh(drum(.05, .06, .14, 8), wood, 0, 1.7, 0, 1, 1, 1, doll); mesh(round, gold, 0, 1.82, 0, .08, .08, .08, doll); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + i; mesh(round, trim, Math.sin(a) * .42, .52, Math.cos(a) * .36, .05, .05, .04, doll); } return doll; });
    return (amount, time, phase) => dolls.forEach((doll, i) => { doll.rotation.y = .12 * Math.sin(time * .5 + i) + .9 * amount * Math.sin(phase * .45 + i); doll.position.y = .12 * amount * Math.sin(phase + i) ** 2; });
  });
  prop('shoes', 'Shoe shelf', A.shoes, -1.45, { y: 1, radius: 1.2 }, 'knock', object => {
    for (const h of [.1, .8, 1.5]) mesh(box, wood, 0, h, 0, 2, .09, .55, object); for (const s of [-1, 1]) mesh(box, dark, s * 1, .85, 0, .09, 1.7, .55, object); mesh(box, gold, 0, 1.72, 0, 2.1, .09, .6, object);
    const pairs = Array.from({ length: 6 }, (_, i) => { const pair = addGroup(THREE, object, 'Pair of shoes', -.62 + (i % 3) * .62, i < 3 ? .15 : .85, .04); for (const s of [-1, 1]) { mesh(round, colors[i], s * .1, .08, .05, .075, .07, .16, pair); mesh(drum(.06, .07, .2 + .1 * (i % 2), 8), colors[i], s * .1, .17, -.06, 1, 1, 1, pair); mesh(round, gold, s * .1, .13, .13, .03, .03, .02, pair); } return pair; });
    return (amount, time, phase) => pairs.forEach((pair, i) => { pair.position.y = (i < 3 ? .15 : .85) + .2 * amount * Math.sin(phase + i * .8) ** 2; pair.rotation.z = .1 * amount * Math.sin(phase + i); });
  });
  prop('sewing-table', 'Sewing table', A.table, .9, { y: .9, radius: 1.05 }, 'clink', object => {
    mesh(box, wood, 0, .85, 0, 1.6, .1, .9, object); for (const s of [-1, 1]) for (const f of [-1, 1]) mesh(drum(.05, .07, .85, 7), dark, s * .68, .42, f * .35, 1, 1, 1, object); mesh(box, wine, .2, .91, .1, 1, .03, .6, object); mesh(box, gold, .2, .93, .36, 1, .02, .05, object);
    const spools = [[-.55, .2], [-.3, -.2], [.1, .15], [.42, -.12]].map(([x, z], i) => { const spool = addGroup(THREE, object, 'Thread spool', x, .92, z); mesh(drum(.1, .1, .16, 10), colors[i], 0, .11, 0, 1, 1, 1, spool); for (const h of [.02, .2]) mesh(drum(.13, .13, .03, 10), wood, 0, h, 0, 1, 1, 1, spool); return spool; }); const cushion = addGroup(THREE, object, 'Pin cushion', .62, .93, .2); mesh(round, rose, 0, .08, 0, .14, .1, .14, cushion); for (let i = 0; i < 5; i++) mesh(round, [gold, white][i % 2], .08 * Math.sin(i * 1.3), .19, .08 * Math.cos(i * 1.3), .02, .02, .02, cushion);
    return (amount, time, phase) => [...spools, cushion].forEach((thing, i) => { thing.position.y = .92 + .32 * amount * Math.sin(phase * .9 + i * .9) ** 2; thing.rotation.y = .5 * amount * Math.sin(phase * .6 + i); });
  });
  prop('hat-boxes', 'Hat boxes', A.hats, -.4, { y: 1.1, radius: 1.1 }, 'plop', object => {
    const boxes = [[0, .3, .62, .6, teal, white], [.05, .85, .5, .5, rose, yellow], [-.04, 1.3, .4, .4, violet, white]].map(([x, y, r, h, color, trim]) => { const one = addGroup(THREE, object, 'Hat box', x, y, 0); mesh(drum(r, r, h, 16), color, 0, 0, 0, 1, 1, 1, one); mesh(drum(r + .04, r + .04, .12, 16), trim, 0, h / 2 - .04, 0, 1, 1, 1, one); mesh(box, trim, 0, 0, r, .1, h, .02, one); return { one, y }; });
    const hat = addGroup(THREE, object, 'Feather hat', 0, 1.56, 0); mesh(drum(.42, .44, .04, 16), wine, 0, 0, 0, 1, 1, 1, hat); mesh(drum(.2, .24, .24, 14), wine, 0, .13, 0, 1, 1, 1, hat); mesh(drum(.25, .25, .06, 14), gold, 0, .05, 0, 1, 1, 1, hat); mesh(round, white, .2, .24, 0, .08, .26, .05, hat).rotation.z = -.5;
    return (amount, time, phase) => { boxes.forEach(({ one, y }, i) => { one.position.y = y + .12 * i * amount * Math.sin(phase * .9) ** 2; one.rotation.y = .3 * amount * Math.sin(phase * .5 + i); }); hat.position.y = 1.56 + .7 * amount * Math.sin(phase * .45) ** 2; hat.rotation.z = .2 * amount * Math.sin(phase * .9); };
  });
  prop('jewel-box', 'Jewel box', A.jewels, 0, { y: .8, radius: 1 }, 'chest', object => {
    mesh(box, dark, 0, .35, 0, 1.3, .7, .8, object); mesh(box, gold, 0, .72, 0, 1.4, .07, .88, object); const lid = addGroup(THREE, object, 'Jewel lid', 0, 1.08, -.3); mesh(box, wine, 0, .92, .3, .9, .32, .6, object); for (const s of [-1, 1]) mesh(box, gold, s * .44, .92, .3, .05, .34, .62, object); mesh(box, wine, 0, .05, .6, .94, .12, .64, lid); mesh(round, gold, 0, .04, .93, .06, .08, .04, lid);
    const gems = createInstances(THREE, object, 'Jewels', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xffffff, { emissive: 0x282028 }), 14); for (let i = 0; i < 14; i++) gems.color(i, [0xff6a8a, 0x58c0f0, 0xffd04a, 0x9adf7a, 0xc08af4][i % 5]);
    return (amount, time, phase) => { lid.rotation.x = -1.2 * amount; for (let i = 0; i < 14; i++) { const k = .5 + .5 * Math.sin(phase * .6 + i * 1.9); gems.put(i, [.34 * Math.sin(i * 2.4), 1.02 + .75 * amount * k, .3 + .2 * Math.cos(i * 2.4)], amount > .03 ? .08 : .0001, [phase * .2, i, 0]); } };
  });
  // Rolls of ribbon on the left wall; their ends wave.
  prop('ribbons', 'Ribbon rolls', A.ribbons, Math.PI / 2, { y: 2.6, radius: 1.3 }, 'bloom', object => {
    mesh(box, wood, 0, 3.35, .1, 2.5, .12, .24, object); const rolls = [0, 1, 2, 3].map(i => { const roll = addGroup(THREE, object, 'Ribbon roll', -.9 + i * .6, 3, .2); mesh(disc(.27, .2), colors[i], 0, 0, 0, 1, 1, 1, roll); mesh(disc(.1, .24), gold, 0, 0, 0, 1, 1, 1, roll); let at = roll; const links = [0, 1, 2, 3].map(k => { at = addGroup(THREE, at, 'Ribbon end', k ? 0 : .2, k ? -.32 : -.1, 0); mesh(box, colors[i], 0, -.16, 0, .16, .33, .025, at); return at; }); return links; });
    return (amount, time, phase) => rolls.forEach((links, i) => links.forEach((link, k) => { link.rotation.z = .05 * Math.sin(time * 1.3 + i - k * .7) + .32 * amount * Math.sin(phase * .9 - k * .9 + i); }));
  });
  prop('chandelier', 'Flower chandelier', [A.lamp[0], A.lamp[2]], 0, { y: A.lamp[1], radius: 1.4 }, 'candles', object => {
    const hang = addGroup(THREE, object, 'Chandelier hang', 0, H - .2, 0), y = A.lamp[1] - H + .2; mesh(drum(.03, .03, -y, 6), gold, 0, y / 2, 0, 1, 1, 1, hang); mesh(ring(1, .06, 26).rotateX(Math.PI / 2), gold, 0, y, 0, 1, 1, 1, hang); mesh(ring(.5, .05, 20).rotateX(Math.PI / 2), gold, 0, y + .45, 0, 1, 1, 1, hang);
    const glow = new THREE.MeshBasicMaterial({ color: 0xffe6a0 }), flames = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = Math.sin(a), z = Math.cos(a); mesh(drum(.13, .05, .12, 8), rose, x, y + .08, z, 1, 1, 1, hang); mesh(drum(.045, .045, .2, 7), white, x, y + .22, z, 1, 1, 1, hang); const flame = addGroup(THREE, hang, 'Candle flame', x, y + .33, z); mesh(new THREE.OctahedronGeometry(1, 0), glow, 0, .06, 0, .04, .09, .04, flame); flames.push(flame); mesh(round, matte(0xd8f2fa), x * .92, y - .16, z * .92, .05, .09, .05, hang); }
    return (amount, time, phase) => { hang.rotation.z = .012 * Math.sin(time * .9) + .12 * amount * Math.sin(phase * .55); flames.forEach((flame, i) => flame.scale.setScalar(1 + .12 * Math.sin(time * 5 + i * 2) + .6 * amount)); };
  });
  mesh(drum(1, .8, .28, 16), wood, A.basket[0], .14, A.basket[1], 1.05, 1, .85); mesh(drum(.9, .9, .1, 16), rose, A.basket[0], .26, A.basket[1], 1.05, 1, .85); // the cat's basket
  // Light dust in the air; the things he throws over the screen.
  const motes = createInstances(THREE, scene, 'Gold dust', new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), 40);
  const thrown = [teal, yellow, violet, wine, white].map((color, i) => { const cloth = addGroup(THREE, scene, 'Thrown cloth'); if (i % 2) { mesh(round, color, 0, 0, 0, .17, .14, .17, cloth); mesh(ring(.2, .04).rotateX(Math.PI / 2), gold, 0, -.05, 0, 1, 1, 1, cloth); } else { mesh(box, color, 0, 0, 0, .42, .05, .3, cloth); mesh(box, gold, 0, .01, .12, .43, .05, .05, cloth); } return cloth; });
  let time = 0;
  const wardrobe = {
    targets: set.targets, screen, mirror,
    /** Clothes that fly over the screen, `t` seconds after he starts to change (negative: none). */
    toss(t) {
      thrown.forEach((cloth, i) => { const u = (t - .15 - i * .32) / .95, gone = 1 - ease((t - 3.1 - i * .12) / .5), size = t < 0 ? 0 : ease(u * 6) * gone; cloth.visible = size > .02; cloth.scale.setScalar(Math.max(.02, size)); const k = Math.max(0, Math.min(1, u)), side = [-1.1, .75, -.35, 1.2, .2][i]; cloth.position.set(A.screen.x + side * (.35 + .65 * k), 1.3 - 1.2 * k + arc(k, 1.7), A.screen.z - .5 + (1.5 + .2 * (i % 3)) * k); cloth.rotation.set(3 * k, 2 * k + i, 0); });
    },
    update(dt) { const step = dt > 0 ? dt : 0; time += step; set.update(step); for (let i = 0; i < 40; i++) { const k = (hash2(i, 1) + time * (.02 + .015 * hash2(i, 2))) % 1; motes.put(i, [-6 + 12 * hash2(i, 3) + .3 * Math.sin(time * .5 + i), 5.6 * k + .3, -5.4 + 9 * hash2(i, 4)], .024 * Math.sin(Math.PI * k)); } },
    reset() { time = screen.shake = mirror.shine = 0; set.reset(); wardrobe.toss(-1); wardrobe.update(0); },
  };
  wardrobe.toss(-1); wardrobe.update(0);
  return wardrobe;
}

/**
 * Two white doves, one tap target. They sit at `home`; `carry(k, at)` lets them hold something at
 * `at` (a Vector3) with weight k. A tap sends them on a round over their place.
 */
export function createDoves(THREE, scene, kit, { home, sound = () => {} }) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Doves'), white = matte(0xffffff), grey = matte(0xe2e6f0), orange = matte(0xf0a060), black = matte(0x2a2024);
  const doves = [-1, 1].map(s => { const dove = addGroup(THREE, object, 'Dove'); mesh(round, white, 0, .12, 0, .12, .12, .19, dove); mesh(round, white, 0, .28, .13, .09, .09, .09, dove); mesh(new THREE.ConeGeometry(.03, .08, 5).rotateX(Math.PI / 2), orange, 0, .27, .24, 1, 1, 1, dove); mesh(new THREE.ConeGeometry(.1, .24, 5).rotateX(-Math.PI / 2), grey, 0, .13, -.24, 1, .3, 1, dove); for (const e of [-1, 1]) mesh(round, black, e * .065, .3, .18, .014, .018, .014, dove); const wings = [-1, 1].map(w => { const wing = addGroup(THREE, dove, 'Dove wing', w * .1, .17, 0); mesh(round, grey, w * .15, 0, -.03, .17, .02, .11, wing); return { wing, w }; }); return { dove, wings, s, open: 0 }; });
  const hit = kit.mesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ visible: false }), home[0], home[1] + .2, home[2], .75, .5, .5, object); hit.name = 'Doves hit area';
  let time = 0, round2 = -1, weight = 0; const held = new THREE.Vector3();
  const birds = {
    id: 'doves', object, hit, onTap() { sound('coo'); if (round2 < 0) round2 = 0; },
    carry(k, at) { weight = k; if (at) held.copy(at); },
    update(dt) {
      const step = dt > 0 ? dt : 0; time += step; if (round2 >= 0) { round2 += step / 3; if (round2 >= 1) round2 = -1; }
      const a = round2 < 0 ? 0 : ease(round2) * TAU, up = round2 < 0 ? 0 : Math.sin(Math.PI * round2);
      for (const one of doves) {
        const { dove, wings, s } = one, flying = round2 >= 0 && round2 < .85 || weight > .02 ? 1 : 0;
        dove.position.set(home[0] + s * (.3 + .8 * (1 - Math.cos(a))), home[1] + .5 * up, home[2] + 1.1 * Math.sin(a));
        dove.position.x += (held.x + s * .36 - dove.position.x) * weight; dove.position.y += (held.y + .1 + .03 * Math.sin(time * 9 + s) - dove.position.y) * weight; dove.position.z += (held.z - dove.position.z) * weight;
        dove.rotation.y = s * a + (weight > 0 ? -s * 1.2 * weight : 0); one.open += Math.max(-3 * step, Math.min(3 * step, flying - one.open));
        for (const { wing, w } of wings) wing.rotation.z = w * (-1.25 * (1 - one.open) + one.open * .55 * Math.sin(time * 9));
      }
    },
    reset() { time = 0; round2 = -1; weight = 0; for (const one of doves) one.open = 0; birds.update(0); },
  };
  birds.update(0);
  return birds;
}
