import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { PLANET_SPOTS, addBulbPlant } from './planet-set.js';
import { place } from './layout.js';

// The planet's creatures and the other things that answer a tap in scene 5: a one-eyed
// jelly pet, three balloon jellyfish floating by, a three-eyed bird on a crystal, the
// alien's bubble house, the bubble geyser, a patch of glowing bulb plants, the flying
// saucer the friends came in and the ringed moon in the sky. Creatures are at least
// 1.4 units in their largest size (AGENTS.md) and smaller than the kid.

/** The friends' flying saucer: a silver disc, a glass dome, coloured lights and three legs. */
export function createSaucer(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const saucer = addGroup(THREE, parent, 'Flying saucer');
  const body = addGroup(THREE, saucer, 'Saucer body', 0, 0, 0);
  mesh(new THREE.SphereGeometry(1.8, 18, 6), matte(0xd8dcec), 0, 1.05, 0, 1, .28, 1, body);
  mesh(new THREE.CylinderGeometry(1.85, 1.85, .1, 20), matte(0x9aa0c0), 0, 1.05, 0, 1, 1, 1, body);
  mesh(new THREE.SphereGeometry(.85, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xc8f4ff, emissive: 0x2a6a8a, flatShading: true }), 0, 1.4, 0, 1, .9, 1, body);
  const lights = [0xff8ad8, 0xfff06a, 0x7af0e0].map((color, i) => new THREE.MeshLambertMaterial({ color, emissive: [0x6a1a5a, 0x6a5a10, 0x1a6a60][i], flatShading: true }));
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * Math.PI * 2;
    mesh(round, lights[k % 3], Math.cos(a) * 1.7, 1.05, Math.sin(a) * 1.7, .1, .1, .1, body);
  }
  for (let k = 0; k < 3; k++) {
    const a = k / 3 * Math.PI * 2 + .5;
    const leg = mesh(new THREE.CylinderGeometry(.05, .05, .95, 5), matte(0x9aa0c0), Math.cos(a) * 1.1, .5, Math.sin(a) * 1.1, 1, 1, 1, body);
    leg.rotation.set(Math.sin(a) * .3, 0, -Math.cos(a) * .3);
    mesh(new THREE.CylinderGeometry(.15, .18, .06, 8), matte(0x9aa0c0), Math.cos(a) * 1.25, .03, Math.sin(a) * 1.25, 1, 1, 1, body);
  }
  // The hatch at the front lowers like a little ramp.
  const hatch = addGroup(THREE, body, 'Saucer hatch', 0, .9, 1.2);
  mesh(new THREE.BoxGeometry(.7, .06, .8), matte(0xb8bcd0), 0, 0, .4, 1, 1, 1, hatch);
  const beam = new THREE.MeshBasicMaterial({ color: 0xc8fff0, transparent: true, opacity: 0, depthWrite: false });
  const ray = mesh(new THREE.CylinderGeometry(.7, 1.6, 1, 16, 1, true), beam, 0, .5, 0, 1, 1, 1, saucer);
  ray.name = 'Saucer beam';
  return { saucer, body, hatch, lights, beam };
}

