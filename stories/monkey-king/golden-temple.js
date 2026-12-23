import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold, smooth } from '../../core/story-timeline.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { addBirds, addBush, addButterflies } from './decor.js';
import { createFlowers } from './flora.js';
import { createPatternGround, hash2, waves } from './ground.js';
import { addRoof } from './temple.js';
import { villager } from './village-people.js';

// The golden temple in the West (scene 10): a round plaza of white marble with a golden
// lotus, a three-tiered hall with golden roofs to the north, two white and gold towers, a
// great golden bell, a lotus pond, golden-leaved trees and strings of coloured flags;
// clouds and snowy mountains all round. The keeper of the scrolls is an old monk.
const TAU = Math.PI * 2;
export const GOLDEN_LAYOUT = Object.freeze({
  hall: { x: 0, z: -18.5, width: 14, depth: 6 },
  towers: [[-12.4, -13.6], [12.4, -13.6]],
  plaza: { x: 0, z: 0, r: 12 },
  bell: [8.4, -5.8, -.75], pond: { x: -8.2, z: -7, r: 2.3 },
  trees: [[-15.4, -3.6, 1.2], [15.6, -2.6, 1.25], [-15, 5.8, 1.1], [14.6, 7.4, 1.15], [-9.6, 13.4, 1.1], [13.4, 12, 1.2], [7.2, -15.2, .9], [-7.2, -15.2, .9]],
  flags: [[[-13.6, 9.6], [-12.8, .8]], [[13.6, 3.4], [13, -7.4]]],
  lamps: [[-3.2, -8.4], [3.2, -8.4], [11, 2.4], [-11.4, 9]],
});
const L = GOLDEN_LAYOUT;

/** The ground: a flat plaza and garden, soft hills beyond r 18. */
export function goldenTerrain(x, z) {
  const r = Math.hypot(x, z);
  return r > 18 ? (r - 18) * (.35 + .15 * Math.sin(Math.atan2(x, z) * 6)) : 0;
}

/** The height the camera must clear at (x, z): the hall, towers, bell, trees, flags, lamps and hills. */
export function goldenGround(x, z) {
  let h = Math.max(0, goldenTerrain(x, z));
  const near = (px, pz, d) => Math.hypot(x - px, z - pz) < d;
  if (Math.abs(x) < L.hall.width / 2 + 2.4 && z < L.hall.z + L.hall.depth / 2 + 2.6) h = Math.max(h, 13);
  if (L.towers.some(p => near(...p, 2.6))) h = Math.max(h, 10);
  if (near(L.bell[0], L.bell[1], 2)) h = Math.max(h, 3.9);
  for (const [tx, tz, s] of L.trees) if (near(tx, tz, 2.1 * s)) h = Math.max(h, 4.9 * s);
  if (L.flags.flat().some(p => near(...p, .6))) h = Math.max(h, 4.2);
  if (L.lamps.some(p => near(...p, .6))) h = Math.max(h, 1.8);
  if (Math.hypot(x, z) > 17) h = Math.max(h, (Math.hypot(x, z) - 17) * 3);
  return h;
}

function goldenTint() {
  const marble = [0xf4eee0, 0xeae2d0, 0xfaf5ea, 0xe4dac6], greens = [0x8cc466, 0x9ace70, 0x7eb85c, 0xa8d87c];
  return (x, z, h) => {
    const r = Math.hypot(x, z), a = Math.atan2(x, z);
    if (Math.hypot(x - L.pond.x, z - L.pond.z) < L.pond.r + .5) return h < .5 ? 0xe8dcc0 : 0xdccfb0;
    if (r < L.plaza.r) {
      // A golden lotus in the middle: eight petals, a ring, and a rim round the plaza.
      const petal = 3.1 + 1.5 * Math.abs(Math.cos(a * 4));
      if (r < 1.3) return h < .5 ? 0xf2c14a : 0xe8b23c;
      if (r < petal) return Math.floor((a / TAU + 1) * 16) % 2 ? 0xf6d67c : 0xf9e2a0;
      if (r < petal + .55) return 0xe4a83c;
      if (r > L.plaza.r - .9) return h < .5 ? 0xe6b04a : 0xd99a3c;
      return marble[Math.floor(hash2(Math.floor((x + 60) / 1.6) * 2.3, Math.floor((z + 60) / 1.6) * 1.7) * 4)];
    }
    if (Math.abs(x) < 2.4 && (z > 0 || z > L.hall.z)) return h < .5 ? 0xf0e4c8 : 0xe6d6b4;
    if (h < .04) return 0xffffff;
    if (h < .07) return 0xf6c6d8;
    return greens[Math.max(0, Math.min(3, Math.floor((waves(x, z) * .7 + h * .3) * 4)))];
  };
}

