import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';

// Scene 2's meadow (and later scene 5): Pip's round straw house, the farmer and
// his straw cart, a cow, sparrows, a wheat field, hay bales and floating straw.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

/** Bits of straw that drift up and tumble down (one instanced draw). emit(point, amount, spread). */
export function createStrawBits(THREE, parent, { count = 60 } = {}) {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .01, .28), lambert(THREE, 0xf0d070), count);
  mesh.name = 'Straw bits';
  mesh.frustumCulled = false;
  parent.add(mesh);
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0), matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const pool = Array.from({ length: count }, () => ({ alive: false, age: 0, life: 2, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spin: 0 }));
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, hidden);
  let cursor = 0;
  return {
    emit({ x, y, z }, amount = 12, spread = .6, up = 1.2) {
      for (let n = 0; n < amount; n++) {
        const b = pool[cursor];
        const a = Math.random() * TAU, s = Math.random() * spread;
        Object.assign(b, { alive: true, age: 0, life: 1.8 + Math.random(), x: x + Math.cos(a) * s, y, z: z + Math.sin(a) * s,
          vx: Math.cos(a) * (.4 + Math.random() * .6), vy: up * (.6 + Math.random() * .6), vz: Math.sin(a) * (.4 + Math.random() * .6), spin: Math.random() * 6 });
        cursor = (cursor + 1) % count;
      }
    },
    update(dt) {
      if (!(dt > 0)) return;
      pool.forEach((b, i) => {
        if (!b.alive) return;
        b.age += dt;
        if (b.age >= b.life || b.y < 0) { b.alive = false; mesh.setMatrixAt(i, hidden); return; }
        b.vy -= dt * 1.6; // floats down gently
        b.vx *= 1 - dt * .8; b.vz *= 1 - dt * .8;
        b.x += b.vx * dt; b.y += Math.max(b.vy, -.6) * dt; b.z += b.vz * dt;
        q.setFromEuler(e.set(b.age * 2 + b.spin, b.spin + b.age, b.age * 1.3));
        mesh.setMatrixAt(i, matrix.compose(at.set(b.x, b.y, b.z), q, one));
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    clear() { pool.forEach((b, i) => { b.alive = false; mesh.setMatrixAt(i, hidden); }); mesh.instanceMatrix.needsUpdate = true; },
  };
}

/**
 * Pip's round straw house: bundled straw walls with bands, a round door and window,
 * and a shaggy cone roof. Not entered in the story, so its walls do not fade.
 * Taps: the roof wobbles and straw floats off; then the whole house sways.
 * Returns the tap target plus `top` (world point at the roof tip).
 */
export function createStrawHouse({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false, straw }, { x, z, yaw = 0, radius = 1.5, height = 1.6, roofHeight = 1.9 }) {
  const { mesh } = kit;
  const root = addGroup(THREE, scene, 'Straw house', x, 0, z, yaw);
  const wall = lambert(THREE, 0xe8c96a), band = lambert(THREE, 0xc89a3a), roofStraw = lambert(THREE, 0xd9b04f), dark = lambert(THREE, 0x6e4a2c), glass = lambert(THREE, 0xbfe6ff);
  const body = addGroup(THREE, root, 'Straw house body');
  mesh(new THREE.CylinderGeometry(radius, radius * 1.05, height, 14), wall, 0, height / 2, 0, 1, 1, 1, body);
  for (const y of [.35, .85, 1.35]) mesh(new THREE.TorusGeometry(radius * 1.01, .045, 4, 18).rotateX(Math.PI / 2), band, 0, y * height / 1.6, 0, 1, 1, 1, body);
  // Little straw tufts sticking out of the walls.
  const tuft = new THREE.ConeGeometry(.05, .3, 3);
  for (let k = 0; k < 28; k++) {
    const a = k / 28 * TAU + (k % 2) * .1, y = .2 + (k * 7 % 13) / 13 * (height - .4);
    const t = mesh(tuft, wall, Math.sin(a) * radius * 1.02, y, Math.cos(a) * radius * 1.02, 1, 1, 1, body);
    t.rotation.set(Math.PI / 2 + .3, a, 0);
  }
  // A round door and a round window on the front (+Z).
  const door = mesh(new THREE.CylinderGeometry(.42, .42, .06, 12).rotateX(Math.PI / 2), dark, 0, .5, radius + .01, 1, 1.25, 1, body);
  door.scale.set(1, 1.3, 1);
  mesh(new THREE.TorusGeometry(.44, .05, 4, 14), band, 0, .62, radius + .03, 1, 1.25, 1, body);
  mesh(new THREE.CylinderGeometry(.2, .2, .05, 10).rotateX(Math.PI / 2), glass, radius * .62, 1.05, radius * .79, 1, 1, 1, body).rotation.y = Math.atan2(.62, .79);
  batchStaticMeshes(THREE, body);
  // The roof: a shaggy cone with a ragged fringe, and a little tuft on top.
  const roof = addGroup(THREE, root, 'Straw roof', 0, height, 0);
  mesh(new THREE.ConeGeometry(radius + .45, roofHeight, 14).translate(0, roofHeight / 2, 0), roofStraw, 0, 0, 0, 1, 1, 1, roof);
  for (let k = 0; k < 22; k++) {
    const a = k / 22 * TAU;
    const f = mesh(new THREE.ConeGeometry(.13, .4, 3), roofStraw, Math.sin(a) * (radius + .38), -.08, Math.cos(a) * (radius + .38), 1, 1, 1, roof);
    f.rotation.set(Math.PI, 0, 0);
  }
  mesh(new THREE.ConeGeometry(.12, .5, 4), band, 0, roofHeight + .1, 0, 1, 1, 1, roof);
  batchStaticMeshes(THREE, roof);
  const hit = createHitBox(THREE, root, { radius: radius * 1.3, y: height * .9, name: 'straw-house hit area' });
  let wobble = 0, sway = 0, wobbleClock = 0, puffed = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { wobble = variation ? 0 : hold(t, 0, .8); sway = variation ? hold(t, 0, .78) : 0; },
    rest() { wobble = 0; sway = 0; } });
  const tip = new THREE.Vector3();
  return {
    id: 'straw-house', object: root, hit, root,
    top: () => roof.localToWorld(tip.set(0, roofHeight, 0)),
    onTap() {
      const variation = reaction.trigger();
      sound(variation ? 'strawSway' : 'strawRoof');
      puffed = 0;
      straw?.emit(roof.localToWorld(tip.set(0, roofHeight * .6, 0)), reducedMotion() ? 5 : 14, radius * .8);
    },
    update(dt) {
      reaction.update(dt);
      wobbleClock += dt * 7;
      const calm = reducedMotion() ? .4 : 1;
      roof.rotation.z = Math.sin(wobbleClock) * .08 * wobble * calm;
      roof.rotation.x = Math.cos(wobbleClock * .9) * .06 * wobble * calm;
      roof.position.y = height + Math.abs(Math.sin(wobbleClock)) * .08 * wobble * calm;
      root.rotation.z = Math.sin(wobbleClock * .5) * .035 * sway * calm;
      if (wobble > .5 && puffed < 2 && straw) { puffed++; straw.emit(roof.localToWorld(tip.set(0, .2, 0)), 4, radius); }
    },
    reset() { reaction.reset(); },
  };
}

