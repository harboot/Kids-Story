import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createPrinceCharacter } from './ship.js';

// Scene 6: the prince's marble palace by the sea at dusk, its stone steps down
// into the water, a small boat and two swans. The palace front faces +Z in its own
// group; the scene turns it toward the sea.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
export const DUSK = Object.freeze({ sand: 0xd8b48a, wetSand: 0xa88a6a, grass: 0x6f9a5c, sea: 0x41608f, seaGlow: 0x2a1a30,
  horizon: 0xff9466, sky: 0x3d4a8a, fog: 0xd98f8a, cloud: 0xffc2a8 });

/**
 * The palace. Tapping any part of it lights the windows one by one (left to right,
 * then right to left) and brings the prince out onto the balcony to look over the
 * sea; both last about five seconds. The balcony is also returned as its own target.
 */
export function createPalace({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { x, y, z, yaw, scale = 1, prince: withPrince = true }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Palace', x, y, z, yaw);
  root.scale.setScalar(scale);
  const marble = matte(0xf2ece0), shade = matte(0xd9d0c2), roof = matte(0x4f8fa8), gold = matte(0xe8b84a), dark = matte(0x3a3148);
  // Terrace (reaching down into the slope) and the stone steps into the sea.
  mesh(kit.box, shade, 0, -.6, 0, 5.4, 2, 3.8, root);
  for (let k = 0; k < 6; k++) {
    const top = .4 - (k + 1) * .28;
    mesh(kit.box, k % 2 ? shade : marble, 0, (top - 2.4) / 2, 1.9 + .3 * k + .15, 1.6, top + 2.4, .3, root);
  }
  // Main hall, two round towers with pointed roofs, and a dome.
  mesh(kit.box, marble, 0, 1.5, -.4, 3.6, 2.2, 2.2, root);
  mesh(kit.box, shade, 0, 2.65, -.4, 3.8, .12, 2.4, root);
  const towerShape = new THREE.CylinderGeometry(.55, .6, 3.4, 8).translate(0, 1.7, 0);
  const roofShape = new THREE.ConeGeometry(.75, 1.3, 8).translate(0, .65, 0);
  for (const side of [-1, 1]) {
    mesh(towerShape, marble, side * 2.15, .4, -.4, 1, 1, 1, root);
    mesh(roofShape, roof, side * 2.15, 3.8, -.4, 1, 1, 1, root);
    mesh(kit.round, gold, side * 2.15, 5.15, -.4, .08, .08, .08, root);
  }
  mesh(new THREE.SphereGeometry(1, 10, 5, 0, TAU, 0, Math.PI / 2), roof, 0, 2.7, -.4, 1.05, .95, 1.05, root);
  mesh(kit.round, gold, 0, 3.75, -.4, .12, .12, .12, root);
  for (let k = 0; k < 6; k++) if (k !== 2 && k !== 3) mesh(new THREE.CylinderGeometry(.09, .11, 2.2, 6), marble, -1.55 + k * .62, 1.5, .78, 1, 1, 1, root);

  // Windows: each its own material so they can light up one by one.
  const spots = [[-1.25, .95], [-.6, .95], [.6, .95], [1.25, .95], [-1.25, 2.05], [1.25, 2.05], [-2.15, 2.9], [2.15, 2.9]];
  const windows = spots.map(([wx, wy]) => {
    const material = new THREE.MeshLambertMaterial({ color: 0xffe2a0, emissive: 0xffb84a, emissiveIntensity: .35, flatShading: true });
    const tower = Math.abs(wx) > 2;
    const pane = mesh(kit.box, material, wx, wy, tower ? .16 : .71, .34, .55, .06, root);
    mesh(kit.box, marble, wx, wy + .33, tower ? .17 : .72, .42, .08, .07, root);
    return { material, pane, order: (wx + 2.2) / 4.4 };
  });
  const hit = createHitBox(THREE, root, { radius: 3, y: 2.2, name: 'palace hit area' }); // the whole palace, towers included
  hit.position.z = -.2;
  let lit = 0, direction = 1;
  const LONG = 4.8;
  const glowReaction = createTapReaction({ duration: LONG, variations: 2,
    apply(t, variation) { lit = t; direction = variation ? -1 : 1; },
    rest() { lit = 0; } });

  // The balcony above the door, with the prince just inside.
  const balcony = addGroup(THREE, root, 'Balcony', 0, 1.75, .95);
  mesh(kit.box, marble, 0, 0, 0, 1.5, .12, .55, balcony);
  mesh(kit.box, shade, 0, .28, .25, 1.5, .06, .06, balcony);
  for (let k = 0; k < 7; k++) mesh(kit.box, marble, -.66 + k * .22, .14, .25, .05, .28, .05, balcony);
  mesh(kit.box, dark, 0, .45, -.25, .6, .8, .04, balcony); // the doorway
  mesh(kit.box, marble, 0, -.5, .05, 1.2, .9, .05, balcony); // the door below, under the balcony
  mesh(kit.box, dark, 0, -.55, .08, .5, .8, .03, balcony);
  const princeRig = createPrinceCharacter({ expression: 'smile' });
  const prince = addGroup(THREE, balcony, 'Prince on the balcony', 0, .06, -.4);
  prince.scale.setScalar(.6);
  prince.add(princeRig.root);
  prince.visible = false;
  const turn = createRigRotator(princeRig);
  const balconyHit = createHitBox(THREE, balcony, { radius: .95, y: .4, name: 'balcony hit area' });
  let out = 0, gaze = 0, breathe = 0;
  const balconyReaction = createTapReaction({ duration: LONG, variations: 2,
    apply(t, variation) {
      out = smooth(t / .14) * (1 - smooth((t - .86) / .14));
      gaze = smooth((t - .15) / .12) * (1 - smooth((t - .74) / .12)) * (variation ? -1 : 1);
    },
    rest() { out = 0; gaze = 0; } });

  const at = new THREE.Vector3();
  return {
    root,
    palace: {
      id: 'palace', object: root, hit,
      onTap() { glowReaction.trigger(); if (withPrince) balconyReaction.trigger(); sound('palace'); },
    },
    balcony: {
      id: 'balcony', object: balcony, hit: balconyHit,
      onTap() { balconyReaction.trigger(); sound('balcony'); },
    },
    update(dt) {
      glowReaction.update(dt);
      balconyReaction.update(dt);
      breathe += dt * 1.2;
      // A bright band moves across the windows, each one glowing up then settling.
      for (const w of windows) {
        const along = direction > 0 ? w.order : 1 - w.order;
        // Each window lights as the band reaches it and stays lit, then all settle together.
        const glow = lit ? smooth((lit - along * .5) / .08) * (1 - smooth((lit - .84) / .16)) : 0;
        w.material.emissiveIntensity = .35 + glow * (reducedMotion() ? .4 : 1.1);
        if (glow > .97 && !w.sparkled) { w.sparkled = true; sparkles?.emit(w.pane.getWorldPosition(at), { amount: 3, spread: .25, tint: 0xffd88a }); }
        if (!lit) w.sparkled = false;
      }
      prince.visible = out > .01;
      prince.position.z = -.4 + .55 * out;
      princeRig.reset();
      princeRig.life(dt);
      turn('head', -.05 + Math.sin(breathe) * .03, .55 * gaze, 0);
      turn('leftShoulder', -.35 * Math.abs(gaze), 0, .15); turn('rightShoulder', -.35 * Math.abs(gaze), 0, -.15);
      turn('leftElbow', -.9 * Math.abs(gaze)); turn('rightElbow', -.9 * Math.abs(gaze)); // hands on the rail
    },
    reset() { glowReaction.reset(); balconyReaction.reset(); },
  };
}

/** A small rowing boat with a pennant. Taps: it rocks with the flag streaming, then turns slowly about. */
export function createBoat({ THREE, scene, kit, sea, splash, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Little boat', x, 0, z, yaw);
  const hull = addGroup(THREE, root, 'Boat hull');
  const wood = matte(0x9a6a44), trim = matte(0xf2ece0), red = new THREE.MeshLambertMaterial({ color: 0xd9534f, side: THREE.DoubleSide, flatShading: true });
  mesh(kit.box, wood, 0, .05, 0, 1.6, .16, .62, hull);
  for (const side of [-1, 1]) mesh(kit.box, wood, 0, .22, side * .34, 1.7, .3, .07, hull).rotation.x = side * .25;
  mesh(new THREE.ConeGeometry(.38, .55, 4).rotateZ(-Math.PI / 2).rotateX(Math.PI / 4), wood, 1.05, .18, 0, 1, .7, 1, hull);
  mesh(kit.box, trim, -.1, .25, 0, .3, .06, .62, hull); // seat
  mesh(new THREE.CylinderGeometry(.03, .03, 1.3, 5), trim, .2, .8, 0, 1, 1, 1, hull);
  const flag = addGroup(THREE, hull, 'Boat flag', .2, 1.32, 0);
  const pennant = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, .12, 0), new THREE.Vector3(0, -.12, 0), new THREE.Vector3(-.5, 0, 0)]);
  pennant.computeVertexNormals();
  flag.add(new THREE.Mesh(pennant, red));
  const hit = createHitBox(THREE, root, { radius: 1, y: .4, name: 'boat hit area' });
  let rock = 0, flutter = 0, flutterSpeed = 2, spin = 0, spinRate = 0, splashed = false;
  const duration = 2.6;
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .3 : 1;
      rock = variation ? pulse(t) * .08 * calm : pulse(t) * .28 * calm;
      flutterSpeed = 2 + pulse(t) * 5;
      spinRate = variation ? pulse(t) * Math.PI * Math.PI / (2 * duration) * calm : 0; // a half turn about
      if (!splashed && t > .2) { splashed = true; splash?.emit({ x: root.position.x, y: 0, z: root.position.z }, { amount: 8, speed: 1.6, spread: .7 }); }
    },
    rest() { rock = 0; flutterSpeed = 2; spinRate = 0; } });
  let roll = 0;
  return {
    id: 'boat', object: root, hit,
    onTap() { splashed = false; sound(reaction.trigger() ? 'boatTurn' : 'boat'); },
    update(dt, time) {
      reaction.update(dt);
      flutter += dt * flutterSpeed;
      roll += dt * 1.6;
      spin += spinRate * dt;
      root.position.y = sea.height(x, z) + .02;
      root.rotation.set(Math.sin(roll) * (.05 + rock), yaw + spin + Math.sin(time * .2) * .1, Math.sin(roll * .7) * .03);
      flag.rotation.y = Math.sin(flutter) * .35;
    },
    reset() { reaction.reset(); spin = 0; },
  };
}

