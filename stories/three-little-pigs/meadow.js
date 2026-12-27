import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';

// Scene 2's meadow (and later scene 5): Pip's round straw house, the
// straw cart, a cow, ducks, rabbits, sparrows, a wheat field, grass, rocks, puddles,
// a stream, hay bales and floating straw.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

/** Bits of straw that drift up and tumble down (one instanced draw). emit(point, amount, spread). */
export function createStrawBits(THREE, parent, { count = 60, color = 0xf0d070, size = .28 } = {}) {
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .01, size), lambert(THREE, color), count);
  mesh.name = 'Straw bits';
  mesh.frustumCulled = false;
  parent.add(mesh);
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0), matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const pool = Array.from({ length: count }, () => ({ alive: false, age: 0, life: 2, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, spin: 0 }));
  for (let i = 0; i < count; i++) mesh.setMatrixAt(i, hidden);
  let cursor = 0, windX = 0, windZ = 0;
  return {
    setWind(x, z) { windX = x; windZ = z; }, // a steady push (units per second per second)
    emit({ x, y, z }, amount = 12, spread = .6, up = 1.2, push = null) {
      for (let n = 0; n < amount; n++) {
        const b = pool[cursor];
        const a = Math.random() * TAU, s = Math.random() * spread;
        Object.assign(b, { alive: true, age: 0, life: 1.8 + Math.random(), x: x + Math.cos(a) * s, y, z: z + Math.sin(a) * s,
          vx: Math.cos(a) * (.4 + Math.random() * .6), vy: up * (.6 + Math.random() * .6), vz: Math.sin(a) * (.4 + Math.random() * .6), spin: Math.random() * 6 });
        if (push) { b.vx += push[0] * (.7 + Math.random() * .6); b.vz += push[1] * (.7 + Math.random() * .6); }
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
        b.vx = b.vx * (1 - dt * .8) + windX * dt; b.vz = b.vz * (1 - dt * .8) + windZ * dt;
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
 * Pip's big round straw house: walls of upright straw bundles tied with rope,
 * a plank door under a straw arch, round windows with shutters and a flower box,
 * and a three-tier thatched roof with ragged fringes. Not entered in the story,
 * so its walls do not fade. Taps: the roof wobbles and straw floats off; then the
 * whole house sways. Returns the tap target plus `top()` (world point at the roof tip).
 */
export function createStrawHouse({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false, straw }, { x, z, yaw = 0, radius = 2.2, height = 2.2, roofHeight = 3.2, collapsible = false, fall = [1, 0] }) {
  const { mesh } = kit;
  const root = addGroup(THREE, scene, 'Straw house', x, 0, z, yaw);
  const straws = [0xe8c96a, 0xdcb85a, 0xf0d47a].map(c => lambert(THREE, c)), rope = lambert(THREE, 0xa8743a), wood = lambert(THREE, 0x9a6a3c), dark = lambert(THREE, 0x6e4a2c);
  const roofStraw = [0xd9b04f, 0xe4be5c, 0xcda345].map(c => lambert(THREE, c)), glass = lambert(THREE, 0xbfe6ff), stone = lambert(THREE, 0xa8a49a);
  const body = addGroup(THREE, root, 'Straw house body');
  // The walls: a solid core, then upright bundles all round (leaving the door and windows clear).
  mesh(new THREE.CylinderGeometry(radius * .97, radius * 1.02, height, 20), straws[0], 0, height / 2, 0, 1, 1, 1, body);
  const bundles = 34, door = .42, windows = [.95, -.95]; // angles round the wall (0 = front, +Z)
  const clear = (a, w) => Math.abs(Math.atan2(Math.sin(a - w), Math.cos(a - w)));
  const bundle = new THREE.CylinderGeometry(.13, .15, height, 5).translate(0, height / 2, 0);
  for (let k = 0; k < bundles; k++) {
    const a = k / bundles * TAU;
    if (clear(a, 0) < door || windows.some(w => clear(a, w) < .34)) continue;
    mesh(bundle, straws[k % 3], Math.sin(a) * radius, 0, Math.cos(a) * radius, 1, .96 + (k % 3) * .03, 1, body);
  }
  // Rope ties round the bundles and a ragged straw skirt at the foot.
  for (const y of [.45, 1.25, 1.95]) mesh(new THREE.TorusGeometry(radius + .12, .04, 4, 28).rotateX(Math.PI / 2), rope, 0, y * height / 2.2, 0, 1, 1, 1, body);
  const skirt = new THREE.ConeGeometry(.09, .3, 3);
  for (let k = 0; k < 40; k++) {
    const a = k / 40 * TAU;
    if (clear(a, 0) < door) continue;
    mesh(skirt, straws[k % 3], Math.sin(a) * (radius + .16), .12, Math.cos(a) * (radius + .16), 1, 1, 1, body).rotation.set(.35 * Math.cos(a), 0, -.35 * Math.sin(a));
  }
  // The door: planks under a thick straw arch, a stone step and a straw doormat.
  const front = radius + .08;
  for (let k = 0; k < 4; k++) mesh(kit.box, k % 2 ? wood : dark, -.33 + k * .22, .62, front, .21, 1.24, .06, body);
  mesh(new THREE.CylinderGeometry(.44, .44, .06, 12, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), wood, 0, 1.24, front, 1, 1, 1, body);
  mesh(new THREE.TorusGeometry(.5, .11, 5, 14, Math.PI), straws[2], 0, 1.24, front + .04, 1, 1, 1, body);
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.11, .12, 1.24, 6), straws[2], s * .5, .62, front + .04, 1, 1, 1, body);
  mesh(kit.round, lambert(THREE, 0xe8b84a), .22, .65, front + .06, .05, .05, .05, body);
  mesh(kit.box, stone, 0, .06, front + .38, 1.1, .12, .5, body);
  mesh(kit.box, straws[1], 0, .02, front + .95, .9, .04, .5, body);
  // Round windows with wooden frames, little shutters and a flower box.
  const petals = [0xff7aa8, 0xffd23f, 0xffffff, 0xb38cff].map(c => lambert(THREE, c)), leaf = lambert(THREE, 0x4f9a4a);
  for (const w of windows) {
    const win = addGroup(THREE, body, 'Straw house window', Math.sin(w) * (radius + .04), 1.3, Math.cos(w) * (radius + .04), w);
    mesh(new THREE.CylinderGeometry(.3, .3, .05, 12).rotateX(Math.PI / 2), glass, 0, 0, 0, 1, 1, 1, win);
    mesh(new THREE.TorusGeometry(.32, .06, 4, 14), wood, 0, 0, .03, 1, 1, 1, win);
    mesh(kit.box, wood, 0, 0, .04, .05, .6, .03, win);
    mesh(kit.box, wood, 0, 0, .04, .6, .05, .03, win);
    for (const s of [-1, 1]) mesh(kit.box, lambert(THREE, 0x4f8a5a), s * .5, 0, .02, .2, .62, .04, win).rotation.y = -s * .3;
    mesh(kit.box, dark, 0, -.42, .12, .7, .14, .2, win);
    for (let k = 0; k < 5; k++) {
      mesh(kit.round, leaf, -.24 + k * .12, -.32, .14, .07, .06, .07, win);
      mesh(kit.round, petals[k % 4], -.24 + k * .12, -.26, .16, .05, .05, .05, win);
    }
  }
  batchStaticMeshes(THREE, body);
  // The roof: three overlapping thatch tiers, each with a ragged fringe, and a tied top knot.
  const roof = addGroup(THREE, root, 'Straw roof', 0, height, 0);
  const tiers = [[radius + .7, 1.2, 0], [radius * .78, 1.2, .9], [radius * .5, 1, 1.75]];
  tiers.forEach(([r, h, y], t) => {
    mesh(new THREE.ConeGeometry(r, h * 1.6, 18).translate(0, h * .8, 0), roofStraw[t], 0, y - .1, 0, 1, 1, 1, roof);
    const fringe = Math.round(r * 10);
    for (let k = 0; k < fringe; k++) {
      const a = (k + t * .5) / fringe * TAU, l = .3 + (k % 3) * .08;
      const f = mesh(new THREE.ConeGeometry(.12, l, 3), roofStraw[(k + t) % 3], Math.sin(a) * (r - .05), y - .1 - l * .3, Math.cos(a) * (r - .05), 1, 1, 1, roof);
      f.rotation.set(Math.PI + .3 * Math.cos(a), 0, -.3 * Math.sin(a));
    }
  });
  mesh(new THREE.TorusGeometry(.2, .05, 4, 10).rotateX(Math.PI / 2), rope, 0, roofHeight - .25, 0, 1, 1, 1, roof);
  mesh(new THREE.ConeGeometry(.18, .7, 5), roofStraw[1], 0, roofHeight + .05, 0, 1, 1, 1, roof);
  batchStaticMeshes(THREE, roof);
  const hit = createHitBox(THREE, root, { radius: radius * 1.25, y: height, name: 'straw-house hit area' });
  if (collapsible) {
    const hay = [0xe8c96a, 0xdcb85a, 0xf0d47a].map(c => lambert(THREE, c));
    const heap = addGroup(THREE, root, 'Straw heap');
    kit.mesh(kit.round, hay[0], 0, .2, 0, radius * 1.1, .55, radius, heap);
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; kit.mesh(kit.round, hay[k % 3], Math.sin(a) * radius * .8, .25, Math.cos(a) * radius * .7, .7, .4, .6, heap); }
    for (let k = 0; k < 14; k++) { const a = k * 2.4; const t = kit.mesh(new THREE.ConeGeometry(.06, .6, 3), hay[k % 3], Math.sin(a) * radius * .6, .5, Math.cos(a) * radius * .5, 1, 1, 1, heap); t.rotation.set(Math.cos(a) * .9, 0, Math.sin(a) * .9); }
    batchStaticMeshes(THREE, heap);
    const target = makeCollapsible({ THREE, root, body, roof, heap, bits: straw, sound, reducedMotion, sounds: ['strawFall', 'strawRebuild', 'strawWobble'] }, { size: radius, height, fall });
    const tip = new THREE.Vector3();
    return Object.assign(target, { id: 'straw-house', object: root, hit, root, top: () => roof.localToWorld(tip.set(0, 1.25, radius * .63)) });
  }
  let wobble = 0, sway = 0, wobbleClock = 0, puffed = 0, built = 1;
  // Being built (scene 2's opening and story tap): the walls rise from the ground,
  // then the roof comes down onto them. 0 nothing yet, 1 finished.
  const raise = () => {
    const walls = smooth(built / .6), drop = 1 - smooth((built - .5) / .5);
    body.scale.y = Math.max(.001, walls);
    body.visible = built > .001;
    roof.visible = built > .45;
    return drop * 3.4;
  };
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { wobble = variation ? 0 : hold(t, 0, .8); sway = variation ? hold(t, 0, .78) : 0; },
    rest() { wobble = 0; sway = 0; } });
  const tip = new THREE.Vector3();
  return {
    id: 'straw-house', object: root, hit, root,
    top: () => roof.localToWorld(tip.set(0, 1.25, radius * .63)), // a spot on the front of the roof, for the sparrows
    get built() { return built; },
    /** How far the house is built, 0 (nothing) to 1 (finished): set by the story each frame. */
    setBuilt(value) { built = Math.max(0, Math.min(1, value)); },
    onTap() {
      const variation = reaction.trigger();
      sound(variation ? 'strawSway' : 'strawRoof');
      puffed = 0;
      straw?.emit(roof.localToWorld(tip.set(0, roofHeight * .6, 0)), reducedMotion() ? 5 : 16, radius * .8);
    },
    update(dt) {
      reaction.update(dt);
      wobbleClock += dt * 7;
      const calm = reducedMotion() ? .4 : 1;
      roof.rotation.z = Math.sin(wobbleClock) * .06 * wobble * calm;
      roof.rotation.x = Math.cos(wobbleClock * .9) * .05 * wobble * calm;
      roof.position.y = height + raise() + Math.abs(Math.sin(wobbleClock)) * .08 * wobble * calm;
      root.rotation.z = Math.sin(wobbleClock * .5) * .03 * sway * calm;
      if (wobble > .5 && puffed < 2 && straw) { puffed++; straw.emit(roof.localToWorld(tip.set(0, .2, 0)), 5, radius); }
    },
    reset() { reaction.reset(); },
  };
}

