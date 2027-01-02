import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span } from '../../core/story-timeline.js';
import { landHeight as riverY, WATER } from './highlands.js';

// The small neighbours of the river. Each one is a tap target with a little scene of its own:
// butterflies over their flowers, a crab that juggles, a kingfisher that dives, a frog that hops.
const clamp01 = v => Math.max(0, Math.min(1, v));

export function createButterflyFlowers({ THREE, scene, kit, sound }, x, z, y = riverY(x, z)) {
  const { mesh, round, facet, box, matte } = kit, flowers = addGroup(THREE, scene, 'Butterfly flowers', x, y, z), flutter = createActionClock(2.4);
  const greens = [0x58894e, 0x6c9b55].map(matte), petals = [0xf6d163, 0xe78a9c, 0xb49be0, 0xfff3d6].map(matte), pollen = matte(0xd9843b);
  for (let i = 0; i < 9; i++) {
    const r = .12 + .46 * Math.sqrt(i / 9), fx = Math.cos(i * 2.4) * r, fz = Math.sin(i * 2.4) * r * .8, h = .34 + i % 3 * .12;
    mesh(box, greens[i % 2], fx, h / 2, fz, .022, h, .022, flowers); mesh(facet, greens[(i + 1) % 2], fx + .07, h * .5, fz, .11, .03, .045, flowers).rotation.z = .3;
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * .4; mesh(round, petals[i % 4], fx + .075 * Math.cos(a), h, fz + .075 * Math.sin(a), .058, .024, .05, flowers); }
    mesh(round, pollen, fx, h + .02, fz, .05, .036, .05, flowers);
  }
  const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .03, .2, 0, .15, .17, 0, .01, 0, 0, .03, .17, 0, .01, 0, 0, -.02, 0, 0, .0, .15, 0, -.01, .1, 0, -.14, 0, 0, 0, .1, 0, -.14, 0, 0, -.06], 3)); shape.computeVertexNormals();
  const insects = [0xffb52e, 0xc98be0, 0xff8f7a].map((color, i) => {
    const insect = addGroup(THREE, flowers, 'Flower butterfly'), skin = new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide }); mesh(round, matte(0x5d473c), 0, 0, 0, .018, .018, .08, insect);
    const wings = [1, -1].map(side => { const wing = addGroup(THREE, insect, 'Butterfly wing'); wing.scale.x = side; mesh(shape, skin, 0, 0, 0, 1, 1, 1, wing); return wing; });
    return { insect, wings, i };
  });
  let time = 0;
  return { target: { id: 'butterfly-flowers', object: flowers, hit: createHitBox(THREE, flowers, { radius: .75, y: .45 }), onTap() { if (!flutter.active) flutter.start(); sound('flutter'); } },
    update(dt) {
      time += dt; const at = flutter.update(dt), up = hold(at, [0, 1.5], .7), round = smooth(span(at, [0, 2.4])) * Math.PI * 2;
      for (const { insect, wings, i } of insects) {
        const a = i * 2.09 + time * .6 + round, r = .4 + .4 * up;
        insect.position.set(Math.cos(a) * r, .62 + i * .12 + .07 * Math.sin(time * 2.1 + i) + .55 * up, Math.sin(a) * r * .75); insect.rotation.y = -a;
        for (const [k, wing] of wings.entries()) wing.rotation.z = (k ? -1 : 1) * (.45 + .55 * Math.sin(time * 9 + i));
      }
    }, reset() { time = 0; flutter.reset(); } };
}

