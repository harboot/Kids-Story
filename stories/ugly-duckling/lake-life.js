import { addGroup } from '../../core/geometry.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { featherGeometry, loftGeometry } from './bird-shapes.js';
import { addShrub } from './flora.js';
import { leafShape } from './leaves.js';
import { createRipples, createSplash } from './water-effects.js';

// The life round the lake (scene 6): an otter on a floating log, a deer at the forest's edge,
// a leaping fish, falling leaves and a white swan feather. Each looks after its own idle
// movement and tap: { object, start, active, update(dt), reset }.

// Tables for loftGeometry: [z, half width, half height, centre height], tail to nose.
const OTTER = [[-.5, .07, .07, -.03], [-.34, .15, .13, 0], [-.08, .18, .16, .01], [.16, .15, .15, .04], [.32, .1, .11, .1]];
const OTTER_TAIL = [[-.5, .008, .008, -.02], [-.36, .035, .025, -.02], [-.14, .06, .045, 0], [0, .075, .07, .01]];
const OTTER_HEAD = [[-.14, .07, .07, .01], [-.05, .125, .115, .01], [.06, .115, .1, 0], [.14, .075, .06, -.025], [.18, .03, .03, -.02]];
const DEER = [[-.62, .07, .09, .1], [-.5, .22, .24, .05], [-.25, .27, .29, 0], [.1, .25, .3, -.02], [.36, .2, .27, .04], [.52, .1, .15, .12]];
const DEER_HEAD = [[-.15, .05, .06, .02], [-.06, .115, .12, .02], [.05, .105, .1, 0], [.18, .062, .058, -.04], [.27, .05, .045, -.05], [.3, .02, .02, -.05]];

