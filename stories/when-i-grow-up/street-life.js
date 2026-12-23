import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTapReaction } from '../../core/tap-reactions.js';

// Everything that moves by itself in the town of scene 1: a car and a van on the far lane
// (they wait at the zebra crossing until the fire truck has done its work), a hot-air
// balloon, a flock of birds, pigeons on the pavement, butterflies at the flower tubs and
// leaves from the plane tree. The small ones are instanced: a few draw calls in all.
const TAU = Math.PI * 2;
export const TRAFFIC = Object.freeze({ lane: -3.4, half: .66, end: 56, wait: Object.freeze([-12.6, -17.6]), speed: 4.6 });

export function createStreetLife(THREE, scene, kit, { tree, flowers, sound = () => {} }) {
  const { mesh, box, round, matte } = kit;
  const block = (color, x, y, z, w, h, d, parent) => mesh(box, matte(color), x, y, z, w, h, d, parent);
  const instanced = (name, geometry, material, count) => { const m = new THREE.InstancedMesh(geometry, material, count); m.name = name; m.frustumCulled = false; scene.add(m); return m; };
  const dummy = new THREE.Object3D();
  const put = (target, i, x, y, z, { yaw = 0, pitch = 0, roll = 0, scale = 1 } = {}) => {
    dummy.position.set(x, y, z); dummy.rotation.set(pitch, yaw, roll, 'YXZ'); dummy.scale.setScalar(scale); dummy.updateMatrix(); target.setMatrixAt(i, dummy.matrix); target.instanceMatrix.needsUpdate = true;
  };
  const reaction = cue => {
    let amount = 0, wanted = 0;
    const tap = createTapReaction({ duration: 2.6, apply(t) { wanted = hold(t * 2.6, [.02, 1.7], .5); }, rest() { wanted = 0; } });
    return { onTap() { tap.trigger(); sound(cue); }, step(dt) { tap.update(dt); amount += Math.max(-dt * 2.4, Math.min(dt * 2.4, wanted - amount)); return amount; }, reset() { tap.reset(); amount = wanted = 0; } };
  };

  // Car and van: +Z is forward, they drive to the right (+x).
  const vehicle = (id, name, build) => {
    const object = addGroup(THREE, scene, name, 0, 0, TRAFFIC.lane, Math.PI / 2), body = addGroup(THREE, object, `${name} body`);
    build(body);
    for (const s of [-1, 1]) { block(0xfff2b8, s * .42, .62, body.userData.length / 2 + .01, .2, .14, .04, body); block(0xe8503c, s * .42, .62, -body.userData.length / 2 - .01, .2, .14, .04, body); }
    return { id, object, body, hit: createHitBox(THREE, object, { radius: 1.25, y: .8, name: `${name} hit area` }), tap: reaction('honk') };
  };
  const dark = 0x2a2e38, glass = 0xbfe4f4;
  const cars = [
    vehicle('car', 'Yellow car', b => { b.userData.length = 2.7;
      block(0xffc93a, 0, .58, 0, 1.28, .5, 2.7, b); block(0xffc93a, 0, 1.28, -.15, 1.12, .1, 1.35, b); block(glass, 0, 1.03, -.15, 1.06, .42, 1.42, b); block(dark, 0, .34, 0, 1.3, .1, 2.74, b);
      for (const s of [-1, 1]) for (const z of [-.8, -.12, .5]) block(0xffc93a, s * .54, 1.03, z, .06, .44, .08, b); }),
    vehicle('van', 'Flower van', b => { b.userData.length = 3.1;
      block(0x5ab8a8, 0, 1.05, -.35, 1.32, 1.4, 2.4, b); block(0x5ab8a8, 0, .68, 1.15, 1.32, .66, .8, b); block(glass, 0, 1.3, .95, 1.2, .55, .5, b); block(0xffffff, 0, .98, -.35, 1.34, .12, 2.42, b); block(dark, 0, .34, 0, 1.3, .1, 3.12, b);
      for (const s of [-1, 1]) for (let k = 0; k < 5; k++) mesh(round, matte(0xf58aa8), s * .67, 1.4 + Math.cos(k * TAU / 5) * .16, -.5 + Math.sin(k * TAU / 5) * .16, .03, .1, .1, b);
      for (const s of [-1, 1]) mesh(round, matte(0xffd84a), s * .68, 1.4, -.5, .04, .09, .09, b); }),
  ];
  const wheelShape = new THREE.CylinderGeometry(.3, .3, .2, 7).rotateZ(Math.PI / 2);
  const wheels = instanced('Traffic wheels', wheelShape, matte(0x33363f), 8);
  let gone = 0, pace = 0, time = 0, flap = 0, rise = 0, scared = 0;

  // The balloon.
  const balloon = addGroup(THREE, scene, 'Hot-air balloon'), stripes = [0xf2604a, 0xffd23a, 0xf7f3e8, 0x4aa8d8];
  for (let i = 0; i < 12; i++) mesh(new THREE.SphereGeometry(2.6, 2, 9, i / 12 * TAU, TAU / 12, 0, Math.PI * .86), matte(stripes[i % 4]), 0, 5, 0, 1, 1.12, 1, balloon);
  block(0xb87a4a, 0, 1, 0, .95, .75, .95, balloon); block(0x8a5a34, 0, 1.4, 0, 1.05, .1, 1.05, balloon);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const rope = block(0x6a4a34, sx * .5, 1.95, sz * .5, .03, 1.2, .03, balloon); rope.rotation.set(sz * .12, 0, -sx * .12); }
  const burner = new THREE.Mesh(new THREE.ConeGeometry(.2, .8, 6), new THREE.MeshBasicMaterial({ color: 0xffb03a }));
  burner.name = 'Burner flame'; burner.position.y = 2.1; balloon.add(burner);
  const balloonTap = reaction('burner');

  // Birds, butterflies: one wing shape, two instances each. Pigeons: body, head. Leaves.
  const wing = new THREE.BufferGeometry();
  wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .22, 1, 0, -.1, 0, 0, -.22], 3)); wing.computeVertexNormals();
  const flat = color => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  const BIRDS = 9, birds = instanced('Bird wings', wing, flat(0x4a5a72), BIRDS * 2);
  const FLIES = 6, flies = instanced('Butterfly wings', wing, flat(0xffffff), FLIES * 2), color = new THREE.Color();
  for (let i = 0; i < FLIES * 2; i++) flies.setColorAt(i, color.set([0xff8ab0, 0x7ac8f5, 0xffd24a][(i >> 1) % 3]));
  const PIGEONS = 6, pigeonSpots = [[.2, 0, 0], [1.1, .5, 1.4], [-.8, .7, 2.6], [.6, 1.4, 4], [-.5, -.6, 5], [1.7, -.5, .8]];
  const flock = addGroup(THREE, scene, 'Pigeons', -4.3, 0, 5.2), pigeonBodies = instanced('Pigeon bodies', new THREE.IcosahedronGeometry(1, 1).scale(.13, .13, .22), matte(0x9aa6b8), PIGEONS), pigeonHeads = instanced('Pigeon heads', new THREE.IcosahedronGeometry(.08, 1), matte(0x5a7a8a), PIGEONS);
  const pigeonWings = instanced('Pigeon wings', wing, flat(0xc4ccd8), PIGEONS * 2);
  const pigeonTap = reaction('flutter');
  const LEAVES = 16, leaves = instanced('Falling leaves', new THREE.OctahedronGeometry(.13, 0).scale(1, .2, .7), matte(0xf0a83a), LEAVES);
  const wings = (target, i, x, y, z, yaw, beat, size) => { // a pair of wings that beat together
    put(target, i * 2, x, y, z, { yaw, roll: beat, scale: size });
    dummy.position.set(x, y, z); dummy.rotation.set(0, yaw, -beat, 'YXZ'); dummy.scale.set(-size, size, size); dummy.updateMatrix(); target.setMatrixAt(i * 2 + 1, dummy.matrix);
  };

  const life = {
    /** Set by the scene: the traffic may drive once the fire truck has done its work. */
    go: false,
    targets: [
      ...cars.map(({ id, object, hit, tap }) => ({ id, object, hit, onTap: tap.onTap })),
      { id: 'balloon', object: balloon, hit: createHitBox(THREE, balloon, { radius: 3.2, y: 4.4, name: 'Balloon hit area' }), onTap: balloonTap.onTap },
      { id: 'pigeons', object: flock, hit: createHitBox(THREE, flock, { radius: 1.2, y: .4, name: 'Pigeons hit area' }), onTap: pigeonTap.onTap },
    ],
    update(dt) {
      time += dt; flap += dt * 7;
      pace += Math.max(-dt * 2, Math.min(dt * 2, (life.go ? TRAFFIC.speed : 0) - pace)); gone += pace * dt;
      cars.forEach((car, i) => {
        const from = TRAFFIC.wait[i], x = (from + gone + TRAFFIC.end) % (TRAFFIC.end * 2) - TRAFFIC.end, k = car.tap.step(dt);
        const size = Math.max(.01, smooth((TRAFFIC.end - Math.abs(x)) / 6)); // they fade into the distance at either end
        car.object.position.x = x; car.object.scale.setScalar(size);
        car.body.position.y = .015 * Math.sin(time * 9 + i) + .1 * k * Math.sin(time * 6) ** 2; car.body.rotation.z = .05 * k * Math.sin(time * 6);
        [-1, 1].forEach((sx, a) => [-1, 1].forEach((sz, b) => put(wheels, i * 4 + a * 2 + b, x + sz * (i ? .98 : .85) * size, .3 * size, TRAFFIC.lane + sx * .6 * size, { yaw: Math.PI / 2, pitch: (gone / .3) % TAU, scale: size })));
      });
      const up = balloonTap.step(dt), a = time * .03 + 3.5; // high beyond the houses, a slow round
      rise += (up - rise) * Math.min(1, dt * 1.5);
      balloon.position.set(Math.sin(a) * 34, 13 + .8 * Math.sin(time * .4) + 3 * rise, Math.cos(a) * 34); balloon.rotation.y = time * .08;
      burner.scale.set(1, .35 + .65 * up + .08 * Math.sin(flap), 1); burner.visible = up > .05 || time % 6 < 1.4;
      for (let i = 0; i < BIRDS; i++) { // a loose V, circling over the roofs
        const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1, b = -time * .13 - row * .05, r = 24 + side * row * .9;
        wings(birds, i, Math.sin(b) * r, 12.5 + .5 * Math.sin(time * .7 + i) + row * .15, Math.cos(b) * r, b - Math.PI / 2, .15 + .55 * Math.sin(flap + i * .7), .62);
      }
      birds.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < FLIES; i++) {
        const [fx, fz] = flowers[i % flowers.length], p = time * (.7 + i * .06) + i * 2.1;
        wings(flies, i, fx + .75 * Math.sin(p), 1.15 + .25 * Math.sin(p * 1.7), fz + .75 * Math.cos(p * .8), p * .9, .5 + .6 * Math.sin(flap * 1.6 + i), .17);
      }
      flies.instanceMatrix.needsUpdate = true;
      scared = pigeonTap.step(dt); // a tap: they flutter up in a small circle and come down again
      pigeonSpots.forEach(([px, pz, phase], i) => {
        const turn = phase + scared * 2.4, peck = Math.max(0, Math.sin(time * 1.5 + phase)) ** 3 * (1 - scared), s = Math.sin(time * .35 + phase), x = flock.position.x + px + .35 * s + scared * .9 * Math.sin(turn), z = flock.position.z + pz + scared * .9 * Math.cos(turn);
        const y = .24 + scared * (1.5 + i % 3 * .35), yaw = phase + .8 * Math.sin(time * .35 + phase);
        put(pigeonBodies, i, x, y, z, { yaw, pitch: .35 * peck });
        put(pigeonHeads, i, x + Math.sin(yaw) * (.17 + .05 * peck), y + .15 - .23 * peck, z + Math.cos(yaw) * (.17 + .05 * peck));
        wings(pigeonWings, i, x, y + .06, z, yaw, scared * .8 * Math.sin(flap * 1.7 + i) - 1.35 * (1 - scared), .34);
      });
      pigeonWings.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < LEAVES; i++) {
        const u = (time * .11 + i / LEAVES) % 1, b = i * 2.4, r = .5 + (i * 7 % 5) * .32;
        put(leaves, i, tree[0] + Math.cos(b) * r + .5 * Math.sin(u * 9 + i), 5 * (1 - u) + .05, tree[1] + Math.sin(b) * r * .7 + .2 * Math.cos(u * 7 + i), { yaw: u * 6 + i, pitch: u * 8, scale: Math.min(1, u * 8, (1 - u) * 12) + .001 });
      }
    },
    reset() { gone = pace = time = flap = rise = scared = 0; life.go = false; for (const car of cars) car.tap.reset(); balloonTap.reset(); pigeonTap.reset(); life.update(0); },
  };
  life.reset();
  return life;
}
