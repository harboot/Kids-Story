import { createGroundMesh } from '../../core/terrain.js';
import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createSplash } from '../../core/effects/splash.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { seededRandom } from '../../core/random.js';
import { surfaceHeight } from './night-sea.js';

// Scene 5's morning beach: sand rising inland (−X) from the sea (+X), a small
// white chapel with a bell, an orange tree, a big rock at the water's edge, the
// sea at sunrise and a soft morning sky.
export const BEACH = Object.freeze({ shore: 3.6, sand: 0xf0d9a4, wetSand: 0xc9b07c, grass: 0x8bbf6a, sea: 0x3f9fc4,
  horizon: 0xffd2a8, sky: 0x8fcff2, fog: 0xf5dcc0 });
const TAU = Math.PI * 2;

/**
 * Ground height: dry sand above the water inland, sloping under the sea past the
 * shore. `shore` (where the sand meets the water) and `top` (the highest land) let
 * later scenes reuse the same coast.
 */
export function beachHeight(x, z, shore = BEACH.shore, top = 2) {
  const dunes = .08 * Math.sin(x * .9 + z * .4) + .05 * Math.sin(z * 1.3 - x * .5);
  const land = Math.min(top, (shore - x) * .2);
  return x < shore ? land + dunes * Math.min(1, (shore - x) / 2) : Math.max(-2.5, -(x - shore) * .3);
}

/**
 * The coast: sand, sea, sky, sun and clouds. Options let a later scene reuse it:
 * `palette` (colors, as BEACH), `shore` and `top` (see beachHeight), `sun` (its
 * position in the sky) and `rock` (the big shore rock, or null for none).
 */
export function createBeach({ THREE, scene, kit, reducedMotion = () => false },
  { palette = BEACH, shore = BEACH.shore, top = 2, sun: sunAt = [55, 9, -20], sunColor = 0xfff0b8, rock: rockAt = { x: 4.4, z: 2.2 }, seed = 5 } = {}) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const height = (x, z) => beachHeight(x, z, shore, top);
  const sand = new THREE.Color(palette.sand), wet = new THREE.Color(palette.wetSand), grass = new THREE.Color(palette.grass);
  const ground = createGroundMesh(THREE, {
    size: [90, 90], segments: [64, 64], height, name: 'Beach',
    tint(x, z, color) {
      color.copy(sand).lerp(wet, Math.max(0, Math.min(1, 1 - (shore - x) / 1.4)));
      return color.lerp(grass, Math.max(0, Math.min(1, (-x - 5) / 4)) * .8);
    },
  });
  scene.add(ground);

  // The sea: a gently rolling plane at the waterline (the land rises above it).
  const waterGeometry = new THREE.PlaneGeometry(90, 90, 48, 48).rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeometry, new THREE.MeshLambertMaterial({ color: palette.sea, emissive: palette.seaGlow ?? 0x0b2a3a, flatShading: true }));
  water.name = 'Morning sea';
  water.frustumCulled = false;
  scene.add(water);
  const wp = waterGeometry.attributes.position;

  // Morning sky with the sun just above the sea.
  const domeGeometry = new THREE.SphereGeometry(80, 24, 12);
  const low = new THREE.Color(palette.horizon), high = new THREE.Color(palette.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 35))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Morning sky';
  dome.renderOrder = -1;
  scene.add(dome);
  const sun = new THREE.Mesh(new THREE.IcosahedronGeometry(3.5, 1), new THREE.MeshBasicMaterial({ color: sunColor, fog: false }));
  sun.name = 'Rising sun';
  sun.position.set(...sunAt);
  scene.add(sun);
  for (let i = 0; i < 6; i++) { // a few soft morning clouds
    const cloud = addGroup(THREE, scene, 'Morning cloud', -30 + i * 14, 16 + random() * 6, -40 + random() * 15);
    for (let k = 0; k < 4; k++) mesh(kit.facet, matte(palette.cloud ?? 0xfff4ea), (k - 1.5) * 2, random(), random(), 2.4, 1.1, 1.6, cloud);
  }

  // The big rock at the water's edge (the Little Mermaid hides behind it).
  const stone = [0x7d8794, 0x6c7684, 0x8d96a2].map(matte);
  let rock = null;
  if (rockAt) {
    rock = addGroup(THREE, scene, 'Shore rock', rockAt.x, height(rockAt.x, rockAt.z) - .2, rockAt.z);
    mesh(kit.facet, stone[0], 0, 1, 0, 1.5, 1.6, 1.2, rock).rotation.y = .4;
    mesh(kit.facet, stone[1], .6, .55, .7, .9, .9, .8, rock);
    mesh(kit.facet, stone[2], -.5, .4, -.7, .8, .7, .7, rock);
  }
  for (const [x, z] of [[-6, 4], [-2, -7], [2.5, -4], [-7, -3], [1.5, 5.5]]) if (x < shore) mesh(kit.facet, stone[(x + 9) % 3 | 0], x, height(x, z) + .1, z, .4, .25, .35, scene);

  const splash = createSplash(THREE, scene, { count: 48 });
  const sparkles = createSparkles(THREE, scene, { count: 32 });
  let t = 0;
  return {
    splash, sparkles, rock, ground: height,
    height: (x, z) => Math.max(height(x, z), surfaceHeight(x, z, t, .6)),
    seaHeight: (x, z) => surfaceHeight(x, z, t, .6),
    update(dt) {
      t += reducedMotion() ? dt * .4 : dt;
      for (let i = 0; i < wp.count; i++) wp.setY(i, surfaceHeight(wp.getX(i), wp.getZ(i), t, .6) - .02);
      wp.needsUpdate = true;
      splash.update(dt); sparkles.update(dt);
    },
    reset() { t = 0; splash.clear(); sparkles.clear(); },
  };
}

