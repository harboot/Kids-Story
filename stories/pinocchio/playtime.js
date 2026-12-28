import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';

// Playtime Island (scene 6): a night fair full of lights. Wick the rabbit, donkey
// ears and tails, a trampoline, a glowing carousel, giant lollipops, a balloon cart,
// a fireworks cart, the lantern party boat at its dock, light strings, sweet stalls
// and a Ferris wheel out on a little islet. All original designs.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });
const glow = (THREE, color, intensity = .9) => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: intensity, flatShading: true });
const part = (THREE, parent, geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0], name = '') => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.rotation.set(rx, ry, rz);
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
};
const LIGHTS = [0xff6b8a, 0xffd166, 0x7bdff2, 0xb69cff, 0x9be564, 0xff9f43];

/**
 * Donkey ears and a donkey tail that pop out ("poing!") on a head and hips:
 * `show(on)` grows or hides them (springy), `wiggle()` flaps the ears and wags the
 * tail. `r` is the head radius; `y` the ears' height on the head group.
 */
export function createDonkeyBits(THREE, head, hips, { r, y = r * .75, x = r * .62, tailY = 0, tailZ = -.12 }) {
  const grey = lambert(THREE, 0x9a9aa8), pink = lambert(THREE, 0xf2a8b8), dark = lambert(THREE, 0x4a4a54);
  const ears = [-1, 1].map(s => {
    const pivot = addGroup(THREE, head, 'Donkey ear', s * x, y, -r * .05);
    part(THREE, pivot, new THREE.ConeGeometry(r * .26, r * 1.25, 5), grey, [0, r * .6, 0], [1, 1, .45]);
    part(THREE, pivot, new THREE.ConeGeometry(r * .16, r * .95, 5), pink, [0, r * .58, r * .06], [1, 1, .3]);
    part(THREE, pivot, new THREE.ConeGeometry(r * .1, r * .22, 5), dark, [0, r * 1.2, 0], [1, 1, .45]);
    return { pivot, s };
  });
  const tail = addGroup(THREE, hips, 'Donkey tail', 0, tailY, tailZ);
  part(THREE, tail, new THREE.CylinderGeometry(r * .05, r * .07, r * 1.1, 5).translate(0, -r * .55, 0), grey, [0, 0, 0], [1, 1, 1], [-.6, 0, 0]);
  part(THREE, tail, new THREE.ConeGeometry(r * .16, r * .4, 6).rotateX(Math.PI), dark, [0, -r * .95, -r * .55], [1, 1, 1], [-.6, 0, 0]);
  let shown = 0, want = 0, wag = 0, wagFor = 0, clock = 0, spring = 0;
  const set = () => {
    const grow = Math.max(.01, shown * (1 + Math.sin(spring) * .25 * (1 - Math.min(1, spring / 9))));
    for (const { pivot, s } of ears) { pivot.visible = shown > .01; pivot.scale.setScalar(grow); pivot.rotation.set(-.15, 0, -s * (.45 + Math.sin(clock * 9 + s) * .35 * wag)); }
    tail.visible = shown > .01;
    tail.scale.setScalar(grow);
    tail.rotation.z = Math.sin(clock * 8) * .6 * wag;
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
 */
export function createWick({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { x = 0, z = 0, yaw = 0, parent = scene } = {}) {
  const H = 1.4;
  const fur = lambert(THREE, 0xc8c8d0);
  const character = createHumanoidCharacter({
    version: 1, id: 'wick',
    body: { preset: 'slim', height: H, headSize: 1 },
    face: { preset: 'round' }, skin: { color: '#c8c8d0' }, hair: { style: 'bald', color: '#000000' },
    clothing: { top: { style: 't_shirt', color: '#f2f2f2' }, bottom: { style: 'shorts', color: '#3a6ab8' }, footwear: { style: 'shoes', color: '#e8404a' } },
  }, { hooks: { parts: { head() {}, hair() {} }, material: role => (role === 'skin' || role === 'warm' ? fur : undefined) } });
  const root = addGroup(THREE, parent, 'Wick', x, 0, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character), r = H * .15;
  const head = addGroup(THREE, character.joints.get('head'), 'Rabbit head', 0, r * .75, r * .05);
  const white = lambert(THREE, 0xffffff), black = lambert(THREE, 0x1e1e1e), pink = lambert(THREE, 0xf2a8b8);
  part(THREE, head, new THREE.IcosahedronGeometry(r, 2), fur, [0, 0, 0], [1, .95, .95]);
  part(THREE, head, new THREE.IcosahedronGeometry(r * .5, 1), white, [0, -r * .3, r * .72], [1.1, .8, .7]);
  part(THREE, head, new THREE.IcosahedronGeometry(r * .12, 1), pink, [0, -r * .12, r * 1.1], [1.3, .9, 1]);
  part(THREE, head, new THREE.BoxGeometry(r * .22, r * .18, r * .05), white, [0, -r * .52, r * 1], [1, 1, 1], [-.2, 0, 0]); // buck teeth
  const cheeks = [-1, 1].map(s => part(THREE, head, new THREE.IcosahedronGeometry(r * .3, 1), white, [s * r * .38, -r * .3, r * .62], [1, .9, .8], [0, 0, 0], 'Cheek'));
  for (const s of [-1, 1]) {
    part(THREE, head, new THREE.IcosahedronGeometry(r * .16, 1), white, [s * r * .38, r * .2, r * .8], [1, 1.15, .5]);
    part(THREE, head, new THREE.IcosahedronGeometry(r * .09, 1), black, [s * r * .38, r * .18, r * .88]);
  }
  // Long rabbit ears (they shrink away when the donkey ears grow).
  const bunny = [-1, 1].map(s => {
    const ear = addGroup(THREE, head, 'Rabbit ear', s * r * .35, r * .8, -r * .1);
    part(THREE, ear, new THREE.CylinderGeometry(r * .16, r * .2, r * 1.6, 6).translate(0, r * .8, 0), fur, [0, 0, 0], [1, 1, .5], [0, 0, -s * .15]);
    part(THREE, ear, new THREE.CylinderGeometry(r * .09, r * .12, r * 1.3, 6).translate(0, r * .8, 0), pink, [0, 0, r * .06], [1, 1, .3], [0, 0, -s * .15]);
    return { ear, s };
  });
  // A red cap on backwards (the peak behind), a striped shirt, a fluffy tail.
  const cap = addGroup(THREE, head, 'Cap', 0, r * .62, 0);
  part(THREE, cap, new THREE.IcosahedronGeometry(r * .72, 1), lambert(THREE, 0xd8403a), [0, 0, 0], [1.05, .45, 1.05]);
  part(THREE, cap, new THREE.BoxGeometry(r * .9, r * .06, r * .6), lambert(THREE, 0xd8403a), [0, -r * .1, -r * .75]);
  const chest = character.joints.get('chest'), hips = character.joints.get('hips');
  for (let k = 0; k < 3; k++) part(THREE, chest, new THREE.CylinderGeometry(H * .1, H * .1, H * .025, 10, 1, true), lambert(THREE, 0xe8404a, { side: THREE.DoubleSide }), [0, H * (.07 - k * .05), 0], [1.05, 1, .8]);
  const puff = part(THREE, hips, new THREE.IcosahedronGeometry(H * .045, 1), white, [0, -H * .02, -H * .1], [1, 1, 1], [0, 0, 0], 'Bunny tail');
  for (const side of ['left', 'right']) part(THREE, character.joints.get(`${side}Wrist`), new THREE.IcosahedronGeometry(H * .032, 1), fur, [0, -H * .03, 0]);
  // The cotton candy on a stick, in his right hand.
  const candy = addGroup(THREE, character.joints.get('rightWrist'), 'Cotton candy', 0, -.05, .04);
  candy.rotation.x = 2.1; // upright in his raised hand (along the forearm it sat at his elbow)
  part(THREE, candy, new THREE.CylinderGeometry(.012, .012, .4, 4), white, [0, .15, 0]);
  part(THREE, candy, new THREE.IcosahedronGeometry(.16, 1), lambert(THREE, 0xffb0d0), [0, .42, 0], [1, 1.1, 1]);
  const donkey = createDonkeyBits(THREE, head, hips, { r, y: r * .6, x: r * .5, tailY: -H * .02, tailZ: -H * .1 });
  const hit = createHitBox(THREE, root, { radius: .72, y: H * .6, name: 'Wick hit area' });
  let clock = x + z, hop = 0, w = { bite: 0, giggle: 0 }, want = { ...w }, bunnyEars = 1;
  // Story travel (the openings), as for Pinocchio: `weight` blends him to the spot the
  // scene sets (x, z, yaw, and `y` above the ground: a boat deck, a hop); `run` (0..1)
  // a bouncy run with arms swinging.
  const travel = { weight: 0, x, z, yaw, y: 0, run: 0 };
  let runClock = 0, travelled = false;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) { want = { bite: v ? 0 : hold(t, 0, .8), giggle: v ? hold(t, 0, .85) : 0 }; },
    rest() { want = { bite: 0, giggle: 0 }; } });
  return {
    id: 'wick', root, object: root, hit, character, head, donkey, travel,
    /** True while a tap reaction plays (story cues wait for it). */
    get busy() { return reaction.active; },
    onTap() { const v = reaction.trigger(); sound(v ? (donkey.shown ? 'heehaw' : 'giggle') : 'munch'); if (v) donkey.wiggle(); },
    update(dt) {
      reaction.update(dt);
      donkey.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt);
      const calm = reducedMotion() ? .4 : 1;
      clock += dt; hop += dt * 4;
      bunnyEars = ease(bunnyEars, donkey.shown ? 0 : 1, dt, 6, 2);
      for (const { ear, s } of bunny) { ear.visible = bunnyEars > .02; ear.scale.set(1, Math.max(.01, bunnyEars), 1); ear.rotation.z = Math.sin(clock * 2 + s) * .08 * calm; }
      puff.visible = bunnyEars > .5;
      character.reset();
      // Idle: hopping from foot to foot; a nibble now and then.
      const step = Math.sin(hop) * calm * (1 - w.bite);
      character.root.position.y = Math.abs(step) * .07 + w.giggle * Math.abs(Math.sin(hop * 1.5)) * .15 * calm;
      turn('leftHip', -.35 * Math.max(0, step)); turn('leftKnee', .5 * Math.max(0, step));
      turn('rightHip', -.35 * Math.max(0, -step)); turn('rightKnee', .5 * Math.max(0, -step));
      const nibble = hold((clock % 5) / 5, .7, .85, .06) * (1 - w.giggle);
      const bite = Math.max(w.bite, nibble);
      turn('rightShoulder', -.6 - 1 * bite, 0, .1 + .3 * bite); turn('rightElbow', -1.1 - .9 * bite);
      turn('leftShoulder', -.1 - 1.2 * w.giggle, 0, .25 + .5 * w.giggle); turn('leftElbow', -.4 - .6 * w.giggle);
      turn('head', .1 * bite - .15 * w.giggle, Math.sin(clock * .6) * .2 * calm, Math.sin(hop * 1.5) * .15 * w.giggle);
      for (const cheek of cheeks) cheek.scale.set(1 + w.bite * .5, .9 + w.bite * .4, .8 + w.bite * .3);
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
      Object.assign(travel, { weight: 0, y: 0, run: 0 });
      if (travelled) { root.position.set(x, 0, z); root.rotation.y = yaw; travelled = false; }
    },
  };
}