/**
 * A house the wind can blow down (scenes 5 and 6): the roof lifts, drifts off
 * downwind and lands gently on the grass while the walls sink into a soft heap.
 * Only `blowDown()` (Wolfie's huff) blows it down: the house strains and rocks in
 * the wind first. A tap on the standing house only makes it wobble, to show how
 * flimsy it is; a tap on the heap swirls it back up into the house.
 */
export function makeCollapsible({ THREE, root, body, roof, heap, bits, sound, reducedMotion, sounds, extras = [] }, { size, height, fall = [1, 0], fly = 2.6 }) {
  const fl = Math.hypot(fall[0], fall[1]), fx = fall[0] / fl, fz = fall[1] / fl; // which way it blows (local)
  const roofHome = roof.position.clone();
  let level = 0, from = 0, to = 0, puffClock = 0;
  // Wobble: a tap on the standing house, or the wind straining it before it falls.
  let shake = 0, shakePhase = 0, strain = -1;
  let lean = 0; // how far the wind pushes it over; eased out as it falls, so it never snaps upright
  const base = root.rotation.clone();
  const wobble = createTapReaction({ duration: 2.2, variations: 1,
    apply(t) { shake = smooth(t / .12) * (1 - smooth((t - .2) / .8)) * .07; },
    rest() { shake = 0; } });
  const reaction = createTapReaction({ duration: 2.6, variations: 1,
    apply(t) { level = from + (to - from) * t; },
    rest() { level = to; } });
  const at = new THREE.Vector3();
  const start = target => { from = level; to = target; reaction.trigger(); };
  const draw = () => {
    const calm = reducedMotion() ? .5 : 1;
    const rf = smooth(level), bf = smooth((level - .15) / .7), hf = smooth((level - .3) / .65);
    roof.position.set(roofHome.x + rf * (size + fly) * fx, roofHome.y * (1 - rf) + .2 * rf + Math.sin(Math.PI * rf) * 2 * calm, roofHome.z + rf * (size + fly) * fz);
    roof.rotation.set(rf * 1.35 * fz, rf * .8, -rf * 1.35 * fx);
    body.scale.set(1 + .25 * bf, 1 - .9 * bf, 1 + .25 * bf);
    body.rotation.set(.12 * bf * fz, 0, -.12 * bf * fx);
    heap.visible = hf > .01;
    heap.scale.setScalar(Math.max(hf, .01));
    for (const extra of extras) extra.visible = level < .1;
    // Rocking about the base: a gentle phase clock, its size eased in and out.
    const w = (shake * Math.sin(shakePhase) + lean) * calm * (1 - rf);
    root.rotation.set(base.x + w * fz, base.y, base.z - w * fx);
    roof.position.y += Math.abs(w) * 1.2;
  };
  draw();
  return {
    get down() { return to === 1; },
    get level() { return level; }, // 0 standing, 1 blown down
    get straining() { return strain >= 0; },
    blowDown() { if (to === 0 && !reaction.active && strain < 0) { strain = 0; wobble.reset(); shake = 0; } },
    /** Story actions (the openings): put the house at a level straight away, 0 standing
     *  to 1 down (a build is the level running from 1 to 0), with no wobble or strain. */
    setLevel(value) { reaction.reset(); wobble.reset(); shake = 0; lean = 0; strain = -1; level = from = to = Math.max(0, Math.min(1, value)); draw(); },
    onTap() {
      if (reaction.active || strain >= 0) return;
      if (to) { start(0); sound(sounds[1]); return; }
      if (!wobble.active) { wobble.trigger(); sound(sounds[2]); }
    },
    update(dt) {
      const before = level;
      reaction.update(dt);
      wobble.update(dt);
      shakePhase += dt * (strain >= 0 ? 11 : 8);
      if (strain >= 0) {
        strain += dt;
        if (strain >= .9) { strain = -1; start(1); sound(sounds[0]); }
      }
      lean = strain >= 0 ? smooth(strain / .9) * .16 * (.6 + .4 * Math.sin(shakePhase * 1.3)) : lean * Math.exp(-dt * 8);
      puffClock -= dt;
      if (bits && (shake > .03 || strain >= 0) && puffClock <= 0) { puffClock = .2; bits.emit(root.localToWorld(at.set((Math.random() - .5) * size, height + .3, (Math.random() - .5) * size)), 2, size * .5, .6); }
      draw();
      if (bits && level !== before && puffClock <= 0) { puffClock = .12; bits.emit(root.localToWorld(at.set((Math.random() - .5) * size + fx * .5, height * .6, (Math.random() - .5) * size + fz * .5)), reducedMotion() ? 2 : 5, size * .6, 1.6); }
    },
    reset() { reaction.reset(); wobble.reset(); shake = 0; lean = 0; strain = -1; level = from = to = 0; draw(); },
  };
}

