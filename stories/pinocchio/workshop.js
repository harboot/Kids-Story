import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { addPainted, createHalo, createJoinery, shellGeometry, strandGeometry, turnedGeometry } from './finish.js';

// Geppetto's workshop and the village round it (scene 1, later scenes 2 and 9):
// the workbench and tools, the cuckoo clock, the toy shelf with a little ship, a
// rocking horse, the fireplace, curly shavings, a small bed; outside, plaster
// houses with tiled roofs, lemon and olive trees. Every builder takes the scene
// context `{ THREE, scene, kit, sound, sparkles, reducedMotion }`.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate))); // never faster than `speed` per second
const calmOf = reducedMotion => (reducedMotion?.() ? .35 : 1);

/** A paper-thin curl of wood: a ribbon wound into a spring. */
export function shavingGeometry(THREE, r = .08, turns = 1.6) {
  const steps = 18, positions = [], index = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, a = t * turns * TAU, d = r * (1 - .35 * t), along = (t - .5) * r * 1.3;
    for (const s of [-1, 1]) positions.push(Math.cos(a) * d, Math.sin(a) * d, along + s * r * .3);
    if (i) index.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([...positions, ...positions], 3)); // both sides, each with its own light
  const n = (steps + 1) * 2;
  geometry.setIndex([...index, ...index.flatMap((_, i) => (i % 3 ? [] : [index[i] + n, index[i + 2] + n, index[i + 1] + n]))]);
  geometry.computeVertexNormals();
  return geometry;
}

/** The workbench with a vise, a pine block, chisels, a mallet and a hand saw. Tap: shavings fly up. */
export function createWorkbench({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Workbench', x, 0, z, yaw);
  const pale = matte(0xe8c690), iron = matte(0x6a6e78), steel = matte(0xc0c4cc);
  // A sturdy bench: a top of three thick boards between two end boards, turned-in legs,
  // rails, a drawer and a shelf below. Its top is level at y .99.
  const join = createJoinery(THREE, root, kit.wood, { name: 'Workbench wood', bevel: .022 }), OAK = [0xa87648, 0x9a6a40, 0xb07e50], DARK = 0x6e4a2c, PALE = 0xe8c690;
  for (let k = 0; k < 3; k++) join.box(OAK[k], 0, .925, (k - 1) * .3, 2.2, .13, .294);
  for (const s of [-1, 1]) join.box(0x8a5c36, s * 1.15, .922, 0, .1, .136, .92);
  for (const [lx, lz] of [[-1, -.33], [1, -.33], [-1, .33], [1, .33]]) { join.box(OAK[1], lx, .43, lz, .15, .86, .15); join.box(DARK, lx, .045, lz, .19, .09, .19); }
  for (const lz of [-.33, .33]) join.box(OAK[1], 0, .8, lz, 1.86, .13, .07);
  for (const s of [-1, 1]) join.box(OAK[1], s, .24, 0, .09, .1, .52);
  for (let k = 0; k < 3; k++) join.box(k % 2 ? 0x7e5632 : DARK, 0, .3, (k - 1) * .2, 2, .05, .19);
  join.box(0xb88654, .35, .79, .385, .62, .15, .05); // the drawer, with a knob
  join.turned(DARK, [[0, 0], [.018, 0], [.016, .02], [.034, .035], [.03, .055], [0, .062]], .35, .79, .41).rotation.x = Math.PI / 2;
  // The vise at the front corner: two jaws, a screw and its bar.
  join.box(DARK, -.9, .87, .49, .34, .2, .07);
  join.box(OAK[2], -.9, .87, .6, .34, .2, .07);
  mesh(new THREE.CylinderGeometry(.03, .03, .3, 8).rotateX(Math.PI / 2), iron, -.9, .84, .66, 1, 1, 1, root);
  mesh(new THREE.CylinderGeometry(.014, .014, .3, 6).rotateZ(Math.PI / 2), steel, -.9, .84, .79, 1, 1, 1, root);
  for (const s of [-1, 1]) mesh(kit.round, iron, -.9 + s * .15, .84, .79, .024, .024, .024, root);
  // A block of pine with a little leg half carved out of it, a mallet, a hand plane, chisels side by side.
  join.box(PALE, -.72, 1.1, -.12, .46, .22, .26);
  join.turned(0xf0d2a0, [[0, 0], [.05, .01], [.062, .07], [.045, .13], [.06, .19], [.05, .25], [0, .27]], -.5, 1.12, -.12).rotation.z = -Math.PI / 2;
  join.turned(DARK, [[0, 0], [.055, .005], [.066, .08], [.066, .1], [.055, .175], [0, .18]], -.55, 1.055, .3).rotation.set(0, 0, Math.PI / 2 - .2);
  join.turned(OAK[2], [[0, 0], [.018, .005], [.014, .12], [.02, .26], [0, .265]], -.63, 1.015, .12).rotation.set(Math.PI / 2, 0, .1);
  join.box(0x8a5a34, -.16, 1.035, -.27, .34, .08, .1);
  join.turned(DARK, [[0, 0], [.014, 0], [.012, .025], [.024, .05], [0, .07]], -.28, 1.07, -.27);
  mesh(kit.box, steel, -.13, 1.09, -.27, .015, .09, .07, root).rotation.z = -.6;
  for (let k = 0; k < 3; k++) {
    join.turned(0xb87a4a, [[0, 0], [.018, .004], [.022, .04], [.014, .1], [.02, .14], [0, .145]], -.17 + k * .1, 1.008, .24).rotation.x = Math.PI / 2;
    mesh(kit.box, steel, -.17 + k * .1, 1.003, .44, .026 - k * .004, .01, .12, root);
  }
  for (const [bx, bz, s] of [[-.75, -.1, .14], [.5, .08, .1], [.1, -.12, .12]]) join.box(PALE, bx, .325 + s / 2, bz, s * 2, s, s); // offcuts on the shelf
  join.build();
  const curl = shavingGeometry(THREE, .06), curls = [];
  for (let k = 0; k < 9; k++) curls.push(mesh(curl, pale, -.95 + k * .24, 1.01, (k % 3 - 1) * .22, 1, 1, 1, root));
  for (const curl of curls) curl.name = 'Bench shaving'; // animated on its own
  const hit = createHitBox(THREE, root, { radius: .8, y: .35, name: 'workbench hit area' }); // low, so it never covers a figure standing on the bench
  hit.scale.set(1.6, 1, .8);
  const at = new THREE.Vector3();
  let swirl = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { want = pulse(t); }, rest() { want = 0; } });
  return {
    id: 'workbench', object: root, hit, top: 1,
    onTap() { reaction.trigger(); sound('shavings'); sparkles?.emit(root.localToWorld(at.set(0, 1.2, 0)), { amount: 22, spread: .8, speed: 1.1, size: .1, life: 1.8, tint: 0xf3d9a4 }); },
    update(dt) {
      reaction.update(dt);
      swirl = ease(swirl, want * calmOf(reducedMotion), dt, 8);
      clock += dt * 2.4;
      curls.forEach((curl, k) => { curl.position.y = 1.01 + swirl * (.3 + .12 * Math.sin(clock + k)); curl.rotation.y = swirl * Math.sin(clock * .5 + k) * 2; });
    },
    reset() { reaction.reset(); want = swirl = 0; },
  };
}

