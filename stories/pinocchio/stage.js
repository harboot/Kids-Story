import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { strandGeometry } from './finish.js';
import { starGeometry } from './characters.js';

// Bruno's puppet theatre (scene 4): an open-air stage booth on the village square
// with a striped canopy, a gold frame and red curtains, the stage puppets (a clown,
// a knight and a ballerina), the five gold coins, Bruno's caravan and benches.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
const part = (THREE, parent, geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0], name = '') => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.rotation.set(rx, ry, rz);
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
};

/**
 * The stage booth: a wooden platform (`floor` high) with steps, closed striped
 * sides and back, a peaked striped canopy, a gold frame with a painted sign, stage
 * lamps along the front and bunting. The red curtains are a tap target: they swish
 * shut and open again ("ta-da!"); `flutter()` makes them billow (Bruno's sneeze),
 * `setOpen(v)` drives them for the opening.
 */
export function createPuppetStage({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z, width = 6.4, depth = 3.2, floor = .9, height = 3.2 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Puppet theatre', x, 0, z);
  const shell = addGroup(THREE, root, 'Theatre booth');
  const wood = matte(0x9a6a40), boards = matte(0xb8875a), red = matte(0xd8403a), cream = matte(0xf6ecd8), gold = matte(0xe8b840), dark = matte(0x3a1a2a);
  const W = width / 2, D = depth / 2, top = floor + height;
  // Platform, front skirt with painted stars, steps at the side.
  for (let k = 0; k < 9; k++) mesh(kit.box, k % 2 ? boards : matte(0xa97a50), 0, floor - .05, -D + (k + .5) * depth / 9, width, .1, depth / 9 - .015, shell); // planks
  mesh(kit.box, gold, 0, floor - .06, D + .02, width + .1, .1, .06, shell);
  mesh(kit.box, wood, 0, (floor - .1) / 2, 0, width - .1, floor - .1, depth - .1, shell);
  for (let k = 0; k < 6; k++) mesh(kit.box, k % 2 ? red : cream, -W + .55 + k * (width - 1.1) / 5, floor * .45, D - .03, .5, floor * .6, .03, shell);
  for (let k = 0; k < 3; k++) mesh(kit.box, wood, W + .35, (k + .5) * floor / 3, D - .5 - k * .3, .7, (k + 1) * floor / 3, .3, shell);
  // Striped sides and back (fabric panels), a gold frame, a top board with a sign.
  const stripes = Math.round(width / .5);
  for (let k = 0; k < stripes; k++) mesh(kit.box, k % 2 ? red : cream, -W + (k + .5) * width / stripes, floor + height / 2, -D + .04, width / stripes, height, .06, shell);
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) mesh(kit.box, k % 2 ? red : cream, s * (W - .04), floor + height / 2, -D + (k + .5) * depth / 6, .06, height, depth / 6, shell);
  for (const s of [-1, 1]) mesh(kit.box, gold, s * (W - .15), floor + height / 2, D, .3, height, .14, shell);
  mesh(kit.box, gold, 0, top - .2, D, width, .4, .14, shell);
  mesh(kit.box, dark, 0, top - .2, D + .08, width * .5, .3, .02, shell);
  const star = starGeometry(THREE, .5, .21, .12);
  for (let k = 0; k < 7; k++) mesh(star, gold, -width * .2 + k * width * .4 / 6, top - .2, D + .1, k === 3 ? .3 : .19, k === 3 ? .3 : .19, .2, shell); // a row of gold stars on the sign
  for (const s of [-1, 1]) { // turned gold columns with a knob, and a big star over the middle
    mesh(new THREE.LatheGeometry([[.2, 0], [.2, .1], [.13, .16], [.11, .5], [.13, height * .5], [.1, height - .62], [.17, height - .5], [.2, height - .42]].map(([a, h]) => new THREE.Vector2(a, h)), 12), gold, s * (W - .15), floor, D + .1, 1, 1, 1, shell);
    mesh(kit.round, red, s * (W - .15), floor + height * .5, D + .1, .15, .06, .15, shell);
  }
  mesh(star, gold, 0, top + .28, D + .12, .9, .9, .5, shell);
  // A scalloped red valance along the top, edged in gold.
  const scallop = new THREE.CylinderGeometry(.5, .5, 1, 12, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2);
  for (let k = 0; k < 9; k++) { const sx = -W + .42 + (k + .5) * (width - .84) / 9; mesh(scallop, gold, sx, top - .4, D + .01, .66, .5, .03, shell); mesh(scallop, red, sx, top - .39, D + .03, .6, .42, .03, shell); }
  // A peaked canopy: striped slopes front and back, gold bobbles along the front.
  const slope = Math.hypot(depth / 2 + .3, 1.2), tilt = Math.atan2(1.2, depth / 2 + .3);
  for (const s of [-1, 1]) for (let k = 0; k < stripes; k++) {
    const panel = mesh(kit.box, k % 2 ? cream : red, -W + (k + .5) * width / stripes, top + .6, s * (depth / 4 + .15), width / stripes, .06, slope, shell);
    panel.rotation.x = s * tilt;
  }
  for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(.1, .3, 6), gold, s * W, top + .1, D + .3, 1, 1, 1, shell);
  for (let k = 0; k < 9; k++) mesh(kit.round, gold, -W + k * width / 8, top - .02, D + .32, .06, .06, .06, shell);
  for (const s of [-1, 0, 1]) mesh(new THREE.CylinderGeometry(.03, .03, .8, 5), wood, s * W, top + 1.6, 0, 1, 1, 1, shell);
  // Little stage lamps along the front edge.
  for (let k = 0; k < 5; k++) {
    const lx = -W + .8 + k * (width - 1.6) / 4;
    mesh(new THREE.CylinderGeometry(.08, .12, .16, 8), matte(0x4a4a4a), lx, floor + .08, D - .15, 1, 1, 1, shell);
    mesh(kit.round, matte(0xfff0b0), lx, floor + .16, D - .12, .07, .05, .07, shell);
  }
  // Painted backdrop: a hilly landscape with a sun, so the stage reads from the square.
  mesh(kit.box, matte(0x9ad0f0), 0, floor + height * .55, -D + .1, width - .6, height * .9, .02, shell);
  for (let k = 0; k < 4; k++) mesh(kit.round, matte(k % 2 ? 0xa8cc86 : 0x8cb874), -W + 1.2 + k * 1.35, floor + .75, -D + .12, 1, .8, .02, shell);
  for (let k = 0; k < 4; k++) mesh(kit.round, matte(k % 2 ? 0x7aae5a : 0x5f964e), -W + .9 + k * 1.5, floor + .4, -D + .14, 1.1, .7, .02, shell);
  for (const [cx, cy] of [[-1.6, .78], [-1.2, .84], [.3, .7], [.7, .74]]) mesh(kit.round, matte(0xffffff), cx, floor + height * cy, -D + .125, .36, .15, .02, shell); // painted clouds
  for (const [hx, tint] of [[-.9, 0xf2d08a], [-.35, 0xf0b070], [.9, 0xf6e0b0]]) { mesh(kit.box, matte(tint), hx, floor + .78, -D + .16, .34, .4, .02, shell); mesh(new THREE.ConeGeometry(.5, 1, 4), matte(0xc8643c), hx, floor + 1.1, -D + .16, .5, .26, .03, shell); } // little painted houses
  mesh(kit.round, matte(0xf6d040), W - 1.2, floor + height * .75, -D + .13, .35, .35, .02, shell);
  batchStaticMeshes(THREE, shell);
  // Flags on the poles.
  const flags = [-1, 0, 1].map(s => {
    const flag = addGroup(THREE, root, 'Theatre flag', s * W, top + 1.85, 0);
    mesh(new THREE.ConeGeometry(.18, .6, 3).rotateZ(-Math.PI / 2), [red, gold, cream][s + 1], .3, 0, 0, 1, 1, .2, flag);
    return flag;
  });
  // The red curtains: two halves gathered at the sides; they slide shut on a tap.
  const velvet = lambert(THREE, 0xa8283a, { side: THREE.DoubleSide });
  const curtainGeometry = new THREE.PlaneGeometry(1, height - .45, 36, 6).translate(0, -(height - .45) / 2, 0), folds = curtainGeometry.attributes.position;
  for (let i = 0; i < folds.count; i++) { const u = folds.getX(i) + .5, down = -folds.getY(i) / (height - .45); folds.setZ(i, Math.sin(u * TAU * 6) * (.045 + .035 * down)); }
  curtainGeometry.computeVertexNormals();
  const halves = [-1, 1].map(s => {
    const pivot = addGroup(THREE, root, 'Curtain half', s * (W - .3), top - .4, D - .08);
    const cloth = part(THREE, pivot, curtainGeometry, velvet, [-s * .5, 0, 0], [1, 1, 1], [0, 0, 0], 'Curtain cloth');
    return { pivot, cloth, s };
  });
  const span = W - .3; // a half's travel to the middle
  // The hit sits up at the gold sign, so it never covers the puppets on the stage.
  const hit = createHitBox(THREE, root, { radius: .9, y: top - .3, name: 'curtain hit area' });
  hit.position.z = D + .1;
  const at = new THREE.Vector3();
  let clock = 0, shut = 0, want = 0, billow = 0, open = 1, wave = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { want = hold(t, 0, .55, .2); }, rest() { want = 0; } });
  return {
    id: 'curtain', root, object: root, hit, floor, top, front: z + D, width,
    onTap() { reaction.trigger(); sound('tada'); sparkles?.emit(root.localToWorld(at.set(0, top - .3, D + .2)), { amount: 18, spread: 1.2, speed: .8, size: .1, life: 1.6, tint: 0xffe08a }); },
    /** The curtains billow out (Bruno's big sneeze). */
    flutter() { billow = 1; },
    /** 0 = closed, 1 = open (the opening of the scene). */
    setOpen(value) { open = value; },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      shut = ease(shut, Math.max(want, 1 - open), dt, 7, 2);
      billow = Math.max(0, billow - dt * .7);
      clock += dt; wave += dt * 3;
      const close = smooth(shut);
      for (const { pivot, cloth, s } of halves) {
        // Open: gathered narrow at the side; shut: spread to the middle.
        const widthNow = .6 + close * (span - .6);
        cloth.scale.x = widthNow;
        cloth.position.x = -s * widthNow / 2;
        pivot.rotation.x = -Math.sin(Math.PI * Math.min(1, billow * 1.2)) * .5 * calm + Math.sin(wave) * .02 * calm;
      }
      for (const [k, flag] of flags.entries()) flag.rotation.y = Math.sin(clock * 2.4 + k) * .4 * calm;
    },
    reset() { reaction.reset(); shut = want = billow = 0; open = 1; },
  };
}

