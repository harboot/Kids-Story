import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { featherGeometry, loftGeometry, skinPoint } from './bird-shapes.js';
import { createTapper } from './tapper.js';

// The chickens and the turkey of the farm, made like the ducks (birds.js): painted skins,
// real feathers and a face with shining eyes. They face +z and stand on y = 0. A pose is
// set each frame; the tap reaction (eased, so a tap in the middle never jumps) plays on top.

const clamp = v => Math.max(0, Math.min(1, v));
const blend = (a, b, k) => [16, 8, 0].reduce((sum, s) => sum + (Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * clamp(k)) << s), 0);
const speckled = (color, speck, amount) => blend(color, speck < .5 ? 0x000000 : 0xffffff, Math.abs(speck - .5) * amount);
const HEN_BODY = [[-.46, .05, .07, .24], [-.37, .14, .15, .16], [-.2, .25, .25, .04], [0, .3, .29, -.02], [.18, .28, .28, .01], [.32, .19, .21, .1], [.42, .06, .09, .17]];
const TURKEY_BODY = [[-.5, .07, .08, .16], [-.38, .22, .2, .1], [-.18, .36, .33, .02], [.06, .4, .37, -.02], [.27, .35, .35, .02], [.43, .2, .23, .12], [.52, .07, .1, .2]];

