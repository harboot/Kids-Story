import { addGroup } from '../../core/geometry.js';
import { addCat, addChick, addDeer, addFlowerClump, addGoat, addHen, addRabbit, addRock, addSongbird, createButterfly } from './critters.js';
import { createPainter } from './painted.js';
import { valleyHeight } from './valley-land.js';

// The busy little farm of scene 9, round the edge of the valley: a washing line, beehives,
// a vegetable patch with a scarecrow, a fence and gate, a haystack and a hay cart, a pier
// with a rowboat, farm and wild animals, mist, and a windmill on a far hill. Everything that
// stands still is one painted mesh (painted.js).
const WOOD = 0x7a5a3e, PLANK = 0x8f6e4a, PALE = 0xe8dcc0, STRAW = [0xe0c070, 0xd4b060, 0xc8a050];

/** A piece of washing hanging from y 0: `kind` 'dress', 'shirt', 'trousers' or 'sheet'. */
function washing(THREE, kind, w, h) {
  const outline = {
    sheet: [[-.5, 0], [.5, 0], [.5, -1], [-.5, -1]],
    dress: [[-.24, 0], [-.1, -.05], [.1, -.05], [.24, 0], [.42, -.2], [.32, -.27], [.18, -.2], [.16, -.4], [.5, -1], [-.5, -1], [-.16, -.4], [-.18, -.2], [-.32, -.27], [-.42, -.2]],
    shirt: [[-.3, 0], [-.1, -.07], [.1, -.07], [.3, 0], [.5, -.42], [.34, -.5], [.25, -.3], [.27, -1], [-.27, -1], [-.25, -.3], [-.34, -.5], [-.5, -.42]],
    trousers: [[-.3, 0], [.3, 0], [.38, -1], [.08, -1], [0, -.34], [-.08, -1], [-.38, -1]],
  }[kind];
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x * w, y * h)));
  return new THREE.ExtrudeGeometry(shape, { depth: .016, bevelEnabled: false }).rotateY(Math.PI / 2);
}

