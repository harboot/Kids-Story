import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, createReaction, lambert } from './props.js';
import { createHitBox } from '../../core/story-scene.js';
import { createSky } from './sky.js';

// The dry island of Komodo: golden savanna and round hills, lontar palms with their fan leaves,
// a tamarind tree, a ranger's stilt hut, a blue bay with a pink beach and a boat, Timor deer.
export const SAVANNA = Object.freeze({ tree: Object.freeze([-4, -5.6]), hut: Object.freeze([-9.6, -6.6]), bay: Object.freeze([7.5, -8]), boat: Object.freeze([11.5, -13]), palms: Object.freeze([Object.freeze([-7.2, 2.6]), Object.freeze([9.6, -3.4]), Object.freeze([1.4, -11.5])]), deer: Object.freeze([Object.freeze([-1.8, -8.6]), Object.freeze([.6, -9.2])]) });
export const wet = (x, z) => x > SAVANNA.bay[0] && z < SAVANNA.bay[1];
export function savannaGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (near(SAVANNA.tree, 2.6)) return 5;
  if (near(SAVANNA.hut, 2.6)) return 4.6;
  if (SAVANNA.palms.some(spot => near(spot, 2))) return 6;
  if (SAVANNA.deer.some(spot => near(spot, 1.2))) return 2;
  return wet(x, z) ? -.15 : 0;
}

