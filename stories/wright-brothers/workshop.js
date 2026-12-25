import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createPatternGround, hash2, pickTone } from '../../core/terrain.js';
import { createBicycle } from './bicycle.js';
import { TAU, createInstances, createPropSet, createReaction, lambert } from './props.js';

// The workroom behind the bicycle shop in Dayton on an autumn evening in 1901: a doll's house
// open at the front, with a gas engine that turns a shaft under the ceiling.
export const ROOM = Object.freeze({
  half: 5.6, back: -4.2, front: 4.6, height: 4.7, door: Object.freeze({ x: 3.1, width: 1.7, tall: 3.1 }), window: Object.freeze({ x: -.6, y: 2.75, width: 2.2, tall: 1.7 }), shaft: 4.15,
  engine: Object.freeze([-4.35, -2.7]), stove: Object.freeze([4.9, -2.3]), board: Object.freeze([-2.75, -4]), desk: Object.freeze([-4.6, 1.5]), hat: Object.freeze([4.15, -.35]), rack: Object.freeze([1.3, -4]), cat: Object.freeze([2.75, 2.95]), stool: Object.freeze([2.75, .35]), pumpkins: Object.freeze([-3.1, 3.1]),
});
const R = ROOM;
/** The top of the stool that Dot stands on, in the wind that leaves the tunnel. */
export const STOOL_TOP = 1.02;

/** What the camera must clear at (x, z): walls, the tunnel, the engine and the furniture. */
export function workshopGround(x, z) {
  const near = ([px, pz], r) => Math.hypot(x - px, z - pz) < r;
  if (z < R.front + .4 && (Math.abs(x) > R.half - .4 || z < R.back + .4)) return 9;
  if (Math.abs(x) < 2.6 && Math.abs(z - .35) < .95) return 2;
  if (near(R.engine, 1.4)) return 2.2;
  if (near(R.stove, 1) || near(R.hat, .7)) return 2.3;
  if (near(R.desk, 1.2)) return 1.9;
  return near(R.cat, .6) || near(R.pumpkins, .8) ? .8 : 0;
}