// The stage puppets: wooden figures with painted faces and joints, on the humanoid
// body. Each has a costume of its own.
const PUPPETS = Object.freeze({
  clown: { name: 'Clown puppet', height: 1.42, top: '#f2c23a', bottom: '#3a7ac0', shoes: '#e8404a' },
  knight: { name: 'Knight puppet', height: 1.45, top: '#a8b0c0', bottom: '#6a7080', shoes: '#4a4a5a' },
  ballerina: { name: 'Ballerina puppet', height: 1.42, top: '#f6b0c8', bottom: '#f6b0c8', shoes: '#f6b0c8' },
});

/**
 * A stage puppet. Idle: dances along with the music (each in its own style). Tap:
 * a deep bow, or a spin (the ballerina a pirouette, the knight a sword salute, the
 * clown a cartwheel-ish tumble).
 */
export function createStagePuppet({ THREE, scene, sound = () => {}, reducedMotion }, kind, { x, y = 0, z, yaw = 0 }) {
  const look = PUPPETS[kind];
  const wood = lambert(THREE, 0xe8c48e);
  const character = createHumanoidCharacter({
    version: 1, id: `${kind}-puppet`,
    body: { preset: kind === 'ballerina' ? 'female' : 'slim', height: look.height, headSize: 1.35, armThickness: .8, legThickness: .8 },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.3 }, skin: { color: '#e8c48e' }, hair: { style: kind === 'ballerina' ? 'bun' : 'short', color: kind === 'clown' ? '#e8603a' : '#3a2418' },
    clothing: { top: { style: 'long_sleeve_shirt', color: look.top }, bottom: { style: 'trousers', color: look.bottom }, footwear: { style: 'shoes', color: look.shoes } },
  }, { hooks: { material: role => (role === 'skin' || role === 'warm' ? wood : undefined) } });
  const root = addGroup(THREE, scene, look.name, x, y, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character), H = look.height, k = H / 1.82 * 1.35;
  const head = character.joints.get('head'), chest = character.joints.get('chest'), hips = character.joints.get('hips');
  // Wooden ball joints and red painted cheeks: a puppet, like Pinocchio.
  for (const joint of ['leftElbow', 'rightElbow', 'leftKnee', 'rightKnee']) part(THREE, character.joints.get(joint), new THREE.IcosahedronGeometry(H * .028, 1), lambert(THREE, 0xb8895a));
  for (const s of [-1, 1]) part(THREE, head, new THREE.IcosahedronGeometry(.025 * k, 1), lambert(THREE, 0xff7a6a), [s * .075 * k, .07 * k, .105 * k], [1, .7, .4]);
  let prop = null;
  if (kind === 'clown') {
    part(THREE, head, new THREE.ConeGeometry(.08 * k, .22 * k, 8), lambert(THREE, 0x5fae4a), [0, .3 * k, 0], [1, 1, 1], [0, 0, .25]);
    part(THREE, head, new THREE.IcosahedronGeometry(.025 * k, 1), lambert(THREE, 0xffffff), [-.03 * k, .41 * k, 0]);
    part(THREE, head, new THREE.IcosahedronGeometry(.03 * k, 1), lambert(THREE, 0xe8403a), [0, .1 * k, .14 * k]); // red nose
    part(THREE, character.joints.get('neck'), new THREE.TorusGeometry(H * .06, H * .025, 5, 12).rotateX(Math.PI / 2), lambert(THREE, 0xffffff), [0, 0, 0]); // a ruff
    for (let b = 0; b < 3; b++) part(THREE, chest, new THREE.IcosahedronGeometry(H * .018, 1), lambert(THREE, [0xe8403a, 0x5fae4a, 0x3a7ac0][b]), [0, H * (.08 - b * .05), H * .1]);
  } else if (kind === 'knight') {
    part(THREE, head, new THREE.CylinderGeometry(.15 * k, .15 * k, .14 * k, 10, 1, true), lambert(THREE, 0xc0c8d8, { side: THREE.DoubleSide }), [0, .21 * k, 0]);
    part(THREE, head, new THREE.IcosahedronGeometry(.15 * k, 1), lambert(THREE, 0xc0c8d8), [0, .28 * k, 0], [1, .6, 1]);
    part(THREE, head, strandGeometry(THREE, [[0, .33 * k, 0], [0, .45 * k, -.03 * k], [0, .48 * k, -.12 * k], [0, .4 * k, -.19 * k]], [.02 * k, .05 * k, .05 * k, .008 * k], { sides: 8 }), lambert(THREE, 0xe8404a)); // plume
    part(THREE, chest, new THREE.LatheGeometry([[.13, -.05], [.135, .04], [.11, .12], [.06, .135]].map(([a, h]) => new THREE.Vector2(a * H / 1.1, h * H)), 16), lambert(THREE, 0xc0c8d8, { side: THREE.DoubleSide }), [0, 0, 0], [1, 1, .74]); // breastplate
    part(THREE, chest, new THREE.IcosahedronGeometry(H * .07, 0), lambert(THREE, 0xe8b840), [0, H * .02, H * .1], [1, 1.2, .3]); // a shield badge
    prop = addGroup(THREE, character.joints.get('rightWrist'), 'Wooden sword', 0, -.05, .02);
    part(THREE, prop, new THREE.BoxGeometry(.03, .45, .015), lambert(THREE, 0xd8d8e0), [0, -.25, 0]);
    part(THREE, prop, new THREE.BoxGeometry(.14, .03, .03), lambert(THREE, 0xe8b840), [0, -.02, 0]);
  } else {
    part(THREE, hips, (() => { const tulle = new THREE.CylinderGeometry(H * .075, H * .25, H * .06, 40, 2, true), p = tulle.attributes.position; for (let i = 0; i < p.count; i++) { const out = Math.hypot(p.getX(i), p.getZ(i)) / (H * .25); p.setY(i, p.getY(i) + Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 10) * H * .022 * out); } tulle.computeVertexNormals(); return tulle; })(), lambert(THREE, 0xffd0e0, { side: THREE.DoubleSide }), [0, -H * .03, 0]); // tutu
    part(THREE, chest, starGeometry(THREE, H * .03, H * .013, H * .012), lambert(THREE, 0xe8b840), [0, H * .05, H * .1]);
    part(THREE, head, new THREE.TorusGeometry(.13 * k, .012 * k, 4, 12, Math.PI), lambert(THREE, 0xe8b840), [0, .18 * k, .02 * k], [1, 1, 1], [-.5, 0, 0]); // tiara
  }
  const hit = createHitBox(THREE, root, { radius: .72, y: H * .5, name: `${kind} puppet hit area` });
  let clock = x * 2 + z, danceClock = x, w = { bow: 0, spin: 0 }, want = { ...w }, spin = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) { want = { bow: v ? 0 : hold(t, 0, .8), spin: v ? hold(t, 0, .85) : 0 }; },
    rest() { want = { bow: 0, spin: 0 }; } });
  return {
    id: `${kind}-puppet`, root, object: root, hit, character,
    onTap() { const v = reaction.trigger(); sound(v ? 'clack' : 'bow'); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt);
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt; danceClock += dt * 4.2;
      character.reset();
      // Idle: dance along (the clown hops, the knight marches, the ballerina sways on her toes).
      const beat = Math.sin(danceClock) * calm * (1 - w.bow);
      character.root.position.y = Math.abs(beat) * (kind === 'clown' ? .1 : .04) + (kind === 'ballerina' ? .03 : 0);
      if (kind === 'knight') { turn('leftHip', -.45 * Math.max(0, beat)); turn('rightHip', -.45 * Math.max(0, -beat)); turn('leftKnee', .5 * Math.max(0, beat)); turn('rightKnee', .5 * Math.max(0, -beat)); }
      else { turn('leftHip', -.3 * Math.max(0, beat)); turn('rightHip', -.3 * Math.max(0, -beat)); turn('leftKnee', .4 * Math.max(0, beat)); turn('rightKnee', .4 * Math.max(0, -beat)); }
      turn('spine', 0, beat * .15, beat * .06);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        const lift = kind === 'ballerina' ? -2.4 : kind === 'clown' ? -1.2 - beat * sign * .5 : -.4;
        turn(`${side}Shoulder`, lift * (1 - w.bow) * .8 - 2.4 * w.spin * (kind === 'knight' && side === 'right' ? 1 : .5), 0, sign * (.4 + w.bow * .3));
        turn(`${side}Elbow`, kind === 'ballerina' ? -.6 : -.5 + beat * sign * .3);
      }
      // A deep bow.
      turn('spine', .7 * w.bow); turn('head', .3 * w.bow);
      // A spin round (settles back facing the front).
      if (w.spin > .2 && !reducedMotion?.()) spin += dt * 5 * w.spin;
      else spin += Math.max(-dt * 3, Math.min(dt * 3, (Math.round(spin / TAU) * TAU - spin) * Math.min(1, dt * 3)));
      character.root.rotation.y = spin;
      if (prop) prop.rotation.x = -.8 * w.spin;
    },
    reset() { reaction.reset(); spin = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };
}