const skinOf = (THREE, kit) => (kit.birdSkin ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
/** Two eyes with a glint on a head; returns a function that closes them. */
function addEyes(kit, head, { x, y, z, r, turn = .5 }) {
  const eyes = [-1, 1].map(side => {
    const eye = kit.mesh(kit.round, kit.matte(0x1f1a18), side * x, y, z, r, r * 1.1, r * .8, head);
    eye.name = 'Eye';
    eye.rotation.y = side * turn;
    kit.mesh(kit.round, kit.matte(0xffffff), side * (x + r * .2), y + r * .5, z + r * .7, r * .32, r * .32, r * .2, head);
    return eye;
  });
  return shut => { for (const eye of eyes) eye.scale.y = r * 1.1 * (shut ? .12 : 1); };
}
const blinking = time => time % 4.3 < .13;

/** A floating log with an otter that lies on it; a tap makes it roll over, paws in the air. */
export function createOtter(THREE, scene, kit, { x, z, yaw, y = .014 }) {
  const { mesh, matte, round, box } = kit, skin = skinOf(THREE, kit);
  const drift = addGroup(THREE, scene, 'Driftwood', x, y, z, yaw);
  const bark = matte(0x7e6c58), pole = new THREE.CylinderGeometry(.82, 1, 1, 9);
  mesh(pole, bark, 0, .05, 0, .24, 2.6, .24, drift).rotation.z = Math.PI / 2;
  for (const side of [-1, 1]) for (const [r, tone] of [[.2, 0xcbb08a], [.13, 0xa98a66], [.06, 0xcbb08a]]) mesh(pole, matte(tone), side * (1.3 + .01 * (.2 - r)), .05, 0, r, .03, r, drift).rotation.z = Math.PI / 2;
  for (let i = 0; i < 7; i++) mesh(box, matte([0x8d7a64, 0x6c5b4a][i % 2]), (i - 3) * .36, .05 + Math.sin(i * 1.3 + .8) * .2, Math.cos(i * 1.3 + .8) * .2, .5, .035, .06, drift).rotation.x = -i * 1.3 + .8;
  mesh(pole, bark, .82, .4, .04, .05, .5, .05, drift).rotation.z = -.55;
  mesh(leafShape(THREE, kit, 'heart'), matte(0xd2902e), 1, .62, .04, .12, .15, .12, drift).rotation.z = -.9;
  mesh(leafShape(THREE, kit, 'lump'), matte(0x7f8d4e), .35, .26, 0, .26, .05, .17, drift);
  const otter = addGroup(THREE, drift, 'Otter', -.3, .4, 0, Math.PI / 2), body = addGroup(THREE, otter, 'Otter body');
  body.scale.setScalar(1.25);
  const paint = (k, up) => (up < -.3 ? 0xd2b292 : up > .5 ? 0x5e402a : 0x74502f);
  mesh(loftGeometry(THREE, OTTER, 12, paint), skin, 0, 0, 0, 1, 1, 1, body);
  const tail = addGroup(THREE, body, 'Otter tail', 0, -.02, -.44);
  mesh(loftGeometry(THREE, OTTER_TAIL, 8, paint), skin, 0, 0, 0, 1, 1, 1, tail);
  const head = addGroup(THREE, body, 'Otter head', 0, .17, .36);
  mesh(loftGeometry(THREE, OTTER_HEAD, 12, (k, up) => (up < -.05 && k > .45 ? 0xe4cdb0 : 0x74502f)), skin, 0, 0, 0, 1, 1, 1, head);
  const blink = addEyes(kit, head, { x: .068, y: .045, z: .105, r: .021 }), fur = matte(0x6a4629), pale = matte(0xe8d6bc);
  mesh(round, matte(0x2a1f1b), 0, -.005, .182, .032, .022, .02, head);
  for (const side of [-1, 1]) {
    mesh(round, pale, side * .035, -.045, .155, .04, .03, .032, head);
    for (let i = 0; i < 3; i++) mesh(box, pale, side * .1, -.04 + (i - 1) * .018, .15, .1, .003, .003, head).rotation.set(0, side * .5, side * (i - 1) * .16);
    mesh(round, fur, side * .105, .085, -.02, .034, .034, .02, head);
  }
  const paws = [[-.11, .2, 1], [.11, .2, 1], [-.13, -.3, 1.25], [.13, -.3, 1.25]].map(([px, pz, size]) => {
    const paw = addGroup(THREE, body, 'Otter paw', px, -.07, pz);
    mesh(round, fur, 0, -.05, .03, .045 * size, .06 * size, .05 * size, paw);
    mesh(round, matte(0x4e3422), 0, -.085, .075, .05 * size, .022, .07 * size, paw);
    return paw;
  });
  const roll = createActionClock(2.6);
  let time = 0;
  const show = o => {
    const k = o < 0 ? 0 : smooth(span(o, [.3, 2.1])), lift = o < 0 ? 0 : Math.sin(Math.PI * k);
    drift.rotation.z = .02 * Math.sin(time * .8) + .05 * lift * Math.sin(o * 5);
    drift.position.y = y + .012 * Math.sin(time * 1.1);
    body.rotation.z = Math.PI * 2 * k;
    body.position.y = .17 * lift + .006 * Math.sin(time * 2);
    head.rotation.set(-.1 - .35 * lift, .45 * Math.sin(time * .45) * (1 - lift), .1 * Math.sin(time * .7));
    tail.rotation.set(.12 + .1 * lift, .35 * Math.sin(time * 1.2), 0);
    paws.forEach((paw, i) => { paw.rotation.x = .9 * lift * Math.sin(o * 6.5 + i * 1.6); });
    blink(blinking(time + 1));
  };
  show(-1);
  return { object: drift, start: roll.start, get active() { return roll.active; }, reset() { time = 0; roll.reset(); show(-1); }, update(dt) { time += dt; show(roll.update(dt)); } };
}

/** A roe deer nibbling at a bush; a tap makes it look up with pricked ears and take a light hop. */
export function createDeer(THREE, scene, kit, { x, z, yaw = 0 }) {
  const { mesh, matte, round } = kit, skin = skinOf(THREE, kit);
  const deer = addGroup(THREE, scene, 'Deer', x, 0, z, yaw), model = addGroup(THREE, deer, 'Deer model');
  const hide = matte(0xa96a3c), pale = matte(0xf0e2ca), dark = matte(0x33241c), limb = new THREE.CylinderGeometry(1, .62, 1, 7);
  mesh(loftGeometry(THREE, DEER, 14, (k, up) => (up < -.6 ? 0xe9d6b8 : up > .55 ? 0x935a32 : 0xaf6f40)), skin, 0, 1.06, 0, 1, 1, 1, model);
  for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, k = Math.floor(i / 2); mesh(round, pale, side * (.17 + .06 * (k % 2)), 1.25 - .09 * (k % 2), -.34 + k * .1, .024, .018, .03, model); }
  const tail = addGroup(THREE, model, 'Deer tail', 0, 1.2, -.6);
  mesh(round, pale, 0, -.04, -.02, .07, .11, .05, tail);
  for (const [lx, lz, back] of [[-.13, .36, 0], [.13, .36, 0], [-.14, -.36, 1], [.14, -.36, 1]]) {
    mesh(round, hide, lx, .9, lz - .02 * back, .085 + .03 * back, .2, .11 + .04 * back, model);
    mesh(limb, hide, lx, .62, lz + .03 * back, .055, .42, .06, model).rotation.x = back ? .2 : 0;
    mesh(round, hide, lx, .43, lz + (back ? -.02 : 0), .042, .05, .048, model);
    mesh(limb, hide, lx, .24, lz + (back ? -.01 : 0), .036, .4, .038, model);
    mesh(limb, dark, lx, .04, lz + .012, .042, .08, .05, model);
  }
  const neck = addGroup(THREE, model, 'Deer neck', 0, 1.2, .42);
  mesh(new THREE.CylinderGeometry(.62, 1, 1, 9), hide, 0, .26, .05, .15, .62, .16, neck).rotation.x = .2;
  mesh(round, pale, 0, .3, .15, .07, .2, .06, neck);
  const head = addGroup(THREE, neck, 'Deer head', 0, .58, .14);
  mesh(loftGeometry(THREE, DEER_HEAD, 12, (k, up) => (k > .86 ? 0xf0e2ca : up < -.5 ? 0xe9d6b8 : 0xaf6f40)), skin, 0, 0, 0, 1, 1, 1, head);
  const blink = addEyes(kit, head, { x: .095, y: .03, z: .05, r: .03, turn: 1 });
  mesh(round, dark, 0, -.035, .295, .034, .026, .024, head);
  const ears = [-1, 1].map(side => {
    const ear = addGroup(THREE, head, 'Deer ear', side * .08, .09, -.05);
    mesh(round, hide, side * .1, .05, 0, .13, .06, .03, ear).rotation.z = side * .45;
    mesh(round, pale, side * .1, .052, .016, .095, .036, .02, ear).rotation.z = side * .45;
    mesh(limb, matte(0x7a5a40), side * -.03, .09, .02, .016, .16, .016, head).rotation.z = side * -.12;
    return { ear, side };
  });
  addShrub(THREE, kit, deer, 0, 1.15, .55, 0xa8783a, [0xd8502a, 0xe8a03a]);
  const look = createActionClock(2.8);
  let time = 0;
  const show = d => {
    const up = d < 0 ? 0 : hold(d, [0, 2.1], .6), hop = d < 0 ? 0 : Math.max(0, Math.sin(Math.PI * span(d, [.9, 1.5])));
    neck.rotation.x = 1.25 * (1 - up) - .1 * up + .03 * Math.sin(time * .8);
    head.rotation.set(.35 * (1 - up) + .06 * Math.sin(time * 2.6) * (1 - up), .5 * up * Math.sin(time * .9), 0);
    model.position.y = .16 * hop;
    model.rotation.x = -.06 * hop;
    tail.rotation.z = .25 * Math.sin(time * 6) * (.3 + up);
    for (const { ear, side } of ears) ear.rotation.z = side * (.1 + .35 * up + .25 * Math.max(0, Math.sin(time * 1.3 + side)) ** 6);
    blink(blinking(time));
  };
  show(-1);
  return { object: deer, start: look.start, get active() { return look.active; }, reset() { time = 0; look.reset(); show(-1); }, update(dt) { time += dt; show(look.update(dt)); } };
}

