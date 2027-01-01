import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createGroundMesh } from '../../core/terrain.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { seededRandom } from '../../core/random.js';
import { smooth, hold } from '../../core/story-timeline.js';
import { createVillager } from './folk.js';
import { buildBoat, createLighthouse, createSeaMaterial } from './shore.js';
import { addPainted, createHalo, grainTexture, leafGeometry, loftGeometry, paintedGeometry, strandGeometry, turnedGeometry } from './finish.js';
import { createVillage } from './workshop.js';

// The rough sea at dawn (scene 9): rolling swells everything floats on, Geppetto's
// boat that breaks in two, a pair of dolphins, gulls, and the home shore with its
// lighthouse and the villagers who light their lanterns. All original designs.
const TAU = Math.PI * 2;
const ease = (value, target, dt, rate = 6, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));

/**
 * The sea round the scene's centre. `height(x, z)` is the water level there now (the
 * swells roll toward the shore, `toShore` radians, and calm down close to it). Flecks of
 * foam drift past the swimmers against their course, so they seem to move on; `speed(k)` hurries them.
 */
export function createRoughSea({ THREE, scene, reducedMotion }, { toShore, calmFrom = 13, glow = [0, -1], color = 0x3f7fa8, emissive = 0x123048 }) {
  const dx = Math.sin(toShore), dz = Math.cos(toShore), swellSize = .42;
  let clock = 0, flow = 0, hurry = 0;
  const height = (x, z) => {
    const along = x * dx + z * dz, across = x * dz - z * dx;
    const size = swellSize * (1 - .85 * smooth((along - calmFrom) / 7)) * (1 - smooth((Math.hypot(x, z) - 30) / 12));
    return size * (.5 * Math.sin(along * .55 - clock * 1.1) + .3 * Math.sin(across * .8 + clock * .7 + 1) + .2 * Math.sin(along * .9 + across * .5 - clock * 1.6));
  };
  const surface = createSeaMaterial(THREE, { color, emissive, span: 88, size: 6, strength: .5 }), { material } = surface;
  const N = 56, SPAN = 88, cell = SPAN / N, base = new Float32Array((N + 1) ** 2 * 3), tint = new THREE.Color(), deep = new THREE.Color(.84, .92, 1.04), gold = new THREE.Color(1.5, 1.3, 1.1);
  const shade = (x, z) => { const r = Math.hypot(x, z) || 1, lane = Math.max(0, (x * glow[0] + z * glow[1]) / r) ** 40 * smooth((r - 4) / 14); return tint.copy(deep).lerp(gold, lane * .8); }; // a path of gold toward the sun
  const water = new THREE.Mesh(new THREE.PlaneGeometry(SPAN, SPAN, N, N).rotateX(-Math.PI / 2), material);
  water.name = 'Sea';
  water.frustumCulled = false;
  water.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 64);
  scene.add(water);
  const points = water.geometry.attributes.position, normals = water.geometry.attributes.normal;
  for (let i = 0; i < points.count; i++) shade(points.getX(i), points.getZ(i)).toArray(base, i * 3);
  const hues = new THREE.Float32BufferAttribute(base.slice(), 3);
  water.geometry.setAttribute('color', hues);
  const ring = new THREE.RingGeometry(42, 170, 72, 6).rotateX(-Math.PI / 2), rp = ring.attributes.position, rc = [];
  for (let i = 0; i < rp.count; i++) { shade(rp.getX(i), rp.getZ(i)); rc.push(tint.r, tint.g, tint.b); ring.attributes.uv.setXY(i, rp.getX(i) / SPAN + .5, .5 - rp.getZ(i) / SPAN); }
  ring.setAttribute('color', new THREE.Float32BufferAttribute(rc, 3));
  const far = new THREE.Mesh(ring, material);
  far.name = 'Far sea';
  far.position.y = -.02;
  scene.add(far);
  const random = seededRandom(31), count = 90, reach = 24;
  const foam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xf4fbff, emissive: 0x4a6a7a }), count);
  foam.name = 'Foam';
  foam.frustumCulled = false;
  foam.raycast = () => {};
  scene.add(foam);
  const flecks = Array.from({ length: count }, () => ({ along: random() * reach * 2, across: (random() - .5) * reach * 2, size: .1 + random() * .2, turn: random() * TAU }));
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3();
  const high = new Float32Array(points.count), row = N + 1, colour = hues.array, place = points.array, lean = normals.array;
  const draw = () => {
    for (let i = 0; i < high.length; i++) place[i * 3 + 1] = high[i] = height(place[i * 3], place[i * 3 + 2]);
    for (let i = 0; i < high.length; i++) { // round swells, pale and thin at their crests
      const c = i % row, left = high[c ? i - 1 : i], right = high[c < N ? i + 1 : i], back = high[i >= row ? i - row : i], front = high[i < high.length - row ? i + row : i];
      const nx = (left - right) / (2 * cell), nz = (back - front) / (2 * cell), l = Math.hypot(nx, 1, nz), k = 1 + Math.max(-.2, high[i] * .95);
      lean[i * 3] = nx / l; lean[i * 3 + 1] = 1 / l; lean[i * 3 + 2] = nz / l;
      colour[i * 3] = base[i * 3] * k; colour[i * 3 + 1] = base[i * 3 + 1] * (1 + (k - 1) * .9); colour[i * 3 + 2] = base[i * 3 + 2] * (1 + (k - 1) * .6);
    }
    points.needsUpdate = normals.needsUpdate = hues.needsUpdate = true;
    flecks.forEach((fleck, i) => {
      const along = reach - ((fleck.along + flow) % (reach * 2)), x = dx * along + dz * fleck.across, z = dz * along - dx * fleck.across;
      const k = Math.max(.001, 1 - smooth((Math.hypot(x, z) - 14) / 6)) * fleck.size;
      foam.setMatrixAt(i, matrix.compose(p.set(x, height(x, z) + .01, z), q.setFromAxisAngle(up, fleck.turn), s.set(k * 2.6, k * .25, k)));
    });
    foam.instanceMatrix.needsUpdate = true;
  };
  draw();
  return {
    height, water,
    speed(k) { hurry = k; },
    update(dt) { const calm = reducedMotion?.() ? .4 : 1; clock += dt * calm; flow += dt * (.5 + hurry * 2.2) * calm; surface.flow(dt * calm * (1.5 + hurry * 2)); draw(); },
    reset() { clock = flow = hurry = 0; surface.reset(); },
  };
}