/** A rooster's sickle feather: 1 long, rising back from the root and curling over; 1 wide. */
function sickleGeometry(THREE) {
  const rows = [], out = [];
  for (let i = 0; i <= 6; i++) {
    const k = i / 6, a = k * 2.1;
    rows.push({ y: Math.sin(a) * .62, z: -(1 - Math.cos(a)) * .48 - k * .12, w: .5 * Math.sin(Math.PI * Math.min(1, .16 + k * .84)) ** .7 });
  }
  for (let i = 0; i < 6; i++) {
    const p = rows[i], q = rows[i + 1];
    for (const side of [-1, 1]) {
      const a = [0, p.y + .02, p.z], b = [side * p.w, p.y, p.z + .03], c = [0, q.y + .02, q.z], d = [side * q.w, q.y, q.z + .03];
      out.push(...a, ...b, ...c, ...c, ...b, ...d, ...a, ...c, ...b, ...c, ...d, ...b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** A foot with three toes forward and one behind, 1 long, flat on the ground. */
function addFoot(kit, THREE, material, parent, y, size) {
  const toe = kit.birdToe ??= new THREE.ConeGeometry(.12, 1, 5).rotateX(Math.PI / 2).translate(0, .1, .5);
  for (const turn of [-.5, 0, .5, Math.PI]) kit.mesh(toe, material, 0, y, 0, size, size, size * (turn === Math.PI ? .5 : 1), parent).rotation.y = turn;
}

/** Two shining eyes on a head; `blink(k)` closes them. */
function addEyes(kit, THREE, head, { x, y, z, size, ring }) {
  const { mesh, matte, round } = kit, shine = kit.birdShine ??= new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyes = [-1, 1].map(side => {
    const eye = addGroup(THREE, head, 'Farm bird eye', side * x, y, z);
    eye.rotation.y = side * .95;
    if (ring) mesh(round, matte(ring), 0, 0, -.004, size * 1.32, size * 1.36, size * .5, eye);
    mesh(round, matte(0x1f1b20), 0, 0, 0, size, size * 1.1, size * .62, eye);
    mesh(round, shine, -side * size * .26, size * .4, size * .5, size * .28, size * .28, size * .12, eye);
    return eye;
  });
  return k => eyes.forEach(eye => { eye.scale.y = 1 - .9 * k; });
}
const blinking = time => ((time % 3.9) < .13 ? 1 : 0);

/**
 * A rooster (tall red comb, golden cape, green sickle tail) or, with `hen: true`, a brown hen.
 * pose(dt, { walk, crow (head up, beak open), laugh (body bobbing, beak open), proud (chest
 * out), peck, look, tilt, flap }).
 */
export function createChicken(THREE, scene, kit, x, z, yaw, sound, { hen = false, name, tapSound = hen ? 'cluck' : 'crow', parent = scene, size = 1 } = {}) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, parent, name ?? (hen ? 'Hen' : 'Rooster'), x, 0, z, yaw);
  const model = addGroup(THREE, object, 'Chicken model');
  model.scale.setScalar(size * (hen ? 1.15 : 1.35));
  const skin = kit.birdSkin ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const feather = kit.feather ??= featherGeometry(THREE), sickle = kit.sickle ??= sickleGeometry(THREE);
  const tone = hen ? { back: 0xa8622f, belly: 0xe0a869, cape: [0xc98646, 0xb87238], wing: [0x8d5129, 0xa9683a], tail: [0x6f4326, 0x8a5430] }
    : { back: 0xb4532a, belly: 0x2c4a3e, cape: [0xf2bd4e, 0xe29a35], wing: [0x9c3f24, 0x2f5f50], tail: [0x1f4a3c, 0x2f6a58, 0x3b7f76] };
  const red = matte(0xd8342a), yellow = matte(0xefaf42);
  const body = addGroup(THREE, model, 'Chicken body', 0, .55, 0);
  mesh(loftGeometry(THREE, HEN_BODY, 12, (k, up, speck) => speckled(blend(tone.belly, tone.back, (up + .45) / .7), speck, .28)), skin, 0, 0, 0, 1, 1, 1, body);
  // Feathers that lap over the back, and the saddle's golden fringe on a rooster.
  for (let i = 0; i < 10; i++) {
    const row = i >> 1, side = i % 2 ? -1 : 1, [px, py, pz] = skinPoint(HEN_BODY, .12 - row * .1, Math.PI / 2 - side * (.35 + .22 * (row % 2)), .97);
    mesh(feather, matte(hen ? tone.cape[i % 2] : i < 4 ? tone.back : tone.cape[i % 2]), px, py, pz, .17, .2, .22, body).rotation.set(.12, 0, -side * .45, 'ZYX');
  }
  const tail = addGroup(THREE, body, 'Chicken tail', 0, .2, -.34);
  for (let i = 0; i < (hen ? 5 : 9); i++) {
    const side = i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) : 0;
    if (hen) mesh(feather, matte(tone.tail[i % 2]), side * .025, 0, .02, .16, .2, .32, tail).rotation.set(1.05 - .07 * Math.abs(side), 0, side * .3, 'ZXY');
    else mesh(sickle, matte(tone.tail[i % 3]), side * .03, -.02, .02, .1, .62 - .045 * Math.abs(side), .74 - .06 * Math.abs(side), tail).rotation.set(0, side * .16, side * -.1);
  }
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, body, 'Chicken wing', side * .26, .1, .12);
    mesh(round, matte(tone.back), side * .03, -.02, -.06, .065, .13, .15, wing);
    for (let i = 0; i < 5; i++) mesh(feather, matte(tone.wing[i % 2]), side * (.045 + .005 * i), .02 - .045 * i, -.04 - .012 * i, .15, .16, .36 - .03 * i, wing).rotation.set(-.12 - .05 * i, side * .1, side * 1.25, 'ZYX');
    return wing;
  });
  const neck = addGroup(THREE, body, 'Chicken neck', 0, .18, .27);
  mesh(kit.chickenNeck ??= new THREE.CylinderGeometry(.085, .16, .36, 9), matte(tone.cape[1]), 0, .13, 0, 1, 1, 1, neck);
  // The cape: two rows of long pointed feathers round the neck.
  for (let i = 0; i < 16; i++) {
    const low = i % 2, a = i / 16 * Math.PI * 2, r = low ? .075 : .05;
    mesh(feather, matte(tone.cape[(i >> 1) % 2]), Math.sin(a) * r, low ? .21 : .33, Math.cos(a) * r, .12, .12, low ? .29 : .22, neck).rotation.set(-1.14 - (low ? 0 : .12), a + Math.PI, 0, 'YXZ');
  }
  const head = addGroup(THREE, neck, 'Chicken head', 0, .37, .025);
  mesh(round, matte(tone.cape[0]), 0, 0, -.01, .125, .13, .14, head);
  mesh(round, red, 0, -.01, .05, .108, .09, .088, head);
  const comb = new THREE.Shape([[-.13, 0], [-.19, .1], [-.1, .09], [-.09, .2], [-.02, .12], [.02, .23], [.07, .12], [.13, .17], [.14, .03], [.1, 0]].map(p => new THREE.Vector2(...p)));
  mesh(new THREE.ExtrudeGeometry(comb, { depth: .035, bevelEnabled: false }), red, .0175, .085, 0, 1, hen ? .5 : .92, hen ? .8 : 1, head).rotation.y = -Math.PI / 2;
  for (const side of [-1, 1]) {
    mesh(round, red, side * .035, -.14, .09, .03, hen ? .045 : .075, .034, head);
    mesh(round, matte(0xfff2e2), side * .108, -.035, .005, .018, .032, .026, head);
  }
  const bill = kit.chickenBill ??= new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5);
  const upper = addGroup(THREE, head, 'Beak', 0, -.005, .11);
  mesh(bill, yellow, 0, 0, 0, .042, .038, .13, upper).rotation.x = .16;
  const lower = addGroup(THREE, head, 'Lower beak', 0, -.032, .11);
  mesh(bill, matte(0xd8943a), 0, 0, 0, .032, .02, .1, lower);
  const blink = addEyes(kit, THREE, head, { x: .088, y: .032, z: .075, size: .032, ring: 0xf0a848 });
  const legs = [-1, 1].map(side => {
    const leg = addGroup(THREE, model, 'Chicken leg', side * .12, .34, .02);
    mesh(round, matte(hen ? tone.back : tone.belly), 0, .03, 0, .095, .13, .11, leg);
    mesh(kit.birdShank ??= new THREE.CylinderGeometry(.75, 1, 1, 6), yellow, 0, -.17, 0, .024, .3, .024, leg);
    if (!hen) mesh(bill, yellow, 0, -.2, -.015, .016, .016, .06, leg).rotation.y = Math.PI;
    addFoot(kit, THREE, yellow, leg, -.33, .15);
    return leg;
  });
  const react = createTapper(2.2);
  let step = 0, bob = 0, call = 0, time = 0;
  return {
    object, model, head,
    hit: createHitBox(THREE, object, { y: .7 * size, radius: .75 * size }),
    get busy() { return react.tap.active; },
    onTap() { react.tap.trigger(); sound(tapSound); },
    react() { react.tap.trigger(); },
    reset() { step = bob = call = time = 0; react.reset(); },
    pose(dt, { walk = 0, crow = 0, laugh = 0, proud = 0, peck = 0, look = 0, tilt = 0, flap = 0 } = {}) {
      react.update(dt);
      const r = react.value;
      time += dt;
      step += dt * 9 * walk;
      bob += dt * 8;
      call += dt * 14;
      const happy = Math.max(laugh, r * .6), breath = .012 * Math.sin(time * 2.1);
      body.rotation.set(-.2 * crow - .15 * proud + .62 * peck + .08 * happy * Math.sin(bob), 0, .06 * walk * Math.sin(step));
      body.position.y = .55 + .04 * happy * Math.abs(Math.sin(bob)) + .02 * walk * Math.abs(Math.sin(step));
      body.scale.set(1 + breath, 1 + breath, 1);
      neck.rotation.set(-.42 * crow + 1.15 * peck - .1 * happy * Math.sin(bob), .7 * look, 0);
      // A hen's head stays put and then darts forward with each step.
      neck.position.z = .27 + .035 * walk * Math.sin(step * 2);
      head.rotation.set(-.4 * crow + .15 * peck, .25 * look, .15 * happy * Math.sin(bob * .5) + .5 * tilt);
      const say = Math.max(crow, happy * (.5 + .5 * Math.sin(call)));
      lower.rotation.x = .5 * say;
      upper.rotation.x = -.12 * say;
      tail.rotation.set(-.12 * proud + .1 * happy * Math.sin(bob) + .05 * Math.sin(time * 1.3), .12 * walk * Math.sin(step) + .05 * Math.sin(time * .9), 0);
      const beat = .6 * crow + .5 * r + .8 * flap;
      wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * beat * (.62 + .38 * Math.sin(bob * 1.2)); });
      legs.forEach((leg, i) => { leg.rotation.x = .5 * walk * Math.sin(step + i * Math.PI); });
      blink(blinking(time));
    },
  };
}

