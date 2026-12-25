import { addGroup } from '../../core/geometry.js';
import { createPatternGround, hash2, pickTone, waves } from '../../core/terrain.js';
import { TAU, createInstances, createPropSet, lambert } from './props.js';

// The flat sand under Kill Devil Hill on the morning of 17 December 1903: a cold hard wind,
// two wooden sheds, the launching rail, the sheet that calls the life-saving men, and ice.
/** The rail: from `start`, along `yaw`, `length` long. */
export const RAIL = Object.freeze({ start: Object.freeze([-4.2, -3.2]), yaw: 1.15, length: 4 });
export const railSpot = (s, side = 0) => [RAIL.start[0] + s * Math.sin(RAIL.yaw) + side * Math.cos(RAIL.yaw), RAIL.start[1] + s * Math.cos(RAIL.yaw) - side * Math.sin(RAIL.yaw)];
export const FLATS = Object.freeze({
  hangar: Object.freeze([-8.6, -9.5, .5]), shed: Object.freeze([1.2, -11.5, -.1]), signal: Object.freeze([-4.2, -8]), gauge: Object.freeze([7.2, -5.8]),
  barrel: Object.freeze([-7.4, 1.4]), crates: Object.freeze([-4.6, 4.4]), tools: Object.freeze([-1.7, 4.7]), hill: Object.freeze([13, -30]), dune: Object.freeze([-18, -26]),
});
const F = FLATS, HILLS = [[F.hill[0], F.hill[1], 16, 10], [F.dune[0], F.dune[1], 12, 5.5], [-24, 4, 10, 3.4], [23, 8, 11, 3], [6, 30, 14, 3.6]];
const near = (x, z, [px, pz], r) => Math.hypot(x - px, z - pz) < r;
export function flatsHeight(x, z) {
  let y = 0;
  for (const [hx, hz, r, h] of HILLS) { const k = Math.max(0, 1 - Math.hypot(x - hx, z - hz) / r); y = Math.max(y, h * k * k * (3 - 2 * k)); }
  return y;
}
/** What the camera must clear at (x, z). */
export function flatsGround(x, z) {
  if (near(x, z, F.hangar, 4) || near(x, z, F.shed, 3.4)) return 3.8;
  if (near(x, z, F.signal, 1) || near(x, z, F.gauge, 1)) return 3.6;
  return near(x, z, F.barrel, .8) || near(x, z, F.crates, 1) || near(x, z, F.tools, .8) ? 1.3 : flatsHeight(x, z);
}