/**
 * Wolfie's huff, seen: soft white puffs that rush from his mouth toward the house,
 * swelling as they go, with a swirl of thin streaks round them (two instanced draws).
 */
export function createHuffBlast({ THREE, scene, reducedMotion = () => false }, { count = 18, streaks = 24 } = {}) {
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .45, depthWrite: false });
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), material, count);
  const lineMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false });
  const lines = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .03, .03), lineMaterial, streaks);
  puffs.name = 'Huff puffs'; lines.name = 'Huff streaks';
  for (const mesh of [puffs, lines]) { mesh.frustumCulled = false; scene.add(mesh); }
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0), m = new THREE.Matrix4(), q = new THREE.Quaternion(), at = new THREE.Vector3(), scale = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const random = seededRandom(57);
  const slots = Array.from({ length: count }, (_, k) => ({ delay: k / count * .9, side: (random() - .5) * 2, up: (random() - .5) * 2, size: .7 + random() * .6 }));
  const swirl = Array.from({ length: streaks }, (_, k) => ({ delay: random() * .9, angle: random() * TAU, r: .3 + random() * .9, speed: 1 + random() * .5 }));
  const from = new THREE.Vector3(), dir = new THREE.Vector3(), side = new THREE.Vector3(), upAxis = new THREE.Vector3(0, 1, 0);
  let clock = -1, length = 5;
  const hide = () => { for (let i = 0; i < count; i++) puffs.setMatrixAt(i, hidden); for (let i = 0; i < streaks; i++) lines.setMatrixAt(i, hidden); puffs.instanceMatrix.needsUpdate = lines.instanceMatrix.needsUpdate = true; };
  hide();
  return {
    get active() { return clock >= 0; },
    /** Starts a blast from `origin` along the ground direction [dx, dz] for `distance` units. */
    start(origin, [dx, dz], distance = 5) {
      from.copy(origin); dir.set(dx, 0, dz).normalize(); side.crossVectors(upAxis, dir); length = distance + 1.5; clock = 0;
      q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
    },
    update(dt) {
      if (clock < 0) return;
      clock += dt * (reducedMotion() ? .6 : 1);
      if (clock > 2.4) { clock = -1; hide(); return; }
      material.opacity = .45 * (1 - smooth((clock - 1.6) / .8));
      lineMaterial.opacity = .7 * (1 - smooth((clock - 1.4) / .8));
      slots.forEach((s, i) => {
        const t = (clock - s.delay) / 1.1;
        if (t <= 0 || t >= 1) { puffs.setMatrixAt(i, hidden); return; }
        const d = smooth(t) * length, spread = .15 + t * 1.1;
        at.copy(from).addScaledVector(dir, d).addScaledVector(side, s.side * spread * .8);
        at.y += s.up * spread * .4 - t * .5;
        const r = (.12 + t * .7) * s.size * Math.sin(Math.PI * Math.min(1, t * 1.2 + .1));
        puffs.setMatrixAt(i, m.compose(at, q, scale.set(r * 1.4, r, r)));
      });
      swirl.forEach((s, i) => {
        const t = (clock - s.delay) / 1.2;
        if (t <= 0 || t >= 1) { lines.setMatrixAt(i, hidden); return; }
        const a = s.angle + t * 5 * s.speed, r = s.r * (.3 + t);
        at.copy(from).addScaledVector(dir, smooth(t) * length).addScaledVector(side, Math.cos(a) * r);
        at.y += Math.sin(a) * r * .6;
        lines.setMatrixAt(i, m.compose(at, q, scale.set(.6 + t * 1.4, 1, 1)));
      });
      puffs.instanceMatrix.needsUpdate = lines.instanceMatrix.needsUpdate = true;
    },
    clear() { clock = -1; hide(); },
  };
}

