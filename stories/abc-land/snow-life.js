import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { SNOW_SPOTS, addPenguin, addSnowPine } from './snow-set.js';
import { place } from './layout.js';
import { createRandom } from './moon-base.js';

// The snowy village's animals and other things that answer a tap in scene 4: lots of
// penguins (user, 2026-12-18): a waddling row of three, one belly-sliding across the
// frozen pond and a parent with two fluffy chicks; a reindeer, a fox, a snow hare,
// little birds on the fence, the snowman, the cabin, a snowy pine, the sled and the
// frozen pond. Animals are at least 1.4 units in their largest size (AGENTS.md) and
// smaller than the kid; a group of penguins counts as one.

function createReindeer(THREE, kit, parent) {
  const { mesh, matte, round, box } = kit;
  const deer = addGroup(THREE, parent, 'Reindeer');
  const coat = matte(0x8a5e3e), pale = matte(0xe8dcc8), antler = matte(0xd8c8a8);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(.05, .04, .55, 6), coat, sx * .32, .27, sz * .12, 1, 1, 1, deer);
  mesh(round, coat, 0, .72, 0, .45, .22, .2, deer);
  mesh(round, pale, -.05, .62, 0, .3, .12, .16, deer);
  const head = addGroup(THREE, deer, 'Reindeer head', .4, .9, 0);
  mesh(box, coat, .06, .12, 0, .14, .32, .14, head).rotation.z = -.4;
  mesh(round, coat, .2, .3, 0, .13, .11, .1, head);
  mesh(round, matte(0x2a2020), .32, .26, 0, .04, .04, .04, head);
  for (const side of [-1, 1]) {
    mesh(round, matte(0x1c1820), .24, .34, side * .08, .02, .02, .02, head);
    const horns = addGroup(THREE, head, `Reindeer antler ${side < 0 ? 'left' : 'right'}`, .14, .4, side * .06);
    mesh(new THREE.CylinderGeometry(.018, .022, .32, 4), antler, 0, .15, side * .04, 1, 1, 1, horns).rotation.x = side * -.35;
    mesh(new THREE.CylinderGeometry(.014, .016, .16, 4), antler, .06, .2, side * .06, 1, 1, 1, horns).rotation.z = -.7;
    mesh(new THREE.CylinderGeometry(.014, .016, .14, 4), antler, -.05, .25, side * .08, 1, 1, 1, horns).rotation.z = .7;
  }
  mesh(round, pale, -.45, .78, 0, .06, .08, .06, deer);
  return { deer, head };
}

function createFox(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const fox = addGroup(THREE, parent, 'Fox');
  const orange = matte(0xe86a28), white = matte(0xf6f2ea), dark = matte(0x2a2020);
  const body = addGroup(THREE, fox, 'Fox body', 0, 0, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(.035, .03, .28, 5), dark, sx * .2, .14, sz * .08, 1, 1, 1, body);
  mesh(round, orange, 0, .38, 0, .3, .15, .13, body);
  mesh(round, white, .05, .32, 0, .2, .08, .1, body);
  mesh(round, orange, .32, .5, 0, .13, .12, .12, body);
  mesh(new THREE.ConeGeometry(.06, .16, 5), white, .46, .46, 0, 1, 1, 1, body).rotation.z = -Math.PI / 2;
  mesh(round, dark, .54, .46, 0, .025, .025, .025, body);
  for (const side of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.05, .13, 4), orange, .3, .66, side * .06, 1, 1, 1, body);
    mesh(round, dark, .41, .53, side * .06, .02, .02, .015, body);
  }
  const tail = addGroup(THREE, body, 'Fox tail', -.28, .4, 0);
  mesh(round, orange, -.2, .05, 0, .26, .1, .1, tail).rotation.z = -.3;
  mesh(round, white, -.45, .13, 0, .08, .07, .07, tail);
  return { fox, body, tail };
}

