import { addGroup } from '../../core/geometry.js';
import { createPainter } from '../../core/painter.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { hold, smooth, turnToward } from '../../core/story-timeline.js';

// The monkeys of the story, as round and soft as on the cover: every joint is one painted,
// smoothly shaded mesh, so a whole monkey costs about 45 draw calls. +Z is forward; a monkey's right
// hand is at -X. Everything a scene wants from one goes through `state` (see CHANNELS).
export const PALETTES = Object.freeze({
  miko: { fur: 0xa9602f, dark: 0x83451f, light: 0xbd7340, face: 0xf7d2a4, inner: 0xe9a583, eyes: 0x6b3a1c },
  lulu: { fur: 0x76503c, dark: 0x573828, light: 0x8a614a, face: 0xefc9a2, inner: 0xd99a80, eyes: 0x4a2c1c },
  koko: { fur: 0xcf9548, dark: 0xa4702f, light: 0xe0ac62, face: 0xffe0b4, inner: 0xf0b086, eyes: 0x64421e },
});
/** What the whole body does; the strongest ones share the body between them. */
const BODY = ['walk', 'climb', 'leap', 'fly', 'hover', 'sit', 'hang', 'flap', 'slip', 'peck'];
/** What is laid on top: head, arms and face. */
const MOOD = ['look', 'down', 'gaze', 'reach', 'wave', 'hold', 'joy', 'sad', 'talk', 'sleep', 'hug', 'spread', 'cry'];
/** The fairy's magic and what grows out of it, each 0 (a monkey) to 1: wings, short arms, short legs, a beak. */
export const MAGIC = Object.freeze(['wings', 'shortArms', 'shortLegs', 'beak']);
/** What he has become at his worst (scenes 7 to 9), and plain Miko again. */
export const BIRDISH = Object.freeze({ wings: 1, shortArms: 1, shortLegs: 1, beak: 1 }), HIMSELF = Object.freeze({ wings: 0, shortArms: 0, shortLegs: 0, beak: 0 });
export const SHRUNK = .46; // how much is left of his arms and legs at shortArms and shortLegs 1
export const CHANNELS = Object.freeze([...BODY, ...MOOD, ...MAGIC]);
export const PELVIS = .66; // how high the hips are when a monkey stands
export const GRIP = 2.16; // how far above its feet a hanging monkey holds on

// Joint angles of each body pose: shoulder forward/back (x), out (z), elbow, hip, hip out, knee, foot,
// chest, head, and how far the hips sink. `side` -1 or 1, `w` a wave that runs opposite on the two sides.
const POSES = {
  walk: (side, w) => ({ sx: -.25 + .55 * w, sz: .18, el: -.55, hx: -.62 * w, hz: .05, kn: .2 + .75 * Math.max(0, w), ft: -.1, chest: .1, head: -.06, sink: .02 }),
  climb: (side, w) => ({ sx: -2.45 - .42 * w, sz: .16, el: -.5 + .34 * w, hx: -1.12 - .42 * w, hz: .34, kn: 1.5 + .36 * w, ft: -.35, chest: -.04, head: -.42, sink: .05 }),
  leap: (side) => ({ sx: -2.1, sz: .62, el: -.25, hx: side < 0 ? -1.05 : .5, hz: .12, kn: side < 0 ? .8 : .55, ft: .25, chest: .16, head: -.2, sink: 0 }),
  fly: (side, w, slow) => ({ sx: -.15 + .08 * slow, sz: 1.0, el: -.3, hx: .28 + .09 * slow * side, hz: .1, kn: .35, ft: .5, chest: .06, head: -.95, sink: 0 }),
  hover: (side, w, slow) => ({ sx: -.35, sz: .75 + .08 * slow, el: -.5, hx: -.28 + .12 * slow * side, hz: .08, kn: .55, ft: .3, chest: .05, head: -.05, sink: 0 }),
  sit: () => ({ sx: -.72, sz: .1, el: -.45, hx: -1.95, hz: .26, kn: 1.72, ft: .2, chest: .08, head: -.05, sink: .39 }),
  hang: (side, w, slow) => ({ sx: -2.98, sz: .1, el: -.1, hx: -.25 + .16 * slow, hz: .08, kn: .6 - .12 * slow, ft: .2, chest: -.05, head: -.12, sink: 0 }),
  flap: (side, w, slow, quick) => ({ sx: -.15, sz: 1.42 + .55 * quick, el: -.12, hx: -.1, hz: .1, kn: .22, ft: -.1, chest: -.04, head: -.22, sink: .03 }),
  // Bent right over, mouth to the food, with the legs still upright.
  peck: (side, w, slow, quick) => ({ sx: .55, sz: .5, el: -.5, hx: -1.12, hz: .08, kn: .1, ft: -.05, chest: .1 + .07 * quick, head: -.42 + .17 * quick, sink: 0 }),
  slip: (side, w, slow, quick) => ({ sx: -2.5 + .25 * quick * side, sz: .3, el: -.35, hx: -.8, hz: .5, kn: 1.1, ft: -.3, chest: -.06, head: -.3, sink: .05 }),
};
const REST = { sx: -.1, sz: .17, el: -.3, hx: 0, hz: .03, kn: .05, ft: -.05, chest: .02, head: 0, sink: 0 };
const KEYS = Object.keys(REST);