/** A round trampoline with a striped skirt and a springy mat; `bounce(v)` dips the mat. */
export function createTrampoline({ THREE, scene, kit }, { x, z, radius = 1.15, height = .55, parent = scene }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, parent, 'Trampoline', x, 0, z);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; mesh(new THREE.CylinderGeometry(.04, .04, height, 5), matte(0x9a9aa8), Math.sin(a) * radius, height / 2, Math.cos(a) * radius, 1, 1, 1, root); }
  mesh(new THREE.TorusGeometry(radius, .1, 6, 24).rotateX(Math.PI / 2), matte(0x3a9ad8), 0, height, 0, 1, 1, 1, root);
  for (let k = 0; k < 12; k++) {
    const panel = mesh(new THREE.CylinderGeometry(radius + .05, radius + .05, .2, 2, 1, true, k / 12 * TAU, TAU / 12), matte(k % 2 ? 0xf2c23a : 0xe8404a), 0, height - .12, 0, 1, 1, 1, root);
    panel.material = panel.material.clone(); panel.material.side = THREE.DoubleSide;
  }
  const mat = mesh(new THREE.CylinderGeometry(radius - .08, radius - .08, .03, 20), matte(0x2a2a3a), 0, height, 0, 1, 1, 1, root);
  mat.name = 'Trampoline mat';
  return { root, top: height, bounce(dip) { mat.position.y = height - dip * .18; } };
}