/** Curly wood shavings on the floor. Tap: they twirl up like ribbons and settle again. */
export function createShavings({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, radius = 1 }) {
  const root = addGroup(THREE, scene, 'Wood shavings', x, 0, z);
  const random = seededRandom(5), shades = [0xf0d29a, 0xe8c690, 0xdcb47c].map(kit.matte), shape = shavingGeometry(THREE, .08);
  const curls = Array.from({ length: 22 }, (_, k) => {
    const a = random() * TAU, d = Math.sqrt(random()) * radius;
    const curl = kit.mesh(shape, shades[k % 3], Math.sin(a) * d, .13, Math.cos(a) * d * .7, 1, 1, 1, root);
    curl.name = 'Shaving'; // animated on its own (kept out of the draw-call merge)
    curl.rotation.set(random() * 3, random() * 3, 0);
    return { curl, a, d, spin: random() * 3, lift: .6 + random() * .6 };
  });
  const hit = createHitBox(THREE, root, { radius: radius * .9, y: .2, name: 'shavings hit area' });
  let w = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = hold(t, 0, .75, .25); }, rest() { want = 0; } });
  return {
    id: 'shavings', object: root, hit,
    onTap() { reaction.trigger(); sound('swirl'); },
    update(dt) {
      reaction.update(dt);
      w = ease(w, want * calmOf(reducedMotion), dt, 6);
      clock += dt * 2;
      for (const c of curls) {
        const a = c.a + clock * w * .8;
        c.curl.position.set(Math.sin(a) * c.d * (1 - w * .4), .13 + w * c.lift * (1 + Math.sin(clock + c.spin) * .2), Math.cos(a) * c.d * .7 * (1 - w * .4));
        c.curl.rotation.y = c.spin + clock * w * 2;
      }
    },
    reset() { reaction.reset(); want = w = 0; },
  };
}

/** A carved cuckoo clock on the wall, with pine-cone weights and a pendulum. Tap: the wooden bird pops out, "koo-koo". */
export function createCuckooClock({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, y, z, yaw = 0, sleepy = false }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Cuckoo clock', x, y, z, yaw);
  const wood = matte(0x7a4a2a), light = matte(0xc8945a), cream = matte(0xf6ecd4), dark = matte(0x3a2618), leaf = matte(0x4f8a4a);
  mesh(kit.box, wood, 0, 0, 0, .56, .6, .2, root);
  for (const s of [-1, 1]) { const r = mesh(kit.box, wood, s * .17, .38, 0, .4, .06, .26, root); r.rotation.z = -s * .6; } // a little roof
  mesh(new THREE.CylinderGeometry(.17, .17, .03, 16).rotateX(Math.PI / 2), cream, 0, -.05, .11, 1, 1, 1, root);
  const hands = [mesh(kit.box, dark, 0, .05, 0, .02, .12, .01, addGroup(THREE, root, 'Hour hand', 0, -.05, .13)), mesh(kit.box, dark, 0, .07, 0, .015, .15, .01, addGroup(THREE, root, 'Minute hand', 0, -.05, .135))].map(m => m.parent);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(kit.box, dark, Math.sin(a) * .14, -.05 + Math.cos(a) * .14, .13, .015, .015, .01, root); }
  for (const s of [-1, 1]) mesh(kit.box, leaf, s * .3, .2, .05, .12, .2, .04, root); // carved leaves
  mesh(kit.box, dark, 0, .2, .101, .14, .12, .01, root); // the little door
  const bird = addGroup(THREE, root, 'Cuckoo bird', 0, .2, .02);
  mesh(new THREE.IcosahedronGeometry(.06, 1), light, 0, 0, 0, 1, .9, 1.3, bird);
  mesh(new THREE.ConeGeometry(.02, .06, 4).rotateX(Math.PI / 2), matte(0xf0b030), 0, .01, .09, 1, 1, 1, bird);
  bird.visible = false;
  const pendulum = addGroup(THREE, root, 'Pendulum', 0, -.3, .02);
  mesh(kit.box, light, 0, -.25, 0, .02, .5, .02, pendulum);
  mesh(new THREE.CylinderGeometry(.07, .07, .02, 12).rotateX(Math.PI / 2), matte(0xd8a840), 0, -.52, 0, 1, 1, 1, pendulum);
  for (const s of [-1, 1]) { mesh(kit.box, dark, s * .12, -.5, .03, .006, .4, .006, root); mesh(new THREE.ConeGeometry(.045, .14, 6), wood, s * .12, -.75, .03, 1, 1, 1, root).rotation.x = Math.PI; }
  const hit = createHitBox(THREE, root, { radius: .75, y: -.1, name: 'cuckoo clock hit area' });
  let clock = 0, out = 0, want = 0, bob = 0, spin = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { want = hold(t, 0, .8, .12); bob = t; }, rest() { want = 0; } });
  return {
    id: 'cuckoo-clock', object: root, hit,
    onTap() { reaction.trigger(); sound(sleepy ? 'sleepyCuckoo' : 'cuckoo'); },
    update(dt) {
      reaction.update(dt);
      out = ease(out, want, dt, 10);
      clock += dt;
      pendulum.rotation.z = Math.sin(clock * 3) * .3 * calmOf(reducedMotion);
      hands[0].rotation.z = -clock * .02; hands[1].rotation.z = -clock * .2;
      bird.visible = out > .05;
      bird.position.z = .02 + out * .2;
      bird.rotation.x = -Math.abs(Math.sin(bob * Math.PI * 4)) * .5 * out;
      // Sleepy at night: it turns slowly round while out, then settles facing forward.
      if (sleepy && out > .5) spin += dt * 4;
      else spin += Math.max(-dt * 3, Math.min(dt * 3, (Math.round(spin / TAU) * TAU - spin) * Math.min(1, dt * 4)));
      bird.rotation.y = spin;
    },
    reset() { reaction.reset(); out = want = 0; },
  };
}