/** A limb one piece long: round at both ends, `a` thick at the top and `b` at the bottom. */
function limb(THREE, a, b, length, bulge = 1) {
  const points = [];
  for (let i = 0; i <= 4; i++) { const t = i / 4 * Math.PI / 2; points.push(new THREE.Vector2(Math.max(.001, b * Math.sin(t)), -length - b * Math.cos(t))); }
  points.push(new THREE.Vector2((a + b) / 2 * bulge, -length * .5));
  for (let i = 0; i <= 4; i++) { const t = i / 4 * Math.PI / 2; points.push(new THREE.Vector2(Math.max(.001, a * Math.cos(t)), a * Math.sin(t))); }
  return new THREE.LatheGeometry(points, 12);
}

/** The height of the muzzle's surface at (x, y) of the head: mouth and nose lie on it. */
const muzzleZ = (x, y) => .25 + .36 * Math.sqrt(Math.max(.02, 1 - (x / .34) ** 2 - ((y + .2) / .235) ** 2));

function mouthShapes(THREE) {
  // A smile (and, upside down, a frown) as a thin tube on the muzzle.
  const line = bend => {
    const points = Array.from({ length: 9 }, (_, i) => { const u = i / 4 - 1, x = u * .155, y = -.235 + bend * (u * u - .5) * .1; return new THREE.Vector3(x, y, muzzleZ(x, y) + .011); });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 14, .0135, 5);
  };
  // An open, laughing mouth: a half moon pressed on the muzzle, with a tongue in it.
  const moon = (wide, top, deep, lift, from = 0) => {
    const at = [], index = [], n = 12, m = 5;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const u = i / n * 2 - 1, x = u * wide, high = top + .035 * u * u, low = high - deep * Math.sqrt(Math.max(0, 1 - u * u)), y = high + (low - high) * (from + (1 - from) * j / m);
      at.push(x, y, muzzleZ(x, y) + lift);
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
    const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); shape.setIndex(index); shape.computeVertexNormals();
    return shape;
  };
  return { smile: line(1), frown: line(-1), open: moon(.165, -.2, .17, .006), tongue: moon(.105, -.235, .125, .014, .45) };
}

/** One silver wing for side `s`, spread out along X: the feathers hang from its leading edge. */
function wingPaint(THREE, paint, ball, s, outer) {
  const white = 0xffffff, silver = 0xcfdcf2, sky = 0x9cc3f0;
  paint.add(ball, silver, { at: [s * .3, .03, 0], turn: [0, 0, s * .12], scale: [.36, .085, .075] });
  for (let i = 0; i < 6; i++) {
    const u = i / 5, lean = outer ? .25 + u * 1.12 : .02 + u * .2, long = outer ? .36 + .1 * Math.sin(u * 3) : .31 + .06 * u, x = .06 + u * .52;
    const dx = Math.sin(lean) * long * .92, dy = -Math.cos(lean) * long * .92;
    paint.add(ball, (px, py) => (py < -.45 ? sky : py < .1 ? 0xdfeafc : white), { at: [s * (x + dx), .02 + dy, -.012 * i], turn: [0, 0, s * lean], scale: [.088, long, .022] });
  }
  for (let i = 0; i < 5; i++) paint.add(ball, i % 2 ? white : 0xeef4ff, { at: [s * (.07 + i * .12), -.1, .035], turn: [0, 0, s * .15], scale: [.078, .17, .03] });
}

