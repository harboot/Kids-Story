import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';

// The rocky shore near the village at night (scene 7): a striped lighthouse with a
// turning beam, fishing boats at their moorings, the old fisherman's boat, a big
// friendly crab, waves that roll in and break, and boulders, nets, lantern posts,
// shells and beach grass. All original designs.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * The lighthouse on its rocky islet: red and white bands, a gallery with a rail, a
 * glowing lamp room and two soft light beams that turn slowly. Tap: the beams swing
 * round to shine on Big Blue (`aim` [x, z]) and brighten, then turn on again.
 */
export function createLighthouse({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, aim }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Lighthouse', x, 0, z);
  const stone = matte(0x6a6a7a);
  for (const [rx, rz, s] of [[0, 0, 3.2], [1.8, 1, 1.6], [-1.6, 1.2, 1.4], [.6, -1.8, 1.5]]) mesh(kit.round, stone, rx, -.4, rz, s, s * .55, s, root);
  const bands = [matte(0xf6f0e6), matte(0xd8403a)];
  for (let k = 0; k < 6; k++) mesh(new THREE.CylinderGeometry(1.05 - (k + 1) * .07, 1.05 - k * .07, 1.1, 12), bands[k % 2], 0, .9 + k * 1.1, 0, 1, 1, 1, root);
  for (let k = 0; k < 3; k++) mesh(kit.box, new THREE.MeshBasicMaterial({ color: 0xffd890 }), 0, 1.8 + k * 1.8, .86 - k * .12, .2, .3, .05, root); // little lit windows
  mesh(new THREE.CylinderGeometry(1, 1, .14, 14), matte(0x2a2a3a), 0, 7.45, 0, 1, 1, 1, root);
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; mesh(new THREE.CylinderGeometry(.03, .03, .45, 4), matte(0x2a2a3a), Math.sin(a) * .95, 7.7, Math.cos(a) * .95, 1, 1, 1, root); }
  mesh(new THREE.TorusGeometry(.95, .03, 4, 20).rotateX(Math.PI / 2), matte(0x2a2a3a), 0, 7.92, 0, 1, 1, 1, root);
  const lampMaterial = new THREE.MeshBasicMaterial({ color: 0xfff0b0 });
  const lamp = mesh(new THREE.CylinderGeometry(.55, .55, .9, 10), lampMaterial, 0, 8, 0, 1, 1, 1, root);
  lamp.name = 'Lighthouse lamp';
  mesh(new THREE.ConeGeometry(.8, .8, 10), matte(0xd8403a), 0, 8.85, 0, 1, 1, 1, root);
  mesh(kit.round, matte(0x2a2a3a), 0, 9.3, 0, .12, .12, .12, root);
  // The beams: two long soft cones from the lamp, on a turning pivot.
  const pivot = addGroup(THREE, root, 'Lighthouse beams', 0, 8, 0);
  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending });
  const beamGeometry = new THREE.ConeGeometry(2.2, 24, 14, 1, true).translate(0, -12, 0).rotateX(-Math.PI / 2 - .06); // pointing along +z, a little down
  for (const s of [0, Math.PI]) { const beam = new THREE.Mesh(beamGeometry, beamMaterial); beam.name = 'Light beam'; beam.rotation.y = s; beam.raycast = () => {}; pivot.add(beam); }
  const light = new THREE.PointLight(0xffe0a0, 2, 10, 1.4);
  light.position.set(0, 8, 0);
  root.add(light);
  const hit = createHitBox(THREE, root, { radius: 1.6, y: 5, name: 'lighthouse hit area' });
  hit.scale.set(1, 2.6, 1);
  const toAim = Math.atan2(aim[0] - x, aim[1] - z);
  let angle = 0, focus = 0, focusFor = 0;
  return {
    id: 'lighthouse', object: root, hit,
    onTap() { focusFor = 2.4; sound('lighthouse'); },
    update(dt) {
      const calm = reducedMotion?.() ? .4 : 1;
      focusFor = Math.max(0, focusFor - dt);
      focus = ease(focus, focusFor > 0 ? 1 : 0, dt, 4, 2);
      if (focusFor > 0) angle += Math.max(-dt * 1.4, Math.min(dt * 1.4, wrap(toAim - angle) * Math.min(1, dt * 3)));
      else angle += dt * .5 * calm;
      angle = wrap(angle);
      pivot.rotation.y = angle;
      beamMaterial.opacity = .14 + focus * .14;
      lamp.scale.setScalar(1 + focus * .15);
    },
    reset() { angle = focus = focusFor = 0; },
  };
}

