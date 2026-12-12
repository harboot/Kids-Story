import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';

// The farm and countryside of "The Three Little Pigs" (this story's own models):
// round apple trees, cypresses, a well, a clothesline, chickens, a vegetable
// patch, a windmill and a village far away, flowers, butterflies and clouds.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));

/** A round apple tree. Tap: the crown shakes softly and the apples bounce; then an apple drops and rolls back up. */
export function createAppleTree({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { id, x, z, size = 1, seed = 1 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, `Apple tree ${id}`, x, 0, z);
  root.scale.setScalar(size);
  mesh(new THREE.CylinderGeometry(.16, .24, 1.4, 6).translate(0, .7, 0), matte(0x8a6440), 0, 0, 0, 1, 1, 1, root);
  const crown = addGroup(THREE, root, 'Apple tree crown', 0, 2, 0);
  mesh(kit.round, matte(0x4f9a4a), 0, 0, 0, 1.1, .95, 1.1, crown);
  mesh(kit.round, matte(0x5fae55), .5, .3, .3, .6, .55, .6, crown);
  mesh(kit.round, matte(0x458a42), -.45, .2, -.35, .65, .55, .6, crown);
  const apples = [];
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * TAU + seed, apple = mesh(kit.round, matte(0xe5484d), Math.sin(a) * .95, -.2 + (k % 3) * .3, Math.cos(a) * .95, .13, .13, .13, crown);
    apples.push({ apple, y: apple.position.y, phase: k * .7 });
  }
  const hit = createHitBox(THREE, root, { radius: 1.3, y: 1.8, name: `${id} hit area` });
  let bounce = 0, drop = 0, clock = seed;
  const reaction = createTapReaction({ duration: 2.2, variations: 2,
    apply(t, variation) { bounce = variation ? 0 : pulse(t) * (reducedMotion() ? .3 : 1); drop = variation ? hold(t, 0, .78) : 0; },
    rest() { bounce = 0; drop = 0; } });
  return {
    id, object: root, hit,
    onTap() { sound(reaction.trigger() ? 'appleDrop' : 'apples'); },
    update(dt) {
      reaction.update(dt);
      clock += dt * 1.2;
      crown.rotation.z = Math.sin(clock * .5) * .02 + Math.sin(clock * 5) * .03 * bounce;
      for (const a of apples) a.apple.position.y = a.y + Math.abs(Math.sin(clock * 5 + a.phase)) * .12 * bounce;
      apples[0].apple.position.y = apples[0].y - drop * 2.1; // the first apple drops to the grass and pops back
    },
    reset() { reaction.reset(); },
  };
}

/** Slim cypresses and round bushes round the farm (scenery, batched). */
export function createCountryside({ THREE, scene, kit }, { seed = 5, keepOut = [] } = {}) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Countryside');
  const cypress = new THREE.ConeGeometry(.6, 1, 6).translate(0, .5, 0), dark = [0x2f6f3e, 0x3a7d48].map(matte), bush = [0x4f9a4a, 0x5fae55].map(matte);
  const blocked = (x, z) => keepOut.some(c => Math.hypot(x - c.x, z - c.z) < c.r);
  for (let i = 0; i < 26; i++) {
    const a = random() * TAU, r = 11 + random() * 9, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (blocked(x, z)) continue;
    const h = 2.6 + random() * 2.2;
    if (i % 2) mesh(cypress, dark[i % 2], x, 0, z, 1, h, 1, group);
    else mesh(kit.round, bush[i % 4 > 1 ? 1 : 0], x, .4, z, .9 + random() * .5, .6, .8 + random() * .4, group);
  }
  batchStaticMeshes(THREE, group);
  return group;
}

