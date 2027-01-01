import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createActionClock, hold, smooth } from '../../core/story-timeline.js';
import { hash2 } from '../../core/terrain.js';
import { loftGeometry } from './bird-shapes.js';
import { leafShape } from './leaves.js';

// The small life of a spring day (scenes 8 to 10): lambs, a rabbit, a robin's nest, a
// butterfly, bees and falling petals. The living ones look after their own idle movement and
// their tap: { object, start, active, update(dt), reset }.

/** An animal's clockwork: `show(time, tap seconds or -1)` runs every frame. */
function lively(object, seconds, show) {
  const tap = createActionClock(seconds);
  let time = 0;
  show(0, -1);
  return { object, start: tap.start, get active() { return tap.active; },
    reset() { time = 0; tap.reset(); show(0, -1); },
    update(dt) { time += dt; show(time, tap.update(dt)); } };
}
const skinOf = (THREE, kit) => kit.birdSkin ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

const SHEEP_HEAD = [[-.14, .05, .05, .01], [-.07, .1, .11, .02], [.03, .095, .105, .01], [.13, .07, .075, -.025], [.2, .052, .05, -.04], [.235, .02, .02, -.04]];
/** A woolly lamb, or its mother (`size` about 1.6); a tap makes it skip. */
export function createLamb(THREE, parent, kit, { name = 'Lamb', x, z, yaw = 0, size = 1, phase = 0 }) {
  const { mesh, matte, round } = kit, object = addGroup(THREE, parent, name, x, 0, z, yaw), model = addGroup(THREE, object, `${name} model`);
  model.scale.setScalar(size);
  const body = addGroup(THREE, model, `${name} body`, 0, .5, 0), lump = leafShape(THREE, kit, 'lump'), fleece = createPainter(THREE), tones = [0xfdf9ee, 0xf6efdf, 0xfffdf6, 0xefe6d2];
  const dark = matte(0x5a4844), hoof = matte(0x342a2a), limb = kit.sheepLimb ??= new THREE.CylinderGeometry(1, .75, 1, 7);
  fleece.add(lump, tones[1], { scale: [.21, .2, .32] });
  for (let i = 0; i < 24; i++) {
    const a = i * 2.39996, k = 1 - 2 * (i + .5) / 24, r = Math.sqrt(1 - k * k);
    fleece.add(lump, tones[i % 4], { at: [Math.cos(a) * r * .2, .02 + Math.sin(a) * r * .18, k * .3], turn: [a, i, 0], scale: [.12, .11, .12] });
  }
  fleece.mesh(`${name} wool`, body, { flatShading: true });
  const head = addGroup(THREE, body, `${name} head`, 0, .2, .33);
  mesh(kit.sheepHead ??= loftGeometry(THREE, SHEEP_HEAD, 10, (k, up) => (k > .8 ? 0x7a625a : up > .4 ? 0x6a5650 : 0x5a4844)), skinOf(THREE, kit), 0, 0, 0, 1, 1, 1, head);
  const curls = createPainter(THREE);
  for (const [cx, cy, cz] of [[0, .11, -.03], [-.06, .09, -.06], [.06, .09, -.06], [0, .1, -.1]]) curls.add(lump, tones[2], { at: [cx, cy, cz], scale: [.06, .05, .06] });
  curls.mesh(`${name} curls`, head, { flatShading: true });
  for (const side of [-1, 1]) {
    mesh(round, matte(0xffffff), side * .077, .035, .08, .022, .027, .02, head);
    mesh(round, hoof, side * .088, .035, .09, .014, .019, .014, head);
    mesh(round, hoof, side * .022, -.03, .225, .009, .007, .006, head);
  }
  const ears = [-1, 1].map(side => {
    const ear = addGroup(THREE, head, `${name} ear`, side * .085, .06, -.04);
    mesh(round, dark, side * .06, -.01, 0, .07, .022, .035, ear);
    mesh(round, matte(0xd89a94), side * .06, -.006, .012, .05, .014, .026, ear);
    return { ear, side };
  });
  const tail = addGroup(THREE, body, `${name} tail`, 0, .08, -.34);
  mesh(lump, matte(tones[1]), 0, -.06, -.02, .05, .1, .05, tail);
  const legs = [[-.1, .2], [.1, .2], [-.1, -.2], [.1, -.2]].map(([lx, lz], i) => {
    const leg = addGroup(THREE, body, `${name} leg`, lx, -.12, lz);
    mesh(limb, dark, 0, -.16, 0, .035, .32, .035, leg);
    mesh(limb, hoof, 0, -.35, .006, .042, .06, .046, leg);
    return { leg, i };
  });
  return lively(object, 2.4, (time, tap) => {
    const k = tap < 0 ? 0 : hold(tap, [0, 1.9], .35), s = Math.max(0, tap), t = time + phase;
    // Grazing, with a look up every few seconds.
    const graze = (1 - k) * smooth((Math.sin(t * .55) + .15) / .5);
    body.position.y = .5 + .26 * k * Math.abs(Math.sin(s * Math.PI * 1.25));
    body.rotation.x = -.1 * k * Math.sin(s * Math.PI * 2.5);
    head.position.y = .2 - .13 * graze;
    head.rotation.set(.75 * graze + .05 * Math.sin(t * 5) * graze - .15 * k, .35 * Math.sin(t * .4) * (1 - graze), 0);
    tail.rotation.z = (.15 + .5 * k) * Math.sin(t * 6);
    for (const { ear, side } of ears) ear.rotation.z = side * (-.25 + .35 * Math.max(0, Math.sin(t * 1.3 + side)) ** 6);
    for (const { leg, i } of legs) leg.rotation.x = .5 * k * Math.sin(s * Math.PI * 2.5 + (i > 1 ? Math.PI : 0));
  });
}

