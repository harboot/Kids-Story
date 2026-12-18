import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth, span } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { FOREST_SPOTS, POND, addGlowMushroom } from './forest-set.js';
import { around, place } from './layout.js';

// The forest's animals and the other things that answer a tap in scene 2: an owl on
// a dead snag, a frog on a lily pad, a rabbit peeking from a bush, a squirrel on its
// tree, a swarm of fireflies, a ring of glowing mushrooms, a glowing flower bush and
// the pond itself. Animals are at least 1.4 units in their largest size (AGENTS.md);
// the frog and the rabbit count with the pad and the bush they belong to.

function createOwl(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const owl = addGroup(THREE, parent, 'Owl', 0, 3.2, 0);
  const brown = matte(0x8a6a4a), light = matte(0xe8d2a8), dark = matte(0x5a4230);
  mesh(round, brown, 0, .42, 0, .4, .48, .36, owl);
  mesh(round, light, 0, .38, .18, .28, .36, .22, owl);
  for (const side of [-1, 1]) {
    mesh(round, dark, side * .36, .42, -.02, .12, .34, .24, owl).rotation.z = side * .15;
    for (const x of [-.06, .06]) mesh(new THREE.ConeGeometry(.03, .1, 4), matte(0xe0a030), side * .12 + x, .02, .12, 1, 1, 1, owl).rotation.x = Math.PI;
  }
  const head = addGroup(THREE, owl, 'Owl head', 0, .98, 0);
  mesh(round, brown, 0, 0, 0, .36, .32, .32, head);
  for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.08, .26, 4), brown, side * .22, .32, 0, 1, 1, 1, head).rotation.z = -side * .3;
  const eyelids = [-1, 1].map(side => {
    mesh(new THREE.CylinderGeometry(.14, .14, .04, 12), matte(0xf6e8c8), side * .15, .02, .27, 1, 1, 1, head).rotation.x = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.09, .09, .04, 12), matte(0xffb52a), side * .15, .02, .29, 1, 1, 1, head).rotation.x = Math.PI / 2;
    mesh(new THREE.CylinderGeometry(.05, .05, .04, 10), matte(0x1c2030), side * .15, .02, .305, 1, 1, 1, head).rotation.x = Math.PI / 2;
    const lid = mesh(new THREE.SphereGeometry(.155, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), brown, side * .15, .02, .27, 1, 1, .5, head);
    lid.name = `Owl eyelid ${side < 0 ? 'left' : 'right'}`;
    lid.rotation.x = Math.PI / 2;
    return lid;
  });
  mesh(new THREE.ConeGeometry(.05, .14, 4), matte(0xe0a030), 0, -.08, .32, 1, 1, 1, head).rotation.x = Math.PI / 2 + .3;
  return { owl, head, eyelids };
}

function createFrog(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const frog = addGroup(THREE, parent, 'Frog', 0, POND.level + .05, 0);
  const green = matte(0x6cc04a), belly = matte(0xd6f0a0);
  mesh(round, green, 0, .2, 0, .32, .22, .36, frog);
  mesh(round, belly, 0, .16, .16, .24, .14, .2, frog);
  for (const side of [-1, 1]) {
    mesh(round, green, side * .16, .4, .14, .1, .1, .1, frog);
    mesh(round, matte(0x1c2030), side * .17, .43, .22, .05, .05, .03, frog);
    mesh(round, green, side * .3, .1, -.08, .14, .1, .22, frog);
    mesh(round, green, side * .2, .05, .26, .07, .05, .08, frog);
  }
  mesh(new THREE.TorusGeometry(.12, .015, 3, 10, Math.PI), matte(0x2f6a2a), 0, .2, .32, 1, 1, 1, frog).rotation.z = Math.PI;
  return frog;
}

