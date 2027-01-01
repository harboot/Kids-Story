import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';
import { hash2, pickTone } from '../../core/terrain.js';
import { growingTube } from './beanstalk.js';
import { reactiveProp } from './farm-activities.js';

export function createGoldenHen(THREE, scene, kit, sound, position) {
  const { round, box } = kit, GOLD = 0xe7ac38, PALE = 0xffe7a6, DEEP = 0xd9952e, CORAL = 0xd45f4c, DARK = 0x3f2f33;
  const group = (name, x, y, z, parent = scene) => addGroup(THREE, parent, name, x, y, z), plume = new THREE.IcosahedronGeometry(1, 1);
  const hen = group('Golden hen', position.x, position.y, position.z), henBody = group('Hen bounce', 0, 0, 0, hen), body = createPainter(THREE);
  // A plump golden hen: overlapping feathers, a pale breast, a fan of a tail, comb and wattles.
  body.add(new THREE.SphereGeometry(1, 18, 12), (x, y, z) => (z > .35 && y < .5 ? PALE : pickTone([0xf2c34f, 0xf6ce62, 0xecb945], hash2(Math.round(x * 6), Math.round(y * 6 + z * 5)))), { at: [0, .44, 0], turn: [-.18, 0, 0], scale: [.4, .33, .47] });
  for (let row = 0; row < 4; row++) for (let k = -2; k <= 2; k++) body.add(plume, pickTone([0xf2c34f, 0xe3a838, 0xf9d878], hash2(row, k)), { at: [k * .125, .73 - .02 * k * k - row * .03, .1 - row * .15], turn: [-.5 - row * .1, k * .2, 0], scale: [.085, .035, .13] });
  for (let k = -3; k <= 3; k++) body.add(plume, k % 2 ? GOLD : 0xf7d06a, { at: [k * .055, .82 - Math.abs(k) * .03, -.5], turn: [-1.0, k * .2, k * -.16], scale: [.07, .04, .27 - Math.abs(k) * .02] });
  body.add(round, 0xf6ce62, { at: [0, .66, .24], turn: [-.5, 0, 0], scale: [.22, .25, .2] }).add(round, 0xf9d878, { at: [0, .82, .3], scale: [.19, .19, .19] });
  for (let k = 0; k < 9; k++) { const a = (k - 4) * .42; body.add(plume, k % 2 ? GOLD : 0xf9d878, { at: [Math.sin(a) * .2, .6, .24 + Math.cos(a) * .17], turn: [1.1, a, 0], scale: [.05, .03, .11] }); }
  body.add(new THREE.ConeGeometry(1, 1, 6), DEEP, { at: [0, .81, .54], turn: [Math.PI / 2 + .1, 0, 0], scale: [.06, .16, .05] });
  for (let i = 0; i < 4; i++) body.add(round, CORAL, { at: [0, 1.03 - Math.abs(i - 1) * .025, .4 - i * .075], scale: [.032, .075, .05] });
  for (const side of [-1, 1]) {
    body.add(round, CORAL, { at: [side * .03, .69, .49], scale: [.03, .06, .03] }).add(round, 0xffffff, { at: [side * .135, .855, .42], scale: [.045, .052, .04] }).add(round, DARK, { at: [side * .15, .857, .445], scale: [.028, .036, .026] }).add(round, 0xffffff, { at: [side * .158, .872, .464], scale: [.01, .011, .008] }).add(round, 0xf2a88a, { at: [side * .13, .78, .43], scale: [.035, .022, .02] });
  }
  body.mesh('Golden feathers', henBody, { flatShading: true });
  // Each leg swings from its hip, so she can walk.
  const legs = [-1, 1].map(side => {
    const leg = group('Golden hen leg', side * .126, .26, .06, henBody), paint = createPainter(THREE);
    paint.add(round, 0xf2c34f, { at: [0, .01, 0], scale: [.08, .09, .08] }).add(box, DEEP, { at: [0, -.13, 0], scale: [.036, .22, .036] });
    for (const k of [-1, 0, 1]) paint.add(box, DEEP, { at: [k * .035, -.243, .06], turn: [0, k * .4, 0], scale: [.03, .03, .15] });
    paint.add(box, DEEP, { at: [0, -.243, -.04], scale: [.03, .03, .07] }).mesh('Leg', leg, { flatShading: true });
    return leg;
  });
  /** `amount` 0..1 of a walk at `phase` radians; the legs step in turn. */
  const step = (phase, amount) => legs.forEach((leg, i) => {
    const swing = Math.sin(phase) * (i ? -1 : 1);
    leg.rotation.x = .6 * swing * amount;
    leg.position.y = .26 + .07 * Math.max(0, -Math.cos(phase) * (i ? -1 : 1)) * amount;
  });
  const wings = [-1, 1].map(side => {
    const wing = group('Golden hen wing', side * .29, .52, 0, henBody), paint = createPainter(THREE);
    paint.add(round, 0xf4c757, { at: [side * .07, -.02, .03], scale: [.11, .17, .24] });
    for (let row = 0; row < 3; row++) for (let k = 0; k < 4; k++) paint.add(plume, pickTone([GOLD, 0xf9d878, 0xe3a838], hash2(row, k + 3)), { at: [side * (.12 + .02 * row), .05 - k * .07, .08 - row * .14], turn: [.25, side * .08, 0], scale: [.04, .05, .14] });
    paint.mesh('Wing', wing, { flatShading: true });
    return wing;
  });
  const henTap = reactiveProp('golden-hen', hen, createHitBox(THREE, hen, { y: .53, radius: .61 }),
    () => sound('goldHen'), (weight, t) => {
      henBody.position.y = weight * .17 * Math.sin(t * 11) ** 2;
      wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * weight * .43 * Math.sin(t * 14); });
    }, () => { henBody.position.y = 0; wings.forEach(wing => { wing.rotation.z = 0; }); });

  let flapping = false;
  /** `amount` 0..1 of beating wings (in a film, on top of her tap). */
  const flap = (time, amount) => { if (amount > .001 || flapping) wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * amount * (.5 + .45 * Math.sin(time * 15)); }); flapping = amount > .001; };
  return { hen, henBody, henTap, step, flap };
}