/** A little fishing boat (decoration or the fisherman's): a wooden hull, benches, a short mast. */
export function buildBoat(THREE, kit, parent, color, { mast = true } = {}) {
  const { mesh, matte } = kit;
  const wood = matte(color), dark = matte(0x6a4a30), rim = matte(0xf6ecd8);
  mesh(new THREE.CylinderGeometry(.8, .55, .55, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), wood, 0, .1, 0, 1, 1, 2.2, parent);
  mesh(kit.box, rim, 0, .38, .9, 1.6, .08, .1, parent);
  mesh(kit.box, rim, 0, .38, -.9, 1.6, .08, .1, parent);
  for (const s of [-1, 1]) mesh(kit.box, rim, s * .78, .38, 0, .08, .08, 1.9, parent);
  mesh(kit.box, dark, 0, .3, .3, 1.4, .06, .3, parent);
  mesh(kit.box, dark, 0, .3, -.45, 1.4, .06, .3, parent);
  if (mast) { mesh(new THREE.CylinderGeometry(.04, .05, 2.2, 5), dark, 0, 1.3, .55, 1, 1, 1, parent); mesh(kit.box, matte(0xf6ecd8), 0, 1.5, .25, .04, 1.2, .55, parent); }
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.03, .03, 1.4, 4), dark, s * .7, .45, -.1, 1, 1, 1, parent).rotation.set(1.3, 0, s * .3); // oars
}

/** Fishing boats at their moorings, rocking on the swell (decoration). */
export function createMooredBoats({ THREE, scene, kit, reducedMotion }, spots) {
  const { mesh, matte } = kit;
  const colors = [0x3a6ab8, 0xe8a040, 0x4f8a5a, 0xd8603a];
  const boats = spots.map(({ x, z, yaw }, k) => {
    const root = addGroup(THREE, scene, 'Moored boat', x, -.3, z, yaw);
    buildBoat(THREE, kit, root, colors[k % colors.length], { mast: k % 2 === 0 });
    mesh(new THREE.CylinderGeometry(.08, .1, 1.6, 5), matte(0x6a4a30), x + Math.sin(yaw) * 1.6, 0, z + Math.cos(yaw) * 1.6, 1, 1, 1, scene); // the mooring post
    return { root, k };
  });
  let clock = 0;
  return {
    update(dt) { clock += dt * (reducedMotion?.() ? .4 : 1); for (const { root, k } of boats) { root.position.y = -.3 + Math.sin(clock * 1.1 + k) * .06; root.rotation.z = Math.sin(clock * .9 + k * 2) * .05; } },
    reset() { clock = 0; },
  };
}

/** The old fisherman's boat on the water (a group his figure stands in); it rocks gently. */
export function createFishermanBoat({ THREE, scene, kit, reducedMotion }, { x, z, yaw = 0 }) {
  const root = addGroup(THREE, scene, "Fisherman's boat", x, -.3, z, yaw);
  buildBoat(THREE, kit, root, 0x8a3a3a, { mast: false });
  const lantern = kit.mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xffc870 }), .6, .62, -.8, .12, .16, .12, root);
  lantern.name = 'Boat lantern';
  let clock = 0;
  return {
    root,
    update(dt) { clock += dt * (reducedMotion?.() ? .4 : 1); root.position.y = -.3 + Math.sin(clock * 1.2) * .05; root.rotation.z = Math.sin(clock * .8) * .04; },
    reset() { clock = 0; },
  };
}

