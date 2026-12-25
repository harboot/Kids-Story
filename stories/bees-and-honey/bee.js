import { addGroup } from '../../core/geometry.js';
import { smooth } from '../../core/story-timeline.js';
import { TAU, lambert } from './props.js';

// The bees: an original chibi design with a big round head, a soft striped body and small
// rounded wings. Bibi, Titi, the queen and all the workers are the same model.
const lerp = (a, b, k) => a + (b - a) * k;
const PALETTE = Object.freeze({ fur: 0xffd23c, stripe: 0x3b2630, collar: 0xfff0c0 });
const SEGMENT = .27; // length of one part of the abdomen
/** How far a standing bee leans back when `rear` is 1 (radians). */
const LEAN = 1;

/** Height of a bee's middle above what she stands on, for her `size` and `rear`. */
export const footing = (size = 1, rear = 0) => size * lerp(.64, .98, rear);
/** What Bibi and Titi wear, so that they look the same in every scene. */
export const BIBI = Object.freeze({ name: 'Bibi', size: 1, scarf: 0x3f8fe0, flower: 0xff6fa0, colors: Object.freeze({ fur: 0xffdc48 }) });
export const TITI = Object.freeze({ name: 'Titi', size: .72, leaf: 0x58b04a, colors: Object.freeze({ fur: 0xffc070, collar: 0xffffff }) });

/**
 * A bee facing +z, her middle at the origin of `object`. Channels, all 0..1 unless noted:
 * `rear` (on four feet .. upright), `flap`, `walk`, `sleep` (eyes shut), `open` (mouth),
 * `wave` (one arm), `cheer` (both arms), `bow`, `pitch`, `roll`, `look` and `nod` (radians). With the option `drinks` also `straw` (her tongue
 * reaches straight down, .84 long) and `full` (her honey tummy glows and grows);
 * with `dusty` also `pollen` (golden dust on her fur and a ball of it on each back leg).
 * `update(dt)` draws her. `tilt` is her body, `head` her head.
 */