/** The golden egg itself; its centre is .242 above whatever it lies on. */
export function addGoldenEggShape({ mesh, matte, round }, parent) {
  mesh(round, matte(0xffd45e), 0, 0, 0, .18, .242, .179, parent);
  mesh(round, matte(0xffe594), -.03, .05, .03, .158, .192, .157, parent);
  mesh(round, matte(0xfff8dc), -.085, .09, .125, .036, .07, .025, parent);
}

/** The singing harp. `play(time, amount)`: her strings, notes and song, by the story or by a tap. */
export function createGoldenHarp(THREE, scene, { mesh, matte, round, box }, sound, position) {
  const group = (name, x, y, z, parent = scene) => addGroup(THREE, parent, name, x, y, z), bright = matte(0xfff0b4);
  const harp = group('Golden harp', position.x, position.y, position.z);
  // A golden harp with a sleeping lady's head on its pillar, leaves along the neck and a carved foot.
  const carved = createPainter(THREE), line = points => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), ball = new THREE.IcosahedronGeometry(1, 2), GOLD = 0xe7ac38, LIGHT = 0xffdc75, DEEP = 0xc98a2a;
  carved.add(growingTube(THREE, line([[-.47, .13, 0], [-.57, .6, 0], [-.56, 1.2, 0], [-.5, 1.72, 0]]), 26, 9, t => .085 - .02 * Math.sin(Math.PI * t)), GOLD)
    .add(growingTube(THREE, line([[-.5, 1.68, 0], [-.2, 1.62, 0], [.12, 1.36, 0], [.42, 1.42, 0], [.66, 1.5, 0], [.7, 1.32, 0], [.58, 1.27, 0]]), 34, 9, t => .085 - .035 * t), LIGHT)
    .add(growingTube(THREE, line([[-.45, .12, 0], [.05, .3, 0], [.4, .72, 0], [.6, 1.36, 0]]), 26, 9, t => .13 - .05 * t), DEEP);
  for (let k = 0; k < 9; k++) carved.add(ball, k % 2 ? LIGHT : DEEP, { at: [-.56 + .02 * Math.sin(k), .28 + k * .15, .075], turn: [0, 0, k % 2 ? .6 : -.6], scale: [.03, .07, .018] });
  for (let k = 0; k < 6; k++) carved.add(ball, LIGHT, { at: [-.22 + k * .15, 1.66 - .24 * Math.sin(k * .62) + (k > 3 ? .12 : 0), .06], turn: [0, 0, .5 * (k % 2 ? 1 : -1)], scale: [.07, .032, .02] });
  carved.add(box, DEEP, { at: [0, .03, 0], scale: [1.3, .07, .56] }).add(box, GOLD, { at: [0, .1, 0], scale: [1.18, .09, .44] });
  for (const side of [-1, 1]) for (const end of [-1, 1]) carved.add(ball, LIGHT, { at: [side * .58, .05, end * .22], scale: [.08, .06, .08] });
  const head = [-.52, 1.93, .02];
  carved.add(ball, 0xf6c958, { at: head, scale: [.15, .18, .15] }).add(ball, DEEP, { at: [head[0], head[1] + .05, head[2] - .04], scale: [.175, .19, .16] }).add(ball, 0xf6c958, { at: [head[0], head[1] - .01, head[2] + .035], scale: [.135, .155, .13] });
  for (let k = -3; k <= 3; k++) carved.add(ball, k % 2 ? GOLD : LIGHT, { at: [head[0] + k * .05, head[1] + .16 - k * k * .012, head[2] + .06], scale: [.035, .04, .035] });
  for (const side of [-1, 1]) { for (let k = 0; k < 4; k++) carved.add(ball, k % 2 ? GOLD : DEEP, { at: [head[0] + side * (.15 - k * .008), head[1] - .02 - k * .075, head[2]], scale: [.05, .055, .06] }); carved.add(box, 0x6b4416, { at: [head[0] + side * .055, head[1] + .02, head[2] + .158], turn: [0, side * .3, side * -.15], scale: [.055, .012, .012] }).add(ball, 0xf0a064, { at: [head[0] + side * .08, head[1] - .045, head[2] + .135], scale: [.028, .018, .015] }); }
  carved.add(ball, LIGHT, { at: [head[0], head[1] - .025, head[2] + .165], scale: [.017, .026, .02] }).add(ball, 0xb9553c, { at: [head[0], head[1] - .085, head[2] + .148], scale: [.032, .013, .014] });
  carved.mesh('Carved golden frame', harp, { flatShading: true });
  // Awake: open eyes over the painted lashes, and a mouth that sings.
  const awake = group('Harp waking eyes', ...head, harp), eyes = createPainter(THREE), lips = group('Harp singing mouth', head[0], head[1] - .088, head[2] + .15, harp);
  for (const side of [-1, 1]) eyes.add(ball, 0xfffaf0, { at: [side * .055, .024, .14], scale: [.034, .036, .022] }).add(ball, 0x5b3a1a, { at: [side * .053, .024, .158], scale: [.018, .022, .01] });
  eyes.mesh('Open eyes', awake, { flatShading: true });
  createPainter(THREE).add(ball, 0x8d3a30, { at: [0, 0, 0], scale: [.03, .036, .016] }).mesh('Open mouth', lips, { flatShading: true });
  const strings = [];
  for (let i = 0; i < 8; i++) {
    const x = -.43 + i * .122, low = .19 + i * .059, high = 1.68 - i * .05;
    const string = group('Harp string', x, (low + high) / 2, .013, harp);
    mesh(box, bright, 0, 0, 0, .022, high - low, .023, string);
    strings.push(string);
  }
  const notes = [0, 1, 2, 3].map(i => {
    const note = group('Golden music note', 0, 0, .15, harp);
    mesh(round, bright, 0, 0, 0, .085, .062, .034, note);
    mesh(box, bright, .053, .105, 0, .031, .24, .028, note);
    mesh(box, bright, .099, .213, 0, .107, .035, .028, note).rotation.z = -.29 * (1 + i % 2);
    return note;
  });
  const musicPose = (phase, amount) => {
    awake.visible = lips.visible = amount > .04;
    lips.scale.set(1, .35 + .65 * Math.abs(Math.sin(phase * 5.3)), 1);
    strings.forEach((string, i) => { string.rotation.x = amount * .081 * Math.sin(phase * 12 - i * .72); });
    notes.forEach((note, i) => {
      const rise = (phase * .61 + i * .255) % 1;
      note.visible = amount > .04;
      note.position.set(.12 + rise * .71, 1.45 + rise * .71, .17 + i * .12);
      note.scale.setScalar(Math.max(.01, Math.sin(rise * Math.PI) * amount));
    });
  };
  let tapTime = 0, pluck = 0;
  const harpTap = reactiveProp('golden-harp', harp, createHitBox(THREE, harp, { y: .89, radius: .74 }),
    () => sound('goldHarp'), (weight, t) => { pluck = weight; tapTime = t * 3; }, () => { pluck = tapTime = 0; });
  const play = (time, amount) => musicPose(amount > pluck ? time : tapTime, Math.max(amount, pluck));
  return { harp, harpTap, play };
}