/** Builds the temple grounds. Returns { bell, pond (tap parts), update(dt), reset() }. */
export function createGoldenTemple(THREE, scene, kit) {
  const { mesh, matte, round, box, facet } = kit;
  scene.add(createPatternGround(THREE, { size: 110, segments: 120, tint: goldenTint(), height: goldenTerrain, name: 'Golden ground' }));
  const white = matte(0xfaf4e8), cream = matte(0xeadfc6), gold = matte(0xf0b93c), gold2 = matte(0xd6962c), red = matte(0xc23a2e), dark = matte(0x6a3426), glow = matte(0xffe7a6);
  const roofs = { color: 0xf0b23a, edge: 0xc9842a, gold: 0xffd970 };

  // The great hall: three tiers on a white stair, each with a golden roof.
  const H = L.hall, hall = addGroup(THREE, scene, 'Golden hall', H.x, 0, H.z);
  mesh(box, cream, 0, .6, 0, H.width + 3, 1.2, H.depth + 3, hall);
  for (let i = 0; i < 5; i++) mesh(box, white, 0, .12 + i * .24, H.depth / 2 + 1.5 + (4 - i) * .38, 5, .24, .4, hall);
  for (const [y, w, d, h] of [[1.2, H.width - 1, H.depth - 1, 2.8], [5.3, H.width * .62, H.depth * .66, 2], [8.5, H.width * .36, H.depth * .44, 1.6]]) {
    mesh(box, red, 0, y + h / 2, 0, w, h, d, hall);
    const n = Math.round(w / 2.2);
    for (let i = 0; i <= n; i++) mesh(new THREE.CylinderGeometry(.16, .19, h, 8), gold2, -w / 2 + i * w / n, y + h / 2, d / 2 + .18, 1, 1, 1, hall);
    for (let i = 0; i < n; i++) if (Math.abs(i - (n - 1) / 2) > .6) mesh(box, glow, -w / 2 + (i + .5) * w / n, y + h / 2, d / 2 + .03, w / n * .5, h * .5, .06, hall);
    addRoof(THREE, kit, hall, { y: y + h, w: w + 2.4, d: d + 2.2, h: 1.3, ...roofs });
  }
  for (const s of [-1, 1]) mesh(box, dark, s * .8, 2.4, H.depth / 2 - .42, 1.5, 2.3, .1, hall);
  mesh(new THREE.ConeGeometry(.35, 1.5, 8), gold, 0, 12.1, 0, 1, 1, 1, hall);

  // White towers with golden rings and spires.
  L.towers.forEach(([x, z]) => {
    const tower = addGroup(THREE, scene, 'Golden tower', x, 0, z);
    mesh(new THREE.CylinderGeometry(1.9, 2.1, .8, 10), cream, 0, .4, 0, 1, 1, 1, tower);
    mesh(new THREE.CylinderGeometry(1.5, 1.7, .7, 10), white, 0, 1.1, 0, 1, 1, 1, tower);
    mesh(new THREE.SphereGeometry(1.45, 12, 8), white, 0, 2.6, 0, 1, 1.1, 1, tower);
    mesh(new THREE.CylinderGeometry(1.5, 1.5, .18, 12), gold, 0, 2.3, 0, 1, 1, 1, tower);
    mesh(box, gold2, 0, 4.4, 0, .9, .6, .9, tower);
    for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(.5 - i * .065, .56 - i * .065, .26, 10), i % 2 ? gold2 : gold, 0, 4.9 + i * .32, 0, 1, 1, 1, tower);
    mesh(new THREE.ConeGeometry(.12, 1.3, 6), gold, 0, 7.4, 0, 1, 1, 1, tower);
  });

  // The great golden bell in its frame.
  const bellHouse = addGroup(THREE, scene, 'Golden bell', L.bell[0], 0, L.bell[1], L.bell[2]);
  mesh(box, cream, 0, .12, 0, 3, .24, 1.6, bellHouse);
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.13, .15, 3.1, 8), red, s * 1.2, 1.75, 0, 1, 1, 1, bellHouse); mesh(round, gold, s * 1.2, 3.4, 0, .17, .17, .17, bellHouse); }
  mesh(box, red, 0, 3.1, 0, 3, .22, .28, bellHouse);
  const bell = addGroup(THREE, bellHouse, 'Bell swing', 0, 3, 0);
  mesh(new THREE.CylinderGeometry(.42, .72, 1.4, 12), gold, 0, -1, 0, 1, 1, 1, bell);
  mesh(round, gold, 0, -.32, 0, .42, .24, .42, bell);
  for (const [y, r] of [[-1.66, .76], [-1.1, .62], [-.6, .52]]) mesh(new THREE.CylinderGeometry(r, r, .08, 12), gold2, 0, y, 0, 1, 1, 1, bell);
  let ring = 0, ringClock = 0;
  const bellTap = createTapReaction({ duration: 2.5, apply(p) { ring = pulse(p); }, rest() { ring = 0; } });

  // The lotus pond: buds that open wide when it is tapped.
  const P = L.pond, pond = addGroup(THREE, scene, 'Golden lotus pond', P.x, 0, P.z);
  mesh(new THREE.CylinderGeometry(P.r, P.r, .12, 20), new THREE.MeshLambertMaterial({ color: 0x66bcd4, emissive: 0x123a48, flatShading: true }), 0, .06, 0, 1, 1, 1, pond);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(box, i % 2 ? white : gold, Math.sin(a) * (P.r + .12), .16, Math.cos(a) * (P.r + .12), .84, .3, .3, pond).rotation.y = a; }
  const pads = matte(0x5fa050), pink = matte(0xf6a4c2), pale = matte(0xfcd6e2);
  const lotuses = [[0, 0, 1.25], [-1.15, .6, .8], [1.05, .8, .85], [.75, -1.1, .75], [-.9, -1, .8]].map(([x, z, s], i) => {
    const lotus = addGroup(THREE, pond, 'Lotus', x, .16, z);
    lotus.scale.setScalar(s);
    mesh(new THREE.CylinderGeometry(.44, .44, .03, 9), pads, .2, 0, .15, 1, 1, 1, lotus);
    mesh(round, gold, 0, .16, 0, .12, .1, .12, lotus);
    const petals = Array.from({ length: 8 }, (_, k) => {
      const turn = addGroup(THREE, lotus, 'Lotus petal turn', 0, .06, 0, k / 8 * TAU);
      const petal = addGroup(THREE, turn, 'Lotus petal', 0, 0, .08);
      mesh(facet, k % 2 ? pink : pale, 0, .2, 0, .11, .24, .04, petal);
      return petal;
    });
    return { petals, i };
  });
  let open = 0;
  const pondTap = createTapReaction({ duration: 2.6, apply(p) { open = hold(p, [.04, .66], .3); }, rest() { open = 0; } });

  // Golden-leaved trees, flowers, bushes, lamps and strings of flags.
  const bark = matte(0x7a5a40), leaf = matte(0xf2c84a), leaf2 = matte(0xdfa93a), leaf3 = matte(0xa8c85a);
  L.trees.forEach(([x, z, s], i) => {
    const tree = addGroup(THREE, scene, 'Golden tree', x, 0, z, i * 1.3);
    tree.scale.setScalar(s);
    mesh(new THREE.CylinderGeometry(.2, .36, 2.2, 7), bark, 0, 1.1, 0, 1, 1, 1, tree);
    for (const r of [-.7, .7]) mesh(new THREE.CylinderGeometry(.1, .15, 1.3, 5), bark, -r * .6, 2.4, 0, 1, 1, 1, tree).rotation.z = r;
    for (const [px, py, pz, q, m] of [[0, 3.6, 0, 1.2, leaf], [1, 3.1, .3, .9, leaf2], [-1, 3.1, -.2, .95, leaf], [.1, 3, 1, .8, leaf3], [0, 3.1, -1, .85, leaf2]]) mesh(facet, m, px, py, pz, q, q * .75, q, tree);
  });
  createFlowers(THREE, scene, [[-12.8, -8], [13, -9.8], [-13.4, 3], [13.4, 5.6], [-5, 13.6], [5.4, 13.8], [-11.6, 11], [12.2, 10.6]]);
  const bushes = addGroup(THREE, scene, 'Temple bushes'), green = matte(0x6aa850), green2 = matte(0x7cba5c), rose = matte(0xf6a4c2);
  for (const [x, z, s, i] of [[-4.4, -13.2, .7, 0], [4.4, -13.2, .7, 1], [-13.8, -9.8, .8, 2], [14.4, -6.4, .8, 3], [4, 14.4, .75, 4], [-4, 14.4, .75, 5]]) addBush(kit, bushes, x, z, s, i % 2 ? green : green2, i % 3 ? null : rose);
  for (const [x, z] of L.lamps) {
    const lamp = addGroup(THREE, scene, 'Golden lamp', x, 0, z);
    mesh(box, cream, 0, .12, 0, .6, .24, .6, lamp);
    mesh(new THREE.CylinderGeometry(.09, .15, .8, 6), white, 0, .6, 0, 1, 1, 1, lamp);
    mesh(box, glow, 0, 1.15, 0, .3, .32, .3, lamp);
    mesh(new THREE.ConeGeometry(.4, .3, 4).rotateY(Math.PI / 4), gold, 0, 1.45, 0, 1, 1, 1, lamp);
  }
  const flagTones = [0x4a8ad0, 0xffffff, 0xd8402e, 0x5aa850, 0xf2c23a].map(matte);
  const flags = [];
  for (const [[ax, az], [bx, bz]] of L.flags) {
    const line = addGroup(THREE, scene, 'Flag line');
    for (const [x, z] of [[ax, az], [bx, bz]]) { mesh(new THREE.CylinderGeometry(.06, .08, 4, 6), red, x, 2, z, 1, 1, 1, line); mesh(round, gold, x, 4.05, z, .11, .11, .11, line); }
    const yaw = Math.atan2(-(bz - az), bx - ax), n = 11;
    for (let i = 1; i < n; i++) {
      const k = i / n, flag = addGroup(THREE, line, 'Flag', ax + (bx - ax) * k, 3.85 - Math.sin(Math.PI * k) * .7, az + (bz - az) * k, yaw);
      mesh(box, flagTones[i % 5], 0, -.24, 0, .6, .46, .02, flag);
      flags.push(flag);
    }
  }

  // A ring of low clouds, and snowy mountains far off.
  const count = 54, clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x3a3428, flatShading: true }), count);
  clouds.name = 'Cloud ring';
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), tones = [0xffffff, 0xfff2dc, 0xfde8e0].map(c => new THREE.Color(c));
  for (let i = 0; i < count; i++) {
    const a = i / count * TAU * 3, r = 25 + hash2(i, 5) * 9, s = 2.2 + hash2(i, 9) * 2;
    clouds.setMatrixAt(i, m.compose(v.set(Math.sin(a) * r, 2.6 + hash2(i, 7) * 1.6, Math.cos(a) * r), q, sc.set(s * 1.4, s * .6, s)));
    clouds.setColorAt(i, tones[i % 3]);
  }
  scene.add(clouds);
  const far = addGroup(THREE, scene, 'Snowy mountains'), blue = matte(0x9ab0d0), blue2 = matte(0x86a0c4), snow = matte(0xffffff);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + .15, r = 48 + (i * 53 % 9), h = 20 + (i * 31 % 13), w = 8 + (i % 3) * 1.6, x = Math.sin(a) * r, z = Math.cos(a) * r;
    mesh(new THREE.ConeGeometry(w, h, 6), i % 2 ? blue : blue2, x, h / 2 - 1, z, 1, 1, 1, far);
    mesh(new THREE.ConeGeometry(w * .34, h * .32, 6), snow, x, h * .85 - .9, z, 1, 1, 1, far);
  }
  const birds = addBirds(THREE, scene, kit, { count: 5, radius: 14, y: 11, color: 0xffffff });
  const butterflies = addButterflies(THREE, scene, kit, [[-10.4, 3], [10.6, 5], [-6, -10.4]]);

  let time = 0;
  const apply = () => {
    bell.rotation.x = .28 * ring * Math.sin(ringClock);
    for (const { petals, i } of lotuses) for (const petal of petals) petal.rotation.x = .3 + .05 * Math.sin(time * 1.2 + i) + .75 * open;
    flags.forEach((flag, i) => { flag.rotation.x = .22 * Math.sin(time * 1.9 + i * .7); });
    birds(time); butterflies(time);
  };
  apply();
  return {
    bell: { object: bellHouse, tap: bellTap, hit: createHitBox(THREE, bellHouse, { y: 1.9, radius: 1.5, name: 'Golden bell hit area' }) },
    pond: { object: pond, tap: pondTap, hit: createHitBox(THREE, pond, { y: .3, radius: 1.8, name: 'Lotus pond hit area' }) },
    update(dt) { const step = dt > 0 ? dt : 0; time += step; ringClock += step * 4.4; bellTap.update(step); pondTap.update(step); apply(); },
    reset() { time = 0; ringClock = 0; bellTap.reset(); pondTap.reset(); apply(); },
  };
}