/** A golden fish that leaps out of the water with a somersault; rings show where it swims. */
export function createFish(THREE, scene, kit, { x, z, yaw = -.6 }) {
  const { mesh, matte, round } = kit, pool = addGroup(THREE, scene, 'Fish pool', x, 0, z, yaw), fish = addGroup(THREE, pool, 'Fish');
  const fin = matte(0xe07a3a), feather = kit.feather ??= featherGeometry(THREE);
  mesh(loftGeometry(THREE, [[-.34, .012, .05, 0], [-.22, .045, .07, 0], [0, .1, .145, 0], [.18, .085, .12, 0], [.31, .03, .045, 0]], 10, (k, up) => (up < -.25 ? 0xfbe2b0 : up > .5 ? 0xd88a34 : 0xeeb050)), skinOf(THREE, kit), 0, 0, 0, 1, 1, 1, fish);
  for (const up of [-1, 1]) mesh(feather, fin, 0, up * .03, -.28, .12, .3, .28, fish).rotation.set(Math.PI + up * .6, 0, Math.PI / 2);
  mesh(feather, fin, 0, .1, .02, .1, .3, .26, fish).rotation.set(Math.PI + .5, 0, Math.PI / 2);
  for (const side of [-1, 1]) { mesh(round, matte(0xffffff), side * .075, .035, .2, .022, .03, .03, fish); mesh(round, matte(0x1f1a18), side * .09, .036, .206, .013, .019, .019, fish); }
  const rings = createRipples(THREE, kit, pool, { name: 'Fish ripples', count: 2, size: .9 }), splashes = [createSplash(THREE, kit, pool, { size: .55, drops: 6 }), createSplash(THREE, kit, pool, { size: .7, drops: 7 })];
  const leap = createActionClock(2.7);
  let time = 0;
  const show = f => {
    const jump = f < 0 ? 0 : span(f, [.2, 1.8]);
    fish.visible = jump > 0 && jump < 1;
    fish.position.set(0, -.25 + 1.5 * Math.sin(Math.PI * jump), (jump - .5) * 1.5);
    fish.rotation.x = jump < 1 ? -1.1 + (2.2 + Math.PI * 2) * jump : 1.1 - 2.2 * smooth(span(f, [1.8, 2.6]));
    rings.show(time, .7, 0, 0);
    splashes[0].show(f < 0 ? 1 : span(f, [.2, 1.1]), 0, -.6);
    splashes[1].show(f < 0 ? 1 : span(f, [1.75, 2.65]), 0, .7);
  };
  show(-1);
  return { object: pool, start: leap.start, get active() { return leap.active; }, reset() { time = 0; leap.reset(); show(-1); }, update(dt) { time += dt; show(leap.update(dt)); } };
}