/**
 * The glowing carousel: a striped canopy with a star on top, a ring of bulbs, a pole
 * in the middle and four wooden horses (and a swan) that rise and fall as it turns.
 * Tap: it spins faster for a while and the bulbs blink in colours.
 */
export function createCarousel({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z, radius = 2.3 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Carousel', x, 0, z);
  mesh(new THREE.CylinderGeometry(radius + .2, radius + .3, .3, 20), matte(0xf6ecd8), 0, .15, 0, 1, 1, 1, root);
  const spin = addGroup(THREE, root, 'Carousel spin');
  mesh(new THREE.CylinderGeometry(.22, .22, 3.2, 10), matte(0xe8b840), 0, 1.9, 0, 1, 1, 1, spin);
  mesh(new THREE.CylinderGeometry(radius, radius, .2, 20), matte(0xd8403a), 0, 3.5, 0, 1, 1, 1, spin);
  for (let k = 0; k < 12; k++) mesh(new THREE.ConeGeometry(radius + .2, 1.1, 20, 1, true, k / 12 * TAU, TAU / 12), k % 2 ? matte(0xf6ecd8) : matte(0xd8403a), 0, 4.15, 0, 1, 1, 1, spin).material.side = THREE.DoubleSide;
  const top = mesh(new THREE.OctahedronGeometry(.3, 0), glow(THREE, 0xffd166, 1), 0, 4.95, 0, 1, 1, .4, spin);
  top.name = 'Carousel star';
  const bulbs = [];
  const bulbGeometry = new THREE.IcosahedronGeometry(.07, 0);
  for (let k = 0; k < 20; k++) {
    const a = k / 20 * TAU, material = glow(THREE, LIGHTS[k % LIGHTS.length], .8);
    bulbs.push({ bulb: mesh(bulbGeometry, material, Math.sin(a) * radius, 3.38, Math.cos(a) * radius, 1, 1, 1, spin), material, k });
  }
  const horses = [];
  const colors = [0xf6f0e6, 0xf2c23a, 0x7bdff2, 0xff9fb8, 0xb69cff];
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * TAU, hx = Math.sin(a) * (radius - .55), hz = Math.cos(a) * (radius - .55);
    mesh(new THREE.CylinderGeometry(.03, .03, 3.2, 5), matte(0xe8b840), hx, 1.9, hz, 1, 1, 1, spin);
    const ride = addGroup(THREE, spin, k === 4 ? 'Carousel swan' : 'Carousel horse', hx, 1.1, hz, a + Math.PI / 2);
    const body = matte(colors[k]);
    if (k === 4) { // a swan seat
      mesh(kit.round, body, 0, 0, 0, .3, .22, .45, ride);
      mesh(new THREE.CylinderGeometry(.06, .09, .55, 6), body, 0, .3, .28, 1, 1, 1, ride).rotation.x = -.3;
      mesh(kit.round, body, 0, .58, .38, .1, .1, .12, ride);
      mesh(new THREE.ConeGeometry(.04, .14, 4).rotateX(Math.PI / 2), matte(0xf08a3a), 0, .56, .52, 1, 1, 1, ride);
    } else {
      mesh(kit.round, body, 0, 0, 0, .18, .2, .42, ride);
      mesh(new THREE.CylinderGeometry(.07, .1, .38, 6), body, 0, .22, .3, 1, 1, 1, ride).rotation.x = .6;
      mesh(kit.round, body, 0, .4, .45, .1, .12, .18, ride);
      mesh(kit.box, matte(LIGHTS[k]), 0, .42, .3, .04, .25, .2, ride); // mane
      for (const [lx, lz] of [[-.1, .25], [.1, .25], [-.1, -.25], [.1, -.25]]) mesh(new THREE.CylinderGeometry(.03, .03, .4, 4), body, lx, -.25, lz, 1, 1, 1, ride).rotation.x = lz > 0 ? -.5 : .5;
      mesh(kit.box, matte(0xe8404a), 0, .16, 0, .38, .05, .22, ride); // saddle
    }
    horses.push({ ride, k });
  }
  const light = new THREE.PointLight(0xffd8a0, 2.4, 9, 1.4);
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
      for (const { ride, k } of horses) ride.position.y = 1.1 + Math.sin(angle * 3 + k * 1.3) * .22;
      for (const { material, k } of bulbs) material.emissiveIntensity = .6 + (Math.sin(blink + k * .9) > 0 ? .5 : 0) * (.3 + speed);
      top.rotation.y = clock * 1.5;
    },
    reset() { reaction.reset(); speed = want = 0; },
  };
}