/**
 * Wind: thin white streaks blowing across the meadow (one instanced draw). gust(level)
 * makes them faster and brighter (Wolfie's huff); `strength` is the steady breeze.
 */
export function createWindStreaks({ THREE, scene, reducedMotion = () => false }, { count = 50, area = 16, strength = .5, direction = [1, -.15], seed = 81 }) {
  const random = seededRandom(seed);
  const material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false });
  const streaks = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, .02, .02), material, count);
  streaks.name = 'Wind streaks';
  streaks.frustumCulled = false;
  scene.add(streaks);
  const [dx, dz] = direction, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len;
  const flecks = Array.from({ length: count }, () => ({ u: (random() - .5) * area * 2, v: (random() - .5) * area * 2, y: .4 + random() * 3, s: .6 + random() * .8, p: random() * TAU }));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(uz, ux)), at = new THREE.Vector3(), scale = new THREE.Vector3();
  let gustLevel = 0, clock = 0;
  return {
    gust(level) { gustLevel = level; },
    update(dt) {
      const calm = reducedMotion() ? .3 : 1, speed = (4 + 10 * gustLevel) * (strength + gustLevel) * calm;
      clock += dt;
      material.opacity = .22 + .4 * gustLevel;
      flecks.forEach((f, i) => {
        f.u += dt * speed * f.s;
        if (f.u > area) f.u -= area * 2;
        const wave = Math.sin(clock * 2 + f.p + f.u * .4) * .25;
        at.set(ux * f.u - uz * f.v, f.y + wave, uz * f.u + ux * f.v);
        streaks.setMatrixAt(i, m.compose(at, q, scale.set(f.s * (1 + 2.5 * gustLevel), 1 + 1.5 * gustLevel, 1 + 1.5 * gustLevel)));
      });
      streaks.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A mother duck and three ducklings round a muddy puddle. Taps: they waddle round the puddle in a line, quacking; then they splash and flap. */
export function createDucks({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false, sparkles }, { x, z, radius = .95 }) {
  const { mesh } = kit;
  const root = addGroup(THREE, scene, 'Ducks', x, 0, z);
  const white = lambert(THREE, 0xfaf6ee), yellow = lambert(THREE, 0xffd84a), orange = lambert(THREE, 0xf29a2e), eye = lambert(THREE, 0x1f1a24);
  const ducks = [1, .55, .5, .45].map((size, k) => {
    const group = addGroup(THREE, root, k ? 'Duckling' : 'Mother duck');
    const holder = addGroup(THREE, group, 'Duck body');
    holder.scale.setScalar(size);
    const feathers = k ? yellow : white;
    mesh(kit.round, feathers, 0, .3, 0, .26, .22, .36, holder);
    mesh(kit.box, feathers, 0, .38, -.34, .14, .06, .16, holder).rotation.x = -.5;
    mesh(kit.round, feathers, 0, .62, .26, .15, .16, .15, holder);
    mesh(kit.box, orange, 0, .58, .45, .14, .05, .14, holder);
    for (const s of [-1, 1]) mesh(kit.round, eye, s * .1, .66, .36, .025, .03, .025, holder);
    for (const s of [-1, 1]) mesh(kit.box, orange, s * .1, .05, .04, .1, .1, .14, holder);
    const wings = [-1, 1].map(s => { const p = addGroup(THREE, holder, 'Duck wing', s * .24, .36, -.02); mesh(kit.round, feathers, s * .03, 0, 0, .05, .14, .26, p); return { p, s }; });
    return { group, holder, wings, k };
  });
  const hit = createHitBox(THREE, root, { radius: radius + .4, y: .3, name: 'ducks hit area' });
  let walk = 0, splash = 0, step = x, clock = 0, splashed = false;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { walk = variation ? 0 : smooth(t); splash = variation ? hold(t, 0, .75) : 0; },
    rest() { walk = 0; splash = 0; } });
  const at = new THREE.Vector3();
  const ducksTarget = {
    id: 'ducks', object: root, hit,
    get busy() { return reaction.active; }, // a story action should not tap it again mid-reaction
    onTap() { splashed = false; sound(reaction.trigger() ? 'duckSplash' : 'quack'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      clock += dt * (2 + splash * 8); step += dt * 6;
      for (const { group, holder, wings, k } of ducks) {
        // They stand round the puddle; a walk takes the line once round it.
        const a = k * -.75 + walk * TAU * calm + .3;
        group.position.set(Math.sin(a) * (radius + .35), 0, Math.cos(a) * (radius + .35));
        group.rotation.y = a + Math.PI / 2; // facing the way they walk
        holder.rotation.z = Math.sin(step + k) * .08 * (.2 + .8 * Math.sin(Math.PI * walk)) * calm; // a waddle, bigger while they walk
        holder.position.y = Math.abs(Math.sin(clock + k)) * .12 * splash;
        for (const { p, s } of wings) p.rotation.z = s * splash * (.5 + Math.sin(clock) * .4);
      }
      if (splash > .5 && !splashed && sparkles) { splashed = true; sparkles.emit(root.localToWorld(at.set(0, .2, 0)), { amount: 12, spread: radius, speed: 1.2, size: .1, life: 1.2, tint: 0xa8d8f0 }); }
    },
    reset() { reaction.reset(); },
  };
  ducksTarget.update(0); // stand them round the puddle from the start
  return ducksTarget;
}

/** Two rabbits by the path. Taps: they hop in turn; then they sit up and twitch their noses and ears. */
export function createRabbits({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh } = kit;
  const root = addGroup(THREE, scene, 'Rabbits', x, 0, z, yaw);
  const furs = [0xc8a888, 0xeee6dc], pink = lambert(THREE, 0xf2a8b8), eye = lambert(THREE, 0x1f1a24), tailFur = lambert(THREE, 0xffffff);
  const rabbits = furs.map((color, k) => {
    const fur = lambert(THREE, color);
    const group = addGroup(THREE, root, 'Rabbit', (k - .5) * .9, 0, k * .2);
    const holder = addGroup(THREE, group, 'Rabbit body');
    holder.rotation.y = (k - .5) * .6;
    mesh(kit.round, fur, 0, .28, -.05, .22, .24, .3, holder);
    const head = addGroup(THREE, holder, 'Rabbit head', 0, .52, .18);
    mesh(kit.round, fur, 0, 0, 0, .16, .15, .16, head);
    mesh(kit.round, pink, 0, -.02, .15, .03, .025, .02, head);
    for (const s of [-1, 1]) mesh(kit.round, eye, s * .08, .04, .12, .025, .03, .025, head);
    const ears = [-1, 1].map(s => { const p = addGroup(THREE, head, 'Rabbit ear', s * .07, .12, -.02); mesh(kit.round, fur, 0, .2, 0, .05, .2, .03, p); mesh(kit.round, pink, 0, .2, .015, .03, .15, .02, p); return { p, s }; });
    mesh(kit.round, tailFur, 0, .22, -.36, .08, .08, .08, holder);
    for (const s of [-1, 1]) mesh(kit.round, fur, s * .14, .08, -.12, .08, .08, .16, holder);
    return { group, holder, head, ears, k };
  });
  const hit = createHitBox(THREE, root, { radius: .8, y: .4, name: 'rabbits hit area' });
  let hop = 0, sit = 0, clock = z;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { hop = variation ? 0 : t; sit = variation ? hold(t, 0, .75) : 0; },
    rest() { hop = 0; sit = 0; } });
  return {
    id: 'rabbits', object: root, hit,
    get busy() { return reaction.active; }, // a story action should not tap it again mid-reaction
    onTap() { sound(reaction.trigger() ? 'sniff' : 'hop'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      clock += dt * 2;
      for (const { holder, head, ears, k } of rabbits) {
        const jump = hop ? Math.sin(Math.PI * Math.max(0, Math.min(1, (hop - k * .3) / .35))) : 0;
        holder.position.y = jump * .35 * calm;
        holder.rotation.x = -jump * .25 - sit * .5;
        head.rotation.x = sit * .35 + Math.sin(clock * .7 + k) * .05 * calm;
        ears.forEach(({ p, s }) => { p.rotation.z = s * (.12 + Math.sin(clock * 3 + k + s) * .15 * sit); p.rotation.x = -jump * .4; });
      }
    },
    reset() { reaction.reset(); },
  };
}

