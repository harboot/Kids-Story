import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// The court of the Dragon King under the sea (scene 4): the friendly Dragon King, his
// shrimp guards and crab guards. Original designs. The king is a Universal Humanoid with
// a dragon head of his own on the head joint (like Wukong's monkey head), a long robe
// and a tail; the guards are small figures of their own.
const TAU = Math.PI * 2;
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

/**
 * The Dragon King: a jade-green dragon head with golden horns, long swaying whiskers, a
 * teal mane, a golden crown; a sea-blue robe with gold trim and a dragon's tail. Channels
 * in `act` (0..1, set by the scene): welcome (opens his arms), gape (jaw drops, hands up
 * in surprise), point, laugh. Tap: a big laugh with his whiskers wiggling, then a proud
 * stroke of his whiskers (two variations).
 */
export function createDragonKing(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, round, box, facet } = kit;
  const height = 1.84, k = height / 1.82;
  const rig = createHumanoidCharacter({
    version: 1, id: 'dragon-king',
    body: { preset: 'normal', height, headSize: 1, handSize: 1.15 },
    skin: { color: '#4fa88a' }, hair: { style: 'bald', color: '#000000' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#2f5f9a' }, bottom: { style: 'trousers', color: '#2f5f9a' },
      footwear: { style: 'shoes', color: '#e0b041' } },
  }, { hooks: { parts: { head() {}, hair() {} } } });
  const object = addGroup(THREE, scene, 'Dragon King', x, 0, z, yaw);
  const body = addGroup(THREE, object, 'Dragon King body');
  body.add(rig.root);
  const joint = name => rig.joints.get(name);
  const headJoint = joint('head'), hips = joint('hips'), chest = joint('chest');
  const jade = lambert(THREE, 0x4fa88a), jade2 = lambert(THREE, 0x3a8a70), cream = lambert(THREE, 0xeedfa8), gold = lambert(THREE, 0xe8b83a, { emissive: 0x2a1a00 });
  const teal = lambert(THREE, 0x2a8a9a), dark = lambert(THREE, 0x1e2a2a), white = lambert(THREE, 0xffffff), amber = lambert(THREE, 0xf0a020), red = lambert(THREE, 0xd8283a);
  const robe = lambert(THREE, 0x2f5f9a), trim = lambert(THREE, 0x6ad0c0);
  // The head.
  const r = .3;
  const head = addGroup(THREE, headJoint, 'Dragon head', 0, r * .7, r * .1);
  mesh(round, jade, 0, 0, 0, r, r * .88, r * .95, head);
  mesh(round, jade, 0, -r * .2, r * .78, r * .56, r * .38, r * .62, head);
  mesh(round, jade2, 0, -r * .05, r * 1.2, r * .4, r * .26, r * .24, head);
  for (const s of [-1, 1]) mesh(round, dark, s * r * .16, -r * .02, r * 1.4, r * .06, r * .05, r * .03, head);
  const jaw = addGroup(THREE, head, 'Dragon jaw', 0, -r * .45, r * .3);
  mesh(round, cream, 0, -r * .05, r * .5, r * .48, r * .18, r * .55, jaw);
  for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(r * .05, r * .14, 4), white, s * r * .3, r * .1, r * .9, 1, 1, 1, jaw);
  mesh(round, cream, 0, -r * .18, r * .15, r * .22, r * .22, r * .18, jaw); // a little beard
  const eyes = [-1, 1].map(s => {
    const eye = addGroup(THREE, head, 'Dragon eye', s * r * .42, r * .25, r * .7);
    mesh(round, white, 0, 0, 0, r * .2, r * .2, r * .12, eye);
    mesh(round, amber, 0, 0, r * .08, r * .13, r * .14, r * .06, eye);
    mesh(round, dark, 0, 0, r * .12, r * .06, r * .1, r * .03, eye);
    mesh(round, white, s * -r * .03, r * .05, r * .14, r * .03, r * .03, r * .01, eye);
    mesh(box, gold, 0, r * .22, r * .02, r * .34, r * .06, r * .08, eye).rotation.z = s * -.25;
    return eye;
  });
  // Golden branching horns, a teal mane and the crown.
  for (const s of [-1, 1]) {
    const horn = addGroup(THREE, head, 'Dragon horn', s * r * .45, r * .6, -r * .2);
    horn.rotation.set(-.5, 0, -s * .45);
    mesh(new THREE.ConeGeometry(r * .1, r * .9, 5), cream, 0, r * .45, 0, 1, 1, 1, horn);
    mesh(new THREE.ConeGeometry(r * .07, r * .45, 5), cream, s * r * .1, r * .45, r * .08, 1, 1, 1, horn).rotation.set(.6, 0, -s * .5);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - .5) * 2.6;
    mesh(facet, teal, Math.sin(a) * r * .9, r * (.2 - Math.abs(a) * .12), -Math.cos(a) * r * .7, r * .2, r * .34, r * .16, head).rotation.set(-.4, a, 0);
  }
  const crown = addGroup(THREE, head, 'Dragon crown', 0, r * .82, 0);
  mesh(new THREE.CylinderGeometry(r * .32, r * .36, r * .22, 8), gold, 0, 0, 0, 1, 1, 1, crown);
  for (let i = 0; i < 5; i++) { const a = (i - 2) * .5; mesh(new THREE.ConeGeometry(r * .06, r * .22, 4), gold, Math.sin(a) * r * .3, r * .18, Math.cos(a) * r * .3, 1, 1, 1, crown); }
  mesh(round, red, 0, 0, r * .36, r * .07, r * .07, r * .04, crown);
  // Long whiskers in named links (they sway, and wiggle when he laughs).
  const whiskers = [-1, 1].map(s => {
    const links = [];
    let link = addGroup(THREE, head, 'Dragon whisker', s * r * .36, -r * .14, r * 1.1);
    link.rotation.set(.3, s * .9, 0);
    for (let i = 0; i < 4; i++) {
      const next = addGroup(THREE, link, 'Dragon whisker link', 0, 0, i ? r * .32 : 0);
      mesh(new THREE.CylinderGeometry(r * .02, r * .025, r * .34, 4).rotateX(Math.PI / 2), cream, 0, 0, r * .16, 1, 1, 1, next);
      links.push(next);
      link = next;
    }
    return { links, s };
  });
  // A long robe with gold hem and sea-green trim, a gold belt, wide sleeves, a wave collar.
  mesh(new THREE.CylinderGeometry(.21 * k, .38 * k, .9 * k, 12), robe, 0, -.38 * k, 0, 1, 1, .82, hips);
  mesh(new THREE.CylinderGeometry(.385 * k, .39 * k, .07, 12), gold, 0, -.82 * k, 0, 1, 1, .82, hips);
  mesh(new THREE.CylinderGeometry(.22 * k, .22 * k, .1, 12), gold, 0, .02, 0, 1, 1, .85, hips);
  mesh(round, red, 0, .02, .19, .05, .05, .03, hips);
  mesh(box, robe, 0, -.04, .01, .46, .46, .31, chest);
  for (const s of [-1, 1]) mesh(box, trim, s * .06, -.02, .16, .06, .4, .02, chest).rotation.z = s * .45;
  mesh(new THREE.TorusGeometry(.13, .04, 5, 12).rotateX(Math.PI / 2), trim, 0, .2, 0, 1, 1, 1, chest);
  for (const side of ['left', 'right']) {
    mesh(new THREE.CylinderGeometry(.09, .17, .28, 8), robe, 0, -.16, 0, 1, 1, 1, joint(`${side}Elbow`));
    mesh(new THREE.CylinderGeometry(.171, .172, .04, 8), gold, 0, -.3, 0, 1, 1, 1, joint(`${side}Elbow`));
  }
  // A dragon's tail coming out from under the robe behind him.
  const tail = [];
  let link = addGroup(THREE, hips, 'Dragon tail', 0, -.55 * k, -.28);
  for (let i = 0; i < 6; i++) {
    const next = addGroup(THREE, link, 'Dragon tail link', 0, 0, i ? -.2 : 0);
    const w = .11 - i * .014;
    mesh(round, jade, 0, 0, -.1, w, w * .8, .14, next);
    mesh(new THREE.ConeGeometry(.04, .1, 4), teal, 0, w * .8, -.1, 1, 1, 1, next);
    tail.push(next);
    link = next;
  }
  const turn = createRigRotator(rig);
  const act = { welcome: 0, gape: 0, point: 0, laugh: 0 };
  let idle = x, wiggle = 0, blink = 0, reaction = 0, variation = -1, pending = false;
  const tap = createTapReaction({ duration: 2.4, variations: 2,
    apply(p, v) { reaction = hold(p, [.04, .62], .3); variation = v; }, rest() { reaction = 0; variation = -1; } });
  const play = v => sound(v ? 'bow' : 'laugh');
  const king = {
    id: 'dragon-king', name: 'Dragon King', object, rig, head, height, act,
    hit: createHitBox(THREE, object, { y: height * .55, radius: .55, name: 'Dragon King hit area' }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } play(tap.trigger()); },
    reset() {
      idle = x; wiggle = 0; blink = 0; tap.reset(); pending = false;
      for (const key of Object.keys(act)) act[key] = 0;
      king.update(0);
    },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step; wiggle += step * 7; blink += step;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(tap.trigger()); }
      rig.reset();
      const laugh = Math.max(act.laugh, variation === 0 ? reaction : 0), stroke = variation === 1 ? reaction : 0;
      const breathe = Math.sin(idle * 1.4);
      body.position.y = .03 * laugh * Math.abs(Math.sin(wiggle * .6));
      turn('chest', .03 * breathe - .12 * laugh - .1 * act.gape);
      turn('head', -.2 * laugh - .12 * act.gape + .05 * breathe, .1 * Math.sin(idle * .5), 0);
      // Arms: open in welcome, up in surprise, on the belly to laugh, a hand to the whiskers, pointing.
      turn('leftShoulder', -.5 * act.welcome - 1.6 * act.gape - .5 * laugh - 1.3 * stroke, 0, .9 * act.welcome + .4 * act.gape - .3 * laugh);
      turn('leftElbow', -.4 * act.welcome - 1.4 * act.gape - 1.5 * laugh - 1.8 * stroke);
      turn('rightShoulder', -.5 * act.welcome - 1.6 * act.gape - .5 * laugh - 1.5 * act.point, 0, -.9 * act.welcome - .4 * act.gape + .3 * laugh);
      turn('rightElbow', -.4 * act.welcome - 1.4 * act.gape - 1.5 * laugh - .1 * act.point);
      jaw.rotation.x = .45 * Math.max(act.gape, laugh * (.6 + .4 * Math.sin(wiggle)));
      whiskers.forEach(({ links, s }) => links.forEach((part, i) => {
        part.rotation.x = (i ? .25 : .3) + .12 * Math.sin(idle * 1.3 + i * .8) + .25 * laugh * Math.sin(wiggle + i);
        if (i) part.rotation.y = s * (.1 * Math.sin(idle + i) + .3 * stroke);
      }));
      tail.forEach((part, i) => { part.rotation.y = .25 * Math.sin(idle * 1.1 + i * .6); part.rotation.x = i ? -.06 : .4; });
      const shut = (blink % 4.1) < .14 || laugh > .5;
      for (const eye of eyes) eye.scale.y = shut ? .15 : 1 + .25 * act.gape;
    },
  };
  king.update(0);
  return king;
}