/** The farmer: straw hat, overalls and a red neckerchief. Taps: wipes his brow; then waves. */
export function createFarmer({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const character = createHumanoidCharacter({
    version: 1, id: 'farmer',
    body: { preset: 'heavy', height: 1.62, headSize: 1.1 },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.1 },
    skin: { color: '#d99a6c' }, hair: { style: 'short', color: '#8a6a4a' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#e8e0cc' }, bottom: { style: 'trousers', color: '#4a6fa5' }, footwear: { style: 'boots', color: '#5a4030' } },
  });
  const root = addGroup(THREE, scene, 'Farmer', x, 0, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character);
  const hatMaterial = lambert(THREE, 0xe8c45a), denim = lambert(THREE, 0x4a6fa5);
  const head = character.joints.get('head');
  const hat = addGroup(THREE, head, 'Farmer hat', 0, .24, 0);
  hat.add(new THREE.Mesh(new THREE.CylinderGeometry(.3, .32, .03, 12), hatMaterial));
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(.15, .17, .14, 10), hatMaterial);
  crown.position.y = .08;
  hat.add(crown);
  const bib = new THREE.Mesh(new THREE.BoxGeometry(.26, .22, .03), denim);
  bib.position.set(0, .02, .13);
  character.joints.get('chest').add(bib);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(.08, .025, 4, 10).rotateX(Math.PI / 2), lambert(THREE, 0xd8403a));
  character.joints.get('neck').add(scarf);
  const hit = createHitBox(THREE, root, { radius: .7, y: .85, name: 'farmer hit area' });
  let wipe = 0, wave = 0, waveClock = 0, breathe = x;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { wipe = variation ? 0 : hold(t, 0, .7, .3); wave = variation ? hold(t, 0, .7, .3) : 0; },
    rest() { wipe = 0; wave = 0; } });
  return {
    id: 'farmer', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'farmerWave' : 'farmerWipe'); },
    update(dt) {
      reaction.update(dt);
      breathe += dt * 1.3; waveClock += dt * 6;
      const calm = reducedMotion() ? .4 : 1;
      character.reset();
      turn('spine', Math.sin(breathe) * .03 * calm);
      turn('head', -.05 + .1 * wipe, Math.sin(breathe * .4) * .2 * calm, 0);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { turn(`${side}Shoulder`, -.1, 0, sign * .22); turn(`${side}Elbow`, -.3); }
      turn('rightShoulder', -2 * wipe - 2.3 * wave, 0, .35 * wipe - .35 * wave);
      turn('rightElbow', -1.9 * wipe - .4 * wave - .35 * wave * Math.sin(waveClock));
      hat.rotation.z = Math.sin(waveClock * .5) * .05 * wipe;
    },
    reset() { reaction.reset(); },
  };
}