export function createCrab({ THREE, scene, kit, sound }, x, z, yaw = 0, size = 1.7) {
  const { mesh, round, box, facet, matte } = kit, crab = addGroup(THREE, scene, 'Pebble-juggling crab', x, riverY(x, z), z, yaw), juggle = createActionClock(2.3); crab.scale.setScalar(size);
  const shell = matte(0xd4603f), pale = matte(0xf0a06a), dark = matte(0x3a2c28), white = matte(0xfff6e4);
  mesh(round, shell, 0, .13, 0, .2, .105, .14, crab); mesh(round, pale, 0, .1, .05, .16, .07, .1, crab);
  for (const s of [-1, 1]) {
    mesh(box, shell, s * .06, .235, .07, .018, .07, .018, crab); mesh(round, white, s * .062, .28, .08, .036, .038, .032, crab); mesh(round, dark, s * .062, .282, .105, .02, .022, .014, crab);
    for (let leg = 0; leg < 3; leg++) { mesh(box, shell, s * .215, .1, -.07 + leg * .06, .12, .026, .03, crab).rotation.z = s * .5; mesh(box, pale, s * .285, .045, -.07 + leg * .06, .024, .11, .026, crab).rotation.z = s * .2; }
  }
  mesh(round, dark, 0, .135, .146, .03, .01, .01, crab);
  const claws = [-1, 1].map(s => { const claw = addGroup(THREE, crab, 'Crab claw', s * .17, .15, .1); mesh(round, shell, s * .05, 0, .04, .07, .05, .06, claw); mesh(facet, pale, s * .07, .025, .12, .035, .035, .08, claw); mesh(facet, shell, s * .115, 0, .11, .03, .035, .07, claw); return claw; });
  const stones = [0xd8b196, 0x9fb0b4, 0xf0d28c].map((color, i) => { const stone = mesh(facet, matte(color), -.115 + i * .1, .18, .2, .05, .043, .046, crab); stone.name = 'Juggling pebble'; return stone; });
  let time = 0;
  return { target: { id: 'juggling-crab', object: crab, hit: createHitBox(THREE, crab, { radius: .36, y: .2 }), onTap() { if (!juggle.active) juggle.start(); sound('pebbles'); } },
    update(dt) {
      time += dt; const at = juggle.update(dt);
      stones.forEach((stone, i) => { const lift = hold(at, [i * .18, 1.5 + i * .12], .4), phase = Math.max(0, at) * 6.4 - i * 2.1; stone.position.set(-.115 + i * .1 + .17 * lift * Math.sin(phase), .18 + (.16 + .36 * Math.abs(Math.sin(phase))) * lift, .2 + .05 * lift); });
      claws.forEach((claw, i) => { claw.rotation.z = (i ? 1 : -1) * (.45 * hold(at, [0, 1.6], .5) * Math.sin(Math.max(0, at) * 6.4 + i * Math.PI) + .05 * Math.sin(time * 1.4 + i)); });
      crab.position.x = x + .1 * Math.sin(time * .5); crab.rotation.z = .03 * Math.sin(time * 2.2);
    }, reset() { time = 0; juggle.reset(); } };
}

export function createKingfisher({ THREE, scene, kit, sound }, x, z, yaw = -1.1, size = 1.75) {
  const { mesh, round, facet, box, matte } = kit, ground = riverY(x, z), perch = addGroup(THREE, scene, 'Kingfisher branch', x, ground, z), dive = createActionClock(3.2), bark = matte(0x7f5a40);
  mesh(new THREE.CylinderGeometry(.06, .1, 1.5, 7), bark, .1, .68, 0, 1, 1, 1, perch).rotation.z = .16; mesh(new THREE.CylinderGeometry(.035, .055, .95, 6), matte(0x946c4c), -.33, 1.3, 0, 1, 1, 1, perch).rotation.z = 1.35; for (const [a, b] of [[-.62, 1.28], [.02, 1.45]]) mesh(facet, matte(0x7ea857), a, b + .06, .05, .14, .04, .08, perch);
  const home = [-.42, 1.4, 0], bird = addGroup(THREE, perch, 'Kingfisher', ...home, yaw); bird.scale.setScalar(size);
  const blue = matte(0x1f86b4), light = matte(0x58bcd4), orange = matte(0xf08a3c), white = matte(0xfff4e0), dark = matte(0x2b2a33);
  mesh(round, blue, 0, .12, -.02, .1, .135, .13, bird); mesh(round, orange, 0, .11, .05, .085, .115, .085, bird); mesh(round, blue, 0, .27, .05, .1, .09, .1, bird); mesh(round, white, 0, .215, .1, .06, .035, .045, bird);
  mesh(new THREE.ConeGeometry(.032, .25, 6), dark, 0, .262, .25, 1, 1, 1, bird).rotation.x = Math.PI / 2; for (let i = 0; i < 3; i++) mesh(facet, light, 0, .355 - i * .028, .02 - i * .05, .022, .045, .05, bird).rotation.x = -.6; mesh(facet, light, 0, .05, -.17, .045, .025, .1, bird);
  for (const s of [-1, 1]) { mesh(round, orange, s * .078, .255, .085, .03, .024, .035, bird); mesh(round, white, s * .074, .29, .105, .028, .03, .026, bird); mesh(round, dark, s * .084, .292, .118, .019, .022, .018, bird); mesh(box, orange, s * .035, .0, .03, .014, .05, .014, bird); }
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, bird, 'Kingfisher wing', s * .085, .17, -.01); mesh(round, light, s * .012, -.05, -.05, .024, .085, .115, wing); mesh(facet, blue, s * .02, -.08, -.13, .018, .045, .09, wing); return wing; });
  const reed = addGroup(THREE, bird, 'Kingfisher’s mistaken catch', 0, .25, .36); mesh(box, matte(0x6c9b55), 0, 0, 0, .3, .025, .03, reed); mesh(facet, matte(0x8fbf62), .17, 0, 0, .09, .03, .05, reed); reed.visible = false;
  const ring = mesh(new THREE.TorusGeometry(1, .05, 4, 22).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xeaf8f2, transparent: true, opacity: .7, depthWrite: false }), x - 1.9, WATER + .02, z + .5, .01, 1, .01, scene); ring.name = 'Kingfisher splash';
  let time = 0;
  return { target: { id: 'kingfisher', object: perch, hit: createHitBox(THREE, perch, { radius: .62, y: 1.45 }), onTap() { if (!dive.active) dive.start(); sound('kingfisher'); } }, dive,
    update(dt) {
      time += dt; const at = dive.update(dt), out = smooth(span(at, [.15, .95])), back = smooth(span(at, [1.15, 2.3])), away = at < 0 ? 0 : out - back, fly = hold(at, [.1, 2.1], .5);
      bird.position.set(home[0] + (-1.5) * away, home[1] + (WATER + .1 - ground - home[1]) * away ** 1.6 + .25 * Math.sin(Math.PI * clamp01(back)) * (at > 1.1), home[2] + .5 * away);
      bird.rotation.set(.75 * Math.sin(Math.PI * clamp01(span(at, [.1, 1.15]))) * (at >= 0), yaw, .05 * Math.sin(time * 1.1)); wings.forEach((wing, i) => { wing.rotation.z = (i ? 1 : -1) * fly * (1.1 + .55 * Math.sin(time * 8.5)); });
      reed.visible = at > 1.05 && at < 3.1; const spread = clamp01(span(at, [.95, 1.9])); ring.visible = spread > 0 && spread < 1; ring.scale.set(.1 + .6 * spread, 1, .1 + .6 * spread);
    }, reset() { time = 0; dive.reset(); } };
}