export function createKitchenTreasures(THREE, scene, kit, sound, layout) {
  const group = (name, x, y, z, parent = scene) => addGroup(THREE, parent, name, x, y, z);
  const { hen, henBody, henTap, step, flap } = createGoldenHen(THREE, scene, kit, sound, layout.hen);
  const egg = group('Golden egg', layout.hen.x - .46, layout.hen.y + .225, layout.hen.z + .46);
  const eggBody = group('Golden egg wobble', 0, 0, 0, egg);
  addGoldenEggShape(kit, eggBody);
  const eggTap = reactiveProp('golden-egg', egg, createHitBox(THREE, egg, { radius: .29 }),
    () => sound('goldEgg'), (weight, t) => { eggBody.rotation.z = .41 * weight * Math.sin(t * 12); eggBody.position.y = .24 * weight; },
    () => { eggBody.rotation.z = eggBody.position.y = 0; });

  const { harp, harpTap, play } = createGoldenHarp(THREE, scene, kit, sound, layout.harp);

  return {
    hen, egg, harp, step, flap, props: [henTap, eggTap, harpTap],
    update(dt, time, orchestra, laying) {
      for (const prop of this.props) prop.update(dt);
      henBody.rotation.x = -.2 * hold(laying, [.16, .4], .21);
      play(time, orchestra);
    },
  };
}
