import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createNeckTube, featherGeometry, loftGeometry, mixTable, scaleTable, sectionAt, skinPoint, webGeometry } from './bird-shapes.js';

// The birds of The Ugly Duckling: one rig for every duck, duckling and swan (original
// designs, faceted low poly; shapes in bird-shapes.js). A bird faces +z with its feet at
// y = 0 and is built from joint groups that `pose()` turns each frame:
//   object › model › body › (tail, shoulders › wings, neck › … › head › beak, eyes), legs › feet
// The body and head are painted skins, the neck one tube that bends through its joints,
// and the wings real ones: folded along the body, or opened wide with a row of feathers.
// KINDS sets the proportions and colours; `growth` (0…1) blends the grey duckling (a
// plump, downy cygnet with a big head and stubby wings) toward a young swan (the Spring
// Wings scene) and the grown swan he becomes, who keeps the little curl on his crown.
//
// Tables are [z, half width, half height, centre height] rows, tail to breast and back of
// the head to the beak, in units of the bird's own radii.
const DOWNY = [[-1.02, .08, .08, .5], [-.88, .4, .38, .3], [-.58, .8, .78, .08], [-.18, 1, 1, 0], [.24, 1, 1.02, .02], [.6, .84, .9, .1], [.86, .52, .6, .2], [1, .14, .18, .28]];
const BOAT = [[-1.24, .05, .05, .72], [-1.02, .3, .18, .5], [-.76, .62, .5, .2], [-.32, .93, .9, .03], [.12, 1, 1, 0], [.54, .88, .98, .06], [.84, .56, .7, .2], [1, .16, .24, .34]];
const DUCK = mixTable(DOWNY, BOAT, .6);
const ROUND_HEAD = [[-1, .2, .2, .02], [-.82, .64, .62, .02], [-.4, .96, .95, .04], [.05, 1.02, 1, .03], [.45, .9, .86, 0], [.76, .62, .56, -.06], [.98, .32, .24, -.12]];
const SWAN_HEAD = [[-1.08, .2, .2, -.04], [-.84, .6, .6, 0], [-.36, .9, .9, .05], [.1, .94, .92, .05], [.5, .78, .74, 0], [.9, .52, .46, -.08], [1.16, .34, .3, -.12]];
const BILL = [[-.12, .4, .22, .03], [.25, .4, .15, 0], [.65, .45, .1, -.03], [.92, .38, .07, -.02], [1.06, .12, .04, .01]];
const SWAN_BEAK = [[-.12, .4, .3, .05], [.25, .31, .23, .04], [.7, .27, .14, -.02], [.95, .21, .09, -.05], [1.08, .07, .05, -.07]];
// How the neck carries itself: the angle from upright (forward is positive) at its base,
// middle and top; `head` is the angle of the head itself (0 = level, positive = down).
const DUCK_NECK = {
  rest: [.32, .02, .08, 0], bow: [.6, .85, 1.25, .75], stretch: [.22, .08, .06, -.12], peck: [1.05, 1.5, 1.9, 1.05],
  huddle: [.5, -.35, .4, .2], proud: [.12, -.14, 0, -.05], curl: [-.1, -.8, -.5, .45], fly: [1.05, 1.12, 1.15, .05],
};
const SWAN_NECK = {
  rest: [.72, -.42, .5, .02], bow: [.62, .62, 1.95, .95], stretch: [.4, .1, .14, -.1], peck: [1.15, 1.6, 2.2, 1.2],
  huddle: [.7, -1, .9, .3], proud: [.5, -.6, .42, -.03], curl: [1.1, 1.7, 2.3, 1.3], fly: [1.22, 1.3, 1.34, .08],
};
const KINDS = {
  mother: { name: 'Mother Duck', scale: 1, body: [.42, .34, .62], neck: [.44, .17], head: .24, beak: .22, wing: [.82, .4], shape: DUCK,
    back: 0xf6f1e6, belly: 0xfffdf6, face: 0xfffdf6, feather: 0xf0eadc, tip: 0xd9cfbb, bill: 0xf2a13a, feet: 0xf0983a, lid: 0xe6ddcb },
  chick: { name: 'Yellow duckling', scale: .62, body: [.38, .34, .45], neck: [.34, .19], head: .29, beak: .15, wing: [.36, .24], shape: DOWNY,
    back: 0xf2c63a, belly: 0xfcec9c, face: 0xfae06a, feather: 0xeebb34, tip: 0xdda22a, bill: 0xef9a3a, feet: 0xef9a3a, lid: 0xe0ac2e, blush: 0xf4a65a },
  ugly: { name: 'Grey duckling', scale: 1.12, body: [.39, .35, .48], neck: [.35, .19], head: .28, beak: .17, wing: [.4, .27], shape: DOWNY,
    back: 0x86807d, belly: 0xd8d1c5, face: 0xb4ada5, feather: 0x77716f, tip: 0x5e5957, bill: 0x4b474a, feet: 0x5b5452, lid: 0x716b69, blush: 0xc99a94 },
  swan: { name: 'Swan', scale: 1.3, body: [.46, .37, .78], neck: [1.2, .105], head: .2, beak: .22, wing: [1, .47], shape: BOAT,
    back: 0xffffff, belly: 0xdde6f0, face: 0xffffff, feather: 0xf7f9fc, tip: 0xd9e2ec, bill: 0xf08a3a, feet: 0x3d3a3a, lid: 0xe9eef4, blush: 0xf8d4d2 },
  wild: { name: 'Wild duck', scale: .95, body: [.4, .32, .6], neck: [.45, .155], head: .23, beak: .21, wing: [.82, .38], shape: DUCK,
    back: 0x8a6a4a, belly: 0xcdb592, face: 0x2f6a46, feather: 0x7c5e42, tip: 0x3a5a9a, bill: 0xd8a640, feet: 0xe8963a, lid: 0x24563a, hood: true },
  farm: { name: 'Farm duck', scale: .95, body: [.42, .33, .6], neck: [.45, .16], head: .235, beak: .21, wing: [.8, .38], shape: DUCK,
    back: 0xe9e0d0, belly: 0xfaf5ea, face: 0xf4ecde, feather: 0xdccfb8, tip: 0xc0b198, bill: 0xe8a03a, feet: 0xe8963a, lid: 0xcfc2ab },
};
const LORE = 0x2b2829; // the black mask between a swan's beak and eyes
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = v => Math.max(0, Math.min(1, v));
const mix = (a, b, k) => {
  const ca = [a >> 16, (a >> 8) & 255, a & 255], cb = [b >> 16, (b >> 8) & 255, b & 255];
  return ca.reduce((sum, c, i) => sum * 256 + Math.max(0, Math.min(255, Math.round(c + (cb[i] - c) * k))), 0);
};
/** A little darker or lighter, face by face, for down and feathers. */
const mottle = (color, speck, amount) => mix(color, speck < .5 ? 0x000000 : 0xffffff, Math.abs(speck - .5) * amount);
/** base, middle and top values read at u along the neck. */
const along = ([a, b, c], u) => (u < .5 ? lerp(a, b, u * 2) : lerp(b, c, u * 2 - 1));

