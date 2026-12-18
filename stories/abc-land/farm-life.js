import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { FARM_SPOTS } from './farm-set.js';
import { place } from './layout.js';

// The farm's animals and the other things that answer a tap in scene 3: a cow, a pig
// in its mud, a hen with chicks, a duck family on the pond, the rooster on the barn
// roof, a sheep, a pony (user, 2026-12-18: sheep and horse added), and the barn
// doors, the windmill, the hay cart, the sunflowers and a big pumpkin. Animals are at
// least 1.4 units in their largest size (AGENTS.md) and smaller than the kid.

/** Four short legs under a body, as plain parts of `parent`. */
function legs(THREE, kit, parent, material, { x, z, height, radius = .07 }) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    kit.mesh(new THREE.CylinderGeometry(radius, radius * .9, height, 6), material, sx * x, height / 2, sz * z, 1, 1, 1, parent);
}

function createCow(THREE, kit, parent) {
  const { mesh, matte, round, box } = kit;
  const cow = addGroup(THREE, parent, 'Cow');
  const white = matte(0xf6f4ee), black = matte(0x2e2a2e), pink = matte(0xf2a8b0);
  legs(THREE, kit, cow, white, { x: .38, z: .17, height: .45, radius: .08 });
  mesh(round, white, 0, .72, 0, .62, .34, .32, cow);
  for (const [x, y, z, s] of [[-.2, .85, .26, .16], [.25, .7, .27, .13], [-.35, .7, -.27, .15], [.15, .9, -.25, .12]]) mesh(round, black, x, y, z, s * 1.2, s, .05, cow);
  mesh(round, pink, -.05, .4, 0, .14, .08, .12, cow);
  const head = addGroup(THREE, cow, 'Cow head', .62, .9, 0);
  mesh(round, white, .12, 0, 0, .2, .2, .18, head);
  mesh(round, pink, .3, -.08, 0, .1, .1, .14, head);
  for (const side of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.04, .14, 5), matte(0xe8dcc0), .08, .2, side * .12, 1, 1, 1, head).rotation.x = side * -.5;
    mesh(round, black, .06, .06, side * .22, .04, .08, .1, head);
    mesh(round, black, .22, .06, side * .1, .03, .03, .02, head);
  }
  const tail = addGroup(THREE, cow, 'Cow tail', -.6, .85, 0);
  mesh(box, white, 0, -.2, 0, .04, .4, .04, tail);
  mesh(round, black, 0, -.42, 0, .06, .08, .06, tail);
  return { cow, head, tail };
}

function createPig(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const pig = addGroup(THREE, parent, 'Pig', 0, 0, 0);
  const pink = matte(0xf4a6b4), dark = matte(0xd8788a);
  const body = addGroup(THREE, pig, 'Pig body', 0, .4, 0);
  mesh(round, pink, 0, 0, 0, .42, .3, .3, body);
  mesh(round, pink, .4, .08, 0, .2, .2, .2, body);
  mesh(new THREE.CylinderGeometry(.09, .09, .06, 10), dark, .6, .06, 0, 1, 1, 1, body).rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.07, .12, 4), pink, .4, .3, side * .1, 1, 1, 1, body).rotation.x = side * -.4;
    mesh(round, matte(0x2a2a30), .54, .16, side * .08, .025, .025, .02, body);
    for (const x of [-.25, .25]) mesh(new THREE.CylinderGeometry(.06, .06, .22, 6), pink, x, -.25, side * .15, 1, 1, 1, body);
  }
  mesh(new THREE.TorusGeometry(.06, .015, 3, 8, Math.PI * 1.5), dark, -.44, .1, 0, 1, 1, 1, body).rotation.y = Math.PI / 2;
  return { pig, body };
}