/**
 * Five gold coins on a red velvet cushion on a little stool (Bruno's gift). Tap:
 * the coins jump up and spin, glinting ("cling-cling").
 */
export function createGoldCoins({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, y = 0, z }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Gold coins', x, y, z);
  mesh(new THREE.CylinderGeometry(.28, .22, .5, 8), matte(0x8a5a34), 0, .25, 0, 1, 1, 1, root);
  mesh(kit.round, matte(0xc0283a), 0, .56, 0, .32, .1, .32, root);
  for (const s of [-1, 1]) for (const t of [-1, 1]) mesh(kit.round, matte(0xe8b840), s * .26, .56, t * .26, .04, .04, .04, root); // tassels
  const gold = new THREE.MeshLambertMaterial({ color: 0xf2c84a, emissive: 0x6a4a10, flatShading: true });
  const coinGeometry = new THREE.CylinderGeometry(.1, .1, .025, 12);
  const coins = [0, 1, 2, 3, 4].map(k => {
    const coin = new THREE.Mesh(coinGeometry, gold);
    coin.name = 'Gold coin';
    root.add(coin);
    return { coin, k, home: new THREE.Vector3(k < 3 ? (k - 1) * .13 : (k - 3.5) * .13, .66 + (k < 3 ? 0 : .03), k < 3 ? -.05 : .08) };
  });
  const hit = createHitBox(THREE, root, { radius: .72, y: .55, name: 'coins hit area' });
  const at = new THREE.Vector3();
  let clock = 0, jump = 0, want = 0, spin = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { want = pulse(t); }, rest() { want = 0; } });
  return {
    id: 'coins', root, object: root, hit,
    onTap() { reaction.trigger(); sound('cling'); sparkles?.emit(root.localToWorld(at.set(0, 1.1, 0)), { amount: 16, spread: .4, speed: .7, size: .08, life: 1.4, tint: 0xffe08a }); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      jump = ease(jump, want, dt);
      clock += dt;
      if (jump > .05) spin += dt * 6 * jump * calm;
      else spin += Math.max(-dt * 3, Math.min(dt * 3, (Math.round(spin / Math.PI) * Math.PI - spin) * Math.min(1, dt * 3)));
      for (const { coin, k, home } of coins) {
        coin.position.set(home.x * (1 - jump * .3), home.y + jump * (.35 + k * .08) * calm, home.z);
        coin.rotation.set(Math.PI / 2 * jump, spin + k, 0);
      }
    },
    reset() { reaction.reset(); jump = want = spin = 0; },
  };
}