/** Three giant swirl lollipops. Tap: they spin like whirlpools, one after another. */
export function createLollipops({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Giant lollipops', x, 0, z);
  const pops = [[0, 0, 3, .75, [0xff6b8a, 0xffffff]], [.9, .5, 2.3, .55, [0x7bdff2, 0xffffff]], [-.8, .45, 2, .5, [0x9be564, 0xffd166]]].map(([px, pz, h, r, [a, b]], k) => {
    mesh(new THREE.CylinderGeometry(.06, .06, h, 6), matte(0xffffff), px, h / 2, pz, 1, 1, 1, root);
    const disc = addGroup(THREE, root, 'Lollipop', px, h + r * .7, pz);
    mesh(new THREE.CylinderGeometry(r, r, .16, 20).rotateX(Math.PI / 2), glow(THREE, a, .3), 0, 0, 0, 1, 1, 1, disc);
    for (let s = 0; s < 3; s++) mesh(new THREE.TorusGeometry(r * (.25 + s * .25), r * .07, 4, 18), glow(THREE, b, .4), 0, 0, .085, 1, 1, 1, disc);
    mesh(new THREE.TorusGeometry(r * .5, r * .05, 4, 18, Math.PI * 1.5), glow(THREE, b, .4), 0, 0, -.085, 1, 1, 1, disc);
    return { disc, k };
  });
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
        disc.rotation.z = spins[k];
        disc.rotation.y = Math.sin(spins[k] * .2) * .3;
      });
    },
    reset() { reaction.reset(); t0 = -1; speeds = speeds.map(() => 0); },
  };
}