/** The proportions and colours of a kind; the grey duckling's lean toward the swan's as he grows. */
function design(kind, growth) {
  const base = KINDS[kind];
  if (!base) throw new TypeError(`Unknown bird: ${kind}`);
  const swan = KINDS.swan, isSwan = kind === 'swan', g = isSwan ? 1 : kind === 'ugly' ? clamp01(growth) : 0;
  if (kind !== 'ugly' || !g) return { ...base, g, headShape: isSwan ? SWAN_HEAD : ROUND_HEAD, beakShape: isSwan ? SWAN_BEAK : BILL, postures: isSwan ? SWAN_NECK : DUCK_NECK, joints: isSwan ? 5 : 3 };
  const list = key => base[key].map((v, i) => lerp(v, swan[key][i], g));
  const color = (key, k = g) => mix(base[key], swan[key], k);
  return { ...base, g, scale: lerp(base.scale, swan.scale, g), body: list('body'), neck: list('neck'), head: lerp(base.head, swan.head, g), beak: lerp(base.beak, swan.beak, g),
    // His wings are ahead of the rest of him: big and strong by spring.
    wing: base.wing.map((v, i) => lerp(v, swan.wing[i], Math.pow(g, .5))),
    shape: mixTable(DOWNY, BOAT, g), headShape: mixTable(ROUND_HEAD, SWAN_HEAD, g), beakShape: mixTable(BILL, SWAN_BEAK, g),
    postures: Object.fromEntries(Object.keys(DUCK_NECK).map(key => [key, DUCK_NECK[key].map((v, i) => lerp(v, SWAN_NECK[key][i], g))])),
    joints: Math.round(3 + 2 * g),
    back: color('back'), belly: color('belly'), face: color('face'), feather: color('feather'), tip: color('tip'), bill: color('bill', g * g), feet: color('feet'), lid: color('lid'), blush: color('blush') };
}

