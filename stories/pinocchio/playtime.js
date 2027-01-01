import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { seededRandom } from '../../core/random.js';
import { addPainted, createHalo, leafGeometry, lobeGeometry, paintedGeometry, rowsOf, shellGeometry, strandGeometry, turnedGeometry } from './finish.js';

// Playtime Island (scene 6): a night fair full of lights. Wick the rabbit, donkey
// ears and tails, a trampoline, a glowing carousel, giant lollipops, a balloon cart,
// a fireworks cart, the lantern party boat at its dock, light strings, sweet stalls
// and a Ferris wheel out on a little islet. All original designs.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
const glow = (THREE, color, intensity = .9) => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: intensity });
const part = (THREE, parent, geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0], name = '') => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.rotation.set(rx, ry, rz);
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
};
const LIGHTS = [0xff6b8a, 0xffd166, 0x7bdff2, 0xb69cff, 0x9be564, 0xff9f43];

const ball = (THREE, r, detail = 2) => new THREE.IcosahedronGeometry(r, detail);
const rod = (THREE, r, h, sides = 7, r2 = r) => new THREE.CylinderGeometry(r, r2, h, sides);

/**
 * Donkey ears and a donkey tail that pop out ("poing!") on a head and hips:
 * `show(on)` grows or hides them (springy), `wiggle()` flaps the ears and wags the
 * tail. `r` is the head radius; `y` the ears' height on the head group.
 */
export function createDonkeyBits(THREE, head, hips, { r, y = r * .75, x = r * .62, tailY = 0, tailZ = -.12 }) {
  const fur = 0xa8a4ae, deep = 0x7c7884, dark = 0x45414c;
  const shell = strandGeometry(THREE, [[0, 0, 0], [0, .3, -.03], [0, .68, -.02], [0, 1.02, .05], [0, 1.28, .13]].map(p => p.map(n => n * r)), [.13, .24, .27, .17, .015].map(n => n * r), { sides: 10, flat: .42 });
  const inner = strandGeometry(THREE, [[0, .14, .07], [0, .35, .07], [0, .68, .085], [0, 1, .13]].map(p => p.map(n => n * r)), [.05, .15, .17, .03].map(n => n * r), { sides: 8, flat: .3 });
  const ears = [-1, 1].map(s => {
    const pivot = addGroup(THREE, head, 'Donkey ear', s * x, y, -r * .05);
    addPainted(THREE, pivot, 'Donkey ear shape', [{ geometry: shell, color: dark, low: fur }, { geometry: inner, color: 0xf6b8c0, low: 0xe89aa8 },
      ...[-1, 0, 1].map(k => ({ geometry: leafGeometry(THREE, r * .3, r * .1), color: 0xd8d4dc, low: deep, at: [k * r * .06, r * .1, r * .05], turn: [.3, 0, -k * .3] }))], { double: true }); // a tuft at its root
    return { pivot, s };
  });
  const tail = addGroup(THREE, hips, 'Donkey tail', 0, tailY, tailZ);
  const bend = [[0, 0, 0], [0, -.16, -.3], [0, -.5, -.48], [0, -.85, -.5], [0, -1.05, -.46]].map(p => p.map(n => n * r));
  addPainted(THREE, tail, 'Donkey tail shape', [{ geometry: strandGeometry(THREE, bend, [.08, .07, .055, .05, .045].map(n => n * r), { sides: 7 }), color: fur, low: deep },
    { geometry: strandGeometry(THREE, [[0, -.95, -.5], [0, -1.12, -.46], [0, -1.32, -.42], [0, -1.52, -.3]].map(p => p.map(n => n * r)), [.05, .15, .12, .005].map(n => n * r), { sides: 8 }), color: dark, low: dark }]);
  let shown = 0, want = 0, wag = 0, wagFor = 0, clock = 0, spring = 0;
  const set = () => {
    const grow = Math.max(.01, shown * (1 + Math.sin(spring) * .25 * (1 - Math.min(1, spring / 9))));
    const droop = .1 * Math.sin(clock * 1.1) + .25 * Math.max(0, Math.sin(clock * .7) - .85) * Math.sin(clock * 14); // now and then a flick
    for (const { pivot, s } of ears) { pivot.visible = shown > .01; pivot.scale.setScalar(grow); pivot.rotation.set(-.1 + droop * .4, -s * .25, -s * (.45 + droop * (s > 0 ? 1 : .6) + Math.sin(clock * 9 + s) * .35 * wag)); }
    tail.visible = shown > .01;
    tail.scale.setScalar(grow);
    tail.rotation.z = Math.sin(clock * 8) * .6 * wag + Math.sin(clock * 1.3) * .12;
  };
  set();
  return {
    get shown() { return want > 0; },
    show(on = true) { want = on ? 1 : 0; spring = 0; },
    wiggle() { wagFor = 1.6; },
    update(dt) {
      shown = ease(shown, want, dt, 6, 2);
      spring += dt * 14;
      clock += dt;
      wagFor = Math.max(0, wagFor - dt);
      wag = ease(wag, wagFor > 0 ? 1 : 0, dt, 4, 1.6); // blends in and out, never snaps
      set();
    },
    reset() { shown = want = wag = wagFor = 0; spring = 0; set(); },
  };
}

/**
 * Wick: a cheeky grey-and-white rabbit boy (long ears, a buck-toothed grin, a red
 * cap on backwards, a striped shirt) with a cotton candy on a stick. Tap: a big bite
 * of cotton candy (cheeks puff up), or (once he has them) the donkey ears flap and
 * the tail wags while he giggles. Idle: hopping from foot to foot, nibbling.
 * `act` (0..1) is what a story asks of him: `talk`, `joy` (a laugh), `gasp`, `wave` and
 * `point` (his free left arm), `still` (no hopping), `look` (-1..1, + = his left).
 */