export function createWorkshop(THREE, scene, kit, { sound = () => {} } = {}) {
  const { mesh, box, round, matte } = kit, props = createPropSet(THREE, scene, sound), { prop } = props, drum = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  const oak = matte(0xa8743e), wood = matte(0x7a5032), dark = matte(0x4a3424), iron = matte(0x34363e), steel = matte(0xb4bcc4), brass = matte(0xe0b044), red = matte(0xb8443a), green = matte(0x3a6a54), cream = matte(0xfaf0dc), white = matte(0xf8f4ea), blue = matte(0x3f6a9a), black = matte(0x242428), chalk = matte(0xf0f0e8), orange = matte(0xe8862e);
  const evening = createAutumn(THREE, scene, kit); shell(THREE, scene, kit, drum);

  // The gas engine, its flywheel, and belts to the shaft and down to the fan.
  const spinners = [], spinner = (geometry, material, x, y, z, name, parent) => { const one = mesh(geometry, material, x, y, z, 1, 1, 1, parent); one.name = name; spinners.push(one); return one; };
  const [ex, ez] = R.engine;
  prop('engine', 'Gas engine', R.engine, 0, { y: .95, radius: 1.05 }, 'engine', object => {
    mesh(box, dark, 0, .12, 0, 1.7, .24, 1.1, object); mesh(box, green, -.1, .5, 0, 1.2, .55, .6, object); mesh(drum(.27, .27, .95, 16).rotateZ(Math.PI / 2), green, -.15, .95, 0, 1, 1, 1, object); for (const x of [-.55, -.3, -.05, .2]) mesh(drum(.31, .31, .05, 16).rotateZ(Math.PI / 2), brass, x, .95, 0, 1, 1, 1, object); mesh(drum(.06, .06, .5), iron, -.5, 1.35, 0, 1, 1, 1, object); mesh(round, brass, -.5, 1.62, 0, .12, .12, .12, object); mesh(drum(.05, .05, 2.8, 8), iron, -.72, 2.4, -.7, 1, 1, 1, object);
    const wheel = spinner(new THREE.TorusGeometry(.62, .07, 8, 26).rotateY(Math.PI / 2), red, .78, .95, 0, 'Flywheel', object); for (let i = 0; i < 3; i++) mesh(box, red, 0, 0, 0, .06, 1.2, .08, wheel).rotation.x = i * Math.PI / 3; mesh(drum(.12, .12, .24).rotateZ(Math.PI / 2), brass, 0, 0, 0, 1, 1, 1, wheel);
    const rod = addGroup(THREE, object, 'Piston', .42, .95, 0); mesh(box, steel, 0, 0, 0, .34, .08, .08, rod); mesh(drum(.13, .13, .08).rotateZ(Math.PI / 2), steel, -.12, 0, 0, 1, 1, 1, rod);
    const puffs = [0, 1, 2].map(() => { const puff = mesh(new THREE.IcosahedronGeometry(1, 1), matte(0xe8e4ea), 0, 0, 0, 1, 1, 1, object); puff.name = 'Engine puff'; return puff; });
    return (amount, time) => { rod.position.x = .42 + .07 * Math.sin(time * 7); puffs.forEach((puff, i) => { const u = (time * .55 + i / 3) % 1; puff.position.set(-.5 - .12 * u, 1.75 + .9 * u, .02); puff.scale.setScalar(.0001 + (.05 + .1 * amount) * Math.sin(Math.PI * u) * 1.2); }); object.rotation.z = .012 * amount * Math.sin(time * 14); };
  });
  mesh(drum(.045, .045, 7.6, 10).rotateZ(Math.PI / 2), steel, -1.7, R.shaft, -1.3); for (const x of [-5.2, -3, -.6, 1.8]) mesh(box, iron, x, R.shaft + .28, -1.3, .1, .55, .16);
  for (const [x, r] of [[ex + 1.05, .3], [-2.32, .24], [.9, .2]]) { const pulley = spinner(drum(r, r, .16, 18).rotateZ(Math.PI / 2), wood, x, R.shaft, -1.3, 'Shaft pulley', scene); for (let i = 0; i < 2; i++) mesh(box, brass, .085, 0, 0, .015, r * 1.6, .06, pulley).rotation.x = i * Math.PI / 2; }
  /** A belt between two pulleys that turn about the x axis. */
  const belt = (x, y0, z0, r0, y1, z1, r1) => { const a = Math.atan2(z1 - z0, y1 - y0), length = Math.hypot(y1 - y0, z1 - z0); for (const s of [-1, 1]) { const strap = mesh(box, matte(0x8a5a34), x, (y0 + y1) / 2 - s * Math.sin(a) * (r0 + r1) / 2, (z0 + z1) / 2 + s * Math.cos(a) * (r0 + r1) / 2, .09, length, .02); strap.rotation.x = a + s * (r0 - r1) / length; } };
  belt(ex + 1.05, .95, ez, .16, R.shaft, -1.3, .3); mesh(drum(.16, .16, .14, 14).rotateZ(Math.PI / 2), iron, ex + 1.05, .95, ez); belt(-2.32, 1.43, .28, .16, R.shaft, -1.3, .24);

  // A blackboard with their curve, and little wings pinned beside the window.
  prop('board', 'Blackboard', R.board, 0, { y: 2.35, radius: 1 }, 'chalk', object => {
    mesh(box, oak, 0, 2.35, 0, 1.9, 1.5, .08, object); mesh(box, matte(0x2f4a42), 0, 2.35, .045, 1.72, 1.32, .02, object); mesh(box, oak, 0, 1.56, .12, 1.8, .06, .16, object); for (const x of [-.4, .1]) mesh(box, chalk, x, 1.61, .13, .14, .03, .03, object);
    mesh(box, chalk, -.7, 2.32, .06, .02, 1, .01, object); mesh(box, chalk, 0, 1.84, .06, 1.4, .02, .01, object); const curve = x => 1.9 + .82 * Math.sin((x + .7) * 1.35); for (let i = 0; i < 10; i++) { const x = -.68 + i * .13, y = curve(x), y2 = curve(x + .13); mesh(box, matte(0xf6d860), x + .065, (y + y2) / 2, .062, Math.hypot(.13, y2 - y) + .01, .025, .01, object).rotation.z = Math.atan2(y2 - y, .13); }
    const star = addGroup(THREE, object, 'Chalk star', .32, curve(.32) + .14, .09); for (let i = 0; i < 5; i++) mesh(box, matte(0xf8f0a0), .045 * Math.sin(i * TAU / 5), .045 * Math.cos(i * TAU / 5), 0, .03, .1, .012, star).rotation.z = -i * TAU / 5;
    return (amount, time) => { star.rotation.z = .25 * Math.sin(time) + 1.4 * amount * Math.sin(time * 4); star.scale.setScalar(1 + 1.1 * amount); };
  });
  prop('rack', 'Rack of wings', R.rack, 0, { y: 2.4, radius: .95 }, 'clink', object => {
    mesh(box, wood, 0, 2.4, 0, 1.7, 1.5, .06, object); const all = Array.from({ length: 15 }, (_, i) => { const wing = addGroup(THREE, object, 'Pinned wing', -.64 + (i % 5) * .32, 2.98 - Math.floor(i / 5) * .47, .08), w = .1 + .15 * hash2(i, 3), h = .16 + .22 * hash2(i, 5); mesh(box, [red, steel, brass, blue, green][(i * 2 + Math.floor(i / 5)) % 5], 0, -h / 2, 0, w, h, .02, wing); mesh(round, black, 0, .02, .01, .022, .022, .02, wing); return wing; });
    return (amount, time, phase) => all.forEach((wing, i) => { wing.rotation.z = .02 * Math.sin(time * 1.6 + i) + .5 * amount * Math.sin(phase * .9 - i * .5); });
  });
  // A sloping desk with the notebook where every number is written down.
  prop('notebook', 'Notebook', R.desk, 1.05, { y: 1.35, radius: .8 }, 'page', object => {
    mesh(box, wood, 0, .62, 0, 1.2, 1.2, .62, object); const slope = addGroup(THREE, object, 'Desk top', 0, 1.27, 0); slope.rotation.x = .3; mesh(box, oak, 0, 0, 0, 1.35, .07, .82, slope); for (const s of [-1, 1]) { mesh(box, red, s * .24, .05, 0, .48, .03, .58, slope); mesh(box, cream, s * .23, .075, 0, .44, .03, .54, slope); for (let i = 0; i < 6; i++) mesh(box, matte(0x5a6a8a), s * .23, .094, -.2 + i * .075, .32 - .1 * (i % 3 === 2), .005, .015, slope); }
    const leaf = addGroup(THREE, slope, 'Turning page', 0, .1, 0); mesh(box, white, .22, 0, 0, .43, .008, .53, leaf); mesh(drum(.07, .09, .12, 10), blue, .55, .1, -.3, 1, 1, 1, slope); const pen = mesh(drum(.012, .012, .4, 5), black, .56, .28, -.3, 1, 1, 1, slope); pen.rotation.z = -.35;
    return (amount, time, phase) => { leaf.rotation.z = 1.9 * (.5 - .5 * Math.cos(phase * .4)) * amount; };
  });
  // A coat stand by the end of the tunnel: the wind takes the hat.
  let gale = 0;
  prop('hat', 'Flying hat', R.hat, 0, { y: 2.2, radius: .75 }, 'whoosh', object => {
    mesh(drum(.04, .06, 2.3, 8), wood, 0, 1.15, 0, 1, 1, 1, object); for (let i = 0; i < 3; i++) mesh(box, wood, .17 * Math.sin(i * 2.1), .06, .17 * Math.cos(i * 2.1), .1, .1, .42, object).rotation.y = i * 2.1; for (const s of [-1, 1]) mesh(box, wood, s * .13, 1.95, 0, .28, .05, .05, object).rotation.z = s * .5; mesh(round, blue, -.24, 1.45, 0, .2, .52, .17, object); mesh(round, matte(0x4a78a8), -.28, 1.35, .08, .16, .42, .13, object);
    const hat = addGroup(THREE, object, 'Straw hat', 0, 2.32, 0); mesh(drum(.36, .36, .03, 20), matte(0xf2dca0), 0, 0, 0, 1, 1, 1, hat); mesh(drum(.2, .21, .2, 16), matte(0xf2dca0), 0, .1, 0, 1, 1, 1, hat); mesh(drum(.215, .22, .07, 16), red, 0, .05, 0, 1, 1, 1, hat);
    return (amount, time) => { const k = Math.min(1, gale * .85 + amount); hat.position.set(.3 * k + .12 * k * Math.sin(time * 1.7), 2.32 + .75 * k + .12 * k * Math.sin(time * 2.6), .1 * k * Math.sin(time * 1.3)); hat.rotation.set(.25 * k * Math.sin(time * 2.1), .6 * k * Math.sin(time * 1.1), -.35 * k + .2 * k * Math.sin(time * 2.9)); };
  });
  prop('stove', 'Iron stove', R.stove, -.5, { y: 1, radius: .85 }, 'fire', object => {
    mesh(drum(.42, .5, 1.1, 14), iron, 0, .75, 0, 1, 1, 1, object); mesh(drum(.5, .5, .08, 14), steel, 0, 1.33, 0, 1, 1, 1, object); mesh(drum(.1, .1, 3.3, 8), iron, 0, 3, -.15, 1, 1, 1, object); for (let i = 0; i < 3; i++) mesh(box, iron, .33 * Math.sin(i * 2.1), .1, .33 * Math.cos(i * 2.1), .09, .22, .09, object);
    const ember = lambert(THREE, 0xff9a3c, { emissive: 0xc05010 }), mouth = mesh(box, ember, 0, .72, .44, .34, .26, .06, object); mouth.name = 'Stove fire'; for (let i = 0; i < 3; i++) mesh(box, iron, -.1 + i * .1, .72, .48, .025, .28, .02, object); const kettle = addGroup(THREE, object, 'Kettle', 0, 1.37, 0); mesh(round, matte(0xb86a3a), 0, .16, 0, .22, .18, .22, kettle); mesh(drum(.03, .05, .22, 7), matte(0xb86a3a), .24, .2, 0, 1, 1, 1, kettle).rotation.z = -.8; mesh(new THREE.TorusGeometry(.15, .018, 5, 14, Math.PI), iron, 0, .28, 0, 1, 1, 1, kettle); mesh(round, black, 0, .35, 0, .035, .035, .035, kettle);
    return (amount, time, phase) => { mouth.scale.y = .26 * (1 + .1 * Math.sin(time * 5) + .4 * amount); kettle.rotation.z = .1 * amount * Math.sin(phase * 1.6); kettle.position.y = 1.37 + .05 * amount * Math.abs(Math.sin(phase * 1.6)); };
  });
  prop('pumpkins', 'Pumpkins', R.pumpkins, .3, { y: .35, radius: .75 }, 'hop', object => {
    const all = [[0, 0, .36], [.55, .15, .24], [-.42, .28, .2]].map(([x, z, r], n) => { const one = addGroup(THREE, object, 'Pumpkin', x, 0, z); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(round, i % 2 ? orange : matte(0xf09a3c), .42 * r * Math.sin(a), r * .8, .42 * r * Math.cos(a), r * .62, r * .8, r * .62, one); } mesh(drum(.02, .035, .16, 6), matte(0x5a7a3a), 0, r * 1.65, 0, 1, 1, 1, one).rotation.z = .3; return [one, n]; });
    return (amount, time, phase) => { for (const [one, n] of all) { one.position.y = .22 * amount * Math.abs(Math.sin(phase * .8 + n)); one.rotation.z = .1 * amount * Math.sin(phase * .8 + n); } };
  });

  // Loose pages that the wind from the tunnel sends round the room, and a hanging wing.
  const pages = createInstances(THREE, scene, 'Loose pages', box, lambert(THREE, 0xfdf8ea), 9);
  const shuffle = time => { for (let i = 0; i < 9; i++) { const k = gale * Math.min(1, .55 + .5 * hash2(i, 7)), a = time * (.7 + .3 * hash2(i, 8)) + i * .8; pages.put(i, [4.25 + .2 * (i % 3) + k * 1.0 * Math.sin(a) - k * .5, .03 + .012 * i + k * (1.5 + 1.1 * hash2(i, 9) + .3 * Math.sin(a * 1.7)), .9 + .16 * (i % 4) + k * .9 * Math.cos(a)], [.26, .008, .34], [k * .8 * Math.sin(a * 1.6), i * .7 + k * a * .6, k * .6 * Math.cos(a * 1.4)]); } };
  const cat = createCat(THREE, scene, kit, sound), bicycles = [[4.75, 2.1, -2.3, 0xc8963a]].map(([x, z, yaw, color]) => createBicycle(THREE, scene, kit, { x, z, yaw, color, sound }));
  let time = 0, turn = 0;
  const step = () => { spinners.forEach((one, i) => { one.rotation.x = turn * (i ? 1.8 : 1); }); shuffle(time); };
  step();
  return {
    targets: [...props.targets, cat, ...bicycles],
    /** `wind` 0..1 out of the tunnel, `power` 0..1 of the engine. */
    update(dt, wind = 0, power = 0) { time += dt; gale += Math.max(-dt * 1.3, Math.min(dt * 1.3, wind - gale)); turn += dt * (.4 + 5 * power); step(); evening.update(dt); props.update(dt); cat.update(dt); for (const one of bicycles) one.update(dt); },
    reset() { time = turn = gale = 0; step(); evening.reset(); props.reset(); cat.reset(); for (const one of bicycles) one.reset(); },
  };
}

