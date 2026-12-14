import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

export function reactiveProp(id, object, hit, onSound, apply, rest) {
  const reaction = createTapReaction({ duration: 2.2, apply: t => apply(pulse(t) ** 2, t), rest });
  return {
    id, object, hit, onTap() { reaction.trigger(); onSound(); },
    update: reaction.update, reset: reaction.reset,
  };
}

function createWell({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Stone well', x, 0, z);
  const { mesh, matte, box } = kit;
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
  const wall = matte(0xe6c587), roof = matte(0x975649), wood = matte(0x896248);
  mesh(new THREE.CylinderGeometry(.4, .59, 1.83, 8), wall, 0, .915, 0, 1, 1, 1, root);
  mesh(new THREE.ConeGeometry(.58, .63, 8), roof, 0, 2.07, 0, 1, 1, 1, root);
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
  const fabrics = [0xf2ddad, 0x749dab, 0xc98a79].map(matte);
  const towels = fabrics.map((material, i) => {
    const towel = addGroup(THREE, root, 'Hanging cloth', (i - 1) * .64, 1.54, 0);
    const length = i === 1 ? .7 : .5;
    mesh(box, material, 0, -length / 2, 0, .55, length, .035, towel);
    mesh(box, line, 0, .015 - length, .023, .55, .055, .017, towel);
    for (const peg of [-1, 1]) mesh(box, wood, peg * .19, .004, .035, .04, .11, .04, towel);
    return towel;
  });
  return reactiveProp('laundry', root, createHitBox(THREE, root, { radius: .89, y: 1.23 }),
    () => sound('cloth'), (lift, t) => {
      towels.forEach((towel, i) => { towel.rotation.x = lift * (.34 + .37 * Math.sin(t * 16 - i * .7)); });
    }, () => towels.forEach(towel => { towel.rotation.x = 0; }));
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
  const { matte, mesh, box, round, facet } = kit;
  const pine = matte(0xbe895d), roof = matte(0x8e5042), shadow = matte(0x4c3a32);
  mesh(box, pine, -.46, .49, -.52, .93, .68, .8, root);
  mesh(box, roof, -.46, .89, -.52, 1.09, .1, .96, root).rotation.x = -.19;
  mesh(box, shadow, -.46, .45, -.106, .34, .45, .041, root);
  mesh(box, pine, -.46, .15, .156, .33, .075, .54, root).rotation.x = .23;
  const feather = [matte(0xffedc9), matte(0xe7b363)];
  const chickens = [[.36, .24, -.6], [.88, -.32, .43]].map(([x, z, yaw], i) => {
    const hen = addGroup(THREE, root, 'Hen', x, 0, z, yaw);
    const body = addGroup(THREE, hen, 'Hen bounce');
    mesh(round, feather[i], 0, .28, 0, .23, .19, .27, body);
    mesh(round, feather[i], 0, .46, .16, .136, .146, .139, body);
    mesh(facet, matte(0xde9842), 0, .446, .308, .068, .049, .071, body);
    mesh(round, matte(0xbd5146), 0, .585, .166, .05, .069, .065, body);
    mesh(facet, feather[i], 0, .41, -.218, .16, .17, .082, body).rotation.x = .41;
    for (const sign of [-1, 1]) {
      mesh(round, shadow, sign * .102, .49, .244, .019, .02, .016, body);
      mesh(box, matte(0xc88843), sign * .072, .07, .026, .028, .14, .025, body);
    }
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, body, 'Hen wing', .166 * side, .31, -.011);
      mesh(round, matte(i ? 0xf7cf8d : 0xf0d197), .045 * side, -.023, -.025, .078, .102, .15, wing);
      return wing;
    });
    return { body, wings };
  });
  return reactiveProp('chickens', root, createHitBox(THREE, root, { radius: .73, y: .42 }),
    () => sound('cluck'), (lift, t) => {
      chickens.forEach(({ body, wings }, i) => {
        body.position.y = lift * .22 * Math.abs(Math.sin(t * 10 + i * 1.4));
        wings.forEach((wing, side) => { wing.rotation.z = (side ? -1 : 1) * lift * Math.sin(14 * t + i) * .52; });
      });
    }, () => chickens.forEach(({ body, wings }) => {
      body.position.y = 0;
      wings.forEach(wing => { wing.rotation.z = 0; });
    }));
}

function createGarden({ THREE, scene, kit, sound }, { x, z }) {
  const root = addGroup(THREE, scene, 'Vegetable garden', x, 0, z);
  const { matte, mesh, box, facet, round } = kit;
  const soil = matte(0x8f674a), timber = matte(0xb48358);
  const greens = [0x729654, 0x83a94f, 0xa6b954].map(matte);
  const tomato = matte(0xd76647);
  mesh(box, timber, 0, .073, 0, 2.13, .14, 2.05, root);
  mesh(box, soil, 0, .139, 0, 1.98, .064, 1.9, root);
  const plants = [];
  for (let row = -1; row <= 1; row++) {
    for (let i = 0; i < 4; i++) {
      const plant = addGroup(THREE, root, 'Garden seedling', .64 * row, .17, -.7 + i * .45);
      plants.push(plant);
      for (const sign of [-1, 1]) {
        mesh(facet, greens[i % 3], .074 * sign, .13, 0, .102, .23, .11, plant).rotation.z = -.46 * sign;
      }
      if (row === 0) mesh(round, tomato, .045, .128, .064, .078, .082, .075, plant);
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
    createChickenYard(context, layout.chickens),
    createGarden(context, layout.garden),
  ];
}