function createHare(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const hare = addGroup(THREE, parent, 'Snow hare');
  const white = matte(0xfafafa), pink = matte(0xf2b0c0);
  const body = addGroup(THREE, hare, 'Hare body', 0, 0, 0);
  mesh(round, white, 0, .3, 0, .28, .26, .22, body);
  mesh(round, white, .22, .55, 0, .17, .16, .15, body);
  mesh(round, white, -.27, .32, 0, .08, .08, .08, body);
  for (const side of [-1, 1]) mesh(round, matte(0x1c1820), .34, .6, side * .08, .025, .025, .02, body);
  mesh(round, pink, .38, .54, 0, .025, .02, .02, body);
  const ears = [-1, 1].map(side => {
    const ear = addGroup(THREE, body, `Hare ear ${side < 0 ? 'left' : 'right'}`, .18, .68, side * .06);
    mesh(round, white, 0, .26, 0, .05, .28, .04, ear);
    mesh(round, pink, .02, .26, 0, .03, .2, .02, ear);
    return ear;
  });
  return { hare, body, ears };
}

function createBird(THREE, kit, parent, i) {
  const { mesh, matte, round } = kit;
  const bird = addGroup(THREE, parent, `Fence bird ${i + 1}`);
  mesh(round, matte(i === 1 ? 0x3a7ef0 : 0xe0403a), 0, .12, 0, .13, .11, .1, bird);
  mesh(round, matte(i === 1 ? 0x3a7ef0 : 0xe0403a), .1, .22, 0, .08, .08, .08, bird);
  mesh(round, matte(0xf6f2ea), .06, .09, 0, .08, .06, .07, bird);
  mesh(new THREE.ConeGeometry(.025, .07, 4), matte(0xe8a030), .19, .21, 0, 1, 1, 1, bird).rotation.z = -Math.PI / 2;
  mesh(round, matte(0x2a2a30), -.14, .14, 0, .07, .03, .04, bird);
  return bird;
}