export function createWick({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { x = 0, z = 0, yaw = 0, parent = scene } = {}) {
  const H = 1.4;
  const grey = 0xb9b6c4, deep = 0x8f8ca0, cream = 0xfffaf2;
  const fur = lambert(THREE, grey);
  const character = createHumanoidCharacter({
    version: 1, id: 'wick',
    body: { preset: 'slim', height: H, headSize: 1 },
    face: { preset: 'round' }, skin: { color: '#b9b6c4' }, hair: { style: 'bald', color: '#000000' },
    clothing: { top: { style: 't_shirt', color: '#f2f2f2' }, bottom: { style: 'shorts', color: '#3a6ab8' }, footwear: { style: 'shoes', color: '#e8404a' } },
  }, { hooks: { parts: { head() {}, hair() {} }, material: role => (role === 'skin' || role === 'warm' ? fur : undefined) } });
  const root = addGroup(THREE, parent, 'Wick', x, 0, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character), r = H * .15;
  const head = addGroup(THREE, character.joints.get('head'), 'Rabbit head', 0, r * .75, r * .05);
  const strand = (points, radii, options) => strandGeometry(THREE, points.map(p => p.map(n => n * r)), radii.map(n => n * r), options);
  // His head: round, with a soft white muzzle, big eyes, whiskers, buck teeth and a cap on backwards.
  addPainted(THREE, head, 'Rabbit face', [
    { geometry: ball(THREE, r, 3), color: grey, low: 0xd8d4de, size: [1, .96, .95] },
    ...[-1, 1].flatMap(s => [
      { geometry: ball(THREE, r * .27), color: cream, at: [s * r * .2, -r * .27, r * .82], size: [1, .85, .85] },
      { geometry: ball(THREE, r * .2, 2), color: 0xffffff, at: [s * r * .36, r * .2, r * .78], size: [1, 1.25, .55] },
      { geometry: ball(THREE, r * .115, 2), color: 0x4a3a7a, at: [s * r * .345, r * .19, r * .875], size: [1, 1.25, .45] },
      { geometry: ball(THREE, r * .075, 2), color: 0x16121e, at: [s * r * .34, r * .19, r * .915], size: [1, 1.25, .5] },
      { geometry: ball(THREE, r * .028, 1), color: 0xffffff, at: [s * r * .34 + r * .03, r * .25, r * .955] },
      { geometry: ball(THREE, r * .12, 1), color: 0xf6b0b8, at: [s * r * .68, -r * .14, r * .62], size: [1, .7, .5] },
      ...[0, 1].map(k => ({ geometry: strand([[s * .34, -.2 - k * .1, .98], [s * .66, -.16 - k * .18, .98], [s * .98, -.1 - k * .24, .84]], [.016, .012, .004], { sides: 4 }), color: 0xffffff })),
    ]),
    { geometry: ball(THREE, r * .3), color: cream, at: [0, -r * .44, r * .68], size: [1, .7, .8] },
    { geometry: strand([[0, -.04, 1.08], [0, -.13, 1.11], [0, -.19, 1.07]], [.1, .085, .01], { sides: 8, flat: .7 }), color: 0xf08a9c },
    { geometry: ball(THREE, r * .74, 2), color: 0xe8483e, low: 0xb02c2c, at: [0, r * .5, -r * .04], size: [1.28, .74, 1.24] },
    { geometry: strand([[0, .42, -.72], [0, .34, -1.1], [0, .24, -1.42]], [.46, .52, .22], { sides: 12, flat: .16 }), color: 0xe8483e, low: 0xb02c2c }, // the peak, at the back
    { geometry: ball(THREE, r * .09, 1), color: 0xffd166, at: [0, r * 1.05, -r * .04], size: [1, .6, 1] },
    { geometry: new THREE.TorusGeometry(r * .9, r * .055, 6, 22).rotateX(Math.PI / 2), color: 0xffd166, at: [0, r * .42, -r * .04], size: [1, 1, .97] },
  ]);
  const teeth = addPainted(THREE, head, 'Buck teeth', [-1, 1].map(s => ({ geometry: new THREE.BoxGeometry(r * .11, r * .17, r * .05), color: 0xffffff, at: [s * r * .06, 0, 0] })));
  teeth.position.set(0, -r * .5, r * .98); teeth.rotation.x = -.1;
  const mouth = part(THREE, head, ball(THREE, r * .17), lambert(THREE, 0x8a2e3e), [0, -r * .53, r * .9], [1, .1, .4], [0, 0, 0], 'Rabbit mouth');
  const lidMaterial = lambert(THREE, deep);
  const lids = [-1, 1].map(s => part(THREE, head, ball(THREE, r * .225), lidMaterial, [s * r * .36, r * .42, r * .76], [1, .25, .62], [0, 0, 0], 'Rabbit eyelid'));
  const brows = [-1, 1].map(s => part(THREE, head, strand([[-.16, -.02, -.02], [0, .05, .02], [.16, 0, -.03]], [.02, .05, .015], { sides: 5 }), lidMaterial, [s * r * .36, r * .53, r * .82], [1, 1, 1], [0, 0, 0], 'Rabbit brow'));
  const cheeks = [-1, 1].map(s => part(THREE, head, ball(THREE, r * .3), lambert(THREE, 0xe4e0ea), [s * r * .46, -r * .3, r * .58], [1, .9, .8], [0, 0, 0], 'Cheek'));
  // Long rabbit ears, one with a bend (they shrink away when the donkey ears grow).
  const bunny = [-1, 1].map(s => {
    const ear = addGroup(THREE, head, 'Rabbit ear', s * r * .35, r * .8, -r * .1), fold = s > 0 ? .34 : 0;
    const spine = [[0, 0, 0], [s * .08, .5, -.03], [s * .14, 1, 0], [s * (.18 + fold), 1.4 - fold * .3, .05 + fold * .6], [s * (.2 + fold * 1.9), 1.72 - fold * 1.3, .1 + fold]];
    addPainted(THREE, ear, 'Rabbit ear shape', [{ geometry: strand(spine, [.15, .22, .24, .2, .02], { sides: 10, flat: .42 }), color: grey, low: deep },
      { geometry: strand(spine.slice(0, 4).map(([a, b, c]) => [a, b + .1, c + .07]), [.05, .13, .15, .04], { sides: 8, flat: .3 }), color: 0xf6b8c4 }]);
    return { ear, s };
  });
  // A striped shirt that follows his chest, braces, rolled shorts, a fluffy tail, mittens of fur, and big soft feet.
  const chest = character.joints.get('chest'), hips = character.joints.get('hips'), spine = character.joints.get('spine');
  const bodyPart = (name, joint) => character.meshes.find(m => m.name === name && m.parent === joint);
  const striped = (joint, rows, count, first) => {
    const low = rows[0][0], high = rows.at(-1)[0], at = y => { let i = 1; while (i < rows.length - 1 && y > rows[i][0]) i++; const a = rows[i - 1], b = rows[i], t = (y - a[0]) / (b[0] - a[0] || 1); return [y, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    addPainted(THREE, joint, 'Striped shirt', Array.from({ length: count }, (_, k) => ({ geometry: shellGeometry(THREE, [0, .5, 1].map(t => at(low + (high - low) * (k + t) / count))), color: (k + first) % 2 ? 0xfff6ea : 0xe8485a })), { double: true });
  };
  striped(chest, rowsOf(bodyPart('top', chest), { grow: 1.06 }), 5, 0);
  striped(spine, rowsOf(bodyPart('waist', spine), { grow: 1.06 }), 3, 1);
  const puff = part(THREE, hips, lobeGeometry(THREE, 2, 2), lambert(THREE, 0xffffff), [0, -H * .01, -H * .1], [H * .048, H * .048, H * .048], [0, 0, 0], 'Bunny tail');
  for (const side of ['left', 'right']) {
    part(THREE, character.joints.get(`${side}Wrist`), ball(THREE, H * .034), fur, [0, -H * .03, 0], [1, 1.1, .9]);
    part(THREE, character.joints.get(`${side}Ankle`), strandGeometry(THREE, [[0, .01, -.05], [0, -.005, .02], [0, -.014, .1], [0, -.006, .155], [0, .004, .175]], [.03, .052, .055, .034, .004], { sides: 9, flat: .72 }), lambert(THREE, 0xe8404a));
  }
  // The cotton candy on a stick, in his right hand.
  const candy = addGroup(THREE, character.joints.get('rightWrist'), 'Cotton candy', 0, -.05, .04);
  candy.rotation.x = 2.1; // upright in his raised hand (along the forearm it sat at his elbow)
  addPainted(THREE, candy, 'Cotton candy cloud', [{ geometry: rod(THREE, .012, .42, 5), color: 0xfff6e8, at: [0, .15, 0] },
    ...[[0, .44, 0, .135], [.085, .4, .03, .095], [-.08, .42, -.02, .1], [.01, .4, .09, .09], [0, .41, -.09, .09], [.02, .55, .01, .09]].map(([a, b, c, size], k) => ({ geometry: lobeGeometry(THREE, k + 1, 1), color: 0xffc4dc, low: 0xf496c0, at: [a, b, c], size }))]);
  const donkey = createDonkeyBits(THREE, head, hips, { r, y: r * .6, x: r * .5, tailY: -H * .02, tailZ: -H * .1 });
  const hit = createHitBox(THREE, root, { radius: .72, y: H * .6, name: 'Wick hit area' });
  let clock = x + z, hop = 0, w = { bite: 0, giggle: 0 }, want = { ...w }, bunnyEars = 1, open = 0;
  const act = { talk: 0, joy: 0, gasp: 0, wave: 0, point: 0, still: 0, look: 0 }, eased = { ...act };
  // Story travel (the openings), as for Pinocchio: `weight` blends him to the spot the
  // scene sets (x, z, yaw, and `y` above the ground: a boat deck, a hop); `run` (0..1)
  // a bouncy run with arms swinging.
  const travel = { weight: 0, x, z, yaw, y: 0, run: 0 };
  let runClock = 0, travelled = false;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) { want = { bite: v ? 0 : hold(t, 0, .8), giggle: v ? hold(t, 0, .85) : 0 }; },
    rest() { want = { bite: 0, giggle: 0 }; } });
  return {
    id: 'wick', root, object: root, hit, character, head, donkey, travel, act,
    /** True while a tap reaction plays (story cues wait for it). */
    get busy() { return reaction.active; },
    onTap() { const v = reaction.trigger(); sound(v ? (donkey.shown ? 'heehaw' : 'giggle') : 'munch'); if (v) donkey.wiggle(); },
    update(dt) {
      reaction.update(dt);
      donkey.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt);
      for (const key of Object.keys(act)) eased[key] = ease(eased[key], act[key], dt, 9, 4);
      const calm = reducedMotion() ? .4 : 1;
      clock += dt; hop += dt * 4;
      bunnyEars = ease(bunnyEars, donkey.shown ? 0 : 1, dt, 6, 2);
      for (const { ear, s } of bunny) { ear.visible = bunnyEars > .02; ear.scale.set(1, Math.max(.01, bunnyEars), 1); ear.rotation.set(Math.sin(hop * 1 + s) * .06 * calm, 0, Math.sin(clock * 2 + s) * .08 * calm); }
      puff.visible = bunnyEars > .5;
      // His face: a grin that opens when he laughs, talks or gasps; he blinks; his brows jump.
      const glad = Math.max(w.giggle, eased.joy), chat = eased.talk * (.3 + .7 * Math.abs(Math.sin(clock * 9)));
      open = Math.max(glad * .8, chat * .8, eased.gasp) * (1 - w.bite);
      mouth.scale.set(1 + .25 * glad - .35 * eased.gasp, .12 + .95 * open, .4 + .2 * open);
      const blink = Math.max(0, 1 - Math.abs(((clock + 1) % 3.6) - .1) / .09), shut = Math.max(blink, .25 * glad);
      for (const lid of lids) { lid.position.y = r * (.42 - .21 * shut); lid.scale.set(1, .25 + .95 * shut, .62); }
      brows.forEach((brow, k) => { brow.position.y = r * (.53 + .09 * Math.max(glad * .6, eased.gasp)); brow.rotation.z = (k ? -1 : 1) * (.12 + .25 * eased.gasp - .2 * glad); });
      character.reset();
      // Idle: hopping from foot to foot; a nibble now and then.
      const lively = (1 - w.bite) * (1 - eased.still), step = Math.sin(hop) * calm * lively;
      character.root.position.y = Math.abs(step) * .07 + Math.max(w.giggle, eased.joy * .6 * (1 - eased.still)) * Math.abs(Math.sin(hop * 1.5)) * .15 * calm;
      turn('leftHip', -.35 * Math.max(0, step)); turn('leftKnee', .5 * Math.max(0, step));
      turn('rightHip', -.35 * Math.max(0, -step)); turn('rightKnee', .5 * Math.max(0, -step));
      turn('spine', Math.sin(clock * 1.6) * .025 * calm);
      const nibble = hold((clock % 5) / 5, .7, .85, .06) * (1 - w.giggle) * (1 - Math.min(1, eased.talk + eased.gasp + eased.joy));
      const bite = Math.max(w.bite, nibble), busy = Math.min(1, eased.wave + eased.point + eased.gasp);
      turn('rightShoulder', -.6 - 1 * bite, 0, .1 + .3 * bite); turn('rightElbow', -1.1 - .9 * bite);
      turn('leftShoulder', -.1 - 1.2 * w.giggle * (1 - busy) - 2.3 * eased.wave - 1.45 * eased.point - 1.5 * eased.gasp, 0, .25 + .5 * w.giggle + .2 * eased.wave + .25 * eased.point - .2 * eased.gasp);
      turn('leftElbow', -.4 - .6 * w.giggle + .25 * eased.point - eased.wave * (.3 + Math.sin(clock * 7) * .35 * calm) - 1.5 * eased.gasp);
      turn('head', .1 * bite - .15 * w.giggle - .12 * eased.gasp, Math.sin(clock * .6) * .2 * calm * (1 - Math.min(1, Math.abs(eased.look))) + .75 * eased.look, Math.sin(hop * 1.5) * .15 * glad * calm);
      for (const cheek of cheeks) cheek.scale.set(1 + w.bite * .5, .9 + w.bite * .4 + .1 * glad, .8 + w.bite * .3);
      // Story travel: running along a path the scene sets.
      const tw = travel.weight;
      if (tw > 0 || travelled) {
        root.position.set(x + (travel.x - x) * tw, travel.y * tw, z + (travel.z - z) * tw);
        root.rotation.y = yaw + Math.atan2(Math.sin(travel.yaw - yaw), Math.cos(travel.yaw - yaw)) * tw;
        travelled = tw > 0;
      }
      const running = travel.run * tw;
      if (running > .001) {
        runClock += dt * 8;
        const swing = Math.sin(runClock) * running * calm;
        turn('leftHip', -.5 * swing); turn('rightHip', .5 * swing);
        turn('leftKnee', .6 * Math.max(0, swing)); turn('rightKnee', .6 * Math.max(0, -swing));
        turn('leftShoulder', .45 * swing);
        character.root.position.y += Math.abs(Math.sin(runClock)) * .08 * running * calm;
      }
    },
    reset() {
      reaction.reset(); donkey.reset(); bunnyEars = 1; for (const key of Object.keys(w)) w[key] = want[key] = 0;
      for (const key of Object.keys(act)) act[key] = eased[key] = 0;
      Object.assign(travel, { weight: 0, y: 0, run: 0 });
      if (travelled) { root.position.set(x, 0, z); root.rotation.y = yaw; travelled = false; }
    },
  };
}