const RABBIT = [[-.26, .05, .05, -.02], [-.2, .13, .14, 0], [-.06, .155, .17, .03], [.08, .125, .14, .02], [.18, .07, .08, .05]];
const RABBIT_HEAD = [[-.1, .05, .05, 0], [-.05, .085, .09, .01], [.03, .08, .08, 0], [.09, .05, .045, -.02], [.115, .015, .015, -.02]];
/** A brown rabbit that sits up and twitches its nose; a tap sends it bounding round in a little circle. */
export function createRabbit(THREE, parent, kit, { x, z, yaw = 0 }) {
  const { mesh, matte, round } = kit, object = addGroup(THREE, parent, 'Rabbit', x, 0, z, yaw), body = addGroup(THREE, object, 'Rabbit body');
  const fur = (k, up, speck) => (up < -.45 ? 0xf0e4d0 : speck < .4 ? 0x9a7656 : 0xa98462), brown = matte(0xa17d5c), cream = matte(0xf6ecdc), ink = matte(0x241e20), skin = skinOf(THREE, kit);
  const trunk = addGroup(THREE, body, 'Rabbit trunk', 0, .18, 0);
  mesh(loftGeometry(THREE, RABBIT, 11, fur), skin, 0, 0, 0, 1, 1, 1, trunk);
  mesh(leafShape(THREE, kit, 'lump'), cream, 0, .03, -.27, .065, .065, .065, trunk);
  for (const side of [-1, 1]) {
    mesh(round, brown, side * .11, -.04, -.08, .06, .11, .13, trunk);
    mesh(round, cream, side * .11, -.155, -.02, .038, .026, .1, trunk);
    mesh(round, brown, side * .05, -.1, .14, .032, .1, .036, trunk);
    mesh(round, cream, side * .05, -.16, .165, .034, .022, .05, trunk);
  }
  const head = addGroup(THREE, trunk, 'Rabbit head', 0, .17, .17);
  mesh(loftGeometry(THREE, RABBIT_HEAD, 11, fur), skin, 0, 0, 0, 1, 1, 1, head);
  for (const side of [-1, 1]) {
    mesh(round, ink, side * .07, .02, .035, .016, .021, .018, head);
    mesh(round, matte(0xffffff), side * .077, .028, .046, .005, .006, .005, head);
    mesh(round, cream, side * .024, -.035, .09, .028, .022, .022, head);
  }
  const nose = mesh(round, matte(0xe08a98), 0, -.012, .118, .013, .01, .009, head);
  nose.name = 'Rabbit nose';
  const ears = [-1, 1].map(side => {
    const ear = addGroup(THREE, head, 'Rabbit ear', side * .035, .075, -.04);
    mesh(round, brown, 0, .12, 0, .034, .14, .018, ear);
    mesh(round, matte(0xe8b4a8), 0, .12, .01, .02, .11, .013, ear);
    return { ear, side };
  });
  return lively(object, 2.8, (time, tap) => {
    const k = tap < 0 ? 0 : hold(tap, [0, 2.3], .4), s = Math.max(0, tap), go = smooth(s / 2.5) * Math.PI * 2;
    const up = (1 - k) * smooth((Math.sin(time * .5 - 1) - .2) / .5), hop = Math.abs(Math.sin(s * Math.PI * 1.6)) * k;
    body.position.set(tap < 0 ? 0 : .42 * (Math.cos(go) - 1), .22 * hop, tap < 0 ? 0 : .42 * Math.sin(go));
    body.rotation.y = tap < 0 ? 0 : -go;
    trunk.rotation.x = -.5 * up - .22 * k * Math.cos(s * Math.PI * 3.2);
    trunk.position.y = .18 + .05 * up;
    head.rotation.set(.45 * up + .06 * Math.sin(time * 1.3), .4 * Math.sin(time * .6) * (1 - k), 0);
    nose.position.y = -.012 + .005 * Math.sin(time * 14);
    for (const { ear, side } of ears) ear.rotation.set(-.25 - .5 * k, 0, side * (-.14 - .2 * Math.max(0, Math.sin(time * 1.1 + side * .7)) ** 6));
  });
}