/** A swan. Taps: it opens its wings and beats them slowly, then dips its head to the water. */
export function createSwan({ THREE, scene, kit, sea, splash, sparkles, sound = () => {}, reducedMotion = () => false }, { id, x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, `Swan ${id}`, x, 0, z, yaw);
  const body = addGroup(THREE, root, 'Swan body');
  const white = matte(0xfbfaf6), beak = matte(0xf08a3c), black = matte(0x222222);
  mesh(kit.round, white, 0, .25, 0, .45, .3, .72, body);
  mesh(new THREE.ConeGeometry(.22, .45, 5).rotateX(-Math.PI / 2 - .5), white, 0, .45, -.72, 1, 1, 1, body); // tail
  // Neck: three joints curving up into an S, then the head.
  const neckShape = new THREE.CylinderGeometry(.07, .09, .38, 6).translate(0, .19, 0);
  let parent = addGroup(THREE, body, 'Swan neck', 0, .4, .5);
  const neck = [];
  for (const bend of [-.35, .2, .45]) {
    const joint = addGroup(THREE, parent, 'Swan neck joint', 0, neck.length ? .36 : 0, 0);
    joint.rotation.x = bend;
    mesh(neckShape, white, 0, 0, 0, 1, 1, 1, joint);
    neck.push({ joint, rest: bend });
    parent = joint;
  }
  const head = addGroup(THREE, parent, 'Swan head', 0, .38, 0);
  mesh(kit.round, white, 0, 0, .04, .12, .11, .15, head);
  mesh(new THREE.ConeGeometry(.05, .2, 5).rotateX(Math.PI / 2), beak, 0, -.02, .22, 1, 1, 1, head);
  mesh(kit.round, black, 0, .01, .13, .06, .05, .05, head);
  // Wings: hinged along the back, folded flat until a tap.
  const wings = [-1, 1].map(side => {
    const hinge = addGroup(THREE, body, 'Swan wing', side * .28, .42, -.05);
    mesh(kit.facet, white, side * .3, 0, -.05, .34, .07, .55, hinge);
    return { hinge, side };
  });
  const hit = createHitBox(THREE, root, { radius: .9, y: .55, name: `${id} hit area` });
  let open = 0, beat = 0, beatSpeed = 0, dip = 0, lift = 0, splashed = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .3 : 1;
      open = variation ? 0 : smooth(t / .2) * (1 - smooth((t - .8) / .2)) * calm;
      beatSpeed = variation ? 0 : 5.5 * open;
      lift = variation ? 0 : pulse(t) * .2 * calm;
      dip = variation ? smooth(t / .3) * (1 - smooth((t - .65) / .3)) : 0;
      if (splashed < 1 && t > (variation ? .3 : .85)) { splashed++; (variation ? sparkles : splash)?.emit(head.getWorldPosition(at).setY(.05), { amount: 8, speed: 1.4, spread: .5, tint: 0xdff4ff }); }
    },
    rest() { open = 0; beatSpeed = 0; lift = 0; dip = 0; } });
  const at = new THREE.Vector3();
  let paddle = 0;
  return {
    id, object: root, hit,
    onTap() { splashed = 0; sound(reaction.trigger() ? 'swanDip' : 'swan'); },
    update(dt, time) {
      reaction.update(dt);
      beat += dt * beatSpeed;
      paddle += dt * .9;
      root.position.y = sea.height(x, z) - .08 + lift;
      root.rotation.y = yaw + Math.sin(paddle * .4) * .25;
      body.rotation.x = Math.sin(paddle) * .03 - .15 * open;
      for (const { hinge, side } of wings) hinge.rotation.z = side * (.05 + open * (.9 + Math.sin(beat) * .35));
      // Dip: the neck straightens forward and down so the beak touches the water.
      neck[0].joint.rotation.x = neck[0].rest + 1.1 * dip;
      neck[1].joint.rotation.x = neck[1].rest + .5 * dip;
      neck[2].joint.rotation.x = neck[2].rest - .2 * dip + Math.sin(time * .8 + x) * .05;
    },
    reset() { reaction.reset(); },
  };
}

/** The low rock out in the water where the Little Mermaid rests her arms. */
export function createWatchRock({ THREE, scene, kit }, { x, z }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Watching rock', x, 0, z);
  mesh(kit.facet, matte(0x6e6a7a), 0, -.3, 0, .9, 1, .8, root).rotation.y = .5;
  mesh(kit.facet, matte(0x7d788a), .25, -.6, .6, .7, .8, .6, root);
  mesh(kit.facet, matte(0x625e70), -.2, -.7, -.6, .6, .7, .6, root);
  return root;
}
