import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { createBirds, createButterflies, createInstances, createPlacer, createReaction, flat, wingGeometry } from './ambient.js';
import { createVehicle } from './vehicles.js';

// Everything that moves by itself in the town of scene 1: a car and a van on the far lane
// (they wait at the zebra crossing until the fire truck has done its work), a hot-air
// balloon, a flock of birds, pigeons on the pavement, butterflies at the flower tubs and
// leaves from the plane tree. The small ones are instanced: a few draw calls in all.
const TAU = Math.PI * 2;
export const TRAFFIC = Object.freeze({ lane: -3.4, half: .66, end: 56, wait: Object.freeze([-12.6, -17.6]), speed: 4.6 });

export function createStreetLife(THREE, scene, kit, { tree, flowers, sound = () => {} }) {
  const { mesh, box, round, matte } = kit;
  const block = (color, x, y, z, w, h, d, parent) => mesh(box, matte(color), x, y, z, w, h, d, parent);
  const instanced = (...args) => createInstances(THREE, scene, ...args), { put, wings } = createPlacer(THREE), reaction = cue => createReaction(() => sound(cue));

  // Car and van drive to the right (+x).
  const cars = ['car', 'van'].map(kind => createVehicle(THREE, scene, kit, kind, { z: TRAFFIC.lane, yaw: Math.PI / 2, sound }));
  let gone = 0, pace = 0, time = 0, flap = 0, rise = 0, scared = 0;

  // The balloon.
  const balloon = addGroup(THREE, scene, 'Hot-air balloon'), stripes = [0xf2604a, 0xffd23a, 0xf7f3e8, 0x4aa8d8];
  for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(2.6, 2, 9, i / 12 * TAU, TAU / 12, 0, Math.PI * .86), matte(stripes[i % 4]), 0, 5, 0, 1, 1.12, 1, balloon);
  block(0xb87a4a, 0, 1, 0, .95, .75, .95, balloon); block(0x8a5a34, 0, 1.4, 0, 1.05, .1, 1.05, balloon);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const rope = block(0x6a4a34, sx * .5, 1.95, sz * .5, .03, 1.2, .03, balloon); rope.rotation.set(sz * .12, 0, -sx * .12); }
  const burner = new THREE.Mesh(new THREE.ConeGeometry(.2, .8, 6), new THREE.MeshBasicMaterial({ color: 0xffb03a }));
  burner.name = 'Burner flame'; burner.position.y = 2.1; balloon.add(burner);
  const balloonTap = reaction('burner');

  // Birds and butterflies; pigeons with a body, a head and wings; leaves.
  const wing = wingGeometry(THREE), fliers = [createBirds(THREE, scene), createButterflies(THREE, scene, flowers)];
  const PIGEONS = 6, pigeonSpots = [[.2, 0, 0], [1.1, .5, 1.4], [-.8, .7, 2.6], [.6, 1.4, 4], [-.5, -.6, 5], [1.7, -.5, .8]];
  const flock = addGroup(THREE, scene, 'Pigeons', -4.3, 0, 5.2), pigeonBodies = instanced('Pigeon bodies', new THREE.IcosahedronGeometry(1, 1).scale(.13, .13, .22), matte(0x9aa6b8), PIGEONS), pigeonHeads = instanced('Pigeon heads', new THREE.IcosahedronGeometry(.08, 1), matte(0x5a7a8a), PIGEONS);
  const pigeonWings = instanced('Pigeon wings', wing, flat(THREE, 0xc4ccd8), PIGEONS * 2);
  const pigeonTap = reaction('flutter');
  const LEAVES = 16, leaves = instanced('Falling leaves', new THREE.OctahedronGeometry(.13, 0).scale(1, .2, .7), matte(0xf0a83a), LEAVES);

  const life = {
    /** Set by the scene: the traffic may drive once the fire truck has done its work. */
    go: false,
    targets: [
      ...cars.map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
      { id: 'balloon', object: balloon, hit: createHitBox(THREE, balloon, { radius: 3.2, y: 4.4, name: 'Balloon hit area' }), onTap: balloonTap.onTap },
      { id: 'pigeons', object: flock, hit: createHitBox(THREE, flock, { radius: 1.2, y: .4, name: 'Pigeons hit area' }), onTap: pigeonTap.onTap },
    ],
    update(dt) {
      time += dt; flap += dt * 7;
      pace += Math.max(-dt * 2, Math.min(dt * 2, (life.go ? TRAFFIC.speed : 0) - pace)); gone += pace * dt;
      cars.forEach((car, i) => {
        const from = TRAFFIC.wait[i], x = (from + gone + TRAFFIC.end) % (TRAFFIC.end * 2) - TRAFFIC.end;
        const size = Math.max(.01, smooth((TRAFFIC.end - Math.abs(x)) / 6)); // they fade into the distance at either end
        car.object.position.x = x; car.object.scale.setScalar(size);
        car.roll(gone); car.update(dt);
      });
      const up = balloonTap.step(dt), a = time * .03 + 3.5; // high beyond the houses, a slow round
      rise += (up - rise) * Math.min(1, dt * 1.5);
      balloon.position.set(Math.sin(a) * 34, 13 + .8 * Math.sin(time * .4) + 3 * rise, Math.cos(a) * 34); balloon.rotation.y = time * .08;
      burner.scale.set(1, .35 + .65 * up + .08 * Math.sin(flap), 1); burner.visible = up > .05 || time % 6 < 1.4;
      for (const flier of fliers) flier.update(dt);
      scared = pigeonTap.step(dt); // a tap: they flutter up in a small circle and come down again
      pigeonSpots.forEach(([px, pz, phase], i) => {
        const turn = phase + scared * 2.4, peck = Math.max(0, Math.sin(time * 1.5 + phase)) ** 3 * (1 - scared), s = Math.sin(time * .35 + phase), x = flock.position.x + px + .35 * s + scared * .9 * Math.sin(turn), z = flock.position.z + pz + scared * .9 * Math.cos(turn);
        const y = .24 + scared * (1.5 + i % 3 * .35), yaw = phase + .8 * Math.sin(time * .35 + phase);
        put(pigeonBodies, i, x, y, z, { yaw, pitch: .35 * peck });
        put(pigeonHeads, i, x + Math.sin(yaw) * (.17 + .05 * peck), y + .15 - .23 * peck, z + Math.cos(yaw) * (.17 + .05 * peck));
        wings(pigeonWings, i, x, y + .06, z, yaw, scared * .8 * Math.sin(flap * 1.7 + i) - 1.35 * (1 - scared), .34);
      });
      for (let i = 0; i < LEAVES; i++) {
        const u = (time * .11 + i / LEAVES) % 1, b = i * 2.4, r = .5 + (i * 7 % 5) * .32;
        put(leaves, i, tree[0] + Math.cos(b) * r + .5 * Math.sin(u * 9 + i), 5 * (1 - u) + .05, tree[1] + Math.sin(b) * r * .7 + .2 * Math.cos(u * 7 + i), { yaw: u * 6 + i, pitch: u * 8, scale: Math.min(1, u * 8, (1 - u) * 12) + .001 });
      }
    },
    reset() { gone = pace = time = flap = rise = scared = 0; life.go = false; for (const thing of [...cars, ...fliers]) thing.reset(); balloonTap.reset(); pigeonTap.reset(); life.update(0); },
  };
  life.reset();
  return life;
}