/** A robin's nest with three hungry chicks, on an old stump; a tap makes them call with open beaks. */
export function createNest(THREE, parent, kit, { x, z, yaw = 0 }) {
  const { mesh, matte, round } = kit, object = addGroup(THREE, parent, 'Bird nest', x, 0, z, yaw), stump = createPainter(THREE), lump = leafShape(THREE, kit, 'lump');
  const log = new THREE.CylinderGeometry(.24, .31, 1, 9);
  stump.add(log, (px, py) => (py > .49 ? 0xd8b888 : 0x7e6248), { at: [0, .5, 0] });
  for (let i = 0; i < 5; i++) stump.add(kit.trunk, 0x75593f, { at: [Math.cos(i * 1.3) * .32, .08, Math.sin(i * 1.3) * .32], turn: [0, -i * 1.3, 1.1], scale: [.07, .36, .07] });
  for (let i = 0; i < 4; i++) stump.add(lump, [0x7cb050, 0x8cc05c][i % 2], { at: [Math.cos(i * 2.1 + .6) * .25, .22 + i * .17, Math.sin(i * 2.1 + .6) * .25], scale: [.1, .09, .06], turn: [-i * 2.1, 0, 0] });
  // Twigs laid round and round, with moss and a feather in the cup.
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996, row = (i % 4) / 3, r = .2 + .05 * row;
    stump.add(kit.box, [0x8a6a46, 0xa88858, 0x74573a, 0xc0a070][i % 4], { at: [Math.cos(a) * r, 1.03 + .14 * row, Math.sin(a) * r], turn: [-a + .3 * (hash2(i, 2) - .5), 0, .3 * (hash2(i, 5) - .5)], scale: [.022, .022, .26] });
  }
  stump.add(round, 0x6a5238, { at: [0, 1.05, 0], scale: [.2, .06, .2] });
  stump.mesh('Nest and stump', object, { flatShading: true });
  const chicks = [[-.09, .05], [.09, .06], [0, -.08]].map(([cx, cz], i) => {
    const chick = addGroup(THREE, object, 'Nest chick', cx, 1.12, cz, (i - 1) * -.5);
    mesh(lump, matte([0xb09078, 0xa0826a, 0xbc9c84][i]), 0, .02, 0, .07, .075, .07, chick);
    const head = addGroup(THREE, chick, 'Chick head', 0, .1, .02);
    mesh(round, matte(0xa88a72), 0, .02, 0, .052, .05, .05, head);
    for (const side of [-1, 1]) { mesh(round, matte(0x241e20), side * .038, .03, .028, .01, .011, .009, head); mesh(kit.box, matte(0xc8b09a), side * .015, .075, -.01, .006, .04, .006, head).rotation.z = side * -.4; }
    const beak = [-1, 1].map(side => {
      const half = addGroup(THREE, head, 'Chick beak', 0, .012, .04);
      mesh(kit.nestBeak ??= new THREE.ConeGeometry(1, 1, 4), matte(side > 0 ? 0xf6b83a : 0xf09a3a), 0, side * .004, .028, .03, .06, .012, half).rotation.x = Math.PI / 2;
      return { half, side };
    });
    return { chick, head, beak, i };
  });
  return lively(object, 2.6, (time, tap) => {
    const k = tap < 0 ? 0 : hold(tap, [0, 2.1], .35);
    for (const { chick, head, beak, i } of chicks) {
      const beg = Math.max(k, smooth((Math.sin(time * .7 + i * 1.9) - .5) / .35) * .7);
      chick.position.y = 1.12 + .05 * beg + .02 * beg * Math.sin(time * 6 + i * 2);
      head.rotation.set(-.55 * beg, .5 * Math.sin(time * .9 + i * 2) * (1 - beg), 0);
      for (const { half, side } of beak) half.rotation.x = -side * .42 * beg * (.6 + .4 * Math.sin(time * 6.5 + i));
    }
  });
}

