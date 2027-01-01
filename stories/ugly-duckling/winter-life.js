import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createActionClock, hold, smooth } from '../../core/story-timeline.js';
import { featherGeometry, loftGeometry } from './bird-shapes.js';

// The small life of the winter lake (scene 7): the fox behind the bush, a robin on the
// snowman's hat, the child's sled and the falling snow. The living ones look after their own
// idle movement and tap: { object, start, active, update(dt), reset }.

const FOX = [[-.42, .06, .08, .04], [-.3, .15, .17, .02], [-.05, .145, .165, 0], [.2, .155, .18, .01], [.36, .1, .13, .07]];
const FOX_HEAD = [[-.13, .08, .08, .01], [-.05, .155, .13, .01], [.05, .14, .105, 0], [.15, .07, .06, -.035], [.25, .035, .032, -.045], [.285, .012, .012, -.04]];
const FOX_TAIL = [[-.72, .012, .012, 0], [-.6, .07, .07, 0], [-.38, .125, .125, 0], [-.16, .1, .1, 0], [0, .04, .04, 0]];

/** A fox that peeks out from behind the bush at (x, z); a tap brings it out to have a good look. `aside` is the way out. */
export function createFox(THREE, scene, kit, { x, z, yaw, aside }) {
  const { mesh, matte, round } = kit, skin = kit.birdSkin ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const object = addGroup(THREE, scene, 'Fox', x, 0, z, yaw), body = addGroup(THREE, object, 'Fox body');
  const black = matte(0x33272a), cream = matte(0xfbf3e6), orange = matte(0xdb762f), limb = new THREE.CylinderGeometry(1, .7, 1, 7);
  mesh(loftGeometry(THREE, FOX, 12, (k, up) => (up < -.55 || k > .9 && up < .3 ? 0xfbf3e6 : up > .6 ? 0xc96526 : 0xdd7a32)), skin, 0, .45, 0, 1, 1, 1, body);
  for (const [lx, lz] of [[-.09, .24], [.09, .24], [-.1, -.26], [.1, -.26]]) {
    mesh(round, orange, lx, .4, lz, .07, .13, .09, body);
    mesh(limb, black, lx, .2, lz, .042, .36, .045, body);
    mesh(round, black, lx, .03, lz + .03, .05, .03, .07, body);
  }
  mesh(round, cream, 0, .5, .33, .1, .14, .08, body);
  const head = addGroup(THREE, body, 'Fox head', 0, .68, .4);
  mesh(loftGeometry(THREE, FOX_HEAD, 12, (k, up) => (up < .02 && k > .3 ? 0xfbf3e6 : 0xe07e34)), skin, 0, 0, 0, 1, 1, 1, head);
  mesh(round, black, 0, -.035, .285, .026, .022, .022, head);
  const eyes = [-1, 1].map(side => {
    const eye = mesh(round, black, side * .078, .035, .09, .024, .03, .02, head);
    eye.name = 'Eye';
    mesh(round, matte(0xffffff), side * .083, .047, .106, .008, .009, .006, head);
    return eye;
  });
  const cone = new THREE.ConeGeometry(1, 1, 5), ears = [-1, 1].map(side => {
    const ear = addGroup(THREE, head, 'Fox ear', side * .1, .1, -.03);
    mesh(cone, orange, side * .012, .08, 0, .068, .2, .04, ear);
    mesh(cone, matte(0xf6dcc4), side * .012, .065, .02, .042, .14, .03, ear);
    mesh(cone, black, side * .012, .152, 0, .026, .07, .02, ear);
    return { ear, side };
  });
  const tail = addGroup(THREE, body, 'Fox tail', 0, .5, -.36);
  mesh(loftGeometry(THREE, FOX_TAIL, 10, k => (k < .3 ? 0xfbf3e6 : 0xdb762f)), skin, 0, 0, 0, 1, 1, 1, tail);
  const peek = createActionClock(3.2);
  let time = 0;
  const show = p => {
    const k = p < 0 ? 0 : hold(p, [.1, 2.3], .6), out = .22 + .05 * Math.sin(time * .9) + .78 * k;
    object.position.set(x + aside[0] * 1.15 * out, 0, z + aside[1] * 1.15 * out);
    body.position.y = .025 * k * Math.abs(Math.sin(time * 7));
    head.rotation.set(-.05 + .1 * Math.sin(time * .7), .3 * Math.sin(time * .8) * (1 - k), .3 * k * Math.sin(time * 2.2));
    tail.rotation.set(.35 - .5 * k, (.2 + .35 * k) * Math.sin(time * 4.4), 0);
    for (const { ear, side } of ears) ear.rotation.z = side * (-.12 - .3 * Math.max(0, Math.sin(time * 1.7 + side)) ** 8);
    for (const eye of eyes) eye.scale.y = time % 3.7 < .13 ? .004 : .03;
  };
  show(-1);
  return { object, start: peek.start, get active() { return peek.active; }, reset() { time = 0; peek.reset(); show(-1); }, update(dt) { time += dt; show(peek.update(dt)); } };
}

