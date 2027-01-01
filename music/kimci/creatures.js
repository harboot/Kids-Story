// The clearing's company (user, 2027-01-01): animals that live their own quiet life and need not dance,
// butterflies, and three fairies who follow the shots. Each is posed from the song's second alone.
import * as THREE from '../../vendor/three.module.min.js';
import { smooth } from '../../core/story-timeline.js';
import { createMold, sheet, strand } from '../mold.js';
import { floatAt } from './dance.js';
import { toWorld } from './shots.js';

const BLACK = 0x251d22, WHITE = 0xffffff;
/** An eye with its glint, on the side of a small head. */
const eye = (mold, x, y, z, r) => mold.smooth(BLACK, [x, y, z], [r, r * 1.15, r]).smooth(WHITE, [x * 1.03, y + r * .45, z + r * .72], [r * .36, r * .36, r * .36]);
const eyes = (mold, x, y, z, r) => { eye(mold, -x, y, z, r); return eye(mold, x, y, z, r); };
/** 1 for `long` seconds out of every `every`, with soft edges. */
const now = (t, every, long, shift = 0) => { const u = (((t + shift) % every) + every) % every; return smooth(u / .25) * (1 - smooth((u - long) / .25)); };

const KINDS = {
  squirrel(part) {
    const fur = 0xc97b43, pale = 0xf6dcb8;
    part('body', null, createMold().ball(fur, [0, .36, 0], [.25, .34, .25]).ball(pale, [0, .34, .1], [.17, .26, .17]).ball(fur, [-.17, .14, .1], [.11, .14, .18]).ball(fur, [.17, .14, .1], [.11, .14, .18])
      .ball(pale, [-.16, .04, .22], [.07, .04, .12]).ball(pale, [.16, .04, .22], [.07, .04, .12]));
    const tail = part('tail', [0, .15, -.2], createMold().add(strand([[0, 0, 0], [0, .2, -.28], [0, .62, -.3], [0, .92, -.12], [0, .8, .02]], u => .07 + .15 * Math.sin(Math.PI * Math.min(1, u * 1.05)), u => .06 + .13 * Math.sin(Math.PI * Math.min(1, u * 1.05)), [1, 0, 0], { steps: 10, sides: 7 }), (x, y) => (y > .7 ? pale : fur)));
    const head = part('head', [0, .72, .06], eyes(createMold().ball(fur, [0, .05, 0], [.2, .18, .2]).ball(pale, [0, -.02, .13], [.11, .09, .1]).ball(BLACK, [0, .03, .225], [.025, .02, .02])
      .ball(fur, [-.12, .24, -.02], [.05, .1, .035], [0, 0, .2]).ball(fur, [.12, .24, -.02], [.05, .1, .035], [0, 0, -.2]), .11, .07, .15, .035));
    const arms = part('arms', [0, .44, .17], createMold().ball(fur, [-.1, 0, .04], [.045, .05, .12], [.3, .5, 0]).ball(fur, [.1, 0, .04], [.045, .05, .12], [.3, -.5, 0]).ball(0x8a5a2c, [0, .03, .14], [.075, .09, .075]).ball(0x6b4522, [0, .1, .14], [.08, .035, .08]));
    return t => { const eat = now(t, 4.2, 2.2); arms.position.y = .44 + .09 * eat; head.rotation.set(.16 * eat + .03 * eat * Math.sin(t * 15), .5 * now(t, 4.2, .9, 1.5) - .2, 0); tail.rotation.x = .08 * Math.sin(t * 2.1); };
  },
  hedgehog(part) {
    const body = createMold().ball(0xe9cfa8, [0, .2, .1], [.24, .19, .32]);
    for (let i = 0; i < 70; i++) { const a = i * 2.4, u = (i + .5) / 70, y = 1 - u * 1.05, r = Math.sqrt(Math.max(0, 1 - y * y)), n = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r - .15).normalize(); if (n.z > .62) continue;
      body.add(new THREE.ConeGeometry(.045, .2, 4), i % 3 ? 0x7a5a43 : 0xa98360, { p: [n.x * .3, .26 + n.y * .27, n.z * .36 - .04], q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n) }); }
    part('body', null, body.ball(0x7a5a43, [0, .26, -.05], [.29, .25, .33]).ball(0xd9b98d, [-.12, .03, .2], [.05, .04, .07]).ball(0xd9b98d, [.12, .03, .2], [.05, .04, .07]).ball(0xd9b98d, [-.13, .03, -.15], [.05, .04, .07]).ball(0xd9b98d, [.13, .03, -.15], [.05, .04, .07]));
    const head = part('head', [0, .2, .3], eyes(createMold().ball(0xf2dcb8, [0, 0, .03], [.15, .135, .15]).ball(0xf2dcb8, [0, -.03, .15], [.07, .055, .1]).ball(BLACK, [0, -.02, .25], [.032, .03, .028]).ball(0xe0bb92, [-.12, .1, -.01], [.045, .05, .025]).ball(0xe0bb92, [.12, .1, -.01], [.045, .05, .025]), .075, .05, .14, .026));
    return t => { const sniff = now(t, 3.6, 1.6); head.rotation.set(.12 * sniff * Math.sin(t * 9) - .1 * sniff, .35 * Math.sin(t * .8), 0); };
  },
  mouse(part) {
    const grey = 0xb9aeb6, pink = 0xf0b2b4;
    part('body', null, createMold().ball(grey, [0, .2, -.02], [.16, .2, .18]).ball(0xefe7e6, [0, .18, .07], [.11, .15, .11]).ball(pink, [-.08, .03, .12], [.045, .03, .08]).ball(pink, [.08, .03, .12], [.045, .03, .08])
      .add(strand([[0, .05, -.16], [.1, .04, -.34], [.26, .05, -.36], [.34, .14, -.3]], u => .02 * (1 - .6 * u), u => .02 * (1 - .6 * u)), pink).ball(pink, [-.07, .25, .15], [.03, .03, .05]).ball(pink, [.07, .25, .15], [.03, .03, .05]));
    const head = part('head', [0, .42, .04], eyes(createMold().ball(grey, [0, 0, 0], [.14, .125, .14]).ball(grey, [0, -.03, .11], [.07, .06, .08]).ball(pink, [0, -.015, .19], [.024, .022, .02])
      .ball(grey, [-.13, .13, -.02], [.1, .1, .028]).ball(pink, [-.13, .13, .005], [.07, .07, .02]).ball(grey, [.13, .13, -.02], [.1, .1, .028]).ball(pink, [.13, .13, .005], [.07, .07, .02]), .068, .035, .1, .025));
    return (t, turn) => { head.rotation.set(.05 * Math.sin(t * 11) * now(t, 3, 1.2), .4 * Math.sin(t * .9 + turn), .15 * Math.sin(t * .6)); };
  },
  frog(part, root) {
    const green = 0x79bf52;
    part('body', null, createMold().ball(green, [0, .17, 0], [.23, .17, .24]).ball(0xe9f2b8, [0, .13, .09], [.18, .13, .17]).ball(green, [-.22, .1, -.06], [.09, .11, .17]).ball(green, [.22, .1, -.06], [.09, .11, .17]).ball(0x5fa23e, [-.24, .025, .1], [.08, .025, .12]).ball(0x5fa23e, [.24, .025, .1], [.08, .025, .12])
      .ball(green, [-.12, .07, .2], [.035, .08, .04]).ball(green, [.12, .07, .2], [.035, .08, .04]));
    const head = part('head', [0, .29, .07], createMold().ball(green, [0, 0, 0], [.2, .12, .17]).smooth(0xffffff, [-.11, .11, .04], [.07, .07, .07]).smooth(0xffffff, [.11, .11, .04], [.07, .07, .07]).smooth(BLACK, [-.11, .115, .085], [.04, .045, .035]).smooth(BLACK, [.11, .115, .085], [.04, .045, .035])
      .add(new THREE.TorusGeometry(.1, .01, 4, 12, Math.PI), 0x3d6b2c, { p: [0, .02, .145], r: [-.1, 0, Math.PI] }));
    return t => { const u = (((t + 1) % 3.2) + 3.2) % 3.2 / .5, up = u < 1 ? Math.sin(Math.PI * u) : 0; root.position.y += up * .42; root.scale.y *= 1 + up * .12; head.scale.y = 1 + .05 * Math.sin(t * 5); };
  },
  snail(part, root) {
    const skin = 0xf0cf9c;
    part('body', null, createMold().add(strand([[0, .05, -.36], [0, .07, -.1], [0, .08, .2], [0, .2, .36], [0, .34, .42]], u => .09 * (1 - .35 * u), u => .05 + .03 * u), skin));
    const shell = createMold();
    for (let i = 0; i < 15; i++) { const a = i * .62, r = .21 * (1 - i / 18), d = .135 * (1 - i / 22); shell.ball(i % 2 ? 0xe58a8f : 0xf5b6a0, [(i / 15) * .035, .3 + Math.cos(a) * r, -.06 - Math.sin(a) * r], [d * .95, d, d]); }
    part('shell', null, shell);
    const head = part('head', [0, .34, .42], eyes(createMold().ball(skin, [0, 0, .02], [.085, .075, .085]).ball(skin, [-.05, .12, .03], [.014, .09, .014]).ball(skin, [.05, .12, .03], [.014, .09, .014]), .05, .21, .035, .03));
    return t => { root.translateZ(.06 * t - 1); head.rotation.set(.08 * Math.sin(t * 1.4), .2 * Math.sin(t * .7), 0); };
  },
  robin(part, root) {
    const brown = 0x8a6a55;
    part('body', null, createMold().ball(brown, [0, .27, 0], [.17, .18, .23]).ball(0xf0793f, [0, .28, .09], [.14, .15, .15]).ball(0xf7ead9, [0, .17, .04], [.12, .1, .16]).ball(0x6e5343, [0, .29, -.3], [.06, .02, .15], [.25, 0, 0]).ball(0x6e5343, [-.16, .28, -.04], [.03, .1, .17], [.25, 0, 0]).ball(0x6e5343, [.16, .28, -.04], [.03, .1, .17], [.25, 0, 0])
      .box(0x5a4030, [-.06, .06, .02], [.016, .13, .016]).box(0x5a4030, [.06, .06, .02], [.016, .13, .016]).box(0x5a4030, [-.06, .008, .05], [.05, .012, .1]).box(0x5a4030, [.06, .008, .05], [.05, .012, .1]));
    const head = part('head', [0, .5, .07], eyes(createMold().ball(brown, [0, 0, 0], [.13, .125, .13]).ball(0xf0793f, [0, -.03, .06], [.1, .09, .085]).add(new THREE.ConeGeometry(.03, .1, 5), 0xe8b04a, { p: [0, -.01, .17], r: [Math.PI / 2, 0, 0] }), .075, .035, .085, .023));
    return t => { const u = (((t + .4) % 1.9) + 1.9) % 1.9 / .28; if (u < 1) root.position.y += .13 * Math.sin(Math.PI * u); const peck = now(t, 5.7, .35, 2); head.rotation.set(1.1 * peck, Math.round(Math.sin(t * .9) * 2) * .25 * (1 - peck) * smooth(1), .12 * Math.sin(t * 1.3)); };
  },
  // A fawn among the trunks: to Kimci as tall as a house.
  fawn(part) {
    const coat = 0xd59a62, pale = 0xf5e2c2, body = createMold().ball(coat, [0, 2.5, 0], [.62, .68, 1.15]).ball(pale, [0, 2.15, 0], [.48, .45, .95]).ball(pale, [0, 2.75, -1.15], [.15, .28, .16]);
    for (const [x, z] of [[-.32, .75], [.32, .75], [-.32, -.75], [.32, -.75]]) body.add(strand([[x, 2.2, z], [x, 1.1, z + .05], [x, .12, z]], u => .17 - .09 * u, u => .17 - .09 * u), coat).ball(0x4b382e, [x, .1, z + .03], [.11, .1, .14]);
    for (let i = 0; i < 12; i++) body.ball(pale, [(i % 2 ? 1 : -1) * (.44 + .06 * Math.sin(i)), 2.78 + .14 * Math.sin(i * 2), -.85 + i * .13], [.07, .07, .07]);
    part('body', null, body.add(strand([[0, 2.7, .8], [0, 3.35, 1.2], [0, 3.9, 1.35]], u => .34 - .1 * u, u => .34 - .1 * u), coat));
    const head = part('head', [0, 4.05, 1.4], eyes(createMold().ball(coat, [0, 0, 0], [.34, .34, .4]).ball(pale, [0, -.12, .36], [.18, .16, .25]).ball(BLACK, [0, -.06, .6], [.08, .06, .06]).ball(coat, [-.44, .2, -.1], [.28, .1, .13], [0, 0, -.45]).ball(coat, [.44, .2, -.1], [.28, .1, .13], [0, 0, .45]), .25, .06, .2, .085));
    return t => { head.rotation.set(.08 * Math.sin(t * .7), .35 * Math.sin(t * .35), .05 * Math.sin(t * .9)); };
  },
};

