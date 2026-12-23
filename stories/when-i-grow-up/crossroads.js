import { addGroup } from '../../core/geometry.js';
import { createPathMover } from '../../core/path-mover.js';
import { createHitBox } from '../../core/story-scene.js';
import { turnToward } from '../../core/story-timeline.js';
import { createBirds, createButterflies, createReaction } from './ambient.js';
import { TOWERS, createMeadow, createSkyline } from './skyline.js';
import { addHouse } from './town.js';

// The crossroads of scene 3: two wide streets that run on to the horizon, zebra crossings
// on all four arms, traffic lights, a round stand for the officer in the middle. School
// at the back left, police station at the back right, a park with a fountain in front.
// Nothing but the traffic may stand on the streets (tested).
export const CROSSROADS = Object.freeze({
  half: 3.2, lane: 1.9, zebra: 4.4, stand: .22,
  school: Object.freeze([-11, -11, 7.4, 5, 4.4]), station: Object.freeze([10.4, -10.6, 6, 4.8, 4]), // x, z, width, depth, height
  fountain: Object.freeze([-9.8, 9.8]), copter: Object.freeze([27, 15]),
});
export const CROSS_HOUSES = Object.freeze([ // x, z, yaw, width, depth, height, wall, roof
  [-20.4, -9.4, .9, 5.2, 4.6, 4.6, 0xf6d9a8, 0xc8553c], [-10, -20.5, .3, 5.4, 4.6, 5, 0xa9d3c8, 0x4a6a8a], [9.4, -20, -.3, 5.2, 4.6, 5.2, 0xf2b8a0, 0x8a4a3a],
  [20.2, -9.6, -.9, 5.4, 4.6, 4.4, 0xc4d8f0, 0x3f5f86], [20.4, 9.6, -2.2, 5.2, 4.6, 4.8, 0xf4e6c4, 0xb8583c], [14.4, 14.6, -2.35, 5, 4.6, 4.3, 0xd8e4b0, 0x5a7a4a],
  [8.8, 20.6, -2.8, 5.2, 4.6, 5, 0xf0b4b8, 0x7a4a6a], [-9.4, 21.4, 2.8, 5.4, 4.6, 4.6, 0xb8cdec, 0x46618a], [-21, 10.4, 2.1, 5.2, 4.6, 4.8, 0xf2c79a, 0x9a4a34],
]);
export const CROSS_TREES = Object.freeze([[-15.6, -14.8], [-6.2, -16], [6.2, -15.4], [15.6, -13.6], [15.2, -6.4], [-17, -6.2], [10.6, 11.4], [16.4, 6.4], [-14.8, 12.6], [-11.2, 15.4], [-15.2, 7], [-6.6, 15.6]]);
export const CROSS_HILLS = Object.freeze(Array.from({ length: 20 }, (_, i) => { const a = (i + .5) / 20 * Math.PI * 2; return [Math.sin(a) * 48, -2, Math.cos(a) * 48, 10 + i % 3 * 2, 6 + i % 4 * 1.5]; })
  .filter(([x, , z, r]) => Math.min(Math.abs(x), Math.abs(z)) > r + 3.6));
export const CROSS_FLOWERS = Object.freeze([[-5.2, 6.4], [6, 6.6], [-6.6, -5.2], [6.2, -5.2], [-7.4, 11.6]]);

/** The height the camera must clear at (x, z). */
export function crossGround(x, z) {
  const C = CROSSROADS;
  for (const [bx, bz, w, d, h] of [C.school, C.station]) if (Math.abs(x - bx) < w / 2 + .5 && Math.abs(z - bz) < d / 2 + .5) return h + 1.8;
  for (const [hx, hz, , w, d, h] of CROSS_HOUSES) if (Math.hypot(x - hx, z - hz) < Math.max(w, d) * .72) return h + 2.2;
  for (const [tx, tz] of CROSS_TREES) if (Math.hypot(x - tx, z - tz) < 1.9) return 4;
  if (Math.hypot(x - C.fountain[0], z - C.fountain[1]) < 2.2) return 2.4;
  if (x > 1 && x < C.half + .6 && z < -7.4 && z > -14.4) return 2.4; // the school bus
  return 0;
}