/** A painted rocking horse. Tap: it rocks by itself, creaking gently. */
export function createRockingHorse({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Rocking horse', x, 0, z, yaw);
  const rock = addGroup(THREE, root, 'Rocker', 0, 0, 0);
  const white = matte(0xe8dac0), red = matte(0xd0503a), wood = matte(0x8a5a34), dark = matte(0x2a2020);
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(1.3, .04, 4, 16, Math.PI * .5).rotateZ(Math.PI * 1.25).rotateY(Math.PI / 2), wood, s * .2, 1.35, 0, 1, 1, 1, rock);
  // Four legs, splayed: each from inside the body down onto its rocker.
  const up = new THREE.Vector3(0, 1, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const top = new THREE.Vector3(sx * .12, .68, sz * .24), foot = new THREE.Vector3(sx * .2, .12, sz * .42), along = top.clone().sub(foot);
    const leg = mesh(kit.box, wood, (top.x + foot.x) / 2, (top.y + foot.y) / 2, (top.z + foot.z) / 2, .08, along.length(), .08, rock);
    leg.quaternion.setFromUnitVectors(up, along.normalize());
  }
  const ball = new THREE.IcosahedronGeometry(1, 2), smoothly = color => new THREE.MeshLambertMaterial({ color });
  const coat = smoothly(0xf2e8d8), hair = smoothly(0x6a3a24), spots = smoothly(0xc8b8a4);
  mesh(ball, coat, 0, .75, .02, .2, .2, .47, rock);
  mesh(ball, coat, 0, .77, .3, .175, .2, .2, rock); // the chest
  for (const [dx, dy, dz, d] of [[.15, .84, -.24, .035], [.17, .76, -.3, .025], [.13, .9, -.3, .022], [-.15, .84, -.24, .035], [-.17, .76, -.3, .025], [-.13, .9, -.3, .022]]) mesh(ball, spots, dx, dy, dz, d * .5, d, d, rock); // dapples
  const head = addGroup(THREE, rock, 'Horse head', 0, .95, .38);
  mesh(strandGeometry(THREE, [[0, -.14, -.12], [0, .04, -.03], [0, .2, .03], [0, .27, .08]], [.13, .1, .085, .07], { sides: 9 }), coat, 0, 0, 0, 1, 1, 1, head);
  mesh(strandGeometry(THREE, [[0, .29, .03], [0, .27, .13], [0, .2, .25], [0, .18, .3]], [.06, .085, .062, .04], { sides: 9 }), coat, 0, 0, 0, 1, 1, 1, head);
  for (let k = 0; k < 6; k++) { const t = k / 5; mesh(strandGeometry(THREE, [[0, .36 - t * .36, .03 - t * .15], [(k % 2 - .5) * .09, .31 - t * .36, -.03 - t * .15], [(k % 2 - .5) * .14, .23 - t * .34, -.05 - t * .15]], [.03, .032, .004], { sides: 5 }), hair, 0, 0, 0, 1, 1, 1, head); }
  for (const s of [-1, 1]) {
    mesh(ball, dark, s * .074, .285, .12, .012, .02, .018, head);
    mesh(ball, dark, s * .038, .195, .295, .008, .01, .01, head); // nostrils
    mesh(new THREE.ConeGeometry(.026, .085, 5), coat, s * .045, .37, .05, 1, 1, .6, head).rotation.z = -s * .2;
    mesh(kit.box, red, s * .068, .23, .2, .012, .018, .15, head).rotation.x = .5; // the bridle
  }
  mesh(new THREE.TorusGeometry(.068, .011, 4, 12), red, 0, .205, .24, 1, 1, 1, head).rotation.x = -.35;
  mesh(new THREE.CylinderGeometry(.018, .018, .36, 7).rotateZ(Math.PI / 2), wood, 0, .1, .02, 1, 1, 1, head); // the handles
  mesh(new THREE.CylinderGeometry(1, 1, 1, 14, 1, true, -1.25, 2.5).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3a7ac0, side: THREE.DoubleSide }), 0, .755, -.02, .213, .213, .3, rock); // a blanket
  mesh(ball, red, 0, .945, -.03, .13, .045, .13, rock); // the saddle
  mesh(ball, red, 0, .985, -.14, .1, .05, .035, rock);
  mesh(strandGeometry(THREE, [[0, .82, -.44], [0, .8, -.56], [.02, .62, -.62], [-.01, .46, -.58]], [.03, .05, .045, .004], { sides: 6 }), hair, 0, 0, 0, 1, 1, 1, rock); // tail
  const hit = createHitBox(THREE, root, { radius: .75, y: .7, name: 'rocking horse hit area' });
  let w = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { want = hold(t, 0, .8, .2); }, rest() { want = 0; } });
  return {
    id: 'rocking-horse', object: root, hit,
    onTap() { reaction.trigger(); sound('rock'); },
    update(dt) {
      reaction.update(dt);
      w = ease(w, want * calmOf(reducedMotion), dt, 5);
      clock += dt * 4;
      rock.rotation.x = Math.sin(clock) * .22 * w;
      rock.position.y = (1 - Math.cos(rock.rotation.x)) * 1.3;
      head.rotation.x = Math.sin(clock - .6) * .08 * w;
    },
    reset() { reaction.reset(); w = want = 0; },
  };
}

/** The toy shelf on the wall: a little sailing ship, a wooden bird, tops and blocks. Tap the ship: its sails unfurl and it bobs. */
export function createToyShelf({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Toy shelf', x, 0, z, yaw);
  const wood = matte(0x8a5a34), paints = [0xd0503a, 0x3a7ac0, 0xf2c23a, 0x5fae4a].map(matte);
  for (const y of [1.25, 1.85]) { mesh(kit.box, wood, 0, y, 0, 1.6, .06, .32, root); for (const s of [-1, 1]) mesh(kit.box, wood, s * .7, y - .12, .05, .05, .2, .2, root); }
  // Lower shelf: blocks, a top, a wooden bird.
  for (let k = 0; k < 3; k++) mesh(kit.box, paints[k], -.55 + k * .16, 1.36 + (k === 1 ? .14 : 0), 0, .14, .14, .14, root);
  mesh(new THREE.ConeGeometry(.1, .18, 8), paints[3], .05, 1.37, 0, 1, 1, 1, root).rotation.x = Math.PI;
  const bird = addGroup(THREE, root, 'Wooden bird', .45, 1.28, 0);
  mesh(kit.round, paints[1], 0, .12, 0, .1, .09, .14, bird);
  mesh(kit.round, paints[1], 0, .23, .08, .07, .07, .07, bird);
  mesh(new THREE.ConeGeometry(.02, .06, 4).rotateX(Math.PI / 2), paints[2], 0, .23, .16, 1, 1, 1, bird);
  mesh(kit.box, wood, 0, .02, 0, .12, .04, .12, bird);
  // Upper shelf: the toy ship (its own tap target).
  const ship = addGroup(THREE, root, 'Toy ship', -.1, 1.88, 0);
  const hull = new THREE.Shape([[-.35, .12], [-.28, 0], [.28, 0], [.4, .14]].map(([a, b]) => new THREE.Vector2(a, b)));
  mesh(new THREE.ExtrudeGeometry(hull, { depth: .16, bevelEnabled: false }).translate(0, 0, -.08), paints[0], 0, 0, 0, 1, 1, 1, ship);
  mesh(kit.box, wood, 0, .38, 0, .025, .55, .025, ship);
  const sails = [];
  for (const [sy, sw] of [[.36, .32], [.56, .22]]) { const sail = addGroup(THREE, ship, 'Sail', .02, sy + .08, 0); mesh(kit.box, matte(0xf6ecd4), 0, -.08, 0, .01, .16, sw, sail).rotation.y = Math.PI / 2; sails.push(sail); }
  mesh(new THREE.ConeGeometry(.04, .1, 3), paints[1], 0, .7, 0, 1, 1, .2, ship);
  const hit = createHitBox(THREE, ship, { radius: .75, y: .3, name: 'toy ship hit area' });
  let w = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = hold(t, 0, .8, .2); }, rest() { want = 0; } });
  return {
    id: 'toy-ship', object: ship, hit,
    onTap() { reaction.trigger(); sound('sails'); },
    update(dt) {
      reaction.update(dt);
      w = ease(w, want, dt, 6);
      clock += dt * 2.2;
      for (const sail of sails) sail.scale.set(1, .3 + .7 * w, 1 + .25 * w * Math.sin(clock));
      ship.rotation.z = Math.sin(clock) * .08 * w * calmOf(reducedMotion);
      ship.position.y = 1.88 + Math.abs(Math.sin(clock)) * .04 * w;
    },
    reset() { reaction.reset(); w = want = 0; },
  };
}