/**
 * A bird at (x, z) facing `yaw`. `pose(dt, channels)` sets the pose for one frame;
 * every channel defaults to 0:
 *   walk (waddle), swim (body low in the water, feet paddling), sit (on a nest), flap
 *   (wings beating), spread (wings held open), fly (wings beating wide, feet tucked),
 *   bow (head low: shy or sad), stretch (neck up and forward), look (head turn), lookUp,
 *   tilt (head tilted, curious), peck (beak down to the ground), huddle (fluffed up,
 *   head tucked in), proud (chest out, head high), hop (jumps up), curl (folded small,
 *   inside an egg), quack (beak opening), wave (his right wing lifted alone: a greeting),
 *   shake (a shiver, or shaking off water), lean (the whole body tipped forward),
 *   expression ('happy' | 'sad' | 'surprised'), closed (eyes shut); `pace` (default 1)
 *   makes the steps of a walk quicker or slower.
 * The tap reaction (a bob, a flutter of the wings and a call) blends on top of any pose.
 * Options: `growth` (the grey duckling growing into a swan), `ribbon` (Mother Duck's
 * blue neck ribbon), `name`, `tapSound`.
 */
export function createBird(THREE, scene, kit, kind, x, z, yaw, sound, { growth = 0, name, tapSound = 'quack', ribbon = kind === 'mother', parent = scene } = {}) {
  const D = design(kind, growth), { g, scale, head: headR } = D;
  const { mesh, matte, round } = kit;
  const downy = kind === 'chick' || kind === 'ugly' ? 1 - g : 0; // how much soft down he still has
  const [rx, ry, rz] = D.body, [neckLength, neckR] = D.neck, [span, chord] = D.wing;
  const label = name ?? D.name;
  // Shapes are shared by birds of the same kind; painted skins use one vertex-coloured material.
  const shapes = kit.birdShapes ??= {};
  const shape = (key, make) => (shapes[`${kind}/${g}/${key}`] ??= make());
  const skin = kit.birdSkin ??= new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const feather = kit.feather ??= featherGeometry(THREE), plume = matte(D.feather), tip = matte(D.tip);

  const object = addGroup(THREE, parent, label, x, 0, z, yaw);
  const model = addGroup(THREE, object, `${label} model`);
  model.scale.setScalar(scale);
  const legHeight = .22, bodyY = legHeight + ry * .8;
  const body = addGroup(THREE, model, 'Bird body', 0, bodyY, 0);

  // The body: back, sides and a pale belly in one skin, mottled where he is downy.
  const torso = scaleTable(D.shape, rx, ry, rz);
  const speckle = .1 + .22 * downy;
  mesh(shape('body', () => loftGeometry(THREE, torso, 14, (k, up, speck) =>
    mottle(mix(D.belly, D.back, clamp01((up + .55 - .35 * k * downy) / .95)), speck, speckle))), skin, 0, 0, 0, 1, 1, 1, body);
  /** A feather or tuft on the skin at z, angle a: it points back and lifts off by `lift`. */
  const tuft = (table, at, a, length, width, lift, material, parentGroup, turn = 0) => {
    const [px, py, pz] = skinPoint(table, at, a, .96);
    const piece = mesh(feather, material, px, py, pz, width, length * .7, length, parentGroup);
    piece.rotation.set(lift, turn, -(Math.PI / 2 - a), 'ZYX');
    return piece;
  };
  // Scruffy down sticking out of the grey duckling (and a little from the yellow ones).
  const pale = matte(mix(D.back, D.belly, .35));
  if (downy > .3) for (let i = 0; i < 14; i++) {
    const side = i % 2 ? -1 : 1, row = i >> 1;
    tuft(torso, rz * [.35, -.02, -.35, -.62, .62, .2, -.5][row], Math.PI / 2 - side * [.95, .5, 1.05, .55, .6, 1.5, 1.55][row], [.2, .2, .22, .2, .14, .15, .17][row] * downy, .12, [.42, .42, .5, .42, .3, .3, .35][row], row % 2 ? plume : pale, body, side * .3);
  } else {
    // A grown bird's back: rows of broad feathers that lap over the roots of the wings and tail.
    for (let row = 0; row < 3; row++) for (let i = 0; i < 3 + row % 2; i++) {
      const a = (i - (2 + row % 2) / 2) * .42;
      tuft(torso, rz * (.22 - .34 * row), Math.PI / 2 - a, rz * .44, rx * .5, .1, (row + i) % 2 ? plume : matte(mix(D.feather, D.back, .6)), body, a * .5);
    }
  }

  // The tail: a downy tuft, or a fan of feathers tipped up behind.
  const [, , , tailY] = sectionAt(torso, torso[0][0]);
  const tail = addGroup(THREE, body, 'Bird tail', 0, tailY * .8, torso[1][0] + .05 * rz);
  const fan = downy > .3 ? 3 : 5, tailLength = lerp(rz * .62, rz * .4, downy);
  for (let i = 0; i < fan; i++) {
    const a = (i - (fan - 1) / 2) / fan;
    mesh(feather, i % 2 ? tip : plume, a * rx * .3, -.01 * Math.abs(a), 0, rx * lerp(.42, .5, downy), .5 * tailLength, tailLength * (1 - .3 * Math.abs(a)), tail).rotation.set(lerp(.32, .75, downy), -a * .9, 0, 'YXZ');
  }

  // The wings. Each shoulder is a mirrored holder, so both wings are the same right-hand
  // shape: span along +x, trailing feathers toward -z. `wing` turns it from folded (along
  // the body, feathers over the back) to open; `blade` beats.
  const lean = lerp(.2, .12, g), upright = lerp(.8, .92, downy), shoulderZ = rz * lerp(.42, .22, downy);
  const outward = new THREE.Vector3(upright, Math.sqrt(1 - upright * upright), 0);
  const back = new THREE.Vector3(-lean, .02, -1).normalize();
  back.addScaledVector(outward, -back.dot(outward)).normalize();
  const FOLDED = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(back, outward, new THREE.Vector3().crossVectors(back, outward)));
  const OPEN = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.1, .12, .16));
  const [, sw, sh, sy] = sectionAt(torso, shoulderZ), reach = Math.hypot(sw * outward.x, sh * outward.y);
  const shoulder = [sw * sw * outward.x / reach + outward.x * .035, sy + sh * sh * outward.y / reach + outward.y * .035, shoulderZ];
  const wings = [-1, 1].map(side => {
    const holder = addGroup(THREE, body, side < 0 ? 'Left shoulder' : 'Right shoulder', side * shoulder[0], shoulder[1], shoulder[2]);
    holder.scale.x = side;
    const wing = addGroup(THREE, holder, side < 0 ? 'Left wing' : 'Right wing');
    const blade = addGroup(THREE, wing, 'Wing blade');
    // The arm along the leading edge: two smooth lumps, the hand slimmer than the forearm.
    mesh(round, plume, span * .24, 0, -chord * .08, span * .32, chord * .13, chord * .3, blade);
    mesh(round, plume, span * .58, 0, -chord * .05, span * .26, chord * .09, chord * .19, blade);
    // Flight feathers fanning from the elbow (straight back) to the wing tip (outward), and
    // a shorter row of coverts over their roots.
    const flight = downy > .3 ? 5 : 9;
    for (let i = 0; i < flight; i++) {
      const k = i / (flight - 1), length = lerp(chord * .95, span * .42, k);
      const long = mesh(feather, i % 2 ? tip : plume, span * (.05 + .64 * k), -.004 * i - .01, -chord * .04, span * .2, chord * .5, length, blade);
      long.rotation.y = -1.18 * Math.pow(k, 1.4);
      if (i < flight - 2) mesh(feather, matte(mix(D.feather, D.back, .6)), span * (.06 + .62 * k), chord * .06, 0, span * .2, chord * .5, length * .5, blade).rotation.y = -.8 * Math.pow(k, 1.4);
    }
    return { wing, blade, side };
  });

  // The neck: a chain of joints inside one smooth tube, thicker where it leaves the breast.
  const neck = [], segment = neckLength / D.joints, base = [0, ry * lerp(.55, .42, g), rz * lerp(.6, .66, g)];
  let link = addGroup(THREE, body, 'Bird neck', ...base);
  for (let i = 0; i < D.joints; i++) {
    neck.push(link);
    if (i < D.joints - 1) link = addGroup(THREE, link, 'Bird neck', 0, segment, 0);
  }
  const head = addGroup(THREE, link, 'Bird head', 0, segment + headR * lerp(.45, .3, g), 0);
  const radius = u => neckR * (1 + lerp(.5, .95, g) * Math.pow(1 - u, 3)) * (1 - .12 * u);
  const tube = createNeckTube(THREE, body, neck, head, skin, { radius, rows: 8 + 2 * (D.joints - 2),
    paint: (u, throat, speck) => mottle(D.hood && u > .5 ? D.face : D.hood && u > .4 ? 0xf4efe2 : mix(D.back, u > .6 ? D.face : D.belly, clamp01(.45 + .55 * throat)), speck, speckle) });
  if (ribbon) {
    // Mother Duck's blue ribbon tied round her neck, with a small bow at the front.
    const blue = matte(0x3d7ad6), r = radius(.5) + .012;
    mesh(new THREE.TorusGeometry(r, .034, 6, 14), blue, 0, .02, 0, 1, 1, 1, neck[1]).rotation.x = Math.PI / 2;
    for (const side of [-1, 1]) mesh(round, blue, side * .075, .02, r + .03, .075, .05, .028, neck[1]).rotation.z = side * .45;
    mesh(round, matte(0x2f62b4), 0, .02, r + .045, .028, .03, .025, neck[1]);
  }

  // The head: a round downy one, or a swan's slim one with a black mask at the beak.
  const skull = scaleTable(D.headShape, headR, headR, headR * 1.05);
  const mask = g > .3 ? mix(D.face, LORE, g) : null;
  mesh(shape('head', () => loftGeometry(THREE, skull, 12, (k, up, speck) =>
    mask !== null && k > .76 && Math.abs(up) < .75 ? mask : mottle(mix(D.face, D.hood ? D.face : D.back, clamp01((up - .1) * 1.2) * (1 - k * .6)), speck, speckle))), skin, 0, 0, 0, 1, 1, 1, head);
  // The curl on his crown: scruffy as a duckling, one neat little plume as a swan.
  if (kind === 'chick' || kind === 'ugly') for (let i = 0; i < 3; i++) {
    const size = headR * lerp(.72, .5, g) * (i ? .8 : 1);
    mesh(feather, i ? plume : matte(mix(D.back, D.belly, .3)), (i - 1) * headR * .16 * (i ? 1 : 0), headR * .86, -headR * (.1 + .12 * i), headR * .34, size * .6, size, head).rotation.set(lerp(1.25, .85, g) - i * .22, [0, .5, -.5][i], 0, 'YXZ');
  }
  // A grown swan's black knob, where his beak meets his brow.
  if (g > .5) mesh(round, matte(LORE), 0, headR * .2, skull.at(-1)[0] - headR * .06, headR * .2, headR * .2 * g, headR * .24, head);
  // The beak: an upper and a lower half that opens to call.
  const beakLength = D.beak, beakZ = skull.at(-1)[0] - headR * .16, wide = headR * lerp(1, 1.05, g);
  const paintBeak = (k, up, speck) => (g > .5 && (k > .84 || k < .12) ? LORE : mottle(D.bill, speck, .12));
  const upper = addGroup(THREE, head, 'Beak', 0, -headR * .12, beakZ);
  mesh(shape('beak', () => loftGeometry(THREE, scaleTable(D.beakShape, wide, wide, beakLength), 8, paintBeak)), skin, 0, 0, 0, 1, 1, 1, upper);
  const lower = addGroup(THREE, head, 'Lower beak', 0, -headR * .22, beakZ);
  mesh(shape('jaw', () => loftGeometry(THREE, scaleTable(D.beakShape, wide * .84, wide * .5, beakLength * .88), 8, (k, up, speck) => mottle(mix(D.bill, 0x000000, .12), speck, .1))), skin, 0, 0, 0, 1, 1, 1, lower);
  // Two nostrils, and a warm pink mouth that shows when he calls.
  for (const side of [-1, 1]) mesh(round, matte(mix(D.bill, LORE, .62)), side * wide * .17, wide * .15, beakLength * .36, wide * .045, wide * .035, beakLength * .09, upper);
  mesh(round, matte(0xe58a86), 0, wide * .075, beakLength * .42, wide * .26, wide * .03, beakLength * .42, lower);
  // Eyes: big, dark and shiny, set into the skin, each under a feathered lid that droops
  // when he is sad and closes in a blink (no loose brows, so he never looks cross).
  const ink = matte(0x1f1b20), shine = kit.birdShine ??= new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lidShape = kit.birdLid ??= new THREE.SphereGeometry(1, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  const lidSkin = matte(D.lid).clone();
  lidSkin.side = THREE.DoubleSide;
  const eyeR = headR * lerp(.29, .27, g), eyeZ = headR * .42, eyeTurn = lerp(.82, .95, g);
  const eyes = [-1, 1].map(side => {
    const [ex, ey, ez] = skinPoint(skull, eyeZ, .3, .93);
    const eye = addGroup(THREE, head, 'Bird eye', side * ex, ey, ez);
    eye.rotation.y = side * eyeTurn;
    const ball = addGroup(THREE, eye, 'Eyeball');
    mesh(round, ink, 0, 0, 0, eyeR, eyeR * 1.08, eyeR * .62, ball);
    mesh(round, shine, -side * eyeR * .28, eyeR * .42, eyeR * .5, eyeR * .27, eyeR * .27, eyeR * .12, ball);
    mesh(round, shine, side * eyeR * .3, -eyeR * .3, eyeR * .52, eyeR * .12, eyeR * .12, eyeR * .07, ball);
    const lid = mesh(lidShape, lidSkin, 0, 0, 0, eyeR * 1.13, eyeR * 1.2, eyeR * .82, eye);
    lid.name = 'Eyelid';
    lid.rotation.order = 'ZXY';
    // The cheek under the eye: it lifts when he is glad, so he smiles with his eyes.
    const cheek = mesh(lidShape, lidSkin, 0, 0, 0, eyeR * 1.1, eyeR * 1.16, eyeR * .78, eye);
    cheek.name = 'Lower lid';
    if (D.blush) {
      const [cx, cy, cz] = skinPoint(skull, headR * .46, -.42, .985);
      mesh(round, matte(D.blush), side * cx, cy, cz, headR * .2, headR * .13, headR * .05, head).rotation.y = side * .95;
    }
    return { ball, lid, cheek, side };
  });

  // Legs with webbed feet; they swing for a waddle and paddle when swimming.
  const web = kit.birdWeb ??= webGeometry(THREE);
  const legs = [-1, 1].map(side => {
    const leg = addGroup(THREE, model, side < 0 ? 'Left leg' : 'Right leg', side * rx * .42, legHeight + .02, -rz * .05);
    const foot = matte(D.feet);
    mesh(kit.birdShank ??= new THREE.CylinderGeometry(.75, 1, 1, 6), foot, 0, -legHeight * .45, 0, .034, legHeight * 1.05, .034, leg);
    mesh(round, plume, 0, .01, 0, .085, .075, .095, leg);
    // The foot turns at the ankle: it stays level on the ground and trails in the air.
    const ankle = addGroup(THREE, leg, 'Bird foot', 0, -legHeight, 0);
    mesh(web, foot, 0, -.015, -.02, .25, .2, .25, ankle);
    return { leg, ankle };
  });

  const size = (kind === 'swan' ? 2.6 : 1.3) * scale;
  const { rest: REST, ...POSTURES } = D.postures;
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), turn = new THREE.Quaternion();
  let time = 0, waddle = 0, beat = 0, paddle = 0, call = 0, blink = 0, bob = 0, flutter = 0, shaking = 0;
  const open = [0, 0]; // each wing
  let sad = 0, glad = 0, wow = 0, shut = 0;
  // The tap reaction's targets; `bob` and `flutter` ease toward them, so a tap during a
  // reaction restarts it without a jump.
  let bobTo = 0, flutterTo = 0;
  const tap = createTapReaction({ duration: 2.2,
    apply(progress) { bobTo = pulse(progress); flutterTo = pulse(Math.min(1, progress * 1.6)); }, rest() { bobTo = 0; flutterTo = 0; } });

  return {
    id: kind, object, model, body, head, neck, wings, legs, scale, size,
    hit: createHitBox(THREE, object, { y: size * .45, radius: size * .45 }),
    /** How far the feet sit below the water line when swimming (world units). */
    floatDepth: (legHeight + ry * .35) * scale,
    get busy() { return tap.active; },
    onTap() { tap.trigger(); sound(tapSound); },
    /** The tap reaction without its call (when a group of birds answers one tap). */
    react() { tap.trigger(); },
    reset() { time = waddle = beat = paddle = call = blink = bob = flutter = shaking = sad = glad = wow = shut = 0; open.fill(0); tap.reset(); },
    pose(dt, { walk = 0, swim = 0, sit = 0, flap = 0, spread = 0, fly = 0, bow = 0, stretch = 0, look = 0, lookUp = 0,
      tilt = 0, peck = 0, huddle = 0, proud = 0, hop = 0, curl = 0, quack = 0, pace = 1, wave = 0, shake = 0, lean = 0, expression, closed = false } = {}) {
      time += dt;
      tap.update(dt);
      const ease = Math.min(1, dt * 8);
      bob += (bobTo - bob) * ease;
      flutter += (flutterTo - flutter) * ease;
      // Phase clocks advance by speed × dt, so a changing speed never jitters.
      waddle += dt * 9 * pace * Math.min(1, walk + swim * .6);
      shaking += dt * 15;
      beat += dt * lerp(9, 7.4, g);
      paddle += dt * 6;
      call += dt * 16;
      blink += dt;
      // The body: a waddle rolls it side to side; sitting and swimming lower it.
      model.position.y = scale * (-swim * (legHeight + ry * .35) - sit * legHeight
        + .12 * hop + .05 * bob * Math.abs(Math.sin(time * 5)) + .02 * walk * Math.abs(Math.sin(waddle)));
      // Breathing, and a little squash and stretch in a hop.
      const size = scale * (1 - .42 * curl) * (1 + .06 * huddle), puff = .012 * Math.sin(time * 1.9) + .05 * hop;
      model.scale.set(size * (1 - .5 * puff), size * (1 + puff), size * (1 - .5 * puff));
      const pitch = -.12 * proud + .15 * peck + .08 * bow - .2 * fly + .35 * curl + .6 * lean;
      body.rotation.set(pitch, .07 * shake * Math.sin(shaking) + .05 * walk * Math.sin(waddle), .1 * walk * Math.sin(waddle) + .04 * swim * Math.sin(waddle) + .05 * shake * Math.sin(shaking + 1));
      body.position.y = bodyY * (1 - .1 * huddle);
      tail.rotation.set(.25 * Math.sin(time * 3) * (walk + bob) + .2 * proud, .25 * walk * Math.sin(waddle) + .3 * (shake + .5 * glad * (1 - walk)) * Math.sin(time * 6) * (.5 + .5 * Math.sin(time * .9)), 0);
      // The neck blends between its postures; together they never pull it past any one of them.
      const weights = { bow, stretch, peck, huddle, proud, curl, fly };
      let total = 0;
      for (const key in POSTURES) total += Math.max(0, weights[key]);
      const share = 1 / Math.max(1, total);
      const carried = [0, 1, 2, 3].map(i => {
        let value = REST[i];
        for (const key in POSTURES) value += (POSTURES[key][i] - REST[i]) * Math.max(0, weights[key]) * share;
        return value;
      });
      let before = 0;
      neck.forEach((joint, i) => {
        const angle = along(carried, i / (neck.length - 1)) - .16 * lookUp + .025 * Math.sin(time * 1.3 + i * .6) - (i ? 0 : pitch * .5) + .07 * walk * Math.sin(waddle * 2) * (i ? .5 : 1);
        joint.rotation.set(angle - before, 0, 0);
        before = angle;
      });
      // The head keeps its own level whatever the neck does; it turns and tilts from there.
      head.quaternion.setFromAxisAngle(X, -before)
        .multiply(turn.setFromAxisAngle(Y, 1.1 * look))
        .multiply(turn.setFromAxisAngle(X, carried[3] - .6 * lookUp - .5 * pitch - .12 * bob * Math.sin(time * 7)))
        .multiply(turn.setFromAxisAngle(Z, .7 * tilt));
      tube.bend();
      // The wings unfold at a calm pace, then beat (the tap's flutter lifts them half open).
      // `wave` lifts one wing alone (on the side of -x, his right): a greeting, or pointing something out.
      const beating = Math.max(flap, flutter * .7);
      wings.forEach(({ wing, blade }, i) => {
        const lift = i ? 0 : wave, to = clamp01(Math.max(spread, fly, beating * .75, lift));
        open[i] = dt > 0 ? open[i] + Math.max(-dt * 2, Math.min(dt * 2, to - open[i])) : to;
        const k = open[i], opened = k * k * (3 - 2 * k), swing = Math.min(.62, beating * .45 + fly * .62) * Math.sin(beat) * opened;
        wing.quaternion.slerpQuaternions(FOLDED, OPEN, opened);
        // The tip follows a little after the shoulder.
        blade.rotation.set(-.14 * swing - .1 * fly * Math.sin(beat - .9) * opened, 0, swing + lift * (.3 + .16 * Math.sin(time * 4.2)) * opened);
      });
      // Legs: a waddle, a paddle in the water, tucked back in flight or on the nest.
      legs.forEach(({ leg, ankle }, i) => {
        const s = i ? 1 : -1, step = waddle + (i ? Math.PI : 0), stroke = paddle + i * Math.PI;
        leg.rotation.set(.5 * walk * Math.sin(step) + .6 * swim * Math.sin(stroke) + 1.3 * fly + 1.2 * curl, 0, s * .05 * sit);
        // Level while it stands, toes drooping as it swings forward; webs spread on the back stroke.
        const swingUp = walk * Math.max(0, -Math.cos(step)); // he lifts the foot that swings forward
        leg.position.y = legHeight + .02 + .07 * swingUp;
        ankle.rotation.x = -.5 * walk * Math.sin(step) + .24 * swingUp + .5 * swim * Math.max(0, Math.cos(stroke)) + .5 * fly;
        leg.visible = sit < .5;
      });
      // Beak: opens to call or quack (and on a tap).
      const say = Math.max(quack, bob * .8) * (.5 + .5 * Math.sin(call));
      lower.rotation.x = .38 * say;
      upper.rotation.x = -.1 * say;
      // Eyes by expression (easing from one to the next); a blink every few seconds.
      const k = dt > 0 ? Math.min(1, dt * 7) : 1;
      sad += ((expression === 'sad' ? 1 : 0) - sad) * k;
      glad += ((expression === 'happy' ? 1 : 0) - glad) * k;
      wow += ((expression === 'surprised' ? 1 : 0) - wow) * k;
      shut += ((closed || (blink % 3.4) < .14 ? 1 : 0) - shut) * (dt > 0 ? Math.min(1, dt * 26) : 1);
      for (const { ball, lid, cheek, side } of eyes) {
        ball.scale.setScalar(1 + .14 * wow - .04 * sad);
        ball.scale.y *= 1 - .45 * shut; // tucks in behind the closed lid
        lid.scale.set(eyeR * 1.13 * (1 + .14 * wow), eyeR * 1.2 * (1 + .14 * wow), eyeR * .82 * (1 + .1 * wow));
        // The lid's edge: high when glad or surprised, low and drooping outward when sad.
        lid.rotation.set(lerp(-.62 + .34 * sad - .1 * glad - .3 * wow, 1.05, shut), 0, -side * (.08 + .42 * sad) * (1 - shut));
        cheek.rotation.x = Math.PI + lerp(.86 - .46 * glad + .1 * wow - .12 * sad, .3, shut);
      }
    },
  };
}