/** A round trampoline with a padded rim, a scalloped striped skirt and a springy mat; `bounce(v)` dips the mat. */
export function createTrampoline({ THREE, scene }, { x, z, radius = 1.15, height = .55, parent = scene }) {
  const root = addGroup(THREE, parent, 'Trampoline', x, 0, z), around = (n, make) => Array.from({ length: n }, (_, k) => make(k / n * TAU, k));
  addPainted(THREE, root, 'Trampoline frame', [
    ...around(6, a => ({ geometry: strandGeometry(THREE, [[0, height, 0], [0, .1, .05], [0, .03, -.02]], [.045, .045, .06], { sides: 6 }), color: 0xd0d4e0, low: 0x8a8ea0, at: [Math.sin(a) * radius, 0, Math.cos(a) * radius], turn: [0, a, 0] })),
    { geometry: new THREE.TorusGeometry(radius, .1, 8, 36).rotateX(Math.PI / 2), color: 0x58b8f0, low: 0x2a78b8, at: [0, height, 0] },
    ...around(16, (a, k) => ({ geometry: turnedGeometry(THREE, [[radius + .03, height - .3], [radius + .09, height - .2], [radius + .09, height]], 2, a, TAU / 16), color: k % 2 ? 0xffd166 : 0xf0506a, low: k % 2 ? 0xd8a040 : 0xc03050 })),
    ...around(16, (a, k) => ({ geometry: ball(THREE, .05, 1), color: k % 2 ? 0xf0506a : 0xffd166, at: [Math.sin(a + TAU / 32) * (radius + .05), height - .32, Math.cos(a + TAU / 32) * (radius + .05)] })),
  ], { double: true });
  const mat = addPainted(THREE, root, 'Trampoline mat', [
    { geometry: new THREE.CylinderGeometry(radius - .08, radius - .08, .03, 28), color: 0x3a3a58 }, { geometry: new THREE.RingGeometry(radius * .62, radius * .7, 28).rotateX(-Math.PI / 2), color: 0x7bdff2, at: [0, .018, 0] },
    { geometry: new THREE.CircleGeometry(radius * .2, 5).rotateX(-Math.PI / 2), color: 0xffd166, at: [0, .018, 0] }]);
  mat.position.y = height;
  return { root, top: height, bounce(dip) { mat.position.y = height - dip * .18; } };
}

/** A carousel horse (or swan) in one painted mesh, nose toward +z. */
function carouselRide(THREE, swan, coat, trim) {
  const strand = (points, radii, options) => strandGeometry(THREE, points, radii, options);
  if (swan) return [
    { geometry: strand([[0, .02, -.52], [0, -.02, -.3], [0, -.06, 0], [0, -.02, .26], [0, .06, .38]], [.03, .2, .29, .21, .08], { sides: 12 }), color: 0xffffff, low: 0xc8d4ec },
    { geometry: strand([[0, 0, .3], [0, .26, .44], [0, .5, .4], [0, .66, .36], [0, .68, .46]], [.1, .075, .06, .065, .08], { sides: 9 }), color: 0xffffff, low: 0xe0e6f6 },
    { geometry: strand([[0, .68, .52], [0, .66, .6], [0, .64, .68]], [.045, .035, .008], { sides: 7 }), color: 0xf6963a },
    ...[-1, 1].flatMap(s => [{ geometry: ball(THREE, .016, 1), color: 0x1a1a22, at: [s * .062, .71, .49] }, ...[0, 1, 2].map(k => ({ geometry: leafGeometry(THREE, .46 - k * .08, .2), color: 0xffffff, low: 0xb8c8ec, at: [s * (.2 + k * .035), .02 + k * .06, .16], turn: [-1.3 - k * .16, 0, s * .2] }))]),
    { geometry: new THREE.BoxGeometry(.26, .05, .24), color: trim, at: [0, .2, -.08] }];
  return [
    { geometry: strand([[0, .03, -.42], [0, .03, -.28], [0, -.01, 0], [0, .03, .22], [0, .1, .36]], [.08, .17, .17, .18, .09], { sides: 12 }), color: coat, low: 0xc8b8d8 },
    { geometry: strand([[0, .06, .26], [0, .26, .38], [0, .43, .44]], [.15, .11, .075], { sides: 9 }), color: coat },
    { geometry: strand([[0, .47, .38], [0, .45, .5], [0, .36, .62], [0, .32, .68]], [.07, .09, .062, .04], { sides: 9 }), color: coat },
    ...[-1, 1].flatMap(s => [
      { geometry: leafGeometry(THREE, .12, .06), color: coat, at: [s * .045, .5, .4], turn: [-.1, 0, -s * .2] }, { geometry: ball(THREE, .017, 1), color: 0x1a1a22, at: [s * .08, .47, .5] },
      { geometry: strand([[s * .1, -.04, .24], [s * .11, -.2, .42], [s * .11, -.36, .36]], [.07, .045, .035], { sides: 7 }), color: coat, low: trim }, { geometry: strand([[s * .1, -.04, -.26], [s * .11, -.22, -.34], [s * .11, -.4, -.5]], [.085, .045, .035], { sides: 7 }), color: coat, low: trim }]),
    { geometry: strand([[0, .56, .42], [0, .46, .31], [0, .3, .23], [0, .14, .16]], [.03, .06, .065, .02], { sides: 7 }), color: trim },
    { geometry: strand([[0, .08, -.4], [0, .14, -.54], [0, -.06, -.64], [0, -.28, -.6]], [.04, .07, .075, .005], { sides: 7 }), color: trim },
    { geometry: strand([[0, .2, -.15], [0, .155, 0], [0, .22, .13]], [.1, .14, .08], { sides: 9, flat: .4 }), color: 0xe8485a, low: 0xb03048 },
    { geometry: new THREE.TorusGeometry(.178, .022, 5, 16), color: 0xffd166, at: [0, .02, .02] }, { geometry: new THREE.TorusGeometry(.075, .012, 5, 12), color: 0xffd166, at: [0, .36, .6], turn: [.7, 0, 0] }];
}

