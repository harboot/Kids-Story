import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { CANDY_SPOTS, RIVER, addCottonCloud, addLollipop } from './candy-set.js';
import { addGummyBear } from './candy-letters.js';
import { place } from './layout.js';

// Candy Land's sweet folk and the other things that answer a tap in scene 6: three
// gummy bears, a gingerbread friend, wobbly jellies, the layered cake house, giant
// lollipops, cupcakes, the biscuit boat on the chocolate river and a cotton candy
// cloud. Figures are at least 1.4 units in their largest size (AGENTS.md) and
// smaller than the kid.

/** The biscuit boat with a lollipop mast and a pink sail; the kid and the robot ride it in. */
export function createBoat(THREE, kit, parent) {
  const { mesh, matte, round, box } = kit;
  const boat = addGroup(THREE, parent, 'Biscuit boat');
  const hull = addGroup(THREE, boat, 'Boat hull', 0, 0, 0);
  const biscuit = matte(0xd8a060);
  mesh(box, biscuit, 0, -.12, 0, 2.6, .36, 1.2, hull);
  for (const side of [-1, 1]) mesh(new THREE.CylinderGeometry(.6, .6, .36, 10, 1, false, 0, Math.PI), biscuit, side * 1.3, -.12, 0, 1, 1, 1, hull).rotation.y = side < 0 ? Math.PI : 0;
  for (let k = 0; k < 8; k++) mesh(round, matte(0xfaf0e0), -1.1 + k * .32, .08, .62, .05, .05, .03, hull);
  mesh(box, matte(0xff9ac8), 0, .07, 0, 2.5, .04, 1.05, hull);
  mesh(new THREE.CylinderGeometry(.04, .04, 1.8, 5), matte(0xfaf6f0), -.7, .95, -.4, 1, 1, 1, hull);
  const sail = addGroup(THREE, hull, 'Boat sail', -.7, 1.1, -.4);
  mesh(new THREE.ConeGeometry(.55, 1.3, 3), matte(0xff6ab0), .35, 0, 0, 1, 1, .1, sail);
  mesh(round, matte(0xffd23a), -.7, 1.9, -.4, .14, .14, .14, hull);
  return { boat, hull, sail };
}