/**
 * A shrimp guard standing on its fan tail: a curved pink-orange body in segments, a
 * helmet, eyes on stalks, long antennae, little legs and a halberd. `pose.offer` (0..1)
 * holds the weapon out in front (the opening). Tap: a salute, then a funny backward
 * tumble that lands it on its tail again (two variations).
 */
export function createShrimpGuard(THREE, scene, kit, { id, x = 0, z = 0, yaw = 0, sound = () => {}, weapon = 'halberd', name = 'Shrimp guard' } = {}) {
  const { mesh, round, box } = kit;
  const shell = lambert(THREE, 0xf08a5a), shell2 = lambert(THREE, 0xf6a87a), belly = lambert(THREE, 0xffd8b8), dark = lambert(THREE, 0x1e1e24);
  const gold = lambert(THREE, 0xe8b83a), red = lambert(THREE, 0xc8352a), steel = lambert(THREE, 0xb7c2cc), wood = lambert(THREE, 0x7a5230);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const tumble = addGroup(THREE, object, 'Shrimp tumble', 0, .8, 0);
  const body = addGroup(THREE, tumble, 'Shrimp body', 0, -.8, 0);
  // The fan tail it stands on, then body segments curving up, a red sash.
  for (let i = 0; i < 5; i++) { const a = (i - 2) * .38; mesh(round, shell2, Math.sin(a) * .16, .05, Math.cos(a) * .12 - .08, .1, .04, .2, body).rotation.y = a; }
  for (let i = 0; i < 6; i++) {
    const y = .16 + i * .17, w = .2 + Math.sin(i / 5 * Math.PI) * .07;
    mesh(round, i % 2 ? shell : shell2, 0, y, -.08 + Math.sin(i * .55) * .1, w, .11, w * .85, body);
    mesh(round, belly, 0, y, .1 + Math.sin(i * .55) * .1, w * .6, .08, .05, body);
  }
  mesh(box, red, 0, .62, .05, .5, .07, .38, body).rotation.x = .1;
  // Head: a carapace with a pointed rostrum, eyes on stalks, antennae, a little gold helmet.
  const head = addGroup(THREE, body, 'Shrimp head', 0, 1.2, .05);
  mesh(round, shell, 0, 0, 0, .2, .18, .24, head);
  mesh(new THREE.ConeGeometry(.04, .3, 4), shell2, 0, .04, .3, 1, 1, 1, head).rotation.x = Math.PI / 2 - .2;
  for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.02, .02, .14, 4), shell, s * .12, .14, .1, 1, 1, 1, head).rotation.z = -s * .4;
    mesh(round, dark, s * .16, .21, .12, .05, .05, .05, head);
    mesh(round, lambert(THREE, 0xffffff), s * .17, .23, .155, .015, .015, .01, head);
  }
  mesh(new THREE.CylinderGeometry(.14, .2, .12, 8), gold, 0, .15, -.03, 1, 1, 1, head);
  mesh(new THREE.ConeGeometry(.04, .14, 4), red, 0, .27, -.03, 1, 1, 1, head);
  const antennae = [-1, 1].map(s => {
    const a = addGroup(THREE, head, 'Shrimp antenna', s * .06, .05, .2);
    a.rotation.set(-.9, s * .5, 0);
    mesh(new THREE.CylinderGeometry(.008, .012, .9, 4), shell2, 0, .45, 0, 1, 1, 1, a);
    return { a, s };
  });
  // Little legs down the front, and two arms: the right one holds the weapon.
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) mesh(box, shell2, s * .1, .3 + i * .12, .16, .03, .1, .03, body).rotation.x = -.5;
  const arms = [-1, 1].map(s => {
    const arm = addGroup(THREE, body, 'Shrimp arm', s * .22, .92, .05);
    mesh(new THREE.CylinderGeometry(.035, .03, .34, 5), shell, 0, -.17, 0, 1, 1, 1, arm);
    mesh(round, shell2, 0, -.36, .02, .05, .05, .05, arm);
    return arm;
  });
  const grip = addGroup(THREE, arms[1], 'Shrimp grip', 0, -.36, .04);
  const gear = addGroup(THREE, grip, weapon === 'sword' ? 'Guard sword' : 'Guard halberd');
  if (weapon === 'sword') {
    mesh(box, steel, 0, .38, 0, .06, .6, .015, gear);
    mesh(box, gold, 0, .07, 0, .2, .04, .05, gear);
    mesh(box, wood, 0, -.04, 0, .04, .16, .04, gear);
  } else {
    mesh(new THREE.CylinderGeometry(.02, .02, 1.7, 5), wood, 0, .3, 0, 1, 1, 1, gear);
    mesh(new THREE.ConeGeometry(.05, .26, 4), steel, 0, 1.25, 0, 1, 1, 1, gear);
    mesh(box, steel, .08, 1.05, 0, .14, .16, .015, gear);
    mesh(round, red, 0, 1.08, 0, .05, .05, .05, gear);
  }
  const pose = { offer: 0 };
  let idle = x * 1.7 + z, flip = 0, salute = 0, pending = false, variation = -1;
  const tap = createTapReaction({ duration: 2.4, variations: 2,
    apply(p, v) { variation = v; salute = v === 0 ? hold(p, [.04, .62], .3) : 0; flip = v === 1 ? smooth(Math.min(1, Math.max(0, (p - .1) / .7))) : 0; },
    rest() { salute = 0; flip = 0; variation = -1; } });
  const play = v => sound(v ? 'boing' : 'bow');
  const guard = {
    id, name, object, pose,
    hit: createHitBox(THREE, object, { y: .8, radius: .45, name: `${name} hit area` }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } play(tap.trigger()); },
    reset() { idle = x * 1.7 + z; tap.reset(); pending = false; flip = salute = 0; pose.offer = 0; guard.update(0); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(tap.trigger()); }
      // The tumble: a backward roll round its middle, with a little hop.
      tumble.rotation.x = -flip * TAU;
      tumble.position.y = .8 + .5 * Math.sin(flip * Math.PI);
      body.position.y = -.8 + .03 * Math.sin(idle * 2.2);
      head.rotation.x = .08 * Math.sin(idle * 1.1);
      antennae.forEach(({ a, s }, i) => { a.rotation.y = s * (.5 + .15 * Math.sin(idle * 1.7 + i)); });
      // Left arm salutes; the right holds the weapon upright, or out in front to offer it.
      arms[0].rotation.set(-2.4 * salute, 0, .2 + .4 * salute);
      arms[1].rotation.set(-.35 - 1.1 * pose.offer, 0, -.2);
      gear.rotation.x = .35 + .3 * pose.offer;
    },
  };
  guard.update(0);
  return guard;
}