/**
 * The keeper of the scrolls: a kind old monk in a white and saffron robe with a tall
 * golden hat and a string of beads (an original design; no holy figure is shown). `act`
 * (0..1): palms (returns a bow), offer (both arms out), wave.
 * Tap: a bow with palms together, then open arms (two variations).
 */
export function createKeeper(THREE, scene, kit, { x = 0, z = 0, yaw = 0, sound = () => {} } = {}) {
  const { mesh, matte, round, box } = kit;
  const height = 1.7, k = height / 1.82;
  const v = villager(THREE, scene, { id: 'scroll-keeper', x, z, yaw, height, skin: '#c98f68', hair: { style: 'bald', color: '#f4f2ee' }, top: '#f6ead0', bottom: '#f6ead0', name: 'Scroll keeper' });
  const robe = matte(0xf6ead0), saffron = matte(0xe88f2a), gold = matte(0xf0b93c), beads = matte(0x7a3a2a), white = matte(0xffffff);
  mesh(new THREE.CylinderGeometry(.2 * k, .37 * k, .9 * k, 12), robe, 0, -.38 * k, 0, 1, 1, .84, v.joint('hips'));
  mesh(new THREE.CylinderGeometry(.375 * k, .38 * k, .08, 12), saffron, 0, -.8 * k, 0, 1, 1, .84, v.joint('hips'));
  mesh(box, robe, 0, -.05, .01, .42, .44, .29, v.joint('chest'));
  const sash = mesh(box, saffron, 0, -.04, .02, .16, .62, .33, v.joint('chest'));
  sash.rotation.z = .55;
  for (const side of ['left', 'right']) {
    mesh(new THREE.CylinderGeometry(.08, .16, .26, 8), robe, 0, -.16, 0, 1, 1, 1, v.joint(`${side}Elbow`));
    mesh(new THREE.CylinderGeometry(.161, .162, .04, 8), saffron, 0, -.29, 0, 1, 1, 1, v.joint(`${side}Elbow`));
  }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; mesh(round, beads, Math.sin(a) * .15, -.05 - .1 * Math.max(0, Math.cos(a)), Math.cos(a) * .15 + .01, .032, .032, .032, v.joint('neck')); }
  mesh(new THREE.CylinderGeometry(.1, .155, .26, 8), gold, 0, .25, -.01, 1, 1, 1, v.joint('head'));
  mesh(round, saffron, 0, .41, -.01, .06, .07, .06, v.joint('head'));
  for (const s of [-1, 1]) mesh(round, white, s * .055, .075, .12, .045, .014, .02, v.joint('head')).rotation.z = s * -.25;
  const act = { palms: 0, offer: 0, wave: 0 };
  let idle = 0, waving = 0, reaction = 0, variation = -1, pending = false;
  const tap = createTapReaction({ duration: 2.4, variations: 2, apply(p, w) { variation = w; reaction = hold(p, [.04, .62], .3); }, rest() { variation = -1; reaction = 0; } });
  const play = () => sound(tap.trigger() ? 'chime' : 'bow');
  const keeper = {
    id: 'scroll-keeper', name: 'Scroll keeper', object: v.object, rig: v.rig, act,
    hit: createHitBox(THREE, v.object, { y: height * .55, radius: .55, name: 'Scroll keeper hit area' }),
    get busy() { return tap.active || pending; },
    onTap() { if (tap.active) { pending = true; return; } play(); },
    reset() { idle = 0; waving = 0; pending = false; tap.reset(); v.face.reset(); for (const key of Object.keys(act)) act[key] = 0; keeper.update(0); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      idle += step; waving += step * 5;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(); }
      const palms = Math.max(act.palms, variation === 0 ? reaction : 0), offer = Math.max(act.offer, variation === 1 ? reaction : 0) * (1 - palms), wave = act.wave * (1 - Math.max(palms, offer));
      v.rig.reset();
      const { turn } = v;
      turn('chest', .02 * Math.sin(idle * 1.4) + .3 * palms);
      turn('head', .2 * palms - .12 * offer, .08 * Math.sin(idle * .5), 0);
      for (const [side, s] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.2 - 1.05 * palms - 1.05 * offer, s * .6 * palms, s * (.35 * offer - .2 * palms));
        turn(`${side}Elbow`, -.5 - 1.2 * palms - .1 * offer);
      }
      turn('rightShoulder', -2 * wave, 0, -.35 * wave);
      turn('rightElbow', -.2 * wave - .3 * wave * Math.sin(waving));
      v.face.update(step, { expression: 'smile', closed: palms > .7, talking: offer > .5 });
    },
  };
  keeper.update(0);
  return keeper;
}