function createHen(THREE, kit, parent, x, z, scale = 1) {
  const { mesh, matte, round } = kit;
  const hen = addGroup(THREE, parent, 'Hen', x, 0, z);
  hen.scale.setScalar(scale);
  const body = addGroup(THREE, hen, 'Hen body', 0, .3, 0);
  mesh(round, matte(0xc8703a), 0, 0, 0, .22, .18, .16, body);
  mesh(round, matte(0xc8703a), .18, .14, 0, .1, .1, .1, body);
  mesh(new THREE.ConeGeometry(.03, .08, 4), matte(0xe8a030), .3, .13, 0, 1, 1, 1, body).rotation.z = -Math.PI / 2;
  mesh(round, matte(0xe0403a), .18, .26, 0, .05, .05, .02, body);
  mesh(round, matte(0xa0582a), -.22, .1, 0, .08, .14, .06, body);
  for (const side of [-1, 1]) mesh(new THREE.CylinderGeometry(.012, .012, .14, 4), matte(0xe8a030), 0, -.2, side * .06, 1, 1, 1, body);
  return { hen, body };
}

function createChick(THREE, kit, parent, i) {
  const { mesh, matte, round } = kit;
  const chick = addGroup(THREE, parent, `Chick ${i + 1}`);
  mesh(round, matte(0xffe04a), 0, .09, 0, .08, .08, .08, chick);
  mesh(round, matte(0xffe04a), .06, .17, 0, .05, .05, .05, chick);
  mesh(new THREE.ConeGeometry(.015, .04, 4), matte(0xe8a030), .11, .17, 0, 1, 1, 1, chick).rotation.z = -Math.PI / 2;
  return chick;
}

function createDuck(THREE, kit, parent, x, z, scale, name) {
  const { mesh, matte, round } = kit;
  const duck = addGroup(THREE, parent, name, x, .06, z);
  duck.scale.setScalar(scale);
  const white = matte(0xf8f6f0);
  mesh(round, white, 0, .12, 0, .26, .14, .16, duck);
  mesh(round, white, .18, .3, 0, .1, .1, .1, duck);
  mesh(new THREE.BoxGeometry(.12, .03, .07), matte(0xf0a030), .3, .28, 0, 1, 1, 1, duck);
  mesh(new THREE.ConeGeometry(.06, .12, 4), white, -.26, .2, 0, 1, 1, 1, duck).rotation.z = .9;
  for (const side of [-1, 1]) mesh(round, matte(0x2a2a30), .24, .33, side * .06, .02, .02, .015, duck);
  return duck;
}

function createRooster(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const rooster = addGroup(THREE, parent, 'Rooster', 0, 7.68, 0);
  rooster.rotation.y = Math.PI / 2;
  const red = matte(0xc8423a), gold = matte(0xe8a040), green = matte(0x2e7a5a);
  for (const side of [-1, 1]) mesh(new THREE.CylinderGeometry(.03, .03, .4, 4), matte(0xe8a030), .02, .2, side * .1, 1, 1, 1, rooster);
  mesh(round, gold, 0, .6, 0, .3, .26, .24, rooster);
  mesh(round, red, .26, .9, 0, .14, .16, .14, rooster);
  mesh(new THREE.ConeGeometry(.05, .14, 4), matte(0xe8a030), .44, .9, 0, 1, 1, 1, rooster).rotation.z = -Math.PI / 2;
  for (let k = 0; k < 3; k++) mesh(round, matte(0xe0303a), .2 + k * .07, 1.07 + (k % 2) * .03, 0, .05, .07, .03, rooster);
  mesh(round, matte(0xe0303a), .36, .76, 0, .04, .07, .03, rooster);
  for (let k = 0; k < 4; k++) mesh(round, k % 2 ? green : matte(0x1e4a6a), -.3 - k * .06, .8 + k * .12, 0, .1, .26, .05, rooster).rotation.z = .6 - k * .25;
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, rooster, `Rooster wing ${side < 0 ? 'left' : 'right'}`, 0, .7, side * .22);
    mesh(round, matte(0xb85a2a), -.05, -.08, 0, .22, .14, .05, wing);
    return wing;
  });
  return { rooster, wings };
}