/**
 * The glowing carousel: a scalloped, striped canopy with a star on top, a ring of bulbs, a
 * mirrored drum in the middle and four wooden horses (and a swan) that rise and fall as it
 * turns. Tap: it spins faster for a while and the bulbs blink in colours.
 */
export function createCarousel({ THREE, scene, sound = () => {}, sparkles, reducedMotion }, { x, z, radius = 2.3 }) {
  const root = addGroup(THREE, scene, 'Carousel', x, 0, z), R = radius, around = (n, make) => Array.from({ length: n }, (_, k) => make(k / n * TAU, k));
  addPainted(THREE, root, 'Carousel stage', [{ geometry: turnedGeometry(THREE, [[R + .42, 0], [R + .42, .12], [R + .26, .14], [R + .26, .3], [0, .3]], 32), color: 0xfff2dc, low: 0xd89a6a },
    ...around(20, (a, k) => ({ geometry: ball(THREE, .05, 1), color: LIGHTS[k % 6], at: [Math.sin(a) * (R + .42), .09, Math.cos(a) * (R + .42)] })), { geometry: new THREE.RingGeometry(R * .5, R * 1.02, 32).rotateX(-Math.PI / 2), color: 0xe8a878, at: [0, .305, 0] }]);
  const spin = addGroup(THREE, root, 'Carousel spin');
  const stripe = k => (k % 2 ? { color: 0xfff6e4, low: 0xe8d4b8 } : { color: 0xf0506a, low: 0xb83052 });
  addPainted(THREE, spin, 'Carousel canopy', [
    { geometry: turnedGeometry(THREE, [[.34, .3], [.3, .5], [.24, .7], [.24, 2.9], [.34, 3.2], [.5, 3.4]], 12), color: 0xffdc8a, low: 0xc88a3a },
    ...around(8, a => ({ geometry: new THREE.BoxGeometry(.13, 1.5, .03), color: 0xd8f2ff, low: 0x8ab8e0, at: [Math.sin(a) * .26, 1.8, Math.cos(a) * .26], turn: [0, a, 0] })), // mirrors
    { geometry: turnedGeometry(THREE, [[0, 3.42], [R, 3.42], [R + .06, 3.5], [R, 3.62]], 32), color: 0xffd98a, low: 0xc88a3a },
    ...around(16, (a, k) => ({ geometry: turnedGeometry(THREE, [[R + .2, 3.6], [R * .8, 4], [R * .4, 4.42], [.1, 4.85]], 2, a, TAU / 16), ...stripe(k) })),
    ...around(16, (a, k) => ({ geometry: new THREE.CircleGeometry(.44, 9, Math.PI, Math.PI), ...stripe(k + 1), at: [Math.sin(a + TAU / 32) * (R + .19), 3.62, Math.cos(a + TAU / 32) * (R + .19)], turn: [0, a + TAU / 32, 0], size: [1.07, .7, 1] })),
    ...around(5, a => ({ geometry: rod(THREE, .032, 3.15, 7), color: 0xffe49a, low: 0xd89a3a, at: [Math.sin(a) * (R - .55), 1.87, Math.cos(a) * (R - .55)] })),
  ], { double: true });
  const top = addPainted(THREE, spin, 'Carousel star', [{ geometry: new THREE.OctahedronGeometry(.3, 0), color: 0xfff0a0, low: 0xffc040, size: [1, 1.25, .4] }, { geometry: new THREE.OctahedronGeometry(.3, 0), color: 0xfff0a0, low: 0xffc040, size: [.4, .7, 1] }], { lit: false });
  top.position.y = 5.05;
  createHalo(THREE, top, { color: 0xffe08a, size: 2.2, opacity: .4 });
  createHalo(THREE, root, { color: 0xffb870, size: 7.5, opacity: .16, position: [0, 2.5, 0] });
  const COUNT = 28, bulbs = new THREE.InstancedMesh(ball(THREE, .075, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), COUNT), spot = new THREE.Object3D(), tint = new THREE.Color(), bright = LIGHTS.map(c => new THREE.Color(c));
  for (let k = 0; k < COUNT; k++) { const a = k / COUNT * TAU; spot.position.set(Math.sin(a) * (R + .09), 3.47, Math.cos(a) * (R + .09)); spot.updateMatrix(); bulbs.setMatrixAt(k, spot.matrix); bulbs.setColorAt(k, bright[k % 6]); }
  bulbs.name = 'Carousel bulbs';
  spin.add(bulbs);
  const coats = [0xfffaf0, 0xffe0a0, 0xa8e8f4, 0xffc0d0, 0xffffff];
  const horses = coats.map((coat, k) => {
    const a = k / 5 * TAU, ride = addGroup(THREE, spin, k === 4 ? 'Carousel swan' : 'Carousel horse', Math.sin(a) * (R - .55), 1.1, Math.cos(a) * (R - .55), a + Math.PI / 2);
    addPainted(THREE, ride, 'Carousel ride', carouselRide(THREE, k === 4, coat, LIGHTS[(k * 2) % 6]), { double: true });
    return { ride, k };
  });
  const light = new THREE.PointLight(0xffd8a0, 3.2, 9, 1.4);
  light.position.set(0, 2.8, 0);
  root.add(light);
  const hit = createHitBox(THREE, root, { radius: radius, y: 2, name: 'carousel hit area' });
  const at = new THREE.Vector3();
  let angle = 0, speed = 0, want = 0, clock = 0, blink = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { want = pulse(t); }, rest() { want = 0; } });
  return {
    id: 'carousel', object: root, hit,
    onTap() { reaction.trigger(); sound('carousel'); sparkles?.emit(root.localToWorld(at.set(0, 4.9, 0)), { amount: 16, spread: 1, speed: .7, size: .1, life: 1.6, tint: 0xffd166 }); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      speed = ease(speed, want, dt, 3, 1.2);
      clock += dt; blink += dt * (2 + speed * 6);
      angle += dt * (.45 + speed * 1.2) * calm;
      spin.rotation.y = angle;
      for (const { ride, k } of horses) { ride.position.y = 1.1 + Math.sin(angle * 3 + k * 1.3) * .22; ride.rotation.x = -Math.cos(angle * 3 + k * 1.3) * .1 * calm; }
      for (let k = 0; k < COUNT; k++) bulbs.setColorAt(k, tint.copy(bright[k % 6]).multiplyScalar(.62 + .38 * smooth(Math.sin(blink + k * .9) * 1.5 + .5)));
      bulbs.instanceColor.needsUpdate = true;
      top.rotation.y = clock * 1.5;
    },
    reset() { reaction.reset(); speed = want = 0; },
  };
}