/** The stone fireplace on the left wall, with a little copper pot and a warm fire. Tap: the flames dance up, sparks fly. */
export function createFireplace({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, z }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Fireplace', x, 0, z, Math.PI / 2); // its front faces +X (into the room)
  const stone = [0xbfae98, 0xa8987f, 0xcdbda6].map(matte), soot = matte(0x2a2420), wood = matte(0x7a4a2a), copper = matte(0xc87a4a);
  for (let row = 0; row < 7; row++) for (const s of [-1, 1]) mesh(kit.box, stone[(row + (s > 0 ? 1 : 0)) % 3], s * .7, .1 + row * .2, .15, .32, .19, .32, root);
  mesh(kit.box, stone[0], 0, 1.42, .15, 1.75, .22, .36, root); // the lintel
  mesh(kit.box, wood, 0, 1.6, .22, 1.95, .08, .44, root); // the mantel shelf
  mesh(kit.box, soot, 0, .65, -.02, 1.1, 1.3, .06, root);
  mesh(kit.box, stone[1], 0, .04, .5, 2, .08, .7, root); // the hearth
  for (const s of [-1, 1]) { const log = mesh(new THREE.CylinderGeometry(.07, .07, .6, 6).rotateZ(Math.PI / 2), wood, 0, .16, .15 + s * .08, 1, 1, 1, root); log.rotation.y = s * .4; }
  mesh(kit.round, copper, .3, .32, .45, .16, .14, .16, root); // a little copper pot on the hearth
  mesh(kit.box, matte(0x6a6a72), .3, .48, .45, .02, .1, .02, root);
  const flameMat = [0xffb03a, 0xff7a2a, 0xffe07a].map(c => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .9, flatShading: true }));
  const flames = [[-.18, .32, .9], [.0, .45, 1.2], [.18, .32, .85], [.06, .25, .7], [-.08, .22, .6]].map(([fx, h, s], k) => {
    const f = mesh(new THREE.ConeGeometry(.12, 1, 5).translate(0, .5, 0), flameMat[k % 3], fx, .18, .15, s, h, s, root);
    f.name = 'Fire flame';
    return { f, h, phase: k * 1.3 };
  });
  for (const [cx, cy, cz] of [[-.75, 1.68, .25], [.7, 1.68, .25]]) mesh(new THREE.CylinderGeometry(.04, .05, .18, 8), matte(0xf6ecd4), cx, cy + .07, cz, 1, 1, 1, root); // candles on the mantel
  const light = new THREE.PointLight(0xff9a4a, 1.6, 6, 1.5);
  light.position.set(0, .7, .8);
  root.add(light);
  const hit = createHitBox(THREE, root, { radius: .9, y: .8, name: 'fireplace hit area' });
  const at = new THREE.Vector3();
  let w = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { want = hold(t, 0, .7, .2); }, rest() { want = 0; } });
  return {
    id: 'fireplace', object: root, hit,
    onTap() { reaction.trigger(); sound('fire'); sparkles?.emit(root.localToWorld(at.set(0, .7, .2)), { amount: 18, spread: .3, speed: 1.4, size: .08, life: 1.4, tint: 0xffb050 }); },
    update(dt) {
      reaction.update(dt);
      w = ease(w, want, dt, 7);
      clock += dt * 6;
      const calm = calmOf(reducedMotion);
      for (const { f, h, phase } of flames) { f.scale.y = h * (1 + w * .8 + Math.sin(clock + phase) * .15 * calm); f.rotation.z = Math.sin(clock * .7 + phase) * .1 * calm; }
      light.intensity = 1.6 + w * 1.4 + Math.sin(clock * 1.3) * .2 * calm;
    },
    reset() { reaction.reset(); w = want = 0; },
  };
}

/** Furniture that only decorates: a small bed, a wood pile, a tool rack, a stool, a candle on the round window sill. */
export function createWorkshopDecor({ THREE, scene, kit }, { bed, woodPile, toolRack, stool }) {
  const { mesh, matte } = kit;
  const group = addGroup(THREE, scene, 'Workshop decor'), join = createJoinery(THREE, group, kit.wood, { name: 'Workshop furniture' });
  const wood = matte(0x9a6a40), dark = matte(0x6e4a2c), pale = matte(0xe8c690), quilt = matte(0xd86a5a), white = matte(0xf6ecd4), steel = matte(0xb8bcc4);
  // Pinocchio's little bed with a patched quilt.
  const b = addGroup(THREE, group, 'Little bed', bed.x, 0, bed.z, bed.yaw ?? 0);
  join.box(0x9a6a40, 0, .3, 0, .9, .14, 1.5, b);
  join.box(0x9a6a40, 0, .5, -.72, .9, .7, .08, b);
  join.box(0x9a6a40, 0, .38, .72, .9, .44, .08, b);
  for (const sx of [-.43, .43]) for (const [sz, h] of [[-.72, .95], [.72, .68]]) join.turned(0x6e4a2c, [[0, 0], [.045, 0], [.035, h * .3], [.045, h * .6], [.032, h - .1], [.055, h - .05], [.03, h], [0, h + .01]], sx, 0, sz, b);
  mesh(kit.box, white, 0, .4, 0, .82, .08, 1.36, b); // the mattress
  mesh(kit.round, quilt, 0, .42, .18, .47, .1, .62, b);
  mesh(kit.box, quilt, 0, .42, .18, .86, .09, 1.06, b);
  [0xf2c23a, 0x5fae4a, 0x3a7ac0, 0xf6ecd4, 0xf08a3a, 0xf2c23a].forEach((c, k) => mesh(kit.box, matte(c), (k % 3 - 1) * .26, .47, -.1 + Math.floor(k / 3) * .42 + (k % 2) * .1, .2, .012, .2, b));
  mesh(kit.round, white, 0, .48, -.5, .33, .09, .17, b); // the pillow
  // A pile of pine logs and planks.
  const p = addGroup(THREE, group, 'Wood pile', woodPile.x, 0, woodPile.z);
  for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(.11, .11, .9, 7).rotateX(Math.PI / 2), k % 2 ? pale : wood, (k % 3 - 1) * .23, .11 + Math.floor(k / 3) * .2, 0, 1, 1, 1, p);
  join.box(0xe8c690, .55, .5, 0, .08, 1, .3, p).rotation.z = -.2;
  // A rack of tools on the back wall.
  const r = addGroup(THREE, group, 'Tool rack', toolRack.x, toolRack.y, toolRack.z);
  join.box(0x6e4a2c, 0, 0, 0, 1.4, .08, .06, r);
  for (let k = 0; k < 5; k++) { join.box(0x9a6a40, -.55 + k * .27, -.18, .06, .04, .3, .04, r); mesh(kit.box, steel, -.55 + k * .27, -.38, .06, .06 - k * .006, .12, .015, r); }
  mesh(kit.box, steel, .3, -.5, .04, .5, .2, .01, r); // a saw hanging below
  // A three-legged stool.
  const s = addGroup(THREE, group, 'Stool', stool.x, 0, stool.z);
  join.turned(0xa87648, [[0, 0], [.19, 0], [.225, .02], [.225, .045], [.2, .06], [.1, .052], [0, .05]], 0, .47, 0, s, 14);
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; join.box(0x6e4a2c, Math.sin(a) * .14, .24, Math.cos(a) * .14, .04, .5, .04, s).rotation.set(Math.cos(a) * .15, 0, -Math.sin(a) * .15); }
  join.build();
  batchStaticMeshes(THREE, group);
  return group;
}