function createSheep(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const sheep = addGroup(THREE, parent, 'Sheep');
  const wool = matte(0xf6f4ee), face = matte(0x3a3038);
  legs(THREE, kit, sheep, face, { x: .25, z: .14, height: .4, radius: .05 });
  const body = addGroup(THREE, sheep, 'Sheep body', 0, .7, 0);
  for (const [x, y, z, s] of [[0, 0, 0, .32], [-.25, .04, 0, .26], [.22, .06, 0, .26], [0, .16, .12, .22], [0, .16, -.12, .22], [-.1, -.08, .15, .2], [.1, -.08, -.15, .2]])
    mesh(round, wool, x, y, z, s, s, s, body);
  const head = addGroup(THREE, body, 'Sheep head', .45, .12, 0);
  mesh(round, face, .05, 0, 0, .14, .16, .12, head);
  mesh(round, wool, 0, .14, 0, .12, .08, .12, head);
  for (const side of [-1, 1]) {
    mesh(round, face, -.02, .06, side * .14, .03, .08, .04, head).rotation.x = side * .9;
    mesh(round, matte(0xffffff), .14, .05, side * .06, .03, .03, .02, head);
  }
  return { sheep, body, head };
}

function createHorse(THREE, kit, parent) {
  const { mesh, matte, round, box } = kit;
  const horse = addGroup(THREE, parent, 'Pony');
  const coat = matte(0x9a5a32), mane = matte(0x3a2418), hoof = matte(0x2a2020);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.06, .05, .58, 6), coat, sx * .36, .29, sz * .13, 1, 1, 1, horse);
    mesh(new THREE.CylinderGeometry(.065, .065, .06, 6), hoof, sx * .36, .03, sz * .13, 1, 1, 1, horse);
  }
  mesh(round, coat, 0, .74, 0, .5, .24, .22, horse);
  const neck = addGroup(THREE, horse, 'Pony neck', .4, .82, 0);
  mesh(box, coat, .1, .2, 0, .18, .48, .17, neck).rotation.z = -.45;
  mesh(box, mane, .04, .26, 0, .07, .5, .19, neck).rotation.z = -.45;
  const head = addGroup(THREE, neck, 'Pony head', .24, .46, 0);
  mesh(round, coat, .1, 0, 0, .14, .12, .12, head);
  mesh(round, matte(0xb8784a), .26, -.05, 0, .1, .08, .1, head);
  for (const side of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.035, .1, 4), coat, .02, .13, side * .07, 1, 1, 1, head);
    mesh(round, matte(0x1c1820), .15, .04, side * .1, .025, .025, .02, head);
  }
  const tail = addGroup(THREE, horse, 'Pony tail', -.5, .82, 0);
  mesh(round, mane, -.08, -.18, 0, .07, .24, .07, tail);
  return { horse, neck, head, tail };
}