/** The workshop cat on her cushion; her tail and ears move, and a tap makes her stretch. */
function createCat(THREE, scene, kit, sound) {
  const { mesh, round, matte } = kit, object = addGroup(THREE, scene, 'Workshop cat', R.cat[0], 0, R.cat[1], -.7), fur = matte(0x4a4650), white = matte(0xf6f0e8), pink = matte(0xe8a0a0), eye = matte(0xe8d048), black = matte(0x1c1a20);
  mesh(new THREE.CylinderGeometry(.52, .56, .12, 18), matte(0x9a3a4a), 0, .06, 0, 1, 1, .8, object); const body = addGroup(THREE, object, 'Cat body', 0, .12, 0); mesh(round, fur, 0, .2, -.08, .26, .22, .36, body); mesh(round, white, 0, .15, .2, .15, .13, .12, body); for (const s of [-1, 1]) mesh(round, white, s * .1, .04, .32, .06, .05, .12, body);
  const head = addGroup(THREE, body, 'Cat head', 0, .42, .25); mesh(round, fur, 0, 0, 0, .19, .17, .17, head); mesh(round, white, 0, -.06, .12, .1, .07, .07, head); mesh(round, pink, 0, -.03, .185, .022, .018, .015, head); for (const s of [-1, 1]) { mesh(new THREE.ConeGeometry(.07, .14, 4), fur, s * .11, .17, 0, 1, 1, .6, head); mesh(round, eye, s * .075, .03, .145, .035, .035, .02, head); mesh(round, black, s * .075, .03, .163, .013, .028, .01, head); }
  const tail = [0, 1, 2].reduce((list, i) => { const part = addGroup(THREE, list.length ? list[i - 1] : body, 'Cat tail', 0, i ? .2 : .16, i ? 0 : -.38); mesh(round, i === 2 ? white : fur, 0, .1, 0, .055, .13, .055, part); return [...list, part]; }, []);
  const hit = createHitBox(THREE, object, { y: .4, radius: .62, name: 'Workshop cat hit area' }), react = createReaction(() => sound('purr')); let time = 0;
  const cat = { id: 'cat', object, hit, onTap: react.onTap,
    update(dt) { const amount = react.step(dt); time += dt; body.scale.set(1, 1 + .02 * Math.sin(time * 2) + .14 * amount, 1); head.rotation.set(-.25 * amount, .35 * Math.sin(time * .6), .12 * Math.sin(time * .9)); tail.forEach((part, i) => { part.rotation.z = (.22 + .15 * amount) * Math.sin(time * 1.7 - i * .7); part.rotation.x = i ? .1 : -.7; }); },
    reset() { react.reset(); time = 0; cat.update(0); } };
  cat.update(0); return cat;
}

