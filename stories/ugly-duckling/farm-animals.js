import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// Farm animals of The Ugly Duckling that act in a scene: the rooster and the hen
// (one rig, scene 2 and scene 4), the turkey whose tail fans out, and the cat (scene 4).
// Like the birds (birds.js) they face +z, stand on y = 0 and blend a tap reaction
// (eased, so a tap mid-reaction never jumps) on top of the pose a scene sets.

function tapper(duration) {
  let k = 0, to = 0;
  const tap = createTapReaction({ duration, apply(p) { to = pulse(p); }, rest() { to = 0; } });
  return {
    tap,
    get value() { return k; },
    update(dt) { tap.update(dt); k += (to - k) * Math.min(1, dt * 8); },
    reset() { tap.reset(); k = 0; },
  };
}

/**
 * A rooster (red comb, green-black sickle tail) or, with `hen: true`, a brown hen.
 * pose(dt, { walk, crow (head up, beak open), laugh (body bobbing, beak open), proud
 * (chest out), peck, look, expression }).
 */
export function createChicken(THREE, scene, kit, x, z, yaw, sound, { hen = false, name, tapSound = hen ? 'cluck' : 'crow', parent = scene, size = 1 } = {}) {
  const { mesh, matte, round, facet, box } = kit;
  const object = addGroup(THREE, parent, name ?? (hen ? 'Hen' : 'Rooster'), x, 0, z, yaw);
  const model = addGroup(THREE, object, 'Chicken model');
  model.scale.setScalar(size * (hen ? 1.15 : 1.35));
  const feather = matte(hen ? 0xb8743e : 0xd8a24a), dark = matte(hen ? 0x8a5430 : 0x2f5a46), red = matte(0xd8342a), yellow = matte(0xf0b040);
  const body = addGroup(THREE, model, 'Chicken body', 0, .55, 0);
  mesh(round, feather, 0, 0, 0, .3, .28, .38, body);
  mesh(round, matte(hen ? 0xd09058 : 0xc8763a), 0, -.04, .16, .24, .24, .24, body);
  const tail = addGroup(THREE, body, 'Chicken tail', 0, .12, -.3);
  for (let i = 0; i < (hen ? 3 : 5); i++) {
    const plume = mesh(facet, i % 2 ? dark : matte(hen ? 0x6a4428 : 0x1f3a30), (i - 2) * .06, .18 + (hen ? 0 : .08), -.08, .06, hen ? .2 : .36, .14, tail);
    plume.rotation.set(-.7 - i * .05, 0, (i - 2) * .2);
  }
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, body, 'Chicken wing', side * .27, .02, -.02);
    mesh(round, matte(hen ? 0x9a5e34 : 0xb4542e), side * .04, 0, 0, .08, .17, .27, wing);
    return wing;
  });
  const neck = addGroup(THREE, body, 'Chicken neck', 0, .2, .26);
  mesh(new THREE.CylinderGeometry(.11, .15, .32, 7), matte(hen ? 0xc07a42 : 0xe8b45a), 0, .14, 0, 1, 1, 1, neck);
  const head = addGroup(THREE, neck, 'Chicken head', 0, .34, .02);
  mesh(round, matte(hen ? 0xc88048 : 0xf0c060), 0, 0, 0, .14, .14, .15, head);
  for (let i = 0; i < 3; i++) mesh(round, red, 0, .13 + (i === 1 ? .04 : 0), -.05 + i * .06, .03, hen ? .04 : .07, .04, head);
  mesh(round, red, 0, -.13, .1, .035, .06, .03, head);
  const upper = addGroup(THREE, head, 'Beak', 0, -.01, .13);
  mesh(new THREE.ConeGeometry(.045, .12, 4), yellow, 0, 0, .05, 1, 1, 1, upper).rotation.x = Math.PI / 2;
  const lower = addGroup(THREE, head, 'Lower beak', 0, -.04, .12);
  mesh(new THREE.ConeGeometry(.035, .09, 4), yellow, 0, 0, .04, 1, 1, 1, lower).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    mesh(round, matte(0xffffff), side * .1, .03, .07, .04, .045, .03, head);
    mesh(round, matte(0x1d1b22), side * .115, .03, .085, .02, .025, .015, head);
  }
  const legs = [-1, 1].map(side => {
    const leg = addGroup(THREE, model, 'Chicken leg', side * .1, .32, 0);
    mesh(box, yellow, 0, -.16, 0, .04, .32, .04, leg);
    for (const toe of [-.4, 0, .4]) mesh(box, yellow, Math.sin(toe) * .06, -.31, Math.cos(toe) * .06, .025, .02, .12, leg).rotation.y = toe;
    return leg;
  });
  const react = tapper(2.2);
  let step = 0, bob = 0, call = 0;
  return {
    object, model, head,
    hit: createHitBox(THREE, object, { y: .7 * size, radius: .75 * size }),
    get busy() { return react.tap.active; },
    onTap() { react.tap.trigger(); sound(tapSound); },
    reset() { step = bob = call = 0; react.reset(); },
    pose(dt, { walk = 0, crow = 0, laugh = 0, proud = 0, peck = 0, look = 0 } = {}) {
      react.update(dt);
      const r = react.value;
      step += dt * 9 * walk;
      bob += dt * 8;
      call += dt * 14;
      const happy = Math.max(laugh, r * .6);
      body.rotation.set(-.2 * crow - .15 * proud + .5 * peck + .08 * happy * Math.sin(bob), 0, .06 * walk * Math.sin(step));
      body.position.y = .55 + .04 * happy * Math.abs(Math.sin(bob)) + .02 * walk * Math.abs(Math.sin(step));
      neck.rotation.set(-.5 * crow + .9 * peck - .1 * happy * Math.sin(bob), .7 * look, 0);
      head.rotation.set(-.4 * crow + .2 * peck, 0, .15 * happy * Math.sin(bob * .5));
      lower.rotation.x = .5 * Math.max(crow, happy * (.5 + .5 * Math.sin(call)));
      tail.rotation.x = .15 * proud + .1 * happy * Math.sin(bob);
      wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * (.6 * crow + .5 * r) * (.6 + .4 * Math.sin(bob * 1.2)); });
      legs.forEach((leg, i) => { leg.rotation.x = .5 * walk * Math.sin(step + i * Math.PI); });
    },
  };
}