/** The farmer's cart piled with straw. Taps: the wheels turn as it rolls a little and back, straw bouncing off; then it tips its load and settles. */
export function createHayCart({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false, straw }, { x, z, yaw = 0 }) {
  const { mesh } = kit;
  const root = addGroup(THREE, scene, 'Hay cart', x, 0, z, yaw);
  const wood = lambert(THREE, 0xa77a4c), dark = lambert(THREE, 0x6e4a2c), hay = lambert(THREE, 0xf0d070);
  const body = addGroup(THREE, root, 'Hay cart body', 0, 0, 0);
  mesh(kit.box, wood, 0, .75, 0, 2.2, .14, 1.2, body);
  for (const s of [-1, 1]) mesh(kit.box, wood, 0, .95, s * .6, 2.2, .3, .06, body);
  mesh(kit.box, wood, -1.6, .7, .25, 1.2, .06, .06, body);
  mesh(kit.box, wood, -1.6, .7, -.25, 1.2, .06, .06, body);
  const load = addGroup(THREE, body, 'Straw load', 0, .85, 0);
  for (let k = 0; k < 6; k++) mesh(kit.round, hay, -.7 + (k % 3) * .7, .25 + Math.floor(k / 3) * .3, (k % 2 - .5) * .3, .55, .32, .5, load);
  const wheels = [-1, 1].map(s => {
    const wheel = addGroup(THREE, root, 'Cart wheel', .1, .5, s * .7);
    wheel.add(new THREE.Mesh(new THREE.TorusGeometry(.45, .06, 4, 14), dark));
    for (let k = 0; k < 4; k++) { const spoke = new THREE.Mesh(new THREE.BoxGeometry(.05, .85, .04), wood); spoke.rotation.z = k * Math.PI / 4; wheel.add(spoke); }
    return wheel;
  });
  const hit = createHitBox(THREE, root, { radius: 1.3, y: .9, name: 'hay-cart hit area' });
  let roll = 0, tip = 0, bounced = false;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { roll = variation ? 0 : Math.sin(t * TAU) * (1 - t) * (reducedMotion() ? .3 : 1); tip = variation ? hold(t, 0, .75) : 0; },
    rest() { roll = 0; tip = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'hay-cart', object: root, hit,
    onTap() { bounced = false; sound(reaction.trigger() ? 'cartTip' : 'cartRoll'); },
    update(dt) {
      reaction.update(dt);
      body.position.x = roll * .5;
      for (const wheel of wheels) { wheel.position.x = .1 + roll * .5; wheel.rotation.z = -roll * .5 / .45; }
      body.rotation.z = tip * .18;
      load.position.y = .85 + Math.abs(roll) * .12;
      if ((Math.abs(roll) > .5 || tip > .8) && !bounced && straw) { bounced = true; straw.emit(load.localToWorld(at.set(0, .4, 0)), 10, .8); }
    },
    reset() { reaction.reset(); },
  };
}