/** The well. Taps: the bucket winds up and down with a splash of water; then the roof's little bell rings. */
export function createWell({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Well', x, 0, z, yaw);
  const stone = [matte(0x9aa0a8), matte(0x868c96)], wood = matte(0x8a6440), roof = matte(0xb5523b);
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * TAU;
    mesh(kit.box, stone[k % 2], Math.sin(a) * .62, .35, Math.cos(a) * .62, .42, .7, .24, root).rotation.y = a;
  }
  mesh(new THREE.CircleGeometry(.55, 10).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x3f8fc4, flatShading: true }), 0, .45, 0, 1, 1, 1, root);
  for (const s of [-1, 1]) mesh(kit.box, wood, s * .62, 1.05, 0, .1, 1.4, .1, root);
  mesh(new THREE.CylinderGeometry(.06, .06, 1.3, 6).rotateZ(Math.PI / 2), wood, 0, 1.45, 0, 1, 1, 1, root);
  for (const s of [-1, 1]) mesh(kit.box, roof, 0, 1.95, s * .32, 1.6, .08, .78, root).rotation.x = s * .62;
  const bucket = addGroup(THREE, root, 'Bucket', 0, .9, 0);
  mesh(new THREE.CylinderGeometry(.16, .13, .26, 8), matte(0xa77a4c), 0, 0, 0, 1, 1, 1, bucket);
  const rope = mesh(kit.box, matte(0xd9c48e), 0, .28, 0, .02, .5, .02, bucket);
  const hit = createHitBox(THREE, root, { radius: 1, y: 1, name: 'well hit area' });
  let lift = 0, splashed = false;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { lift = pulse(t); }, rest() { lift = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'well', object: root, hit,
    onTap() { splashed = false; reaction.trigger(); sound('well'); },
    update(dt) {
      reaction.update(dt);
      bucket.position.y = .9 + lift * .45 * (reducedMotion() ? .5 : 1);
      rope.scale.y = 1 - lift * .8;
      rope.position.y = .28 + (1 - rope.scale.y) * .25;
      bucket.rotation.z = Math.sin(lift * Math.PI * 2) * .1;
      if (lift > .95 && !splashed) {
        splashed = true;
        sparkles?.emit(bucket.getWorldPosition(at).add({ x: 0, y: .15, z: 0 }), { amount: 10, spread: .3, speed: .8, size: .08, tint: 0x9fd8ff });
      }
    },
    reset() { reaction.reset(); },
  };
}

/** A clothesline with little shirts and socks. Tap: the clothes flap in a breeze, one after another. */
export function createClothesline({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0, length = 3 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Clothesline', x, 0, z, yaw);
  const wood = matte(0xa77a4c);
  for (const s of [-1, 1]) {
    mesh(kit.box, wood, s * length / 2, .9, 0, .1, 1.8, .1, root);
    mesh(kit.box, wood, s * length / 2, 1.75, 0, .08, .08, .5, root);
  }
  mesh(kit.box, matte(0xf4f1e6), 0, 1.72, 0, length, .02, .02, root);
  const colours = [0xff8a5c, 0x7bc8f6, 0xffd23f, 0xa58ad8, 0x9be564];
  const shirt = new THREE.PlaneGeometry(.42, .5).translate(0, -.25, 0), sock = new THREE.PlaneGeometry(.14, .32).translate(0, -.16, 0);
  const pieces = colours.map((color, k) => {
    const pivot = addGroup(THREE, root, 'Laundry', -length / 2 + .45 + k * (length - .9) / (colours.length - 1), 1.72, 0);
    pivot.add(new THREE.Mesh(k % 2 ? sock : shirt, new THREE.MeshLambertMaterial({ color, flatShading: true, side: THREE.DoubleSide })));
    return { pivot, k };
  });
  const hit = createHitBox(THREE, root, { radius: 1.2, y: 1.3, name: 'clothesline hit area' });
  hit.scale.set(length / 2.2, 1, .6);
  let flap = 0, clock = x;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { flap = hold(t, 0, .8); }, rest() { flap = 0; } });
  return {
    id: 'clothesline', object: root, hit,
    onTap() { reaction.trigger(); sound('clothes'); },
    update(dt) {
      reaction.update(dt);
      clock += dt * (1.5 + flap * 3);
      const calm = reducedMotion() ? .4 : 1;
      for (const { pivot, k } of pieces) pivot.rotation.x = (Math.sin(clock - k * .6) * (.08 + flap * .4) - flap * .35) * calm;
    },
    reset() { reaction.reset(); },
  };
}