// [kind, spot, across, near, turn from the viewer, size]: behind and beside her, in the shot's space.
export const ANIMALS = [
  ['squirrel', 'front', .98, -1.5, -.5, .95], ['mouse', 'front', -1.02, -1.3, .5, 1.1],
  ['frog', 'moss', -1.05, -1.25, .4, 1.25], ['hedgehog', 'moss', 1.12, -1.6, -.7, 1.15],
  ['robin', 'glade', .92, -1.2, -.6, 1.1], ['mouse', 'glade', -.95, -1.4, .7, 1.15],
  ['hedgehog', 'east', -.98, -1.45, .6, 1.15], ['robin', 'east', .95, -1.25, -.5, 1.1],
  ['snail', 'bloom', -1.25, -1.5, 1.1, 1.05], ['mouse', 'bloom', -.78, -1.9, .3, 1.1],
  ['squirrel', 'back', -1.05, -1.5, .5, .95], ['snail', 'back', 1.15, -1.3, -1.2, 1],
  ['fawn', 'bloom', -3.6, -11, .7, 1], ['fawn', 'back', 3.4, -13.5, -.6, 1], ['fawn', 'moss', 2.6, -11.5, -.8, .95], ['fawn', 'front', -3.2, -11, .6, .9],
];

const WINGS = [0xffb04f, 0x7fb9ff, 0xff8fb8, 0xfff0a0, 0xb79bff];
export function createCreatures(scene, groundAt) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const geometries = new Map();
  const animals = ANIMALS.map(([kind, spot, across, near, turn, size], i) => {
    const root = new THREE.Group(), [x, , z] = toWorld(spot, across, 0, near), face = turn + Math.atan2(toWorld(spot, 0, 0, 1)[0] - toWorld(spot, 0, 0, 0)[0], toWorld(spot, 0, 0, 1)[2] - toWorld(spot, 0, 0, 0)[2]);
    root.name = `${kind} ${spot}`;
    const part = (name, at, mold) => {
      const key = `${kind} ${name}`, mesh = new THREE.Mesh(geometries.get(key) ?? mold.finish(), material);
      geometries.set(key, mesh.geometry);
      mesh.name = `${root.name} ${name}`;
      if (at) mesh.position.set(...at);
      mesh.castShadow = kind !== 'fawn';
      mesh.receiveShadow = true;
      root.add(mesh);
      return mesh;
    };
    const live = KINDS[kind](part, root);
    scene.add(root);
    return { root, live, home: [x, groundAt(x, z), z], face, size, shift: i * 1.37 };
  });

  // Butterflies: two wings each, as instances.
  const wing = createMold().add(sheet(.2, .1, { droop: .05, fold: .05, belly: .8 }), (x, y, z) => (z > .16 ? 0x6a4a5c : WHITE), { r: [0, 1.1, 0] }).add(sheet(.14, .075, { droop: .05, fold: .05, belly: .8 }), (x, y, z) => (z > .11 ? 0x6a4a5c : WHITE), { r: [0, 2.1, 0] }).finish();
  const count = 16, wings = new THREE.InstancedMesh(wing, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, emissive: 0x3a2f2a }), count * 2);
  const bodies = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0).scale(.011, .011, .07), new THREE.MeshLambertMaterial({ color: 0x4b3541 }), count), tint = new THREE.Color();
  wings.name = 'butterflies'; bodies.name = 'butterfly bodies';
  for (let i = 0; i < count; i++) for (const k of [0, 1]) wings.setColorAt(i * 2 + k, tint.set(WINGS[i % WINGS.length]));
  wings.frustumCulled = bodies.frustumCulled = false;
  scene.add(wings, bodies);

  // Fairies: a small glowing figure with four clear wings.
  const clear = new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: .5, side: THREE.DoubleSide, depthWrite: false });
  const lit = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: 0x4a4038 });
  const pair = side => createMold().add(sheet(.42, .13, { droop: .1, fold: .1, belly: .8 }), WHITE, { q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-.75, side * 1.5, 0, 'YXZ')) }).add(sheet(.28, .1, { droop: .1, fold: .1, belly: .8 }), WHITE, { q: new THREE.Quaternion().setFromEuler(new THREE.Euler(.35, side * 1.6, 0, 'YXZ')) }).finish();
  const sides = [-1, 1].map(pair);
  const fairies = [[0xff9fc4, 0xf2c14e], [0x8fd6c9, 0xc9683f], [0xb9a2f2, 0x5c4033]].map(([dress, hair], i) => {
    const root = new THREE.Group();
    root.name = `fairy ${i + 1}`;
    const body = new THREE.Mesh(eyes(createMold()
      .loft(dress, [[-.17, .1, .1], [-.05, .05, .045], [.03, .045, .035], [.05, .02, .02]], 9).ball(0xffe3cf, [0, .14, 0], [.085, .085, .082])
      .ball(hair, [0, .17, -.025], [.095, .085, .085]).ball(hair, [0, .27, -.02], [.045, .045, .045]).ball(hair, [-.085, .12, -.03], [.03, .07, .035]).ball(hair, [.085, .12, -.03], [.03, .07, .035])
      .add(strand([[-.03, -.15, 0], [-.035, -.3, -.06]], () => .014, () => .014), 0xffe3cf).add(strand([[.03, -.15, 0], [.035, -.28, -.09]], () => .014, () => .014), 0xffe3cf)
      .add(strand([[-.045, .02, 0], [-.13, .03, .05]], () => .012, () => .012), 0xffe3cf).add(strand([[.045, .02, 0], [.14, .06, .06]], () => .012, () => .012), 0xffe3cf)
      .box(0xf7e7a0, [.16, .1, .08], [.008, .13, .008], [0, 0, -.3]).ball(0xfff6b0, [.18, .17, .08], [.025, .025, .025]), .03, .135, .078, .014).finish(), lit);
    body.name = `${root.name} body`;
    root.add(body);
    const flaps = sides.map((geometry, k) => { const mesh = new THREE.Mesh(geometry, clear); mesh.name = `${root.name} wing ${k}`; mesh.position.set(0, 0, -.04); root.add(mesh); return mesh; });
    scene.add(root);
    return { root, flaps, color: [[1, .55, .75], [.5, 1, .85], [.75, .6, 1]][i], shift: i * 2.1 };
  });
  /** A fairy's flight in the shot's space: wide loops beside and above Kimci, never before her face. */
  const flight = (i, t, of) => {
    const side = i === 0 ? -1 : i === 1 ? 1 : Math.sin(t * .35) > 0 ? 1 : -1, a = t * (.75 + i * .12) + i * 2.1;
    const up = floatAt(t, of);
    return i === 2 ? [Math.sin(a * .7) * 1.15, up + 2.85 + Math.sin(a * 1.6) * .16, -.35 + Math.cos(a * .7) * .5] : [side * (.98 + .2 * Math.sin(a)), up + 1.9 + .42 * Math.sin(a * 1.3 + 1), -.75 + .25 * Math.cos(a)];
  };

  const spot3 = new THREE.Object3D(), flap = new THREE.Object3D(), matrix = new THREE.Matrix4();
  spot3.rotation.order = 'YXZ';
  return {
    animals, fairies, flight,
    update(t, { shot, of, calm = false }) {
      const quick = calm ? .3 : 1;
      for (const { root, live, home, face, size, shift } of animals) {
        root.position.set(...home);
        root.rotation.set(0, face, 0);
        root.scale.setScalar(size);
        live((t + shift) * (calm ? .5 : 1), shift);
      }
      const turn = Math.atan2(toWorld(shot.spot, 0, 0, 1)[0] - toWorld(shot.spot, 0, 0, 0)[0], toWorld(shot.spot, 0, 0, 1)[2] - toWorld(shot.spot, 0, 0, 0)[2]);
      fairies.forEach(({ root, flaps, shift }, i) => {
        const close = Math.min(1, shot.to[1] / 1.05), [at, soon] = [t, t + .1].map(when => { const [x, y, z] = flight(i, when, of); return [x * close, y, z]; });
        root.position.set(...toWorld(shot.spot, ...at));
        root.rotation.set(0, turn + Math.max(-.8, Math.min(.8, (soon[0] - at[0]) * 7)), (at[0] - soon[0]) * 2);
        root.scale.setScalar(.78);
        flaps.forEach((mesh, k) => { mesh.rotation.y = (k ? 1 : -1) * (.25 + .5 * Math.sin(t * 24 * quick + shift)); });
      });
      for (let i = 0; i < count; i++) {
        // Half of them fly in the shot, the others live in the clearing.
        const a = t * (.5 + (i % 5) * .07) + i * 1.9, near = i < 8, side = i % 2 ? 1 : -1;
        const own = near ? [side * (1 + .5 * Math.sin(a) + (i % 4) * .22), floatAt(t, of) + .8 + (i % 4) * .5 + .25 * Math.sin(a * 2.3), -.9 - (i % 3) * .5 + .4 * Math.cos(a * 1.2)] : [Math.sin(i * 2.4) * (3 + i * .3) + Math.sin(a) * .8, 1.1 + .5 * Math.sin(i) + .3 * Math.sin(a * 2), Math.cos(i * 2.4) * (3 + i * .3) + Math.cos(a) * .8];
        spot3.position.set(...(near ? toWorld(shot.spot, ...own) : own));
        spot3.rotation.set(-.45, a * 1.3 + i, 0);
        spot3.scale.setScalar(.95 + (i % 3) * .22);
        spot3.updateMatrix();
        bodies.setMatrixAt(i, spot3.matrix);
        const beatWing = .25 + .95 * Math.abs(Math.sin(t * 9 * quick + i));
        for (const k of [0, 1]) {
          flap.rotation.set(0, 0, beatWing);
          flap.updateMatrix();
          matrix.copy(flap.matrix);
          if (k) matrix.premultiply(MIRROR);
          wings.setMatrixAt(i * 2 + k, matrix.premultiply(spot3.matrix));
        }
      }
      wings.instanceMatrix.needsUpdate = bodies.instanceMatrix.needsUpdate = true;
    },
  };
}
const MIRROR = new THREE.Matrix4().makeScale(-1, 1, 1);
