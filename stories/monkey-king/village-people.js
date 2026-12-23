import { addGroup } from '../../core/geometry.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// The people and animals of the village (scene 8): the bun seller, a farmer in the rice
// terraces, two children flying a kite, and a water buffalo. Original designs: Universal
// Humanoids with clothes and hats of their own; the buffalo is faceted low poly.
const TAU = Math.PI * 2;
const lambert = (THREE, color) => new THREE.MeshLambertMaterial({ color, flatShading: true });
const clamp01 = v => Math.max(0, Math.min(1, v));

/** A Universal Humanoid villager on its own spot: { rig, object, joint(name), turn, face }. */
export function villager(THREE, scene, { id, x, z, yaw, ground = 0, height, preset = 'normal', skin, hair = { style: 'short', color: '#2a1a14' }, top, bottom, name }) {
  const rig = createHumanoidCharacter({
    version: 1, id,
    body: { preset, height, headSize: 1.12 },
    face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: 1.05 },
    skin: { color: skin }, hair,
    clothing: { top: { style: 'long_sleeve_shirt', color: top }, bottom: { style: 'trousers', color: bottom }, footwear: { style: 'shoes', color: '#2a2a32' } },
  });
  const object = addGroup(THREE, scene, name, x, ground, z, yaw);
  object.add(rig.root);
  return { rig, object, joint: n => rig.joints.get(n), turn: createRigRotator(rig), face: createNpcFace(rig) };
}

/**
 * The bun seller: a round, cheerful cook in a white cap and apron behind the bun stall,
 * fanning the steamers. `act.offer` (0..1) holds out a bun. Tap: holds up a bun with a
 * big smile, then fans the steamers fast (two variations).
 */
export function createVendor(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, box } = kit;
  const height = 1.66, k = height / 1.82;
  const v = villager(THREE, scene, { id: 'bun-seller', x, z, yaw, height, preset: 'heavy', skin: '#f0c8a4', top: '#e8e2d4', bottom: '#3a4a6a', name: 'Bun seller' });
  const white = lambert(THREE, 0xffffff), blue = lambert(THREE, 0x3a5a8a), bun = lambert(THREE, 0xfaf4e8), straw = lambert(THREE, 0xd8b46a);
  mesh(box, white, 0, -.3 * k, .14, .4, .62 * k, .03, v.joint('hips'));
  mesh(new THREE.CylinderGeometry(.22, .23, .05, 10), blue, 0, .02, 0, 1, 1, .85, v.joint('hips'));
  mesh(new THREE.CylinderGeometry(.13, .12, .16, 10), white, 0, .2, -.01, 1, 1, 1, v.joint('head'));
  mesh(round, white, 0, .3, -.01, .14, .06, .14, v.joint('head'));
  const hand = addGroup(THREE, v.joint('rightWrist'), 'Seller bun', 0, -.1, .05);
  mesh(round, bun, 0, 0, 0, .09, .07, .09, hand);
  const fan = addGroup(THREE, v.joint('leftWrist'), 'Seller fan', 0, -.1, .03);
  mesh(round, straw, 0, .1, 0, .16, .18, .02, fan);
  mesh(new THREE.CylinderGeometry(.01, .01, .14, 4), lambert(THREE, 0x6a4428), 0, -.02, 0, 1, 1, 1, fan);
  const act = { offer: 0 };
  let idle = x, fanning = 0, reaction = 0, variation = -1, pending = false;
  const tap = createTapReaction({ duration: 2.4, variations: 2, apply(p, w) { variation = w; reaction = hold(p, [.04, .62], .3); }, rest() { variation = -1; reaction = 0; } });
  const play = w => sound(w ? 'wood' : 'cheer');
  const vendor = {
    id: 'bun-seller', name: 'Bun seller', object: v.object, rig: v.rig, act,
    hit: createHitBox(THREE, v.object, { y: height * .55, radius: .55, name: 'Bun seller hit area' }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } play(tap.trigger()); },
    reset() { idle = x; fanning = 0; tap.reset(); pending = false; act.offer = 0; v.face.reset(); vendor.update(0); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(tap.trigger()); }
      const offer = Math.max(act.offer, variation === 0 ? reaction : 0), fast = variation === 1 ? reaction : 0;
      fanning += step * (3 + 4 * fast);
      v.rig.reset();
      const { turn } = v;
      turn('chest', .03 * Math.sin(idle * 1.4) - .1 * offer);
      turn('head', -.1 * offer, .15 * Math.sin(idle * .5), 0);
      turn('rightShoulder', -.3 - 1.9 * offer, 0, -.1 - .2 * offer);
      turn('rightElbow', -.6 + .3 * offer);
      turn('leftShoulder', -.9, .3, .2);
      turn('leftElbow', -1.2 - (.25 + .2 * fast) * Math.sin(fanning));
      hand.visible = offer > .2;
      v.face.update(step, { expression: 'smile', closed: false, talking: offer > .5 });
    },
  };
  vendor.update(0);
  return vendor;
}