/** Half a beak in one smooth piece: it narrows from `from` to one rounded point at `to` (z) and bends down by `bend`. */
function bill(THREE, { from, to, wide, over, under, y, bend }) {
  const RINGS = 16, SIDES = 20, points = [], index = [];
  const at = (u, a) => { const k = (1 - u ** 2.2) ** .75, c = Math.cos(a), n = Math.sin(a); return [wide * k * c, y - bend * u ** 2.4 + (n > 0 ? over : under) * k * n, from + (to - from) * u]; };
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) points.push(...at(1 - (1 - i / RINGS) ** 1.5, j / SIDES * Math.PI * 2));
  points.push(...at(1, 0));
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) { const a = i * SIDES + j, b = i * SIDES + (j + 1) % SIDES; if (i === RINGS - 1) index.push(a, b, RINGS * SIDES); else index.push(a, b, a + SIDES, b, b + SIDES, a + SIDES); }
  const shape = new THREE.BufferGeometry(); shape.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); shape.setIndex(index); shape.computeVertexNormals();
  return { shape, at };
}

/**
 * One monkey. `base` holds channels that are its normal condition in this scene (wings: 1).
 * `state` = { x, y, z, yaw, pitch, roll, gaze, …CHANNELS }; the monkey eases into all of them itself.
 */