/** A crab guard: a wide red shell, eyes on stalks, big claws and six legs. It shuffles; a tap raises and clacks its claws. */
export function createCrab(THREE, scene, kit, { id, x = 0, z = 0, yaw = 0, sound = () => {}, name = 'Crab guard', color = 0xd8483a } = {}) {
  const { mesh, round, box } = kit;
  const shell = lambert(THREE, color), shell2 = lambert(THREE, 0xe86a4a), belly = lambert(THREE, 0xf6c8a0), dark = lambert(THREE, 0x1e1e24), white = lambert(THREE, 0xffffff);
  const object = addGroup(THREE, scene, name, x, 0, z, yaw);
  const body = addGroup(THREE, object, 'Crab body', 0, .42, 0);
  mesh(round, shell, 0, 0, 0, .42, .2, .32, body);
  mesh(round, belly, 0, -.1, .02, .34, .1, .26, body);
  for (let i = 0; i < 4; i++) mesh(round, shell2, -.24 + i * .16, .14, .06 - Math.abs(i - 1.5) * .04, .07, .04, .06, body);
  const eyes = [-1, 1].map(s => {
    const stalk = addGroup(THREE, body, 'Crab eye', s * .12, .14, .22);
    mesh(new THREE.CylinderGeometry(.02, .025, .2, 5), shell, 0, .1, 0, 1, 1, 1, stalk);
    mesh(round, white, 0, .22, 0, .06, .06, .06, stalk);
    mesh(round, dark, 0, .23, .04, .03, .03, .02, stalk);
    return stalk;
  });
  mesh(new THREE.TorusGeometry(.06, .012, 4, 8, Math.PI), dark, 0, -.02, .32, 1, 1, 1, body).rotation.z = Math.PI;
  const claws = [-1, 1].map(s => {
    const arm = addGroup(THREE, body, 'Crab claw arm', s * .4, .02, .14);
    mesh(new THREE.CylinderGeometry(.04, .05, .3, 5), shell, s * .12, .04, .08, 1, 1, 1, arm).rotation.set(.8, 0, s * 1);
    const claw = addGroup(THREE, arm, 'Crab claw', s * .22, .12, .26);
    mesh(round, shell, 0, 0, 0, .14, .11, .17, claw);
    const pincer = addGroup(THREE, claw, 'Crab pincer', 0, .04, .12);
    mesh(round, shell2, 0, .04, .08, .05, .03, .1, pincer);
    mesh(round, shell2, 0, -.06, .12, .06, .04, .1, claw);
    return { arm, claw, pincer, s };
  });
  const legs = [];
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const leg = addGroup(THREE, body, 'Crab leg', s * .34, -.05, .1 - i * .14);
    mesh(box, shell, s * .14, 0, 0, .28, .04, .04, leg).rotation.z = -s * .2;
    mesh(box, shell, s * .3, -.17, 0, .04, .3, .04, leg).rotation.z = s * .3;
    legs.push({ leg, s, i });
  }
  let idle = x + z * 2, raise = 0, clack = 0, pending = false;
  const tap = createTapReaction({ duration: 2.2, apply(p) { raise = hold(p, [.04, .62], .3); }, rest() { raise = 0; } });
  const crab = {
    id, name, object,
    hit: createHitBox(THREE, object, { y: .45, radius: .6, name: `${name} hit area` }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } tap.trigger(); sound('clack'); },
    reset() { idle = x + z * 2; clack = 0; tap.reset(); raise = 0; pending = false; crab.update(0); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step; clack += step * 7 * raise;
      tap.update(step);
      if (pending && !tap.active) { pending = false; tap.trigger(); sound('clack'); }
      // A sideways shuffle on the spot, legs stepping.
      body.position.x = .06 * Math.sin(idle * 1.2);
      body.position.y = .42 + .02 * Math.abs(Math.sin(idle * 2.4)) + .08 * raise;
      legs.forEach(({ leg, s, i }) => { leg.rotation.z = s * .15 * Math.sin(idle * 2.4 + i * 2); });
      claws.forEach(({ arm, pincer, s }) => {
        arm.rotation.set(-1.1 * raise, 0, s * -.6 * raise);
        pincer.rotation.x = -.35 * (.5 + .5 * Math.sin(clack + (s > 0 ? 1 : 0))) * raise - .08;
      });
      eyes.forEach((eye, i) => { eye.rotation.z = .12 * Math.sin(idle * 1.5 + i); });
    },
  };
  crab.update(0);
  return crab;
}