/**
 * A farmer in the rice terraces: a wide straw hat, rolled-up trousers, a hoe. Works the
 * paddy in a slow rhythm. Tap: stops, waves, and wipes his brow (two variations).
 */
export function createFarmer(THREE, scene, kit, { x = 0, z = 0, yaw = 0, ground = 0, sound = () => {} } = {}) {
  const { mesh } = kit;
  const height = 1.7;
  const v = villager(THREE, scene, { id: 'farmer', x, z, yaw, ground, height, preset: 'slim', skin: '#d9a47e', top: '#5a8ab0', bottom: '#3a3a4a', name: 'Farmer' });
  const straw = lambert(THREE, 0xe0c070), straw2 = lambert(THREE, 0xc8a050), wood = lambert(THREE, 0x7a5230), steel = lambert(THREE, 0xa9b4be);
  const hat = addGroup(THREE, v.joint('head'), 'Straw hat', 0, .16, 0);
  mesh(new THREE.ConeGeometry(.42, .2, 12), straw, 0, .04, 0, 1, 1, 1, hat);
  mesh(new THREE.TorusGeometry(.4, .015, 4, 14).rotateX(Math.PI / 2), straw2, 0, -.05, 0, 1, 1, 1, hat);
  const hoe = addGroup(THREE, v.joint('rightWrist'), 'Farmer hoe', 0, -.08, .03);
  hoe.rotation.x = -1.2;
  mesh(new THREE.CylinderGeometry(.02, .02, 1.5, 5), wood, 0, .2, 0, 1, 1, 1, hoe);
  mesh(new THREE.BoxGeometry(.24, .04, .2), steel, 0, .95, .08, 1, 1, 1, hoe);
  let idle = x, work = 0, reaction = 0, variation = -1, waving = 0, pending = false;
  const tap = createTapReaction({ duration: 2.4, variations: 2, apply(p, w) { variation = w; reaction = hold(p, [.05, .65], .3); }, rest() { variation = -1; reaction = 0; } });
  const play = w => sound(w ? 'hum' : 'hello');
  const farmer = {
    id: 'farmer', name: 'Farmer', object: v.object, rig: v.rig,
    hit: createHitBox(THREE, v.object, { y: height * .55, radius: .5, name: 'Farmer hit area' }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } play(tap.trigger()); },
    reset() { idle = x; work = 0; waving = 0; tap.reset(); pending = false; v.face.reset(); farmer.update(0); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step; work += step * 1.6; waving += step * 6;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(tap.trigger()); }
      const r = reaction, digging = 1 - r, dig = .5 + .5 * Math.sin(work);
      v.rig.reset();
      const { turn } = v;
      turn('chest', (.25 + .2 * dig) * digging);
      turn('spine', .15 * digging);
      turn('head', .2 * digging, 0, 0);
      turn('rightShoulder', (-.6 - .6 * dig) * digging, 0, -.1);
      turn('rightElbow', -.8 * digging);
      turn('leftShoulder', (-.5 - .5 * dig) * digging - (variation === 0 ? 2.4 * r : 1.3 * r), 0, variation === 0 ? .4 * r : 0);
      turn('leftElbow', -.9 * digging - (variation === 0 ? .4 * r : 2.1 * r));
      if (variation === 0) turn('leftWrist', 0, 0, .3 * r * Math.sin(waving));
      v.face.update(step, { expression: 'smile', closed: false, talking: false });
    },
  };
  farmer.update(0);
  return farmer;
}

/**
 * Two children flying a kite, as one tap target `id`: the kite (a red and gold swallow
 * with a long tail) flies high on a string from the first child's hand; the second
 * child cheers and jumps. Tap: the kite loops the loop and both children jump.
 */