export function createCandyLife(THREE, scene, kit, set, sound) {
  const { mesh, matte, round, box } = kit;
  const items = [];
  const add = (id, object, hit, duration, key, apply) => {
    let progress = 0;
    const reaction = createTapReaction({ duration, apply(t) { progress = t; }, rest() { progress = 0; } });
    items.push({ id, object, hit, reaction, onTap() { reaction.trigger(); sound(key); }, apply: time => apply(progress, time) });
  };

  // Three gummy bears in a row hop one after another.
  const row = place(addGroup(THREE, scene, 'Gummy bears'), CANDY_SPOTS.gummies);
  const bears = [0xff4a4a, 0xffc83a, 0x5ad85a].map((color, i) => addGummyBear(THREE, kit, row, `Gummy bear ${i + 1}`, color, (i - 1) * .55, 0, (i % 2) * .15));
  row.scale.setScalar(.85);
  add('gummies', row, createHitBox(THREE, row, { y: .5, radius: 1 }), 2.4, 'gummyHop', (t, time) => {
    bears.forEach((bear, i) => {
      const hop = pulse(span(t, [i * .12, .6 + i * .12]));
      bear.position.y = .7 * hop;
      bear.scale.set(1 + .1 * Math.sin(time * 2 + i) * .3, 1 + .15 * hop, 1);
      bear.rotation.y = Math.PI * 2 * smooth(span(t, [i * .12, .6 + i * .12]));
    });
  });

  // The gingerbread friend waves and spins round.
  const gingerSpot = place(addGroup(THREE, scene, 'Gingerbread friend'), CANDY_SPOTS.ginger);
  const ginger = addGroup(THREE, gingerSpot, 'Gingerbread body');
  const dough = matte(0xb8702e), icing = matte(0xffffff);
  mesh(new THREE.CylinderGeometry(.42, .42, .18, 12), dough, 0, 1.2, 0, 1, 1, 1, ginger).rotation.x = Math.PI / 2;
  mesh(box, dough, 0, .66, 0, .5, .6, .18, ginger);
  for (const side of [-1, 1]) {
    mesh(box, dough, side * .14, .2, 0, .2, .5, .18, ginger).rotation.z = side * .15;
    mesh(round, icing, side * .14, 1.25, .1, .05, .05, .02, ginger);
  }
  for (const y of [.8, .6]) mesh(round, matte(0xff4a6a), 0, y, .1, .06, .06, .03, ginger);
  mesh(new THREE.TorusGeometry(.15, .025, 3, 8, Math.PI), icing, 0, 1.12, .1, 1, 1, 1, ginger).rotation.z = Math.PI;
  const arms = [-1, 1].map(side => {
    const arm = addGroup(THREE, ginger, side < 0 ? 'Gingerbread left arm' : 'Gingerbread right arm', side * .25, .85, 0);
    mesh(box, dough, side * .25, 0, 0, .5, .18, .18, arm);
    mesh(box, icing, side * .4, 0, .1, .03, .16, .02, arm);
    return arm;
  });
  ginger.scale.setScalar(.9);
  add('ginger', ginger, createHitBox(THREE, gingerSpot, { y: .75, radius: .8 }), 2.4, 'gingerWave', (t, time) => {
    const wave = pulse(span(t, [0, .55]));
    arms[1].rotation.z = .1 * Math.sin(time * .9) + 1.1 * wave * (1 + .25 * Math.sin(Math.PI * 8 * span(t, [0, .55])));
    arms[0].rotation.z = -.1 * Math.sin(time * .9);
    ginger.rotation.y = Math.PI * 2 * smooth(span(t, [.42, 1]));
    ginger.position.y = .3 * pulse(span(t, [.42, 1]));
  });

  // Three jellies on a plate wobble.
  const plate = place(addGroup(THREE, scene, 'Jelly plate'), CANDY_SPOTS.jello);
  mesh(new THREE.CylinderGeometry(1.4, 1.2, .12, 16), matte(0xffffff), 0, .06, 0, 1, 1, 1, plate);
  const jellies = [[0xff3a5a, -.6, .1, 1], [0x5ad85a, .55, -.2, .85], [0xffc83a, .05, .55, .7]].map(([color, x, z, s], i) => {
    const jelly = addGroup(THREE, plate, `Jelly ${i + 1}`, x, .12, z);
    const skin = new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.3), flatShading: true, transparent: true, opacity: .88 });
    mesh(new THREE.CylinderGeometry(.35 * s, .5 * s, .8 * s, 10), skin, 0, .4 * s, 0, 1, 1, 1, jelly);
    mesh(new THREE.CylinderGeometry(.25 * s, .35 * s, .2 * s, 10), skin, 0, .9 * s, 0, 1, 1, 1, jelly);
    mesh(round, matte(0xe8143a), 0, 1.08 * s, 0, .1, .1, .1, jelly);
    return jelly;
  });
  add('jello', plate, createHitBox(THREE, plate, { y: .6, radius: 1.3 }), 2.4, 'jelloWobble', (t, time) => {
    jellies.forEach((jelly, i) => {
      const k = pulse(span(t, [i * .08, .9])) * Math.sin(Math.PI * 7 * t + i);
      const idle = .03 * Math.sin(time * 2.2 + i * 2);
      jelly.scale.set(1 + .2 * k + idle, 1 - .22 * k - idle, 1 + .2 * k + idle);
      jelly.rotation.z = .12 * k;
    });
  });

  // The cake house: three tiers, a door, windows, candles that light and a cherry that hops.
  const cake = place(addGroup(THREE, scene, 'Cake house'), CANDY_SPOTS.cake);
  for (const [r, h, y, color, drip] of [[3, 1.8, 0, 0xffb8d8, 0xfffaf4], [2.2, 1.5, 1.8, 0xfff4e0, 0xff8ab8], [1.4, 1.2, 3.3, 0x8a4a2a, 0xfffaf4]]) {
    mesh(new THREE.CylinderGeometry(r, r, h, 18), matte(color), 0, y + h / 2, 0, 1, 1, 1, cake);
    mesh(new THREE.TorusGeometry(r, .14, 4, 18), matte(drip), 0, y + h, 0, 1, 1, 1, cake).rotation.x = Math.PI / 2;
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2;
      mesh(round, matte(drip), Math.sin(a) * r, y + h - .2, Math.cos(a) * r, .14, .25, .14, cake);
    }
  }
  mesh(box, matte(0x8a4a2a), 0, .65, 3, 1, 1.3, .1, cake);
  mesh(round, matte(0xffd23a), .3, .65, 3.06, .07, .07, .04, cake);
  const windowGlow = new THREE.MeshLambertMaterial({ color: 0xfff0b0, emissive: 0x6a5020, flatShading: true });
  for (const [a, y, r] of [[-.6, 1, 3], [.6, 1, 3], [-.35, 2.55, 2.2], [.35, 2.55, 2.2]])
    mesh(new THREE.CylinderGeometry(.28, .28, .06, 10), windowGlow, Math.sin(a) * r, y, Math.cos(a) * r, 1, 1, 1, cake).rotation.set(Math.PI / 2, 0, -a);
  const flames = [];
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * Math.PI * 2 + .3;
    const x = Math.sin(a) * .85, z = Math.cos(a) * .85;
    mesh(new THREE.CylinderGeometry(.07, .07, .6, 6), matte(k % 2 ? 0x5ab8ff : 0xff6ab0), x, 4.8, z, 1, 1, 1, cake);
    const flame = mesh(new THREE.ConeGeometry(.08, .22, 5), new THREE.MeshBasicMaterial({ color: 0xffc83a }), x, 5.22, z, 1, 1, 1, cake);
    flame.name = `Cake candle flame ${k + 1}`;
    flames.push(flame);
  }
  const cherry = addGroup(THREE, cake, 'Cake cherry', 0, 4.5, 0);
  mesh(round, matte(0xe8143a), 0, .3, 0, .35, .33, .35, cherry);
  mesh(new THREE.CylinderGeometry(.03, .03, .5, 4), matte(0x3a8a2a), .1, .8, 0, 1, 1, 1, cherry).rotation.z = -.3;
  const glowIdle = windowGlow.emissive.clone(), glowBright = new THREE.Color(0xffd060);
  add('cake', cake, createHitBox(THREE, cake, { y: 2.5, radius: 3 }), 2.6, 'cakeCandles', t => {
    const lit = t > 0 && t < .92;
    flames.forEach((flame, i) => { flame.visible = lit && t > i * .06; flame.scale.setScalar(lit ? 1 + .3 * Math.sin(Math.PI * 10 * t + i) : 1); });
    cherry.position.y = 4.5 + 1.2 * pulse(span(t, [.25, .85]));
    cherry.rotation.y = Math.PI * 2 * smooth(span(t, [.25, .85]));
    windowGlow.emissive.copy(glowIdle).lerp(glowBright, pulse(t));
  });

  // A bunch of giant lollipops spins like pinwheels.
  const bunch = place(addGroup(THREE, scene, 'Giant lollipops'), CANDY_SPOTS.lollipops);
  const pops = [[-.7, 0, 1, [0xff5a9a, 0xfff0f8]], [.1, -.3, 1.25, [0x5ab8ff, 0xffffff]], [.8, .1, .9, [0xffd23a, 0xff6a3a]]]
    .map(([x, z, s, colors], i) => { const pop = addLollipop(THREE, kit, bunch, x, 0, z, s, colors); pop.name = `Giant lollipop ${i + 1}`; return pop; });
  add('lollipops', bunch, createHitBox(THREE, bunch, { y: 1.8, radius: 1.4 }), 2.2, 'lollipopsSpin', t => {
    pops.forEach((pop, i) => { pop.rotation.z = (i % 2 ? -1 : 1) * Math.PI * 2 * smooth(span(t, [i * .1, .8 + i * .1])); });
  });

  // Three cupcakes pop their cherries up.
  const tray = place(addGroup(THREE, scene, 'Cupcakes'), CANDY_SPOTS.cupcakes);
  const tops = [[-.55, .1, 0xff9ac8], [.05, -.25, 0xb8e8ff], [.6, .15, 0xfff0a8]].map(([x, z, frosting], i) => {
    mesh(new THREE.CylinderGeometry(.32, .24, .4, 10), matte([0x5ab8ff, 0xff6ab0, 0x6ad86a][i]), x, .2, z, 1, 1, 1, tray);
    mesh(new THREE.ConeGeometry(.36, .45, 10), matte(frosting), x, .6, z, 1, 1, 1, tray);
    const top = mesh(round, matte(0xe8143a), x, .9, z, .1, .1, .1, tray);
    top.name = `Cupcake cherry ${i + 1}`;
    return top;
  });
  add('cupcakes', tray, createHitBox(THREE, tray, { y: .5, radius: 1 }), 2, 'cupcakePop', t => {
    tops.forEach((top, i) => { top.position.y = .9 + .8 * pulse(span(t, [i * .12, .55 + i * .12])); });
  });

  // The biscuit boat at the dock: it rocks on the chocolate and its sail flutters.
  const boatSpot = addGroup(THREE, scene, 'Boat spot', CANDY_SPOTS.dock.x, RIVER.surface + .2, RIVER.z);
  const boat = createBoat(THREE, kit, boatSpot);
  add('boat', boat.boat, createHitBox(THREE, boat.boat, { y: .4, radius: 1.5 }), 2.4, 'boatSplash', (t, time) => {
    boat.hull.rotation.x = .04 * Math.sin(time * 1.3) + .12 * pulse(t) * Math.sin(Math.PI * 4 * t);
    boat.hull.position.y = .03 * Math.sin(time * 1.7) + .15 * pulse(span(t, [0, .4]));
    boat.sail.rotation.y = .15 * Math.sin(time * 1.1) + .4 * pulse(t) * Math.sin(Math.PI * 6 * t);
  });

  // The cotton candy cloud rains coloured sprinkles.
  const cloud = addGroup(THREE, scene, 'Sprinkle cloud', CANDY_SPOTS.cloud.x, CANDY_SPOTS.cloud.y, CANDY_SPOTS.cloud.z);
  addCottonCloud(THREE, kit, cloud, 0, 0, 0, 3, 0xffa8d8);
  const sprinkleColors = [0xff4a6a, 0xffd23a, 0x5ab8ff, 0x6ae06a, 0xffffff].map(color => matte(color));
  const sprinkles = Array.from({ length: 24 }, (_, i) => {
    const bit = mesh(box, sprinkleColors[i % 5], (Math.sin(i * 2.7) * 2.6), -2, Math.cos(i * 1.9) * 1.4, .18, .5, .18, cloud);
    bit.name = `Sprinkle ${i + 1}`;
    bit.visible = false;
    return bit;
  });
  add('cloud', cloud, createHitBox(THREE, cloud, { radius: 5 }), 2.6, 'cloudSprinkle', t => {
    cloud.scale.set(1 + .06 * pulse(t), 1 - .05 * pulse(t), 1);
    sprinkles.forEach((bit, i) => {
      const fall = span(t, [(i % 8) * .06, .55 + (i % 8) * .06]);
      bit.visible = fall > 0 && fall < 1;
      bit.position.y = -1.5 - 9 * fall;
      bit.rotation.z = i + fall * 6;
    });
  });

  let time = 0;
  return {
    targets: items.map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
    boat,
    update(dt) {
      time += dt;
      for (const item of items) { item.reaction.update(dt); item.apply(time); }
    },
    reset() { time = 0; for (const item of items) item.reaction.reset(); for (const item of items) item.apply(0); },
  };
}
