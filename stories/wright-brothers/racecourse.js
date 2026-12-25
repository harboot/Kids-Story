import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The Hunaudières racecourse near Le Mans on a summer evening, 8 August 1908: a grandstand
// full of people, white rails, poplars, French flags, a balloon and a bread stall.
export const TRACK = Object.freeze({ balloon: Object.freeze([11.5, -13]), stall: Object.freeze([9.2, 1.4]), stand: Object.freeze([0, -19]), post: Object.freeze([-9.4, 1.8]), basket: Object.freeze([-2.6, 5.9]) });
const T = TRACK, HILLS = [[-28, -28, 15, 4], [28, -30, 16, 4.6], [-30, 14, 12, 3]];
const near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
export function trackHeight(x, z) {
  let y = 0;
  for (const [hx, hz, r, h] of HILLS) { const k = Math.max(0, 1 - Math.hypot(x - hx, z - hz) / r); y = Math.max(y, h * k * k * (3 - 2 * k)); }
  return y;
}
/** What the camera must clear at (x, z). */
export function trackGround(x, z) {
  if (Math.abs(x - T.stand[0]) < 10 && Math.abs(z - T.stand[1]) < 3.4) return 6;
  if (near(x, z, T.balloon, 3)) return 9;
  if (near(x, z, T.stall, 1.8)) return 3;
  return near(x, z, T.post, .8) ? 4 : near(x, z, T.basket, .8) ? 1 : trackHeight(x, z);
}

