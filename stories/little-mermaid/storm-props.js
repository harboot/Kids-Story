import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createPrinceCharacter } from './ship.js';

// Scene 4 props: floating planks from the ship, and the prince held in the water.
const TAU = Math.PI * 2;

/** A wooden plank riding the waves. Taps alternate: tossed up with a flip, then spun round. */
export function createPlank(ctx, { id, x, z, yaw = 0, length = 1.9 }) {
  const { THREE, scene, kit, sea, finish, splash, sound = () => {}, reducedMotion = () => false } = ctx;
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, `Plank ${id}`, x, 0, z, yaw);
  const board = addGroup(THREE, root, 'Plank board');
  mesh(kit.box, finish?.wood(0x8a5f3e) ?? matte(0x8a5f3e), 0, 0, 0, length, .12, .42, board);
  mesh(kit.box, matte(0x6b4630), -length * .3, .07, 0, .08, .03, .44, board);
  mesh(kit.box, matte(0x6b4630), length * .3, .07, 0, .08, .03, .44, board);
  for (const px of [-length * .3, length * .3]) for (const pz of [-.12, .12]) mesh(kit.round, matte(0x40464d), px, .09, pz, .025, .02, .025, board);
  const hit = createHitBox(THREE, root, { radius: 1, name: `${id} hit area` });
  let toss = 0, flip = 0, flipRate = 0, spin = 0, spinRate = 0, splashes = 0;
  const duration = 2.2;
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .3 : 1, rate = TAU * pulse(t) * Math.PI / (2 * duration) * calm;
      toss = variation ? pulse(t) * .4 * calm : pulse(t) * 1.6 * calm;
      flipRate = variation ? 0 : rate;
      spinRate = variation ? rate : 0;
      while (splashes < 2 && t >= [0, .9][splashes]) { splashes++; splash?.emit({ x: root.position.x, y: root.position.y, z: root.position.z }, { amount: 9, speed: 2, spread: .5 }); }
    },
    rest() { toss = 0; flipRate = 0; spinRate = 0; } });
  return {
    id, root, object: root, hit,
    onTap() { splashes = 0; sound(reaction.trigger() ? 'plankSpin' : 'plank'); },
    update(dt, time) {
      reaction.update(dt);
      flip += flipRate * dt;
      spin += spinRate * dt;
      const calm = reducedMotion() ? .4 : 1;
      root.position.y = sea.height(x, z) + .02 + toss;
      // Tilt with the slope of the waves under it.
      const slopeX = (sea.height(x + .5, z) - sea.height(x - .5, z)), slopeZ = (sea.height(x, z + .5) - sea.height(x, z - .5));
      root.rotation.set(slopeZ * .8 * calm, yaw + spin + Math.sin(time * .3 + x) * .2, -slopeX * .8 * calm);
      board.rotation.x = flip;
    },
    reset() { reaction.reset(); flip = spin = 0; },
  };
}

/**
 * The prince floating on his back in the waves, eyes closed and calm, a little
 * way from the Little Mermaid. Tap: he rocks from side to side on the swell.
 */