/** A plump robin at `y` on `parent`; a tap makes it hop and flutter. */
export function createRobin(THREE, parent, kit, { name = 'Sparrow', x = 0, y = 0, z = 0, yaw = 0, breast = 0xe2673a } = {}) {
  const { mesh, matte, round } = kit, object = addGroup(THREE, parent, name, x, y, z, yaw), bird = addGroup(THREE, object, `${name} body`);
  const brown = matte(0x8d6a4e), red = matte(breast), dark = matte(0x2a2226), feather = kit.feather ??= featherGeometry(THREE);
  mesh(round, brown, 0, .1, -.01, .1, .095, .13, bird);
  mesh(round, matte(0xf2e6d4), 0, .075, .03, .088, .075, .1, bird);
  mesh(round, red, 0, .125, .06, .08, .07, .075, bird);
  const head = addGroup(THREE, bird, `${name} head`, 0, .2, .07);
  mesh(round, brown, 0, .012, -.01, .074, .07, .074, head);
  mesh(round, red, 0, -.006, .03, .058, .05, .05, head);
  mesh(new THREE.ConeGeometry(1, 1, 5), matte(0x4a3a30), 0, .006, .095, .014, .05, .014, head).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) { mesh(round, dark, side * .05, .022, .045, .013, .015, .011, head); for (const k of [0, 1]) mesh(kit.box, dark, side * .035, .01, .02 + k * .025, .008, .05, .008, bird); }
  mesh(feather, brown, 0, .09, -.1, .09, .12, .16, bird).rotation.x = .2;
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, bird, `${name} wing`, side * .085, .13, .03);
    mesh(feather, matte(0x775640), side * .008, 0, 0, .11, .12, .18, wing).rotation.set(.1, 0, -side * 1.3, 'ZYX');
    return { wing, side };
  });
  const hop = createActionClock(2);
  let time = 0;
  const show = h => {
    const k = h < 0 ? 0 : hold(h, [0, 1.5], .3);
    bird.position.y = .24 * Math.abs(Math.sin(Math.max(0, h) * Math.PI * 1.25)) * k;
    bird.rotation.y = .5 * Math.sin(time * .35);
    head.rotation.set(.1 * Math.sin(time * 1.3), .7 * Math.sin(time * .8), .2 * Math.sin(time * 1.1));
    for (const { wing, side } of wings) wing.rotation.z = side * (.05 + .9 * k * Math.abs(Math.sin(time * 6.5)));
  };
  show(-1);
  return { object, start: hop.start, get active() { return hop.active; }, reset() { time = 0; hop.reset(); show(-1); }, update(dt) { time += dt; show(hop.update(dt)); } };
}