/** A big butterfly over `flower` ([x, y, z]); a tap sends it dancing upward. */
export function createButterfly(THREE, parent, kit, flower) {
  const { mesh, matte, round } = kit, object = addGroup(THREE, parent, 'Butterfly', ...flower), ink = matte(0x33282c);
  mesh(round, ink, 0, 0, 0, .018, .018, .09, object);
  mesh(round, ink, 0, .006, .09, .02, .02, .022, object);
  for (const side of [-1, 1]) mesh(kit.box, ink, side * .025, .03, .13, .004, .004, .08, object).rotation.set(-.5, side * .4, 0);
  const petal = kit.flyWing ??= (() => {
    const shape = new THREE.Shape(), g = [];
    shape.moveTo(0, .02); shape.quadraticCurveTo(.1, .2, .2, .17); shape.quadraticCurveTo(.25, .06, .14, .0); shape.quadraticCurveTo(.2, -.06, .13, -.15); shape.quadraticCurveTo(.04, -.16, 0, -.02);
    g.push(new THREE.ShapeGeometry(shape, 5).rotateX(Math.PI / 2));
    return g[0];
  })();
  const skin = new THREE.MeshLambertMaterial({ color: 0xf59a34, side: THREE.DoubleSide }), gold = new THREE.MeshLambertMaterial({ color: 0xffd76a, side: THREE.DoubleSide });
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, object, 'Butterfly wing');
    mesh(petal, skin, 0, 0, 0, side, 1, 1, wing);
    mesh(petal, gold, side * .035, .003, .006, side * .62, 1, .62, wing);
    for (const [dx, dz] of [[.18, .14], [.13, -.11]]) mesh(round, ink, side * dx, .003, dz, .018, .004, .018, wing);
    return { wing, side };
  });
  return lively(object, 2.8, (time, tap) => {
    const k = tap < 0 ? 0 : hold(tap, [0, 2.4], .8), a = time * .6, r = .28 + .5 * k;
    object.position.set(flower[0] + Math.cos(a) * r, flower[1] + .18 + .07 * Math.sin(time * 1.4) + .7 * k, flower[2] + Math.sin(a) * r);
    object.rotation.set(-.15, -a, 0, 'YXZ');
    for (const { wing, side } of wings) wing.rotation.z = side * (.45 + .6 * Math.sin(time * 7));
  });
}

