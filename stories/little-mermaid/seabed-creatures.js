import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// Creatures that live on the sand: crabs, starfish and a clam. Models face +Z.
const TAU = Math.PI * 2;

/** A crab that scuttles sideways. Taps alternate: claps its raised claws and hops, then dances in a circle. */
export function createCrab({ THREE, scene, kit, sea, sound = () => {}, reducedMotion = () => false }, { id, x, z, yaw = 0, color = 0xe8453c, scale = 1.45 }) {
  const { matte, mesh } = kit;
  const home = { x, z };
  let facing = null;
  const root = addGroup(THREE, scene, `Crab ${id}`, x, sea.height(x, z), z, yaw);
  root.scale.setScalar(scale);
  const body = addGroup(THREE, root, 'Crab body', 0, .2, 0);
  const shell = matte(color), dark = matte(0xb52f2b);
  mesh(kit.facet, shell, 0, 0, 0, .36, .15, .28, body);
  mesh(kit.facet, dark, 0, .07, -.02, .26, .07, .2, body);
  for (const side of [-1, 1]) {
    const stalk = mesh(kit.box, dark, side * .09, .14, .2, .025, .14, .025, body);
    stalk.rotation.z = side * -.2;
    mesh(kit.round, matte(0xffffff), side * .11, .23, .21, .05, .05, .05, body);
    mesh(kit.round, matte(0x1b1b2a), side * .11, .24, .25, .025, .025, .025, body);
  }
  const claws = [-1, 1].map(side => {
    const arm = addGroup(THREE, body, 'Crab claw', side * .28, 0, .16);
    arm.rotation.y = side * -.5;
    mesh(kit.box, shell, 0, 0, .1, .06, .06, .2, arm);
    mesh(kit.facet, shell, 0, .02, .26, .12, .1, .14, arm);
    const jaw = addGroup(THREE, arm, 'Crab pincer', 0, -.02, .22);
    mesh(kit.facet, dark, 0, -.03, .08, .07, .04, .12, jaw);
    return { arm, jaw, side };
  });
  const legs = [];
  for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
    const hip = addGroup(THREE, body, 'Crab leg', side * .3, -.02, .08 - k * .12);
    mesh(kit.box, dark, side * .12, -.06, 0, .22, .035, .035, hip).rotation.z = side * -.6;
    legs.push({ hip, side, phase: k * 2.1 + (side > 0 ? 1 : 0) });
  }
  const hit = createHitBox(THREE, root, { radius: .55, y: .25, name: `${id} hit area` });
  let clap = 0, hop = 0, spin = 0, walk = x * 3 + z, stride = 1;
  const reaction = createTapReaction({ duration: 2.2, variations: 2,
    apply(t, variation) {
      clap = pulse(t);
      hop = variation ? Math.abs(Math.sin(t * Math.PI * 4)) * (reducedMotion() ? .02 : .12) : pulse(Math.min(1, t * 2)) * (reducedMotion() ? .05 : .35);
      spin = variation && !reducedMotion() ? t * TAU : 0;
    },
    rest() { clap = 0; hop = 0; spin = 0; } });
  return {
    id, root, object: root, hit,
    /** Turns it to `angle` (Watch mode), back with nothing. */
    face(angle = null) { facing = angle; },
    onTap() { sound(reaction.trigger() ? 'crabDance' : 'crab'); },
    update(dt, time) {
      reaction.update(dt);
      root.rotation.y = (facing ?? yaw) + spin;
      const busy = reaction.active;
      if (!busy) walk += dt * (reducedMotion() ? .3 : .8);
      stride += ((busy ? 0 : 1) - stride) * Math.min(1, dt * 6); // Legs ease still, never snap.
      const offset = facing === null ? Math.sin(walk) * .7 : 0; // still while filmed
      const sx = Math.cos(yaw), sz = -Math.sin(yaw); // the crab's local +X in the world
      root.position.set(home.x + sx * offset, sea.height(home.x + sx * offset, home.z + sz * offset), home.z + sz * offset);
      body.position.y = .2 + hop + Math.abs(Math.sin(walk * 6)) * .02 * stride;
      for (const { hip, side, phase } of legs) hip.rotation.x = Math.sin(walk * 6 + phase) * .45 * side * stride;
      for (const { arm, jaw, side } of claws) {
        arm.rotation.x = -clap * .9;
        jaw.rotation.x = (.1 + Math.sin(time * 2 + side) * .08) * (1 - clap) + Math.abs(Math.sin(time * 7)) * .5 * clap;
      }
    },
    reset() { reaction.reset(); },
  };
}