/** Outside: dusk, a big moon, houses with lit windows, golden trees and falling leaves. */
function createAutumn(THREE, scene, kit) {
  const { mesh, box, round, matte } = kit, geometry = new THREE.SphereGeometry(90, 24, 18), at = geometry.attributes.position, colors = [], low = new THREE.Color(0xe08a6a), high = new THREE.Color(0x2a2c5e), c = new THREE.Color(), glow = color => new THREE.MeshBasicMaterial({ color, fog: false });
  for (let i = 0; i < at.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, at.getY(i) / 90 / .42))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); dome.name = 'Dusk sky'; dome.renderOrder = -2; scene.add(dome);
  mesh(new THREE.CircleGeometry(.75, 26), glow(0xfff0c4), -.2, 4.1, R.back - 9);
  scene.add(createPatternGround(THREE, { size: 46, segments: 92, jitter: .3, name: 'Workshop floor', tint(x, z, h) { if (Math.abs(x) < R.half + .3 && z > R.back - .4 && z < R.front) return pickTone([0x9a7048, 0x8c6440, 0xa67a50, 0x7e5a38], hash2(Math.floor(x / .55), Math.floor((z + 9) / 2.8)) * .85 + h * .15); if (h > .82) return pickTone([0xe09038, 0xc85a34, 0xe8b848], hash2(x * 3, z * 3)); return z < R.back ? pickTone([0x8a7a78, 0x7e6e6e, 0x968684], h) : pickTone([0x6a7a4c, 0x748452, 0x5e6e44], h); } }));
  for (const [x, z, w, h, tint] of [[-7, -14, 4.4, 4.4, 0xa85a48], [-1.6, -15, 4, 3.6, 0xc8a880], [3.8, -14, 4.2, 4.6, 0x9a5244], [9.4, -14, 4.4, 3.8, 0xb87a5a], [-14.5, -4, 4, 3.6, 0x8a6a7a], [15, -3, 4, 4, 0xa86a50]]) { mesh(box, matte(tint), x, h / 2, z, w, h, 3); const roof = mesh(new THREE.CylinderGeometry(.02, 1, 1, 4).rotateY(Math.PI / 4), matte(0x4a3a46), x, h + .8, z, w * .8, 1.6, 2.6); roof.name = 'Neighbour roof'; for (const s of [-1, 1]) for (const y of [.3, .72]) mesh(box, glow(0xffd884), x + s * w * .24, h * y, z + 1.52, .6, .8, .04); }
  for (const [x, z, h, tint] of [[-8.6, -7.5, 4.8, 0xe09a3a], [-9.8, 1.4, 4.4, 0xd06a38], [-8.2, 6.6, 3.2, 0xe8b848], [9.2, -7.6, 4.6, 0xd06a38], [10.2, 1.6, 4.4, 0xe8b848], [8.4, 7, 3.2, 0xe09a3a], [.9, -10, 4, 0xe08a3a]]) { mesh(new THREE.CylinderGeometry(.14, .22, h * .5, 7), matte(0x5a4034), x, h * .25, z); for (const [dx, dy, dz, r] of [[0, .72, 0, .3], [-.2, .56, .1, .23], [.21, .58, -.06, .24], [.04, .88, .04, .2]]) mesh(round, matte(tint), x + dx * h, dy * h, z + dz * h, r * h, r * h * .85, r * h); }
  const leaves = createInstances(THREE, scene, 'Falling leaves', new THREE.OctahedronGeometry(1, 0), lambert(THREE, 0xf09a3c), 70); let time = 0;
  const fall = () => { for (let i = 0; i < 70; i++) { const u = (time * .07 + hash2(i, 3)) % 1, behind = i % 3 === 0, x = behind ? -5 + 11 * hash2(i, 4) : (i % 2 ? 1 : -1) * (6.6 + 5 * hash2(i, 5)), z = behind ? R.back - 1.5 - 4 * hash2(i, 6) : -7 + 15 * hash2(i, 6); leaves.put(i, [x + .8 * Math.sin(time * .9 + i), 5.6 * (1 - u) + .05, z + .5 * Math.cos(time * .7 + i)], [.1, .02, .07], [Math.sin(time * 1.4 + i), i + time * .5, Math.cos(time * 1.1 + i)]); } }; fall();
  return { update(dt) { time += dt; fall(); }, reset() { time = 0; fall(); } };
}