/**
 * A hen and her chicks. Tap: they trot round in a little line behind her; then
 * the hen flaps her wings and the chicks hop.
 */
export function createChickens({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Chickens', x, 0, z, yaw);
  const white = matte(0xfaf6ee), red = matte(0xe5484d), beak = matte(0xf2a33a), yellow = matte(0xffdc5a);
  const bird = (scale, body, comb) => {
    const group = addGroup(THREE, root, comb ? 'Hen' : 'Chick', 0, 0, 0);
    const holder = addGroup(THREE, group, 'Bird body', 0, 0, 0);
    mesh(kit.round, body, 0, .35 * scale, 0, .3 * scale, .26 * scale, .36 * scale, holder);
    mesh(kit.round, body, 0, .62 * scale, .22 * scale, .17 * scale, .17 * scale, .17 * scale, holder);
    mesh(new THREE.ConeGeometry(.05 * scale, .12 * scale, 4).rotateX(Math.PI / 2), beak, 0, .6 * scale, .42 * scale, 1, 1, 1, holder);
    if (comb) mesh(kit.box, red, 0, .8 * scale, .22 * scale, .04 * scale, .1 * scale, .14 * scale, holder);
    mesh(kit.box, body, 0, .45 * scale, -.36 * scale, .14 * scale, .2 * scale, .1 * scale, holder).rotation.x = -.5;
    const wings = [-1, 1].map(s => {
      const pivot = addGroup(THREE, holder, 'Wing', s * .28 * scale, .4 * scale, 0);
      mesh(kit.round, body, s * .03 * scale, -.04 * scale, 0, .05 * scale, .16 * scale, .24 * scale, pivot);
      return { pivot, s };
    });
    for (const s of [-1, 1]) mesh(kit.box, beak, s * .08 * scale, .07 * scale, 0, .03 * scale, .14 * scale, .03 * scale, holder);
    return { group, holder, wings };
  };
  const hen = bird(1.6, white, true);
  const chicks = [0, 1, 2, 3].map(() => bird(.75, yellow, false));
  const flock = [hen, ...chicks];
  const hit = createHitBox(THREE, root, { radius: 1, y: .5, name: 'chickens hit area' });
  let trot = 0, flap = 0, around = 0, peck = x, wingClock = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { trot = variation ? 0 : hold(t, 0, .8) * (reducedMotion() ? .3 : 1); flap = variation ? hold(t, 0, .78) : 0; },
    rest() { trot = 0; flap = 0; } });
  return {
    id: 'chickens', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'henFlap' : 'chickens'); },
    update(dt) {
      reaction.update(dt);
      around += dt * trot * 2.2;
      peck += dt * 2.2;
      wingClock += dt * 9;
      flock.forEach(({ group, holder, wings }, k) => {
        // They stand along a little circle; trotting, the line follows the hen round it.
        const a = around - k * .55, r = .75;
        group.position.set(Math.sin(a) * r, k && flap ? Math.abs(Math.sin(wingClock * .5 + k)) * .12 * flap : 0, Math.cos(a) * r);
        group.rotation.y = a + Math.PI / 2;
        holder.rotation.x = Math.max(0, Math.sin(peck + k * 1.3)) * .35 * (1 - trot) + Math.sin(peck * 4 + k) * .05 * trot;
        for (const { pivot, s } of wings) pivot.rotation.z = s * (k ? 0 : flap * (.5 + Math.sin(wingClock) * .4));
      });
    },
    reset() { reaction.reset(); },
  };
}