export function createKiteKids(THREE, scene, kit, { id, x = 0, z = 0, yaw = 0, sound = () => {}, name = 'Kite children' } = {}) {
  const { mesh, round, box } = kit;
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const kids = [[-.4, 0, '#e8963a', '#f1e2c2'], [.45, .3, '#5ab06a', '#3a4a6a']].map(([dx, dz, top, bottom], i) => {
    const height = 1.22;
    const rig = createHumanoidCharacter({
      version: 1, id: `kid-${i}`,
      body: { preset: 'slim', height, headSize: 1.32 },
      face: { preset: 'round', expression: 'smile', noseShape: 'button', eyebrowShape: 'natural', eyeSize: 1.15 },
      skin: { color: ['#eec6a2', '#d9a47e'][i] }, hair: { style: i ? 'bun' : 'short', color: '#2a1a14' },
      clothing: { top: { style: 'long_sleeve_shirt', color: top }, bottom: { style: 'trousers', color: bottom }, footwear: { style: 'shoes', color: '#2a2a32' } },
    });
    const kid = addGroup(THREE, object, 'Kite child', dx, 0, dz, i ? -.4 : 0);
    const body = addGroup(THREE, kid, 'Kite child body');
    body.add(rig.root);
    return { rig, body, turn: createRigRotator(rig), face: createNpcFace(rig), phase: i * 1.6 };
  });
  // The kite: a swallow shape with a tail of ribbons, on a string from the first child.
  const red = lambert(THREE, 0xd8402a), gold = lambert(THREE, 0xf0c040), blue = lambert(THREE, 0x3a6aa0);
  const kite = addGroup(THREE, object, 'Kite', -.4, 5.2, -2.6);
  const kiteBody = addGroup(THREE, kite, 'Kite body');
  mesh(box, red, 0, 0, 0, .9, .5, .03, kiteBody).rotation.z = .2;
  mesh(box, red, 0, 0, 0, .9, .5, .03, kiteBody).rotation.z = -.2;
  mesh(round, gold, 0, .05, .02, .14, .22, .03, kiteBody);
  mesh(box, blue, 0, -.4, 0, .18, .4, .02, kiteBody);
  const tail = [0, 1, 2, 3, 4].map(i => { const t = addGroup(THREE, kiteBody, 'Kite tail', 0, -.6 - i * .25, 0); mesh(box, i % 2 ? gold : red, 0, 0, 0, .14, .04, .02, t); return t; });
  const stringMat = lambert(THREE, 0xf4f0e8);
  const line = mesh(new THREE.CylinderGeometry(.006, .006, 1, 3), stringMat, 0, 0, 0, 1, 1, 1, object);
  line.name = 'Kite string';
  const hand = new THREE.Vector3(), top = new THREE.Vector3(), mid = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  let clock = 0, loop = 0, pending = false;
  const tap = createTapReaction({ duration: 2.6, apply(p) { loop = p; }, rest() { loop = 0; } });
  const group = {
    id, object, name,
    hit: createHitBox(THREE, object, { y: .7, radius: 1.1, name: `${name} hit area` }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } tap.trigger(); sound('whoosh'); },
    reset() { clock = 0; loop = 0; tap.reset(); pending = false; for (const k of kids) k.face.reset(); group.update(0); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      clock += step;
      tap.update(step);
      if (pending && !tap.active) { pending = false; tap.trigger(); sound('whoosh'); }
      const l = smooth(clamp01(loop / .8)), jump = Math.sin(Math.PI * clamp01(loop / .6));
      // The kite drifts and dips on the wind; a tap sends it round a loop.
      const a = l * TAU;
      kite.position.set(-.4 + .5 * Math.sin(clock * .5) + .9 * Math.sin(a), 5.2 + .3 * Math.sin(clock * .8) + .9 * (1 - Math.cos(a)), -2.6);
      kiteBody.rotation.set(0, 0, .15 * Math.sin(clock * .9) + a);
      tail.forEach((t, i) => { t.rotation.z = .25 * Math.sin(clock * 2.2 - i * .7); });
      kids.forEach(({ rig, body, turn, face, phase }, i) => {
        rig.reset();
        body.position.y = .18 * jump * (i ? 1 : .6) + (i ? .04 * Math.max(0, Math.sin(clock * 3 + phase)) : 0);
        turn('head', -.45, i ? .3 : 0, 0);
        if (i === 0) { turn('rightShoulder', -2, 0, -.2); turn('rightElbow', -.3); turn('leftShoulder', -.6, 0, .1); turn('leftElbow', -.8); }
        else { const cheer = .5 + .5 * jump; turn('leftShoulder', -2.4 * cheer, 0, .4); turn('rightShoulder', -2.4 * cheer, 0, -.4); }
        face.update(step, { expression: 'smile', closed: false, talking: jump > .3 });
      });
      // The string from the first child's hand to the kite.
      object.updateWorldMatrix(true, true);
      kids[0].rig.joints.get('rightWrist').getWorldPosition(hand); object.worldToLocal(hand);
      kite.getWorldPosition(top); object.worldToLocal(top);
      mid.addVectors(hand, top).multiplyScalar(.5);
      dir.subVectors(top, hand);
      line.position.copy(mid);
      line.scale.set(1, dir.length(), 1);
      line.quaternion.setFromUnitVectors(up, dir.normalize());
    },
  };
  group.update(0);
  return group;
}