function createSquirrel(THREE, kit, parent) {
  const { mesh, matte, round } = kit;
  const squirrel = addGroup(THREE, parent, 'Squirrel', 0, 0, .65);
  squirrel.scale.setScalar(1.32);
  const fur = matte(0xc06a32), cream = matte(0xf2d8b0);
  // It clings to the bark head up, back to the trunk, looking out, its tail curling up.
  mesh(round, fur, 0, 0, 0, .2, .32, .18, squirrel);
  mesh(round, cream, 0, 0, .12, .12, .22, .08, squirrel);
  mesh(round, fur, 0, .38, .04, .17, .16, .16, squirrel);
  for (const side of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.05, .14, 4), fur, side * .1, .55, 0, 1, 1, 1, squirrel);
    mesh(round, matte(0x1c2030), side * .07, .42, .17, .03, .03, .02, squirrel);
  }
  // The bushy tail curls up beside the body so the face stays in view.
  const tail = addGroup(THREE, squirrel, 'Squirrel tail', .1, -.28, .02);
  for (const [x, y, r] of [[.12, -.08, .13], [.3, -.02, .17], [.45, .17, .19], [.5, .42, .19], [.42, .63, .16], [.28, .78, .12]])
    mesh(round, fur, x, y, 0, r, r, r * .8, tail);
  return { squirrel, tail };
}