/**
 * Geppetto's little blue boat, whole at first. `apart(k)` (0..1) breaks it in two: the
 * halves tip up and drift apart and loose planks float off. Tap: the halves bob and
 * roll with a creak and the planks spin.
 */
export function createBreakingBoat({ THREE, scene, sound = () => {}, reducedMotion }, { x, z, yaw, height }) {
  const root = addGroup(THREE, scene, "Geppetto's broken boat", x, 0, z, yaw);
  const halves = [1, -1].map(end => {
    const half = addGroup(THREE, root, end > 0 ? 'Bow half' : 'Stern half');
    const shape = addGroup(THREE, half, 'Hull shape', 0, .1, 0);
    buildBoat(THREE, null, shape, 0x3a7ab8, { mast: false, half: end });
    if (end < 0) { // the lantern on its pole, as in scene 8
      addPainted(THREE, shape, 'Lantern pole', [{ geometry: strandGeometry(THREE, [[0, 0, -1.72], [0, .9, -1.76], [0, 1.22, -1.72], [0, 1.3, -1.5], [0, 1.24, -1.36]], [.035, .03, .026, .022, .018], { sides: 7 }), color: 0xb8804e, low: 0x6a4a2c }, { geometry: turnedGeometry(THREE, [[0, .86], [.1, .86], [.1, .9], [.07, .9]], 10), color: 0x4a4c5c, at: [0, 0, -1.36] }, { geometry: turnedGeometry(THREE, [[.12, 1.08], [.05, 1.13], [0, 1.22]], 10), color: 0x4a4c5c, at: [0, 0, -1.36] }], { double: true });
      addPainted(THREE, shape, 'Lantern light', [{ geometry: turnedGeometry(THREE, [[.07, .9], [.1, .95], [.1, 1.02], [.07, 1.08]], 10), color: 0xfff0b8, low: 0xffb050, at: [0, 0, -1.36] }], { lit: false });
    }
    return { half, end };
  });
  // A pair of oars in their rowlocks, while the boat is whole: `row(k, phase)` pulls them.
  const oars = [-1, 1].map(s => {
    const oar = addGroup(THREE, root, 'Oar', s * .8, .5, -.02);
    addPainted(THREE, oar, 'Oar shape', [{ geometry: new THREE.CylinderGeometry(.026, .03, 1.75, 7).rotateZ(Math.PI / 2), color: 0xd8b07a, low: 0xa87848, at: [s * .3, 0, 0] }, { geometry: new THREE.IcosahedronGeometry(.12, 1), color: 0xe4c090, at: [s * 1.25, 0, 0], size: [2, .24, .8] }]);
    return { oar, s };
  });
  let pull = 0, phase = 0;
  const planks = [[-1.6, -.6, .5], [1.7, .9, -.8], [-1.2, 2.3, 1.4]].map(([px, pz, turn], k) => {
    const plank = addGroup(THREE, root, 'Loose plank', px, 0, pz, turn);
    addPainted(THREE, plank, 'Plank shape', [{ geometry: new THREE.BoxGeometry(.24, .06, 1.1), color: k ? 0x4a8ccc : 0xd8b07a, low: 0x2c5c8c }, ...[-1, 0, 1].map(s => ({ geometry: new THREE.ConeGeometry(.05, .2 + (s === 0 ? .14 : 0), 4).rotateX(Math.PI / 2), color: 0xf0cc94, at: [s * .075, 0, .6], size: [1, .6, 1] }))]);
    return { plank, px, pz, turn };
  });
  const hit = createHitBox(THREE, root, { radius: 1.4, y: .4, name: 'broken boat hit area' });
  hit.scale.set(1, .7, 2);
  let clock = 0, apart = 0, rock = 0, want = 0, spin = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = hold(t, [0, .8]); }, rest() { want = 0; } });
  const world = new THREE.Vector3();
  const level = (lx, lz) => { world.set(x + lx * Math.cos(yaw) + lz * Math.sin(yaw), 0, z - lx * Math.sin(yaw) + lz * Math.cos(yaw)); return height(world.x, world.z); };
  return {
    id: 'boat', object: root, hit,
    onTap() { reaction.trigger(); sound('creak'); },
    apart(k) { apart = k; },
    row(k, p) { pull = k; phase = p; },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      rock = ease(rock, want, dt, 5, 2);
      clock += dt * 2.4;
      spin += dt * rock * 2;
      const whole = level(0, 0), roll = Math.sin(clock * .6) * .1 * calm;
      for (const { half, end } of halves) {
        const shift = end * 1.35 * apart, water = whole + (level(0, shift) - whole) * apart;
        half.position.set(end * .3 * apart, water - .08 * apart, shift);
        half.rotation.set(-end * .3 * apart + Math.sin(clock + end * apart) * (.03 + rock * .1) * calm, end * .35 * apart, roll + (end * .16 + Math.sin(clock * .8 + end) * (.05 + rock * .16) * calm) * apart);
      }
      for (const { oar, s } of oars) { // back through the water, then up and forward again
        oar.visible = apart < .02;
        oar.position.y = whole + .5;
        oar.rotation.set(0, s * Math.cos(phase) * .42 * pull, -s * (.3 - Math.max(0, Math.sin(phase)) * .24 * pull));
      }
      for (const [k, { plank, px, pz, turn }] of planks.entries()) {
        plank.visible = apart > .02;
        plank.scale.setScalar(Math.max(.01, apart));
        plank.position.set(px * apart, level(px, pz) + .02, pz * apart);
        plank.rotation.set(Math.sin(clock * .7 + k) * .1 * calm, turn + spin * (k % 2 ? 1 : -1), 0);
      }
    },
    reset() { reaction.reset(); clock = apart = rock = want = spin = pull = phase = 0; },
  };
}