/** Three giant swirl lollipops. Tap: they spin like whirlpools, one after another. */
export function createLollipops({ THREE, scene, sound = () => {}, sparkles, reducedMotion }, { x, z }) {
  const root = addGroup(THREE, scene, 'Giant lollipops', x, 0, z);
  // Two arms of candy that wind out from the middle, on a rounded disc.
  const swirl = (r, turned, s) => strandGeometry(THREE, Array.from({ length: 26 }, (_, i) => { const t = i / 25, a = turned + t * 4.6, d = t * r * .93; return [Math.cos(a) * d, Math.sin(a) * d, s * r * .15 * Math.sqrt(1 - t * t * .8)]; }), Array.from({ length: 26 }, (_, i) => r * (.02 + .17 * (i / 25))), { sides: 6, flat: 1 });
  const pops = [[0, 0, 3, .75, [0xff6b8a, 0xfff4f4]], [.95, .5, 2.3, .55, [0x5ccfee, 0xf4fdff]], [-.85, .45, 2, .5, [0x8edc58, 0xfff0b0]]].map(([px, pz, h, r, [a, b]], k) => {
    const grass = Array.from({ length: 5 }, (_, i) => ({ geometry: leafGeometry(THREE, .34, .1), color: 0x8ad07a, low: 0x3a7a52, turn: [.5, i * 1.26, 0], at: [px, 0, pz] }));
    addPainted(THREE, root, 'Lollipop stick', [{ geometry: rod(THREE, .055, h, 9, .065), color: 0xffffff, low: 0xe8d0dc, at: [px, h / 2, pz] },
      { geometry: strandGeometry(THREE, Array.from({ length: 22 }, (_, i) => [px + Math.sin(i * .9) * .055, .1 + i / 21 * (h - .2), pz + Math.cos(i * .9) * .055]), Array(22).fill(.018), { sides: 4 }), color: a },
      ...[-1, 1].flatMap(s => [{ geometry: lobeGeometry(THREE, 3, 1), color: 0xffe08a, low: 0xe89a4a, at: [px + s * .12, h * .8, pz + .05], size: [.13, .09, .05] }]), ...grass.map(g => ({ ...g, geometry: g.geometry.rotateX(.5), turn: [0, g.turn[1], 0] }))], { double: true });
    const disc = addGroup(THREE, root, 'Lollipop', px, h + r * .7, pz);
    addPainted(THREE, disc, 'Lollipop candy', [{ geometry: ball(THREE, r, 3), color: a, size: [1, 1, .17] }, { geometry: new THREE.TorusGeometry(r * .96, r * .085, 7, 28), color: b },
      ...[1, -1].flatMap(s => [0, Math.PI].map(turned => ({ geometry: swirl(r, turned, s), color: b, size: [1, 1, .55] })))]);
    return { disc, k };
  });
  createHalo(THREE, root, { color: 0xff9ac0, size: 4.4, opacity: .16, position: [0, 2.9, .2] });
  const hit = createHitBox(THREE, root, { radius: 1.2, y: 2.4, name: 'lollipops hit area' });
  const at = new THREE.Vector3();
  let t0 = -1, spins = pops.map(() => 0), speeds = pops.map(() => 0);
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { t0 = t; }, rest() { t0 = -1; } });
  return {
    id: 'lollipops', object: root, hit,
    onTap() { reaction.trigger(); sound('swirl'); sparkles?.emit(at.set(x, 3.4, z), { amount: 12, spread: 1, speed: .6, size: .09, life: 1.4, tint: 0xff9fb8 }); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      pops.forEach(({ disc, k }) => {
        speeds[k] = ease(speeds[k], t0 >= 0 ? pulse((t0 - k * .1) * 1.4) : 0, dt, 4, 2);
        spins[k] += dt * (.3 + speeds[k] * 5) * calm;
        disc.rotation.set(0, Math.sin(spins[k] * .2) * .3, spins[k]);
        disc.scale.setScalar(1 + speeds[k] * .08);
      });
    },
    reset() { reaction.reset(); t0 = -1; speeds = speeds.map(() => 0); },
  };
}

const balloonShape = (THREE, r) => turnedGeometry(THREE, [[0, -1.24], [.1, -1.3], [.05, -1.16], [.3, -1], [.72, -.55], [.97, 0], [.9, .5], [.55, .9], [0, 1.06]].map(([a, b]) => [a * r, b * r]), 14);
/** A cart: a panelled box with a scalloped rim on two spoked wheels, in the given colours. */
function cartParts(THREE, { w, h, d, y, color, low, trim = 0xffd166 }) {
  const wheel = s => [{ geometry: new THREE.TorusGeometry(.24, .035, 6, 20), color: trim, at: [s * w * .38, .27, d / 2 + .05] }, { geometry: ball(THREE, .05, 1), color: trim, at: [s * w * .38, .27, d / 2 + .06] },
    ...[0, 1, 2, 3].map(k => ({ geometry: rod(THREE, .014, .46, 5), color: trim, at: [s * w * .38, .27, d / 2 + .05], turn: [0, 0, k * Math.PI / 4] }))];
  return [{ geometry: new THREE.BoxGeometry(w, h, d), color, low, at: [0, y, 0] }, { geometry: new THREE.BoxGeometry(w + .1, .07, d + .1), color: 0xfff6e4, at: [0, y + h / 2, 0] }, { geometry: new THREE.BoxGeometry(w + .05, .06, d + .05), color: trim, at: [0, y - h / 2, 0] },
    ...[-1, 0, 1].map(k => ({ geometry: ball(THREE, .11, 1), color: 0xfff6e4, at: [k * w * .32, y, d / 2], size: [1, 1, .2] })), ...wheel(-1), ...wheel(1),
    ...[-1, 1].map(s => ({ geometry: strandGeometry(THREE, [[s * w * .3, y, -d / 2], [s * w * .3, y + .1, -d / 2 - .25], [s * w * .3, y + .25, -d / 2 - .42]], [.025, .025, .03], { sides: 6 }), color: 0xa87848 })), { geometry: rod(THREE, .025, w * .62, 6).rotateZ(Math.PI / 2), color: 0xa87848, at: [0, y + .25, -d / 2 - .42] }];
}

/**
 * A balloon cart with a bunch of glowing balloons on strings. Tap: one balloon
 * floats up high and pops into glowing confetti; it grows back on the cart.
 */
export function createBalloonCart({ THREE, scene, sound = () => {}, sparkles, reducedMotion }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, 'Balloon cart', x, 0, z, yaw);
  addPainted(THREE, root, 'Balloon cart body', [...cartParts(THREE, { w: 1.1, h: .46, d: .7, y: .6, color: 0x4ab0ea, low: 0x2a70b0 }), { geometry: rod(THREE, .03, .9, 7), color: 0xffffff, at: [0, 1.25, 0] }, { geometry: ball(THREE, .06, 1), color: 0xffd166, at: [0, 1.7, 0] }]);
  const balloons = [], shape = balloonShape(THREE, .27);
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * TAU, rr = k ? .45 : 0;
    const group = addGroup(THREE, root, 'Balloon', Math.sin(a) * rr, 2.3 + (k % 3) * .25, Math.cos(a) * rr), home = group.position.clone(), c = LIGHTS[k % LIGHTS.length];
    const skin = new THREE.Mesh(shape, new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .4 }));
    skin.name = 'Balloon skin'; group.add(skin);
    addPainted(THREE, group, 'Balloon string', [{ geometry: strandGeometry(THREE, [[0, -.33, 0], [-home.x * .35, -.6, -home.z * .35], [-home.x, 1.7 - home.y, -home.z]], [.006, .006, .006], { sides: 3 }), color: 0xffffff }, { geometry: ball(THREE, .05, 1), color: 0xffffff, at: [-.08, .12, .22], size: [.6, 1, .3] }], { lit: false });
    balloons.push({ group, home, k, tint: c });
  }
  const hit = createHitBox(THREE, root, { radius: .95, y: 1.8, name: 'balloons hit area' });
  const at = new THREE.Vector3();
  let clock = 0, flyer = 0, rise = -1, popped = false;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { rise = t; }, rest() { rise = -1; } });
  return {
    id: 'balloons', object: root, hit,
    onTap() { flyer = (flyer + 1) % balloons.length; popped = false; reaction.trigger(); sound('balloon'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt;
      for (const { group, home, k, tint } of balloons) {
        group.position.set(home.x + Math.sin(clock * 1.2 + k) * .05 * calm, home.y + Math.sin(clock * 1.5 + k * 2) * .06 * calm, home.z);
        group.rotation.z = Math.sin(clock * 1.1 + k * 1.7) * .07 * calm;
        if (k !== flyer || rise < 0) { group.visible = true; group.scale.setScalar(1); continue; }
        const up = smooth(rise / .6);
        group.position.y = home.y + up * 4.5;
        group.visible = rise < .62 || rise > .8;
        group.scale.setScalar(rise > .8 ? smooth((rise - .8) / .2) : 1); // grows back on the cart
        if (rise > .8) group.position.y = home.y;
        if (rise >= .6 && !popped) {
          popped = true;
          sound('pop');
          sparkles?.emit(root.localToWorld(at.set(home.x, home.y + 4.5, home.z)), { amount: 26, sphere: 2.2, size: .1, life: 1.6, tint });
        }
      }
    },
    reset() { reaction.reset(); rise = -1; },
  };
}