/**
 * A big friendly crab on the sand: a round orange shell, eyes on stalks, six legs
 * and two big claws. Tap: it scuttles sideways and back, waving its claws, or it
 * snaps its claws "click-click" with its eyes popping up.
 */
export function createCrab({ THREE, scene, kit, sound = () => {}, reducedMotion }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Crab', x, 0, z, yaw);
  const body = addGroup(THREE, root, 'Crab body', 0, .35, 0);
  const shell = matte(0xe8603a), pale = matte(0xf6c08a), white = matte(0xffffff), black = matte(0x1e1e1e);
  mesh(kit.round, shell, 0, 0, 0, .55, .26, .42, body);
  mesh(kit.round, pale, 0, -.1, .05, .45, .14, .34, body);
  const eyes = [-1, 1].map(s => {
    const stalk = addGroup(THREE, body, 'Crab eye', s * .16, .15, .3);
    mesh(new THREE.CylinderGeometry(.03, .03, .25, 5), shell, 0, .12, 0, 1, 1, 1, stalk);
    mesh(kit.round, white, 0, .27, 0, .09, .09, .09, stalk);
    mesh(kit.round, black, 0, .28, .06, .05, .05, .04, stalk);
    return stalk;
  });
  mesh(new THREE.TorusGeometry(.08, .015, 4, 8, Math.PI), black, 0, .02, .4, 1, 1, 1, body).rotation.z = Math.PI; // a smile
  const legs = [];
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const leg = addGroup(THREE, body, 'Crab leg', s * .45, -.05, .15 - k * .18, 0);
    mesh(new THREE.CylinderGeometry(.035, .03, .45, 4).translate(0, -.2, 0), shell, 0, 0, 0, 1, 1, 1, leg).rotation.z = s * 1.0;
    legs.push({ leg, s, k });
  }
  const claws = [-1, 1].map(s => {
    const arm = addGroup(THREE, body, 'Crab claw', s * .42, .05, .3);
    mesh(new THREE.CylinderGeometry(.05, .06, .35, 5).translate(0, .17, 0), shell, 0, 0, 0, 1, 1, 1, arm).rotation.set(.6, 0, -s * .5);
    const pincer = addGroup(THREE, arm, 'Pincer', s * .16, .3, .2);
    mesh(kit.round, shell, 0, 0, 0, .16, .13, .12, pincer);
    const top = addGroup(THREE, pincer, 'Pincer top', 0, .06, .05);
    mesh(new THREE.ConeGeometry(.06, .22, 4).rotateX(Math.PI / 2), shell, 0, 0, .12, 1, 1, 1, top);
    mesh(new THREE.ConeGeometry(.05, .18, 4).rotateX(Math.PI / 2), pale, 0, -.08, .12, 1, 1, 1, pincer);
    return { arm, top, s };
  });
  const hit = createHitBox(THREE, root, { radius: .8, y: .4, name: 'Crab hit area' });
  let clock = x, walk = 0, w = { scuttle: 0, snap: 0 }, want = { ...w }, side = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, v) { want = { scuttle: v ? 0 : hold(t, 0, .9), snap: v ? hold(t, 0, .8) : 0 }; side = v ? 0 : Math.sin(TAU * smooth(t / .9)) * (t < .9 ? 1 : 0); },
    rest() { want = { scuttle: 0, snap: 0 }; side = 0; } });
  let offset = 0;
  return {
    id: 'crab', object: root, hit,
    onTap() { const v = reaction.trigger(); sound(v ? 'snip' : 'scuttle'); },
    update(dt) {
      reaction.update(dt);
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt);
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt;
      walk += dt * (1.2 + w.scuttle * 7) * calm;
      offset = ease(offset, side * .9, dt, 5, 2);
      body.position.x = offset;
      body.position.y = .35 + Math.abs(Math.sin(walk)) * .04 * (.3 + w.scuttle);
      for (const { leg, s, k } of legs) leg.rotation.x = Math.sin(walk + k * 2 + (s > 0 ? Math.PI : 0)) * .3 * (.2 + w.scuttle);
      const snapClock = clock * 9;
      for (const { arm, top, s } of claws) {
        arm.rotation.z = s * (-.2 - .9 * w.scuttle - .5 * w.snap) + Math.sin(clock * 3 + s) * .2 * w.scuttle;
        top.rotation.x = -.15 - (.35 + Math.sin(snapClock + s) * .35) * w.snap - Math.sin(clock * 1.3) * .05;
      }
      for (const eye of eyes) eye.scale.y = 1 + w.snap * .4;
    },
    reset() { reaction.reset(); offset = side = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; },
  };
}