/** A friendly cow. Taps: lifts her head in a big yawn and a soft moo; then swishes her tail and flicks her ears. */
export function createCow({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh } = kit;
  const root = addGroup(THREE, scene, 'Cow', x, 0, z, yaw);
  const white = lambert(THREE, 0xfaf6ee), patch = lambert(THREE, 0x3a3030), pink = lambert(THREE, 0xf2b8c0), horn = lambert(THREE, 0xe8dcc0), dark = lambert(THREE, 0x2a2224);
  // Body (about 1.5 long: smaller than Pip in this scene).
  mesh(kit.round, white, 0, .72, 0, .32, .32, .6, root);
  for (const [px, py, pz, s] of [[.2, .85, .1, .16], [-.22, .7, -.25, .14], [.05, .95, -.35, .12]]) mesh(kit.round, patch, px, py, pz, s, s * .7, s * 1.2, root);
  for (const [lx, lz] of [[-.18, .38], [.18, .38], [-.18, -.38], [.18, -.38]]) {
    mesh(kit.box, white, lx, .28, lz, .12, .56, .12, root);
    mesh(kit.box, dark, lx, .04, lz, .13, .08, .13, root);
  }
  mesh(kit.round, pink, 0, .42, -.12, .1, .08, .12, root);
  const neck = addGroup(THREE, root, 'Cow head', 0, .92, .5);
  mesh(kit.round, white, 0, .05, .18, .2, .2, .24, neck);
  const snout = mesh(kit.round, pink, 0, -.06, .4, .15, .11, .1, neck);
  const jaw = mesh(kit.box, pink, 0, -.14, .38, .2, .04, .12, neck);
  for (const s of [-1, 1]) {
    mesh(kit.round, dark, s * .1, .12, .36, .035, .035, .035, neck);
    mesh(new THREE.ConeGeometry(.04, .14, 4), horn, s * .13, .27, .14, 1, 1, 1, neck).rotation.z = -s * .4;
  }
  const ears = [-1, 1].map(s => {
    const pivot = addGroup(THREE, neck, 'Cow ear', s * .2, .14, .12);
    mesh(kit.round, white, s * .08, 0, 0, .1, .04, .06, pivot);
    return { pivot, s };
  });
  const tail = addGroup(THREE, root, 'Cow tail', 0, .9, -.58);
  mesh(kit.box, white, 0, -.25, 0, .04, .5, .04, tail);
  mesh(kit.round, patch, 0, -.52, 0, .06, .08, .06, tail);
  const hit = createHitBox(THREE, root, { radius: .8, y: .7, name: 'cow hit area' });
  let yawn = 0, swish = 0, chew = x, swishClock = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { yawn = variation ? 0 : hold(t, 0, .7, .3); swish = variation ? hold(t, 0, .75) : 0; },
    rest() { yawn = 0; swish = 0; } });
  return {
    id: 'cow', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'cowSwish' : 'moo'); },
    update(dt) {
      reaction.update(dt);
      chew += dt * 2.4; swishClock += dt * (2 + swish * 4);
      const calm = reducedMotion() ? .4 : 1;
      neck.rotation.x = .25 - .55 * yawn + Math.sin(chew * .3) * .04 * calm;
      jaw.position.y = -.14 - .08 * yawn - Math.max(0, Math.sin(chew)) * .015 * calm;
      snout.rotation.x = -.2 * yawn;
      tail.rotation.z = Math.sin(swishClock) * (.15 + .5 * swish) * calm;
      ears.forEach(({ pivot, s }) => { pivot.rotation.z = s * (-.2 + Math.sin(swishClock * 1.5 + s) * .3 * swish); });
    },
    reset() { reaction.reset(); },
  };
}

/** Three sparrows hopping on the grass. Taps: they fly up onto the straw roof and back down; then they hop and peck in turn. */
export function createSparrows({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, roof }) {
  const { mesh } = kit;
  const root = addGroup(THREE, scene, 'Sparrows', x, 0, z);
  const brown = lambert(THREE, 0x9a6a44), cream = lambert(THREE, 0xf2e2c4), beak = lambert(THREE, 0xf2a33a), eye = lambert(THREE, 0x1f1a24);
  const birds = [0, 1, 2].map(k => {
    const group = addGroup(THREE, root, 'Sparrow', (k - 1) * .6, 0, (k % 2) * .3);
    const holder = addGroup(THREE, group, 'Sparrow body', 0, 0, 0);
    holder.rotation.y = k * 1.4;
    mesh(kit.round, brown, 0, .2, 0, .16, .14, .22, holder);
    mesh(kit.round, cream, 0, .17, .08, .1, .09, .1, holder);
    mesh(kit.round, brown, 0, .36, .1, .11, .11, .11, holder);
    mesh(new THREE.ConeGeometry(.03, .08, 4).rotateX(Math.PI / 2), beak, 0, .35, .23, 1, 1, 1, holder);
    for (const s of [-1, 1]) mesh(kit.round, eye, s * .055, .38, .18, .02, .02, .02, holder);
    const wings = [-1, 1].map(s => { const p = addGroup(THREE, holder, 'Sparrow wing', s * .14, .24, 0); mesh(kit.round, brown, s * .04, 0, 0, .05, .1, .16, p); return { p, s }; });
    return { group, holder, wings, k, home: group.position.clone() };
  });
  const hit = createHitBox(THREE, root, { radius: .8, y: .3, name: 'sparrows hit area' });
  let fly = 0, peck = 0, beat = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { fly = variation ? 0 : hold(t, 0, .72, .28) * (reducedMotion() ? .3 : 1); peck = variation ? t : 0; },
    rest() { fly = 0; peck = 0; } });
  const target = new THREE.Vector3();
  return {
    id: 'sparrows', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'sparrowPeck' : 'sparrowsFly'); },
    update(dt) {
      reaction.update(dt);
      beat += dt * (3 + fly * 6); clock += dt * 1.8;
      // Fly toward the roof tip (in this group's space) on an arc.
      root.worldToLocal(target.copy(roof()));
      for (const { group, holder, wings, k, home } of birds) {
        const f = smooth(fly);
        const hopNow = peck ? Math.sin(Math.PI * Math.max(0, Math.min(1, (peck - k * .22) / .3))) : 0;
        group.position.set(home.x + (target.x + (k - 1) * .3 - home.x) * f, Math.sin(Math.PI * f) * .8 + (target.y - .1) * f + hopNow * .2, home.z + (target.z - home.z) * f);
        holder.rotation.x = Math.max(0, Math.sin(clock + k * 2)) * .3 * (1 - f) + hopNow * .3;
        for (const { p, s } of wings) p.rotation.z = s * (Math.sin(Math.PI * f) * (.7 + Math.sin(beat) * .5));
      }
    },
    reset() { reaction.reset(); },
  };
}