/** The village beyond the yard: plaster houses with tiled roofs and little chimneys, lemon and olive trees (this story's own trees). */
export function createVillage({ THREE, scene, kit }, { center = [0, 0], inner = 15, outer = 26, count = 16, seed = 2, clear = [], night = false } = {}) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Village');
  const walls = [0xf2d08a, 0xf0b070, 0xf6e0b0, 0xe89a6a].map(matte), roofs = [0xc8643c, 0xb85a36, 0xd47048].map(matte), shutter = [0x4f8a5a, 0x3a6ab8].map(matte);
  const roofShape = new THREE.ConeGeometry(.75, .5, 4).rotateY(Math.PI / 4);
  const blocked = (a) => clear.some(([from, to]) => a > from && a < to);
  for (let i = 0; i < count; i++) {
    const a = i / count * TAU + random() * .2;
    if (blocked(Math.atan2(Math.sin(a), Math.cos(a)))) continue;
    const d = inner + random() * (outer - inner), w = 2.2 + random() * 1.6, h = 2 + random() * 2.2, dd = 2 + random() * 1.4;
    const house = addGroup(THREE, group, 'Village house', center[0] + Math.sin(a) * d, 0, center[1] + Math.cos(a) * d, a + Math.PI);
    mesh(kit.box, walls[i % 4], 0, h / 2, 0, w, h, dd, house);
    mesh(roofShape, roofs[i % 3], 0, h + .25 * w / 1.5, 0, w * .98, w / 1.5, dd * .98, house);
    const pane = night ? new THREE.MeshBasicMaterial({ color: 0xffd27a }) : matte(0x3a2a20); // lit windows at night
    for (const s of [-1, 1]) { mesh(kit.box, pane, s * w * .25, h * .6, dd / 2 + .01, .36, .44, .02, house); mesh(kit.box, shutter[i % 2], s * w * .25 + .26, h * .6, dd / 2 + .02, .14, .44, .02, house); }
    if (random() > .4) mesh(kit.box, walls[(i + 1) % 4], w * .25, h + .5 * w / 1.5, -dd * .2, .3, .6, .3, house);
  }
  // Lemon trees (round, glossy, with yellow lemons) and silvery olive trees.
  const trunk = matte(0x7a5a3a), lemonLeaf = matte(0x3f8a3a), lemon = matte(0xf6d83a), olive = [0x8aa87a, 0x9ab88a].map(matte);
  for (let i = 0; i < 18; i++) {
    const a = random() * TAU, d = inner - 3 + random() * (outer - inner + 2);
    if (blocked(Math.atan2(Math.sin(a), Math.cos(a)))) continue;
    const tx = center[0] + Math.sin(a) * d, tz = center[1] + Math.cos(a) * d;
    if (i % 2) {
      mesh(new THREE.CylinderGeometry(.1, .14, 1, 6).translate(0, .5, 0), trunk, tx, 0, tz, 1, 1, 1, group);
      mesh(kit.round, lemonLeaf, tx, 1.4, tz, .75, .7, .75, group);
      for (let k = 0; k < 5; k++) { const b = k / 5 * TAU; mesh(kit.facet, lemon, tx + Math.sin(b) * .66, 1.3 + (k % 2) * .25, tz + Math.cos(b) * .66, .09, .11, .09, group); }
    } else {
      const twist = mesh(new THREE.CylinderGeometry(.1, .18, 1.2, 6).translate(0, .6, 0), trunk, tx, 0, tz, 1, 1, 1, group);
      twist.rotation.z = .2;
      for (let k = 0; k < 3; k++) mesh(kit.facet, olive[k % 2], tx + (k - 1) * .45, 1.4 + (k % 2) * .25, tz + (k % 2 ? .2 : -.2), .7, .45, .6, group);
    }
  }
  batchStaticMeshes(THREE, group);
  return group;
}

/**
 * More of Geppetto's craft round the room (decoration, batched): a paint table under
 * the side window with pots, brushes and a geranium on the sill, a sawhorse with a
 * plank, a barrel and a broom, a rag rug, framed pictures, a hanging lantern and
 * herbs on the beam, spare puppet parts on the bench, toys on the floor, wall
 * shelves with jars and a stack of planks.
 */