/** A frog on its stone; a hop goes to the lily leaf and back. */
export function createFrog({ THREE, scene, kit, sound }, [x, z], [lx, lz], size = 1.5) {
  const { mesh, round, matte } = kit, y = riverY(x, z), place = addGroup(THREE, scene, 'Frog’s river stone', x, y, z), hop = createActionClock(3.9);
  mesh(new THREE.IcosahedronGeometry(1, 0), matte(0x8d928a), 0, .02, 0, .42, .17, .34, place); mesh(new THREE.IcosahedronGeometry(1, 0), matte(0x7b9a5c), -.1, .1, -.05, .25, .1, .2, place);
  const yaw = Math.atan2(lx - x, lz - z), frog = addGroup(THREE, scene, 'Frog', x, y + .17, z, yaw), body = addGroup(THREE, frog, 'Frog body'), green = matte(0x6fb04a), pale = matte(0xe6ecae), dark = matte(0x22312c); frog.scale.setScalar(size);
  mesh(round, green, 0, .1, 0, .13, .095, .16, body).rotation.x = -.3; mesh(round, pale, 0, .085, .06, .1, .075, .1, body); mesh(round, green, 0, .15, .1, .115, .07, .09, body); mesh(round, dark, 0, .137, .184, .07, .007, .012, body);
  for (const s of [-1, 1]) { mesh(round, green, s * .065, .215, .1, .044, .046, .044, body); mesh(round, matte(0xfff3b8), s * .072, .222, .125, .032, .034, .026, body); mesh(round, dark, s * .075, .224, .146, .018, .024, .012, body); mesh(round, matte(0x5c9a3e), s * .13, .06, -.06, .05, .055, .1, body); mesh(round, pale, s * .09, .018, .12, .035, .016, .05, body); mesh(round, pale, s * .16, .016, .02, .05, .014, .07, body); }
  const leaf = addGroup(THREE, scene, 'Lily leaf', lx, WATER + .03, lz); mesh(new THREE.CylinderGeometry(.5, .46, .035, 12, 1, false, .3, 5.7), matte(0x5d9a4c), 0, 0, 0, 1, 1, 1, leaf); mesh(new THREE.CylinderGeometry(.4, .4, .01, 12, 1, false, .36, 5.55), matte(0x78b45c), 0, .022, 0, 1, 1, 1, leaf);
  let time = 0;
  return { target: { id: 'frog-stone', object: place, hit: createHitBox(THREE, place, { radius: .55, y: .3 }), onTap() { if (!hop.active) hop.start(); sound('frog'); } }, hop() { if (!hop.active) { hop.start(); sound('frog'); } },
    update(dt) {
      time += dt; const at = hop.update(dt), a = clamp01(span(at, [.2, .85])), b = clamp01(span(at, [2.1, 2.8])), on = smooth(a) - smooth(b), air = Math.sin(Math.PI * a) + Math.sin(Math.PI * b), squat = hold(at, [0, .2], .18) + hold(at, [1.9, 2.1], .18);
      frog.position.set(x + (lx - x) * on, y + .17 + (WATER + .06 - y - .17) * on + .75 * air, z + (lz - z) * on); frog.rotation.y = yaw + Math.PI * smooth(span(at, [1.1, 1.8])) - Math.PI * smooth(span(at, [2.85, 3.85]));
      body.scale.set(1, 1 - .18 * squat + .025 * Math.sin(time * 3), 1 + .2 * air); leaf.position.y = WATER + .03 - .05 * hold(at, [.85, 2.1], .25); leaf.rotation.z = .1 * hold(at, [.85, 2.1], .3) * Math.sin(time * 5) + .015 * Math.sin(time);
    }, reset() { time = 0; hop.reset(); } };
}