export function createBee(THREE, parent, kit, { name = 'Bee', size = 1, colors = {}, scarf, flower, leaf, crown = false, parts = 3, drinks = false, dusty = false } = {}) {
  const { mesh, round, matte } = kit, tint = { ...PALETTE, ...colors };
  const fur = matte(tint.fur), stripe = matte(tint.stripe), white = matte(0xffffff), cream = matte(tint.collar);
  const object = addGroup(THREE, parent, name), tilt = addGroup(THREE, object, 'Bee body');
  object.scale.setScalar(size); tilt.rotation.order = 'YXZ';
  mesh(round, fur, 0, 0, 0, .34, .33, .33, tilt);
  if (scarf) {
    mesh(new THREE.TorusGeometry(.27, .085, 6, 14), matte(scarf), 0, .06, .24, 1, 1, 1, tilt);
    for (const [x, turn] of [[.2, .5], [.3, .9]]) mesh(kit.box, matte(scarf), x, -.1, .3, .11, .34, .05, tilt).rotation.z = turn;
  } else for (let i = 0; i < 10; i++) mesh(round, cream, Math.sin(i / 10 * TAU) * .25, .05 + Math.cos(i / 10 * TAU) * .25, .2, .12, .12, .12, tilt);

  const head = addGroup(THREE, tilt, 'Bee head', 0, .16, .46), eyes = addGroup(THREE, head, 'Bee eyes', 0, .03, .3);
  mesh(round, fur, 0, .02, 0, .43, .4, .38, head); mesh(round, cream, 0, -.07, .1, .33, .27, .3, head);
  for (const s of [-1, 1]) {
    mesh(round, stripe, s * .17, 0, .02, .098, .135, .06, eyes); mesh(round, white, s * .145, .05, .075, .034, .042, .02, eyes); mesh(round, white, s * .2, -.05, .07, .018, .022, .014, eyes);
    mesh(round, matte(0xff9c84), s * .27, -.13, .27, .06, .042, .04, head);
  }
  mesh(new THREE.TorusGeometry(.055, .014, 4, 10, Math.PI).rotateZ(Math.PI), stripe, 0, -.13, .395, 1, 1, 1, head);
  const mouth = mesh(round, matte(0xa8404a), 0, -.17, .37, .06, .07, .04, head); mouth.name = 'Bee mouth';
  // Her tongue is a drinking straw, and the nectar goes to a honey tummy that glows.
  let tongue = null, tummy = null;
  if (drinks) { tongue = addGroup(THREE, head, 'Bee tongue', 0, -.17, .37); mesh(new THREE.CylinderGeometry(.035, .028, 1, 6).translate(0, -.5, 0), matte(0xc85a4a), 0, 0, 0, 1, 1, 1, tongue); mesh(round, matte(0xe88a70), 0, -1, 0, .055, .05, .055, tongue); }
  const feelers = [-1, 1].map(s => {
    const feeler = addGroup(THREE, head, 'Bee feeler', s * .13, .36, .08);
    mesh(new THREE.CylinderGeometry(.016, .022, .3, 5).translate(0, .15, 0), stripe, 0, 0, 0, 1, 1, 1, feeler); mesh(round, stripe, 0, .32, .03, .055, .055, .055, feeler);
    return { feeler, s };
  });
  if (flower) { for (let i = 0; i < 5; i++) mesh(round, matte(flower), .29 + Math.sin(i / 5 * TAU) * .085, .29 + Math.cos(i / 5 * TAU) * .085, .13, .075, .075, .035, head); mesh(round, white, .29, .29, .165, .05, .05, .03, head); }
  if (leaf) { mesh(round, matte(leaf), 0, .4, -.02, .36, .06, .33, head); mesh(round, matte(leaf), 0, .43, .3, .16, .04, .18, head); mesh(new THREE.CylinderGeometry(.02, .03, .18, 5), matte(0x3f8a3a), 0, .5, -.05, 1, 1, 1, head); }
  if (crown) {
    const gold = lambert(THREE, 0xffc62a, { emissive: 0x6a4200 });
    mesh(new THREE.CylinderGeometry(.24, .21, .12, 10, 1, true), lambert(THREE, 0xffc62a, { emissive: 0x6a4200, side: THREE.DoubleSide }), 0, .44, -.04, 1, 1, 1, head);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, x = Math.sin(a) * .22, z = Math.cos(a) * .22 - .04; mesh(new THREE.ConeGeometry(.075, .2, 5), gold, x, .58, z, 1, 1, 1, head); mesh(round, matte(0xff5a7a), x, .7, z, .04, .04, .04, head); }
  }

  // The abdomen: striped parts, each a little smaller, in a chain that can bend.
  const chain = []; let joint = addGroup(THREE, tilt, 'Bee abdomen', 0, -.03, -.2);
  for (let i = 0; i < parts; i++) {
    const r = .35 - .17 * (i / (parts - 1)) ** 1.6;
    mesh(round, fur, 0, 0, -SEGMENT * .3, r, r, SEGMENT * .78, joint); mesh(new THREE.CylinderGeometry(r * .93, r * .99, SEGMENT * .42, 12).rotateX(-Math.PI / 2), stripe, 0, 0, -SEGMENT * .62, 1, 1, 1, joint);
    chain.push(joint); joint = addGroup(THREE, joint, 'Bee abdomen', 0, 0, -SEGMENT);
  }
  mesh(round, fur, 0, 0, 0, .15, .15, .13, joint);
  if (drinks) { tummy = mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: 0xffb020, emissive: 0xa85a00, transparent: true, opacity: .82, depthWrite: false }), 0, -.02, -.22, .4, .4, .4, chain[0]); tummy.name = 'Honey tummy'; }

  const legs = [];
  for (const s of [-1, 1]) for (const [i, z] of [.04, -.18].entries()) {
    const leg = addGroup(THREE, tilt, 'Bee leg', s * .2, -.18, z);
    mesh(new THREE.CylinderGeometry(.034, .028, .42, 5).translate(0, -.21, 0), stripe, 0, 0, 0, 1, 1, 1, leg); mesh(round, stripe, 0, -.43, .03, .06, .045, .08, leg);
    legs.push({ leg, s, beat: (s > 0 ? 0 : Math.PI) + i * Math.PI });
  }
  const golden = [];
  if (dusty) {
    const gold = lambert(THREE, 0xffc21a, { emissive: 0x5a3a00 }), add = (x, y, z, r, parent) => { const grain = mesh(round, gold, x, y, z, r, r, r, parent); grain.name = 'Pollen'; golden.push({ grain, r }); };
    for (const { leg, s } of [legs[1], legs[3]]) add(s * .07, -.27, 0, .16, leg);
    for (const [x, y, z] of [[-.3, .2, .26], [.13, .32, .24], [.34, .06, .22], [-.36, -.1, .2], [.05, .4, .06], [.2, -.24, .28]]) add(x, y, z, .05, head);
    for (const [x, y, z] of [[.2, -.2, .22], [-.16, -.25, .2], [-.3, -.05, .12], [.04, -.33, .06], [.28, .1, .08], [-.12, .28, 0]]) add(x, y, z, .055, tilt);
  }
  const arms = [-1, 1].map(s => {
    const arm = addGroup(THREE, tilt, 'Bee arm', s * .27, -.04, .16);
    mesh(new THREE.CylinderGeometry(.036, .032, .36, 5).translate(0, -.18, 0), stripe, 0, 0, 0, 1, 1, 1, arm); mesh(round, stripe, 0, -.39, 0, .07, .07, .07, arm);
    return { arm, s, up: 0 };
  });
  const glass = lambert(THREE, 0xe2f4ff, { emissive: 0x55707c });
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, tilt, 'Bee wing', s * .12, .3, -.06); wing.rotation.order = 'YXZ';
    mesh(round, glass, s * .44, 0, .02, .44, .022, .23, wing); mesh(round, glass, s * .3, -.03, -.2, .29, .02, .17, wing);
    return { wing, s };
  });

  let time = 0, beat = 0, steps = 0, beating = 0; // `beating` follows `flap`, so wings never snap open
  const REST = Object.freeze({ rear: 0, flap: 0, walk: 0, sleep: 0, open: 0, straw: 0, full: 0, pollen: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  const bee = {
    object, tilt, head, ...REST,
    update(dt) {
      time += dt; beat += dt * 11; steps += dt * 9;
      beating += Math.max(-dt * 2.4, Math.min(dt * 2.4, bee.flap - beating));
      const flap = smooth(beating), lean = LEAN * bee.rear, breath = Math.sin(time * 1.7);
      tilt.rotation.set(bee.pitch - lean + .5 * bee.bow, 0, bee.roll); tilt.scale.setScalar(1 + .012 * breath);
      head.rotation.set(lean * .92 - bee.pitch * .5 + .25 * bee.bow + bee.nod + .12 * bee.sleep, bee.look + .07 * Math.sin(time * .8) * (1 - bee.sleep), .05 * Math.sin(time * .63));
      const blink = Math.max(bee.sleep, smooth(1 - Math.abs((time % 4.1) - 3.8) / .12)); eyes.scale.y = 1 - .9 * blink;
      mouth.scale.set(.06, Math.max(.001, .085 * bee.open), .04); mouth.visible = bee.open > .02;
      if (tongue) { tongue.visible = bee.straw > .01; tongue.scale.y = Math.max(.01, .84 * bee.straw * (1 + .03 * Math.sin(time * 9) * bee.straw)); tongue.rotation.x = -(tilt.rotation.x + head.rotation.x); }
      if (tummy) { tummy.visible = bee.full > .02; tummy.scale.setScalar(Math.max(.01, .3 + .2 * bee.full + .012 * Math.sin(time * 3))); }
      for (const { grain, r } of golden) { grain.visible = bee.pollen > .02; grain.scale.setScalar(Math.max(.001, r * bee.pollen)); }
      for (const { feeler, s } of feelers) feeler.rotation.set(.3 + .1 * Math.sin(time * 1.6 + s) + .5 * bee.sleep, 0, -s * (.35 + .08 * Math.sin(time * 1.2)));
      chain.forEach((part, i) => { part.rotation.x = .05 * Math.sin(time * 1.5 - i * .6) + (i ? .1 : 0) * bee.rear; });
      for (const { leg, s, beat: start } of legs) leg.rotation.set(lean * .95 - .5 * bee.bow + .42 * bee.walk * Math.sin(steps + start) + .5 * flap * (1 - bee.rear), 0, s * .22);
      for (const one of arms) { // like the wings, an arm follows its channel at a calm speed
        const { arm, s } = one; one.up += Math.max(-dt * 2.4, Math.min(dt * 2.4, Math.max(bee.cheer, s > 0 ? bee.wave : 0) - one.up));
        const up = one.up, swing = .3 * up * Math.sin(time * 6 + (s > 0 ? 0 : 1));
        arm.rotation.set(lean * .75 * (1 - up) + lean * .95 * up + .42 * bee.walk * Math.sin(steps + (s > 0 ? Math.PI : 0)), 0, s * (.3 + 2.1 * up) + swing);
      }
      // At rest her wings lie back along her body; flying, they open and beat.
      for (const { wing, s } of wings) wing.rotation.set(0, s * lerp(1.12, .12, flap), s * (.12 + .04 * breath + flap * (.16 + .4 * Math.sin(beat))));
    },
    reset() { time = beat = steps = beating = 0; for (const one of arms) one.up = 0; Object.assign(bee, REST); bee.update(0); },
  };
  bee.reset();
  return bee;
}

/** One small bee as a single coloured geometry, for a crowd of instances: up is +z, ahead is +y. */
export function crowdBeeShape(THREE) {
  const positions = [], colors = [], color = new THREE.Color(), at = new THREE.Vector3();
  const add = (tint, x, y, z, sx, sy, sz, detail = 0) => {
    const shape = new THREE.IcosahedronGeometry(1, detail).attributes.position; color.set(tint);
    for (let i = 0; i < shape.count; i++) { at.fromBufferAttribute(shape, i); positions.push(at.x * sx + x, at.y * sy + y, at.z * sz + z); colors.push(color.r, color.g, color.b); }
  };
  add(PALETTE.fur, 0, .5, .28, .27, .25, .25, 1); add(PALETTE.fur, 0, .1, .22, .23, .23, .22);
  for (const [i, r] of [.25, .24, .2, .13].entries()) add(i % 2 ? PALETTE.stripe : PALETTE.fur, 0, -.14 - i * .17, .2, r, .16, r);
  for (const s of [-1, 1]) { add(0xe2f4ff, s * .32, -.12, .44, .16, .36, .02); add(PALETTE.stripe, s * .11, .7, .34, .055, .05, .08); add(PALETTE.stripe, s * .12, .66, .56, .025, .025, .12); add(PALETTE.stripe, s * .26, .14, .05, .12, .03, .03); add(PALETTE.stripe, s * .26, -.1, .05, .12, .03, .03); }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); shape.computeVertexNormals();
  return shape;
}