/** Bees buzzing round a hive at `at` ([x, y, z]): one instanced mesh. */
export function createBees(THREE, parent, kit, at, count = 7) {
  const bees = new THREE.InstancedMesh(kit.round, new THREE.MeshLambertMaterial({ color: 0xffffff }), count * 2), m = new THREE.Matrix4(), tone = new THREE.Color();
  bees.name = 'Bees';
  bees.frustumCulled = false;
  for (let i = 0; i < count; i++) { bees.setColorAt(i * 2, tone.set(0xe8a82a)); bees.setColorAt(i * 2 + 1, tone.set(0xfafdff)); }
  parent.add(bees);
  return { object: bees, update(time) {
    for (let i = 0; i < count; i++) {
      const a = time * (.9 + .13 * i) + i * 2.2, r = .45 + .35 * Math.sin(time * .7 + i * 1.3), x = at[0] + Math.cos(a) * r, y = at[1] + .25 * Math.sin(time * 1.3 + i * 2), z = at[2] + Math.sin(a) * r;
      bees.setMatrixAt(i * 2, m.makeScale(.032, .03, .032).setPosition(x, y, z));
      bees.setMatrixAt(i * 2 + 1, m.makeScale(.045, .006 + .012 * Math.abs(Math.sin(time * 11 + i)), .02).setPosition(x, y + .035, z));
    }
    bees.instanceMatrix.needsUpdate = true;
  } };
}

/** Blossom petals drifting down round each of `spots` ([x, z, reach, top]): one instanced mesh; update(dt, gust 0 to 1). */
export function createPetals(THREE, parent, kit, spots, each = 26) {
  const count = spots.length * each, petals = new THREE.InstancedMesh(kit.round, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x4a3a40 }), count);
  const at = new THREE.Matrix4(), turn = new THREE.Quaternion(), euler = new THREE.Euler(), place = new THREE.Vector3(), size = new THREE.Vector3(), tone = new THREE.Color();
  petals.name = 'Falling petals';
  petals.frustumCulled = false;
  for (let i = 0; i < count; i++) petals.setColorAt(i, tone.set([0xfff6fa, 0xf8cadb, 0xffffff][i % 3]));
  parent.add(petals);
  let time = 0;
  const show = () => {
    for (let i = 0; i < count; i++) {
      const [x, z, reach, top] = spots[Math.floor(i / each)], a = i * 2.39996, r = reach * Math.sqrt(((i % each) + .5) / each);
      const fall = (time * (.07 + .02 * (i % 3)) + i * .618) % 1, k = smooth(Math.min(1, fall * 9, (1 - fall) * 12));
      place.set(x + Math.sin(a) * r + .5 * Math.sin(time * .7 + i), top * (1 - fall) + .04, z + Math.cos(a) * r + .5 * Math.cos(time * .55 + i * 2));
      turn.setFromEuler(euler.set(.8 * Math.sin(time * 1.6 + i), time * .8 + i, .7 * Math.cos(time * 1.3 + i * 3)));
      petals.setMatrixAt(i, at.compose(place, turn, size.set(.065 * k, .012 * k, .05 * k)));
    }
    petals.instanceMatrix.needsUpdate = true;
  };
  show();
  return { object: petals, update(dt, gust = 0) { time += dt * (1 + 1.6 * gust); show(); }, reset() { time = 0; show(); } };
}