/** A starfish on the sand. Tap: jumps, spins and blows a few bubbles. */
export function createStarfish({ THREE, scene, kit, sea, bubbles, sound = () => {}, reducedMotion = () => false }, { id, x, z, color = 0xf27c4a, scale = 1.4 }) {
  const { matte, mesh } = kit;
  const root = addGroup(THREE, scene, `Starfish ${id}`, x, sea.height(x, z) + .1, z);
  root.scale.setScalar(scale);
  const arm = new THREE.ConeGeometry(.18, .62, 4).rotateZ(-Math.PI / 2).translate(.31, 0, 0);
  for (let i = 0; i < 5; i++) mesh(arm, matte(color), 0, 0, 0, 1, .5, 1, root).rotation.y = i / 5 * TAU;
  mesh(kit.facet, matte(0xffd3a0), 0, .03, 0, .14, .08, .14, root);
  const hit = createHitBox(THREE, root, { radius: .55, y: .1, name: `${id} hit area` });
  const rest = root.position.y;
  const reaction = createTapReaction({ duration: 1.8, variations: 2,
    apply(t, variation) {
      root.position.y = rest + pulse(t) * (reducedMotion() ? .1 : .7);
      root.rotation.y = (variation ? -1 : 1) * t * TAU;
      root.rotation.z = variation ? pulse(t) * .5 : 0;
      root.scale.setScalar(scale * (1 + pulse(t) * .15));
    },
    rest() { root.position.y = rest; root.rotation.set(0, 0, 0); root.scale.setScalar(scale); } });
  const point = new THREE.Vector3();
  return {
    id, root, object: root, hit,
    onTap() {
      reaction.trigger();
      bubbles.emit(root.getWorldPosition(point).setY(rest + .2), { amount: 6 });
      sound('starfish');
    },
    update(dt) { reaction.update(dt); },
    reset() { reaction.reset(); },
  };
}

// Half of a clam shell: a dome with scalloped ribs fanning round it.
function scallopHalf(THREE) {
  const geometry = new THREE.SphereGeometry(.45, 20, 5, 0, TAU, 0, Math.PI / 2);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), k = 1 + .08 * Math.cos(Math.atan2(z, x) * 10) * Math.min(1, Math.hypot(x, z) / .3);
    p.setXYZ(i, x * k, p.getY(i), z * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** A clam that breathes slowly. Taps alternate: opens wide with a shining pearl, then the pearl hops out and back. */
export function createClam({ THREE, scene, kit, sea, bubbles, sound = () => {}, reducedMotion = () => false }, { id, x, z, yaw = 0, scale = 1.8 }) {
  const { mesh } = kit;
  const root = addGroup(THREE, scene, `Clam ${id}`, x, sea.height(x, z), z, yaw);
  root.scale.setScalar(scale);
  // Two whole shells joined by a hinge at the back. Drawn on both sides so they
  // never look like thin cut arcs, with a soft pink lining inside.
  const half = scallopHalf(THREE);
  const shell = color => new THREE.MeshLambertMaterial({ color, flatShading: true, side: THREE.DoubleSide });
  const lining = new THREE.MeshLambertMaterial({ color: 0xffe3f0, flatShading: true, side: THREE.BackSide });
  const bottom = addGroup(THREE, root, 'Clam bottom shell', 0, .2, 0);
  mesh(half, shell(0xa77fd0), 0, 0, 0, 1, .45, 1, bottom).rotation.x = Math.PI;
  mesh(half, lining, 0, -.005, 0, .93, .4, .93, bottom).rotation.x = Math.PI;
  const lid = addGroup(THREE, root, 'Clam lid', 0, .2, -.42);
  mesh(half, shell(0xc6a2ea), 0, 0, .42, 1, .5, 1, lid);
  mesh(half, lining, 0, .005, .42, .93, .45, .93, lid);
  mesh(kit.round, shell(0x8e68b8), 0, .2, -.43, .16, .1, .1, root); // the hinge
  const pearlMaterial = new THREE.MeshLambertMaterial({ color: 0xfaf7ff, emissive: 0xfff3c4, emissiveIntensity: 0 });
  const pearl = new THREE.Mesh(kit.round, pearlMaterial);
  pearl.position.set(0, .26, .05); pearl.scale.setScalar(.13);
  root.add(pearl);
  const hit = createHitBox(THREE, root, { radius: .6, y: .25, name: `${id} hit area` });
  let open = 0;
  const reaction = createTapReaction({ duration: 2, variations: 2,
    apply(t, variation) {
      open = pulse(t);
      pearlMaterial.emissiveIntensity = pulse(t) * .9;
      pearl.position.y = .26 + (variation ? pulse(Math.min(1, Math.max(0, (t - .2) / .6))) * (reducedMotion() ? .1 : .6) : 0);
    },
    rest() { open = 0; pearlMaterial.emissiveIntensity = 0; pearl.position.y = .26; } });
  const point = new THREE.Vector3();
  return {
    id, root, object: root, hit,
    onTap() { sound(reaction.trigger() ? 'pearl' : 'clam'); bubbles.emit(pearl.getWorldPosition(point), { amount: 4, size: .05 }); },
    update(dt, time) {
      reaction.update(dt);
      lid.rotation.x = -(.12 + Math.max(0, Math.sin(time * .9)) * .1 + open * .85);
    },
    reset() { reaction.reset(); },
  };
}