/** A vegetable patch: rows of cabbages, carrots and lettuces (scenery, batched). */
export function createVegetablePatch({ THREE, scene, kit }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Vegetable patch', x, 0, z, yaw);
  const soil = matte(0x8a5a3a), cabbage = matte(0x8fd16a), carrotTop = matte(0x4f9a4a), carrot = matte(0xf2853a), lettuce = matte(0xb7e07a);
  mesh(kit.box, soil, 0, .05, 0, 3, .1, 2.2, root);
  for (let row = 0; row < 4; row++) for (let k = 0; k < 5; k++) {
    const px = -1.2 + k * .6, pz = -.8 + row * .53;
    if (row % 3 === 0) mesh(kit.round, row ? lettuce : cabbage, px, .2, pz, .22, .16, .22, root);
    else {
      mesh(new THREE.ConeGeometry(.05, .2, 4), carrot, px, .14, pz, 1, 1, 1, root).rotation.x = Math.PI;
      mesh(new THREE.ConeGeometry(.08, .22, 4), carrotTop, px, .32, pz, 1, 1, 1, root);
    }
  }
  batchStaticMeshes(THREE, root);
  return root;
}

/** A windmill on a far hill. Tap: the sails spin faster for a while. */
export function createWindmill({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, size = 2.2 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Windmill', x, 0, z, Math.atan2(-x, -z));
  root.scale.setScalar(size);
  mesh(new THREE.CylinderGeometry(.6, .9, 3, 8).translate(0, 1.5, 0), matte(0xf2e6cc), 0, 0, 0, 1, 1, 1, root);
  mesh(new THREE.ConeGeometry(.75, .9, 8).translate(0, .45, 0), matte(0xb5523b), 0, 3, 0, 1, 1, 1, root);
  mesh(kit.box, matte(0x8a6440), 0, .4, .78, .4, .8, .1, root);
  const hub = addGroup(THREE, root, 'Windmill sails', 0, 2.6, .78);
  const sail = matte(0xfaf6ee), frame = matte(0x8a6440);
  for (let k = 0; k < 4; k++) {
    const arm = addGroup(THREE, hub, 'Sail', 0, 0, 0);
    arm.rotation.z = k * Math.PI / 2;
    mesh(kit.box, frame, 0, .95, 0, .08, 1.9, .05, arm);
    mesh(kit.box, sail, .2, 1.1, .02, .36, 1.4, .02, arm);
  }
  const hit = createHitBox(THREE, root, { radius: 1.8, y: 2.2, name: 'windmill hit area' });
  let fast = 0, angle = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1, apply(t) { fast = hold(t, 0, .78); }, rest() { fast = 0; } });
  return {
    id: 'windmill', object: root, hit,
    onTap() { reaction.trigger(); sound('windmill'); },
    update(dt) {
      reaction.update(dt);
      angle += dt * (.5 + fast * 2.5) * (reducedMotion() ? .4 : 1);
      hub.rotation.z = angle;
    },
    reset() { reaction.reset(); },
  };
}

/** Little houses of a village far away, with red and blue roofs (scenery, batched). */
export function createVillage({ THREE, scene, kit }, { spots, seed = 12 }) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Village');
  const walls = [0xf2e2c4, 0xfaf0dc, 0xe8d0b0].map(matte), roofs = [0xb5523b, 0x4f7fa8, 0x9a4a3a].map(matte);
  for (const { x, z, count = 5 } of spots) for (let k = 0; k < count; k++) {
    const px = x + (random() - .5) * 7, pz = z + (random() - .5) * 4, w = 1.4 + random() * .8, h = 1.2 + random() * .6, yaw = Math.atan2(-px, -pz);
    const house = addGroup(THREE, group, 'Village house', px, 0, pz, yaw);
    mesh(kit.box, walls[k % 3], 0, h / 2, 0, w, h, w * .8, house);
    mesh(new THREE.ConeGeometry(w * .78, .9, 4).rotateY(Math.PI / 4), roofs[k % 3], 0, h + .45, 0, 1, 1, .8, house);
    mesh(kit.box, matte(0xffe2a0), 0, h * .45, w * .41, .3, .3, .02, house);
  }
  batchStaticMeshes(THREE, group);
  return group;
}