/** Many little grass tufts (one instanced draw), kept off the given clear spots. */
export function createGrassTufts({ THREE, scene }, { count = 700, size = 34, seed = 51, keepOut = () => false, colors = [0x8fb455, 0x7fa84a, 0xa9c25e] }) {
  const random = seededRandom(seed);
  const blade = new THREE.ConeGeometry(.06, .42, 3).translate(0, .21, 0);
  const tufts = new THREE.InstancedMesh(blade, lambert(THREE, 0xffffff), count * 3);
  tufts.name = 'Grass tufts';
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), scale = new THREE.Vector3(), color = new THREE.Color();
  let n = 0;
  for (let i = 0; i < count; i++) {
    const x = (random() - .5) * size, z = (random() - .5) * size;
    if (keepOut(x, z)) continue;
    const s = .6 + random() * .8;
    color.set(colors[i % colors.length]);
    for (let b = 0; b < 3; b++) {
      q.setFromEuler(e.set((random() - .5) * .6, random() * TAU, (random() - .5) * .6));
      tufts.setMatrixAt(n, matrix.compose(at.set(x + (random() - .5) * .12, 0, z + (random() - .5) * .12), q, scale.set(s, s * (.8 + random() * .5), s)));
      tufts.setColorAt(n++, color);
    }
  }
  tufts.count = n;
  scene.add(tufts);
  return tufts;
}