/** Leaves that drift down round (x, z), one instanced mesh; a tap sends a gust that swirls them up. */
export function createLeafFall(THREE, scene, kit, { x, z, count = 46, reach = 4.4 }) {
  const group = addGroup(THREE, scene, 'Falling leaves', x, 0, z), colors = [0xe0a33a, 0xd2702e, 0xc9b046, 0xb8502a], tone = new THREE.Color();
  const leaves = new THREE.InstancedMesh(leafShape(THREE, kit, 'heart'), new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide, flatShading: true }), count);
  leaves.name = 'Falling leaf';
  leaves.frustumCulled = false;
  for (let i = 0; i < count; i++) leaves.setColorAt(i, tone.set(colors[i % 4]));
  group.add(leaves);
  const gust = createActionClock(2.6), at = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let time = 0;
  const show = g => {
    const k = g < 0 ? 0 : hold(g, [0, 1.9], .6), swirl = g < 0 ? 0 : Math.PI * 2 * smooth(span(g, [0, 2.5]));
    for (let i = 0; i < count; i++) {
      const fall = (time * (.085 + .02 * (i % 4)) + i * .618) % 1, a = i * 2.39996 + swirl, r = reach * Math.sqrt((i + .5) / count) * (1 - .25 * k), size = .15 * Math.min(1, fall * 12, (1 - fall) * 14);
      p.set(Math.sin(a) * r + .35 * Math.sin(time * 1.2 + i * 3), 4.6 * (1 - fall) + .03 + .9 * k * Math.sin(Math.PI * fall), Math.cos(a) * r + .35 * Math.cos(time + i * 2));
      q.setFromEuler(e.set(.9 * Math.sin(time * 1.9 + i * 5), time * .8 + i * 4, .8 * Math.cos(time * 1.6 + i * 3)));
      leaves.setMatrixAt(i, at.compose(p, q, s.set(size, size, size)));
    }
    leaves.instanceMatrix.needsUpdate = true;
  };
  show(-1);
  return { object: group, start: gust.start, get active() { return gust.active; }, reset() { time = 0; gust.reset(); show(-1); }, update(dt) { time += dt; show(gust.update(dt)); } };
}

/**
 * A white feather a swan has lost. `fall(k)`: it rocks down from the sky (k 0 to 1) and floats
 * at (x, z); a tap blows it up and round once.
 */
export function createFeather(THREE, scene, kit, { x, z }) {
  const object = addGroup(THREE, scene, 'White feather', x, .05, z), vane = addGroup(THREE, object, 'Feather vane');
  const white = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x4a4048, flatShading: true }), feather = kit.feather ??= featherGeometry(THREE);
  kit.mesh(feather, white, 0, 0, .2, .3, .34, .46, vane);
  kit.mesh(feather, white, .015, .012, .2, .2, .3, .36, vane).rotation.y = .12;
  kit.mesh(kit.box, kit.matte(0xe8dcc8), 0, .01, .22, .012, .01, .2, vane);
  const rings = createRipples(THREE, kit, scene, { name: 'Feather ripples', count: 2, size: .55, y: .035 }), puff = createActionClock(2.6);
  let time = 0, down = 1;
  const show = f => {
    const up = f < 0 ? 0 : Math.sin(Math.PI * smooth(f / 2.6)), air = Math.max(1 - down, up), sway = Math.sin(time * 2.1);
    object.visible = down > 0;
    object.position.set(x + .5 * (1 - down) * sway + .25 * up * sway, .08 + 3.4 * (1 - down) + .9 * up, z + .2 * (1 - down) * Math.cos(time * 1.3));
    vane.rotation.set(.35 * air * Math.cos(time * 2.1), .8 + .25 * Math.sin(time * .4) + 2 * (1 - down) + (f < 0 ? 0 : Math.PI * 2 * smooth(f / 2.6)), .5 * air * sway);
    rings.show(time, air < .05 ? .7 : 0, x, z);
  };
  show(-1);
  return { object, start: puff.start, get active() { return puff.active; }, fall(k) { down = k; }, reset() { time = 0; down = 1; puff.reset(); show(-1); }, update(dt) { time += dt; show(puff.update(dt)); } };
}