export function createMonkey(THREE, scene, kit, { id, name, x = 0, y = 0, z = 0, yaw = 0, size = 1, palette = PALETTES.miko, phase = 0, base = {}, sound = () => {}, cue = 'chatter', bow = null }) {
  const { fur, dark, light, face, inner, eyes } = palette;
  const skin = new THREE.MeshLambertMaterial({ vertexColors: true }), ball = new THREE.IcosahedronGeometry(1, 3), small = new THREE.IcosahedronGeometry(1, 2);
  const part = (parent, title, draw) => { const paint = createPainter(THREE); draw(paint); const mesh = new THREE.Mesh(paint.geometry(), skin); mesh.name = title; parent.add(mesh); return mesh; };
  const object = addGroup(THREE, scene, name, x, y, z, yaw);
  object.scale.setScalar(size);
  const tilt = addGroup(THREE, object, 'Tilt', 0, PELVIS, 0);
  const body = addGroup(THREE, tilt, 'Pelvis');
  const torso = addGroup(THREE, body, 'Chest', 0, .04, 0);
  part(body, 'Hips fur', p => p.add(ball, fur, { at: [0, .03, -.01], scale: [.335, .25, .3] }));
  part(torso, 'Chest fur', p => {
    p.add(ball, (px, py) => (py > .55 ? light : fur), { at: [0, .33, 0], scale: [.35, .43, .3] });
    p.add(ball, fur, { at: [0, .6, -.01], scale: [.3, .2, .24] });
    p.add(ball, face, { at: [0, .27, .135], scale: [.25, .32, .19] });
    for (const s of [-1, 0, 1]) p.add(small, light, { at: [s * .1, .55 - Math.abs(s) * .03, .225], turn: [.5, 0, s * .5], scale: [.055, .1, .04] });
  });
  if (bow) part(torso, 'Bow', p => { for (const s of [-1, 1]) p.add(small, bow, { at: [s * .13, .69, .25], turn: [0, 0, s * .35], scale: [.13, .085, .05] }); p.add(small, 0xffffff, { at: [0, .68, .28], scale: [.05, .05, .045] }); });

  const head = addGroup(THREE, torso, 'Head', 0, 1.1, .02);
  part(head, 'Skull', p => {
    p.add(ball, (px, py, pz) => (py > .5 ? light : pz < -.55 ? dark : fur), { scale: [.6, .55, .52] });
    for (const s of [-1, 1]) p.add(ball, face, { at: [s * .155, .06, .235], turn: [0, 0, s * .12], scale: [.295, .3, .335] });
    p.add(ball, face, { at: [0, -.2, .25], scale: [.34, .235, .36] });
    for (const s of [-1, 1]) p.add(small, 0xf3a98a, { at: [s * .285, -.12, .435], turn: [0, s * .7, 0], scale: [.085, .06, .035] });
    for (const [tx, ty, tz, rx, rz, long] of [[-.1, .55, .1, .5, .55, .17], [.01, .62, .07, .35, .05, .23], [.12, .56, .09, .45, -.5, .18], [.02, .53, -.12, -.4, -.1, .17]])
      p.add(small, light, { at: [tx, ty, tz], turn: [rx, 0, rz], scale: [.075, long, .07] });
  });
  const ears = [-1, 1].map(s => {
    const ear = addGroup(THREE, head, 'Ear', s * .56, .03, -.03);
    part(ear, 'Ear shell', p => { p.add(ball, fur, { at: [s * .12, .03, 0], scale: [.225, .245, .085] }); p.add(ball, inner, { at: [s * .125, .02, .045], scale: [.155, .175, .06] }); p.add(small, face, { at: [s * .09, 0, .08], scale: [.085, .11, .038] }); });
    return ear;
  });
  const lids = [-1, 1].map(s => {
    const eye = addGroup(THREE, head, 'Eye', s * .17, .075, .532);
    part(eye, 'Eyeball', p => {
      p.add(small, 0xffffff, { turn: [0, s * .16, 0], scale: [.112, .145, .05] });
      p.add(small, eyes, { at: [-s * .012, -.006, .027], turn: [0, s * .12, 0], scale: [.082, .11, .036] });
      p.add(small, 0x1c0f0a, { at: [-s * .014, -.006, .046], scale: [.055, .078, .024] });
      p.add(small, 0xffffff, { at: [-.03, .048, .066], scale: [.027, .033, .01] });
      p.add(small, 0xfff0dc, { at: [.026, -.045, .062], scale: [.013, .016, .008] });
    });
    return eye;
  });
  const brows = [-1, 1].map(s => { const brow = addGroup(THREE, head, 'Brow', s * .175, .285, .47); part(brow, 'Brow hair', p => p.add(small, dark, { turn: [-.25, s * .2, -s * .12], scale: [.09, .024, .032] })); return brow; });
  const shapes = mouthShapes(THREE);
  const nose = addGroup(THREE, head, 'Nose');
  part(nose, 'Nose tip', p => { p.add(small, dark, { at: [0, -.085, .585], scale: [.06, .038, .036] }); });
  const mouth = (title, draw) => { const group = addGroup(THREE, head, title); part(group, `${title} paint`, draw); return group; };
  const smile = mouth('Smile', p => p.add(shapes.smile, 0x6d3320)), frown = mouth('Frown', p => p.add(shapes.frown, 0x6d3320));
  const laugh = mouth('Laugh', p => { p.add(shapes.open, 0x7a2424); p.add(shapes.tongue, 0xf08a86); });
  const beak = addGroup(THREE, head, 'Beak', 0, -.14, .5);
  const upper = bill(THREE, { from: -.16, to: .43, wide: .15, over: .1, under: .05, y: .02, bend: .085 }), amber = new THREE.Color(0xffb52e), tip = new THREE.Color(0xf49a1c), mixed = new THREE.Color();
  part(beak, 'Upper beak', p => { p.add(upper.shape, (px, py, pz) => mixed.copy(amber).lerp(tip, smooth((pz - .12) / .3)).getHex()); for (const s of [-1, 1]) p.add(small, 0x9a5a14, { at: upper.at(.56, Math.PI / 2 - s * .6), turn: [.35, 0, 0], scale: [.013, .011, .026] }); });
  const jaw = addGroup(THREE, beak, 'Lower beak', 0, -.05, 0);
  part(jaw, 'Jaw', p => p.add(bill(THREE, { from: -.14, to: .31, wide: .112, over: .03, under: .052, y: -.005, bend: .035 }).shape, 0xee9420));

  const tears = [-1, 1].map(s => { const tear = addGroup(THREE, head, 'Tear', s * .21, -.1, .55); part(tear, 'Tear drop', p => p.add(small, 0x8fd4ff, { scale: [.032, .048, .026] })); return { s, tear }; });
  const arms = [], legs = [], upperArm = limb(THREE, .12, .095, .36), lowerArm = limb(THREE, .096, .08, .31), thigh = limb(THREE, .165, .125, .29, 1.05), shin = limb(THREE, .125, .095, .25);
  for (const side of [-1, 1]) {
    const shoulder = addGroup(THREE, torso, `Shoulder ${side}`, side * .3, .6, 0);
    part(shoulder, 'Upper arm', p => p.add(upperArm, fur));
    const elbow = addGroup(THREE, shoulder, `Elbow ${side}`, 0, -.36, 0);
    part(elbow, 'Lower arm', p => p.add(lowerArm, fur));
    const hand = addGroup(THREE, elbow, `Hand ${side}`, 0, -.35, .01);
    part(hand, 'Palm', p => {
      p.add(small, face, { at: [0, -.045, 0], scale: [.098, .105, .065] });
      for (let j = 0; j < 4; j++) p.add(small, face, { at: [(j - 1.5) * .049, -.15 + .012 * Math.abs(j - 1.5), .018], turn: [-.3, 0, (j - 1.5) * .12], scale: [.03, .072, .032] });
      p.add(small, face, { at: [-side * .098, -.045, .035], turn: [-.2, 0, -side * .75], scale: [.033, .07, .034] });
    });
    arms.push({ side, shoulder, elbow, hand });
    const hip = addGroup(THREE, body, `Hip ${side}`, side * .175, -.04, 0);
    part(hip, 'Thigh', p => p.add(thigh, fur));
    const knee = addGroup(THREE, hip, `Knee ${side}`, 0, -.29, 0);
    part(knee, 'Shin', p => p.add(shin, fur));
    const foot = addGroup(THREE, knee, `Foot ${side}`, 0, -.27, .01);
    part(foot, 'Sole', p => {
      p.add(small, face, { at: [0, .005, .07], scale: [.115, .062, .185] });
      for (let j = 0; j < 4; j++) p.add(small, face, { at: [(j - 1.5) * .056, -.008, .245 - .012 * Math.abs(j - 1.5)], scale: [.033, .036, .068] });
      p.add(small, face, { at: [-side * .115, -.01, .1], turn: [0, -side * .7, 0], scale: [.036, .036, .08] });
    });
    legs.push({ side, hip, knee, foot });
  }
  const tail = [];
  let link = addGroup(THREE, body, 'Tail base', 0, .02, -.25);
  for (let i = 0; i < 11; i++) {
    const next = addGroup(THREE, link, `Tail link ${i}`, 0, 0, i ? -.135 : 0), r = .075 - i * .0028;
    part(next, 'Tail fur', p => p.add(small, i > 8 ? dark : fur, { at: [0, 0, -.068], scale: [r, r, .108] }));
    tail.push(next); link = next;
  }
  const wings = addGroup(THREE, torso, 'Wings', 0, .52, -.24);
  const wing = [-1, 1].map(s => {
    const root = addGroup(THREE, wings, 'Wing', s * .1, 0, 0), tip = addGroup(THREE, root, 'Wing tip', s * .6, .06, 0);
    part(root, 'Inner feathers', p => wingPaint(THREE, p, small, s, false)); part(tip, 'Outer feathers', p => wingPaint(THREE, p, small, s, true));
    return { s, root, tip };
  });
  const hit = createHitBox(THREE, object, { y: 1.15, radius: 1.05 });

  const base_ = { ...base }, home = { x, y, z, yaw, pitch: 0, roll: 0 };
  const state = { ...home }, now = {};
  for (const key of CHANNELS) state[key] = now[key] = base_[key] ?? 0;
  let age = phase, gait = 0, beat = 0, heading = yaw, blink = phase, tapped = 0, wanted = 0, step = 0;
  const tap = createTapReaction({ duration: 2.2, apply(p) { wanted = hold(p * 2.2, [0, 1.45], .55); }, rest() { wanted = 0; } });
  const goal = new THREE.Quaternion(), euler = new THREE.Euler(), last = new THREE.Vector3(x, y, z), rest = {}, pose = {};
  const turn = (joint, a = 0, b = 0, c = 0) => { goal.setFromEuler(euler.set(a, b, c)); if (step >= 0) joint.quaternion.rotateTowards(goal, 5.6 * step); else joint.quaternion.copy(goal); };
  const grow = (group, k) => { group.visible = k > .02; group.scale.setScalar(Math.max(.02, k)); };
  /** Everything back to the home spot and the scene's normal condition. */
  function home_() { Object.assign(state, home); for (const key of CHANNELS) state[key] = base_[key] ?? 0; }

  function update(dt) {
    age += dt; blink += dt; tap.update(dt);
    const far = Math.hypot(state.x - last.x, state.y - last.y, state.z - last.z) > .6; // put somewhere else in the dark of a cut
    last.set(state.x, state.y, state.z);
    step = dt > 0 && !far ? dt : -1;
    const ease = step < 0 ? Infinity : dt * 3.4;
    for (const key of CHANNELS) now[key] += Math.max(-ease, Math.min(ease, state[key] - now[key]));
    tapped += Math.max(-dt * 2.6, Math.min(dt * 2.6, wanted - tapped));
    const m = now, joy = Math.max(m.joy, tapped * (1 - Math.max(m.fly, m.hang, m.climb)) * (1 - m.sad)), merry = Math.max(m.joy, tapped);
    heading = step < 0 ? state.yaw : turnToward(heading, state.yaw, dt, 3.6);
    gait += dt * (7.4 * m.walk + 7 * m.climb + 9 * m.slip + 5 * (1 - Math.max(m.walk, m.climb, m.slip)));
    beat += dt * (3.4 + 3.2 * Math.max(m.fly, m.hover) + 2 * m.hover);
    const slow = Math.sin(age * 2.1), quick = Math.sin(age * 8.5);
    let total = 0;
    for (const key of BODY) total += m[key];
    const share = total > 1 ? 1 / total : 1, still = Math.max(0, 1 - total);
    const reach = 1 - (1 - SHRUNK) * smooth(m.shortArms), stride = 1 - (1 - SHRUNK) * smooth(m.shortLegs); // how long his limbs are
    for (const arm of arms) {
      const { side } = arm, leg = legs[side < 0 ? 0 : 1], w = Math.sin(gait + (side < 0 ? 0 : Math.PI));
      for (const key of KEYS) rest[key] = REST[key] * still;
      for (const key of BODY) if (m[key] > .001) { const angles = POSES[key](side, w, slow, quick); for (const k of KEYS) rest[k] += angles[k] * m[key] * share; }
      Object.assign(pose, rest);
      // Arms busy with something take over from the body's pose.
      const over = (k, sx, sz, el) => { if (k > .001) { pose.sx += (sx - pose.sx) * k; pose.sz += (sz - pose.sz) * k; pose.el += (el - pose.el) * k; } };
      over(joy, -2.55, .42, -.35 - .22 * Math.sin(age * 7));
      over(m.hold, -1.05, -.12, -1.0); over(m.hug, -1.35, .3 - .15 * slow, -.75);
      if (side < 0) { over(m.reach, -2.75, .1, -.08); over(m.wave, -2.5, .42, -.5 - .34 * Math.sin(age * 7)); }
      over(m.sad * still, -.02, .07, -.12);
      turn(arm.shoulder, pose.sx, 0, side * pose.sz); turn(arm.elbow, pose.el); turn(arm.hand, -.08 + .2 * m.climb, 0, 0);
      turn(leg.hip, pose.hx, 0, side * pose.hz); turn(leg.knee, pose.kn); turn(leg.foot, pose.ft);
      arm.shoulder.scale.setScalar(reach); leg.hip.scale.setScalar(stride);
    }
    const hop = joy * still * .15 * Math.sin(age * 4.4) ** 2, pitch = state.pitch + (1.12 * m.fly + 1.08 * m.peck) * share;
    object.position.set(state.x, state.y + hop * size, state.z); object.rotation.y = heading;
    turn(tilt, pitch, 0, state.roll);
    tilt.position.y = .04 + (PELVIS - .04) * stride;
    body.position.y = -rest.sink * stride + .018 * Math.sin(age * 2.4) * still + .035 * m.walk * Math.sin(gait) ** 2 + .05 * Math.max(m.fly, m.hover) * Math.sin(beat);
    turn(torso, rest.chest + .14 * m.sad, .04 * slow * m.walk, .03 * Math.sin(age * 1.7) * still);
    turn(head, rest.head - .42 * m.look + .5 * m.down - .1 * joy + .3 * m.sad + .32 * m.sleep, .75 * m.gaze + .14 * Math.sin(age * .8) * still, .05 * Math.sin(age * 1.3) + .2 * m.sleep);
    for (const s of [0, 1]) turn(ears[s], 0, (s ? -1 : 1) * (.3 + .12 * joy), (s ? -1 : 1) * (.3 * m.sad + .05 * Math.sin(age * 2 + s)));
    const trail = Math.max(m.fly, m.leap), long = tail.length;
    tail.forEach((joint, i) => turn(joint, (i === 0 ? -.55 + .5 * trail - .25 * m.sad : i < 5 ? .2 : .42) * (1 - .55 * trail) * (i < 5 || !m.sad ? 1 : 1 - .5 * m.sad), .1 * Math.sin(age * 2 + i * .6) * (1 + i / long), 0));
    // Wings: folded behind the back, or beating.
    grow(wings, smooth(m.wings) * (1 + .12 * Math.sin(Math.PI * m.wings)));
    const air = Math.max(m.fly, m.hover), glad = .25 * joy, open = Math.max(air, glad, .85 * m.spread);
    for (const { s, root, tip } of wing) { const stroke = Math.sin(beat) * .62 * air + Math.sin(age * 6) * .2 * glad; turn(root, 0, s * (1.02 * (1 - open) + .12 * open + stroke), -s * .5 * (1 - open)); turn(tip, 0, s * (.45 * (1 - open) + .55 * Math.sin(beat - .8) * .6 * air), -s * .35 * (1 - open)); }
    // The face.
    const shut = Math.max(m.sleep, 1 - smooth(Math.abs((blink % 4.6) - 4.2) / .1)), laughing = Math.max(merry * .95, m.talk * (.55 + .45 * Math.sin(age * 9)), .8 * m.leap) * (1 - m.sad);
    for (const eye of lids) eye.scale.y = 1 - .9 * shut;
    brows.forEach((brow, i) => { brow.rotation.z = (i ? -1 : 1) * .42 * m.sad; brow.position.y = .285 + .035 * Math.max(merry, m.look) - .01 * m.sad; });
    for (const { s, tear } of tears) { const fall = (age * .55 + (s > 0 ? .5 : 0)) % 1; tear.position.set(s * (.2 + .05 * fall), -.07 - .3 * fall, .575 - .05 * fall - .16 * fall * fall); tear.visible = m.cry > .3; tear.scale.setScalar(Math.max(.02, m.cry * Math.sin(Math.PI * Math.min(1, fall * 1.1 + .05)))); }
    const lips = 1 - smooth(m.beak * 1.6);
    nose.visible = lips > .5; smile.visible = lips > .5 && laughing < .25 && m.sad < .5; frown.visible = lips > .5 && m.sad >= .5; laugh.visible = lips > .5 && laughing >= .25;
    grow(beak, smooth(m.beak)); turn(jaw, .42 * Math.max(merry, m.talk * (.5 + .5 * Math.sin(age * 9))));
  }
  const monkey = { id, name, set base(next) { Object.assign(base_, next); }, object, hit, body, torso, head, arms, legs, wings, state, get base() { return base_; }, home, size,
    get busy() { return tap.active || tapped > .01; },
    get magic() { return Object.fromEntries(MAGIC.map(key => [key, now[key]])); },
    onTap() { tap.trigger(); sound(now.beak > .5 ? 'tweet' : cue); },
    idle: home_, update,
    reset() { age = blink = phase; gait = beat = 0; tapped = wanted = 0; tap.reset(); home_(); Object.assign(now, Object.fromEntries(CHANNELS.map(key => [key, state[key]]))); heading = yaw; last.set(1e3, 0, 0); update(0); } };
  monkey.reset();
  return monkey;
}