export function createCrossroads(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, C = CROSSROADS, H = C.half, town = addGroup(THREE, scene, 'Crossroads');
  const block = (color, x, y, z, w, h, d, parent = town) => mesh(box, matte(color), x, y, z, w, h, d, parent);
  const tube = (color, x, y, z, rt, rb, h, sides = 10, parent = town) => mesh(new THREE.CylinderGeometry(rt, rb, h, sides), matte(color), x, y, z, 1, 1, 1, parent);
  const cream = 0xf8f2e4, asphalt = 0x6a7080, white = 0xf6f4ec;

  // Lawn, streets, four paved corners with kerbs, crossings, lane marks.
  tube(0x84c468, 0, -.2, 0, 60, 60, .2, 44);
  block(asphalt, 0, -.06, 0, 118, .1, H * 2); for (const s of [-1, 1]) block(asphalt, 0, -.06, s * (H + 59) / 2, H * 2, .1, 59 - H);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    block(0xe8dcc6, sx * (H + 7), -.04, sz * (H + 7), 14, .12, 14); block(0x84c468, sx * (H + 10.2), -.03, sz * (H + 10.2), 7.4, .12, 7.4);
    block(0xd0c8ba, sx * (H + 27.9), .02, sz * (H + .1), 55.8, .12, .2); block(0xd0c8ba, sx * (H + .1), .02, sz * (H + 27.9), .2, .12, 55.8);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const across = -2.6 + i * 1.04; block(white, s * C.zebra, .002, across, 2, .016, .56); block(white, across, .002, s * C.zebra, .56, .016, 2); }
  for (const s of [-1, 1]) { block(white, s * 6.1, .002, -s * C.lane, .2, .016, 2.3); block(white, s * C.lane, .002, -s * 6.1, 2.3, .016, .2); }
  for (let d = 8; d < 57; d += 3) for (const s of [-1, 1]) { block(white, s * d, .002, 0, 1.3, .016, .14); block(white, 0, .002, s * d, .14, .016, 1.3); }
  tube(0xe8503c, 0, .1, 0, .78, .84, .2, 18); tube(white, 0, .205, 0, .64, .64, .02, 18);

  // Grass in many greens with flowers and bushes, and the tall city far away.
  createMeadow(THREE, town, kit, { half: H, blocked: (x, z) => {
    for (const [bx, bz, w, d] of [C.school, C.station]) if (Math.abs(x - bx) < w / 2 + .7 && Math.abs(z - bz) < d / 2 + .7) return true;
    return CROSS_HOUSES.some(([hx, hz, , w, d]) => Math.hypot(x - hx, z - hz) < Math.hypot(w, d) / 2 + .4) || TOWERS.some(([tx, tz, w]) => Math.hypot(x - tx, z - tz) < w) || CROSS_TREES.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < .6) || Math.hypot(x - C.fountain[0], z - C.fountain[1]) < 2.4;
  } });
  createSkyline(THREE, town, kit);

  // School: long, two rows of windows, a clock gable, a flag; station: blue door, lamp, star badge.
  const [sx, sz, sw, sd, sh] = C.school, front = sz + sd / 2;
  block(0xf2a65a, sx, sh / 2, sz, sw, sh, sd); block(cream, sx, sh + .06, sz, sw + .3, .16, sd + .3); block(0xe88a3a, sx, .25, sz, sw + .06, .5, sd + .06); block(0xf2a65a, sx, sh + .8, front - .9, 2.4, 1.5, 1.8); mesh(new THREE.ConeGeometry(1.9, 1.2, 4).rotateY(Math.PI / 4), matte(0x3f7fb8), sx, sh + 2.1, front - .9, 1, 1, .8, town);
  mesh(new THREE.CylinderGeometry(.5, .5, .08, 20).rotateX(Math.PI / 2), matte(0xffffff), sx, sh + .85, front + .02, 1, 1, 1, town); block(0x34404e, sx, sh + 1, front + .08, .05, .34, .03); block(0x34404e, sx + .1, sh + .85, front + .08, .24, .05, .03);
  for (const y of [1.35, 3.1]) for (const x of [-2.8, -1.7, 1.7, 2.8]) { block(cream, sx + x, y, front + .02, .92, 1.1, .08); block(0xbfe8fa, sx + x, y, front + .05, .74, .92, .08); }
  block(0x3f7fb8, sx, 1.1, front + .03, 1.7, 2.2, .1); block(cream, sx, 1.1, front + .09, .05, 2.1, .03); for (let k = 0; k < 6; k++) mesh(new THREE.ConeGeometry(.16, .34, 6), matte([0xe8503c, 0xffd23a, 0x5ab86a][k % 3]), sx - 1.25 + k * .5, 2.55, front + .1, 1, 1, .4, town);
  const [px, pz, pw, pd, ph] = C.station, pf = pz + pd / 2;
  block(0xdfe8f2, px, ph / 2, pz, pw, ph, pd); block(0x2a5ab8, px, ph + .1, pz, pw + .4, .24, pd + .4); block(0x2a5ab8, px, 2.62, pf + .06, pw + .1, .3, .16); block(0x2a5ab8, px, 1.05, pf + .03, 1.3, 2.1, .1); block(0xbfe8fa, px, 1.35, pf + .07, .9, .9, .08);
  for (const x of [-2, 2]) { block(cream, px + x, 1.4, pf + .02, 1.3, 1.2, .08); block(0xbfe8fa, px + x, 1.4, pf + .05, 1.1, 1, .08); } for (const x of [-1, 1]) { mesh(round, matte(0x6ab8ff), px + x, 2.1, pf + .3, .17, .2, .17, town); block(0x34404e, px + x, 1.85, pf + .2, .08, .08, .3); }
  mesh(new THREE.CylinderGeometry(.5, .5, .1, 6).rotateX(Math.PI / 2), matte(0xffd23a), px, 3.4, pf + .06, 1, 1, 1, town); mesh(round, matte(0x2a5ab8), px, 3.4, pf + .12, .24, .24, .05, town);
  CROSS_HOUSES.forEach((spec, i) => addHouse(THREE, kit, town, spec, [0, 0x5ab86a, 0xe8604a, 0, 0, 0xffa83a][i]));

  // Trees, hills (instanced); benches, tubs, lamps.
  const matrix = new THREE.Matrix4(), scatter = (name, geometry, color, list) => {
    const m = new THREE.InstancedMesh(geometry, matte(color), list.length); m.name = name; m.frustumCulled = false;
    list.forEach(([x, y, z, a, b = a], i) => m.setMatrixAt(i, matrix.makeScale(a, b, a).setPosition(x, y, z))); town.add(m);
  };
  scatter('Street tree trunks', new THREE.CylinderGeometry(.15, .22, 2, 6), 0x8a6a4e, CROSS_TREES.map(([x, z]) => [x, 1, z, 1]));
  scatter('Street tree tops', new THREE.ConeGeometry(1, 1.5, 7), 0x4fa060, CROSS_TREES.flatMap(([x, z]) => [[x, 2.2, z, 1.35], [x, 3.1, z, 1.05], [x, 3.9, z, .7]]));
  scatter('Hills', new THREE.IcosahedronGeometry(1, 2), 0x96cc80, CROSS_HILLS);
  for (const [x, z] of CROSS_FLOWERS) { block(0xf4f0e6, x, .22, z, 1.3, .44, .7); block(0x5a9a4e, x, .48, z, 1.15, .16, .55); for (let k = 0; k < 8; k++) mesh(round, matte([0xff6a8a, 0xffd84a, 0xffffff, 0xb08af0][k % 4]), x - .45 + k % 4 * .3, .62 + k % 2 * .05, z + (k < 4 ? -.13 : .13), .12, .11, .12, town); }
  for (const [x, z, yaw] of [[-7.4, 5.4, .3], [7.6, -4.9, Math.PI]]) { const bench = addGroup(THREE, town, 'Bench', x, 0, z, yaw); for (const dz of [-.18, 0, .18]) block(0x5a9ac8, 0, .52, dz, 1.8, .06, .15, bench); for (const y of [.8, 1]) block(0x5a9ac8, 0, y, -.3, 1.8, .14, .06, bench); for (const s of [-.7, .7]) block(0x34404e, s, .45, -.12, .08, .9, .45, bench); }

  // Traffic lights on four corners: they show red to the traffic while people cross.
  const lamps = { red: 0xff4a3a, green: 0x4ae07a, amber: 0xffc83a }, glow = {};
  for (const key of Object.keys(lamps)) glow[key] = new THREE.MeshLambertMaterial({ color: lamps[key], emissive: lamps[key], emissiveIntensity: .05 });
  const lights = addGroup(THREE, scene, 'Traffic lights');
  for (const [x, z, yaw] of [[-3.9, -3.9, -.8], [3.9, -3.9, .8], [-3.9, 3.9, -2.3], [3.9, 3.9, 2.3]]) {
    const post = addGroup(THREE, lights, 'Traffic light', x, 0, z, yaw + (z < 0 ? 0 : Math.PI)); // all lamps can be read from the front
    tube(0x34404e, 0, 1.4, 0, .06, .09, 2.8, 8, post); block(0x2a3038, 0, 3, 0, .46, 1.24, .32, post);
    ['red', 'amber', 'green'].forEach((key, i) => { mesh(round, glow[key], 0, 3.38 - i * .38, .15, .14, .14, .08, post).name = `${key} lamp`; block(0x2a3038, 0, 3.55 - i * .38, .22, .32, .04, .16, post); });
  }
  const lightTap = createReaction(() => sound('ding'));

  // The park fountain: drops on arcs from the top bowl.
  const [fx, fz] = C.fountain, fountain = addGroup(THREE, scene, 'Fountain', fx, 0, fz), stone = 0xe4dccb;
  tube(stone, 0, .22, 0, 1.8, 1.9, .44, 20, fountain); tube(0x6ac4ee, 0, .42, 0, 1.6, 1.6, .08, 20, fountain); tube(stone, 0, .8, 0, .16, .26, 1, 8, fountain); tube(stone, 0, 1.3, 0, .7, .2, .2, 14, fountain); tube(0x6ac4ee, 0, 1.39, 0, .6, .6, .04, 14, fountain);
  const DROPS = 48, drops = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.055, 0), new THREE.MeshLambertMaterial({ color: 0xbfeaff, emissive: 0x2a6a90, flatShading: true }), DROPS); drops.name = 'Fountain drops'; drops.frustumCulled = false; fountain.add(drops);
  const fountainTap = createReaction(() => sound('splash'));

  // A little police helicopter on its round.
  const copter = addGroup(THREE, scene, 'Helicopter'), blue = 0x2a5ab8;
  mesh(round, matte(0xf6f8fa), 0, 0, 0, .85, .75, 1.15, copter); mesh(round, matte(0xbfe4f4), 0, .1, .5, .7, .55, .75, copter); block(blue, 0, .12, -1.6, .22, .24, 2, copter); block(blue, 0, .5, -2.5, .1, .8, .45, copter); block(blue, 0, -.12, -.1, 1.74, .14, 1.4, copter);
  for (const s of [-1, 1]) { block(0x34404e, s * .5, -.95, .1, .08, .08, 2, copter); for (const z of [-.4, .6]) block(0x34404e, s * .45, -.75, z, .05, .4, .05, copter); }
  const rotor = addGroup(THREE, copter, 'Rotor', 0, .85, 0); block(0x34404e, 0, 0, 0, 5, .04, .2, rotor); block(0x34404e, 0, 0, 0, .2, .04, 5, rotor);
  const copterTap = createReaction(() => sound('copter')), fliers = [createBirds(THREE, scene, { radius: 21, height: 11.5 }), createButterflies(THREE, scene, CROSS_FLOWERS)];
  let time = 0, spray = 0, red = 0;

  const cross = {
    /** Set by the scene: 1 while the traffic must wait. */
    stop: 0,
    targets: [
      { id: 'traffic-lights', object: lights, hit: createHitBox(THREE, lights.children[1], { radius: .9, y: 2.6, name: 'Traffic light hit area' }), onTap: lightTap.onTap },
      { id: 'fountain', object: fountain, hit: createHitBox(THREE, fountain, { radius: 1.9, y: .9, name: 'Fountain hit area' }), onTap: fountainTap.onTap },
      { id: 'helicopter', object: copter, hit: createHitBox(THREE, copter, { radius: 2.4, name: 'Helicopter hit area' }), onTap: copterTap.onTap },
    ],
    update(dt) {
      time += dt; red += (cross.stop - red) * Math.min(1, dt * 5);
      const wave = lightTap.step(dt), show = i => wave * (.5 + .5 * Math.sin(time * 6 - i * 1.6)); // a tap: red, amber, green in turn
      glow.red.emissiveIntensity = .05 + .9 * Math.max(red * (1 - wave), show(0)); glow.amber.emissiveIntensity = .05 + .9 * show(1); glow.green.emissiveIntensity = .05 + .8 * Math.max((1 - red) * (1 - wave), show(2));
      const high = 1 + .9 * fountainTap.step(dt); spray = (spray + dt * .62) % 1;
      for (let i = 0; i < DROPS; i++) { const u = (i / DROPS * 5 + spray) % 1, a = i * 2.4, r = .1 + 1.15 * u; drops.setMatrixAt(i, matrix.makeScale(1, 1.3, 1).setPosition(Math.sin(a) * r, 1.45 + high * 2.6 * u * (1 - u) - u * 1, Math.cos(a) * r)); }
      drops.instanceMatrix.needsUpdate = true;
      const dip = copterTap.step(dt), [radius, height] = C.copter, a = time * .11 + 2.6; // flying clockwise seen from below
      copter.position.set(Math.sin(a) * radius, height - 3.5 * dip + .3 * Math.sin(time), Math.cos(a) * radius); copter.rotation.set(.12, a + Math.PI / 2, -.12 - .2 * dip, 'YXZ'); rotor.rotation.y = time * 5.5;
      for (const flier of fliers) flier.update(dt);
    },
    reset() { time = spray = red = 0; cross.stop = 0; for (const thing of [lightTap, fountainTap, copterTap, ...fliers]) thing.reset(); cross.update(0); },
  };
  cross.reset();
  return cross;
}