/** A turkey: a round bronze body, a red wattle and a tail that fans out (`puff`). */
export function createTurkey(THREE, scene, kit, x, z, yaw, sound, { parent = scene } = {}) {
  const { mesh, matte, round, facet, box } = kit;
  const object = addGroup(THREE, parent, 'Turkey', x, 0, z, yaw);
  const model = addGroup(THREE, object, 'Turkey model');
  model.scale.setScalar(1.5);
  const bronze = matte(0x6a4a34), dark = matte(0x3e2c22);
  const body = addGroup(THREE, model, 'Turkey body', 0, .6, 0);
  mesh(round, bronze, 0, 0, 0, .36, .32, .42, body);
  mesh(round, dark, 0, -.06, .16, .3, .26, .3, body);
  const fan = addGroup(THREE, body, 'Turkey fan', 0, .1, -.34);
  const fanFeathers = [];
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * .3;
    const feather = addGroup(THREE, fan, 'Fan feather', 0, 0, 0);
    feather.rotation.z = a * .4;
    mesh(box, i % 2 ? matte(0x8a6440) : matte(0x5a3e2a), 0, .32, 0, .14, .62, .03, feather);
    mesh(box, matte(0xe8d8b8), 0, .62, .01, .14, .06, .03, feather);
    feather.userData.angle = a;
    fanFeathers.push(feather);
  }
  const neck = addGroup(THREE, body, 'Turkey neck', 0, .2, .3);
  mesh(new THREE.CylinderGeometry(.07, .11, .38, 6), matte(0x8aa0c8), 0, .17, 0, 1, 1, 1, neck);
  const head = addGroup(THREE, neck, 'Turkey head', 0, .4, .02);
  mesh(round, matte(0x9ab0d8), 0, 0, 0, .11, .11, .12, head);
  const wattle = addGroup(THREE, head, 'Wattle', 0, -.08, .08);
  mesh(round, matte(0xd8342a), 0, -.06, 0, .05, .1, .04, wattle);
  mesh(new THREE.ConeGeometry(.035, .1, 4), matte(0xe8c070), 0, .0, .14, 1, 1, 1, head).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    mesh(round, matte(0xffffff), side * .08, .03, .06, .03, .035, .02, head);
    mesh(round, matte(0x1d1b22), side * .09, .03, .075, .016, .02, .012, head);
  }
  for (const side of [-1, 1]) mesh(box, matte(0xd8a060), side * .12, .2, 0, .05, .4, .05, model);
  const react = tapper(2.3);
  let bob = 0;
  return {
    object, model,
    hit: createHitBox(THREE, object, { y: .9, radius: 1 }),
    get busy() { return react.tap.active; },
    onTap() { react.tap.trigger(); sound('gobble'); },
    reset() { bob = 0; react.reset(); },
    pose(dt, { puff = 0, laugh = 0, look = 0 } = {}) {
      react.update(dt);
      bob += dt * 8;
      const open = Math.max(puff, react.value);
      fan.rotation.x = -.5 + .5 * open;
      fanFeathers.forEach(feather => { feather.rotation.z = feather.userData.angle * (.4 + .9 * open); });
      body.scale.setScalar(1 + .1 * open);
      body.rotation.x = .08 * laugh * Math.sin(bob);
      neck.rotation.set(-.2 * open + .15 * laugh * Math.sin(bob), .6 * look, 0);
      wattle.rotation.z = .3 * Math.max(laugh, react.value) * Math.sin(bob);
    },
  };
}