export function createWorkshopDetails({ THREE, scene, kit }, spots) {
  const { mesh, matte } = kit;
  const group = addGroup(THREE, scene, 'Workshop details'), join = createJoinery(THREE, group, kit.wood, { name: 'Workshop craft' });
  const wood = matte(0x9a6a40), dark = matte(0x6e4a2c), pale = matte(0xe8c690), white = matte(0xf6ecd4), iron = matte(0x5a5a62);
  const paints = [0xd0503a, 0x3a7ac0, 0xf2c23a, 0x5fae4a, 0xf08a3a].map(matte);
  // Paint table under the side window: pots, a jar of brushes, a little painted bird drying.
  const t = addGroup(THREE, group, 'Paint table', spots.paintTable.x, 0, spots.paintTable.z, -Math.PI / 2);
  join.box(0x9a6a40, 0, .78, 0, 1.1, .08, .55, t);
  for (const [lx, lz] of [[-.48, -.22], [.48, -.22], [-.48, .22], [.48, .22]]) join.box(0x6e4a2c, lx, .38, lz, .06, .76, .06, t);
  paints.forEach((p, k) => { mesh(new THREE.CylinderGeometry(.06, .06, .1, 8), white, -.4 + k * .16, .87, -.12, 1, 1, 1, t); mesh(new THREE.CylinderGeometry(.05, .05, .02, 8), p, -.4 + k * .16, .925, -.12, 1, 1, 1, t); });
  mesh(new THREE.CylinderGeometry(.06, .05, .16, 8), matte(0x8ac0d0), .35, .9, .14, 1, 1, 1, t);
  for (let k = 0; k < 4; k++) { const brush = join.box(0x9a6a40, .35 + (k - 1.5) * .025, 1.04, .14, .015, .22, .015, t); brush.rotation.z = (k - 1.5) * .15; mesh(kit.box, paints[k], .35 + (k - 1.5) * .04, 1.15, .14, .025, .04, .025, t); }
  mesh(kit.round, paints[1], -.05, .9, .14, .08, .07, .1, t);
  mesh(kit.box, matte(0xd8c8a8), -.2, .83, .15, .3, .01, .2, t); // a sketch of a puppet on paper
  // A geranium in a terracotta pot on the side window sill.
  const g = addGroup(THREE, group, 'Geranium', spots.geranium.x, spots.geranium.y, spots.geranium.z);
  mesh(new THREE.CylinderGeometry(.12, .09, .18, 8), matte(0xc8643c), 0, .09, 0, 1, 1, 1, g);
  mesh(kit.round, matte(0x4f8a3a), 0, .26, 0, .16, .12, .16, g);
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; mesh(kit.facet, matte(0xe8404a), Math.sin(a) * .1, .34, Math.cos(a) * .1, .05, .05, .05, g); }
  // A sawhorse with a plank across it, and a stack of planks against the wall.
  const s = addGroup(THREE, group, 'Sawhorse', spots.sawhorse.x, 0, spots.sawhorse.z, spots.sawhorse.yaw ?? 0);
  join.box(0x9a6a40, 0, .55, 0, .9, .08, .1, s);
  for (const sx of [-.35, .35]) for (const sz of [-1, 1]) { const leg = join.box(0x6e4a2c, sx, .28, sz * .1, .05, .58, .05, s); leg.rotation.x = sz * .3; }
  join.box(0xe8c690, .05, .63, 0, 1.4, .05, .26, s).rotation.y = .15;
  const planks = addGroup(THREE, group, 'Planks', spots.planks.x, 0, spots.planks.z);
  for (let k = 0; k < 4; k++) { const p = join.box(k % 2 ? 0xe8c690 : 0x9a6a40, k * .07, .9, 0, .04, 1.8, .25 - k * .02, planks); p.rotation.z = -.18 + k * .02; }
  // A barrel and a broom in the corner.
  const b = addGroup(THREE, group, 'Barrel', spots.barrel.x, 0, spots.barrel.z);
  join.turned(0x9a6a40, [[0, 0], [.25, 0], [.29, .18], [.305, .35], [.29, .52], [.25, .7], [0, .7]], 0, 0, 0, b, 12);
  for (const y of [.14, .56]) mesh(new THREE.CylinderGeometry(.298, .298, .045, 12), iron, 0, y, 0, 1, 1, 1, b);
  mesh(new THREE.CylinderGeometry(.215, .215, .02, 12), dark, 0, .7, 0, 1, 1, 1, b);
  b.scale.y = spots.barrel.h ?? 1; // lower where someone sits on it (scene 2)
  const broom = addGroup(THREE, group, 'Broom', spots.broom.x, 0, spots.broom.z);
  broom.rotation.z = .15;
  join.box(0x9a6a40, 0, .75, 0, .04, 1.5, .04, broom);
  mesh(new THREE.ConeGeometry(.16, .35, 6), matte(0xd8b860), 0, .17, 0, 1, 1, .5, broom);
  // A round rag rug.
  mesh(new THREE.CylinderGeometry(1, 1, .02, 18), matte(0xc85a4a), spots.rug.x, .11, spots.rug.z, 1, 1, .7, group);
  mesh(new THREE.CylinderGeometry(.7, .7, .022, 18), matte(0xf2c23a), spots.rug.x, .112, spots.rug.z, 1, 1, .7, group);
  mesh(new THREE.CylinderGeometry(.38, .38, .024, 18), matte(0x3a7ac0), spots.rug.x, .114, spots.rug.z, 1, 1, .7, group);
  // Framed pictures: a ship, the hills and a sun.
  for (const pic of spots.pictures) {
    const f = addGroup(THREE, group, 'Picture', pic.x, pic.y, pic.z, pic.yaw ?? 0);
    join.box(0x6e4a2c, 0, 0, 0, pic.w + .1, pic.h + .1, .04, f);
    mesh(kit.box, matte(pic.sky), 0, 0, .025, pic.w, pic.h, .01, f);
    mesh(kit.box, matte(0x6aae5a), 0, -pic.h * .3, .03, pic.w, pic.h * .35, .01, f);
    mesh(kit.facet, paints[2], pic.w * .25, pic.h * .2, .035, .08, .08, .01, f);
  }
  // Two wall shelves with jars of nails and glue pots.
  for (const sh of spots.shelves) {
    const f = addGroup(THREE, group, 'Wall shelf', sh.x, sh.y, sh.z, sh.yaw ?? 0);
    join.box(0x9a6a40, 0, 0, .12, 1, .05, .26, f);
    for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(.06, .06, .16 + (k % 2) * .06, 8), k % 2 ? matte(0x8ac0d0) : paints[(k + 2) % 5], -.35 + k * .23, .1 + (k % 2) * .03, .12, 1, 1, 1, f);
  }
  // A hanging lantern and a bundle of dried herbs on the tie beam.
  const l = addGroup(THREE, group, 'Lantern', spots.lantern.x, spots.lantern.y, spots.lantern.z);
  mesh(kit.box, iron, 0, .3, 0, .02, .4, .02, l);
  mesh(kit.box, iron, 0, .08, 0, .2, .04, .2, l);
  mesh(kit.box, new THREE.MeshLambertMaterial({ color: 0xffd890, emissive: 0xffb050, emissiveIntensity: .8, flatShading: true }), 0, -.08, 0, .16, .26, .16, l);
  mesh(new THREE.ConeGeometry(.15, .12, 4).rotateY(Math.PI / 4), iron, 0, .14, 0, 1, 1, 1, l);
  for (let k = 0; k < 3; k++) { const h = addGroup(THREE, group, 'Herbs', spots.herbs.x + k * .25, spots.herbs.y, spots.herbs.z); mesh(kit.box, matte(0xb89a6a), 0, -.05, 0, .01, .1, .01, h); mesh(new THREE.ConeGeometry(.07, .3, 5), matte(k % 2 ? 0x8a9a5a : 0x6a8a4a), 0, -.25, 0, 1, 1, 1, h).rotation.x = Math.PI; }
  // Spare puppet parts on the bench: a carved head and two little arms.
  const parts = addGroup(THREE, group, 'Puppet parts', spots.parts.x, spots.parts.y, spots.parts.z);
  mesh(kit.round, pale, 0, .11, 0, .11, .12, .11, parts);
  join.box(0xe8c690, 0, .1, .11, .02, .02, .06, parts);
  for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(.025, .025, .28, 6).rotateZ(Math.PI / 2), pale, sx * .1 + .25, .03, .12 * sx, 1, 1, 1, parts);
  // Toys on the floor: a ball and a little wooden train.
  mesh(kit.round, paints[0], spots.toys.x, .22, spots.toys.z, .12, .12, .12, group);
  for (let k = 0; k < 3; k++) {
    const car = addGroup(THREE, group, 'Toy train', spots.toys.x + .3 + k * .26, 0, spots.toys.z + .25);
    mesh(kit.box, paints[k + 1], 0, .2, 0, .22, .14, .14, car);
    for (const wx of [-.07, .07]) for (const wz of [-.08, .08]) mesh(new THREE.CylinderGeometry(.04, .04, .02, 8).rotateX(Math.PI / 2), dark, wx, .14, wz, 1, 1, 1, car);
    if (!k) join.box(0x6e4a2c, .06, .32, 0, .05, .1, .05, car);
  }
  join.build();
  batchStaticMeshes(THREE, group);
  return group;
}