export function createForestLife(THREE, scene, kit, set, sound) {
  const { mesh, matte, round, facet } = kit;
  const items = [];
  const add = (id, object, hit, duration, key, apply) => {
    let progress = 0;
    const reaction = createTapReaction({ duration, apply(t) { progress = t; }, rest() { progress = 0; } });
    items.push({ id, object, hit, reaction, onTap() { reaction.trigger(); sound(key); }, apply: time => apply(progress, time) });
  };

  // The owl wakes: its eyes open wide, its head turns round and back, "hoo-hoo".
  const owl = createOwl(THREE, kit, set.snag);
  add('owl', owl.owl, createHitBox(THREE, owl.owl, { y: .7, radius: .9 }), 2.6, 'owlHoot', (t, time) => {
    const awake = pulse(span(t, [0, 1])) ** .5;
    const sleepy = .55 + .1 * Math.sin(time * .8);
    for (const lid of owl.eyelids) lid.scale.z = .5 * Math.max(.05, sleepy * (1 - awake));
    owl.head.rotation.y = 1.3 * Math.sin(Math.PI * 2 * smooth(span(t, [.15, .9]))) * .5;
    owl.owl.position.y = 3.2 + .06 * pulse(span(t, [.05, .3]));
  });

  // The frog hops to the next lily pad and back.
  const frogHome = around(318, 11.9), padSpot = around(303, 12.4);
  const frogPad = place(addGroup(THREE, scene, 'Frog pad'), frogHome);
  mesh(new THREE.CylinderGeometry(.52, .52, .02, 12, 1, false, .35, Math.PI * 1.8), matte(0x4f9a4a), 0, POND.level + .03, 0, 1, 1, 1, frogPad);
  const farPad = place(addGroup(THREE, scene, 'Far lily pad'), padSpot);
  mesh(new THREE.CylinderGeometry(.55, .55, .02, 12, 1, false, .35, Math.PI * 1.8), matte(0x5aa650), 0, POND.level + .03, 0, 1, 1, 1, farPad);
  mesh(round, matte(0xffb0d8), .15, POND.level + .12, -.1, .12, .08, .12, farPad);
  const frog = createFrog(THREE, kit, frogPad);
  frogPad.updateMatrixWorld(true);
  const away = frogPad.worldToLocal(new THREE.Vector3(padSpot.x, 0, padSpot.z));
  add('frog', frogPad, createHitBox(THREE, frogPad, { y: .3, radius: .9 }), 2.6, 'frogHop', t => {
    const out = smooth(span(t, [.05, .45])), back = smooth(span(t, [.55, .95])), k = out * (1 - back);
    frog.position.set(away.x * k, POND.level + .05 + .8 * (pulse(span(t, [.05, .45])) + pulse(span(t, [.55, .95]))), away.z * k);
  });

  // The rabbit pops up behind its bush, ears up, and ducks down again.
  const bush = place(addGroup(THREE, scene, 'Rabbit bush'), FOREST_SPOTS.bush);
  mesh(facet, matte(0x3f7a4a), -.25, .42, 0, .5, .45, .4, bush);
  mesh(facet, matte(0x4a8a52), .3, .38, .05, .42, .4, .38, bush);
  for (const [x, y] of [[-.4, .75], [.15, .8], [.45, .6]]) mesh(round, matte(0xfff0a8), x, y, .35, .07, .07, .05, bush);
  const rabbit = addGroup(THREE, bush, 'Rabbit', .05, 0, -.35);
  const white = matte(0xf2f0ea), pink = matte(0xf4a8b8);
  mesh(round, white, 0, .62, 0, .22, .2, .2, rabbit);
  const ears = [-1, 1].map(side => {
    const ear = addGroup(THREE, rabbit, `Rabbit ear ${side < 0 ? 'left' : 'right'}`, side * .09, .78, 0);
    mesh(round, white, 0, .18, 0, .06, .2, .04, ear);
    mesh(round, pink, 0, .18, .03, .035, .14, .02, ear);
    return ear;
  });
  for (const side of [-1, 1]) mesh(round, matte(0x1c2030), side * .08, .66, .17, .03, .03, .02, rabbit);
  mesh(round, pink, 0, .6, .2, .03, .025, .02, rabbit);
  add('rabbit', bush, createHitBox(THREE, bush, { y: .5, radius: .9 }), 2.4, 'rabbitPeek', (t, time) => {
    const up = pulse(span(t, [0, 1])) ** .6;
    rabbit.position.y = -.25 + .45 * up + .03 * Math.sin(time * 1.4);
    ears.forEach((ear, i) => { ear.rotation.z = (i ? -1 : 1) * (.5 - .45 * up); });
  });

  // The squirrel scampers once round its tree trunk.
  const ring = addGroup(THREE, set.tree, 'Squirrel ring', 0, 2.3, 0);
  const squirrel = createSquirrel(THREE, kit, ring);
  add('squirrel', ring, createHitBox(THREE, ring, { radius: .9 }), 2.4, 'squirrelRun', (t, time) => {
    const run = smooth(span(t, [.05, .95]));
    ring.rotation.y = Math.PI * 2 * run;
    ring.position.y = 2.3 + .5 * pulse(span(t, [.05, .95]));
    squirrel.tail.rotation.z = .12 * Math.sin(time * 2) + .25 * pulse(span(t, [.05, .95]));
  });

  // A swarm of fireflies gathers into a ring and spreads out again.
  const swarm = addGroup(THREE, scene, 'Firefly swarm', FOREST_SPOTS.fireflies.x, FOREST_SPOTS.fireflies.y, FOREST_SPOTS.fireflies.z);
  const flyGlow = new THREE.MeshBasicMaterial({ color: 0xf1ff8a, fog: false });
  const flies = Array.from({ length: 16 }, (_, i) => {
    const fly = mesh(new THREE.OctahedronGeometry(.07, 0), flyGlow, 0, 0, 0, 1, 1, 1, swarm);
    fly.name = `Swarm firefly ${i + 1}`;
    return { fly, a: i * 2.4, r: .5 + (i % 4) * .25, h: ((i * 7) % 5) / 5 - .5 };
  });
  add('fireflies', swarm, createHitBox(THREE, swarm, { radius: 1.3 }), 2.6, 'firefliesDance', (t, time) => {
    const gather = pulse(span(t, [0, 1])) ** .7;
    flies.forEach((f, i) => {
      const a = f.a + time * .6, ringA = i / flies.length * Math.PI * 2 + time * 1.2;
      const wild = [Math.cos(a) * f.r, f.h + .25 * Math.sin(a * 1.3), Math.sin(a * .9) * f.r];
      const round = [Math.cos(ringA) * .8, Math.sin(ringA) * .8, 0];
      f.fly.position.set(...wild.map((n, k) => n + (round[k] - n) * gather));
    });
  });

  // A ring of glowing mushrooms glows brighter and bounces.
  const patch = place(addGroup(THREE, scene, 'Glow mushrooms'), FOREST_SPOTS.mushrooms);
  const patchGlow = new THREE.MeshLambertMaterial({ color: 0x6fdcff, emissive: 0x2a86b0, flatShading: true });
  const caps = [[0, 0, 1.6], [.6, .3, 1.1], [-.55, .25, 1.2], [.25, -.5, .9], [-.3, -.45, .8]].map(([x, z, s], i) => {
    const one = addGroup(THREE, patch, `Glow mushroom ${i + 1}`, x, 0, z);
    addGlowMushroom(THREE, kit, one, 0, 0, s, patchGlow, 0);
    return one;
  });
  const patchIdle = patchGlow.emissive.clone(), patchBright = new THREE.Color(0x9af0ff);
  add('mushrooms', patch, createHitBox(THREE, patch, { y: .3, radius: 1 }), 2.2, 'mushroomGlow', t => {
    patchGlow.emissive.copy(patchIdle).lerp(patchBright, pulse(t));
    caps.forEach((cap, i) => { cap.scale.set(1, 1 + .35 * pulse(span(t, [i * .08, .6 + i * .08])), 1); });
  });

  // A bush of glowing flowers opens wide and sparkles.
  const flowers = place(addGroup(THREE, scene, 'Glow flowers'), FOREST_SPOTS.flowers);
  mesh(facet, matte(0x3f7a4a), 0, .35, 0, .8, .45, .6, flowers);
  const bloomGlow = new THREE.MeshLambertMaterial({ color: 0xff9ad8, emissive: 0x8a2a6a, flatShading: true });
  const blooms = [[-.45, .7, .25], [0, .85, .3], [.45, .7, .2], [-.2, .62, .45], [.25, .6, .45]].map(([x, y, z], i) => {
    const bloom = addGroup(THREE, flowers, `Glow flower ${i + 1}`, x, y, z);
    for (let k = 0; k < 5; k++) {
      const b = k / 5 * Math.PI * 2;
      mesh(round, bloomGlow, Math.cos(b) * .1, Math.sin(b) * .1, 0, .08, .08, .03, bloom);
    }
    mesh(round, matte(0xfff0a8), 0, 0, .02, .05, .05, .03, bloom);
    return bloom;
  });
  const bloomIdle = bloomGlow.emissive.clone(), bloomBright = new THREE.Color(0xffb0e8);
  add('flowers', flowers, createHitBox(THREE, flowers, { y: .5, radius: .9 }), 2.2, 'flowerBloom', t => {
    bloomGlow.emissive.copy(bloomIdle).lerp(bloomBright, pulse(t));
    blooms.forEach((bloom, i) => { bloom.scale.setScalar(1 + .5 * pulse(span(t, [i * .06, .7 + i * .06]))); bloom.rotation.z = .8 * pulse(t); });
  });

  // The pond: rings spread on the water and a little fish jumps.
  const ripples = new THREE.MeshBasicMaterial({ color: 0xd8e8ff, transparent: true, opacity: 0, depthWrite: false });
  const rings = [0, 1, 2].map(i => {
    const r = mesh(new THREE.TorusGeometry(.5, .025, 3, 24), ripples, .6, POND.level + .05, .8, 1, 1, 1, set.pond);
    r.name = `Pond ripple ${i + 1}`;
    r.rotation.x = Math.PI / 2;
    return r;
  });
  const fish = addGroup(THREE, set.pond, 'Pond fish', .6, 0, .8);
  mesh(round, matte(0x6ab0ff), 0, 0, 0, .24, .14, .09, fish);
  mesh(new THREE.ConeGeometry(.12, .2, 4), matte(0x4a90e8), -.28, 0, 0, 1, 1, .5, fish).rotation.z = Math.PI / 2;
  fish.visible = false;
  add('pond', set.pond, createHitBox(THREE, set.pond, { y: .2, radius: 2.4 }), 2.4, 'pondSplash', t => {
    rings.forEach((r, i) => {
      const k = span(t, [i * .2, .9 + i * .2]);
      r.visible = t > 0 && k > 0 && k < 1;
      r.scale.setScalar(.4 + 3 * k);
    });
    ripples.opacity = .7 * (1 - span(t, [.3, 1]));
    const jump = span(t, [.15, .75]);
    fish.visible = t > 0 && jump > 0 && jump < 1;
    fish.position.set(.6 - .8 * jump, POND.level + 1.1 * Math.sin(Math.PI * jump), .8);
    fish.rotation.z = .9 - 1.8 * jump;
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
