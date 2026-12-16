import { addGroup } from '../../core/geometry.js';

export function createRiceParcel(THREE, scene, kit) {
  const { mesh, box, round, facet, matte } = kit;
  const object = addGroup(THREE, scene, 'Banana-leaf rice parcel');
  const leaf = [0x657d39, 0x7b9847, 0xa2b260].map(matte);
  mesh(box, leaf[0], 0, .035, 0, .45, .07, .34, object);
  const food = addGroup(THREE, object, 'Rice and side dish', 0, .07, 0);
  mesh(round, matte(0xffe8b5), 0, .045, 0, .172, .086, .126, food);
  for (let i = 0; i < 13; i++) {
    mesh(facet, matte(0xfff2d1), -.11 + (i % 5) * .044, .102 - i % 2 * .023, -.067 + Math.floor(i / 5) * .058, .029, .017, .023, food);
  }
  mesh(round, matte(0xa96436), .105, .057, .072, .061, .036, .048, food);
  mesh(facet, matte(0x8b9b50), -.113, .071, .053, .061, .024, .042, food).rotation.y = -.33;
  mesh(facet, matte(0xc46d49), .13, .082, .007, .033, .023, .049, food).rotation.y = .44;
  const lastGrain = mesh(round, matte(0xfff2d1), .044, .087, -.045, .044, .027, .025, object);
  lastGrain.name = 'Last grain of rice';
  lastGrain.visible = false;
  const flaps = [-1, 1].map(side => {
    const flap = addGroup(THREE, object, 'Folding banana leaf', side * .20, .066, 0);
    mesh(box, leaf[1], side * .108, .011, 0, .223, .021, .346, flap);
    mesh(box, leaf[2], side * .105, .024, 0, .021, .007, .32, flap);
    for (let i = -2; i <= 2; i++) {
      mesh(box, leaf[2], side * .11, .024, i * .059, .163, .006, .009, flap).rotation.y = side * .22;
    }
    return flap;
  });
  const tie = mesh(box, matte(0xd3b477), 0, .193, 0, .031, .028, .345, object);
  tie.name = 'Parcel tie';
  return {
    object,
    portion(amount) {
      food.visible = amount > .01;
      food.scale.set(.4 + .6 * amount, .05 + .95 * amount, .4 + .6 * amount);
      lastGrain.visible = !food.visible;
    },
    fold(amount) {
      flaps[0].rotation.z = -2.54 * amount;
      flaps[1].rotation.z = 2.54 * amount;
      tie.visible = amount > .93;
    },
  };
}

export function createYardHen(THREE, scene, kit, x, z) {
  const { mesh, matte, round, box, facet } = kit;
  const object = addGroup(THREE, scene, 'Yard hen', x, 0, z);
  const body = addGroup(THREE, object, 'Hen body');
  const feather = matte(0xbb7e4c), cream = matte(0xf0cd91);
  const red = matte(0xb64838), gold = matte(0xd9a047);
  mesh(round, feather, 0, .31, -.025, .209, .20, .307, body);
  mesh(round, cream, 0, .48, .16, .139, .13, .127, body);
  mesh(facet, red, 0, .59, .154, .051, .083, .059, body);
  mesh(facet, gold, 0, .467, .281, .048, .037, .09, body);
  for (const side of [-1, 1]) {
    mesh(round, matte(0x473328), side * .111, .508, .206, .023, .022, .025, body);
    mesh(round, cream, side * .155, .32, -.032, .09, .133, .18, body);
    mesh(facet, feather, side * .065, .46, -.25, .058, .20, .118, body).rotation.x = -.55;
  }
  mesh(round, cream, 0, .344, .132, .119, .117, .138, body);
  mesh(facet, feather, 0, .48, -.29, .059, .208, .114, body).rotation.x = -.65;
  const feet = [-1, 1].map(side => {
    const leg = addGroup(THREE, object, 'Hen leg', side * .081, .19, 0);
    mesh(box, gold, 0, -.085, 0, .026, .18, .028, leg);
    mesh(box, gold, 0, -.17, .038, .071, .021, .123, leg);
    return leg;
  });
  return {
    object,
    pose(phase, walk, peck) {
      body.rotation.x = .43 * peck;
      feet.forEach((foot, i) => { foot.rotation.x = (i ? 1 : -1) * .48 * walk * Math.sin(phase); });
    },
  };
}