/**
 * Cars on the two lanes of the long street. They keep their distance, stop at the lines
 * while `hold` is on, and drive on when it is off. A car too close to stop drives through.
 * vehicles: [{ vehicle, lane: 1 (to +x) | -1 (to -x), start (metres along its lane, 0 = the middle) }]
 */
export function createTraffic(vehicles, { end = 56, speed = 6, line = 6.3, brake = 5 } = {}) {
  const cars = vehicles.map(({ vehicle, lane, start }) => ({ vehicle, lane, start, s: start, v: speed, rolled: 0, stopping: false }));
  const traffic = {
    hold: false,
    /** True when no car is between the stop lines. */
    get clear() { return cars.every(car => car.s - car.vehicle.length / 2 > line || car.s + car.vehicle.length / 2 < -line + .3); },
    update(dt) {
      for (const car of cars) {
        const half = car.vehicle.length / 2;
        let gap = Infinity;
        for (const other of cars) if (other !== car && other.lane === car.lane) { const ahead = (other.s - car.s + end * 4) % (end * 2); gap = Math.min(gap, ahead - half - other.vehicle.length / 2 - 1.2); }
        const toLine = -line - half - car.s;
        if (!traffic.hold) car.stopping = false; // once a car has begun to stop, it stays at the line
        else if (toLine > car.v ** 2 / (3 * brake)) car.stopping = true;
        if (car.stopping) gap = Math.min(gap, toLine);
        const want = Math.min(speed, Math.sqrt(2 * brake * Math.max(0, gap)));
        car.v += Math.max(-brake * 1.6 * dt, Math.min(2.6 * dt, want - car.v)); car.v = Math.max(0, car.v);
        const move = Math.min(car.v * dt, Math.max(0, gap)); car.s += move; car.rolled += move;
        if (car.s > end) car.s -= end * 2;
        const { object } = car.vehicle, far = Math.max(0, Math.min(1, (end - Math.abs(car.s)) / 6));
        object.position.set(car.s * car.lane, 0, -car.lane * CROSSROADS.lane); object.rotation.y = car.lane * Math.PI / 2; object.scale.setScalar(Math.max(.01, far * far * (3 - 2 * far)));
        car.vehicle.roll(car.rolled); car.vehicle.update(dt);
      }
    },
    reset() { traffic.hold = false; for (const car of cars) { car.s = car.start; car.v = speed; car.rolled = 0; car.stopping = false; car.vehicle.reset(); } traffic.update(0); },
  };
  traffic.reset();
  return traffic;
}