/** Wild flowers in little patches (scenery, batched) and butterflies that flutter round them (no taps). */
export function createFlowersAndButterflies({ THREE, scene, kit, reducedMotion = () => false }, { patches, butterflies = 5 }) {
  const { mesh, matte } = kit;
  const random = seededRandom(19);
  const group = addGroup(THREE, scene, 'Wild flowers');
  const petals = [0xff7aa8, 0xffd23f, 0xffffff, 0xb69cff, 0xff8a5c].map(matte), stem = matte(0x3f8f4e);
  for (const { x, z, r = 1 } of patches) for (let k = 0; k < 9; k++) {
    const a = random() * TAU, d = Math.sqrt(random()) * r, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    mesh(kit.box, stem, px, .14, pz, .02, .28, .02, group);
    mesh(kit.round, petals[k % 5], px, .3, pz, .07, .05, .07, group);
  }
  batchStaticMeshes(THREE, group);
  const wingGeometry = new THREE.CircleGeometry(.12, 5);
  const flock = Array.from({ length: butterflies }, (_, i) => {
    const patch = patches[i % patches.length];
    const root = addGroup(THREE, scene, 'Butterfly', patch.x, .8, patch.z);
    const material = new THREE.MeshLambertMaterial({ color: [0xffd23f, 0xff7aa8, 0x7bc8f6][i % 3], side: THREE.DoubleSide, flatShading: true });
    const wings = [-1, 1].map(s => {
      const pivot = addGroup(THREE, root, 'Butterfly wing', 0, 0, 0);
      const wing = new THREE.Mesh(wingGeometry, material);
      wing.position.x = s * .1;
      wing.rotation.x = -Math.PI / 2;
      pivot.add(wing);
      return { pivot, s };
    });
    return { root, wings, patch, angle: i * 1.7, beat: i, speed: .4 + random() * .3 };
  });
  return {
    update(dt) {
      const calm = reducedMotion() ? .4 : 1;
      for (const b of flock) {
        b.angle += dt * b.speed * calm;
        b.beat += dt * 7;
        b.root.position.set(b.patch.x + Math.sin(b.angle) * 1.2, .7 + Math.sin(b.angle * 2.3) * .25, b.patch.z + Math.cos(b.angle * 1.3) * 1.2);
        b.root.rotation.y = b.angle + Math.PI / 2;
        for (const { pivot, s } of b.wings) pivot.rotation.z = s * (.2 + Math.abs(Math.sin(b.beat)) * .9);
      }
    },
  };
}

/** Fluffy clouds drifting slowly round the sky (scenery). */
export function createClouds({ THREE, scene, kit }, { count = 8, seed = 23 } = {}) {
  const random = seededRandom(seed);
  const material = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a7a8a, flatShading: true });
  const group = addGroup(THREE, scene, 'Clouds');
  for (let i = 0; i < count; i++) {
    const a = i / count * TAU + random() * .4, r = 20 + random() * 10, cloud = addGroup(THREE, group, 'Cloud', Math.sin(a) * r, 11 + random() * 4, Math.cos(a) * r);
    for (let k = 0; k < 4; k++) {
      const puff = new THREE.Mesh(kit.round, material), s = 1.2 + random() * 1.1;
      puff.scale.set(s * 1.4, s * .7, s);
      puff.position.set((k - 1.5) * 1.4, random() * .5, random() * .8);
      cloud.add(puff);
    }
  }
  return { update(dt) { group.rotation.y += dt * .008; } };
}