/** Grey rocks of many sizes (one instanced draw). spots: [{x, z, s}] */
export function createRocks({ THREE, scene }, { spots, seed = 61 }) {
  const random = seededRandom(seed);
  const rocks = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), lambert(THREE, 0xffffff), spots.length);
  rocks.name = 'Rocks';
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), at = new THREE.Vector3(), scale = new THREE.Vector3(), color = new THREE.Color();
  const greys = [0x9aa0a8, 0x8a8f96, 0xb0aca4];
  spots.forEach(({ x, z, s }, i) => {
    q.setFromEuler(e.set(random(), random() * TAU, random()));
    rocks.setMatrixAt(i, matrix.compose(at.set(x, s * .25, z), q, scale.set(s * (1 + random() * .4), s * (.6 + random() * .3), s)));
    rocks.setColorAt(i, color.set(greys[i % 3]));
  });
  scene.add(rocks);
  return rocks;
}

/** Muddy puddles: a brown muddy rim and shiny water (scenery, batched). spots: [{x, z, r, yaw}] */
export function createPuddles({ THREE, scene, kit }, { spots }) {
  const group = addGroup(THREE, scene, 'Puddles');
  const mud = lambert(THREE, 0x8a6a48), water = new THREE.MeshPhongMaterial({ color: 0x7fa6b8, shininess: 80, specular: 0xffffff, flatShading: true });
  const disc = new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2);
  for (const { x, z, r, yaw = 0 } of spots) {
    kit.mesh(disc, mud, x, .02, z, r * 1.25, 1, r * .95, group).rotation.y = yaw;
    kit.mesh(disc, water, x, .035, z, r, 1, r * .7, group).rotation.y = yaw;
    for (let k = 0; k < 5; k++) { const a = k * 1.3 + yaw; kit.mesh(kit.round, mud, x + Math.cos(a) * r * 1.2, .02, z + Math.sin(a) * r * .9, .14, .05, .12, group); }
  }
  batchStaticMeshes(THREE, group);
  return group;
}

