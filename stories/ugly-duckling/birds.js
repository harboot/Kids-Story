import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// The birds of The Ugly Duckling: one small rig for every duck, duckling and swan
// (original designs, faceted low poly). A bird faces +z with its feet at y = 0 and is
// built from joint groups that `pose()` turns each frame:
//   object › model › body › (tail, wings, neck › … › head › beak, eyes, brows), legs
// KINDS sets the proportions and colours; `growth` (0…1) blends the grey duckling
// toward a young swan (scene 7) and `kind: 'swan'` is the grown swan.
const KINDS = {
  //        name               scale body [rx, ry, rz]   neck [segments, length, base]  head  beak  feather   belly     beak      feet      brow
  mother: ['Mother Duck', 1, [.42, .34, .62], [2, .42, .19], .25, .2, 0xf6f2ea, 0xfffaf0, 0xf2a13a, 0xf0983a, 0xc9c2b4],
  chick: ['Yellow duckling', .62, [.36, .33, .44], [2, .36, .22], .27, .13, 0xf7d64a, 0xfbe67e, 0xef9a3a, 0xef9a3a, 0xc8a02a],
  ugly: ['Grey duckling', 1.12, [.36, .32, .46], [2, .34, .21], .25, .15, 0x8f8a86, 0xb3aea6, 0x55504c, 0x6e6660, 0x4a4542],
  swan: ['Swan', 1.3, [.46, .36, .78], [3, 1.05, .14], .2, .2, 0xfbfbf6, 0xffffff, 0xf08a3a, 0x3d3a3a, 0x2c2a2a],
  wild: ['Wild duck', .95, [.4, .32, .6], [2, .45, .19], .23, .19, 0x9a7a58, 0xc8ae8a, 0xd8a640, 0xe8963a, 0x5a4636],
  farm: ['Farm duck', .95, [.42, .33, .6], [2, .45, .19], .24, .19, 0xefe8dc, 0xfaf4ea, 0xe8a03a, 0xe8963a, 0xb8b0a2],
};
const mix = (a, b, k) => {
  const ca = [a >> 16, (a >> 8) & 255, a & 255], cb = [b >> 16, (b >> 8) & 255, b & 255];
  return ca.reduce((sum, c, i) => sum * 256 + Math.round(c + (cb[i] - c) * k), 0);
};
const lerp = (a, b, k) => a + (b - a) * k;

/**
 * A bird at (x, z) facing `yaw`. `pose(dt, channels)` sets the pose for one frame;
 * every channel defaults to 0:
 *   walk (waddle), swim (body low in the water, feet paddling), sit (on a nest), flap
 *   (wings beating), spread (wings held open), fly (wings beating wide, feet tucked),
 *   bow (head low: shy or sad), stretch (neck up and forward), look (head turn), lookUp,
 *   tilt (head tilted, curious), peck (beak down to the ground), huddle (fluffed up,
 *   head tucked in), proud (chest out, head high), hop (jumps up), curl (folded small,
 *   inside an egg), quack (beak opening), expression ('happy' | 'sad' | 'surprised'),
 *   closed (eyes shut).
 * The tap reaction (a bob, a flutter of the wings and a call) blends on top of any pose.
 * Options: `growth` (the grey duckling growing into a swan), `ribbon` (Mother Duck's
 * blue neck ribbon), `name`, `tapSound`, `tapCall` (beak opens on a tap).
 */