/** The child's sled: curled runners, slats and split logs tied on, with the rope forward (+z) to the child's hand. */
export function createSled(THREE, scene, kit) {
  const object = addGroup(THREE, scene, 'Sled'), load = addGroup(THREE, object, 'Sled load'), paint = createPainter(THREE), wood = createPainter(THREE), { box } = kit;
  const pole = new THREE.CylinderGeometry(1, 1, 1, 8), curl = new THREE.TorusGeometry(.17, .03, 5, 9, Math.PI * 1.1);
  for (const side of [-1, 1]) {
    paint.add(box, 0xb8403a, { at: [side * .3, .035, -.03], scale: [.05, .06, 1.3] }).add(curl, 0xb8403a, { at: [side * .3, .205, .61], turn: [0, -Math.PI / 2, -Math.PI / 2] });
    for (const z of [-.45, 0, .42]) paint.add(box, 0x8a6040, { at: [side * .3, .13, z], scale: [.05, .15, .05] });
  }
  for (let i = 0; i < 4; i++) paint.add(box, i % 2 ? 0xa87a4e : 0x9a6c44, { at: [-.255 + i * .17, .22, 0], scale: [.155, .045, 1.15] });
  const rope = new THREE.Vector3(0, .8, 1.05), knot = new THREE.Vector3(0, .22, .74), line = rope.clone().sub(knot);
  paint.add(pole, 0xd8c8a0, { at: knot.clone().addScaledVector(line, .5).toArray(), turn: [Math.atan2(line.z, line.y), 0, 0], scale: [.012, line.length(), .012] });
  for (const side of [-1, 1]) paint.add(pole, 0xd8c8a0, { at: [side * .15, .22, .69], turn: [0, side * -.3, Math.PI / 2], scale: [.012, .33, .012] });
  paint.mesh('Sled wood', object);
  for (let i = 0; i < 9; i++) {
    const row = i < 4 ? 0 : i < 7 ? 1 : 2, at = [[-.24, -.08, .08, .24], [-.16, 0, .16], [-.08, .08]][row][[i, i - 4, i - 7][row]], y = .32 + row * .14;
    wood.add(pole, [0x7d5a3a, 0x8a6440, 0x6c4e36][i % 3], { at: [at, y, .03 * (i % 2)], turn: [Math.PI / 2, 0, 0], scale: [.08, .92, .08] }).add(pole, 0xe0bd8a, { at: [at, y, .03 * (i % 2)], turn: [Math.PI / 2, 0, 0], scale: [.06, .93, .06] });
  }
  for (const z of [-.27, .27]) { wood.add(box, 0xd8c8a0, { at: [0, .69, z], scale: [.26, .02, .03] }); for (const side of [-1, 1]) wood.add(box, 0xd8c8a0, { at: [side * .235, .46, z], turn: [0, 0, side * .46], scale: [.02, .5, .03] }); }
  wood.mesh('Firewood', load);
  const shove = createActionClock(2.2);
  let time = 0;
  return { object, start: shove.start, get active() { return shove.active; }, reset() { time = 0; shove.reset(); },
    update(dt) {
      time += dt;
      const s = shove.update(dt), k = s < 0 ? 0 : hold(s, [0, 1.7], .4);
      object.position.y = .07 * k * Math.abs(Math.sin(Math.max(0, s) * 4));
      load.rotation.z = .07 * k * Math.sin(Math.max(0, s) * 8);
      load.position.y = .05 * k * Math.abs(Math.sin(Math.max(0, s) * 8));
    } };
}

/** Snow falling softly round (x, z): one instanced mesh of small flakes. */
export function createSnowfall(THREE, scene, { x, z, count = 230, reach = 9, tall = 6.5 }) {
  const flakes = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), count), at = new THREE.Matrix4();
  flakes.name = 'Snowfall';
  flakes.frustumCulled = false;
  scene.add(flakes);
  return { object: flakes,
    update(time) {
      for (let i = 0; i < count; i++) {
        const a = i * 2.39996, r = .8 + reach * Math.sqrt((i + .5) / count), fall = (time * (.075 + .014 * (i % 4)) + i * .618) % 1, s = (.02 + .016 * ((i * .37) % 1)) * smooth(Math.min(1, fall * 10, (1 - fall) * 12));
        at.makeScale(s, s, s).setPosition(x + Math.sin(a) * r + .4 * Math.sin(time * .6 + i), tall * (1 - fall), z + Math.cos(a) * r + .4 * Math.cos(time * .5 + i * 2));
        flakes.setMatrixAt(i, at);
      }
      flakes.instanceMatrix.needsUpdate = true;
    } };
}