/**
 * Two friendly dolphins swimming in a ring, their backs rising out of the water. Tap:
 * they leap out one after the other and dive back in with a splash. A tap in mid-leap
 * makes them leap once more.
 */
export function createDolphins({ THREE, scene, sound = () => {}, reducedMotion, splash }, { x, z, radius = 2.3, height }) {
  const root = addGroup(THREE, scene, 'Dolphins', x, 0, z);
  const skin = new THREE.MeshLambertMaterial({ vertexColors: true }), c0 = new THREE.Color(), c1 = new THREE.Color();
  const shape = loftGeometry(THREE, [[-1.15, .03, .05, .05], [-1, .07, .11, .1], [-.7, .14, .19, .16], [-.3, .25, .3, .25], [.1, .31, .36, .31], [.45, .3, .34, .3], [.7, .25, .29, .24], [.88, .17, .2, .17, -.02], [.95, .1, .09, .1, -.06], [1.15, .075, .055, .07, -.08], [1.34, .045, .035, .045, -.08], [1.38, .01, .01, .01, -.08]], (px, py, pz) => c0.set(0x5d84a8).lerp(c1.set(0xf2f6fa), smooth((-.02 - py + Math.max(0, pz - .7) * -.1) / .16)).getHex(), { sides: 16 });
  const fins = [
    { geometry: strandGeometry(THREE, [[0, .28, .1], [0, .48, -.1], [0, .62, -.32], [0, .6, -.42]], [.17, .12, .05, .006], { sides: 8, flat: .3 }), color: 0x4a7094 },
    ...[-1, 1].flatMap(s => [{ geometry: strandGeometry(THREE, [[s * .24, -.1, .36], [s * .46, -.2, .22], [s * .62, -.27, .02]], [.035, .03, .004], { sides: 8, flat: 3 }), color: 0x5d84a8 }, { geometry: new THREE.IcosahedronGeometry(.045, 1), color: 0x16202c, at: [s * .2, .05, .76], size: [.5, 1, 1] }, { geometry: new THREE.IcosahedronGeometry(.014, 1), color: 0xffffff, at: [s * .222, .07, .775] },
      { geometry: strandGeometry(THREE, [[s * .03, -.09, 1.33], [s * .085, -.1, 1.1], [s * .15, -.06, .88]], [.006, .01, .004], { sides: 4 }), color: 0x3a5068 }]),
  ];
  const LEAP = 1.3;
  const pod = [0, 1].map(k => {
    const pivot = addGroup(THREE, root, 'Dolphin');
    const body = addGroup(THREE, pivot, 'Dolphin body');
    const hull = new THREE.Mesh(shape, skin); hull.name = 'Dolphin shape'; body.add(hull);
    addPainted(THREE, body, 'Dolphin fins', fins);
    const tail = addGroup(THREE, body, 'Dolphin tail', 0, 0, -1.08);
    addPainted(THREE, tail, 'Dolphin flukes', [-1, 1].map(s => ({ geometry: strandGeometry(THREE, [[0, 0, .06], [s * .2, 0, -.08], [s * .42, 0, -.3]], [.03, .035, .004], { sides: 8, flat: 3.4 }), color: 0x4a7094 })));
    return { pivot, body, tail, k, leap: -1, wait: -1, again: false, out: false, in: false };
  });
  const hit = createHitBox(THREE, root, { radius: radius + .5, y: .4, name: 'dolphins hit area' });
  hit.scale.y = .45;
  const at = new THREE.Vector3();
  let angle = 0, clock = 0;
  const wet = (d, amount) => splash.emit(d.pivot.getWorldPosition(at).setY(height(at.x, at.z)), { amount, speed: 2.8, spread: .5, size: .09 });
  return {
    id: 'dolphins', object: root, hit,
    onTap() { sound('dolphin'); for (const d of pod) if (d.leap >= 0) d.again = true; else if (d.wait < 0) d.wait = d.k * .4; },
    update(dt) {
      const calm = reducedMotion?.() ? .4 : 1;
      angle += dt * .75 * calm;
      clock += dt * 2.2;
      for (const d of pod) {
        if (d.wait >= 0) { d.wait -= dt; if (d.wait < 0) { d.leap = 0; d.out = d.in = false; } }
        if (d.leap >= 0) { d.leap += dt; if (d.leap >= LEAP) { d.leap = -1; if (d.again) { d.again = false; d.wait = .15; } } }
        const u = d.leap >= 0 ? d.leap / LEAP : 0, a = angle + d.k * 2.4, px = Math.sin(a) * radius, pz = Math.cos(a) * radius;
        const arc = Math.sin(Math.PI * u), window = smooth(u / .25) * (1 - smooth((u - .75) / .25));
        d.pivot.position.set(px, height(x + px, z + pz) - .16 + Math.sin(clock + d.k * 2) * .12 * (1 - window) + arc * 1.7 * calm, pz);
        d.pivot.rotation.y = a + Math.PI / 2;
        d.body.rotation.x = -Math.cos(Math.PI * u) * .95 * window * calm + Math.cos(clock + d.k * 2) * -.12 * (1 - window);
        d.tail.rotation.x = Math.sin(clock * 2 + d.k) * .3 * calm;
        if (u > .08 && !d.out) { d.out = true; wet(d, 8); }
        if (u > .92 && !d.in) { d.in = true; wet(d, 14); sound('splash'); }
      }
    },
    reset() { angle = clock = 0; for (const d of pod) { d.leap = d.wait = -1; d.again = d.out = d.in = false; } },
  };
}