export function createRacecourse(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x8a6a4a), pale = matte(0xe8d4a8), white = matte(0xfaf6ea), red = matte(0xc8463a), blue = matte(0x3a5aa8), dark = matte(0x3a2a24), gold = matte(0xd8a848), bread = matte(0xd89a48);
  const geometry = new THREE.SphereGeometry(110, 24, 18), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xffd8a8), high = new THREE.Color(0x5a98d8), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / 110 / .4))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Summer sky'; dome.renderOrder = -2; scene.add(dome);
  const clouds = createInstances(THREE, scene, 'Clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xfff0dc, emissive: 0x9a8078, flatShading: true, fog: false }), 54);
  const drift = time => { for (let i = 0; i < 54; i++) { const g = Math.floor(i / 6), j = i % 6, a = g / 9 * TAU + time * .006, r = 70 + 14 * hash2(g, 5), s = 2 + 2.2 * hash2(i, 9), along = (j - 2.5) * 3.2; clouds.put(i, [Math.sin(a) * r + Math.cos(a) * along, 24 + 20 * hash2(g, 7) + (j % 2), Math.cos(a) * r - Math.sin(a) * along], [s * 1.6, s * .45, s]); } };
  // Green grass with the brown oval of the racetrack.
  scene.add(createPatternGround(THREE, { size: 120, segments: 120, jitter: .3, name: 'Turf', height: trackHeight,
    tint: (x, z, h) => { const d = Math.hypot(x / 15, (z + 4) / 11); return pickTone(d > .92 && d < 1.18 ? [0xc8a070, 0xc09868, 0xd0a878] : waves(x, z, .35) > .5 ? [0x7aaa48, 0x70a044] : [0x8ab850, 0x84b04c], h); } }));
  // White rails round the track, open in front.
  for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, x = 15 * .9 * Math.sin(a), z = -4 + 11 * .9 * Math.cos(a); if (z > 2.5) continue; mesh(drum(.05, .05, .8, 5), white, x, .4, z); const b = (i + 1) / 64 * TAU, nx = 15 * .9 * Math.sin(b), nz = -4 + 11 * .9 * Math.cos(b); if (nz > 2.5) continue; mesh(box, white, (x + nx) / 2, .8, (z + nz) / 2, .07, .07, Math.hypot(nx - x, nz - z)).rotation.y = Math.atan2(nx - x, nz - z); }
  // The grandstand: tiers, posts, a red roof with flags, and a crowd on the benches.
  const stand = addGroup(THREE, scene, 'Grandstand', T.stand[0], 0, T.stand[1]);
  for (let r = 0; r < 4; r++) mesh(box, r % 2 ? pale : wood, 0, .5 + r * .5, 1.4 - r * .85, 18, 1 + r * 1, .85, stand);
  for (let i = 0; i < 7; i++) mesh(drum(.09, .11, 5.4, 6), white, -9 + i * 3, 2.7, 1.9, 1, 1, 1, stand);
  mesh(box, red, 0, 5.5, -.3, 19, .25, 5, stand); for (let i = 0; i < 24; i++) mesh(new THREE.ConeGeometry(.3, .5, 4).rotateX(Math.PI), i % 2 ? white : red, -9 + i * .78, 5.15, 2.2, 1, 1, 1, stand);
  const flags = [-8, -3, 3, 8].map(x => { const pole = addGroup(THREE, stand, 'Flag pole', x, 5.6, 0); mesh(drum(.04, .05, 1.6, 5), wood, 0, .8, 0, 1, 1, 1, pole); const flag = addGroup(THREE, pole, 'French flag', 0, 1.35, 0); [blue, white, red].forEach((m, i) => mesh(box, m, .2 + i * .34, 0, 0, .34, .55, .03, flag)); return flag; });
  const crowdBody = createInstances(THREE, scene, 'Crowd bodies', new THREE.CylinderGeometry(.15, .24, .6, 7), lambert(THREE, 0x6a78a8), 34), crowdBody2 = createInstances(THREE, scene, 'Crowd dresses', new THREE.CylinderGeometry(.14, .27, .6, 7), lambert(THREE, 0xd8788a), 34), heads = createInstances(THREE, scene, 'Crowd heads', new THREE.IcosahedronGeometry(.19, 1), lambert(THREE, 0xf0c0a0), 68), hats = createInstances(THREE, scene, 'Crowd hats', new THREE.CylinderGeometry(.16, .26, .14, 9), lambert(THREE, 0xf0dca0), 68);
  const seats = Array.from({ length: 68 }, (_, i) => { const row = i % 4, col = Math.floor(i / 4); return [-8.4 + col * 1.04 + .3 * hash2(i, 3), 1 + row * 1 + .02, T.stand[1] + 1.4 - row * .85]; });
  /** `cheer` 0..1: everyone bobs and the hats go up. */
  const crowd = (time, cheer) => seats.forEach(([x, y, z], i) => { const bob = cheer * .16 * Math.abs(Math.sin(time * 5 + i * 1.7)), up = cheer * (.35 + .7 * Math.abs(Math.sin(time * 2.6 + i * 2.3))); (i % 2 ? crowdBody2 : crowdBody).put(i >> 1, [x, y + .3 + bob, z]); heads.put(i, [x, y + .77 + bob, z]); hats.put(i, [x + .2 * cheer * Math.sin(time * 3 + i), y + .95 + bob + up, z], 1, [0, 0, cheer * .4 * Math.sin(time * 4 + i)]); });
  // Poplars in a line, and little tents.
  const trunks = createInstances(THREE, scene, 'Poplar trunks', drum(.12, .18, 1.4, 6), lambert(THREE, 0x6a4a32), 34), crowns = createInstances(THREE, scene, 'Poplars', new THREE.IcosahedronGeometry(1, 1), lambert(THREE, 0x4e7a3c), 34);
  for (let i = 0; i < 34; i++) { const x = -40 + i * 2.45 + hash2(i, 51), z = -28 - 3 * hash2(i, 52), y = trackHeight(x, z), s = .8 + .5 * hash2(i, 53); trunks.put(i, [x, y + .7, z], 1); crowns.put(i, [x, y + 1.2 + 2.2 * s, z], [s * .8, s * 2.4, s * .8]); }
  for (const [x, z, m] of [[-14, -14, red], [-18, -9, blue], [15.5, -6, red]]) { const tent = addGroup(THREE, scene, 'Tent', x, 0, z); mesh(drum(1.4, 1.4, 1.3, 8), white, 0, .65, 0, 1, 1, 1, tent); mesh(new THREE.ConeGeometry(1.7, 1.2, 8), m, 0, 1.9, 0, 1, 1, 1, tent); mesh(box, gold, 0, 2.7, 0, .06, .4, .06, tent); }

  prop('balloon', 'Balloon', T.balloon, 0, { y: 6, radius: 2.3 }, 'whoosh', object => {
    const float = addGroup(THREE, object, 'Balloon float'); for (let i = 0; i < 10; i++) mesh(new THREE.SphereGeometry(1.9, 4, 12, i * TAU / 10, TAU / 10), lambert(THREE, [0xc8463a, 0xf2c848, 0x3a5aa8, 0xfaf6ea, 0x5a9a5a][i % 5], { side: THREE.DoubleSide }), 0, 6.2, 0, 1, 1.15, 1, float);
    mesh(drum(.5, .4, .55, 8), wood, 0, 2.9, 0, 1, 1, 1, float); for (const x of [-.4, .4]) for (const z of [-.3, .3]) mesh(box, dark, x * 1.6, 3.8, z * 1.6, .025, 1.5, .025, float);
    return (amount, time) => { float.position.y = .25 * Math.sin(time * .8) + 1.4 * amount; float.rotation.y = .1 * time % (Math.PI * 2); };
  });
  prop('stall', 'Bread stall', T.stall, -.55, { y: 1.3, radius: 1.3 }, 'clink', object => {
    mesh(box, wood, 0, .5, 0, 1.8, 1, .8, object); mesh(box, white, 0, 1.03, 0, 1.9, .06, .9, object); for (const x of [-.85, .85]) mesh(drum(.04, .04, 1.4, 5), wood, x, 1.7, -.3, 1, 1, 1, object); for (let i = 0; i < 7; i++) mesh(box, i % 2 ? white : red, -.78 + i * .26, 2.42, -.05, .26, .07, .9, object).rotation.x = .18;
    for (let i = 0; i < 6; i++) mesh(round, bread, -.6 + i * .24, 1.16, .12, .09, .09, .3, object).rotation.y = .4; const basket = addGroup(THREE, object, 'Bread basket', 1.15, .25, .3); mesh(drum(.26, .2, .5, 9), matte(0xb8844c), 0, 0, 0, 1, 1, 1, basket); const loaves = [0, 1, 2, 3].map(i => { const loaf = addGroup(THREE, basket, 'Baguette', .1 * Math.cos(i * 1.6), .42, .1 * Math.sin(i * 1.6)); mesh(round, bread, 0, 0, 0, .065, .4, .065, loaf); return loaf; });
    return (amount, time, phase) => loaves.forEach((loaf, i) => { loaf.position.y = .42 + .3 * amount * Math.abs(Math.sin(phase * .6 + i)); loaf.rotation.z = .22 * Math.cos(i * 1.6); });
  });
  prop('signpost', 'Finish post', T.post, .25, { y: 2.6, radius: .9 }, 'gong', object => {
    mesh(drum(.07, .1, 3.2, 7), white, 0, 1.6, 0, 1, 1, 1, object); const disc = addGroup(THREE, object, 'Finish disc', 0, 3.3, 0); mesh(drum(.55, .55, .08, 16).rotateX(Math.PI / 2), red, 0, 0, 0, 1, 1, 1, disc); mesh(drum(.34, .34, .1, 16).rotateX(Math.PI / 2), white, 0, 0, 0, 1, 1, 1, disc); mesh(drum(.14, .14, .12, 12).rotateX(Math.PI / 2), blue, 0, 0, 0, 1, 1, 1, disc);
    return (amount, time, phase) => { disc.rotation.z = .5 * amount * Math.sin(phase * .7); };
  });
  prop('hamper', 'Picnic basket', T.basket, .3, { y: .4, radius: .75 }, 'creak', object => {
    mesh(box, matte(0xb8844c), 0, .24, 0, .75, .42, .5, object); const lid = addGroup(THREE, object, 'Basket lid', 0, .46, -.25); mesh(box, matte(0xa87440), 0, .03, .25, .78, .06, .52, lid); mesh(box, red, .1, .5, 0, .4, .02, .42, object); mesh(round, matte(0xf2c848), -.2, .52, .05, .12, .09, .14, object); mesh(drum(.07, .07, .34, 8), matte(0x4a7a4a), .26, .6, -.05, 1, 1, 1, object);
    return (amount, time, phase) => { lid.rotation.x = -1.1 * amount * (.7 + .3 * Math.sin(phase)); };
  });
  let time = 0, cheer = 0;
  const move = () => { drift(time); flags.forEach((flag, i) => { flag.rotation.y = .3 * Math.sin(time * 3 + i); }); crowd(time, cheer); };
  move();
  return { targets: props.targets, update(dt, excited = 0) { time += dt; cheer = excited; props.update(dt); move(); }, reset() { time = cheer = 0; props.reset(); move(); } };
}