export function createBird(THREE, scene, kit, kind, x, z, yaw, sound, { growth = 0, name, tapSound = 'quack', ribbon = kind === 'mother', parent = scene } = {}) {
  const base = KINDS[kind];
  if (!base) throw new TypeError(`Unknown bird: ${kind}`);
  const swan = KINDS.swan, g = kind === 'ugly' ? growth : 0;
  const [label, scale0, body0, neck0, head0, beak0, feather0, belly0, beakColor0, feet0, brow0] = base;
  const scale = lerp(scale0, swan[1], g), bodyR = body0.map((v, i) => lerp(v, swan[2][i], g * .85));
  const segments = g > .5 ? 3 : neck0[0], neckLength = lerp(neck0[1], swan[3][1], g), neckBase = lerp(neck0[2], swan[3][2], g);
  const headR = lerp(head0, swan[4], g), beakLength = lerp(beak0, swan[5], g);
  const feather = mix(feather0, swan[6], g), belly = mix(belly0, swan[7], g), beakColor = mix(beakColor0, swan[8], g * g);
  const feet = mix(feet0, swan[9], g), brow = mix(brow0, swan[10], g);
  const { mesh, matte, round, facet, box } = kit;
  const object = addGroup(THREE, parent, name ?? label, x, 0, z, yaw);
  const model = addGroup(THREE, object, `${name ?? label} model`);
  model.scale.setScalar(scale);
  const legHeight = .22;
  const [rx, ry, rz] = bodyR;
  const bodyY = legHeight + ry * .8;
  const body = addGroup(THREE, model, 'Bird body', 0, bodyY, 0);
  const plume = matte(feather);
  mesh(round, plume, 0, 0, 0, rx, ry, rz, body);
  mesh(round, matte(belly), 0, -ry * .3, rz * .2, rx * .85, ry * .7, rz * .75, body);
  // Chest and a tail that tips up at the back.
  mesh(round, plume, 0, ry * .25, rz * .55, rx * .78, ry * .78, rz * .5, body);
  const tail = addGroup(THREE, body, 'Bird tail', 0, ry * .35, -rz * .85);
  mesh(facet, plume, 0, .04, -.06, rx * .45, ry * .35, rz * .35, tail).rotation.x = -.6;
  if (kind === 'wild') mesh(round, matte(0x6a5038), 0, ry * .2, -rz * .1, rx * .9, ry * .7, rz * .8, body);

  // Wings: folded against the sides at 0, held out with `spread`, beating with `flap`.
  const wings = [-1, 1].map(side => {
    const wing = addGroup(THREE, body, side < 0 ? 'Left wing' : 'Right wing', side * rx * .82, ry * .3, -rz * .05);
    const blade = addGroup(THREE, wing, 'Wing blade');
    mesh(round, plume, side * rx * .35, 0, -rz * .1, rx * .42, ry * .2, rz * .72, blade);
    // Feather tips along the trailing edge.
    for (let i = 0; i < 3; i++) mesh(facet, matte(mix(feather, 0x000000, .08)), side * rx * (.45 + i * .18), -ry * .08, -rz * (.55 + i * .05), rx * .2, ry * .08, rz * .28, blade);
    if (kind === 'wild') mesh(box, matte(0x3a5a9a), side * rx * .5, .02, -rz * .2, rx * .25, ry * .05, rz * .18, blade);
    return { wing, blade, side };
  });

  // The neck: a short chain of segments; a swan's has three and curves.
  const neck = [];
  let link = addGroup(THREE, body, 'Bird neck', 0, ry * .55, rz * .62);
  const segment = neckLength / segments;
  const neckShape = kit.neckShape ??= new THREE.CylinderGeometry(.88, 1, 1, 7);
  for (let i = 0; i < segments; i++) {
    // Each segment is a tapered column with a round joint at its base, so the neck
    // reads as one smooth curve rather than a stack of balls.
    const r = neckBase * (1 - i * .1);
    mesh(neckShape, plume, 0, segment * .55, 0, r, segment * 1.15, r, link);
    mesh(round, plume, 0, 0, 0, r * 1.02, r * .9, r * 1.02, link);
    neck.push(link);
    if (i < segments - 1) link = addGroup(THREE, link, 'Bird neck', 0, segment, 0);
  }
  if (ribbon) {
    // Mother Duck's blue ribbon tied round her neck, with a small bow at the front.
    const blue = matte(0x3d7ad6);
    mesh(new THREE.TorusGeometry(neckBase * 1.05, .035, 5, 12), blue, 0, segment * .35, 0, 1, 1, 1, neck[0]).rotation.x = Math.PI / 2;
    for (const side of [-1, 1]) mesh(facet, blue, side * .06, segment * .35, neckBase + .02, .06, .045, .025, neck[0]).rotation.z = side * .5;
  }
  const head = addGroup(THREE, link, 'Bird head', 0, segment + headR * .4, 0);
  mesh(round, plume, 0, 0, 0, headR, headR * .95, headR * 1.05, head);
  if (kind === 'chick' || (kind === 'ugly' && g < .5)) mesh(facet, plume, 0, headR * .95, -headR * .1, headR * .3, headR * .35, headR * .3, head);
  if (kind === 'wild') mesh(round, matte(0x2f6a46), 0, headR * .05, 0, headR * 1.02, headR * .9, headR * 1.02, head);
  // The beak: an upper and a lower half that opens to call.
  const beakMat = matte(beakColor);
  const upper = addGroup(THREE, head, 'Beak', 0, -headR * .12, headR * .82);
  mesh(round, beakMat, 0, .02, beakLength * .5, headR * .42, headR * .14, beakLength * .55, upper);
  if (kind === 'swan' || g > .5) mesh(facet, matte(0x2c2a2a), 0, .04, .02, headR * .32, headR * .26, headR * .22, upper);
  const lower = addGroup(THREE, head, 'Lower beak', 0, -headR * .22, headR * .8);
  mesh(round, beakMat, 0, 0, beakLength * .42, headR * .36, headR * .09, beakLength * .45, lower);
  // Eyes: a white with a dark pupil and a highlight; the pupil squints and blinks.
  const white = matte(0xffffff), ink = matte(0x1d1b22), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const eyes = [-1, 1].map(side => {
    const eye = addGroup(THREE, head, 'Bird eye', side * headR * .62, headR * .22, headR * .55);
    eye.rotation.y = side * .55;
    mesh(round, white, 0, 0, 0, headR * .3, headR * .34, headR * .16, eye);
    const pupil = addGroup(THREE, eye, 'Pupil', 0, 0, headR * .12);
    mesh(round, ink, 0, 0, 0, headR * .19, headR * .22, headR * .08, pupil);
    mesh(round, shine, side * -headR * .05, headR * .08, headR * .06, headR * .06, headR * .06, headR * .03, pupil);
    const lid = addGroup(THREE, eye, 'Eyebrow', 0, headR * .38, headR * .06);
    mesh(box, matte(brow), 0, 0, 0, headR * .42, headR * .09, headR * .08, lid);
    return { eye, pupil, lid, side };
  });

  // Legs with webbed feet; they swing for a waddle and paddle when swimming.
  const legs = [-1, 1].map(side => {
    const leg = addGroup(THREE, model, side < 0 ? 'Left leg' : 'Right leg', side * rx * .42, legHeight + .02, -rz * .05);
    const foot = matte(feet);
    mesh(box, foot, 0, -legHeight * .5, 0, .05, legHeight, .05, leg);
    const web = mesh(new THREE.ConeGeometry(.13, .26, 3), foot, 0, -legHeight - .005, .09, 1, .1, 1, leg);
    web.rotation.x = Math.PI / 2;
    return leg;
  });

  const size = (kind === 'swan' ? 2.6 : 1.3) * scale;
  let time = 0, waddle = 0, beat = 0, paddle = 0, call = 0, blink = 0, bob = 0, flutter = 0;
  // The tap reaction's targets; `bob` and `flutter` ease toward them, so a tap during a
  // reaction restarts it without a jump.
  let bobTo = 0, flutterTo = 0;
  const tap = createTapReaction({ duration: 2.2,
    apply(progress) { bobTo = pulse(progress); flutterTo = pulse(Math.min(1, progress * 1.6)); }, rest() { bobTo = 0; flutterTo = 0; } });
  const neckTurn = (x, y = 0, z = 0) => neck.forEach((n, i) => { n.rotation.x += x * (i ? .8 : 1); n.rotation.y += y / neck.length; n.rotation.z += z / neck.length; });

  return {
    id: kind, object, model, body, head, neck, wings, legs, scale, size,
    hit: createHitBox(THREE, object, { y: size * .45, radius: size * .45 }),
    /** How far the feet sit below the water line when swimming (world units). */
    floatDepth: (legHeight + ry * .35) * scale,
    get busy() { return tap.active; },
    onTap() { tap.trigger(); sound(tapSound); },
    /** The tap reaction without its call (when a group of birds answers one tap). */
    react() { tap.trigger(); },
    reset() { time = waddle = beat = paddle = call = blink = bob = flutter = 0; tap.reset(); },
    pose(dt, { walk = 0, swim = 0, sit = 0, flap = 0, spread = 0, fly = 0, bow = 0, stretch = 0, look = 0, lookUp = 0,
      tilt = 0, peck = 0, huddle = 0, proud = 0, hop = 0, curl = 0, quack = 0, expression, closed = false } = {}) {
      time += dt;
      tap.update(dt);
      const ease = Math.min(1, dt * 8);
      bob += (bobTo - bob) * ease;
      flutter += (flutterTo - flutter) * ease;
      // Phase clocks advance by speed × dt, so a changing speed never jitters.
      waddle += dt * 9 * Math.min(1, walk + swim * .6);
      beat += dt * 9;
      paddle += dt * 6;
      call += dt * 16;
      blink += dt;
      const wing = Math.max(flap, flutter * .7), open = Math.max(spread, fly, wing * .5);
      // The body: a waddle rolls it side to side; sitting and swimming lower it.
      model.position.y = scale * (-swim * (legHeight + ry * .35) - sit * legHeight
        + .12 * hop + .05 * bob * Math.abs(Math.sin(time * 5)) + .02 * walk * Math.abs(Math.sin(waddle)));
      model.scale.setScalar(scale * (1 - .42 * curl) * (1 + .06 * huddle));
      body.rotation.set(-.12 * proud + .15 * peck + .08 * bow - .2 * fly + .35 * curl, 0, .1 * walk * Math.sin(waddle) + .04 * swim * Math.sin(waddle));
      body.position.y = bodyY * (1 - .1 * huddle);
      tail.rotation.set(.25 * Math.sin(time * 3) * (walk + bob) + .2 * proud, .25 * walk * Math.sin(waddle), 0);
      // Neck and head.
      for (const n of neck) n.rotation.set(0, 0, 0);
      const k = neck.length === 3;
      if (k) { neck[0].rotation.x = -.18; neck[1].rotation.x = .3; neck[2].rotation.x = -.1; } // a swan's gentle S
      else { neck[0].rotation.x = .32; neck[1].rotation.x = -.22; } // a duck's neck leans forward, head upright
      neckTurn(.55 * bow + 1.1 * peck - .35 * stretch + 1.2 * huddle - .25 * proud + .8 * curl + (k ? .62 : .5) * fly - .25 * lookUp,
        .9 * look, .45 * tilt);
      head.rotation.set(.35 * bow - .45 * lookUp - .3 * stretch + .25 * fly - .55 * peck * .2 + .3 * curl - .15 * bob * Math.sin(time * 7),
        .25 * look, .3 * tilt);
      // Wings.
      for (const { wing: w, blade, side } of wings) {
        const beatAngle = Math.min(.7, wing * .55 + fly * .7) * Math.sin(beat);
        w.rotation.set(0, 0, side * -(1.25 * open + beatAngle + .15 * huddle));
        blade.rotation.set(-.15 * open, side * .25 * open, 0);
      }
      // Legs: a waddle, a paddle in the water, tucked back in flight or on the nest.
      legs.forEach((leg, i) => {
        const s = i ? 1 : -1;
        leg.rotation.set(.5 * walk * Math.sin(waddle + (i ? Math.PI : 0)) + .6 * swim * Math.sin(paddle + i * Math.PI) + 1.3 * fly + 1.2 * curl, 0, s * .05 * sit);
        leg.visible = sit < .5;
      });
      // Beak: opens to call or quack (and on a tap).
      lower.rotation.x = .35 * Math.max(quack, bob * .8) * (.5 + .5 * Math.sin(call));
      // Eyes and brows by expression; a blink every few seconds.
      const sad = expression === 'sad' ? 1 : 0, glad = expression === 'happy' ? 1 : 0, wow = expression === 'surprised' ? 1 : 0;
      const blinking = (blink % 3.4) < .12;
      const lidded = closed || blinking ? .12 : 1 - .45 * glad;
      for (const { pupil, lid, side } of eyes) {
        pupil.scale.set(1 + .2 * wow, lidded * (1 + .2 * wow), 1);
        lid.position.y = headR * (.38 + .12 * wow + .04 * glad - .05 * sad);
        lid.rotation.z = side * (-.12 - .35 * sad - .06 * glad); // a resting brow tips up a little inside: never cross
      }
    },
  };
}