/**
 * The fireworks cart: a little wagon of rockets. Tap: rockets go up and burst
 * slowly into big star-shaped bursts (`fireworks` is a sparkle pool). Also fires a
 * slow burst on its own now and then.
 */
export function createFireworksCart({ THREE, scene, sound = () => {}, sparkles, reducedMotion }, { x, z, yaw = 0, fireworks }) {
  const root = addGroup(THREE, scene, 'Fireworks cart', x, 0, z, yaw);
  const missile = (c, at = [0, 0, 0]) => [{ geometry: rod(THREE, .065, .56, 9), color: c, at }, ...[-.14, .1].map(dy => ({ geometry: rod(THREE, .068, .06, 9), color: 0xfff6e4, at: [at[0], at[1] + dy, at[2]] })),
    { geometry: new THREE.ConeGeometry(.09, .2, 9), color: 0xfff6e4, low: 0xffd166, at: [at[0], at[1] + .38, at[2]] }, { geometry: rod(THREE, .012, .5, 5), color: 0xa87848, at: [at[0] + .07, at[1] - .2, at[2]] }];
  addPainted(THREE, root, 'Fireworks cart body', [...cartParts(THREE, { w: 1.2, h: .5, d: .8, y: .62, color: 0x8a52b0, low: 0x55307a }), ...LIGHTS.flatMap((c, k) => missile(c, [-.4 + (k % 3) * .4, 1.12, -.2 + Math.floor(k / 3) * .4]))]);
  const rocket = addGroup(THREE, root, 'Rocket', 0, 1.2, 0);
  addPainted(THREE, rocket, 'Rocket body', [...missile(0xffd166), { geometry: new THREE.ConeGeometry(.07, .5, 8).rotateX(Math.PI), color: 0xff8a3a, low: 0xfff0a0, at: [0, -.5, 0] }], { lit: false });
  rocket.visible = false;
  const hit = createHitBox(THREE, root, { radius: .9, y: .9, name: 'fireworks hit area' });
  const queue = [], at = new THREE.Vector3();
  let shot = 0, idle = 4, fly = -1;
  const launch = (count) => {
    for (let k = 0; k < count; k++) queue.push({ wait: .9 + k * .55, x: x + (k % 2 ? 1 : -1) * (2 + (k * 2.3) % 5), y: 12 + (k * 1.7) % 4, z: z - 6 - (k % 3) * 2, tint: LIGHTS[shot++ % LIGHTS.length] });
  };
  return {
    id: 'fireworks', object: root, hit,
    onTap() { fly = 0; sound('whoosh'); launch(reducedMotion?.() ? 2 : 4); },
    update(dt) {
      idle -= dt;
      if (idle <= 0) { idle = 6; launch(1); }
      if (fly >= 0) {
        const before = fly; fly += dt; rocket.visible = fly < .9; rocket.position.y = 1.2 + (fly / .9) ** 2 * 10.5; // it gathers speed, with a tail of sparks
        if (Math.floor(fly * 20) !== Math.floor(before * 20)) sparkles?.emit(root.localToWorld(at.set(0, rocket.position.y - .6, 0)), { amount: 2, spread: .1, speed: .3, size: .09, life: .7, tint: 0xffc060 });
        if (fly > .9) fly = -1;
      }
      for (let i = queue.length - 1; i >= 0; i--) {
        const f = queue[i];
        f.wait -= dt;
        if (f.wait > 0) continue;
        fireworks.emit(at.set(f.x, f.y, f.z), { amount: 34, sphere: 3.6, size: .45, life: 2.4, tint: f.tint });
        fireworks.emit(at.set(f.x, f.y, f.z), { amount: 10, sphere: 1.4, size: .3, life: 1.8, tint: 0xffffff });
        sound('firework');
        queue.splice(i, 1);
      }
    },
    reset() { queue.length = 0; idle = 4; fly = -1; rocket.visible = false; },
  };
}

/**
 * The party boat at the dock: a round-bellied boat with a striped cabin, a little
 * funnel and a string of lanterns from mast to bow and stern. Tap: "toot toot!",
 * a puff of steam, and the lanterns swing. `sail(t)` moves it in from the sea
 * (0 = far out, 1 = at the dock) for the opening.
 */