/** Marionettes hanging from a rail on the wall (Geppetto's earlier work). Tap: they dance on their strings. */
export function createMarionettes({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, y, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Marionettes', x, y, z, yaw);
  mesh(kit.box, matte(0x6e4a2c), 0, 0, .1, 1.3, .06, .08, root);
  const looks = [[0xd0503a, 0xf6ecd4], [0x3a7ac0, 0xf2c23a], [0x5fae4a, 0xf08a3a]];
  const ball = new THREE.IcosahedronGeometry(1, 1), limb = new THREE.CapsuleGeometry(1, 1, 2, 6);
  const puppets = looks.map(([cloth, hat], k) => {
    const pivot = addGroup(THREE, root, 'Marionette', -.42 + k * .42, 0, .14);
    // A wooden cross with three strings, a round head with a painted face, a jacket and a hat.
    for (const [w, d] of [[.26, .025], [.025, .16]]) mesh(kit.box, matte(0x9a6a40), 0, -.03, 0, w, .02, d, pivot);
    for (const sx of [-.11, 0, .11]) mesh(kit.box, matte(0xe8e0d0), sx, sx ? -.28 : -.2, 0, .005, sx ? .5 : .32, .005, pivot);
    const body = addGroup(THREE, pivot, 'Marionette body', 0, -.45, 0), pine = matte(0xe8c48e), ink = matte(0x2a2020), dress = matte(cloth);
    mesh(ball, pine, 0, 0, 0, .085, .088, .08, body);
    mesh(ball, matte(0xe07a5a), 0, -.012, .082, .017, .016, .02, body); // a round red nose
    for (const sx of [-1, 1]) { mesh(ball, ink, sx * .032, .018, .073, .011, .014, .008, body); mesh(ball, matte(0xf0a088), sx * .05, -.025, .062, .017, .012, .01, body); }
    mesh(new THREE.TorusGeometry(.026, .005, 4, 8, Math.PI), ink, 0, -.03, .076, 1, 1, 1, body).rotation.z = Math.PI;
    if (k === 1) { mesh(new THREE.CylinderGeometry(.06, .065, .07, 10), matte(hat), 0, .1, 0, 1, 1, 1, body); mesh(new THREE.CylinderGeometry(.1, .1, .012, 12), matte(hat), 0, .065, 0, 1, 1, 1, body); }
    else { mesh(new THREE.ConeGeometry(.075, .17, 9), matte(hat), 0, .13, 0, 1, 1, 1, body); mesh(ball, dress, 0, .22, 0, .022, .022, .022, body); }
    mesh(new THREE.CylinderGeometry(.055, k === 2 ? .12 : .085, .22, 9), dress, 0, -.18, 0, 1, 1, .8, body);
    mesh(new THREE.TorusGeometry(.05, .018, 4, 10).rotateX(Math.PI / 2), matte(0xfff6e6), 0, -.08, 0, 1, 1, .9, body); // a ruff
    for (const h of [-.14, -.2]) mesh(ball, matte(hat), 0, h, .07, .011, .011, .008, body);
    const limbs = [-1, 1].map(s => { const arm = addGroup(THREE, body, 'Marionette arm', s * .07, -.1, 0); mesh(limb, dress, 0, -.07, 0, .022, .075, .022, arm); mesh(ball, pine, 0, -.16, 0, .024, .026, .024, arm); return arm; });
    const legs = [-1, 1].map(s => { const leg = addGroup(THREE, body, 'Marionette leg', s * .04, -.27, 0); mesh(limb, matte(0xf0e4cc), 0, -.07, 0, .022, .075, .022, leg); mesh(ball, matte(0x6a4a3a), 0, -.16, .018, .03, .022, .046, leg); return leg; });
    return { pivot, body, limbs, legs, phase: k * 1.1 };
  });
  const hit = createHitBox(THREE, root, { radius: .75, y: -.4, name: 'marionettes hit area' });
  let w = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = hold(t, 0, .8, .2); }, rest() { want = 0; } });
  return {
    id: 'marionettes', object: root, hit,
    onTap() { reaction.trigger(); sound('clack'); },
    update(dt) {
      reaction.update(dt);
      w = ease(w, want * calmOf(reducedMotion), dt, 6);
      clock += dt * 5;
      for (const p of puppets) {
        const beat = Math.sin(clock + p.phase);
        p.pivot.rotation.z = Math.sin(clock * .3 + p.phase) * .04 + beat * .12 * w;
        p.body.position.y = -.45 + Math.abs(beat) * .06 * w;
        p.limbs.forEach((arm, k) => { arm.rotation.z = (k ? 1 : -1) * (.1 + (1 + beat) * .6 * w); });
        p.legs.forEach((leg, k) => { leg.rotation.x = (k ? beat : -beat) * .5 * w; });
      }
    },
    reset() { reaction.reset(); w = want = 0; },
  };
}

/** Geppetto's only coat on a peg (he sells it for a school book in scene 3). Tap: it swings, a button glints. */
export function createCoatPeg({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, y, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Coat peg', x, y, z, yaw);
  mesh(kit.box, matte(0x6e4a2c), 0, 0, .04, .5, .08, .06, root);
  mesh(kit.box, matte(0x6e4a2c), 0, 0, .12, .04, .04, .14, root);
  const coat = addGroup(THREE, root, 'Coat', 0, 0, .16);
  const brown = matte(0x7a5a3a);
  const wool = new THREE.MeshLambertMaterial({ color: 0x7a5a3a, side: THREE.DoubleSide }), worn = new THREE.MeshLambertMaterial({ color: 0x5a3a24 });
  void brown;
  // A heavy old coat: sloping shoulders, a flared skirt with an open front, hanging sleeves.
  mesh(shellGeometry(THREE, [[-1.02, .33, .15], [-.8, .3, .13], [-.5, .25, .1], [-.25, .255, .1], [-.1, .2, .085], [-.03, .09, .06]], { from: .1, to: TAU - .1, segments: 18 }), wool, 0, 0, 0, 1, 1, 1, coat);
  for (const s of [-1, 1]) {
    mesh(strandGeometry(THREE, [[s * .16, -.1, 0], [s * .27, -.19, .01], [s * .325, -.45, .03], [s * .335, -.7, .05], [s * .335, -.78, .055]], [.06, .085, .078, .074, .07], { sides: 8, flat: .8 }), wool, 0, 0, 0, 1, 1, 1, coat);
    mesh(strandGeometry(THREE, [[s * .335, -.71, .05], [s * .336, -.79, .056]], [.083, .083], { sides: 8, flat: .8 }), worn, 0, 0, 0, 1, 1, 1, coat); // cuffs
    mesh(strandGeometry(THREE, [[s * .03, -.03, .07], [s * .085, -.13, .098], [s * .05, -.3, .112]], [.03, .05, .006], { sides: 6, flat: .3 }), worn, 0, 0, 0, 1, 1, 1, coat); // lapels
  }
  for (let k = 0; k < 4; k++) mesh(kit.facet, matte(0xd8a840), .045, -.33 - k * .15, .112 + k * .012, .022, .022, .014, coat);
  mesh(kit.box, matte(0x9a7a4a), -.16, -.72, .125, .15, .13, .012, coat).rotation.y = -.35; // a patched pocket
  const hit = createHitBox(THREE, root, { radius: .75, y: -.5, name: 'coat hit area' });
  let w = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { want = hold(t, 0, .7, .25); }, rest() { want = 0; } });
  return {
    id: 'coat', object: root, hit, cloth: coat,
    onTap() { reaction.trigger(); sound('swish'); },
    update(dt) {
      reaction.update(dt);
      w = ease(w, want * calmOf(reducedMotion), dt, 6);
      clock += dt * 3.2;
      coat.rotation.z = Math.sin(clock) * .18 * w;
      coat.rotation.x = -Math.abs(Math.sin(clock)) * .1 * w;
    },
    reset() { reaction.reset(); w = want = 0; },
  };
}