export function createPlanetLife(THREE, scene, kit, set, sound) {
  const { mesh, matte, round } = kit;
  const items = [];
  const add = (id, object, hit, duration, key, apply) => {
    let progress = 0;
    const reaction = createTapReaction({ duration, apply(t) { progress = t; }, rest() { progress = 0; } });
    items.push({ id, object, hit, reaction, onTap() { reaction.trigger(); sound(key); }, apply: time => apply(progress, time) });
  };

  // The jelly pet: one big eye and little feet; it squashes and bounces high.
  const petSpot = place(addGroup(THREE, scene, 'Jelly pet'), PLANET_SPOTS.pet);
  const pet = addGroup(THREE, petSpot, 'Jelly pet body');
  petSpot.scale.setScalar(.9);
  const jelly = new THREE.MeshLambertMaterial({ color: 0xff9a4a, emissive: 0x6a2a0a, flatShading: true });
  mesh(new THREE.SphereGeometry(.7, 12, 7), jelly, 0, .55, 0, 1, .8, .9, pet);
  mesh(round, matte(0xffffff), 0, .7, .55, .26, .26, .14, pet);
  mesh(round, matte(0x1c2030), 0, .7, .66, .12, .12, .06, pet);
  for (const side of [-1, 1]) {
    mesh(round, jelly, side * .35, .05, .2, .16, .08, .2, pet);
    mesh(new THREE.CylinderGeometry(.02, .02, .3, 4), matte(0x6a3a1a), side * .2, 1.2, 0, 1, 1, 1, pet).rotation.z = -side * .4;
    mesh(round, matte(0xfff06a), side * .27, 1.36, 0, .06, .06, .06, pet);
  }
  add('pet', pet, createHitBox(THREE, petSpot, { y: .6, radius: .9 }), 2.2, 'jellyBoing', t => {
    const hop = pulse(span(t, [.15, .7])), squash = pulse(span(t, [0, .18])) + pulse(span(t, [.68, .85])) * .8;
    pet.position.y = 1.1 * hop;
    pet.scale.set(1 + .25 * squash, 1 - .3 * squash + .12 * hop, 1 + .25 * squash);
    pet.rotation.y = Math.PI * 2 * smooth(span(t, [.15, .7]));
  });

  // Three balloon jellyfish float by; they pulse and drift up together.
  const floaters = addGroup(THREE, scene, 'Balloon jellies', PLANET_SPOTS.floaters.x, PLANET_SPOTS.floaters.y, PLANET_SPOTS.floaters.z);
  const domes = [0xff9ae0, 0x9ad8ff, 0xd0a0ff].map((color, i) => {
    const jelly = addGroup(THREE, floaters, `Balloon jelly ${i + 1}`, (i - 1) * .45, (i % 2) * .3, 0);
    const skin = new THREE.MeshLambertMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(.3), flatShading: true });
    mesh(new THREE.SphereGeometry(.28, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), skin, 0, 0, 0, 1, 1.1, 1, jelly);
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * Math.PI * 2;
      mesh(new THREE.CylinderGeometry(.02, .01, .45, 3), skin, Math.cos(a) * .14, -.22, Math.sin(a) * .14, 1, 1, 1, jelly);
    }
    mesh(round, matte(0x1c2030), -.08, .1, .25, .03, .03, .02, jelly);
    mesh(round, matte(0x1c2030), .08, .1, .25, .03, .03, .02, jelly);
    return jelly;
  });
  add('jellies', floaters, createHitBox(THREE, floaters, { radius: 1 }), 2.6, 'jellyFloat', (t, time) => {
    domes.forEach((jelly, i) => {
      const k = pulse(span(t, [i * .1, .8 + i * .1]));
      jelly.position.y = (i % 2) * .3 + .15 * Math.sin(time * 1.2 + i * 2) + .7 * k;
      jelly.scale.set(1 + .2 * k * Math.sin(Math.PI * 6 * t), 1 - .1 * k * Math.sin(Math.PI * 6 * t), 1 + .2 * k * Math.sin(Math.PI * 6 * t));
      jelly.rotation.y = Math.PI * 2 * smooth(span(t, [i * .1, .8 + i * .1]));
    });
  });

  // The three-eyed bird on its crystal flaps and flies a loop.
  const perch = place(addGroup(THREE, scene, 'Bird crystal'), PLANET_SPOTS.bird);
  const crystal = new THREE.MeshLambertMaterial({ color: 0x8ae0ff, emissive: 0x1a6a8a, flatShading: true });
  mesh(new THREE.CylinderGeometry(0, .35, 1.4, 6), crystal, 0, .7, 0, 1, 1, 1, perch);
  mesh(new THREE.CylinderGeometry(.25, .35, .2, 6), crystal, 0, 1.25, 0, 1, 1, 1, perch);
  const bird = addGroup(THREE, perch, 'Three-eyed bird', 0, 1.35, 0);
  const plum = matte(0x9a5ad8);
  mesh(round, plum, 0, .3, 0, .28, .26, .24, bird);
  mesh(round, matte(0xffe08a), 0, .26, .14, .18, .16, .12, bird);
  for (const x of [-.1, 0, .1]) {
    mesh(round, matte(0xffffff), x, .52 + (x === 0 ? .06 : 0), .16, .06, .06, .04, bird);
    mesh(round, matte(0x1c2030), x, .52 + (x === 0 ? .06 : 0), .19, .03, .03, .02, bird);
  }
  mesh(new THREE.ConeGeometry(.05, .14, 4), matte(0xffa03a), 0, .38, .28, 1, 1, 1, bird).rotation.x = Math.PI / 2;
  for (let k = 0; k < 3; k++) mesh(round, matte([0xff8ad8, 0x7af0e0, 0xfff06a][k]), (k - 1) * .1, .25, -.35 - k * .05, .05, .05, .25, bird).rotation.x = .6;
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, bird, `Bird wing ${side < 0 ? 'left' : 'right'}`, side * .25, .35, 0);
    mesh(round, plum, side * .15, 0, 0, .2, .05, .14, wing);
    return wing;
  });
  bird.scale.setScalar(1.25);
  add('bird', bird, createHitBox(THREE, perch, { y: 1.6, radius: .9 }), 2.6, 'birdTrill', t => {
    const fly = pulse(span(t, [.1, .9])), a = Math.PI * 2 * smooth(span(t, [.1, .9]));
    bird.position.set(Math.sin(a) * 1.2 * fly, 1.35 + 1.1 * fly, (Math.cos(a) - 1) * -.6 * fly);
    bird.rotation.y = a;
    wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * (.3 + .6 * fly * Math.sin(Math.PI * 10 * t)); });
  });

  // The alien's bubble house: its door opens and the windows glow.
  const glowIdle = set.windowGlow.emissive.clone(), glowBright = new THREE.Color(0xffe060);
  add('house', set.home, createHitBox(THREE, set.home, { y: 1.8, radius: 2 }), 2.4, 'houseDoor', t => {
    set.door.rotation.y = -1.6 * smooth(span(t, [0, .3])) * (1 - smooth(span(t, [.7, 1])));
    set.windowGlow.emissive.copy(glowIdle).lerp(glowBright, pulse(t));
  });

  // The geyser sends up a fountain of bubbles.
  const bubbleSkin = new THREE.MeshLambertMaterial({ color: 0xc8f8ff, emissive: 0x3a8a9a, flatShading: true, transparent: true, opacity: .75, depthWrite: false });
  const bubbles = Array.from({ length: 10 }, (_, i) => {
    const b = mesh(round, bubbleSkin, 0, .4, 0, .14 + (i % 3) * .05, .14 + (i % 3) * .05, .14 + (i % 3) * .05, set.geyser);
    b.name = `Geyser bubble ${i + 1}`;
    return b;
  });
  add('geyser', set.geyser, createHitBox(THREE, set.geyser, { y: .8, radius: 1 }), 2.6, 'geyserBubbles', (t, time) => {
    bubbles.forEach((b, i) => {
      const idle = (time * .3 + i / bubbles.length) % 1;
      const burst = t > 0 ? span(t, [i * .05, .6 + i * .04]) : -1;
      const p = burst > 0 && burst < 1 ? burst : idle;
      const high = burst > 0 && burst < 1 ? 4 : 1.2;
      b.position.set(Math.sin(i * 2.3) * .3 * p, .35 + high * p, Math.cos(i * 2.3) * .3 * p);
      b.visible = p < .98;
    });
  });

  // A patch of glowing bulb plants lights up and sways.
  const patch = place(addGroup(THREE, scene, 'Bulb patch'), PLANET_SPOTS.bulbs);
  const patchGlow = new THREE.MeshLambertMaterial({ color: 0xfff06a, emissive: 0x9a8a10, flatShading: true });
  const stems = [[-.5, 0, 1.1], [.2, .2, 1.4], [.65, -.2, .9]].map(([x, z, s], i) => {
    const stem = addGroup(THREE, patch, `Bulb plant ${i + 1}`, x, 0, z);
    addBulbPlant(THREE, kit, stem, 0, 0, s, patchGlow, 0);
    return stem;
  });
  const patchIdle = patchGlow.emissive.clone(), patchBright = new THREE.Color(0xfff8b0);
  add('bulbs', patch, createHitBox(THREE, patch, { y: 1.2, radius: 1.1 }), 2.2, 'bulbsGlow', (t, time) => {
    patchGlow.emissive.copy(patchIdle).lerp(patchBright, pulse(t));
    stems.forEach((stem, i) => { stem.rotation.z = .05 * Math.sin(time * .9 + i) + .25 * pulse(span(t, [i * .08, .8 + i * .08])) * Math.sin(Math.PI * 3 * t); });
  });

  // The flying saucer: its lights chase round and it hops on its legs.
  const saucerSpot = place(addGroup(THREE, scene, 'Saucer spot'), PLANET_SPOTS.saucer);
  const saucer = createSaucer(THREE, kit, saucerSpot);
  const lightIdle = saucer.lights.map(light => light.emissive.clone()), lightOn = new THREE.Color(0xffffff);
  add('saucer', saucer.saucer, createHitBox(THREE, saucer.saucer, { y: 1.1, radius: 2 }), 2.4, 'saucerHum', (t, time) => {
    saucer.body.position.y = .4 * pulse(span(t, [.1, .8]));
    saucer.body.rotation.y = Math.PI * 2 * smooth(span(t, [.1, .8]));
    saucer.lights.forEach((light, i) => light.emissive.copy(lightIdle[i]).lerp(lightOn, t > 0 && Math.floor(t * 12 + i) % 3 === 0 ? .8 : .25 + .25 * Math.sin(time * 2 + i * 2)));
  });

  // The ringed moon: its ring shimmers and turns.
  add('moons', set.sky.ringMoon, createHitBox(THREE, set.sky.ringMoon, { radius: 14 }), 2.6, 'moonShimmer', (t, time) => {
    set.sky.ring.rotation.set(1.2 + .15 * pulse(t), Math.PI * 2 * smooth(t), .4);
    set.sky.globe.rotation.y = time * .05;
  });

  let time = 0;
  return {
    targets: items.map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
    saucer,
    update(dt) {
      time += dt;
      for (const item of items) { item.reaction.update(dt); item.apply(time); }
    },
    reset() { time = 0; for (const item of items) item.reaction.reset(); for (const item of items) item.apply(0); },
  };
}