export function createFloatingPrince({ THREE, scene, sea, splash, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0, pilot = false }) {
  const prince = createPrinceCharacter({ expression: 'neutral', pilot });
  const root = addGroup(THREE, scene, 'Prince in the waves', x, 0, z, yaw);
  const body = addGroup(THREE, root, 'Prince floating');
  body.add(prince.root);
  const turn = createRigRotator(prince);
  const hit = createHitBox(THREE, root, { radius: .95, y: .2, name: 'prince hit area' });
  let rock = 0, rockClock = 0, splashed = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1,
    apply(t) { rock = pulse(t) * (reducedMotion() ? .3 : 1); while (splashed < 2 && t > [.2, .6][splashed]) { splashed++; splash?.emit({ x: root.position.x, y: root.position.y, z: root.position.z }, { amount: 8, speed: 1.8, spread: .6 }); } },
    rest() { rock = 0; } });
  // Story travel (scene 4's opening and story tap), set every frame by the scene:
  // `weight` blends from his spot in the waves (0) to `position`/`yaw` (1), where
  // `y` is used as given (on the deck, falling) or, when `float`, he rides the waves.
  // `lie` lays him back in the water (1) or stands him up (0, on the deck); `flail`
  // lifts his arms as he falls.
  const travel = { weight: 0, position: new THREE.Vector3(x, 0, z), yaw, lie: 1, flail: 0, float: true };
  const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
  return {
    id: 'prince', root, object: root, hit, travel,
    onTap() { splashed = 0; reaction.trigger(); sound('plank'); },
    update(dt, time) {
      reaction.update(dt);
      rockClock += dt * 3; // a phase clock: two calm rolls to each side
      const calm = reducedMotion() ? .4 : 1, w = travel.weight, lie = w ? 1 + (travel.lie - 1) * w : 1;
      const px = x + (travel.position.x - x) * w, pz = z + (travel.position.z - z) * w;
      const waterY = sea.height(px, pz) * .9;
      root.position.set(px, travel.float ? waterY : waterY + (travel.position.y - waterY) * w, pz);
      const slopeX = sea.height(px + .5, pz) - sea.height(px - .5, pz), slopeZ = sea.height(px, pz + .5) - sea.height(px, pz - .5);
      root.rotation.set(slopeZ * .6 * calm * lie, turnTo(yaw, travel.yaw, w) + Math.sin(time * .25) * .15 * lie, (-slopeX * .6 * calm + Math.sin(rockClock) * .45 * rock) * lie);
      // Lying back in the water, chest up, feet a little under (or standing on the deck).
      body.rotation.x = -1.35 * lie;
      body.position.set(0, .05 * lie, .8 * lie);
      const flail = travel.flail * w;
      prince.reset();
      prince.life(dt, lie > .5); // eyes closed while he floats
      turn('head', .25 * lie + Math.sin(time * .8) * .03, 0, 0);
      turn('spine', -.1 * lie);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, .2 * lie + Math.sin(time * .9 + sign) * .05 - 2 * flail, 0, sign * (.6 * lie + .15 * (1 - lie) + .3 * flail));
        turn(`${side}Elbow`, -.3 - .3 * flail);
      }
      turn('leftHip', .25 * lie); turn('rightHip', .15 * lie);
      turn('leftKnee', .3 * lie); turn('rightKnee', .4 * lie);
    },
    reset() { reaction.reset(); travel.weight = 0; travel.flail = 0; },
  };
}

/**
 * Small wreckage from the ship drifting on the storm waves: boards, crates and
 * broken beams, all in one instanced draw call. Not tap targets (the big planks are).
 * `keepOut` lists circles {x, z, r} to leave clear.
 */
export function createDebris({ THREE, scene, sea, finish, reducedMotion = () => false }, { count = 26, seed = 4, keepOut = [] } = {}) {
  let s = seed;
  const random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const woods = [0x8a5f3e, 0x6b4630, 0x9c7048, 0x5a3b28].map(color => new THREE.Color(color));
  const kinds = [[1.1, .09, .26], [.75, .08, .22], [.5, .42, .5], [1.5, .16, .16]]; // board, short board, crate, beam
  const pieces = [];
  while (pieces.length < count) {
    const a = random() * TAU, r = 3 + random() * 11, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (keepOut.some(c => Math.hypot(x - c.x, z - c.z) < c.r)) continue;
    const kind = kinds[pieces.length % kinds.length];
    pieces.push({ x, z, yaw: random() * TAU, size: new THREE.Vector3(...kind).multiplyScalar(.85 + random() * .3), phase: random() * TAU, spin: (random() - .5) * .3 });
  }
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), finish?.wood(0xffffff) ?? new THREE.MeshLambertMaterial({ flatShading: true }), count);
  mesh.name = 'Floating wreckage';
  mesh.frustumCulled = false;
  pieces.forEach((piece, i) => mesh.setColorAt(i, woods[i % woods.length]));
  scene.add(mesh);
  const matrix = new THREE.Matrix4(), quat = new THREE.Quaternion(), euler = new THREE.Euler(0, 0, 0, 'YXZ'), at = new THREE.Vector3();
  return {
    mesh,
    update(dt) {
      const calm = reducedMotion() ? .4 : 1;
      for (let i = 0; i < count; i++) {
        const p = pieces[i];
        p.phase += dt * .7;
        p.yaw += p.spin * dt * calm;
        // Ride the waves, tilting with their slope.
        const h = sea.height(p.x, p.z);
        const slopeX = sea.height(p.x + .5, p.z) - sea.height(p.x - .5, p.z), slopeZ = sea.height(p.x, p.z + .5) - sea.height(p.x, p.z - .5);
        euler.set(slopeZ * .8 * calm + Math.sin(p.phase) * .06, p.yaw, -slopeX * .8 * calm);
        mesh.setMatrixAt(i, matrix.compose(at.set(p.x, h + p.size.y * .2, p.z), quat.setFromEuler(euler), p.size));
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