/** A wheat field: golden stalks (one instanced draw) that sway; a tap sends a big wave rolling across it. */
export function createWheatField({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, width = 4, depth = 3, yaw = 0 }) {
  const random = seededRandom(41);
  const root = addGroup(THREE, scene, 'Wheat field', x, 0, z, yaw);
  const count = 220;
  const stalk = new THREE.ConeGeometry(.05, .9, 3).translate(0, .45, 0);
  const field = new THREE.InstancedMesh(stalk, lambert(THREE, 0xe8c45a), count);
  field.name = 'Wheat';
  field.frustumCulled = false;
  root.add(field);
  const spots = Array.from({ length: count }, () => ({ x: (random() - .5) * width, z: (random() - .5) * depth, h: .8 + random() * .4, phase: random() * TAU }));
  const hitMesh = new THREE.Mesh(new THREE.BoxGeometry(width, 1, depth), new THREE.MeshBasicMaterial({ visible: false }));
  hitMesh.name = 'wheat hit area';
  hitMesh.position.y = .5;
  root.add(hitMesh);
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), scale = new THREE.Vector3();
  let clock = 0, wave = -1;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { wave = t; }, rest() { wave = -1; } });
  return {
    id: 'wheat', object: root, hit: hitMesh,
    onTap() { reaction.trigger(); sound('wheat'); },
    update(dt) {
      reaction.update(dt);
      clock += dt * 1.4;
      const calm = reducedMotion() ? .4 : 1;
      for (let i = 0; i < count; i++) {
        const s = spots[i];
        const front = wave < 0 ? 0 : Math.max(0, 1 - Math.abs((s.x / width + .5) - wave * 1.4 + .2) * 4);
        const bend = (Math.sin(clock + s.phase + s.x * .8) * .08 + front * .5) * calm;
        q.setFromEuler(e.set(bend * .4, 0, -bend));
        field.setMatrixAt(i, matrix.compose(at.set(s.x, 0, s.z), q, scale.set(1, s.h, 1)));
      }
      field.instanceMatrix.needsUpdate = true;
    },
    reset() { reaction.reset(); },
  };
}

/** Round hay bales on the meadow (scenery, batched). */
export function createHayBales({ THREE, scene, kit }, { spots }) {
  const group = addGroup(THREE, scene, 'Hay bales');
  const hay = lambert(THREE, 0xe8c45a), end = lambert(THREE, 0xd9b04f);
  for (const { x, z, yaw = 0 } of spots) {
    const bale = kit.mesh(new THREE.CylinderGeometry(.5, .5, .8, 10).rotateZ(Math.PI / 2), hay, x, .5, z, 1, 1, 1, group);
    bale.rotation.y = yaw;
    for (const s of [-1, 1]) kit.mesh(new THREE.CylinderGeometry(.42, .42, .02, 10).rotateZ(Math.PI / 2), end, x + Math.cos(yaw) * s * .41, .5, z - Math.sin(yaw) * s * .41, 1, 1, 1, group).rotation.y = yaw;
  }
  batchStaticMeshes(THREE, group);
  return group;
}