/** A fat ginger cat that sits; pose(dt, { arch (back up, tail high), purr, look }). */
export function createCat(THREE, scene, kit, x, z, yaw, sound, { parent = scene } = {}) {
  const { mesh, matte, round, facet } = kit;
  const object = addGroup(THREE, parent, 'Cat', x, 0, z, yaw);
  const model = addGroup(THREE, object, 'Cat model');
  model.scale.setScalar(1.6);
  const fur = matte(0xe0903e), light = matte(0xf6dcb4), stripe = matte(0xb86a2a);
  const body = addGroup(THREE, model, 'Cat body', 0, .3, 0);
  mesh(round, fur, 0, 0, 0, .28, .3, .38, body);
  mesh(round, light, 0, -.05, .2, .2, .22, .18, body);
  for (let i = 0; i < 3; i++) mesh(round, stripe, 0, .26, -.15 + i * .14, .2, .05, .04, body);
  const head = addGroup(THREE, body, 'Cat head', 0, .34, .26);
  mesh(round, fur, 0, 0, 0, .22, .2, .2, head);
  mesh(round, light, 0, -.07, .13, .11, .08, .08, head);
  for (const side of [-1, 1]) {
    mesh(facet, fur, side * .13, .18, 0, .07, .12, .05, head).rotation.z = side * -.3;
    mesh(round, matte(0x6ab04a), side * .08, .04, .16, .04, .05, .03, head);
    mesh(round, matte(0x1d1b22), side * .08, .04, .19, .015, .04, .01, head);
  }
  mesh(round, matte(0xe87a8a), 0, -.03, .2, .025, .02, .02, head);
  const tail = addGroup(THREE, body, 'Cat tail', 0, -.05, -.36);
  mesh(new THREE.CylinderGeometry(.04, .06, .6, 6), fur, 0, .28, -.05, 1, 1, 1, tail);
  for (const [lx, lz] of [[-.13, .25], [.13, .25], [-.15, -.2], [.15, -.2]]) mesh(round, fur, lx, .08, lz, .07, .1, .08, model);
  const react = tapper(2.2);
  let wag = 0;
  return {
    object, model, head,
    hit: createHitBox(THREE, object, { y: .55, radius: .7 }),
    get busy() { return react.tap.active; },
    onTap() { react.tap.trigger(); sound('purr'); },
    reset() { wag = 0; react.reset(); },
    pose(dt, { arch = 0, purr = 0, look = 0, talk = 0 } = {}) {
      react.update(dt);
      wag += dt * 2.5;
      const happy = Math.max(purr, react.value);
      body.position.y = .3 + .1 * arch;
      body.rotation.x = -.1 * arch;
      body.scale.set(1, 1 + .12 * arch, 1);
      head.rotation.set(-.25 * happy + .1 * arch + .05 * talk * Math.sin(wag * 5), .6 * look, .2 * happy * Math.sin(wag));
      tail.rotation.set(-.4 - .9 * arch + .2 * Math.sin(wag), .3 * Math.sin(wag * .7), 0);
    },
  };
}