/**
 * Silvery waves rolling in to the shore: rows of foam that come in and fade, again
 * and again. Tap: a big wave rises, rolls in and breaks with a splash along the shore.
 * `splash(point)` is called where it breaks. The shore runs along x at `shore` (z).
 */
export function createWaves({ THREE, scene, kit, sound = () => {}, reducedMotion }, { from = -10, to = 10, shore = -1.2, out = -5, splash = () => {} }) {
  const root = addGroup(THREE, scene, 'Waves', 0, 0, 0);
  const foam = new THREE.MeshLambertMaterial({ color: 0xe8f4ff, emissive: 0x5a6a8a, flatShading: true });
  const rows = [0, 1, 2].map(k => {
    const row = addGroup(THREE, root, 'Wave crest', 0, -.28, out);
    const count = Math.round((to - from) / 1.1);
    for (let i = 0; i < count; i++) kit.mesh(kit.round, foam, from + (i + .5) * (to - from) / count, 0, Math.sin(i * 1.7) * .15, .62, .09, .2, row);
    return { row, k };
  });
  const hit = createHitBox(THREE, root, { radius: 1.4, y: 0, name: 'waves hit area' });
  hit.position.set((from + to) / 2 - 5, -.2, (shore + out) / 2);
  const at = new THREE.Vector3();
  let clock = 0, big = 0, bigWant = 0, broke = true, bigClock = -1;
  return {
    id: 'waves', object: root, hit,
    onTap() { bigClock = 0; broke = false; sound('wave'); },
    update(dt) {
      const calm = reducedMotion?.() ? .4 : 1;
      clock += dt * .28 * calm;
      if (bigClock >= 0) { bigClock += dt; if (bigClock > 2.4) bigClock = -1; }
      bigWant = bigClock >= 0 ? hold(bigClock / 2.4, 0, .6) : 0;
      big = ease(big, bigWant, dt, 5, 2);
      for (const { row, k } of rows) {
        const u = (clock + k / 3) % 1, lead = k === 0 ? big : 0;
        row.position.z = out + (shore - out) * smooth(u);
        row.position.y = -.28 + Math.sin(Math.PI * u) * (.06 + lead * .5);
        row.scale.set(1, Math.max(.05, Math.sin(Math.PI * u) * (1 + lead * 3)), 1 + lead);
        if (k === 0 && lead > .6 && u > .75 && !broke) {
          broke = true; sound('splash');
          for (let i = 0; i < 6; i++) splash(at.set(from + 1 + i * (to - from - 2) / 5, -.3, shore));
        }
      }
    },
    reset() { clock = big = bigWant = 0; bigClock = -1; broke = true; },
  };
}

/**
 * The shore's decoration (batched): boulders along the waterline, a tide pool, an
 * upturned rowing boat, fishing nets drying on poles, lantern posts with warm
 * lights, driftwood, shells and starfish, and tufts of beach grass.
 */