export function createFlats(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props;
  const drum = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = matte(0x8a6a4a), pale = matte(0xb8986c), dark = matte(0x4e3a2a), white = matte(0xf6f2e8), red = matte(0xc04a3a), iron = matte(0x60646c), tin = matte(0x9aa4ae);
  // A grey-blue winter sky, a low pale sun and fast clouds.
  const geometry = new THREE.SphereGeometry(110, 24, 18), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xf4e0d0), high = new THREE.Color(0x6e94bc), c = new THREE.Color();
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / 110 / .4))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Winter sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(4, 30), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false }), -34, 17, -90).lookAt(0, 2, 0);
  const clouds = createInstances(THREE, scene, 'Clouds', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xe8ecf2, emissive: 0x7a8494, flatShading: true, fog: false }), 90);
  const drift = time => { for (let i = 0; i < 90; i++) { const g = Math.floor(i / 6), j = i % 6, a = g / 15 * TAU + time * .025, r = 68 + 16 * hash2(g, 5), s = 2.2 + 2.4 * hash2(i, 9), along = (j - 2.5) * 3.6; clouds.put(i, [Math.sin(a) * r + Math.cos(a) * along, 16 + 24 * hash2(g, 7) + (j % 2), Math.cos(a) * r - Math.sin(a) * along], [s * 1.7, s * .45, s]); } };
  scene.add(createPatternGround(THREE, { size: 120, segments: 120, jitter: .3, name: 'Sand', height: flatsHeight,
    tint: (x, z, h) => (z > 26 || x < -28 ? pickTone([0x8a9068, 0x9a9870, 0xc8b890], h) : pickTone(Math.sin(x * 2 - z * .8 + 2 * waves(x, z, .5)) > .6 ? [0xd8c4a0, 0xdcc8a4] : [0xe8d8b4, 0xe4d2ae, 0xeedfbc], h)) }));
  // Puddles with a skin of ice.
  const ice = new THREE.MeshLambertMaterial({ color: 0xbcd8ec, emissive: 0x2a4050, flatShading: true });
  for (const [x, z, a, b] of [[3.6, 6, 1.3, .7], [-6, -3, 1, .6], [8.6, 2.6, 1.5, .9], [-1.5, -7.6, 1.2, .7], [-9.6, 4.6, 1, .8], [9, -9, 1.8, 1]]) { mesh(drum(1, 1, .03, 11), ice, x, .02, z, a, 1, b); for (let i = 0; i < 4; i++) mesh(box, white, x + (hash2(i, x + 20) - .5) * a, .045, z + (hash2(i, z + 20) - .5) * b, .25, .008, .03).rotation.y = i * 1.3; }
  // Tufts of dry grass and little shells.
  const tufts = createInstances(THREE, scene, 'Dry grass', new THREE.ConeGeometry(.04, .6, 4).translate(0, .3, 0), lambert(THREE, 0xa89c5c), 420);
  const spots = []; for (let i = 0; spots.length < 140; i++) { const a = hash2(i, 21) * TAU, r = 8 + 19 * hash2(i, 22), x = Math.sin(a) * r, z = Math.cos(a) * r; if (flatsGround(x, z) === flatsHeight(x, z)) spots.push([x, flatsHeight(x, z), z]); }
  const sway = time => spots.forEach(([x, y, z], i) => { for (let j = 0; j < 3; j++) tufts.put(i * 3 + j, [x + .08 * (j - 1), y - .03, z], [1, .6 + .7 * hash2(i, j + 30), 1], [.1 * (j - 1), 0, -.55 - .18 * Math.sin(time * 4 - x * .7 + j)]); });
  // Sand blowing low over the ground.
  const grains = createInstances(THREE, scene, 'Blowing sand', new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xf6e8c4), 160);
  const blow = time => { for (let i = 0; i < 160; i++) { const u = (time * (.16 + .1 * hash2(i, 41)) + hash2(i, 42)) % 1; grains.put(i, [18 - 36 * u, .1 + .7 * hash2(i, 43) + .15 * Math.sin(time * 3 + i), -12 + 19 * hash2(i, 44)], [.11 * Math.sin(Math.PI * u) + .001, .012, .012]); } };
  // The two wooden sheds: one for the Flyer, one to live in.
  const shed = (name, [x, z, yaw], w, h, d, open) => { const house = addGroup(THREE, scene, name, x, 0, z, yaw), top = new THREE.Shape(); mesh(box, wood, 0, h / 2, 0, w, h, d, house); for (let i = 0; i <= 12; i++) mesh(box, pale, (i / 12 - .5) * w, h / 2, d / 2 + .02, .09, h, .04, house); top.moveTo(-d / 2 - .25, 0); top.lineTo(d / 2 + .25, 0); top.lineTo(0, d * .28); top.closePath(); mesh(new THREE.ExtrudeGeometry(top, { depth: w + .4, bevelEnabled: false }).translate(0, 0, -w / 2 - .2).rotateY(Math.PI / 2), matte(0x5a4a42), 0, h, 0, 1, 1, 1, house);
    if (open) { mesh(box, dark, 0, h * .42, d / 2 + .06, w * .66, h * .82, .05, house); mesh(box, pale, 0, h * .9, d / 2 + .7, w * .7, .09, 1.2, house).rotation.x = .25; for (const s of [-1, 1]) mesh(box, pale, s * w * .33, h * .45, d / 2 + 1.2, .1, h * .9, .1, house); }
    else { mesh(box, dark, -w * .2, .9, d / 2 + .06, .9, 1.8, .05, house); mesh(box, matte(0xf8d878), w * .24, 1.4, d / 2 + .07, .8, .7, .04, house); mesh(box, dark, w * .24, 1.4, d / 2 + .1, .06, .7, .02, house); mesh(drum(.14, .14, 1.4, 8), iron, w * .3, h + .8, 0, 1, 1, 1, house); } };
  shed('Flyer shed', F.hangar, 6, 2.7, 3.4, true); shed('Living shed', F.shed, 4.6, 2.5, 3, false);
  const puffs = [0, 1, 2, 3].map(() => { const puff = mesh(new THREE.IcosahedronGeometry(1, 1), matte(0xeceae6), 0, 0, 0); puff.name = 'Chimney smoke'; return puff; });
  // A life-saving station far down the beach, its lookout and flag.
  const station = addGroup(THREE, scene, 'Life-saving station', -21, .013, -34, .5); mesh(box, matte(0xc8684a), 0, 1.6, 0, 6, 3.2, 4, station); mesh(new THREE.ConeGeometry(4.6, 1.8, 4).rotateY(Math.PI / 4), matte(0x4e4a4e), 0, 4.1, 0, 1, 1, .8, station); mesh(box, matte(0xc8684a), 1, 4.8, 0, 1.4, 1.8, 1.4, station); mesh(new THREE.ConeGeometry(1.3, 1, 4).rotateY(Math.PI / 4), matte(0x4e4a4e), 1, 6.2, 0, 1, 1, 1, station); for (const x of [-2, -.4, 1.2]) mesh(box, white, x, 1.6, 2.02, .8, 1, .05, station);
  for (let i = 0; i < 26; i++) { const x = -30 + i * 2.4, z = -21 - 1.5 * hash2(i, 61); mesh(drum(.06, .08, .9, 5), dark, x, flatsHeight(x, z) + .4, z); }

  prop('signal', 'Signal sheet', F.signal, .2, { y: 2.6, radius: .9 }, 'canvas', object => {
    mesh(drum(.06, .09, 3.6, 7), wood, 0, 1.8, 0, 1, 1, 1, object);
    const sheet = [0, 1, 2, 3].map(i => { const piece = addGroup(THREE, object, 'Sheet piece', .06 + i * .34, 3, 0); mesh(box, i % 2 ? red : matte(0xd05a46), .17, 0, 0, .35, .9, .03, piece); return piece; });
    return (amount, time, phase) => { sheet.forEach((piece, i) => { piece.rotation.y = (.1 + .03 * i) * Math.sin(time * 6 - i * 1.3) + .2 * amount * Math.sin(phase - i); }); };
  });
  prop('gauge', 'Wind gauge', F.gauge, 0, { y: 2.3, radius: .8 }, 'clink', object => {
    mesh(drum(.05, .08, 2.8, 7), wood, 0, 1.4, 0, 1, 1, 1, object); for (const s of [-1, 1]) mesh(box, wood, s * .4, .4, 0, .06, 1.1, .06, object).rotation.z = s * .7;
    const cups = new THREE.BufferGeometry(), parts = [0, 1, 2, 3].flatMap(i => [new THREE.BoxGeometry(.55, .03, .03).translate(.28, 0, 0).rotateY(i * TAU / 4), new THREE.SphereGeometry(.13, 8, 6, 0, Math.PI).translate(.55, 0, 0).rotateY(i * TAU / 4)].map(g => g.toNonIndexed()));
    for (const key of ['position', 'normal']) { const out = new Float32Array(parts.reduce((n, g) => n + g.attributes[key].array.length, 0)); let k = 0; for (const g of parts) { out.set(g.attributes[key].array, k); k += g.attributes[key].array.length; } cups.setAttribute(key, new THREE.BufferAttribute(out, 3)); }
    const spinner = mesh(cups, lambert(THREE, 0xc04a3a, { side: THREE.DoubleSide }), 0, 2.9, 0, 1, 1, 1, object); spinner.name = 'Spinning cups';
    let turn = 0, last = 0; return (amount, time) => { const dt = Math.max(0, Math.min(.1, time - last)); last = time; turn += dt * (5 + 9 * amount); spinner.rotation.y = turn; };
  });
  prop('barrel', 'Fire barrel', F.barrel, 0, { y: .8, radius: .75 }, 'pot', object => {
    mesh(drum(.36, .32, .8, 12), iron, 0, .4, 0, 1, 1, 1, object); for (const y of [.15, .65]) mesh(drum(.375, .375, .05, 12), dark, 0, y, 0, 1, 1, 1, object);
    const flames = [0, 1, 2, 3].map(i => { const flame = addGroup(THREE, object, 'Flame', .15 * Math.sin(i * 1.7), .8, .15 * Math.cos(i * 1.7)); mesh(new THREE.ConeGeometry(.1, .42, 6).translate(0, .21, 0), new THREE.MeshLambertMaterial({ color: i % 2 ? 0xffc040 : 0xf07a30, emissive: i % 2 ? 0xc87a10 : 0xa83a08, flatShading: true }), 0, 0, 0, 1, 1, 1, flame); return flame; });
    return (amount, time) => { flames.forEach((flame, i) => { flame.scale.y = 1 + .3 * Math.sin(time * 8 + i * 2) + .6 * amount; flame.rotation.z = .35 + .1 * Math.sin(time * 5 + i); }); };
  });
  prop('crates', 'Crates', F.crates, .35, { y: .6, radius: .9 }, 'press', object => {
    for (const [x, y, z, s] of [[0, .32, 0, .64], [.72, .28, .1, .56], [.2, .88, 0, .48]]) { const crate = addGroup(THREE, object, 'Crate', x, y, z, x * .3); mesh(box, pale, 0, 0, 0, s, s, s, crate); for (const e of [-1, 1]) { mesh(box, dark, 0, e * s * .4, s / 2 + .01, s, .06, .02, crate); mesh(box, dark, e * s * .4, 0, s / 2 + .012, .06, s, .02, crate); } }
    const hat = addGroup(THREE, object, 'Spare cap', .2, 1.18, 0); mesh(round, matte(0x6a7088), 0, 0, 0, .2, .09, .2, hat); mesh(round, matte(0x4a5068), 0, -.04, .17, .13, .02, .1, hat);
    return (amount, time, phase) => { hat.position.y = 1.18 + .5 * amount * Math.abs(Math.sin(phase * .8)); hat.rotation.y = .8 * amount * Math.sin(phase * .5); };
  });
  prop('tools', 'Toolbox', F.tools, -.2, { y: .35, radius: .7 }, 'clink', object => {
    mesh(box, red, 0, .18, 0, .9, .34, .42, object); for (const s of [-1, 1]) mesh(box, iron, s * .3, .46, 0, .04, .26, .04, object); mesh(box, iron, 0, .58, 0, .64, .05, .05, object);
    mesh(drum(.11, .13, .3, 9), tin, .72, .15, .05, 1, 1, 1, object); mesh(drum(.015, .015, .24, 5), tin, .84, .36, .05, 1, 1, 1, object).rotation.z = -.9; mesh(box, iron, -.7, .03, .12, .5, .04, .08, object); mesh(new THREE.TorusGeometry(.08, .028, 5, 10).rotateX(Math.PI / 2), iron, -.96, .03, .12, 1, 1, 1, object);
    const spool = addGroup(THREE, object, 'Wire spool', -.05, .7, 0); mesh(new THREE.TorusGeometry(.13, .045, 6, 14), tin, 0, 0, 0, 1, 1, 1, spool);
    return (amount, time, phase) => { spool.position.y = .7 + .4 * amount * Math.abs(Math.sin(phase * .7)); spool.rotation.y = .5 * amount * Math.sin(phase * .5); };
  });
  // Gulls riding the wind.
  const gulls = [0, 1, 2, 3].map(i => { const gull = addGroup(THREE, scene, 'Gull'); mesh(round, white, 0, 0, 0, .12, .1, .28, gull); const wings = [-1, 1].map(s => { const wing = addGroup(THREE, gull, 'Gull wing', s * .08, .03, 0); mesh(box, white, s * .3, 0, 0, .56, .02, .16, wing); mesh(box, iron, s * .64, 0, -.02, .14, .022, .12, wing); return [s, wing]; }); return { gull, wings, i }; });
  let time = 0;
  const move = () => { drift(time); sway(time); blow(time); puffs.forEach((puff, i) => { const u = (time * .22 + i / 4) % 1; puff.position.set(F.shed[0] + 1.4 - 2.6 * u, 3.4 + .9 * u, F.shed[1]); puff.scale.setScalar(.06 + .28 * Math.sin(Math.PI * u)); }); for (const { gull, wings, i } of gulls) { const a = time * .12 + i * 1.7; gull.position.set(-6 + i * 4.5 + 2 * Math.sin(a), 7 + i % 2 * 1.4 + .4 * Math.sin(a * 2), -16 - i * 2 + 2 * Math.cos(a)); gull.rotation.y = 1.3 + .4 * Math.sin(a); for (const [s, wing] of wings) wing.rotation.z = s * (.12 + .22 * Math.sin(time * 1.6 + i)); } };
  move();
  return {
    targets: props.targets,
    update(dt) { time += dt; props.update(dt); move(); },
    reset() { time = 0; props.reset(); move(); },
  };
}