/**
 * A balloon cart with a bunch of glowing balloons on strings. Tap: one balloon
 * floats up high and pops into glowing confetti; it grows back on the cart.
 */
export function createBalloonCart({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Balloon cart', x, 0, z, yaw);
  mesh(kit.box, matte(0x3a9ad8), 0, .55, 0, 1.1, .5, .7, root);
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.22, .22, .08, 12).rotateX(Math.PI / 2), matte(0xf2c23a), s * .4, .22, .38, 1, 1, 1, root);
  mesh(new THREE.CylinderGeometry(.03, .03, .9, 5), matte(0xffffff), 0, 1.25, 0, 1, 1, 1, root);
  const balloons = [];
  for (let k = 0; k < 7; k++) {
    const a = k / 7 * TAU, rr = k ? .45 : 0;
    const group = addGroup(THREE, root, 'Balloon', Math.sin(a) * rr, 2.3 + (k % 3) * .25, Math.cos(a) * rr);
    const material = glow(THREE, LIGHTS[k % LIGHTS.length], .55);
    mesh(kit.round, material, 0, 0, 0, .26, .32, .26, group);
    mesh(new THREE.CylinderGeometry(.006, .006, .7, 3), matte(0xffffff), -group.position.x * .5, -.6, -group.position.z * .5, 1, 1, 1, group).rotation.set(group.position.z * .6, 0, -group.position.x * .6);
    balloons.push({ group, home: group.position.clone(), k, tint: LIGHTS[k % LIGHTS.length] });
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
export function createFireworksCart({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, yaw = 0, fireworks }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Fireworks cart', x, 0, z, yaw);
  mesh(kit.box, matte(0x6a3a8a), 0, .5, 0, 1.2, .5, .8, root);
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.25, .25, .08, 12).rotateX(Math.PI / 2), matte(0xf2c23a), s * .45, .25, .42, 1, 1, 1, root);
  for (let k = 0; k < 6; k++) { mesh(new THREE.CylinderGeometry(.06, .06, .7, 6), matte(LIGHTS[k]), -.4 + (k % 3) * .4, 1.1, -.2 + Math.floor(k / 3) * .4, 1, 1, 1, root); mesh(new THREE.ConeGeometry(.08, .18, 6), matte(0xf6f0e6), -.4 + (k % 3) * .4, 1.54, -.2 + Math.floor(k / 3) * .4, 1, 1, 1, root); }
  const rocket = addGroup(THREE, root, 'Rocket', 0, 1.2, 0);
  mesh(new THREE.CylinderGeometry(.07, .07, .4, 6), glow(THREE, 0xffd166, .9), 0, 0, 0, 1, 1, 1, rocket);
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
      if (fly >= 0) { fly += dt; rocket.visible = fly < .9; rocket.position.y = 1.2 + smooth(fly / .9) * 10; if (fly > .9) fly = -1; }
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
export function createPartyBoat({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z, yaw = 0, from }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Party boat', x, 0, z, yaw);
  const hull = addGroup(THREE, root, 'Boat body');
  mesh(new THREE.CylinderGeometry(1.4, 1, 1, 10, 1).rotateZ(Math.PI / 2), matte(0x3a6ab8), 0, .1, 0, 2.6, .8, 1.15, hull);
  mesh(kit.box, matte(0xf6ecd8), 0, .58, 0, 4.6, .12, 2.3, hull);
  mesh(kit.box, matte(0xf2c23a), 0, .45, 0, 5.2, .1, 2.4, hull);
  for (let k = 0; k < 6; k++) mesh(kit.box, matte(k % 2 ? 0xffffff : 0xe8404a), -.9 + k * .36, 1.2, 0, .36, 1.1, 1.4, hull);
  mesh(kit.box, matte(0x6a4a8a), 0, 1.8, 0, 2.4, .12, 1.6, hull);
  mesh(new THREE.CylinderGeometry(.18, .22, .8, 8), matte(0xe8404a), .6, 2.2, 0, 1, 1, 1, hull);
  mesh(new THREE.CylinderGeometry(.04, .04, 3, 5), matte(0x8a6a4a), -.5, 3.2, 0, 1, 1, 1, hull);
  for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(.16, .16, .03, 10).rotateZ(Math.PI / 2), matte(0x9ad0f0), -.7 + k * .5, 1.3, .71, 1, 1, 1, hull);
  batchStaticMeshes(THREE, hull);
  const lanterns = [];
  for (const [ex, ey] of [[-2.5, .9], [2.5, .9]]) for (let k = 1; k < 6; k++) {
    const t = k / 6, lx = -.5 + (ex + .5) * t, ly = 4.6 + (ey - 4.6) * t - Math.sin(Math.PI * t) * .4;
    const lantern = addGroup(THREE, root, 'Boat lantern', lx, ly, 0);
    const material = glow(THREE, LIGHTS[(k + (ex > 0 ? 3 : 0)) % LIGHTS.length], .9);
    mesh(kit.round, material, 0, -.12, 0, .1, .13, .1, lantern);
    lanterns.push({ lantern, k });
  }
  const light = new THREE.PointLight(0xffc890, 1.6, 8, 1.4);
  light.position.set(0, 2.5, 0);
  root.add(light);
  const hit = createHitBox(THREE, root, { radius: 1.6, y: 1.4, name: 'boat hit area' });
  const at = new THREE.Vector3(), home = new THREE.Vector3(x, 0, z), away = new THREE.Vector3(from.x, 0, from.z);
  let clock = 0, swing = 0, want = 0, sailing = 1;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { want = pulse(t); }, rest() { want = 0; } });
  return {
    id: 'boat', object: root, hit,
    onTap() { reaction.trigger(); sound('toot'); sparkles?.emit(root.localToWorld(at.set(.6, 2.8, 0)), { amount: 12, spread: .3, speed: .7, size: .14, life: 1.6, tint: 0xf0f0f0 }); },
    sail(t) { sailing = t; },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion?.() ? .4 : 1;
      swing = ease(swing, want, dt);
      clock += dt;
      root.position.lerpVectors(away, home, smooth(sailing));
      root.position.y = Math.sin(clock * 1.2) * .06 * calm;
      root.rotation.z = Math.sin(clock * .9) * .03 * calm;
      for (const { lantern, k } of lanterns) lantern.rotation.x = Math.sin(clock * 2 + k) * (.05 + swing * .4) * calm;
    },
    reset() { reaction.reset(); swing = want = 0; sailing = 1; },
  };
}