/** Three gulls circling over the swimmers. Tap: they call, swoop low and flap up again. */
export function createGulls({ THREE, scene, sound = () => {}, reducedMotion }, { x, y, z, radius = 3 }) {
  const root = addGroup(THREE, scene, 'Gulls', x, y, z);
  const wingShape = paintedGeometry(THREE, [{ geometry: strandGeometry(THREE, [[0, 0, 0], [.3, .05, .05], [.62, .03, -.02], [.92, -.03, -.2]], [.028, .03, .02, .004], { sides: 8, flat: 4 }), color: 0xffffff, low: 0xc4ccd8 }, { geometry: strandGeometry(THREE, [[.66, .034, -.04], [.82, 0, -.12], [.94, -.03, -.22]], [.022, .016, .003], { sides: 7, flat: 4 }), color: 0x3c4454 }]), feathers = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const bodyShape = paintedGeometry(THREE, [{ geometry: strandGeometry(THREE, [[0, .0, -.4], [0, .0, -.2], [0, 0, .05], [0, .05, .25], [0, .1, .36], [0, .09, .45]], [.02, .09, .14, .11, .1, .03], { sides: 10 }), color: 0xffffff, low: 0xd4dae4 }, { geometry: new THREE.ConeGeometry(.035, .17, 6).rotateX(Math.PI / 2), color: 0xf6b030, at: [0, .08, .51] },
    ...[-1, 0, 1].map(s => ({ geometry: leafGeometry(THREE, .26, .1), color: 0xf4f6fa, at: [0, .01, -.3], turn: [-Math.PI / 2, 0, s * .35] })), ...[-1, 1].map(s => ({ geometry: new THREE.IcosahedronGeometry(.018, 1), color: 0x1c2028, at: [s * .07, .13, .4] }))]);
  const birds = [0, 1, 2].map(k => {
    const bird = addGroup(THREE, root, 'Gull');
    const body = new THREE.Mesh(bodyShape, feathers); body.name = 'Gull body'; bird.add(body);
    const wings = [-1, 1].map(s => {
      const wing = addGroup(THREE, bird, 'Gull wing', s * .08, .04, .03);
      const sail = new THREE.Mesh(wingShape, feathers); sail.name = 'Gull wing shape'; sail.scale.x = s; wing.add(sail);
      return { wing, s };
    });
    return { bird, wings, k };
  });
  const hit = createHitBox(THREE, root, { radius: radius + .4, name: 'gulls hit area' });
  hit.scale.y = .35;
  let angle = 0, flap = 0, swoop = 0, want = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { want = hold(t, [0, .6], .3); }, rest() { want = 0; } });
  return {
    id: 'gulls', object: root, hit,
    onTap() { reaction.trigger(); sound('gull'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      swoop = ease(swoop, want, dt, 5, 1.6);
      angle -= dt * (.4 + swoop * .5) * calm;
      flap += dt * (3.4 + swoop * 3);
      for (const { bird, wings, k } of birds) {
        const a = angle + k / 3 * TAU, r = radius * (.75 + k * .12);
        bird.position.set(Math.sin(a) * r, k * .35 - swoop * (1.3 - k * .2) + Math.sin(flap * .3 + k) * .1, Math.cos(a) * r);
        bird.rotation.set(0, a - Math.PI / 2, .2);
        for (const { wing, s } of wings) wing.rotation.z = s * (.12 + Math.sin(flap + k * 1.4) * .38 * calm);
      }
    },
    reset() { reaction.reset(); angle = flap = swoop = want = 0; },
  };
}

