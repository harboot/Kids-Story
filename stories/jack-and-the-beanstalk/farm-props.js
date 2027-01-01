import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createFeeder, reactiveProp } from './farm-activities.js';
import { leafBall, leafy } from './farm-land.js';

function createWell({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Stone well', x, 0, z);
  const { mesh, matte, box, facet } = kit;
  const stone = [0xa79888, 0xb6a591, 0x8e8b83].map(matte);
  const wood = matte(0x85553e);
  const skyWater = matte(0x6da8ad);
  const sector = new THREE.CylinderGeometry(.67, .69, .24, 10, 1, true);
  for (let row = 0; row < 3; row++) {
    mesh(sector, stone[row], 0, .12 + row * .24, 0, 1, 1, 1, root);
    for (let i = 0; i < 10; i++) {
      const angle = (i + row * .5) * Math.PI / 5;
      mesh(box, stone[(i + row) % 3], Math.sin(angle) * .65, .12 + row * .24, Math.cos(angle) * .65,
        .38, .21, .13, root).rotation.y = angle;
    }
  }
  mesh(new THREE.CylinderGeometry(.6, .6, .02, 12), skyWater, 0, .24, 0, 1, 1, 1, root);
  for (const side of [-1, 1]) {
    mesh(box, wood, .59 * side, 1.11, 0, .12, 1.62, .13, root);
  }
  mesh(box, wood, 0, 1.84, 0, 1.47, .14, .18, root);
  const shingles = [0xa9573f, 0xbc6a4b, 0x97493a].map(matte);
  for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let n = 0; n < 5; n++) {
    const shingle = mesh(box, shingles[(row * 2 + n) % 3], (n - 2) * .33, 2.2 - row * .125, side * (.13 + row * .19), .315, .035, .25, root);
    shingle.rotation.x = side * .58;
  }
  mesh(box, wood, 0, 2.28, 0, 1.72, .06, .1, root);
  for (const side of [-1, 1]) mesh(box, wood, .59 * side, 2.02, 0, .09, .42, .1, root);
  for (let i = 0; i < 9; i++) mesh(facet, matte(i % 2 ? 0x7da04e : 0x94b65c), Math.sin(i * .72) * .72, .05, Math.cos(i * .72) * .72, .1, .07, .1, root);
  const spool = addGroup(THREE, root, 'Well crank', 0, 1.45, 0);
  mesh(new THREE.CylinderGeometry(.065, .065, 1.47, 10), wood, 0, 0, 0, 1, 1, 1, spool).rotation.z = Math.PI / 2;
  mesh(box, wood, .76, -.095, 0, .09, .26, .09, spool);
  mesh(box, matte(0xe3bd82), .84, -.2, 0, .23, .083, .084, spool);
  const rope = mesh(box, matte(0xcbb78b), 0, .9, 0, .026, 1, .026, root);
  rope.name = 'Well rope';
  const bucket = addGroup(THREE, root, 'Well bucket');
  const tin = matte(0x718689);
  mesh(new THREE.CylinderGeometry(.16, .118, .23, 10, 1, true), tin, 0, .11, 0, 1, 1, 1, bucket);
  mesh(new THREE.CylinderGeometry(.142, .142, .019, 10), skyWater, 0, .19, 0, 1, 1, 1, bucket);
  mesh(new THREE.TorusGeometry(.15, .014, 5, 14, Math.PI), wood, 0, .19, 0, 1, 1, 1, bucket);
  const raise = height => {
    bucket.position.y = height;
    const bottom = height + .3;
    rope.scale.y = 1.45 - bottom;
    rope.position.y = (1.45 + bottom) / 2;
  };
  raise(.35);
  return reactiveProp('well', root, createHitBox(THREE, root, { radius: .64, y: .94 }),
    () => sound('well'), lift => { raise(.35 + .76 * lift); spool.rotation.x = lift * 2.5; },
    () => { raise(.35); spool.rotation.x = 0; });
}