export function createSavanna(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x9a6a3a), dark = matte(0x6a4a30), thatch = matte(0xb8904a), leafy = matte(0x5a8a3a), deep = matte(0x476e30), dry = matte(0x8aa040), white = matte(0xfaf4e4), red = matte(0xd8503e), black = matte(0x26242c);
  const sky = createSky(THREE, scene, kit, { low: 0xfce8c0, high: 0x4a90d8, sun: [34, 40, -80], glow: 0xfff0b0, rise: .48, height: 26, banks: 8 });
  scene.add(createPatternGround(THREE, { size: 130, segments: 120, jitter: .18, name: 'Savanna and bay', height: (x, z) => (wet(x, z) ? -.9 : 0),
    tint(x, z, h) {
      if (wet(x, z)) return pickTone([0x2a90c0, 0x35a0c8, 0x48b8cc], waves(x * .6, z, 1.2) * .6 + h * .3);
      if (x > SAVANNA.bay[0] - 1.3 && z < SAVANNA.bay[1] + 1.3) return pickTone([0xf0a8a0, 0xf4bcb0, 0xe89c98], h);
      if (Math.hypot(x - 2, (z + 3) * 1.8) < 5.5) return pickTone([0xd8b878, 0xe0c488, 0xd0ac6c], h);
      return pickTone([0xd8b850, 0xc8a844, 0xe4c860, 0xa8a848], waves(x, z, 1.4) * .55 + h * .45);
    } }));
  const water = mesh(new THREE.PlaneGeometry(60, 57).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x40b8d8, transparent: true, opacity: .55, depthWrite: false }), SAVANNA.bay[0] + 30, -.14, SAVANNA.bay[1] - 28.5); water.name = 'Sea';
  // Round dry hills behind, and islands across the water.
  for (const [x, z, r, h, c] of [[-26, -24, 11, 8, 0xc8a850], [-11, -30, 12, 10, 0xa8a048], [3, -34, 10, 7, 0xd0b058], [-36, -8, 10, 9, 0xb8a04c], [30, -40, 9, 8, 0xa89848], [46, -28, 7, 5, 0xc0a454], [16, -52, 12, 9, 0x8a9a50]]) { mesh(new THREE.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2), matte(c), x, -.4, z, r, h, r); for (let i = 0; i < 9; i++) { const a = i * 2.4; mesh(round, deep, x + Math.sin(a) * r * .55, h * .78, z + Math.cos(a) * r * .55, .7, .8, .7); } }
  SAVANNA.palms.forEach((spot, i) => prop(`lontar-${i + 1}`, `Lontar palm ${i + 1}`, spot, i * 2, { y: 3.4, radius: 1.4 }, 'leaves', object => {
    mesh(drum(.17, .26, 4.6), dark, 0, 2.3, 0, 1, 1, 1, object); for (let k = 0; k < 9; k++) mesh(new THREE.TorusGeometry(.22 - k * .005, .03, 4, 10).rotateX(Math.PI / 2), wood, 0, .5 + k * .46, 0, 1, 1, 1, object);
    const crown = addGroup(THREE, object, 'Lontar crown', 0, 4.7, 0); mesh(round, deep, 0, 0, 0, .55, .5, .55, crown); for (let k = 0; k < 11; k++) { const a = k / 11 * TAU, fan = addGroup(THREE, crown, 'Fan leaf', Math.sin(a) * .7, .35 * Math.sin(k * 2.4), Math.cos(a) * .7, a); mesh(new THREE.CircleGeometry(.85, 7, Math.PI * .15, Math.PI * .7), new THREE.MeshLambertMaterial({ color: k % 2 ? 0x6a9a3a : 0x8aa848, side: THREE.DoubleSide, flatShading: true }), 0, -.5, .1, 1, 1.2, 1, fan).rotation.x = .5; }
    return (amount, time, phase) => { crown.rotation.z = .03 * Math.sin(time * 1.1 + i) + .09 * amount * Math.sin(phase); };
  }));
  prop('tamarind', 'Tamarind tree', SAVANNA.tree, 0, { y: 2.2, radius: 1.4 }, 'leaves', object => {
    mesh(drum(.3, .48, 2.9, 9), wood, 0, 1.45, 0, 1, 1, 1, object); for (const s of [-1, 1]) mesh(drum(.12, .2, 1.6), wood, s * .7, 2.9, 0, 1, 1, 1, object).rotation.z = -s * .9;
    const crown = addGroup(THREE, object, 'Tamarind crown', 0, 3.6, -.2); for (const [x, y, z, r] of [[0, .3, 0, 1.3], [-1.3, -.1, .1, .95], [1.35, 0, 0, 1], [.3, .9, -.2, .9]]) mesh(round, leafy, x, y, z, r, r * .6, r, crown); for (let j = 0; j < 14; j++) mesh(drum(.045, .045, .34, 5), dark, 2 * hash2(j, 3) * 1.6 - 1.6, -.55 - .2 * hash2(j, 5), 1.2 * hash2(j, 7) - .4, 1, 1, 1, crown).rotation.z = hash2(j, 9) - .5;
    return (amount, time, phase) => { crown.rotation.z = .015 * Math.sin(time * 1.2) + .05 * amount * Math.sin(phase); };
  });
  prop('hut', 'Ranger hut', SAVANNA.hut, .55, { y: 1.8, radius: 1.8 }, 'knock', object => {
    for (const px of [-1.3, 1.3]) for (const pz of [-.9, .9]) mesh(drum(.1, .1, 1.2), dark, px, .6, pz, 1, 1, 1, object); mesh(box, wood, 0, 1.25, 0, 3.1, .14, 2.3, object); mesh(box, matte(0xc87a4a), 0, 2.05, -.25, 2.7, 1.45, 1.5, object);
    mesh(new THREE.ConeGeometry(2.35, 1.3, 4).rotateY(Math.PI / 4), thatch, 0, 3.4, 0, 1.1, 1, .85, object); mesh(box, black, .5, 1.95, .52, .6, 1.1, .04, object); mesh(box, white, -.65, 2.15, .52, .55, .5, .04, object); for (let k = 0; k < 4; k++) mesh(box, wood, .5, 1.05 - k * .28, 1.25 + k * .24, .8, .08, .26, object);
    const flag = addGroup(THREE, object, 'Hut flag', 1.55, 3.1, .9); mesh(drum(.03, .03, 1.5, 5), white, 0, 0, 0, 1, 1, 1, flag); mesh(box, red, .28, .6, 0, .5, .16, .03, flag); mesh(box, white, .28, .44, 0, .5, .16, .03, flag);
    return (amount, time) => { flag.rotation.y = .3 * Math.sin(time * 2.6) + amount * Math.sin(time * 9) * .3; };
  });
  prop('boat', 'Wooden boat', SAVANNA.boat, -.6, { y: .8, radius: 1.8 }, 'klotok', object => {
    const hull = addGroup(THREE, object, 'Boat hull'); mesh(box, white, 0, .15, 0, 3.4, .5, 1.3, hull); mesh(box, matte(0x2a6a9a), 0, .02, 0, 3.45, .16, 1.34, hull); for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.68, 1.1, 4).rotateX(Math.PI / 4), white, s * 2.2, .16, 0, 1, .7, 1, hull).rotation.z = -s * Math.PI / 2; mesh(box, red, -.5, .95, 0, 1.6, .7, 1, hull); mesh(drum(.05, .05, 2.2, 5), dark, .9, 1.4, 0, 1, 1, 1, hull);
    return (amount, time) => { hull.position.y = .06 * Math.sin(time * 1.6) + .1 * amount * Math.sin(time * 7); hull.rotation.z = .03 * Math.sin(time * 1.1); };
  });
  // Two Timor deer; `trot` 0..1 takes them across the hills and back.
  const deer = SAVANNA.deer.map(([x, z], i) => {
    const object = addGroup(THREE, scene, `Deer ${i + 1}`, x, 0, z, .5 - i), coat = matte(i ? 0xa8743e : 0x8a5c30), pale = matte(0xe8d0a8);
    object.scale.setScalar(i ? .92 : 1.1); mesh(round, coat, 0, 1, 0, .3, .34, .62, object); mesh(round, pale, 0, .88, .05, .24, .22, .5, object); mesh(round, white, 0, 1.05, -.6, .12, .15, .07, object);
    const neck = addGroup(THREE, object, 'Deer neck', 0, 1.15, .45); mesh(drum(.11, .17, .66), coat, 0, .26, .1, 1, 1, 1, neck).rotation.x = .4; const head = addGroup(THREE, neck, 'Deer head', 0, .6, .25); mesh(round, coat, 0, 0, .08, .15, .14, .24, head); mesh(round, black, 0, -.02, .31, .06, .05, .04, head); for (const s of [-1, 1]) { mesh(round, black, s * .11, .04, .17, .03, .035, .03, head); mesh(round, pale, s * .18, .14, -.04, .1, .05, .03, head); if (!i) { mesh(drum(.025, .035, .42, 5), dark, s * .09, .32, -.02, 1, 1, 1, head).rotation.z = -s * .35; mesh(drum(.018, .025, .2, 5), dark, s * .2, .38, .03, 1, 1, 1, head).rotation.z = -s * 1.1; } }
    const legs = [[-1, .38], [1, .38], [-1, -.38], [1, -.38]].map(([s, pz], k) => { const leg = addGroup(THREE, object, 'Deer leg', s * .18, .86, pz); mesh(drum(.075, .045, .84, 6), coat, 0, -.42, 0, 1, 1, 1, leg); mesh(round, black, 0, -.83, .02, .06, .04, .08, leg); return { leg, phase: k === 0 || k === 3 ? 0 : Math.PI }; });
    const react = createReaction(() => sound('deer'), { duration: 2.4 }), id = `deer-${i + 1}`, target = { id, object, hit: createHitBox(THREE, object, { y: 1.1, radius: .8, name: `Deer ${i + 1} hit area` }), onTap: react.onTap };
    return { object, neck, head, legs, react, target, x, z, yaw: .5 - i };
  });
  const tufts = createInstances(THREE, scene, 'Dry grass', new THREE.ConeGeometry(.5, 1, 4).translate(0, .5, 0), lambert(THREE, 0xc8b048), 420), rocks = createInstances(THREE, scene, 'Pink pebbles', new THREE.DodecahedronGeometry(1, 0), lambert(THREE, 0xd89890), 50), flies = createInstances(THREE, scene, 'Butterflies', new THREE.CircleGeometry(.13, 4), new THREE.MeshLambertMaterial({ color: 0xffd040, side: THREE.DoubleSide }), 16), eagles = createInstances(THREE, scene, 'Sea eagles', new THREE.CircleGeometry(.6, 3).scale(1, .3, 1).rotateX(-Math.PI / 2).translate(.45, 0, 0), new THREE.MeshLambertMaterial({ color: 0x6a4a30, side: THREE.DoubleSide }), 6);
  for (let i = 0; i < 420; i++) { const x = -24 + 46 * hash2(i, 2), z = -22 + 28 * hash2(i, 4), clear = Math.hypot(x, (z + 1.5) * 1.3) < 6.5 || wet(x + 1.5, z - 1.5), k = clear ? .001 : 1; tufts.put(i, [x, 0, z], [.22 * k, (.25 + .4 * hash2(i, 6)) * k, .22 * k], [0, i, (hash2(i, 8) - .5) * .3]); }
  for (let i = 0; i < 50; i++) rocks.put(i, [SAVANNA.bay[0] - 1.1 + 9 * hash2(i, 12), .03, SAVANNA.bay[1] + 1.1 * hash2(i, 13)], [.11, .06, .09], [0, i, 0]);
  let time = 0;
  const savanna = {
    targets: [...props.targets, ...deer.map(one => one.target)], trot: 0,
    update(dt) { const step = Math.max(0, dt); time += step; props.update(step); for (const one of deer) one.amount = one.react.step(step); draw(); },
    reset() { time = 0; savanna.trot = 0; props.reset(); for (const one of deer) { one.react.reset(); one.amount = 0; } draw(); },
  };
  function draw() {
    sky.draw(time);
    deer.forEach((one, i) => {
      const { object, neck, legs, x, z, yaw } = one, u = savanna.trot, way = Math.sin(Math.PI * u), going = u > .001 && u < .999, turned = Math.max(0, Math.min(1, way * 3)), heading = (u < .5 ? Math.PI / 2 : Math.PI * 1.5);
      object.position.set(x + 6.5 * way, (going ? .16 * Math.abs(Math.sin(time * 9 + i)) * turned : 0) + .35 * (one.amount ?? 0) * Math.abs(Math.sin(time * 6)), z);
      object.rotation.y = yaw + ((u < .5 ? heading : heading - Math.PI * 2) - yaw) * Math.max(0, Math.min(1, way * 1.6));
      for (const { leg, phase } of legs) leg.rotation.x = .55 * Math.sin(time * 9 + phase) * turned;
      const graze = (.5 + .5 * Math.sin(time * .5 + i * 2)) * (1 - turned) * (1 - (one.amount ?? 0)); neck.rotation.x = .9 * graze;
    });
    for (let i = 0; i < 8; i++) { const a = time * (.4 + .04 * i) + i * 2, at = [-6 + i * 1.8 + Math.sin(a), 1 + .5 * Math.sin(a * 2 + i), -6 + (i % 3) * 2.6 + Math.cos(a) * .8], beat = .9 * Math.abs(Math.sin(time * 9 + i)); flies.put(i * 2, at, 1, [beat, a, 0]); flies.put(i * 2 + 1, at, 1, [-beat, a, 0]); }
    for (let i = 0; i < 3; i++) { const a = time * (.14 + .02 * i) + i * 2.1, r = 8 + i * 2, at = [2 + Math.sin(a) * r, 10 + i + .4 * Math.sin(time + i), -16 + Math.cos(a) * r * .5], beat = .3 * Math.sin(time * 2.4 + i); eagles.put(i * 2, at, 1, [0, a, beat]); eagles.put(i * 2 + 1, at, [-1, 1, 1], [0, a, -beat]); }
  }
  draw();
  return savanna;
}