/**
 * A little stream winding across the back of the meadow, with a muddy bank, a
 * wooden footbridge and white ripples that drift along it. path(x) gives its centre z.
 */
export function createStream({ THREE, scene, kit, reducedMotion = () => false }, { path, width = 1.8, from = -45, to = 45, bridgeX = 3, water = 0x5fb4dc, bank = 0x8a7a52, ripple = 0xeaf8ff }) {
  const group = addGroup(THREE, scene, 'Stream');
  const strip = (w, y, material, name) => {
    const steps = 90, positions = [], index = [];
    for (let i = 0; i <= steps; i++) {
      const x = from + (to - from) * i / steps, z = path(x);
      positions.push(x, y, z - w / 2, x, y, z + w / 2);
      if (i) { const a = i * 2; index.push(a - 2, a, a - 1, a - 1, a, a + 1); }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(index);
    geometry.computeVertexNormals();
    const m = new THREE.Mesh(geometry, material);
    m.name = name;
    group.add(m);
    return m;
  };
  strip(width + 1, .025, lambert(THREE, bank), 'Stream bank');
  strip(width, .045, new THREE.MeshPhongMaterial({ color: water, shininess: 90, specular: 0xffffff, flatShading: true }), 'Stream water');
  // A small wooden footbridge.
  const wood = lambert(THREE, 0xa77a4c), dark = lambert(THREE, 0x6e4a2c);
  const bridge = addGroup(THREE, group, 'Footbridge', bridgeX ?? 0, 0, path(bridgeX ?? 0));
  bridge.visible = bridgeX !== null;
  for (let k = 0; k < 7; k++) kit.mesh(kit.box, k % 2 ? wood : dark, -.6 + k * .2, .3 + Math.sin(k / 6 * Math.PI) * .15, 0, .18, .06, width + 1.2, bridge);
  for (const s of [-1, 1]) for (const t of [-1, 1]) kit.mesh(kit.box, dark, t * .7, .45, s * (width / 2 + .5), .08, .9, .08, bridge);
  for (const t of [-1, 1]) kit.mesh(kit.box, wood, t * .7, .85, 0, .06, .06, width + 1.1, bridge);
  // Ripples: little white flecks drifting downstream.
  const count = 70;
  const ripples = new THREE.InstancedMesh(new THREE.BoxGeometry(.32, .01, .05), new THREE.MeshBasicMaterial({ color: ripple }), count);
  ripples.name = 'Stream ripples';
  ripples.frustumCulled = false;
  group.add(ripples);
  const random = seededRandom(71);
  const flecks = Array.from({ length: count }, () => ({ x: from + random() * (to - from), side: (random() - .5) * width * .7, speed: .5 + random() * .5 }));
  const matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  return {
    group,
    update(dt) {
      const flow = reducedMotion() ? .3 : 1;
      flecks.forEach((f, i) => {
        f.x += dt * f.speed * flow;
        if (f.x > to) f.x = from;
        const dz = path(f.x + .1) - path(f.x);
        q.setFromAxisAngle(up, -Math.atan2(dz, .1));
        ripples.setMatrixAt(i, matrix.compose(at.set(f.x, .055, path(f.x) + f.side), q, one));
      });
      ripples.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A cart piled with straw. Taps: the wheels turn as it rolls a little and back, straw bouncing off; then it tips its load and settles. */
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
    get busy() { return reaction.active; }, // a story action should not tap it again mid-reaction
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
export function createWheatField({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, width = 4, depth = 3, yaw = 0, breeze = 1 }) {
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
  let clock = 0, wave = -1, gustLevel = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { wave = t; }, rest() { wave = -1; } });
  return {
    id: 'wheat', object: root, hit: hitMesh,
    onTap() { reaction.trigger(); sound('wheat'); },
    gust(level) { gustLevel = level; }, // Wolfie's huff bends the whole field over
    update(dt) {
      reaction.update(dt);
      clock += dt * 1.4;
      const calm = reducedMotion() ? .4 : 1;
      for (let i = 0; i < count; i++) {
        const s = spots[i];
        const front = wave < 0 ? 0 : Math.max(0, 1 - Math.abs((s.x / width + .5) - wave * 1.4 + .2) * 4);
        const bend = (Math.sin(clock + s.phase + s.x * .8) * .08 * breeze + (breeze - 1) * .08 + front * .5 + gustLevel * (.55 + .1 * Math.sin(clock * 4 + s.phase))) * calm;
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