/** A big round moon with a gentle sleepy face (the smile widens when the window is tapped). */
export function createMoon(THREE, scene, { x, y, z, radius = 2.2 }) {
  const root = addGroup(THREE, scene, 'Moon', x, y, z);
  root.lookAt(0, 2, 0);
  const pale = new THREE.MeshBasicMaterial({ color: 0xfff6d8, fog: false }), shade = new THREE.MeshBasicMaterial({ color: 0xe8dcb4, fog: false });
  root.add(Object.assign(new THREE.Mesh(new THREE.CircleGeometry(radius, 28), pale), { name: 'Moon disc' }));
  for (const [cx, cy, r] of [[-.8, .9, .35], [.9, -.6, .45], [.2, 1.3, .2]]) { const crater = new THREE.Mesh(new THREE.CircleGeometry(r, 12), shade); crater.position.set(cx, cy, .01); root.add(crater); }
  const face = new THREE.MeshBasicMaterial({ color: 0x8a7a5a, fog: false });
  for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.TorusGeometry(.28, .06, 4, 10, Math.PI), face); eye.position.set(s * .7, .3, .02); eye.rotation.z = Math.PI; root.add(eye); }
  const smile = addGroup(THREE, root, 'Moon smile', 0, -.5, .02);
  smile.add(new THREE.Mesh(new THREE.TorusGeometry(.6, .07, 4, 14, Math.PI), face));
  smile.children[0].rotation.z = Math.PI;
  const hit = new THREE.Mesh(new THREE.CircleGeometry(radius * 1.1, 10), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'moon hit area';
  root.add(hit);
  return { root, smile, hit };
}

/** Small twinkly stars spread over the night sky dome (one instanced mesh, not tappable). */
export function createStarrySky(THREE, scene, { count = 120, seed = 4, radius = 70 } = {}) {
  const random = seededRandom(seed), matrix = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.18, 0), new THREE.MeshBasicMaterial({ color: 0xfff6d0, fog: false }), count);
  stars.name = 'Stars';
  stars.raycast = () => {};
  for (let i = 0; i < count; i++) {
    const a = random() * TAU, up = .15 + random() * .8;
    p.set(Math.sin(a) * Math.cos(up) * radius, Math.sin(up) * radius * .6 + 4, Math.cos(a) * Math.cos(up) * radius);
    s.setScalar(.6 + random() * 1.4);
    stars.setMatrixAt(i, matrix.compose(p, q, s));
  }
  scene.add(stars);
  return stars;
}

/** A candle in a brass holder. Tap: its flame grows into the shape of a heart, then shrinks back. */
export function createCandle({ THREE, scene, kit, sound = () => {}, sparkles, reducedMotion }, { x, y = 0, z }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Candle', x, y, z);
  void matte;
  addPainted(THREE, root, 'Candle stick', [
    { geometry: turnedGeometry(THREE, [[0, .0], [.2, .0], [.215, .03], [.2, .045], [.1, .03], [.085, .06], [.08, .09], [0, .09]], 18), color: 0xf0c860, low: 0xa87828 }, { geometry: new THREE.TorusGeometry(.05, .014, 6, 14), color: 0xd8a840, at: [.22, .07, 0] },
    { geometry: turnedGeometry(THREE, [[.072, .07], [.066, .2], [.062, .34], [.05, .365], [.015, .355], [0, .35]], 14), color: 0xfff6dc, low: 0xe8d4a8 },
    ...[[.3, .15, .016], [1.7, .22, .013], [3.1, .1, .018], [4.6, .18, .014]].map(([a, drop, r]) => ({ geometry: new THREE.CapsuleGeometry(r, drop, 3, 6), color: 0xfff8e4, low: 0xecd8b0, at: [Math.sin(a) * .062, .34 - drop / 2, Math.cos(a) * .062] })), // wax runs down
    { geometry: new THREE.CylinderGeometry(.005, .006, .05, 4), color: 0x3a2a20, at: [0, .375, 0] },
  ], { double: true });
  const flame = addGroup(THREE, root, 'Flame', 0, .385, 0);
  addPainted(THREE, flame, 'Flame shape', [{ geometry: turnedGeometry(THREE, [[0, 0], [.028, .02], [.036, .05], [.024, .1], [.008, .15], [0, .17]], 10), color: 0xff9a30, low: 0xffe890 }, { geometry: turnedGeometry(THREE, [[0, .01], [.02, .03], [.014, .07], [0, .1]], 8), color: 0xfff6c8, at: [0, .004, .012] }], { lit: false });
  const halo = createHalo(THREE, root, { color: 0xffb860, size: 1.3, opacity: .5, position: [0, .47, 0] });
  const heart = addGroup(THREE, root, 'Heart flame', 0, .52, 0);
  const love = new THREE.MeshLambertMaterial({ color: 0xff7a7a, emissive: 0xff5050, emissiveIntensity: .9, flatShading: true });
  for (const s of [-1, 1]) mesh(new THREE.IcosahedronGeometry(.09, 1), love, s * .07, .05, 0, 1, 1, .5, heart);
  mesh(new THREE.ConeGeometry(.12, .2, 4), love, 0, -.07, 0, 1, 1, .4, heart).rotation.set(Math.PI, 0, 0);
  heart.scale.setScalar(.01);
  heart.visible = false;
  const light = new THREE.PointLight(0xffb060, 1.2, 4, 1.6);
  light.position.set(0, .5, 0);
  root.add(light);
  const hit = createHitBox(THREE, root, { radius: .72, y: .35, name: 'candle hit area' });
  const at = new THREE.Vector3();
  let w = 0, want = 0, clock = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { want = hold(t, .05, .78, .2); }, rest() { want = 0; } });
  return {
    id: 'candle', object: root, hit,
    onTap() { reaction.trigger(); sound('heart'); sparkles?.emit(root.localToWorld(at.set(0, .55, 0)), { amount: 10, spread: .15, speed: .5, size: .06, life: 1.4, tint: 0xff9a9a }); },
    update(dt) {
      reaction.update(dt);
      w = ease(w, want, dt, 6);
      clock += dt * 7;
      flame.scale.set(1, 1 + Math.sin(clock) * .12 * calmOf(reducedMotion), 1);
      flame.visible = w < .6;
      heart.visible = w > .05;
      heart.scale.setScalar(Math.max(.01, w * 1.4));
      heart.position.y = .52 + Math.sin(clock * .3) * .03 * w;
      light.intensity = 1.2 + w * 1.2 + Math.sin(clock * .9) * Math.sin(clock * .37) * .12;
      halo.scale.setScalar(1.3 + w * .5 + Math.sin(clock * .6) * .04);
    },
    reset() { reaction.reset(); w = want = 0; },
  };
}