export function createFarmLife(THREE, scene, kit, set, sound) {
  const { mesh, matte, round, box } = kit;
  const items = [];
  const add = (id, object, hit, duration, key, apply) => {
    let progress = 0;
    const reaction = createTapReaction({ duration, apply(t) { progress = t; }, rest() { progress = 0; } });
    items.push({ id, object, hit, reaction, onTap() { reaction.trigger(); sound(key); }, apply: time => apply(progress, time) });
  };

  // The cow swishes its tail, turns its head to look and moos.
  const cowSpot = place(addGroup(THREE, scene, 'Cow spot'), FARM_SPOTS.cow);
  const cow = createCow(THREE, kit, cowSpot);
  cow.cow.rotation.y = -Math.PI / 2 + .5;
  cow.cow.scale.setScalar(.94);
  add('cow', cow.cow, createHitBox(THREE, cow.cow, { y: .7, radius: .9 }), 2.6, 'cowMoo', (t, time) => {
    cow.tail.rotation.x = .25 * Math.sin(time * 1.3) + .5 * pulse(t) * Math.sin(Math.PI * 4 * t);
    cow.head.rotation.y = .7 * pulse(span(t, [.05, .95]));
    cow.head.rotation.z = .15 * pulse(span(t, [.3, .7]));
  });

  // The pig rolls over in its mud and oinks.
  const sty = place(addGroup(THREE, scene, 'Pig sty'), FARM_SPOTS.pig);
  mesh(new THREE.CylinderGeometry(.62, .62, .03, 14), matte(0x7a5a3a), 0, .015, 0, 1, 1, 1, sty);
  const pig = createPig(THREE, kit, sty);
  pig.pig.rotation.y = -Math.PI / 2 + .4;
  add('pig', sty, createHitBox(THREE, sty, { y: .4, radius: .9 }), 2.4, 'pigOink', t => {
    const roll = smooth(span(t, [.1, .9]));
    pig.body.rotation.x = Math.PI * 2 * roll;
    pig.body.position.y = .4 + .08 * pulse(span(t, [.1, .9]));
  });

  // The hen pecks and the chicks run round her in a little ring.
  const yard = place(addGroup(THREE, scene, 'Hen yard'), FARM_SPOTS.chickens);
  mesh(new THREE.CylinderGeometry(.5, .55, .06, 10), matte(0xe8c860), 0, .03, 0, 1, 1, 1, yard);
  const hen = createHen(THREE, kit, yard, 0, 0, 1.3);
  const chicks = [0, 1, 2].map(i => createChick(THREE, kit, yard, i));
  const placeChicks = turn => chicks.forEach((chick, i) => {
    const a = turn + i * Math.PI * 2 / 3 + .5;
    chick.position.set(Math.cos(a) * .7, 0, Math.sin(a) * .7);
    chick.rotation.y = -a - Math.PI;
  });
  add('chickens', yard, createHitBox(THREE, yard, { y: .4, radius: .9 }), 2.4, 'henCluck', t => {
    hen.body.rotation.z = -.6 * (pulse(span(t, [.05, .3])) + pulse(span(t, [.35, .6])) + pulse(span(t, [.65, .9])));
    placeChicks(Math.PI * 2 * smooth(span(t, [.05, .95])));
  });

  // The duck family paddles once round the pond.
  const pondRing = addGroup(THREE, set.pond, 'Duck ring');
  const ducks = [createDuck(THREE, kit, pondRing, .85, 0, 1.3, 'Duck'), createDuck(THREE, kit, pondRing, .45, -.35, .9, 'Duckling 1'), createDuck(THREE, kit, pondRing, .12, -.45, .85, 'Duckling 2')];
  ducks.forEach(duck => { duck.rotation.y = Math.PI / 2; });
  add('ducks', pondRing, createHitBox(THREE, pondRing, { y: .3, radius: 1.3 }), 2.6, 'duckQuack', (t, time) => {
    pondRing.rotation.y = -Math.PI * 2 * smooth(span(t, [.05, .95])) + .1 * Math.sin(time * .4);
    ducks.forEach((duck, i) => { duck.position.y = .06 + .02 * Math.sin(time * 2 + i); });
  });

  // The rooster on the barn roof flaps its wings and crows.
  const rooster = createRooster(THREE, kit, set.barn.barn);
  add('rooster', rooster.rooster, createHitBox(THREE, rooster.rooster, { y: .7, radius: .9 }), 2.4, 'roosterCrow', t => {
    const flap = pulse(span(t, [0, .9]));
    rooster.wings.forEach((wing, i) => { wing.rotation.x = (i ? 1 : -1) * flap * (.6 + .4 * Math.sin(Math.PI * 6 * span(t, [0, .9]))); });
    rooster.rooster.rotation.z = .25 * pulse(span(t, [.2, .8]));
  });

  // The sheep hops and says "baa".
  const sheepSpot = place(addGroup(THREE, scene, 'Sheep spot'), FARM_SPOTS.sheep);
  const sheep = createSheep(THREE, kit, sheepSpot);
  sheep.sheep.rotation.y = -Math.PI / 2 - .4;
  sheep.sheep.scale.setScalar(1.2);
  add('sheep', sheep.sheep, createHitBox(THREE, sheep.sheep, { y: .6, radius: .8 }), 2.2, 'sheepBaa', (t, time) => {
    sheep.body.position.y = .7 + .3 * (pulse(span(t, [.05, .45])) + pulse(span(t, [.5, .9])));
    sheep.head.rotation.z = .05 * Math.sin(time * 1.1) + .3 * pulse(span(t, [0, 1]));
  });

  // The pony nods, swishes its tail and neighs.
  const paddock = place(addGroup(THREE, scene, 'Pony spot'), FARM_SPOTS.horse);
  const horse = createHorse(THREE, kit, paddock);
  horse.horse.rotation.y = Math.PI / 2 - .5;
  add('pony', horse.horse, createHitBox(THREE, horse.horse, { y: .8, radius: .9 }), 2.6, 'ponyNeigh', (t, time) => {
    horse.neck.rotation.z = .5 * pulse(span(t, [.05, .5])) - .25 * pulse(span(t, [.5, .95]));
    horse.head.rotation.z = -.3 * pulse(span(t, [.05, .5]));
    horse.tail.rotation.x = .2 * Math.sin(time * 1.2) + .6 * pulse(t) * Math.sin(Math.PI * 4 * t);
  });

  // The barn doors swing open and shut.
  add('barn', set.barn.barn, createHitBox(THREE, set.barn.barn, { y: 2.5, radius: 3.5 }), 2.6, 'barnDoor', t => {
    const open = smooth(span(t, [0, .35])) * (1 - smooth(span(t, [.65, 1])));
    set.barn.leaves.forEach((leaf, i) => { leaf.rotation.y = (i ? -1 : 1) * -1.5 * open; });
  });

  // The windmill's blades turn fast for a moment (and slowly all the time).
  add('windmill', set.windmill, createHitBox(THREE, set.windmill, { y: 4, radius: 3 }), 2.6, 'windmillWhirr', (t, time) => {
    set.blades.rotation.z = -(time * .4 + Math.PI * 4 * smooth(span(t, [0, 1])));
  });

  // The hay cart rocks and a puff of hay flies up.
  const cart = place(addGroup(THREE, scene, 'Hay cart'), FARM_SPOTS.cart);
  const body = addGroup(THREE, cart, 'Hay cart body', 0, 0, 0);
  mesh(box, matte(0xa86a3a), 0, .75, 0, 2.2, .14, 1.2, body);
  for (const side of [-1, 1]) mesh(box, matte(0x8a5a32), 0, 1, side * .6, 2.2, .4, .08, body);
  mesh(new THREE.SphereGeometry(1, 10, 6), matte(0xe8c860), 0, 1, 0, 1, .55, .55, body);
  for (const side of [-1, 1]) {
    mesh(new THREE.TorusGeometry(.45, .07, 4, 12), matte(0x6a4a2a), 0, .45, side * .68, 1, 1, 1, cart);
    mesh(new THREE.CylinderGeometry(.08, .08, .1, 8), matte(0x6a4a2a), 0, .45, side * .68, 1, 1, 1, cart).rotation.x = Math.PI / 2;
  }
  mesh(box, matte(0x8a5a32), 1.6, .65, 0, 1.2, .08, .08, cart);
  const strawBits = new THREE.MeshLambertMaterial({ color: 0xf2d878, flatShading: true });
  const bits = Array.from({ length: 8 }, (_, i) => {
    const bit = mesh(box, strawBits, 0, 1.4, 0, .25, .03, .05, cart);
    bit.name = `Hay bit ${i + 1}`;
    bit.visible = false;
    return bit;
  });
  add('cart', cart, createHitBox(THREE, cart, { y: .9, radius: 1.5 }), 2.2, 'cartRock', t => {
    body.rotation.x = .12 * Math.sin(Math.PI * 3 * span(t, [0, 1])) * (1 - span(t, [0, 1]));
    bits.forEach((bit, i) => {
      const p = span(t, [.05 + i * .03, .9]);
      bit.visible = t > 0 && p > 0 && p < 1;
      const a = i * .8;
      bit.position.set(Math.cos(a) * .9 * p, 1.4 + 1.2 * Math.sin(Math.PI * p), Math.sin(a) * .7 * p);
      bit.rotation.set(p * 5, i, p * 3);
    });
  });

  // The sunflowers turn their faces up towards the sun and back.
  const bed = place(addGroup(THREE, scene, 'Sunflowers'), FARM_SPOTS.sunflowers);
  const faces = [[-.6, 1.7], [0, 2], [.6, 1.6], [.25, 1.3]].map(([x, h], i) => {
    mesh(new THREE.CylinderGeometry(.04, .05, h, 5), matte(0x5aa040), x, h / 2, (i % 2) * .2, 1, 1, 1, bed);
    mesh(new THREE.SphereGeometry(.12, 5, 3), matte(0x5aa040), x + .1, h * .5, (i % 2) * .2, 1.4, .4, 1, bed);
    const face = addGroup(THREE, bed, `Sunflower ${i + 1}`, x, h, (i % 2) * .2 + .05);
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2;
      mesh(round, matte(0xffd030), Math.cos(a) * .2, Math.sin(a) * .2, 0, .1, .06, .03, face).rotation.z = a;
    }
    mesh(new THREE.CylinderGeometry(.14, .14, .06, 10), matte(0x6a3a1a), 0, 0, .02, 1, 1, 1, face).rotation.x = Math.PI / 2;
    return face;
  });
  add('sunflowers', bed, createHitBox(THREE, bed, { y: 1.5, radius: 1.1 }), 2.4, 'sunflowerTurn', (t, time) => {
    faces.forEach((face, i) => {
      face.rotation.x = -.6 * pulse(span(t, [i * .05, .8 + i * .05])) + .05 * Math.sin(time * .9 + i);
      face.rotation.z = .2 * pulse(span(t, [i * .05, .8 + i * .05]));
    });
  });

  // A big pumpkin that bounces.
  const pumpkin = place(addGroup(THREE, scene, 'Pumpkin'), FARM_SPOTS.pumpkin);
  const bounce = addGroup(THREE, pumpkin, 'Pumpkin body');
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2;
    mesh(round, matte(k % 2 ? 0xf08a2a : 0xe87a20), Math.cos(a) * .18, .32, Math.sin(a) * .18, .3, .3, .3, bounce);
  }
  mesh(new THREE.CylinderGeometry(.04, .06, .18, 5), matte(0x5a7a30), 0, .66, 0, 1, 1, 1, bounce);
  mesh(new THREE.SphereGeometry(.14, 5, 3), matte(0x5aa040), .18, .6, 0, 1, .3, .7, bounce);
  add('pumpkin', pumpkin, createHitBox(THREE, pumpkin, { y: .35, radius: .7 }), 2, 'pumpkinBounce', t => {
    const hop = pulse(span(t, [.05, .45])) + .45 * pulse(span(t, [.5, .8]));
    bounce.position.y = .55 * hop;
    const squash = pulse(span(t, [.42, .52])) + pulse(span(t, [.78, .86])) * .6;
    bounce.scale.set(1 + .15 * squash, 1 - .2 * squash, 1 + .15 * squash);
  });

  let time = 0;
  placeChicks(0);
  return {
    targets: items.map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
    rooster,
    update(dt) {
      time += dt;
      for (const item of items) { item.reaction.update(dt); item.apply(time); }
    },
    reset() { time = 0; for (const item of items) item.reaction.reset(); for (const item of items) item.apply(0); },
  };
}