/** A turkey: bronze feathers in scales, a bare blue neck with red wattles, and a tail that fans out (`puff`). */
export function createTurkey(THREE, scene, kit, x, z, yaw, sound, { parent = scene } = {}) {
  const { mesh, matte, round } = kit;
  const object = addGroup(THREE, parent, 'Turkey', x, 0, z, yaw);
  const model = addGroup(THREE, object, 'Turkey model');
  model.scale.setScalar(1.5);
  const skin = kit.birdSkin ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), feather = kit.feather ??= featherGeometry(THREE);
  const body = addGroup(THREE, model, 'Turkey body', 0, .62, 0);
  mesh(loftGeometry(THREE, TURKEY_BODY, 14, (k, up, speck) => speckled(blend(0x3a2a24, 0x7a5236, (up + .5) / 1.1), speck, .3)), skin, 0, 0, 0, 1, 1, 1, body);
  // Breast and back in scales: bronze feathers with a pale edge, row over row.
  const bronze = [0x6a4630, 0x8a5c38, 0x54382a, 0xa8764a].map(matte);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) {
    const a = Math.PI / 2 + (i - 2 + (row % 2) * .5) * .62, [px, py, pz] = skinPoint(TURKEY_BODY, .3 - row * .17, a, .97);
    mesh(feather, bronze[(i + row * 3) % 4], px, py, pz, .24, .24, .26, body).rotation.set(.14, 0, a - Math.PI / 2, 'ZYX');
  }
  const fan = addGroup(THREE, body, 'Turkey fan', 0, .1, -.34);
  const plume = new THREE.Shape();
  plume.moveTo(-.033, 0); plume.lineTo(-.073, .43); plume.quadraticCurveTo(-.1, .65, 0, .7); plume.quadraticCurveTo(.1, .65, .073, .43); plume.lineTo(.033, 0); plume.closePath();
  const blade = new THREE.ExtrudeGeometry(plume, { depth: .018, bevelEnabled: true, bevelSize: .004, bevelThickness: .004, bevelSegments: 1, curveSegments: 5 });
  // Each tail feather is banded: bronze, a dark bar and a cream tip.
  const paint = (colors, size) => {
    const geometry = blade.clone().scale(size, size, 1), p = geometry.getAttribute('position'), c = new THREE.Color(), out = [];
    for (let v = 0; v < p.count; v++) { const k = p.getY(v) / (.7 * size); c.set(k > .9 ? colors[2] : k > .74 ? colors[1] : blend(colors[0], colors[1], (k < .3 ? .5 : 0))); out.push(c.r, c.g, c.b); }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(out, 3));
    return geometry;
  };
  const shapes = [paint([0x5a3e2a, 0x2c201b, 0xefdcb4], 1), paint([0x8a6440, 0x33251e, 0xf4e6c6], .97)], shorter = paint([0x9c6c3e, 0x4a3324, 0xd8a25a], .6);
  const plumes = [];
  for (let i = 0; i < 20; i++) {
    const front = i >= 11, count = front ? 9 : 11, n = front ? i - 11 : i, a = (n - (count - 1) / 2) * 2.5 / (count - 1);
    // Staggered in depth, so their faces stay apart even when the fan folds.
    const part = addGroup(THREE, fan, 'Fan feather', 0, 0, (n - (count - 1) / 2) * .02 + (front ? .13 : 0));
    part.rotation.z = a * .4;
    mesh(front ? shorter : shapes[n % 2], skin, 0, 0, 0, 1, 1, 1, part);
    plumes.push({ part, a });
  }
  blade.dispose();
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, body, 'Turkey wing', side * .36, .1, .1);
    mesh(round, bronze[0], side * .02, 0, -.05, .07, .17, .2, wing);
    for (let i = 0; i < 6; i++) mesh(feather, i % 2 ? matte(0xd8c4a0) : bronze[2], side * (.03 + .006 * i), .05 - .055 * i, -.06, .15, .16, .46 - .03 * i, wing).rotation.set(-.2 - .06 * i, side * .08, side * 1.3, 'ZYX');
    return wing;
  });
  const neck = addGroup(THREE, body, 'Turkey neck', 0, .22, .36);
  mesh(kit.turkeyNeck ??= new THREE.CylinderGeometry(.06, .13, .44, 8), matte(0x86a0cc), 0, .17, 0, 1, 1, 1, neck);
  for (let i = 0; i < 7; i++) { const a = i * 2.4; mesh(round, matte(0xc9493e), Math.sin(a) * (.095 - i * .006), .03 + i * .03, Math.cos(a) * (.095 - i * .006), .032, .03, .03, neck); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; mesh(feather, bronze[i % 4], Math.sin(a) * .1, .06, Math.cos(a) * .1, .16, .14, .22, neck).rotation.set(-1, a + Math.PI, 0, 'YXZ'); }
  const head = addGroup(THREE, neck, 'Turkey head', 0, .41, .03);
  mesh(round, matte(0x9ab4de), 0, 0, 0, .1, .1, .125, head);
  mesh(round, matte(0x7f99c8), 0, .05, -.02, .07, .06, .08, head);
  const wattle = addGroup(THREE, head, 'Wattle', 0, -.07, .07);
  for (const side of [-1, 1]) mesh(round, matte(0xd8342a), side * .025, -.07, 0, .035, .1, .04, wattle);
  const snood = addGroup(THREE, head, 'Snood', .02, .035, .12);
  mesh(round, matte(0xe0463a), .025, -.045, .035, .022, .075, .024, snood);
  const bill = kit.chickenBill ??= new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5), horn = matte(0xe8c070);
  mesh(bill, horn, 0, .005, .1, .034, .03, .12, head).rotation.x = .2;
  const lower = addGroup(THREE, head, 'Lower beak', 0, -.022, .1);
  mesh(bill, matte(0xcda257), 0, 0, 0, .026, .017, .09, lower);
  const blink = addEyes(kit, THREE, head, { x: .07, y: .022, z: .07, size: .03, ring: 0xbccdec });
  for (const side of [-1, 1]) {
    const leg = addGroup(THREE, model, 'Turkey leg', side * .15, .34, .02), pink = matte(0xd89a78);
    mesh(round, bronze[2], 0, .06, 0, .13, .16, .14, leg);
    mesh(kit.birdShank ??= new THREE.CylinderGeometry(.75, 1, 1, 6), pink, 0, -.17, 0, .032, .32, .032, leg);
    addFoot(kit, THREE, pink, leg, -.34, .2);
  }
  const react = createTapper(2.3);
  let bob = 0, time = 0;
  return {
    object, model,
    hit: createHitBox(THREE, object, { y: .9, radius: 1 }),
    get busy() { return react.tap.active; },
    onTap() { react.tap.trigger(); sound('gobble'); },
    reset() { bob = time = 0; react.reset(); },
    pose(dt, { puff = 0, laugh = 0, look = 0, tilt = 0 } = {}) {
      react.update(dt);
      bob += dt * 8;
      time += dt;
      const open = Math.max(puff, react.value), breath = .01 * Math.sin(time * 1.7), jolly = Math.max(laugh, react.value);
      fan.rotation.x = -.5 + .5 * open;
      for (const { part, a } of plumes) part.rotation.z = a * (.3 + .7 * open) + .02 * open * Math.sin(time * 9 + a * 5);
      body.scale.setScalar(1 + .1 * open + breath);
      body.rotation.x = .08 * laugh * Math.sin(bob) - .06 * open;
      wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * (.3 * open + .06 * jolly * Math.sin(bob)); });
      neck.rotation.set(-.25 * open + .15 * laugh * Math.sin(bob), .6 * look, 0);
      head.rotation.set(0, .3 * look, .5 * tilt);
      wattle.rotation.z = .3 * jolly * Math.sin(bob) + .05 * Math.sin(time * 1.6);
      snood.rotation.z = .4 * jolly * Math.sin(bob + 1) + .08 * Math.sin(time * 1.6);
      lower.rotation.x = .5 * jolly * (.5 + .5 * Math.sin(bob * 1.7));
      blink(blinking(time + 1.7));
    },
  };
}