function createWindmill({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Small farm windmill', x, 0, z, -.14);
  const { matte, mesh, box, round } = kit;
  const roof = matte(0x975649), wood = matte(0x896248);
  const tower = createPainter(THREE);
  tower.add(new THREE.CylinderGeometry(.4, .59, 1.83, 10, 6), (px, y) => [0xe6c587, 0xf0d39c, 0xdcb878][Math.abs(Math.round(y * 3.3 + px * 2)) % 3], { at: [0, .915, 0] })
    .add(new THREE.CylinderGeometry(.66, .68, .2, 10), 0x9b9583, { at: [0, .1, 0] })
    .add(new THREE.CylinderGeometry(.63, .6, .05, 10), 0x896248, { at: [0, .98, 0] });
  for (let k = 0; k < 10; k++) tower.add(box, 0x896248, { at: [Math.sin(k * .628) * .6, 1.08, Math.cos(k * .628) * .6], scale: [.03, .2, .03] });
  tower.add(new THREE.TorusGeometry(.6, .016, 4, 20).rotateX(Math.PI / 2), 0x896248, { at: [0, 1.18, 0] });
  tower.mesh('Mill tower', root, { flatShading: true });
  for (let row = 0; row < 3; row++) mesh(new THREE.ConeGeometry(.6 - row * .18, .36, 10), row % 2 ? matte(0xab6553) : roof, 0, 1.95 + row * .17, 0, 1, 1, 1, root);
  mesh(box, wood, 0, .32, .56, .3, .58, .09, root);
  mesh(box, matte(0x6b999b), 0, .97, .51, .22, .26, .06, root);
  const sails = addGroup(THREE, root, 'Windmill sails', 0, 1.61, .53);
  const linen = matte(0xf2e1b5);
  for (let i = 0; i < 4; i++) {
    const arm = addGroup(THREE, sails, 'Sail arm');
    arm.rotation.z = i * Math.PI / 2;
    mesh(box, wood, 0, .55, 0, .077, 1.12, .063, arm);
    mesh(box, linen, .16, .72, -.018, .3, .72, .053, arm);
    for (const y of [.45, .69, .93]) mesh(box, wood, .14, y, .021, .29, .028, .033, arm);
  }
  mesh(round, wood, 0, 0, .032, .121, .119, .111, sails);
  const target = reactiveProp('windmill', root, createHitBox(THREE, root, { radius: .94, y: 1.51 }),
    () => sound('mill'), speed => { boost = speed; }, () => { boost = 0; });
  let phase = .3, boost = 0;
  sails.rotation.z = phase;
  return {
    ...target,
    update(dt) { target.update(dt); phase = (phase + dt * (.39 + 4.0 * boost)) % (Math.PI * 2); sails.rotation.z = phase; },
    reset() { target.reset(); sails.rotation.z = phase = .3; },
  };
}

function createLaundry({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Clothesline', x, 0, z, -.34);
  const { matte, mesh, box } = kit;
  const wood = matte(0x91694d), line = matte(0xd7c19d);
  for (const side of [-1, 1]) mesh(box, wood, side * 1.05, .83, 0, .12, 1.66, .12, root);
  mesh(box, line, 0, 1.56, 0, 2.06, .025, .024, root);
  const outline = {
    shirt: [[-.19, 0], [-.07, -.04], [.07, -.04], [.19, 0], [.31, -.25], [.21, -.31], [.16, -.2], [.17, -.58], [-.17, -.58], [-.16, -.2], [-.21, -.31], [-.31, -.25]],
    dress: [[-.13, 0], [-.05, -.05], [.05, -.05], [.13, 0], [.24, -.13], [.18, -.19], [.11, -.13], [.1, -.26], [.29, -.74], [-.29, -.74], [-.1, -.26], [-.11, -.13], [-.18, -.19], [-.24, -.13]],
    trousers: [[-.17, 0], [.17, 0], [.22, -.56], [.05, -.56], [0, -.19], [-.05, -.56], [-.22, -.56]],
  };
  const towels = [['shirt', 0xf2ddad, 0xc98a79], ['dress', 0x749dab, 0xf4ead2], ['trousers', 0xa5775a, 0xe3bd82]].map(([kind, color, trim], i) => {
    const towel = addGroup(THREE, root, 'Hanging cloth', (i - 1) * .66, 1.54, 0), cut = new THREE.Shape(outline[kind].map(([px, py]) => new THREE.Vector2(px, py)));
    mesh(new THREE.ExtrudeGeometry(cut, { depth: .024, bevelEnabled: false }).translate(0, 0, -.012), matte(color), 0, 0, 0, 1, 1, 1, towel);
    if (kind === 'dress') mesh(box, matte(trim), 0, -.7, 0, .56, .05, .032, towel);
    if (kind === 'shirt') for (const y of [-.14, -.27, -.4]) mesh(box, matte(trim), 0, y, .014, .026, .026, .01, towel);
    if (kind === 'trousers') mesh(box, matte(trim), .1, -.43, .014, .1, .1, .012, towel).rotation.z = .2;
    for (const peg of [-1, 1]) mesh(box, wood, peg * (kind === 'dress' ? .1 : .13), .012, 0, .03, .1, .045, towel);
    return towel;
  });
  let gust = 0, beat = 0;
  return reactiveProp('laundry', root, createHitBox(THREE, root, { radius: .89, y: 1.23 }),
    () => sound('cloth'), (lift, t) => { gust = lift; beat = t; }, () => { gust = 0; }, time => {
      // The washing always stirs in the breeze; a tap brings a real gust.
      towels.forEach((towel, i) => { towel.rotation.x = .1 + .07 * Math.sin(time * 1.8 - i * .8) + gust * (.3 + .37 * Math.sin(beat * 16 - i * .7)); });
    });
}

function createAppleBasket({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Basket of apples', x, 0, z);
  const { matte, mesh, round, box } = kit;
  const wicker = matte(0xb68751), trim = matte(0xe0aa64);
  mesh(new THREE.CylinderGeometry(.425, .32, .35, 12, 1, true), wicker, 0, .18, 0, 1, 1, 1, root);
  mesh(new THREE.CylinderGeometry(.391, .32, .08, 12), wicker, 0, .082, 0, 1, 1, 1, root);
  for (const [y, radius] of [[.16, .371], [.25, .4], [.346, .426]]) {
    mesh(new THREE.TorusGeometry(radius, .019, 5, 18), trim, 0, y, 0, 1, 1, 1, root).rotation.x = Math.PI / 2;
  }
  mesh(new THREE.TorusGeometry(.417, .023, 6, 16, Math.PI), trim, 0, .28, 0, 1, 1, 1, root);
  const apples = [0xd85e48, 0xa9b653, 0xe79348, 0xcb5750, 0xed8361].map((color, i) => {
    const a = i * Math.PI * .4;
    const apple = addGroup(THREE, root, 'Basket apple', .218 * Math.sin(a), .37, .218 * Math.cos(a));
    mesh(round, matte(color), 0, 0, 0, .116, .105, .113, apple);
    mesh(box, wicker, 0, .105, 0, .022, .064, .026, apple).rotation.z = -.22;
    return apple;
  });
  return reactiveProp('apple-basket', root, createHitBox(THREE, root, { radius: .46, y: .34 }),
    () => sound('apples'), (lift, t) => {
      apples.forEach((apple, i) => { apple.position.y = .37 + lift * (.16 + .26 * Math.sin(t * 5 + i * .92) ** 2); });
    }, () => apples.forEach(apple => { apple.position.y = .37; }));
}

function createChickenYard({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Chicken yard', x, 0, z, .2);
  const { matte, mesh, box, round } = kit;
  const pine = matte(0xbe895d), roof = matte(0x8e5042), shadow = matte(0x4c3a32);
  mesh(box, pine, -.46, .49, -.52, .93, .68, .8, root);
  mesh(box, roof, -.46, .89, -.52, 1.09, .1, .96, root).rotation.x = -.19;
  for (let k = 0; k < 6; k++) mesh(box, matte(k % 2 ? 0xc99568 : 0xb07c50), -.46 + (k - 2.5) * .152, .49, -.115, .145, .66, .02, root);
  for (const px of [-.86, -.06]) for (const pz of [-.86, -.18]) mesh(box, matte(0x8a5f42), px, .12, pz, .07, .26, .07, root);
  for (let k = 0; k < 3; k++) mesh(box, matte(0xe0c070), -.46 + (k - 1) * .1, .262, -.09, .09, .02, .06, root).rotation.y = k;
  mesh(box, shadow, -.46, .45, -.106, .34, .45, .041, root);
  for (let k = 0; k < 4; k++) mesh(box, matte(0x8a5f42), -.46, .115 + k * .035, .33 - k * .11, .33, .02, .025, root);
  mesh(box, pine, -.46, .15, .156, .33, .075, .54, root).rotation.x = .23;
  const chickens = [[.36, .24, -.6], [.88, -.32, .43]].map(([x, z, yaw], i) => {
    const hen = addGroup(THREE, root, 'Hen', x, 0, z, yaw);
    const body = addGroup(THREE, hen, 'Hen bounce'), plume = [[0xffedc9, 0xf3dbb0, 0xffffff], [0xd9984c, 0xc07f3c, 0xeab46c]][i], coat = createPainter(THREE), crest = createPainter(THREE);
    const shade = (px, y) => (y < -.35 ? plume[1] : y > .5 ? plume[2] : plume[0]);
    // A deep breast, a back that sweeps up into a fan of tail feathers, and real feet.
    coat.add(round, shade, { at: [0, .28, 0], turn: [-.12, 0, 0], scale: [.19, .18, .26] }).add(round, shade, { at: [0, .29, .13], scale: [.165, .17, .15] }).add(round, shade, { at: [0, .36, -.15], turn: [.7, 0, 0], scale: [.13, .11, .18] });
    for (let k = -2; k <= 2; k++) coat.add(round, k % 2 ? plume[1] : i ? 0x5c4434 : plume[0], { at: [k * .034, .47 - .012 * k * k, -.28], turn: [-.5, 0, k * -.22], scale: [.035, .15, .055] });
    for (const sign of [-1, 1]) {
      coat.add(round, plume[1], { at: [sign * .08, .15, .01], scale: [.06, .07, .07] }).add(box, 0xdf9a3e, { at: [sign * .08, .075, .01], scale: [.022, .13, .022] });
      for (const toe of [-.5, 0, .5]) coat.add(box, 0xdf9a3e, { at: [sign * .08 + Math.sin(toe) * .04, .012, .01 + Math.cos(toe) * .045], turn: [0, toe, 0], scale: [.016, .018, .09] });
    }
    coat.mesh('Hen body', body, { flatShading: true });
    const head = addGroup(THREE, body, 'Hen peck', 0, .34, .17);
    crest.add(round, shade, { at: [0, .06, .012], turn: [.25, 0, 0], scale: [.085, .15, .09] }).add(round, plume[2], { at: [0, .19, .045], scale: [.082, .08, .085] })
      .add(new THREE.ConeGeometry(.034, .1, 5), 0xe5a53f, { at: [0, .18, .155], turn: [Math.PI / 2, 0, 0] });
    for (const [cz, cy, size] of [[.1, .265, .032], [.055, .285, .04], [.005, .27, .033]]) crest.add(round, 0xd4463c, { at: [0, cy, cz], scale: [.018, size, size] });
    for (const sign of [-1, 1]) crest.add(round, 0xd4463c, { at: [sign * .024, .115, .125], scale: [.018, .042, .024] }).add(round, 0x1f1a18, { at: [sign * .07, .205, .08], scale: [.013, .017, .017] }).add(round, 0xffffff, { at: [sign * .079, .212, .087], scale: [.006, .006, .006] });
    crest.mesh('Hen head', head, { flatShading: true });
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, body, 'Hen wing', .166 * side, .33, .01), quills = createPainter(THREE);
      quills.add(round, plume[1], { at: [.022 * side, -.04, -.03], turn: [-.15, 0, 0], scale: [.042, .095, .155] });
      for (let k = 0; k < 3; k++) quills.add(round, k % 2 ? plume[0] : plume[1], { at: [.03 * side, -.075 + k * .035, -.13], turn: [-.3 + k * .15, 0, 0], scale: [.025, .028, .1] });
      quills.mesh('Wing quills', wing, { flatShading: true });
      return wing;
    });
    return { hen, head, body, wings, home: hen.position.clone(), yaw };
  });
  const flock = reactiveProp('chickens', root, createHitBox(THREE, root, { radius: .73, y: .42 }),
    () => sound('cluck'), (lift, t) => {
      chickens.forEach(({ body, wings }, i) => {
        body.position.y = lift * .22 * Math.abs(Math.sin(t * 10 + i * 1.4));
        wings.forEach((wing, side) => { wing.rotation.z = (side ? -1 : 1) * lift * Math.sin(14 * t + i) * .52; });
      });
    }, () => chickens.forEach(({ body, wings }) => {
      body.position.y = 0;
      wings.forEach(wing => { wing.rotation.z = 0; });
    }), time => chickens.forEach((chicken, i) => {
      const { head } = chicken, free = 1 - (chicken.fed ?? 0);
      // They scratch about all day: a few quick pecks, then a look round with jerks of the head.
      const bout = (time * .23 + i * .47) % 1, peck = bout < .45 ? Math.max(0, Math.sin(bout / .45 * Math.PI * 4)) * Math.min(1, bout * 12, (.45 - bout) * 12) : 0;
      head.rotation.x = 1.05 * peck * free;
      head.rotation.y = bout > .5 ? .5 * free * Math.tanh(4 * Math.sin(time * 1.6 + i * 2)) * Math.min(1, (bout - .5) * 14, (1 - bout) * 14) : 0;
    }));
  return [flock, createFeeder({ THREE, kit, sound }, root, chickens)];
}

function createGarden({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Vegetable garden', x, 0, z);
  const { matte, mesh, box, round } = kit;
  const soil = matte(0x8f674a), timber = matte(0xb48358);
  mesh(box, timber, 0, .073, 0, 2.13, .14, 2.05, root);
  mesh(box, soil, 0, .139, 0, 1.98, .064, 1.9, root);
  const plants = [], ball = leafBall(THREE, 1, .12), crops = [createPainter(THREE), createPainter(THREE), createPainter(THREE)];
  // A row of cabbages, a row of tomatoes on canes, a row of carrots with feathery tops.
  crops[0].add(ball, leafy([0x86ad62, 0xa9cc7e, 0xc9e29d]), { at: [0, .11, 0], scale: [.105, .095, .105] });
  for (let k = 0; k < 7; k++) crops[0].add(round, k % 2 ? 0x6fa152 : 0x83b264, { at: [Math.cos(k * .9) * .125, .085, Math.sin(k * .9) * .125], turn: [0, -k * .9, .75], scale: [.1, .016, .085] });
  crops[1].add(box, 0x9a7350, { at: [0, .24, 0], scale: [.018, .5, .018] }).add(ball, leafy([0x5b8a42, 0x729654, 0x94b866]), { at: [0, .2, 0], scale: [.1, .17, .1] });
  for (let k = 0; k < 5; k++) crops[1].add(round, k % 4 ? 0xd76647 : 0xe7b04a, { at: [Math.cos(k * 2.4) * .095, .1 + k * .05, Math.sin(k * 2.4) * .095], scale: [.04, .038, .04] });
  crops[2].add(round, 0xee8432, { at: [0, .03, 0], scale: [.045, .06, .045] });
  for (let k = 0; k < 7; k++) crops[2].add(round, k % 2 ? 0x5a9a44 : 0x74b257, { at: [Math.cos(k * .9) * .05, .17, Math.sin(k * .9) * .05], turn: [0, -k * .9, 1.2], scale: [.12, .01, .022] });
  const shapes = crops.map(crop => crop.geometry()), coat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  for (let row = -1; row <= 1; row++) {
    mesh(round, matte(0x7d5840), .64 * row, .15, 0, .2, .06, .9, root);
    for (let i = 0; i < 4; i++) {
      const plant = addGroup(THREE, root, 'Garden seedling', .64 * row, .18, -.7 + i * .45, i * 1.3);
      plant.add(new THREE.Mesh(shapes[row + 1], coat));
      plants.push(plant);
    }
  }
  return reactiveProp('garden', root, createHitBox(THREE, root, { radius: .99, y: .22 }),
    () => sound('garden'), (lift, t) => {
      plants.forEach((plant, i) => { plant.rotation.z = lift * Math.sin(t * 12 - i * .6) * .25; });
    }, () => plants.forEach(plant => { plant.rotation.z = 0; }));
}

export function createFarmProps(context, layout) {
  return [
    createWell(context, layout.well),
    createWindmill(context, layout.windmill),
    createLaundry(context, layout.laundry),
    createAppleBasket(context, layout.basket),
    ...createChickenYard(context, layout.chickens),
    createGarden(context, layout.garden),
  ];
}