export function createSnowLife(THREE, scene, kit, set, sound) {
  const { mesh, matte, round, box } = kit;
  const items = [];
  const add = (id, object, hit, duration, key, apply) => {
    let progress = 0;
    const reaction = createTapReaction({ duration, apply(t) { progress = t; }, rest() { progress = 0; } });
    items.push({ id, object, hit, reaction, onTap() { reaction.trigger(); sound(key); }, apply: time => apply(progress, time) });
  };

  // A row of three penguins waddles in place and flaps, one after another.
  const row = place(addGroup(THREE, scene, 'Penguin row'), SNOW_SPOTS.penguins);
  const three = [-.5, 0, .5].map((x, i) => addPenguin(THREE, kit, row, x, (i % 2) * .15, .82 - Math.abs(x) * .1, { name: `Row penguin ${i + 1}` }));
  add('penguins', row, createHitBox(THREE, row, { y: .5, radius: 1 }), 2.6, 'penguinsWaddle', (t, time) => {
    three.forEach((p, i) => {
      const k = pulse(span(t, [i * .12, .7 + i * .12]));
      p.body.rotation.z = .22 * k * Math.sin(Math.PI * 4 * span(t, [i * .12, .7 + i * .12])) + .03 * Math.sin(time * 1.4 + i);
      p.body.position.y = .12 * k * Math.abs(Math.sin(Math.PI * 4 * span(t, [i * .12, .7 + i * .12])));
      p.flippers.forEach((f, side) => { f.rotation.z = (side ? -1 : 1) * .9 * k; });
    });
  });

  // A penguin slides across the frozen pond on its belly and waddles back.
  const slider = addGroup(THREE, set.pond, 'Penguin slider');
  const belly = addPenguin(THREE, kit, slider, 0, 0, 1.3, { name: 'Sliding penguin' });
  belly.penguin.rotation.y = Math.PI / 2;
  add('penguin-slide', slider, createHitBox(THREE, slider, { y: .4, radius: .9 }), 2.6, 'penguinSlide', t => {
    const lie = smooth(span(t, [0, .15])) * (1 - smooth(span(t, [.85, 1])));
    belly.body.rotation.x = 1.3 * lie;
    belly.body.position.y = .25 * lie;
    slider.position.x = 1.8 * Math.sin(Math.PI * smooth(span(t, [.1, .9])));
    belly.flippers.forEach((f, side) => { f.rotation.z = (side ? -1 : 1) * .6 * lie; });
  });

  // A parent penguin flaps while its two fluffy chicks hop.
  const family = place(addGroup(THREE, scene, 'Penguin family'), SNOW_SPOTS.chicks);
  const parentPenguin = addPenguin(THREE, kit, family, -.3, 0, 1.05, { name: 'Parent penguin' });
  const chicks = [.25, .62].map((x, i) => {
    const chick = addGroup(THREE, family, `Penguin chick ${i + 1}`, x, 0, .15);
    mesh(round, matte(0x9aa0aa), 0, .2, 0, .16, .2, .15, chick);
    mesh(round, matte(0xf2f2ee), 0, .32, .1, .08, .07, .05, chick);
    for (const side of [-1, 1]) mesh(round, matte(0x101018), side * .04, .34, .13, .02, .02, .01, chick);
    mesh(new THREE.ConeGeometry(.025, .06, 4), matte(0x2a2a30), 0, .3, .16, 1, 1, 1, chick).rotation.x = Math.PI / 2;
    return chick;
  });
  add('penguin-chicks', family, createHitBox(THREE, family, { y: .5, radius: 1 }), 2.4, 'chicksPeep', (t, time) => {
    parentPenguin.flippers.forEach((f, side) => { f.rotation.z = (side ? -1 : 1) * 1.1 * pulse(span(t, [0, .8])); });
    parentPenguin.body.rotation.z = .03 * Math.sin(time * 1.1);
    chicks.forEach((chick, i) => { chick.position.y = .3 * (pulse(span(t, [.1 + i * .1, .45 + i * .1])) + pulse(span(t, [.5 + i * .1, .85 + i * .1]))); });
  });

  // The reindeer tosses its head and stamps.
  const deerSpot = place(addGroup(THREE, scene, 'Reindeer spot'), SNOW_SPOTS.reindeer);
  const deer = createReindeer(THREE, kit, deerSpot);
  deer.deer.rotation.y = -Math.PI / 2 + .5;
  deer.deer.scale.setScalar(.92);
  add('reindeer', deer.deer, createHitBox(THREE, deer.deer, { y: .8, radius: .9 }), 2.6, 'reindeerSnort', (t, time) => {
    deer.head.rotation.x = .35 * Math.sin(Math.PI * 4 * span(t, [.1, .8])) * pulse(span(t, [.1, .8])) + .03 * Math.sin(time * .9);
    deer.head.rotation.z = .2 * pulse(span(t, [.05, .5]));
    deer.deer.position.y = .05 * pulse(span(t, [.75, .9]));
  });

  // The fox leaps and dives head first into the snow, then pops up again.
  const foxSpot = place(addGroup(THREE, scene, 'Fox spot'), SNOW_SPOTS.fox);
  const fox = createFox(THREE, kit, foxSpot);
  fox.fox.rotation.y = -Math.PI / 2 + .6;
  fox.fox.scale.setScalar(1.28);
  add('fox', fox.fox, createHitBox(THREE, fox.fox, { y: .5, radius: .8 }), 2.6, 'foxPounce', (t, time) => {
    const leap = span(t, [.05, .5]), dive = smooth(span(t, [.35, .5])) * (1 - smooth(span(t, [.7, .95])));
    fox.body.position.set(.4 * smooth(leap), .5 * pulse(leap) - .45 * dive, 0);
    fox.body.rotation.z = -1.1 * dive;
    fox.tail.rotation.z = .15 * Math.sin(time * 1.6) + .5 * dive;
  });

  // The snow hare sits up, twitches its ears and hops.
  const hareSpot = place(addGroup(THREE, scene, 'Hare spot'), SNOW_SPOTS.hare);
  const hare = createHare(THREE, kit, hareSpot);
  hare.hare.rotation.y = -Math.PI / 2 - .5;
  hare.hare.scale.setScalar(1.24);
  add('hare', hare.hare, createHitBox(THREE, hare.hare, { y: .5, radius: .8 }), 2.2, 'hareHop', (t, time) => {
    hare.body.rotation.z = .5 * pulse(span(t, [0, .45]));
    hare.ears.forEach((ear, i) => { ear.rotation.x = (i ? 1 : -1) * (.1 + .3 * pulse(span(t, [.15 + i * .1, .4 + i * .1]))) + .03 * Math.sin(time * 2 + i); });
    hare.body.position.y = .3 * pulse(span(t, [.5, .75])) + .2 * pulse(span(t, [.78, .95]));
  });

  // Three little birds on the fence fly up in a ring and land again.
  const perch = place(addGroup(THREE, scene, 'Fence birds'), SNOW_SPOTS.birds);
  perch.position.y = 1.05;
  const birds = [-.5, 0, .5].map((x, i) => {
    const bird = createBird(THREE, kit, perch, i);
    bird.scale.setScalar(1.5);
    bird.position.x = x;
    return bird;
  });
  add('birds', perch, createHitBox(THREE, perch, { y: .3, radius: .9 }), 2.6, 'birdsChirp', t => {
    const fly = pulse(span(t, [.05, .95]));
    birds.forEach((bird, i) => {
      const a = Math.PI * 2 * smooth(span(t, [.05, .95])) + i * 2.1;
      bird.position.set((i - 1) * .5 * (1 - fly) + Math.cos(a) * .9 * fly, 1.2 * fly + .1 * Math.sin(a * 2) * fly, Math.sin(a) * .9 * fly);
    });
  });

  // The snowman lifts its hat and wiggles its carrot nose.
  const snowman = place(addGroup(THREE, scene, 'Snowman'), SNOW_SPOTS.snowman);
  const white = matte(0xf8fafd), coal = matte(0x22222a);
  mesh(round, white, 0, .5, 0, .55, .5, .55, snowman);
  mesh(round, white, 0, 1.25, 0, .4, .38, .4, snowman);
  for (const y of [1.15, 1.32]) mesh(round, coal, 0, y, .4, .05, .05, .04, snowman);
  mesh(box, matte(0xd8483c), 0, 1.6, 0, .62, .12, .62, snowman);
  const head = addGroup(THREE, snowman, 'Snowman head', 0, 1.92, 0);
  mesh(round, white, 0, 0, 0, .3, .3, .3, head);
  for (const x of [-.1, .1]) mesh(round, coal, x, .08, .27, .04, .04, .03, head);
  const nose = mesh(new THREE.ConeGeometry(.05, .26, 6), matte(0xf07a2e), 0, 0, .38, 1, 1, 1, head);
  nose.rotation.x = Math.PI / 2;
  nose.name = 'Snowman nose';
  const hat = addGroup(THREE, head, 'Snowman hat', 0, .25, 0);
  mesh(new THREE.CylinderGeometry(.32, .32, .04, 12), coal, 0, 0, 0, 1, 1, 1, hat);
  mesh(new THREE.CylinderGeometry(.2, .2, .36, 12), coal, 0, .2, 0, 1, 1, 1, hat);
  for (const side of [-1, 1]) {
    const stick = mesh(new THREE.CylinderGeometry(.025, .02, .7, 4), matte(0x6a4430), side * .6, 1.35, 0, 1, 1, 1, snowman);
    stick.rotation.z = side * -1;
  }
  add('snowman', snowman, createHitBox(THREE, snowman, { y: 1.1, radius: .9 }), 2.4, 'snowmanHat', (t, time) => {
    hat.position.y = .25 + .45 * pulse(span(t, [.05, .8]));
    hat.rotation.z = .3 * pulse(span(t, [.1, .7]));
    nose.rotation.y = .25 * Math.sin(Math.PI * 6 * span(t, [.2, .9])) * pulse(span(t, [.2, .9]));
    head.rotation.y = .04 * Math.sin(time * .8);
  });

  // The cabin: the windows glow brighter and the chimney puffs.
  const glowIdle = set.windowGlow.emissive.clone(), glowBright = new THREE.Color(0xffc040);
  add('cabin', set.cabin, createHitBox(THREE, set.cabin, { y: 2, radius: 3.2 }), 2.4, 'cabinGlow', (t, time) => {
    set.windowGlow.emissive.copy(glowIdle).lerp(glowBright, pulse(t));
    set.puffs.forEach((puff, i) => {
      const p = (time * .25 + i / set.puffs.length) % 1;
      puff.position.set(1.4 + .5 * p, 5.5 + 2.2 * p, -.6);
      puff.scale.setScalar((.25 + .5 * p) * (1 + .6 * pulse(t)));
    });
    set.smoke.opacity = .55 + .3 * pulse(t);
  });

  // A snowy pine drops snow from its branches.
  const pine = place(addGroup(THREE, scene, 'Shaking pine'), SNOW_SPOTS.pine);
  addSnowPine(THREE, kit, pine, 0, 0, 1.2, createRandom(61), 0);
  const fall = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const clumps = Array.from({ length: 8 }, (_, i) => {
    const clump = mesh(round, fall, 0, 0, 0, .16, .12, .16, pine);
    clump.name = `Falling snow ${i + 1}`;
    clump.visible = false;
    return clump;
  });
  add('pine', pine, createHitBox(THREE, pine, { y: 2.5, radius: 1.8 }), 2.2, 'pineSnow', t => {
    pine.rotation.z = .04 * Math.sin(Math.PI * 4 * span(t, [0, .6])) * (1 - span(t, [0, .6])) * (t < .6 ? 1 : 0);
    clumps.forEach((clump, i) => {
      const p = span(t, [.05 + i * .04, .75 + i * .03]);
      clump.visible = t > 0 && p > 0 && p < 1;
      const a = i * .8, r = 1.2 - (i % 3) * .3;
      clump.position.set(Math.cos(a) * r, (3.6 - (i % 3)) * (1 - p * p), Math.sin(a) * r);
    });
  });

  // The sled slides forward a little and back.
  const sled = place(addGroup(THREE, scene, 'Sled'), SNOW_SPOTS.sled);
  const ride = addGroup(THREE, sled, 'Sled body');
  for (const x of [-.32, .32]) {
    mesh(box, matte(0xc8423a), x, .08, 0, .06, .06, 1.4, ride);
    mesh(new THREE.TorusGeometry(.14, .03, 4, 8, Math.PI / 2), matte(0xc8423a), x, .22, .7, 1, 1, 1, ride).rotation.y = Math.PI / 2;
  }
  for (const z of [-.45, 0, .45]) mesh(box, matte(0xb88a52), 0, .28, z, .8, .06, .32, ride);
  mesh(new THREE.TorusGeometry(.3, .02, 3, 10, Math.PI), matte(0xe8d0a0), 0, .32, .8, 1, 1, 1, ride);
  add('sled', sled, createHitBox(THREE, sled, { y: .3, radius: .9 }), 2.2, 'sledSwoosh', t => {
    ride.position.z = .9 * Math.sin(Math.PI * smooth(span(t, [0, 1])));
  });

  // The frozen pond: the ice sparkles and a fish swims by under it.
  const fish = addGroup(THREE, set.pond, 'Fish under ice', 0, -.02, 0);
  mesh(round, matte(0xf08a3a), 0, 0, 0, .25, .06, .1, fish);
  mesh(new THREE.ConeGeometry(.1, .16, 4), matte(0xf07a2a), -.28, 0, 0, 1, .4, 1, fish).rotation.z = Math.PI / 2;
  fish.visible = false;
  const ice = set.pond.getObjectByName('Pond ice').material, iceIdle = ice.emissive.clone(), iceBright = new THREE.Color(0x8ad0ff);
  add('pond', set.pond, createHitBox(THREE, set.pond, { y: .2, radius: 2.6 }), 2.6, 'iceSparkle', t => {
    ice.emissive.copy(iceIdle).lerp(iceBright, pulse(t));
    fish.visible = t > 0 && t < 1;
    const a = Math.PI * 2 * t;
    fish.position.set(Math.cos(a) * 1.6, .045, Math.sin(a) * 1.6);
    fish.rotation.y = -a - Math.PI / 2;
  });

  let time = 0;
  return {
    targets: items.map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
    update(dt) {
      time += dt;
      for (const item of items) { item.reaction.update(dt); item.apply(time); }
    },
    reset() { time = 0; for (const item of items) item.reaction.reset(); for (const item of items) item.apply(0); },
  };
}