const ROLL = .62; // half the width of an open scroll at full size

/**
 * The three sacred scrolls in `parent`'s space. `pose(i, { x, y, z, yaw, scale })` places a
 * scroll; they glow and bob. Tap: all three unroll wide and show golden pictures (the
 * mountain, the cloud and the sun), then roll up again.
 */
export function createScrolls(THREE, parent, kit, { sound = () => {} } = {}) {
  const { mesh, matte, round, box } = kit;
  const object = addGroup(THREE, parent, 'Sacred scrolls');
  const paper = new THREE.MeshLambertMaterial({ color: 0xfff4d4, emissive: 0x4a3a14, flatShading: true }), gold = new THREE.MeshLambertMaterial({ color: 0xf0b43a, emissive: 0x4a3000, flatShading: true });
  const red = matte(0xb8322c);
  const scrolls = [0, 1, 2].map(i => {
    const scroll = addGroup(THREE, object, 'Sacred scroll');
    const float = addGroup(THREE, scroll, 'Scroll float');
    // The sheet scales out between two rollers; its golden picture scales with it.
    const sheet = addGroup(THREE, float, 'Scroll sheet');
    mesh(box, paper, 0, 0, 0, ROLL * 2, .52, .02, sheet);
    for (const y of [-.24, .24]) mesh(box, gold, 0, y, 0, ROLL * 2, .03, .026, sheet);
    if (i === 0) for (const [x, s] of [[-.2, .8], [.12, 1.1]]) mesh(new THREE.ConeGeometry(.2 * s, .32 * s, 3), gold, x, -.18 + .16 * s, .012, 1, 1, .05, sheet);
    if (i === 1) for (const [x, y, s] of [[-.17, -.03, .11], [0, .03, .15], [.18, -.02, .12]]) mesh(round, gold, x, y, .012, s, s * .8, .012, sheet);
    if (i === 2) { mesh(round, gold, 0, 0, .012, .12, .12, .012, sheet); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; mesh(box, gold, Math.sin(a) * .18, Math.cos(a) * .18, .012, .025, .07, .012, sheet).rotation.z = -a; } }
    const rollers = [-1, 1].map(s => {
      const roller = addGroup(THREE, float, 'Scroll roller');
      mesh(new THREE.CylinderGeometry(.075, .075, .54, 10), paper, 0, 0, 0, 1, 1, 1, roller);
      for (const y of [-.31, .31]) { mesh(new THREE.CylinderGeometry(.05, .05, .1, 8), red, 0, y, 0, 1, 1, 1, roller); mesh(round, gold, 0, y * 1.22, 0, .05, .05, .05, roller); }
      return { roller, s };
    });
    return { scroll, float, sheet, rollers, i };
  });
  let clock = 0, open = 0;
  const tap = createTapReaction({ duration: 2.6, apply(p) { open = hold(p, [.03, .68], .28); }, rest() { open = 0; } });
  let pending = false;
  const play = () => { tap.trigger(); sound('unroll'); };
  const group = {
    id: 'sacred-scrolls', object, scrolls,
    hit: createHitBox(THREE, scrolls[1].scroll, { radius: 1, name: 'Scrolls hit area' }),
    get busy() { return tap.active || pending; },
    get open() { return open; },
    onTap() { if (tap.active) { pending = true; return; } play(); },
    pose(i, { x, y, z, yaw = 0, scale = 1 }) { const { scroll } = scrolls[i]; scroll.position.set(x, y, z); scroll.rotation.y = yaw; scroll.scale.setScalar(scale); },
    update(dt) {
      const step = dt > 0 ? dt : 0;
      clock += step;
      tap.update(step);
      if (pending && !tap.active) { pending = false; play(); }
      const width = .12 + .88 * smooth(open);
      for (const { float, sheet, rollers, i } of scrolls) {
        float.position.y = .05 * Math.sin(clock * 1.7 + i * 1.4);
        float.rotation.z = .05 * Math.sin(clock * 1.1 + i);
        sheet.scale.x = width;
        for (const { roller, s } of rollers) roller.position.x = s * ROLL * width;
      }
    },
    reset() { clock = 0; pending = false; tap.reset(); group.update(0); },
  };
  group.update(0);
  return group;
}