/** A big lit Ferris wheel on a little islet out at sea (scenery): it turns slowly, its bulbs glow. */
export function createFerrisWheel({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { id = 'ferris', x, z, yaw = 0, radius = 4.5 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Ferris wheel', x, 0, z, yaw);
  mesh(new THREE.CylinderGeometry(4, 5, 1, 12), matte(0x6a8a5a), 0, -.3, 0, 1, 1, 1, root);
  for (const s of [-1, 1]) { const leg = mesh(new THREE.CylinderGeometry(.12, .16, radius + 1.4, 6), matte(0xf6ecd8), s * 1.4, (radius + 1.2) / 2, 0, 1, 1, 1, root); leg.rotation.z = s * .28; }
  const wheel = addGroup(THREE, root, 'Ferris wheel spin', 0, radius + 1.2, 0);
  mesh(new THREE.TorusGeometry(radius, .1, 6, 32), glow(THREE, 0xffd166, .6), 0, 0, 0, 1, 1, 1, wheel);
  mesh(new THREE.TorusGeometry(radius * .6, .07, 6, 24), glow(THREE, 0xff6b8a, .6), 0, 0, 0, 1, 1, 1, wheel);
  for (let k = 0; k < 12; k++) { const spoke = mesh(new THREE.CylinderGeometry(.04, .04, radius * 2, 4), matte(0xf6ecd8), 0, 0, 0, 1, 1, 1, wheel); spoke.rotation.z = k / 12 * Math.PI; }
  const cabins = [];
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * TAU, cabin = addGroup(THREE, wheel, 'Ferris cabin', Math.sin(a) * radius, Math.cos(a) * radius, 0);
    mesh(kit.box, glow(THREE, LIGHTS[k % LIGHTS.length], .7), 0, -.35, 0, .5, .45, .5, cabin);
    cabins.push(cabin);
  }
  // Tap: the wheel turns faster for a while (and the scene plays a camera moment round it).
  const hit = createHitBox(THREE, root, { radius: radius + .6, y: radius + 1.2, name: `${id} hit area` });
  let angle = 0, boost = 0, boostWant = 0;
  const reaction = createTapReaction({ duration: 6, apply(t) { boostWant = hold(t, 0, .85, .15); }, rest() { boostWant = 0; } });
  return {
    id, root, object: root, hit,
    onTap() { reaction.trigger(); sound('carousel'); },
    update(dt) {
      reaction.update(dt);
      boost = ease(boost, boostWant, dt, 3, .8);
      angle += dt * (.15 + boost * .45) * (reducedMotion() ? .5 : 1);
      wheel.rotation.z = angle; for (const cabin of cabins) cabin.rotation.z = -angle;
    },
    reset() { reaction.reset(); angle = boost = boostWant = 0; },
  };
}

/**
 * Strings of coloured light bulbs between tall poles round the fair, a few fair
 * stalls (sweets, popcorn, a giant cupcake) and candy-cane posts (decoration).
 */
export function createFairDecor({ THREE, scene, kit }, { poles, stalls, seed = 5 }) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Fair decor');
  const pole = matte(0xf6ecd8), bulbs = LIGHTS.map(c => glow(THREE, c, .9)), bulb = new THREE.IcosahedronGeometry(.08, 0);
  for (const [px, pz] of poles) {
    mesh(new THREE.CylinderGeometry(.07, .1, 3.8, 6), pole, px, 1.9, pz, 1, 1, 1, group);
    for (let k = 0; k < 6; k++) mesh(new THREE.TorusGeometry(.09, .025, 3, 8), matte(0xe8404a), px, .4 + k * .6, pz, 1, .3, 1, group).rotation.x = Math.PI / 2;
    mesh(new THREE.OctahedronGeometry(.18, 0), bulbs[1], px, 3.95, pz, 1, 1, 1, group);
  }
  for (let i = 0; i < poles.length; i++) {
    const [ax, az] = poles[i], [bx, bz] = poles[(i + 1) % poles.length];
    const count = Math.round(Math.hypot(bx - ax, bz - az) / .5);
    for (let k = 1; k < count; k++) { const t = k / count; mesh(bulb, bulbs[(i + k) % bulbs.length], ax + (bx - ax) * t, 3.7 - Math.sin(Math.PI * t) * .8, az + (bz - az) * t, 1, 1, 1, group); }
  }
  const stripes = [0xff6b8a, 0x7bdff2, 0xffd166, 0xb69cff].map(matte);
  stalls.forEach(({ x, z, kind }, i) => {
    const stall = addGroup(THREE, group, 'Fair stall', x, 0, z, Math.atan2(-x, -z));
    if (kind === 'cupcake') {
      mesh(new THREE.CylinderGeometry(.9, .7, 1, 12), matte(0xd8a060), 0, .5, 0, 1, 1, 1, stall);
      mesh(kit.round, matte(0xffb0d0), 0, 1.3, 0, 1.05, .6, 1.05, stall);
      mesh(kit.round, matte(0xffd0e4), 0, 1.75, 0, .7, .45, .7, stall);
      mesh(kit.round, glow(THREE, 0xe8404a, .5), 0, 2.25, 0, .22, .22, .22, stall);
      for (let k = 0; k < 10; k++) mesh(kit.box, bulbs[k % bulbs.length], Math.sin(k) * .8, 1.45 + random() * .3, Math.cos(k) * .8, .05, .15, .05, stall);
      return;
    }
    mesh(kit.box, matte(0xf6ecd8), 0, .55, 0, 1.8, 1.1, .8, stall);
    for (const s of [-1, 1]) mesh(kit.box, matte(0x8a6a4a), s * .85, 1.45, .35, .07, 1.8, .07, stall);
    for (let k = 0; k < 6; k++) mesh(kit.box, k % 2 ? matte(0xffffff) : stripes[i % 4], -.75 + k * .3, 2.4, .15, .3, .05, .9, stall).rotation.x = -.25;
    for (let k = 0; k < 7; k++) mesh(bulb, bulbs[k % bulbs.length], -.8 + k * .27, 2.28, .58, 1, 1, 1, stall);
    if (kind === 'popcorn') for (let k = 0; k < 9; k++) mesh(kit.round, matte(0xfff6d8), -.3 + (k % 3) * .3, 1.2 + Math.floor(k / 3) * .12, 0, .12, .12, .12, stall);
    else for (let k = 0; k < 8; k++) mesh(new THREE.CylinderGeometry(.06, .06, .3, 6), stripes[k % 4], -.6 + k * .17, 1.25, 0, 1, 1, 1, stall);
  });
  batchStaticMeshes(THREE, group);
  return group;
}