/**
 * Bruno's caravan behind the theatre (decoration, batched): a round-roofed red
 * wagon with yellow wheels, a little chimney, a door with steps and painted stars.
 */
export function createCaravan({ THREE, scene, kit }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, "Bruno's caravan", x, 0, z, yaw);
  const red = matte(0xc8403a), yellow = matte(0xf2c23a), wood = matte(0x7a5030), cream = matte(0xf6ecd8);
  mesh(kit.box, red, 0, 1.6, 0, 4, 1.9, 2.1, root);
  const roof = new THREE.CylinderGeometry(1.15, 1.15, 4.2, 12, 1, false, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2);
  mesh(roof, cream, 0, 2.55, 0, 1, .55, 1, root);
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.5, .5, .12, 12).rotateX(Math.PI / 2), yellow, s * 1.3, .5, t * 1.1, 1, 1, 1, root);
    mesh(new THREE.CylinderGeometry(.12, .12, .14, 8).rotateX(Math.PI / 2), wood, s * 1.3, .5, t * 1.12, 1, 1, 1, root);
  }
  mesh(kit.box, wood, 2.05, 1.4, 0, .05, 1.4, .8, root);
  for (let k = 0; k < 3; k++) mesh(kit.box, wood, 2.25 + k * .2, .2 + k * .2, 0, .25, .06, .8, root);
  for (const s of [-1, 1]) { mesh(kit.box, matte(0x3a4a5a), s * .9, 1.9, 1.06, .6, .5, .03, root); mesh(kit.box, yellow, s * .9, 1.6, 1.08, .7, .08, .04, root); }
  for (let k = 0; k < 4; k++) mesh(kit.facet, yellow, -1.5 + k, 1.1, 1.07, .1, .1, .02, root);
  mesh(kit.box, matte(0x4a4a4a), -1.3, 3.15, -.3, .2, .6, .2, root);
  mesh(kit.box, wood, -2.6, .55, 0, 1.4, .08, .1, root); // the shaft
  batchStaticMeshes(THREE, root);
  return root;
}

