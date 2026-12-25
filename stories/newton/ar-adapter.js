// Newton in AR, opened from the last scene (until the story has a closing page): a little
// Earth floats over the floor with a big Isaac and his apple tree on top, and the Moon goes
// round it. An apple falls toward the Earth, and lights run from the Moon to the Earth:
// one pull for both (user, 2026-12-25). Silent and automatic (no taps).
import { createSoftShadow } from '../../core/ar/ar-shadow.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createPerson } from './people.js';

export const AR_WORLD_HEIGHT = 1.1; // metres, from the floor to the top of the tree
export const AR_EARTH = Object.freeze({ radius: 1.6, centre: 2.4, ground: 1.5, orbit: 2.7 });
export const AR_APPLE = Object.freeze({ cycle: 6, fall: [1.5, 2.3], gone: [4.6, 5.2] });
const E = AR_EARTH, A = AR_APPLE, TAU = Math.PI * 2;
const smooth = k => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u); };
const during = (t, a, b, edge = .5) => smooth((t - a) / edge) * smooth((b - t) / edge);

export function createNewtonAR({ THREE, reducedMotion = () => false }) {
  const object = new THREE.Group(); object.name = 'AR little Earth';
  const world = addGroup(THREE, object, 'AR world');
  const kit = createSceneKit(THREE, object, { flatShading: true }), { mesh, round, box, matte } = kit;
  const glow = tint => matte(tint, { emissive: new THREE.Color(tint).multiplyScalar(.55).getHex() });
  const drum = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n);

  // The Earth: a blue ball with green lands, slowly turning under a grassy top.
  const earth = addGroup(THREE, world, 'AR Earth', 0, E.centre, 0);
  mesh(new THREE.IcosahedronGeometry(E.radius, 4), matte(0x3f8fd8), 0, 0, 0, 1, 1, 1, earth);
  const lands = addGroup(THREE, earth, 'AR lands'), green = [matte(0x6ab04a), matte(0x84c256), matte(0xc8b068)], front = new THREE.Vector3(0, 0, 1), out = new THREE.Vector3();
  for (const [i, [lat, lon, size]] of [[.5, .2, .62], [.1, .65, .42], [-.45, .35, .5], [.25, 2.1, .7], [-.3, 2.7, .45], [.6, 3.6, .5], [-.1, 4.2, .68], [-.65, 4.9, .4], [.35, 5.4, .46], [-1.1, 1.4, .55], [-.15, 1.35, .3]].entries()) {
    out.set(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
    const land = mesh(round, green[i % 3], out.x * E.radius * .965, out.y * E.radius * .965, out.z * E.radius * .965, size, size * .72, .1, lands);
    land.quaternion.setFromUnitVectors(front, out);
  }
  const top = E.centre + E.ground;
  const lawn = addGroup(THREE, world, 'AR grass top', 0, top, 0);
  mesh(drum(1.15, 1.34, .34), matte(0x74b448), 0, -.17, 0, 1, 1, 1, lawn);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .35 + .7 * ((i * .618) % 1), x = Math.sin(a) * r, z = Math.cos(a) * r; mesh(new THREE.ConeGeometry(.035, .18, 4), matte(0x5a9a3a), x, .08, z, 1, 1, 1, lawn); if (i % 4 === 0) mesh(round, matte(i % 8 ? 0xf6f0dc : 0xf2c14e), x + .08, .05, z + .05, .05, .035, .05, lawn); }

  // The apple tree.
  const tree = addGroup(THREE, lawn, 'AR apple tree', -.55, 0, -.2), bark = matte(0x6e4a32), leaf = [matte(0x4c8a44), matte(0x5e9c4a), matte(0x3f7a42)], red = glow(0xd8402e);
  mesh(drum(.16, .28, 1.7, 9), bark, 0, .85, 0, 1, 1, 1, tree); for (const [x, y, rz] of [[-.3, 1.55, .9], [.35, 1.65, -.9]]) mesh(drum(.05, .09, .8, 7), bark, x, y, 0, 1, 1, 1, tree).rotation.z = rz;
  const crown = addGroup(THREE, tree, 'AR apple crown', 0, 2.3, 0);
  for (const [i, [x, y, z, s]] of [[0, .1, 0, .8], [-.62, -.1, .05, .55], [.62, -.05, .05, .58], [.15, -.15, .45, .48], [-.2, .1, -.45, .55], [0, .65, 0, .52]].entries()) mesh(round, leaf[i % 3], x, y, z, s, s * .82, s, crown);
  for (const [x, y, z] of [[-.75, -.2, .42], [-.3, -.35, .72], [.2, .15, .74], [.7, -.3, .42], [-.5, .35, .5], [.35, .6, .42], [-.95, .1, .15], [1.02, .05, .18]]) mesh(round, red, x, y, z, .11, .1, .11, crown);

  // Isaac, big on his little world.
  const stand = addGroup(THREE, lawn, 'AR stand'), isaac = createPerson(THREE, stand, kit, 'home', { x: .55, z: .25, yaw: -.2 });
  isaac.hit.removeFromParent(); isaac.hit.geometry.dispose(); isaac.hit.material.dispose(); // no taps here, and it must not affect the size

  // The apple that falls, straight toward the Earth.
  const branch = [.3, 1.95, .55], grass = [.06, .12, .6];
  const apple = addGroup(THREE, lawn, 'AR falling apple', ...branch);
  mesh(round, red, 0, 0, 0, .14, .13, .14, apple); mesh(box, bark, 0, .15, 0, .02, .09, .02, apple);

  // The Moon, its path round the Earth, and the lights that run from it to the Earth.
  const path = addGroup(THREE, earth, 'AR Moon path'); path.rotation.set(.22, 0, .12);
  mesh(new THREE.TorusGeometry(E.orbit, .014, 5, 90).rotateX(Math.PI / 2), glow(0xfff0b0), 0, 0, 0, 1, 1, 1, path);
  const moon = addGroup(THREE, path, 'AR Moon'), pale = glow(0xe8e4d8), spot = matte(0xb8b4a8);
  mesh(new THREE.IcosahedronGeometry(.36, 3), pale, 0, 0, 0, 1, 1, 1, moon);
  for (const [x, y, s] of [[-.12, .1, .08], [.14, -.04, .06], [-.02, -.16, .07]]) mesh(round, spot, x, y, .33, s, s, .035, moon);
  const pull = Array.from({ length: 4 }, (_, i) => { const dot = addGroup(THREE, path, `AR pull light ${i + 1}`); mesh(new THREE.OctahedronGeometry(1, 0), glow(0xffd860), 0, 0, 0, .09, .09, .09, dot); return dot; });

  let time = 0;
  function update(dt) {
    const still = reducedMotion();
    time += dt;
    const turn = still ? .35 : 1, a = time * .45 * turn + .9;
    lands.rotation.y = time * .12 * turn;
    moon.position.set(Math.sin(a) * E.orbit, 0, Math.cos(a) * E.orbit); moon.rotation.y = a + Math.PI;
    pull.forEach((dot, i) => {
      const u = (time * .55 + i / 4) % 1, r = E.orbit - .45 - u * (E.orbit - .45 - E.radius - .1);
      dot.position.set(Math.sin(a) * r, 0, Math.cos(a) * r); dot.scale.setScalar(Math.max(.001, Math.sin(Math.PI * u)));
    });
    // The apple: hanging, falling faster and faster, lying still, then a new one grows.
    const t = time % A.cycle, u = Math.max(0, Math.min(1, (t - A.fall[0]) / (A.fall[1] - A.fall[0]))), gone = smooth((t - A.gone[0]) / .3) * smooth((A.gone[1] - t) / .3);
    const fallen = t >= A.fall[0] && t < A.gone[1] - .3;
    apple.position.set(...(fallen ? [branch[0] + (grass[0] - branch[0]) * u, branch[1] + (grass[1] - branch[1]) * u * u, branch[2] + (grass[2] - branch[2]) * u] : branch));
    apple.scale.setScalar(Math.max(.001, t < A.gone[0] ? 1 : t < A.gone[1] - .3 ? 1 - gone : smooth((t - A.gone[1] + .3) / .8)));
    Object.assign(isaac.travel, { gaze: during(t, .2, 1.8), point: during(t, 2.6, 4.4), wave: during(t, 4.8, 5.8, .4) });
    crown.rotation.z = still ? 0 : .02 * Math.sin(time * 1.3);
    isaac.update(dt);
  }
  update(0);
  mergeRigidParts(THREE, object);

  object.updateMatrixWorld(true);
  const height = new THREE.Box3().setFromObject(world, true).max.y, scale = AR_WORLD_HEIGHT / height;
  object.scale.setScalar(scale);
  createSoftShadow(THREE, object, { radius: 1.6, opacity: .42, y: .004 / scale, name: 'AR Earth shadow' }).mesh.renderOrder = -1;
  object.traverse(node => { if (node.isMesh) { node.castShadow = false; node.receiveShadow = false; } });
  return { object, yaw: 0, update };
}