/** Brick and board walls, the window, the open door, beams, lamps, a bench, shelves and a wing that hangs from the ceiling. */
function shell(THREE, scene, kit, drum) {
  const { mesh, box, round, matte } = kit, { half: H, back: B, front: F, height: T, window: W, door: D } = R, depth = F - B, mid = (F + B) / 2, brick = matte(0xb0644c), board = matte(0xd8bc8c), beam = matte(0x6a4630), white = matte(0xf4ecdc), wood = matte(0x8a5c38), steel = matte(0xb4bcc4), rubber = matte(0x34323a), red = matte(0xb8443a), cloth = matte(0xfaf2de), rib = matte(0xc89a62);
  const wx0 = W.x - W.width / 2, wx1 = W.x + W.width / 2, wy0 = W.y - W.tall / 2, wy1 = W.y + W.tall / 2, dx0 = D.x - D.width / 2, dx1 = D.x + D.width / 2, wall = (x0, x1, y0, y1) => mesh(box, brick, (x0 + x1) / 2, (y0 + y1) / 2, B - .15, x1 - x0, y1 - y0, .3);
  wall(-H, wx0, 0, T); wall(wx0, wx1, 0, wy0); wall(wx0, wx1, wy1, T); wall(wx1, dx0, 0, T); wall(dx0, dx1, D.tall, T); wall(dx1, H, 0, T);
  for (let row = 0; row < 14; row++) for (let i = 0; i < 16; i++) { const x = -H + .4 + i * .7 + (row % 2) * .35, y = .2 + row * .33; if (hash2(i, row + 50) > .5 && x < H - .3 && !(x > wx0 - .35 && x < wx1 + .35 && y > wy0 - .25 && y < wy1 + .25) && !(x > dx0 - .35 && x < dx1 + .35 && y < D.tall + .2)) mesh(box, matte(hash2(i, row) > .5 ? 0xc07458 : 0x9c5642), x, y, B + .01, .56, .22, .03); }
  for (const s of [-1, 1]) { mesh(box, board, s * (H + .15), T / 2, mid, .3, T, depth); for (let i = 0; i < 13; i++) mesh(box, matte(0xc4a676), s * (H - .005), T / 2, B + .4 + i * .7, .02, T, .04); mesh(box, beam, s * (H - .05), 1.15, mid, .1, .14, depth); mesh(box, beam, s * (H + .1), T / 2, F + .02, .5, T + .2, .28); }
  mesh(box, white, 0, T + .1, mid, H * 2 + .6, .2, depth + .3); for (let i = 0; i < 5; i++) mesh(box, beam, 0, T - .1, B + .9 + i * 1.8, H * 2, .22, .2); mesh(box, beam, 0, T + .1, F + .04, H * 2 + 1, .4, .32); mesh(box, matte(0x5a4a50), 0, T + .42, mid, H * 2 + 1.2, .24, depth + .8);
  for (const s of [-1, 1]) { mesh(box, white, W.x + s * W.width / 2, W.y, B + .02, .14, W.tall + .14, .2); mesh(box, white, W.x, W.y + s * W.tall / 2, B + .04, W.width + .3, .14, .26); mesh(box, white, D.x + s * (D.width / 2 + .06), D.tall / 2, B + .03, .16, D.tall, .2); } mesh(box, white, W.x, W.y, B - .1, .06, W.tall, .06); mesh(box, white, W.x, W.y, B - .1, W.width, .06, .06); mesh(box, white, D.x, D.tall + .08, B + .03, D.width + .4, .2, .22);
  const leaf = addGroup(THREE, scene, 'Workshop door', dx1, 0, B - .32, -1.9); mesh(box, matte(0x3a6a54), -.8, 1.5, 0, 1.6, 3, .1, leaf); for (const y of [.8, 2.15]) mesh(box, matte(0x4a7c64), -.8, y, .06, 1.2, 1, .03, leaf); mesh(round, matte(0xe0b044), -1.45, 1.45, .1, .07, .07, .07, leaf);
  // Two lamps with green shades over the tunnel.
  for (const x of [-.9, 1.1]) { mesh(box, rubber, x, T - .4, .3, .025, .8, .025); mesh(drum(.1, .42, .28, 18), matte(0x2f6a54), x, T - .9, .3); mesh(round, new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), x, T - 1.03, .3, .13, .12, .13); }
  // A bench on the left wall with a vice, tins and tools; shelves; tyres and wheels.
  mesh(box, wood, -H + .5, .95, -.4, .9, .1, 1.9); for (const z of [-1.2, .4]) mesh(box, beam, -H + .5, .46, z, .7, .9, .1); mesh(box, matte(0x3f6a9a), -H + .6, 1.12, .2, .26, .24, .26); mesh(box, steel, -H + .6, 1.27, .2, .4, .08, .12); for (let i = 0; i < 4; i++) mesh(drum(.08, .08, .2, 10), [red, matte(0xe0a83c), matte(0x4a8a6a), steel][i], -H + .3, 1.1, -1.1 + i * .24);
  for (let i = 0; i < 6; i++) { const z = -1.1 + i * .3; mesh(box, i % 2 ? wood : steel, -H + .06, 2.1, z, .04, .55, .06); mesh(box, i % 2 ? steel : red, -H + .07, i % 2 ? 1.85 : 2.3, z, .05, .14, .12); }
  for (const [y, z] of [[2.9, 1.9], [2.9, 3.1]]) { mesh(new THREE.TorusGeometry(.5, .035, 6, 22).rotateY(Math.PI / 2), rubber, -H + .1, y, z); for (let i = 0; i < 4; i++) mesh(box, steel, -H + .1, y, z, .012, .96, .012).rotation.x = i * Math.PI / 4; }
  for (const y of [2.4, 3.1]) { mesh(box, wood, H - .22, y, .9, .42, .06, 2.6); for (let i = 0; i < 6; i++) mesh(box, [red, matte(0xc89a62), matte(0x4a7aa0), matte(0xe0b044)][(i + Math.round(y)) % 4], H - .22, y + .16, -.15 + i * .42, .28, .24 + .08 * (i % 2), .3); }
  // Half a wing of the next flying machine hangs under the beams: ribs, spars and a little cloth.
  const wing = addGroup(THREE, scene, 'Hanging wing', 2.5, 3.95, 1.9, .12); for (const z of [-.5, .5]) mesh(box, rib, 0, 0, z, 4.6, .06, .06, wing); for (let i = 0; i < 13; i++) mesh(box, rib, -2.2 + i * .366, .03, 0, .035, .05, 1.2, wing); mesh(box, cloth, 1.35, .065, 0, 1.75, .015, 1.15, wing); for (const x of [-1.8, 1.8]) mesh(box, rubber, x, .33, 0, .02, .62, .02, wing);
  const stool = addGroup(THREE, scene, 'Stool', R.stool[0], 0, R.stool[1]); mesh(drum(.27, .27, .07, 16), wood, 0, STOOL_TOP - .035, 0, 1, 1, 1, stool); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .8; mesh(drum(.025, .03, .97, 6), beam, .2 * Math.sin(a), .49, .2 * Math.cos(a), 1, 1, 1, stool); }
  mesh(drum(1.5, 1.52, .02, 26), matte(0x9a4a3c), .2, .015, 2.6, 1.3, 1, .7); mesh(drum(1.2, 1.2, .02, 26), matte(0xe0c088), .2, .026, 2.6, 1.3, 1, .7); mesh(drum(.8, .8, .02, 26), matte(0x4a6a80), .2, .037, 2.6, 1.3, 1, .7);
}