/** Bunting: strings of little triangle flags between points (decoration). */
export function createBunting({ THREE, scene, kit }, lines) {
  const { matte } = kit;
  const group = addGroup(THREE, scene, 'Bunting');
  const colors = [0xd8403a, 0xf2c23a, 0x3a7ac0, 0x5fae4a, 0xf6ecd8].map(matte);
  const flag = new THREE.ConeGeometry(.12, .3, 3).rotateZ(Math.PI);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  for (const [from, to] of lines) {
    a.fromArray(from); b.fromArray(to);
    const count = Math.max(4, Math.round(a.distanceTo(b) / .45));
    for (let k = 0; k <= count; k++) {
      const t = k / count, sag = Math.sin(Math.PI * t) * .5;
      const piece = new THREE.Mesh(flag, colors[k % colors.length]);
      piece.position.lerpVectors(a, b, t); piece.position.y -= sag + .16;
      piece.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2;
      piece.scale.z = .2;
      group.add(piece);
    }
  }
  batchStaticMeshes(THREE, group);
  return group;
}

/** Striped parasols over the audience benches, against the hot noon sun (decoration, batched). */
export function createParasols({ THREE, scene, kit }, spots) {
  const { mesh, matte } = kit;
  const group = addGroup(THREE, scene, 'Parasols');
  const pole = matte(0x6a4a2a), colors = [0xf2c23a, 0xf6ecd8, 0x3a9ad8].map(color => new THREE.MeshLambertMaterial({ color, flatShading: true, side: THREE.DoubleSide }));
  for (const { x, z } of spots) {
    mesh(new THREE.CylinderGeometry(.04, .04, 2.6, 5), pole, x, 1.3, z - .5, 1, 1, 1, group);
    for (let k = 0; k < 8; k++) mesh(new THREE.ConeGeometry(1.3, .5, 8, 1, true, k / 8 * TAU, TAU / 8), colors[k % 2 ? 1 : x < 0 ? 0 : 2], x, 2.75, z - .5, 1, 1, 1, group);
  }
  batchStaticMeshes(THREE, group);
  return group;
}