const FOLK = Object.freeze([['teacher', -3.4, 2.5], ['boy', -2.1, 3.1], ['farmer', -.9, 2.3], ['girl', .3, 3.2], ['lady', 1.5, 2.4], ['badger', 2.8, 2.6]]);

/**
 * The village shore (`toShore` radians, `distance` from the centre): a sandy bay, houses
 * with lit windows, the lighthouse, and villagers on the beach. The grown-ups hold
 * lanterns: `light(k)` (0..1) lights them one after another. Tap the villagers: they
 * cheer, wave and lift their lanterns high.
 */
const ISLE = Object.freeze({ z: -6, depth: 12 });
export function createHomeShore(ctx, { toShore, distance }) {
  const { THREE, scene, kit, sound = () => {}, reducedMotion } = ctx;
  void kit;
  const root = addGroup(THREE, scene, 'Village shore', Math.sin(toShore) * distance, .35, Math.cos(toShore) * distance, toShore + Math.PI); // +z here looks out to sea
  const local = { ...ctx, scene: root };
  const sand = new THREE.Color(0xe6cf9c), wet = new THREE.Color(0xa89878), grass = new THREE.Color(0x86a866);
  // A rounded island with a wavy waterline: `edge` is 1 at the rim of the flat ground,
  // and beyond it the sand slopes down under the sea.
  const edge = (x, z) => { const u = x / 18, v = (z - ISLE.z) / ISLE.depth, a = Math.atan2(v, u); return Math.hypot(u, v) / (1 + .06 * Math.sin(3 * a + 1) + .04 * Math.sin(7 * a + 2)); };
  const beach = createGroundMesh(THREE, {
    size: [56, 40], segments: [84, 60], offsetZ: -ISLE.z, name: 'Home beach',
    height: (x, z) => -1.6 * smooth((edge(x, z) - 1) / .2),
    tint: (x, z, color) => (edge(x, z) > .96 ? color.copy(wet) : z < -1 + Math.sin(x * .6) * .6 && edge(x, z) < .86 ? color.copy(grass) : color.copy(sand)),
  });
  beach.material.map = grainTexture(THREE, { repeat: [24, 18] });
  root.add(beach);
  // A fishing boat drawn up on the sand, and the surf along the waterline.
  const drawnUp = addGroup(THREE, root, 'Boat on the beach', 5, .22, 4.1, 2.5);
  drawnUp.rotation.z = .2;
  buildBoat(THREE, null, drawnUp, 0xe0604e, { mast: false });
  const surf = Array.from({ length: 61 }, (_, k) => { const a = (k / 60 - .5) * 2.7; let r = 1; while (r < 1.4 && -1.6 * smooth((r - 1) / .2) > -.36) r += .004; const wavy = 1 + .06 * Math.sin(3 * (Math.PI / 2 - a) + 1) + .04 * Math.sin(7 * (Math.PI / 2 - a) + 2); return [Math.sin(a) * 18 * r * wavy, -.33, ISLE.z + Math.cos(a) * ISLE.depth * r * wavy]; });
  addPainted(THREE, root, 'Surf', [{ geometry: strandGeometry(THREE, surf, surf.map((_, k) => .16 + .07 * Math.sin(k * 1.7)), { sides: 6, flat: .35 }), color: 0xffffff, low: 0xcfe6f0 }]);
  createVillage(local, { center: [0, -4], inner: 6.5, outer: 12, count: 15, seed: 8, night: true, clear: [[-1.45, 1.45]] });
  const lighthouse = createLighthouse(local, { x: -11, z: 1, aim: [0, distance] });

  const crowd = addGroup(THREE, root, 'Villagers');
  const folk = FOLK.map(([kind, x, z]) => createVillager({ ...ctx, scene: crowd, sound: () => {} }, kind, { x, z, yaw: -x * .06 }));
  const dim = new THREE.Color(0x5a5448), warm = new THREE.Color(0xffc860);
  const frameShape = paintedGeometry(THREE, [{ geometry: turnedGeometry(THREE, [[.14, -.1], [.07, -.03], [.02, 0], [0, 0]], 8), color: 0x4a4038 }, { geometry: new THREE.CylinderGeometry(.11, .11, .04, 8), color: 0x4a4038, at: [0, -.4, 0] }, ...[0, 1, 2, 3].map(k => ({ geometry: new THREE.CylinderGeometry(.01, .01, .3, 4), color: 0x4a4038, at: [Math.sin(k * 1.57) * .1, -.24, Math.cos(k * 1.57) * .1] }))]), frame = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), glassShape = turnedGeometry(THREE, [[.06, -.38], [.095, -.3], [.095, -.18], [.06, -.1]], 8);
  const lamp = (parent, x, y, z) => {
    const holder = addGroup(THREE, parent, 'Lantern', x, y, z);
    const cage = new THREE.Mesh(frameShape, frame); cage.name = 'Lantern frame'; holder.add(cage);
    const glass = new THREE.Mesh(glassShape, new THREE.MeshBasicMaterial({ color: 0x5a5448 }));
    glass.name = 'Lantern glass'; holder.add(glass);
    const halo = createHalo(THREE, holder, { color: 0xffc860, size: 1, opacity: 0, position: [0, -.24, 0] });
    halo.name = 'Lantern halo';
    return { holder, glass, halo };
  };
  const held = folk.filter(f => ['teacher', 'farmer', 'lady', 'badger'].includes(f.id)).map(f => ({ ...lamp(f.character.joints.get('leftWrist'), 0, -.1, .03), turn: createRigRotator(f.character) }));
  const posts = [[-5.4, 3], [5.6, 3], [-7.4, 1.6], [7.6, 1.6]].map(([x, z]) => {
    addPainted(THREE, root, 'Lantern post', [{ geometry: turnedGeometry(THREE, [[.1, 0], [.06, .2], [.05, 1.9], [.07, 1.98], [0, 2.06]], 8), color: 0x7a5c40, low: 0x4a3828, at: [x, 0, z] }, { geometry: strandGeometry(THREE, [[x, 1.8, z], [x, 1.98, z + .14], [x, 2.02, z + .3]], [.02, .025, .02], { sides: 5 }), color: 0x5a4434 }]);
    return lamp(root, x, 2, z + .3);
  });
  const lamps = [...held, ...posts];
  const hit = createHitBox(THREE, crowd, { radius: 2.2, y: 1, name: 'villagers hit area' });
  hit.position.z = 2.7;
  hit.scale.set(2.2, 1, .8);
  let lit = 0, cheer = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { want = hold(t, [0, .8]); }, rest() { want = 0; } });
  const onTap = () => { reaction.trigger(); for (const f of folk) f.onTap(); sound('hooray'); };
  return {
    root, lighthouse,
    villagers: { id: 'villagers', object: crowd, hit, onTap },
    light(k) { lit = k; },
    get lit() { return lit; },
    update(dt) {
      lighthouse.update(dt);
      reaction.update(dt);
      cheer = ease(cheer, want, dt, 5, 1.6);
      clock += dt * 4;
      const calm = reducedMotion?.() ? .4 : 1;
      for (const f of folk) f.update(dt);
      lamps.forEach(({ glass, halo }, k) => {
        const on = smooth(lit * lamps.length - k);
        glass.material.color.copy(dim).lerp(warm, on);
        halo.material.opacity = on * (.5 + .25 * cheer);
        halo.scale.setScalar(1 + .5 * on + .12 * Math.sin(clock * .5 + k) * calm);
      });
      held.forEach(({ holder, turn }, k) => { // the lantern arm comes up as it is lit, higher in a cheer; the lantern hangs straight down
        const on = smooth(lit * lamps.length - k), lift = on * 1.1 + cheer * (.8 + Math.sin(clock + k) * .15 * calm);
        turn('leftShoulder', -lift); turn('leftElbow', .2 * on);
        holder.rotation.x = lift + .4 - .2 * on;
      });
    },
    reset() { lighthouse.reset(); reaction.reset(); for (const f of folk) f.reset(); lit = cheer = want = clock = 0; },
  };
}