/** The carved chest the scrolls come from: `open(k)` (0..1) lifts the lid. */
export function createScrollChest(THREE, parent, kit, { x = 0, z = 0, yaw = 0 } = {}) {
  const { mesh, matte, box, round } = kit;
  const object = addGroup(THREE, parent, 'Scroll chest', x, 0, z, yaw);
  const red = matte(0xa82e28), gold = matte(0xf0b93c), dark = matte(0x5a2420), white = matte(0xf4eee0);
  mesh(box, white, 0, .15, 0, 1.7, .3, 1.1, object);
  mesh(box, red, 0, .62, 0, 1.35, .64, .76, object);
  mesh(box, dark, 0, .945, 0, 1.2, .02, .62, object);
  for (const s of [-1, 1]) mesh(box, gold, s * .55, .62, 0, .1, .66, .79, object);
  mesh(round, gold, 0, .72, .39, .13, .13, .05, object);
  const lid = addGroup(THREE, object, 'Chest lid', 0, .95, -.38);
  mesh(new THREE.CylinderGeometry(.38, .38, 1.35, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), red, 0, 0, .38, 1, .7, 1, lid);
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.4, .4, .1, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), gold, s * .55, 0, .38, 1, .7, 1, lid);
  return { object, open(k) { lid.rotation.x = -1.7 * k; } };
}

/** The big golden cloud that carries the friends home: a flat heap of puffs, its top at y = 0. `grow(k)` swells it out. */
export function createFerryCloud(THREE, parent, kit, { rx = 2.9, rz = 2.7, z = 0 } = {}) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, parent, 'Golden ferry cloud', 0, 0, z);
  const cream = matte(0xfffaf0), warm = matte(0xffeec4), gold = matte(0xffd65a);
  mesh(round, cream, 0, -.36, 0, rx * .86, .4, rz * .86, object);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, s = .62 + (i % 3) * .13;
    mesh(round, i % 3 ? cream : warm, Math.sin(a) * rx * .82, -.36 + (i % 2) * .08, Math.cos(a) * rz * .82, s * 1.15, s * .6, s, object);
    if (i % 2 === 0) mesh(new THREE.TorusGeometry(.2, .045, 4, 10, Math.PI * 1.5), gold, Math.sin(a) * rx * 1.06, -.28, Math.cos(a) * rz * 1.06, 1, 1, 1, object).rotation.y = a;
  }
  return { object, grow(k) { object.visible = k > .01; object.scale.setScalar(Math.max(.01, k)); } };
}