/** Mother duck and four ducklings on a loop over the east crossing; `lead` is mother's place on it in metres. */
export function createDucks(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, round, matte } = kit, x0 = CROSSROADS.zebra - .35, x1 = CROSSROADS.zebra + .35;
  const loop = createPathMover([[x0, 0, -4.2], [x0, 0, 4.2], [x0 + .05, 0, 5.4], [x1, 0, 5.5], [x1, 0, 4.2], [x1, 0, -4.2], [x1 - .05, 0, -5.4], [x0, 0, -5.5]], { closed: true, smoothing: .35 });
  const object = addGroup(THREE, scene, 'Duck family');
  const ducks = [1, .52, .52, .5, .5].map((size, i) => {
    const duck = addGroup(THREE, object, i ? 'Duckling' : 'Mother duck'), body = addGroup(THREE, duck, 'Duck body'); duck.scale.setScalar(size);
    const coat = matte(i ? 0xffd84a : 0xfdfaf2), orange = matte(0xf59a2a), dark = matte(0x2a2a32);
    mesh(round, coat, 0, .34, 0, .27, .24, .38, body); mesh(round, coat, 0, .46, -.36, .12, .1, .16, body); mesh(round, coat, 0, .6, .24, .11, .2, .11, body); mesh(round, coat, 0, .8, .28, .17, .16, .18, body);
    mesh(round, orange, 0, .77, .47, .09, .035, .12, body); for (const s of [-1, 1]) { mesh(round, dark, s * .1, .84, .4, .025, .03, .02, body); mesh(round, matte(i ? 0xf5c83a : 0xece6d8), s * .26, .38, -.04, .06, .15, .26, body); }
    const feet = [-1, 1].map(s => { const foot = addGroup(THREE, duck, 'Duck foot', s * .11, .16, 0); mesh(round, orange, 0, -.12, .06, .08, .025, .12, foot); mesh(round, orange, 0, -.05, 0, .025, .09, .025, foot); return foot; });
    return { duck, body, feet, back: i ? .3 + i * .44 : 0, phase: i * 1.1 };
  });
  const tap = createReaction(() => sound('quack')), hit = createHitBox(THREE, ducks[2].duck, { radius: 2.1, y: .7, name: 'Ducks hit area' });
  // Rest places: mother on the outer end of either U-turn.
  const south = 9.93, north = south - loop.length / 2;
  let time = 0, step = 0, waddle = 0;
  const family = {
    id: 'ducks', object, hit, onTap: tap.onTap, south, north, loop, lead: south, walking: 0,
    update(dt, snap = false) {
      time += dt; step += dt * 11 * family.walking; waddle += (family.walking - waddle) * Math.min(1, dt * 6);
      const joy = tap.step(dt);
      ducks.forEach(({ duck, body, feet, back, phase }) => {
        const { position: [x, , z], yaw } = loop.at(family.lead - back);
        duck.position.set(x, .02 + .14 * joy * Math.sin(time * 6 + phase) ** 2, z); duck.rotation.y = snap ? yaw : turnToward(duck.rotation.y, yaw, dt, 6);
        body.rotation.set(.04 * Math.sin(time * 1.6 + phase), 0, .13 * waddle * Math.sin(step + phase) + .1 * joy * Math.sin(time * 6 + phase));
        feet.forEach((foot, i) => { foot.rotation.x = .5 * waddle * Math.sin(step + phase + i * Math.PI); });
      });
    },
    reset() { tap.reset(); time = step = waddle = 0; family.lead = south; family.walking = 0; family.update(0, true); },
  };
  family.reset();
  return family;
}