/** The small white chapel; its bell swings and rings when the tower is tapped. */
export function createChapel({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Chapel', x, beachHeight(x, z) - .05, z, yaw);
  const white = matte(0xf7f3ea), roof = matte(0xc8644a), door = matte(0x8a5a3c), glass = matte(0x8fc8e8);
  mesh(kit.box, white, 0, 1, 0, 2.8, 2, 2.2, root);
  const roofShape = new THREE.CylinderGeometry(0, 1.75, 1.1, 4, 1).rotateY(Math.PI / 4);
  mesh(roofShape, roof, 0, 2.55, 0, 1.15, 1, .9, root);
  mesh(kit.box, door, 0, .55, 1.11, .6, 1.1, .05, root);
  for (const wx of [-.9, .9]) mesh(kit.box, glass, wx, 1.2, 1.11, .4, .55, .05, root);
  // Bell tower at one end.
  const tower = addGroup(THREE, root, 'Bell tower', -1.6, 0, 0);
  mesh(kit.box, white, 0, 1.6, 0, .9, 3.2, .9, tower);
  mesh(kit.box, white, -.35, 3.6, 0, .18, .8, .9, tower); mesh(kit.box, white, .35, 3.6, 0, .18, .8, .9, tower);
  mesh(new THREE.ConeGeometry(.7, .9, 4).rotateY(Math.PI / 4), roof, 0, 4.45, 0, 1, 1, 1, tower);
  const bell = addGroup(THREE, tower, 'Bell', 0, 3.95, 0);
  const bronze = matte(0xd9a441);
  mesh(new THREE.CylinderGeometry(.14, .3, .45, 8).translate(0, -.25, 0), bronze, 0, 0, 0, 1, 1, 1, bell);
  mesh(kit.round, bronze, 0, -.5, 0, .06, .06, .06, bell);
  const hit = createHitBox(THREE, tower, { radius: 1, y: 3.4, name: 'bell hit area' });
  let swingClock = 0, swing = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { swing = pulse(t) * (reducedMotion() ? .25 : .7); }, rest() { swing = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'bell', root, object: tower, hit,
    onTap() { reaction.trigger(); sound('bell'); sparkles?.emit(bell.getWorldPosition(at), { amount: 6, spread: .6, tint: 0xffe08a }); },
    update(dt) { reaction.update(dt); swingClock += dt * 4.2; bell.rotation.z = Math.sin(swingClock) * swing; },
    reset() { reaction.reset(); },
  };
}

/** The orange tree: an orange drops, bounces and rolls a little down the sand. */
export function createOrangeTree({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Orange tree', x, beachHeight(x, z) - .05, z);
  const bark = matte(0x8a5e3b), leaf = [0x3f8f4e, 0x4fa35a, 0x357d44].map(matte), orange = matte(0xff9a2e);
  mesh(new THREE.CylinderGeometry(.13, .2, 1, 6).translate(0, .5, 0), bark, 0, 0, 0, 1, 1.8, 1, root);
  const crown = addGroup(THREE, root, 'Tree crown', 0, 2.3, 0);
  for (const [cx, cy, cz, s] of [[0, 0, 0, 1], [.7, -.2, .2, .7], [-.6, -.1, -.3, .75], [.1, .5, -.2, .65]]) mesh(kit.facet, leaf[(cx * 10 + 3) % 3 | 0], cx, cy, cz, s * 1.1, s * .9, s * 1.1, crown);
  const fruits = [];
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * TAU;
    fruits.push(mesh(kit.round, orange, Math.sin(a) * .9, -.2 + (k % 3) * .3, Math.cos(a) * .9, .13, .13, .13, crown));
  }
  // The one that falls: a separate orange that starts where fruit 0 hangs.
  const falling = mesh(kit.round, orange, 0, 0, 0, .14, .14, .14, root);
  falling.visible = false;
  const start = fruits[0].position.clone().add(crown.position);
  const hit = createHitBox(THREE, root, { radius: 1.3, y: 2, name: 'orange tree hit area' });
  let drop = -1, shake = 0, rustle = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1,
    apply(t) { drop = t; shake = pulse(Math.min(1, t * 2.5)); },
    rest() { drop = -1; shake = 0; } });
  return {
    id: 'orange-tree', root, object: root, hit,
    onTap() { reaction.trigger(); sound('orange'); },
    update(dt, time) {
      reaction.update(dt);
      rustle += dt * 3.2; // a phase clock: the crown sways, it never shakes
      crown.rotation.z = Math.sin(rustle) * .07 * shake + Math.sin(time * .7) * .015;
      fruits[0].visible = drop < 0 || drop > .95;
      falling.visible = drop >= 0 && drop <= .95;
      if (!falling.visible) return;
      // Fall (0–.25), a bounce (.25–.4), then roll toward the sea and fade back to the branch.
      const fall = Math.min(1, drop / .25), bounce = drop > .25 ? pulse(Math.min(1, (drop - .25) / .15)) * .3 : 0;
      const roll = Math.max(0, Math.min(1, (drop - .3) / .55));
      const gx = start.x + roll * 1.6, gz = start.z + roll * .4;
      const groundY = beachHeight(x + gx, z + gz) - beachHeight(x, z) + .19;
      falling.position.set(gx, start.y + (groundY - start.y) * fall * fall + bounce, gz);
      falling.rotation.z = -roll * 6;
      falling.scale.setScalar(.14 * (drop > .85 ? 1 - (drop - .85) / .1 : 1));
    },
    reset() { reaction.reset(); },
  };
}