export function createShoreDecor({ THREE, scene, kit }, { boulders, lanterns, seed = 7, clear = () => false }) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Shore decor');
  const rock = [0x6a6a7a, 0x7a7a8a, 0x5a5a6a].map(matte), wood = matte(0x8a6a4a), dark = matte(0x5a4030), net = matte(0x9aa070);
  for (const [bx, bz, s] of boulders) mesh(kit.round, rock[Math.floor(random() * 3)], bx, s * .15 - .2, bz, s, s * .6, s * .85, group).rotation.y = random() * TAU;
  // A tide pool ringed with little stones, a starfish in it.
  mesh(new THREE.CircleGeometry(.9, 12).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3a6a9a, emissive: 0x10203a }), -5.4, .02, 1.6, 1, 1, 1, group);
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; mesh(kit.round, rock[k % 3], -5.4 + Math.sin(a) * .95, .05, 1.6 + Math.cos(a) * .95, .2, .12, .18, group); }
  const star = matte(0xf08a5a);
  for (const [sx, sz] of [[-5.3, 1.5], [3.6, 1.2], [-1.2, 3.4]]) for (let k = 0; k < 5; k++) mesh(new THREE.ConeGeometry(.06, .25, 4).rotateZ(-Math.PI / 2).translate(.12, 0, 0), star, sx, .05, sz, 1, .5, 1, group).rotation.y = k / 5 * TAU;
  // An upturned rowing boat with oars on the sand.
  mesh(new THREE.CylinderGeometry(.7, .5, .45, 10, 1, false, 0, Math.PI).rotateZ(-Math.PI / 2).rotateY(Math.PI / 2), matte(0x3a6ab8), 4.6, .3, 3.2, 1, 1, 2, group).rotation.y = .5;
  for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.03, .03, 1.6, 4), wood, 4.2 + s * .3, .06, 4.4, 1, 1, 1, group).rotation.set(Math.PI / 2, 0, .4);
  // Nets drying between poles.
  for (const [nx, nz, yaw] of [[-7.4, 3.6, .3], [7.2, 4.6, -.4]]) {
    const n = addGroup(THREE, group, 'Fishing net', nx, 0, nz, yaw);
    for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(.05, .06, 1.8, 5), dark, s * 1, .9, 0, 1, 1, 1, n);
    mesh(kit.box, net, 0, 1.2, 0, 2, .9, .02, n);
    for (let k = 0; k < 6; k++) mesh(kit.round, matte(0xf2c23a), -.8 + k * .32, 1.62, 0, .07, .07, .07, n);
  }
  // Lantern posts with warm glow.
  const glass = new THREE.MeshBasicMaterial({ color: 0xffc870 });
  for (const [lx, lz] of lanterns) {
    mesh(new THREE.CylinderGeometry(.05, .07, 1.8, 5), dark, lx, .9, lz, 1, 1, 1, group);
    mesh(kit.box, dark, lx, 1.95, lz, .3, .06, .3, group);
    mesh(kit.box, glass, lx, 1.75, lz, .2, .3, .2, group);
  }
  // Driftwood, shells and beach grass.
  for (let k = 0; k < 6; k++) { const a = random() * TAU, r = 3 + random() * 9; const px = Math.sin(a) * r, pz = Math.abs(Math.cos(a) * r) + .4; if (clear(px, pz)) continue; mesh(new THREE.CylinderGeometry(.06, .09, 1.2, 5), wood, px, .06, pz, 1, 1, 1, group).rotation.set(Math.PI / 2, 0, random() * TAU); }
  const shells = [0xf6e6d8, 0xf2c8b8, 0xe8d8b0].map(matte);
  for (let k = 0; k < 22; k++) { const px = -11 + random() * 22, pz = .2 + random() * 6; if (clear(px, pz)) continue; mesh(new THREE.ConeGeometry(.08, .1, 6), shells[k % 3], px, .04, pz, 1, .6, 1, group); }
  const grass = [0x6a8a5a, 0x7a9a5a].map(matte);
  for (let k = 0; k < 40; k++) {
    const px = -14 + random() * 28, pz = 6 + random() * 8;
    if (clear(px, pz)) continue;
    for (let b = 0; b < 3; b++) mesh(new THREE.ConeGeometry(.04, .5 + random() * .3, 3), grass[b % 2], px + (b - 1) * .07, .25, pz, 1, 1, 1, group).rotation.z = (b - 1) * .3;
  }
  batchStaticMeshes(THREE, group);
  return group;
}