export function createPartyBoat({ THREE, scene, sound = () => {}, sparkles, reducedMotion }, { x, z, yaw = 0, from }) {
  const root = addGroup(THREE, scene, 'Party boat', x, 0, z, yaw);
  // The hull: ribs from stern to bow (+x), each a row from the keel up to the rail.
  const LONG = 2.75, shape = (u, v) => { // u -1..1 along, v 0 (keel) to 1 (rail)
    const full = (1 - Math.abs(u) ** 2.6) ** .6, belly = Math.sin(Math.PI / 2 * Math.min(1, v * 1.25 + .12));
    return [u * LONG * (.84 + .16 * v), -.55 + v * (1.2 + .32 * u * u), 1.24 * full * belly + .02];
  };
  const loft = (v0, v1, out = 0) => {
    const positions = [], index = [], n = 22, m = 4;
    for (const s of [-1, 1]) { const base = positions.length / 3; for (let i = 0; i <= n; i++) for (let k = 0; k <= m; k++) { const [a, b, c] = shape(i / n * 2 - 1, v0 + (v1 - v0) * k / m); positions.push(a, b, s * (c + out)); if (i && k) { const p = base + (i - 1) * (m + 1) + k - 1, q = p + m + 1; if (s > 0) index.push(p, q, p + 1, p + 1, q, q + 1); else index.push(p, p + 1, q, p + 1, q + 1, q); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); g.setIndex(index); g.computeVertexNormals(); return g;
  };
  const deck = new THREE.Shape(Array.from({ length: 41 }, (_, i) => { const u = Math.cos(i / 40 * TAU), s = Math.sin(i / 40 * TAU) >= 0 ? 1 : -1, [a, , c] = shape(u * .999, .95); return new THREE.Vector2(a, s * c); }));
  const rail = s => Array.from({ length: 15 }, (_, i) => { const u = (i / 14 * 2 - 1) * .96, [a, b, c] = shape(u, 1); return [a, b + .34, s * (c - .04)]; });
  const ring = (px, pz) => [{ geometry: new THREE.TorusGeometry(.17, .045, 7, 16), color: 0xffffff, at: [px, 1.3, pz] }, ...[0, 1, 2, 3].map(k => ({ geometry: new THREE.TorusGeometry(.17, .05, 7, 4, .5), color: 0xf0506a, at: [px, 1.3, pz], turn: [0, 0, k * Math.PI / 2] }))];
  addPainted(THREE, root, 'Boat hull', [
    { geometry: loft(0, .34), color: 0xc8404e, low: 0x8a2438 }, { geometry: loft(.34, .82), color: 0x4a86d8, low: 0x2c5496 }, { geometry: loft(.82, .92, .03), color: 0xffd166, low: 0xe0a040 }, { geometry: loft(.92, 1), color: 0xfff6e4 },
    { geometry: new THREE.ShapeGeometry(deck).rotateX(-Math.PI / 2), color: 0xd8a870, at: [0, .6, 0] },
    ...Array.from({ length: 9 }, (_, k) => ({ geometry: new THREE.BoxGeometry(4.4 - Math.abs(k - 4) * .5, .012, .02), color: 0xa87848, at: [0, .605, -.88 + k * .22] })),
    // (the rail is open on the dock side, where they stand: -z, x 1 to 2.4)
    { geometry: strandGeometry(THREE, rail(1), Array(15).fill(.035), { sides: 6 }), color: 0xfff6e4 }, { geometry: strandGeometry(THREE, rail(-1).slice(0, 10), Array(10).fill(.035), { sides: 6 }), color: 0xfff6e4 },
    ...[1, -1].flatMap(s => rail(s).filter((_, i) => s > 0 || i < 10).map(([a, b, c]) => ({ geometry: rod(THREE, .022, .36, 5), color: 0xfff6e4, at: [a, b - .18, c] }))),
    // The cabin: striped boards, a curved roof, round windows, a door, the funnel and the mast.
    ...Array.from({ length: 12 }, (_, k) => ({ geometry: new THREE.BoxGeometry(.18, 1.1, 1.4), color: k % 2 ? 0xffffff : 0xf0506a, low: k % 2 ? 0xe0d4d8 : 0xc03050, at: [-.99 + k * .18, 1.15, 0] })),
    { geometry: new THREE.CylinderGeometry(1.35, 1.35, 2.5, 14, 1, true, -.66, 1.32).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), color: 0x8a5ab8, low: 0x5a3a86, at: [0, .78, 0] },
    { geometry: turnedGeometry(THREE, [[.2, 0], [.17, .5], [.19, .62], [.24, .66], [.24, .84], [.17, .86]], 14), color: 0xf0506a, low: 0xb83052, at: [.6, 1.95, 0] }, { geometry: rod(THREE, .185, .14, 14), color: 0xfff6e4, at: [.6, 2.3, 0] },
    { geometry: rod(THREE, .035, 2.9, 8, .055), color: 0xc89a62, at: [-.5, 3.25, 0] }, { geometry: ball(THREE, .09, 1), color: 0xffd166, at: [-.5, 4.74, 0] },
    { geometry: leafGeometry(THREE, .62, .34).rotateZ(Math.PI / 2), color: 0xff6b8a, at: [-.52, 4.5, 0] },
    ...[1, -1].flatMap(s => ring(1.6, s * 1.22).filter(() => s > 0)),
    ...[-2.4, 2.4].map(px => ({ geometry: turnedGeometry(THREE, [[.07, 0], [.05, .1], [.05, .22], [.09, .26], [0, .3]], 9), color: 0xffd166, at: [px, .78, 0] })),
  ], { double: true });
  const shine = [1, -1].flatMap(s => [-.7, -.2, .3, .8].map(px => ({ geometry: new THREE.CircleGeometry(.16, 16), color: 0xfff0b0, low: 0xffc060, at: [px, 1.3, s * .715], turn: [0, s > 0 ? 0 : Math.PI, 0] })));
  addPainted(THREE, root, 'Boat windows', shine, { lit: false });
  addPainted(THREE, root, 'Boat window frames', shine.map(({ at: p }) => ({ geometry: new THREE.TorusGeometry(.17, .028, 6, 18), color: 0xffd166, low: 0xc88a3a, at: p })));
  // Lanterns on two ropes from the masthead; each rope swings as one.
  const ropes = [-2.5, 2.5].map((ex, side) => {
    const swing = addGroup(THREE, root, 'Boat lanterns'), line = t => [-.5 + (ex + .5) * t, 4.6 + (1.15 - 4.6) * t - Math.sin(Math.PI * t) * .4, 0];
    addPainted(THREE, swing, 'Lantern rope', [{ geometry: strandGeometry(THREE, Array.from({ length: 9 }, (_, i) => line(i / 8)), Array(9).fill(.014), { sides: 4 }), color: 0xfff6e4 }], { lit: false });
    const lamps = Array.from({ length: 6 }, (_, k) => {
      const lantern = addGroup(THREE, swing, 'Boat lantern', ...line((k + .7) / 6.4)), c = LIGHTS[(k + side * 3) % 6];
      addPainted(THREE, lantern, 'Boat lantern light', [{ geometry: turnedGeometry(THREE, [[.05, -.3], [.12, -.24], [.145, -.16], [.12, -.08], [.05, -.02]], 10), color: 0xffffff, low: c }, { geometry: rod(THREE, .05, .03, 8), color: 0xffd166, at: [0, -.01, 0] }, { geometry: rod(THREE, .05, .03, 8), color: 0xffd166, at: [0, -.31, 0] }], { lit: false });
      return { lantern, k };
    });
    createHalo(THREE, swing, { color: 0xffc070, size: 3.6, opacity: .2, position: line(.5) });
    return lamps;
  }).flat();
  const light = new THREE.PointLight(0xffc890, 2, 8, 1.4);
  light.position.set(0, 2.5, 0);
  root.add(light);
  const hit = createHitBox(THREE, root, { radius: 1.6, y: 1.4, name: 'boat hit area' });
  const at = new THREE.Vector3(), home = new THREE.Vector3(x, 0, z), away = new THREE.Vector3(from.x, 0, from.z);
  let clock = 0, swing = 0, want = 0, sailing = 1, foam = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { want = pulse(t); }, rest() { want = 0; } });
  return {
    id: 'boat', object: root, hit,
    onTap() { reaction.trigger(); sound('toot'); sparkles?.emit(root.localToWorld(at.set(.6, 2.9, 0)), { amount: 12, spread: .3, speed: .7, size: .14, life: 1.6, tint: 0xf0f0f0 }); },
    sail(t) { sailing = t; },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      swing = ease(swing, want, dt);
      clock += dt; foam += dt;
      root.position.lerpVectors(away, home, smooth(sailing));
      root.position.y = Math.sin(clock * 1.2) * .06 * calm;
      root.rotation.z = Math.sin(clock * .9) * .03 * calm;
      root.rotation.x = Math.sin(clock * .7 + 1) * .025 * calm;
      if (sailing > .02 && sailing < .97 && foam > .16) { foam = 0; for (const s of [-1, 1]) sparkles?.emit(root.localToWorld(at.set(s * 2.3, -.3, s * .4)), { amount: 2, spread: .4, speed: .35, size: .12, life: 1.1, tint: 0xd8f0ff }); } // foam along her sides
      for (const { lantern, k } of ropes) lantern.rotation.x = Math.sin(clock * 2 + k) * (.08 + swing * .4) * calm;
    },
    reset() { reaction.reset(); swing = want = 0; sailing = 1; },
  };
}