/** `P` is VALLEY_PROPS (the taller props), `ground` the valley's own height map, `lake` its lake. */
export function addValleyFarm(THREE, scene, kit, { cottage, props: P, ground, lake }) {
  const { mesh, matte, round } = kit;
  const life = addGroup(THREE, scene, 'Valley life'), yard = createPainter(THREE);
  const ball = new THREE.SphereGeometry(1, 9, 6), box = new THREE.BoxGeometry(1, 1, 1), pole = new THREE.CylinderGeometry(1, 1, 1, 7), ring = new THREE.TorusGeometry(1, .3, 6, 14);
  // Hens and chicks pecking by the cottage.
  addHen(THREE, kit, life, -5.9, .3, 1.2, { pecking: true });
  addHen(THREE, kit, life, -6.5, -.5, 2.6, { color: 0xb8642e });
  addHen(THREE, kit, life, -5.3, 1.2, -.4, { pecking: true, color: 0xd8a050 });
  for (const [x, z, yaw] of [[-5.6, .8, 1], [-5.9, .95, 2], [-6.15, .6, .3]]) addChick(THREE, kit, life, x, z, yaw);

  // A washing line with her clothes flapping in the morning breeze.
  const [a, b] = P;
  for (const [x, z] of [a, b]) yard.add(pole, WOOD, { at: [x, .95, z], scale: [.045, 1.9, .045] }).add(box, PLANK, { at: [x, 1.8, z], turn: [0, .25, 0], scale: [.5, .05, .05] });
  const line = addGroup(THREE, scene, 'Washing line', a[0], 1.8, a[1], Math.atan2(b[0] - a[0], b[1] - a[1])), lineLength = Math.hypot(b[0] - a[0], b[1] - a[1]);
  mesh(box, matte(PALE), 0, 0, lineLength / 2, .015, .015, lineLength, line);
  const clothes = [['dress', 0xe86a8a, .62, .8], ['shirt', 0x8fb2e8, .6, .5], ['trousers', 0xa88a5c, .42, .6], ['sheet', 0xfffaf0, .62, .6]].map(([kind, color, w, h], i) => {
    const cloth = addGroup(THREE, line, 'Flapping cloth', 0, 0, .5 + i * .72), peg = createPainter(THREE);
    peg.add(washing(THREE, kind, w, h), color);
    for (const side of [-1, 1]) peg.add(box, 0xb98f5c, { at: [0, .01, side * w * .22], scale: [.03, .08, .022] });
    peg.mesh('Washing', cloth);
    return cloth;
  });

  // Straw beehives on a bench, with bees circling.
  const hive = [(P[2][0] + P[3][0]) / 2, (P[2][1] + P[3][1]) / 2];
  yard.add(box, PLANK, { at: [hive[0], .25, hive[1]], turn: [0, .73, 0], scale: [.55, .06, 1.75] });
  for (const [x, z] of [P[2], P[3]]) {
    yard.add(pole, WOOD, { at: [x, .12, z], scale: [.05, .24, .05] });
    for (let k = 0; k < 6; k++) { const r = .23 * Math.sqrt(1 - (k / 6.4) ** 2); yard.add(ring, STRAW[k % 2 ? 1 : 2], { at: [x, .33 + k * .068, z], turn: [0, Math.PI / 2, 0], scale: [1, 1, 1].map(() => r) }).add(pole, STRAW[1], { at: [x, .33 + k * .068, z], scale: [r, .07, r] }); }
    yard.add(ball, 0x3a2a20, { at: [x + .2, .36, z - .2], scale: [.06, .045, .06] });
  }
  const bees = addGroup(THREE, scene, 'Bees', hive[0], .9, hive[1]), bee = createPainter(THREE);
  bee.add(ball, 0xf2c040, { scale: [.034, .032, .05] }).add(pole, 0x3a2a20, { at: [0, 0, .008], turn: [0, Math.PI / 2, 0], scale: [.034, .034, .034] }).add(ball, 0x3a2a20, { at: [0, .004, .05], scale: [.022, .022, .02] });
  for (const side of [-1, 1]) bee.add(ball, 0xf4f8ff, { at: [side * .04, .035, -.005], turn: [0, 0, side * .5], scale: [.04, .004, .022] });
  const beeShape = bee.geometry(), beeCoat = new THREE.MeshLambertMaterial({ vertexColors: true });
  for (let i = 0; i < 6; i++) addGroup(THREE, bees, 'Bee', Math.cos(i * 1.26) * (.5 + i * .08), (i % 3) * .15, Math.sin(i * 1.26) * (.5 + i * .08), i * 1.26).add(new THREE.Mesh(beeShape, beeCoat));

  // A vegetable patch in rows (cabbages, carrots, pumpkins), and a scarecrow.
  const patch = addGroup(THREE, scene, 'Vegetable patch', -4.6, 0, 5.9, .3), beds = createPainter(THREE);
  for (let row = 0; row < 3; row++) beds.add(ball, row % 2 ? 0x80603f : 0x8a6a4a, { at: [0, 0, -.45 + row * .45], scale: [1.2, .09, .2] });
  for (let i = 0; i < 12; i++) {
    const x = -.85 + (i % 4) * .56, z = -.45 + Math.floor(i / 4) * .45;
    if (i % 4 === 3) { // a ribbed pumpkin
      for (let k = 0; k < 7; k++) beds.add(ball, k % 2 ? 0xe8842a : 0xd9741f, { at: [x + Math.cos(k * .898) * .08, .16, z + Math.sin(k * .898) * .08], scale: [.085, .11, .085] });
      beds.add(pole, 0x6a8a44, { at: [x + .01, .29, z], turn: [0, 0, .3], scale: [.016, .09, .016] });
    } else if (i % 2) { // a cabbage in its open leaves
      beds.add(ball, 0xa8cc7c, { at: [x, .15, z], scale: [.1, .09, .1] });
      for (let k = 0; k < 6; k++) beds.add(ball, k % 2 ? 0x6fa152 : 0x83b264, { at: [x + Math.cos(k * 1.047) * .12, .12, z + Math.sin(k * 1.047) * .12], turn: [0, -k * 1.047, .75], scale: [.1, .014, .085] });
    } else { // a carrot with its feathery top
      beds.add(ball, 0xee8432, { at: [x, .09, z], scale: [.04, .05, .04] });
      for (let k = 0; k < 7; k++) beds.add(ball, k % 2 ? 0x5a9a44 : 0x74b257, { at: [x + Math.cos(k * .9) * .045, .21, z + Math.sin(k * .9) * .045], turn: [0, -k * .9, 1.25], scale: [.11, .008, .018] });
    }
  }
  beds.mesh('Vegetables', patch);
  const crow = addGroup(THREE, scene, 'Scarecrow', P[4][0], 0, P[4][1], 2.6), doll = createPainter(THREE);
  doll.add(pole, WOOD, { at: [0, .8, 0], scale: [.035, 1.6, .035] }).add(pole, WOOD, { at: [0, 1.3, 0], turn: [0, 0, Math.PI / 2], scale: [.028, 1.2, .028] })
    .add(new THREE.CylinderGeometry(.17, .27, .6, 9), 0x5a7ac0, { at: [0, 1.1, 0], scale: [1, 1, .7] }).add(box, 0xe0b04a, { at: [.09, 1.02, .16], turn: [0, 0, .2], scale: [.13, .13, .03] })
    .add(ball, 0xe8d8a8, { at: [0, 1.6, 0], scale: [.14, .15, .14] }).add(pole, 0xc8423a, { at: [0, 1.44, 0], scale: [.13, .06, .12] })
    .add(new THREE.ConeGeometry(.17, .28, 9), 0xc8a050, { at: [.01, 1.82, 0], turn: [0, 0, -.1] }).add(pole, 0xc8a050, { at: [0, 1.7, 0], turn: [0, 0, -.06], scale: [.32, .02, .32] });
  for (const side of [-1, 1]) {
    doll.add(pole, 0x5a7ac0, { at: [side * .33, 1.3, 0], turn: [0, 0, Math.PI / 2], scale: [.085, .4, .085] }).add(ball, 0x3a2a24, { at: [side * .05, 1.63, .125], scale: [.018, .022, .014] });
    for (let k = 0; k < 4; k++) doll.add(pole, STRAW[k % 2], { at: [side * .6, 1.29 + (k - 1.5) * .025, 0], turn: [0, 0, Math.PI / 2 + (k - 1.5) * .3], scale: [.012, .18, .012] });
  }
  doll.mesh('Scarecrow figure', crow);
  addSongbird(THREE, kit, crow, .5, 1.34, 0, 1.6, { color: 0x3a3a44, breast: 0x5a5a64 });

  // A cat asleep on the bench by the cottage door, and a basket of apples.
  addCat(THREE, kit, cottage, -1.95, .45, 1.9, .3);
  const apples = createPainter(THREE);
  apples.add(new THREE.CylinderGeometry(.18, .14, .2, 12), 0xa8844a, { at: [-1.25, .55, 1.9] }).add(ring, 0x8f6c3a, { at: [-1.25, .65, 1.9], turn: [0, Math.PI / 2, 0], scale: [.175, .175, .07] });
  for (let k = 0; k < 6; k++) apples.add(ball, k % 2 ? 0xd8423a : 0xe86a3a, { at: [-1.25 + Math.cos(k * 1.05) * .09 * (k < 5), .67 + .04 * (k > 4), 1.9 + Math.sin(k * 1.05) * .09 * (k < 5)], scale: [.06, .055, .06] });
  apples.mesh('Apple basket', cottage);

  // A fence along the meadow with a gate left open.
  for (let k = 0; k < 18; k++) {
    const x = -8.2 + k * .8, z = 8.6 + Math.sin(k) * .1;
    if (Math.abs(x - P[11][0]) < .6) continue;
    yard.add(pole, WOOD, { at: [x, .42, z], turn: [.05 * Math.sin(k * 2), 0, .05 * Math.cos(k * 3)], scale: [.045, .86, .045] });
    if (k < 17 && Math.abs(x + .4 - P[11][0]) > .6) for (const y of [.35, .65]) yard.add(box, y > .5 ? PLANK : WOOD, { at: [x + .4, y, 8.6], turn: [0, 0, .04 * Math.sin(k + y * 9)], scale: [.84, .07, .035] });
  }
  const gate = addGroup(THREE, scene, 'Field gate', P[11][0] - .5, 0, P[11][1] + .2, -.5), bars = createPainter(THREE);
  for (const y of [.25, .47, .69]) bars.add(box, PLANK, { at: [.5, y, 0], scale: [1, .07, .035] });
  for (const x of [0, 1]) bars.add(box, WOOD, { at: [x, .45, 0], scale: [.07, .72, .06] });
  bars.add(box, WOOD, { at: [.5, .47, .03], turn: [0, 0, .42], scale: [1.06, .05, .03] }).mesh('Gate bars', gate);

  // A haystack (its straw in layers, a fork stuck in it) and a loaded hay cart.
  const stack = new THREE.LatheGeometry([[0, 1.95], [.2, 1.85], [.5, 1.5], [.8, .95], [.98, .45], [1, .12], [.9, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 14);
  yard.add(stack, (x, y, z) => STRAW[Math.floor(Math.abs(Math.sin(y * 9 + Math.atan2(x, z) * 5)) * 2.99)], { at: [P[5][0], 0, P[5][1]] });
  for (let k = 0; k < 26; k++) { const t = k * 2.4, y = .15 + (k % 7) * .24, r = .98 - y * .36; yard.add(box, STRAW[k % 3], { at: [P[5][0] + Math.cos(t) * r, y, P[5][1] + Math.sin(t) * r], turn: [.5, -t, 1.1], scale: [.3, .018, .018] }); }
  yard.add(pole, WOOD, { at: [P[5][0] - .8, 1.2, P[5][1] + .35], turn: [0, 0, .5], scale: [.022, 1.3, .022] });
  const cart = addGroup(THREE, scene, 'Hay cart', P[6][0], 0, P[6][1], .9), wagon = createPainter(THREE);
  wagon.add(box, WOOD, { at: [0, .55, 0], scale: [.9, .08, 1.4] });
  for (const side of [-1, 1]) {
    for (const y of [.68, .84]) wagon.add(box, PLANK, { at: [side * .45, y, 0], scale: [.04, .11, 1.44] });
    for (const z of [-.6, 0, .6]) wagon.add(box, WOOD, { at: [side * .48, .74, z], scale: [.05, .36, .06] });
    wagon.add(new THREE.TorusGeometry(.32, .035, 6, 18), 0x6a4a34, { at: [side * .54, .35, -.2], turn: [0, Math.PI / 2, 0] }).add(ball, 0x5a3e2c, { at: [side * .54, .35, -.2], scale: [.07, .07, .07] });
    for (let k = 0; k < 4; k++) wagon.add(box, 0x7d5a3e, { at: [side * .54, .35, -.2], turn: [k * Math.PI / 4, 0, 0], scale: [.025, .62, .035] });
    wagon.add(pole, WOOD, { at: [side * .16, .42, 1.15], turn: [0, Math.PI / 2 + .15, 0], scale: [.025, 1, .025] });
  }
  for (let k = 0; k < 9; k++) wagon.add(ball, STRAW[k % 3], { at: [(k % 3 - 1) * .25, .86 + .12 * (k % 2), (Math.floor(k / 3) - 1) * .42], turn: [0, k, 0], scale: [.27, .2, .3] });
  wagon.mesh('Hay wagon', cart);

  addGoat(THREE, kit, life, P[9][0], P[9][1], -2.1, { grazing: true });
  addDeer(THREE, kit, life, P[7][0], P[7][1], 1.2);
  addDeer(THREE, kit, life, P[8][0], P[8][1], 1.6, { scale: .65 });
  addRabbit(THREE, kit, life, 3.4, 5.8, -2.4);
  addRabbit(THREE, kit, life, -.6, 7.4, .4, { color: 0xe8e0d4 });
  addRabbit(THREE, kit, life, 9.6, -5.2, -1);

  // A little pier on the far side of the lake with a rowboat, and water lilies.
  const pier = addGroup(THREE, scene, 'Lake pier', P[12][0], 0, P[12][1], -.2), deck = createPainter(THREE);
  for (let k = 0; k < 8; k++) deck.add(box, k % 2 ? PLANK : 0x9c7a54, { at: [0, .22, -.15 + k * .21], scale: [.74 + .03 * Math.sin(k * 4), .045, .19] });
  for (const [x, z] of [[-.32, 0], [.32, 0], [-.32, 1.25], [.32, 1.25]]) deck.add(pole, WOOD, { at: [x, .2, z], scale: [.045, .55, .045] });
  deck.mesh('Pier planks', pier);
  const boat = addGroup(THREE, scene, 'Rowboat', P[12][0] + 1, .04, P[12][1] + 1.1, -.4), hull = createPainter(THREE);
  const side = new THREE.SphereGeometry(1, 16, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  hull.add(side, 0xa8523a, { at: [0, .24, 0], scale: [.34, .25, .78] }).add(ring, 0xe8dcc0, { at: [0, .24, 0], turn: [0, Math.PI / 2, 0], scale: [.33, .76, .07] }).add(ball, 0xc9a87c, { at: [0, .13, 0], scale: [.27, .03, .64] });
  for (const z of [-.3, .22]) hull.add(box, PLANK, { at: [0, .21, z], scale: [.58, .03, .14] });
  hull.add(pole, PALE, { at: [.2, .29, .1], turn: [.3, Math.PI / 2, 0], scale: [.016, 1.1, .016] }).mesh('Boat hull', boat);
  const pad = new THREE.CircleGeometry(.2, 12, .3, Math.PI * 2 - .6), lilies = createPainter(THREE);
  for (const [x, z] of [[3.2, -4.8], [6.3, -4.9], [5.4, -3.2], [3.9, -3.4]]) {
    for (let k = 0; k < 3; k++) lilies.add(pad, k % 2 ? 0x5f9a52 : 0x4f8a4a, { at: [x + k * .24, .05, z + (k % 2) * .24], turn: [k * 2 + x, -Math.PI / 2, 0], scale: [1 - k * .12, 1 - k * .12, 1] });
    for (let k = 0; k < 8; k++) lilies.add(ball, k % 2 ? 0xf8e0ec : 0xf3bcd4, { at: [x + .24 + Math.cos(k * .785) * .045, .09, z + .2 + Math.sin(k * .785) * .045], turn: [0, -k * .785, .8], scale: [.05, .012, .024] });
    lilies.add(ball, 0xf6d860, { at: [x + .24, .1, z + .2], scale: [.022, .022, .022] });
  }
  lilies.mesh('Water lilies', life);

  // Flower clumps and stones round the meadow, off the paths.
  const clumps = [[0xf2d060, 0xffffff], [0xe86a8a, 0xf8c0d8], [0x9a7ae0, 0xffffff], [0xf29a4a, 0xf2d060]];
  for (let i = 0; i < 30; i++) {
    const ang = i * 2.39996, r = 5.2 + (i % 8) * .85, x = Math.sin(ang) * r, z = Math.cos(ang) * r;
    if (ground(x, z) > .21 || (x > -4.5 && x < 8 && z > -4 && z < 2.6) || Math.hypot(x - lake.x, (z - lake.z) * 1.5) < 4) continue;
    if (i % 4 === 3) addRock(kit, life, x, z, .32, ang, { moss: 0x8aa052 });
    else addFlowerClump(kit, life, x, z, clumps[i % 4], { count: 6, spread: .3, h: .26, stem: 0x5a8a44 });
  }
  const butterflies = [[0xf2a03a, 3.4, 5.2], [0x6a9ae8, -1.2, 2.6], [0xf2e07a, 1.6, 1.9]].map(([color, x, z], i) => ({ ...createButterfly(THREE, kit, scene, color), x, z, phase: i * 2.1 }));
  addSongbird(THREE, kit, life, P[0][0], 1.92, P[0][1], 1.2, { color: 0xc8524a, breast: 0xf0d0a0 });
  addSongbird(THREE, kit, life, P[11][0] + .6, .7, P[11][1] + .1, 3, { color: 0x5a8ac8 });

  // Morning mist lying low over the lake and the far meadow.
  const mist = addGroup(THREE, scene, 'Morning mist');
  const mistMat = new THREE.MeshBasicMaterial({ color: 0xfff2e0, transparent: true, opacity: .3, depthWrite: false });
  for (const [x, z, w] of [[0, -10.6, 3.2], [9.6, -8.6, 4], [-9.6, -10, 4.4], [13, -4, 3.6], [-14, 0, 4]]) mesh(round, mistMat, x, .25, z, w, .16, w * .45, mist);

  // A windmill on a far hill, its sails turning slowly.
  const mill = addGroup(THREE, scene, 'Windmill', -24, valleyHeight(-24, -21) - .3, -21, .7), tower = createPainter(THREE);
  tower.add(new THREE.CylinderGeometry(.9, 1.4, 4.4, 10, 5), (x, y) => (Math.round(y * 1.2) % 2 ? 0xe8dcc8 : 0xdccfb8), { at: [0, 2.2, 0] }).add(new THREE.ConeGeometry(1.15, 1.4, 10), 0xa8523a, { at: [0, 5.1, 0] })
    .add(box, 0x6a4a34, { at: [0, .6, 1.3], scale: [.6, 1.2, .2] }).add(box, 0x5a6a80, { at: [0, 2.7, 1.1], scale: [.4, .5, .15] });
  tower.mesh('Windmill tower', mill);
  const sails = addGroup(THREE, mill, 'Windmill sails', 0, 4.3, 1.1), arms = createPainter(THREE);
  for (let k = 0; k < 4; k++) {
    const t = k * Math.PI / 2, out = (x, y) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t), 0];
    arms.add(box, 0x6a4a34, { at: out(0, 1.4), turn: [0, 0, t], scale: [.1, 2.8, .08] }).add(box, 0xf4ecdc, { at: out(.28, 1.65), turn: [0, 0, t], scale: [.46, 2.1, .03] });
    for (let n = 0; n < 5; n++) arms.add(box, 0x8a6a48, { at: out(.26, .7 + n * .48), turn: [0, 0, t], scale: [.54, .05, .07] });
  }
  arms.mesh('Sail frames', sails);
  yard.mesh('Farm yard', life);
  return { clothes, bees, butterflies, mist, sails };
}