/** A water buffalo: a dark grey body, big curved horns, a nose ring. Grazes; a tap: lifts its head, moos and swishes its tail. */
export function createBuffalo(THREE, scene, kit, { x = 0, z = 0, yaw = 0, ground = 0, sound = () => {} } = {}) {
  const { mesh, matte, round, box } = kit;
  const coat = matte(0x5a5a62), coat2 = matte(0x4a4a52), horn = matte(0xe2d6b8), dark = matte(0x1e1e24), pink = matte(0xb88a8a), gold = matte(0xe0b041);
  const object = addGroup(THREE, scene, 'Water buffalo', x, ground, z, yaw);
  const body = addGroup(THREE, object, 'Buffalo body', 0, .9, 0);
  mesh(round, coat, 0, 0, 0, .5, .45, .85, body);
  mesh(round, coat2, 0, .12, .45, .45, .4, .4, body);
  [[-.3, .5], [.3, .5], [-.3, -.55], [.3, -.55]].forEach(([lx, lz]) => {
    const leg = addGroup(THREE, object, 'Buffalo leg', lx, .7, lz);
    mesh(box, coat2, 0, -.35, 0, .16, .7, .18, leg);
    mesh(box, dark, 0, -.68, .02, .17, .08, .19, leg);
  });
  const neck = addGroup(THREE, body, 'Buffalo neck', 0, .05, .8);
  const head = addGroup(THREE, neck, 'Buffalo head', 0, -.05, .25);
  mesh(round, coat, 0, 0, 0, .24, .24, .3, head);
  mesh(round, pink, 0, -.08, .26, .17, .13, .1, head);
  for (const s of [-1, 1]) {
    mesh(round, dark, s * .07, -.06, .35, .025, .02, .01, head);
    mesh(round, dark, s * .14, .08, .2, .035, .035, .02, head);
    const h = mesh(new THREE.TorusGeometry(.22, .045, 5, 10, Math.PI * .8), horn, s * .2, .2, -.05, 1, 1, 1, head);
    h.rotation.set(0, s < 0 ? Math.PI : 0, .4);
    mesh(round, coat2, s * .26, .06, -.04, .1, .05, .07, head);
  }
  mesh(new THREE.TorusGeometry(.05, .012, 4, 10), gold, 0, -.14, .33, 1, 1, 1, head);
  const tail = addGroup(THREE, body, 'Buffalo tail', 0, .1, -.84);
  mesh(new THREE.CylinderGeometry(.02, .03, .6, 4), coat2, 0, -.3, 0, 1, 1, 1, tail);
  mesh(round, dark, 0, -.62, 0, .05, .08, .05, tail);
  let idle = x, swish = 0, lift = 0, pending = false;
  const tap = createTapReaction({ duration: 2.4, apply(p) { lift = hold(p, [.05, .7], .3); }, rest() { lift = 0; } });
  const buffalo = {
    id: 'water-buffalo', name: 'Water buffalo', object,
    hit: createHitBox(THREE, object, { y: .9, radius: .9, name: 'Buffalo hit area' }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } tap.trigger(); sound('hum'); },
    reset() { idle = x; swish = 0; tap.reset(); pending = false; lift = 0; buffalo.update(0); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step; swish += step * (1.6 + 2.4 * lift);
      tap.update(step);
      if (pending && !tap.active) { pending = false; tap.trigger(); sound('hum'); }
      const graze = (1 - lift) * (.6 + .2 * Math.sin(idle * .5));
      neck.rotation.x = .7 * graze - .2 * lift;
      head.rotation.x = .2 * graze;
      head.rotation.y = .15 * Math.sin(idle * .4) * (1 - lift);
      tail.rotation.x = .2 + .2 * lift;
      tail.rotation.z = (.15 + .35 * lift) * Math.sin(swish);
      body.position.y = .9 + .01 * Math.sin(idle * 1.2);
    },
  };
  buffalo.update(0);
  return buffalo;
}