/** A big lit Ferris wheel on a little islet out at sea: it turns slowly, its bulbs glow, children's gondolas hang from it. */
export function createFerrisWheel({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { id = 'ferris', x, z, yaw = 0, radius = 4.5 }) {
  const root = addGroup(THREE, scene, 'Ferris wheel', x, 0, z, yaw), hub = radius + 1.2, pillar = [];
  for (const s of [-1, 1]) for (const f of [-1, 1]) pillar.push({ geometry: strandGeometry(THREE, [[s * 2.1, 0, f * .55], [s * .9, hub * .6, f * .5], [0, hub, f * .42]], [.17, .13, .12], { sides: 7 }), color: 0xfff6e4, low: 0xd8a8c0 });
  addPainted(THREE, root, 'Ferris wheel islet', [{ geometry: turnedGeometry(THREE, [[5.4, -.9], [4.6, -.1], [4.1, .16], [2, .24], [0, .26]], 24), color: 0x6a9a62, low: 0xd0c090 }, ...pillar, { geometry: rod(THREE, .2, 1.1, 12).rotateX(Math.PI / 2), color: 0xffd166, at: [0, hub, 0] },
    { geometry: new THREE.BoxGeometry(3, .2, 1.8), color: 0xc89a62, at: [0, .32, 0] }], { double: true });
  const wheel = addGroup(THREE, root, 'Ferris wheel spin', 0, hub, 0), around = (n, make) => Array.from({ length: n }, (_, k) => make(k / n * TAU, k)).flat();
  addPainted(THREE, wheel, 'Ferris wheel rims', [-.3, .3].flatMap(f => [
    { geometry: new THREE.TorusGeometry(radius, .07, 6, 40), color: 0xffe08a, at: [0, 0, f] }, { geometry: new THREE.TorusGeometry(radius * .6, .05, 6, 30), color: 0xff8aa4, at: [0, 0, f] },
    ...around(10, a => ({ geometry: rod(THREE, .035, radius, 5), color: 0xfff6e4, at: [Math.sin(a) * radius / 2, Math.cos(a) * radius / 2, f], turn: [0, 0, -a] }))]), { lit: false });
  addPainted(THREE, wheel, 'Ferris wheel bulbs', around(40, (a, k) => ({ geometry: ball(THREE, .09, 0), color: LIGHTS[k % 6], at: [Math.sin(a) * radius, Math.cos(a) * radius, .38] })), { lit: false });
  createHalo(THREE, root, { color: 0xffa8c0, size: 13, opacity: .2, position: [0, hub, .5] });
  const cabins = around(10, (a, k) => {
    const cabin = addGroup(THREE, wheel, 'Ferris cabin', Math.sin(a) * radius, Math.cos(a) * radius, 0), c = LIGHTS[k % 6];
    addPainted(THREE, cabin, 'Ferris gondola', [{ geometry: turnedGeometry(THREE, [[.16, -.82], [.34, -.74], [.4, -.5], [.42, -.46]], 12), color: 0xffffff, low: c }, { geometry: turnedGeometry(THREE, [[.46, -.1], [.3, .04], [0, .14]], 12), color: c, low: c },
      ...[0, 1, 2, 3].map(i => ({ geometry: rod(THREE, .018, .4, 4), color: 0xfff6e4, at: [Math.sin(i * 1.57 + .78) * .36, -.28, Math.cos(i * 1.57 + .78) * .36] })), ...(k % 3 ? [{ geometry: ball(THREE, .13, 1), color: [0xe8b890, 0x8a5a3a][k % 2], at: [0, -.34, 0] }, { geometry: ball(THREE, .145, 1), color: [0x4a2a1a, 0xffd166][k % 2], at: [0, -.29, -.03] }] : [])], { lit: false, double: true });
    return cabin;
  });
  // Tap: the wheel turns faster for a while (and the scene plays a camera moment round it).
  const hit = createHitBox(THREE, root, { radius: radius + .6, y: radius + 1.2, name: `${id} hit area` });
  let angle = 0, boost = 0, boostWant = 0, clock = 0;
  const reaction = createTapReaction({ duration: 6, apply(t) { boostWant = hold(t, 0, .85, .15); }, rest() { boostWant = 0; } });
  return {
    id, root, object: root, hit,
    onTap() { reaction.trigger(); sound('carousel'); },
    update(dt) {
      reaction.update(dt);
      boost = ease(boost, boostWant, dt, 3, .8);
      clock += dt;
      angle += dt * (.15 + boost * .45) * (reducedMotion() ? .5 : 1);
      wheel.rotation.z = angle; cabins.forEach((cabin, k) => { cabin.rotation.z = -angle + Math.sin(clock * 1.2 + k) * (.05 + boost * .1); });
    },
    reset() { reaction.reset(); angle = boost = boostWant = 0; },
  };
}

/**
 * Strings of coloured light bulbs between candy-striped poles round the fair (with a soft
 * glow on each pole), and a few fair stalls (sweets, popcorn, a giant cupcake): decoration.
 */
export function createFairDecor({ THREE, scene }, { poles, stalls, seed = 5 }) {
  const random = seededRandom(seed), group = addGroup(THREE, scene, 'Fair decor');
  const spot = new THREE.Object3D(), tint = new THREE.Color();
  const scatter = (name, geometry, material, places) => {
    const batch = new THREE.InstancedMesh(geometry, material, places.length);
    places.forEach(([px, py, pz, yaw = 0, c = 0xffffff], i) => { spot.position.set(px, py, pz); spot.rotation.y = yaw; spot.updateMatrix(); batch.setMatrixAt(i, spot.matrix); batch.setColorAt(i, tint.set(c)); });
    batch.name = name; batch.computeBoundingSphere(); group.add(batch);
  };
  const lit = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  scatter('Candy poles', paintedGeometry(THREE, [{ geometry: turnedGeometry(THREE, [[.2, 0], [.17, .12], [.09, .2], [.075, 3.8]], 10), color: 0xffffff, low: 0xe8d4dc },
    { geometry: strandGeometry(THREE, Array.from({ length: 40 }, (_, i) => [Math.sin(i * .8) * .07, .25 + i * .09, Math.cos(i * .8) * .07]), Array(40).fill(.032), { sides: 4 }), color: 0xf0506a }, { geometry: turnedGeometry(THREE, [[.07, 3.72], [.16, 3.78], [.12, 3.84], [0, 3.86]], 10), color: 0xffd166 }]), lit, poles.map(([px, pz]) => [px, 0, pz]));
  const bulbs = [];
  for (let i = 0; i < poles.length; i++) {
    const [ax, az] = poles[i], [bx, bz] = poles[(i + 1) % poles.length];
    const count = Math.round(Math.hypot(bx - ax, bz - az) / .42);
    bulbs.push([ax, 3.98, az, 0, 0xffe08a]);
    for (let k = 1; k < count; k++) { const t = k / count; bulbs.push([ax + (bx - ax) * t, 3.7 - Math.sin(Math.PI * t) * .8, az + (bz - az) * t, 0, LIGHTS[(i + k) % 6]]); }
  }
  // The stalls: a counter with a scalloped, striped awning and shelves of sweets; a giant cupcake.
  const near = { sweets: [], popcorn: [], cupcake: [] }, drop = (k, c) => ({ geometry: new THREE.CircleGeometry(.15, 7, Math.PI, Math.PI), color: c, at: [-.75 + k * .3, 2.2, .82] });
  const stand = (a, b) => [{ geometry: new THREE.BoxGeometry(1.8, 1, .8), color: 0xfff6e4, low: 0xd8b8a0, at: [0, .5, 0] }, { geometry: new THREE.BoxGeometry(2, .08, 1), color: 0xc88a52, at: [0, 1.04, 0] },
    ...[0, 1, 2, 3, 4, 5].flatMap(k => { const c = k % 2 ? 0xffffff : a; return [{ geometry: new THREE.BoxGeometry(.3, .04, 1.3), color: c, at: [-.75 + k * .3, 2.38, .2], turn: [.28, 0, 0] }, drop(k, c)]; }),
    ...[-1, 1].flatMap(s => [.42, -.38].map(f => ({ geometry: rod(THREE, .035, 2.3, 7), color: 0xffe08a, at: [s * .86, 1.25, f] }))), ...[0, 1, 2].map(k => ({ geometry: new THREE.CircleGeometry(.14, 12), color: b, at: [-.5 + k * .5, .55, .405] }))];
  const jars = Array.from({ length: 7 }, (_, k) => [{ geometry: turnedGeometry(THREE, [[.09, 0], [.1, .05], [.1, .22], [.06, .28]], 9), color: LIGHTS[k % 6], at: [-.66 + k * .22, 1.08, .1] }, { geometry: ball(THREE, .07, 1), color: 0xffffff, at: [-.66 + k * .22, 1.38, .1], size: [1, .6, 1] }]).flat();
  const corn = Array.from({ length: 24 }, (_, k) => ({ geometry: ball(THREE, .09 + random() * .03, 0), color: k % 3 ? 0xfffae0 : 0xffe49a, at: [(random() - .5) * .95, 1.52 + random() * .16, (random() - .5) * .4] }));
  const shapes = {
    sweets: [...stand(0xff7a98, 0xb69cff), ...jars],
    popcorn: [...stand(0x6ad4ee, 0xffd166), { geometry: new THREE.BoxGeometry(1.1, .44, .55), color: 0xf0506a, low: 0xb83052, at: [0, 1.3, 0] }, ...corn],
    cupcake: [...Array.from({ length: 18 }, (_, k) => ({ geometry: turnedGeometry(THREE, [[.66, 0], [.92, 1]], 1, k / 18 * TAU, TAU / 18), color: k % 2 ? 0xe8a860 : 0xffd098, low: k % 2 ? 0xb87838 : 0xe0a868 })),
      ...[[1, 1.2, .3], [.8, 1.52, .26], [.56, 1.82, .22], [.3, 2.08, .18]].map(([w, y, t], k) => ({ geometry: new THREE.TorusGeometry(w - t * .6, t, 8, 20).rotateX(Math.PI / 2), color: k % 2 ? 0xffd8ea : 0xffbcd8, low: 0xf490bc, at: [0, y, 0] })), { geometry: turnedGeometry(THREE, [[.95, 1], [.5, 1.7], [0, 2.1]], 14), color: 0xffc8e0 },
      { geometry: ball(THREE, .21), color: 0xff5a6a, low: 0xc02848, at: [0, 2.36, 0] }, { geometry: strandGeometry(THREE, [[0, 2.5, 0], [.05, 2.7, 0], [.16, 2.82, 0]], [.018, .016, .01], { sides: 5 }), color: 0x6aa84a },
      ...Array.from({ length: 16 }, (_, k) => ({ geometry: new THREE.CapsuleGeometry(.025, .1, 2, 5), color: LIGHTS[k % 6], at: [Math.sin(k * 2.4) * (1.02 - (k % 3) * .2), 1.36 + (k % 3) * .32, Math.cos(k * 2.4) * (1.02 - (k % 3) * .2)], turn: [k, k * 2, 0] }))],
  };
  for (const { x, z, kind } of stalls) {
    const yaw = Math.atan2(-x, -z);
    near[kind].push([x, 0, z, yaw]);
    if (kind !== 'cupcake') for (let k = 0; k < 8; k++) { const dx = -.84 + k * .24, dz = .86; bulbs.push([x + Math.cos(yaw) * dx + Math.sin(yaw) * dz, 2.1, z - Math.sin(yaw) * dx + Math.cos(yaw) * dz, 0, LIGHTS[k % 6]]); }
  }
  for (const kind of Object.keys(shapes)) if (near[kind].length) scatter(`Fair stall ${kind}`, paintedGeometry(THREE, shapes[kind]), lit, near[kind]);
  scatter('Light strings', ball(THREE, .09, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }), bulbs);
  poles.forEach(([px, pz], i) => createHalo(THREE, group, { color: LIGHTS[i % 6], size: 1.8, opacity: .3, position: [px, 3.9, pz] }));
  return group;
}
