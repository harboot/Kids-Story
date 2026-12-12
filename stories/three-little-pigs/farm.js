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
export function createCountryside({ THREE, scene, kit }, { seed = 5, keepOut = [], count = 26 } = {}) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Countryside');
  const cypress = new THREE.ConeGeometry(.6, 1, 6).translate(0, .5, 0), dark = [0x2f6f3e, 0x3a7d48].map(matte), bush = [0x4f9a4a, 0x5fae55].map(matte);
  const blocked = (x, z) => keepOut.some(c => Math.hypot(x - c.x, z - c.z) < c.r);
  const trunk = matte(0x8a6440), crown = [0x4f9a4a, 0x458a42, 0x5fae55].map(matte);
  for (let i = 0; i < count; i++) {
    const a = random() * TAU, r = 11 + random() * 16, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (blocked(x, z)) continue;
    const h = 2.6 + random() * 2.4, kind = i % 3;
    if (kind === 0) mesh(cypress, dark[i % 2], x, 0, z, 1, h, 1, group);
    else if (kind === 1) { // a round leafy tree
      mesh(kit.round, trunk, x, h * .25, z, .16, h * .25, .16, group);
      mesh(kit.round, crown[i % 3], x, h * .65, z, h * .3, h * .27, h * .3, group);
    } else mesh(kit.round, bush[i % 4 > 1 ? 1 : 0], x, .4, z, .9 + random() * .5, .6, .8 + random() * .4, group);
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

/** Mountains far away all round, some with snowy tops (scenery, batched). */
export function createMountains({ THREE, scene, kit }, { count = 11, seed = 31, colors = [0x7f95a8, 0x8aa0b0, 0x6f8598], snowColor = 0xf6f8fb } = {}) {
  const { mesh, matte } = kit;
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Mountains');
  const rock = colors.map(matte), snow = matte(snowColor), peak = new THREE.ConeGeometry(1, 1, 6).translate(0, .5, 0);
  for (let i = 0; i < count; i++) {
    const a = i / count * TAU + random() * .35, r = 52 + random() * 10, h = 12 + random() * 12, w = 10 + random() * 8;
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    mesh(peak, rock[i % 3], x, -1, z, w, h, w * .8, group).rotation.y = random() * TAU;
    if (h > 16) mesh(peak, snow, x, -1 + h * .72, z, w * .29, h * .29, w * .23, group);
  }
  batchStaticMeshes(THREE, group);
  return group;
}

/**
 * Mother Pig's cottage: a whole wooden house (log walls, a door, windows with
 * shutters and a flower box, a shingle roof and a stone chimney). Decoration only:
 * no fading walls, no inside. Returns { root, hit, chimney, ridge } (ridge: where
 * the roof birds sit, in world space).
 */
export function createWoodCottage({ THREE, scene, kit }, { x, z, yaw = 0, width = 3.6, depth = 2.8, height = 1.9 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Mother Pig cottage', x, 0, z, yaw);
  const logs = [matte(0xb07a48), matte(0x9a6a3c)], dark = matte(0x6e4a2c), roofWood = [matte(0x7a4a2a), matte(0x8a5632)], white = matte(0xf4efe4);
  // Log walls: stacked logs, alternating tones, with round log ends at the corners.
  const rows = 7, rowH = height / rows;
  for (let k = 0; k < rows; k++) {
    const y = rowH * (k + .5);
    for (const s of [-1, 1]) {
      mesh(kit.box, logs[k % 2], 0, y, s * depth / 2, width, rowH * .92, .2, root);
      mesh(kit.box, logs[(k + 1) % 2], s * width / 2, y, 0, .2, rowH * .92, depth, root);
      for (const t of [-1, 1]) mesh(new THREE.CylinderGeometry(rowH * .55, rowH * .55, .34, 7).rotateX(Math.PI / 2), logs[k % 2], s * width / 2, y, t * depth / 2, 1, 1, 1, root);
    }
  }
  // Gable ends (triangles of boards) and the shingle roof in rows.
  const rise = width * .36, half = width / 2 + .3, slope = Math.hypot(half, rise), angle = Math.atan2(rise, half);
  const triangle = new THREE.Shape([new THREE.Vector2(-width / 2, 0), new THREE.Vector2(width / 2, 0), new THREE.Vector2(0, rise * width / 2 / half)]);
  const gable = new THREE.ExtrudeGeometry(triangle, { depth: .18, bevelEnabled: false }).translate(0, 0, -.09);
  for (const s of [-1, 1]) mesh(gable, logs[1], 0, height, s * depth / 2, 1, 1, 1, root);
  // The roof: two solid boards that rest on the gables and walls, with neat rows
  // of overlapping shingles lying flat on them, and a ridge beam on top.
  const thick = .1, roofBase = height - rise * .3 / half; // so the roof's underside rests on the gable edge
  const shingleRows = 6, rowLength = slope / shingleRows;
  for (const s of [-1, 1]) {
    const nx = s * Math.sin(angle), ny = Math.cos(angle); // outward normal of this side
    const at = (f, out) => [s * half * (1 - f) + nx * out, roofBase + rise * f + ny * out]; // f: 0 eave .. 1 ridge
    const [bx, by] = at(.5, thick / 2);
    mesh(kit.box, dark, bx, by, 0, slope + .04, thick, depth + .5, root).rotation.z = -s * angle;
    for (let k = 0; k < shingleRows; k++) {
      const f = (k + .5) / shingleRows, [px, py] = at(f, thick + .03 + (shingleRows - k) * .004);
      const row = mesh(kit.box, roofWood[k % 2], px, py, 0, rowLength * 1.12, .06, depth + .56, root);
      row.rotation.z = -s * angle;
    }
  }
  const ridgeY = roofBase + rise + thick / Math.cos(angle) + .04;
  mesh(kit.box, dark, 0, ridgeY, 0, .26, .16, depth + .62, root); // ridge beam
  // Door, windows with shutters, a flower box.
  mesh(kit.box, dark, 0, .55, depth / 2 + .11, .75, 1.1, .05, root);
  mesh(kit.round, matte(0xe8b84a), .25, .55, depth / 2 + .15, .05, .05, .05, root);
  const glass = matte(0xbfe6ff), petals = [0xff7aa8, 0xffd23f, 0xffffff].map(matte), green = matte(0x4f9a4a);
  for (const s of [-1, 1]) {
    const wx = s * width * .3;
    mesh(kit.box, white, wx, 1.1, depth / 2 + .11, .62, .55, .04, root);
    mesh(kit.box, glass, wx, 1.1, depth / 2 + .13, .5, .43, .03, root);
    for (const t of [-1, 1]) mesh(kit.box, matte(0x4f8a5a), wx + t * .42, 1.1, depth / 2 + .12, .2, .58, .04, root);
    mesh(kit.box, dark, wx, .78, depth / 2 + .2, .66, .14, .18, root);
    for (let k = 0; k < 4; k++) {
      mesh(kit.round, green, wx - .22 + k * .15, .9, depth / 2 + .2, .07, .06, .07, root);
      mesh(kit.round, petals[k % 3], wx - .22 + k * .15, .96, depth / 2 + .22, .05, .05, .05, root);
    }
    // Side windows.
    mesh(kit.box, white, s * (width / 2 + .11), 1.1, 0, .04, .55, .62, root);
    mesh(kit.box, glass, s * (width / 2 + .13), 1.1, 0, .03, .43, .5, root);
  }
  // Stone chimney through the back roof.
  const chimney = addGroup(THREE, root, 'Chimney', width * .25, height + .25, -depth * .2); // rises up through the back of the roof
  const stone = [matte(0x9aa0a8), matte(0x868c96)];
  for (let k = 0; k < 4; k++) mesh(kit.box, stone[k % 2], 0, .15 + k * .26, 0, .5, .26, .5, chimney);
  batchStaticMeshes(THREE, root);
  const hit = createHitBox(THREE, root, { radius: 2, y: 1.3, name: 'cottage hit area' });
  root.updateWorldMatrix(true, true);
  const top = root.localToWorld(new THREE.Vector3(0, ridgeY + .08, 0)); // the top of the ridge beam, where the birds perch
  return { root, hit, chimney, ridge: { x: top.x, y: top.y, z: top.z, yaw } };
}

/**
 * Three little birds on the cottage roof ridge. Taps: they hop and chirp one after
 * another; then they flutter up in a little loop and land again.
 */
export function createRoofBirds({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, y, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Roof birds', x, y, z, yaw);
  const colours = [0x6f9fd8, 0xe5734a, 0x8fc46a], beak = matte(0xf2a33a), eye = matte(0x1f1a24), white = matte(0xfaf6ee);
  const birds = colours.map((color, k) => {
    const group = addGroup(THREE, root, 'Roof bird', 0, 0, (k - 1) * .62);
    const body = matte(color);
    const holder = addGroup(THREE, group, 'Roof bird body', 0, 0, 0);
    holder.rotation.y = Math.PI / 2 + (k - 1) * .3; // looking out over the yard (+Z of the house)
    mesh(kit.round, body, 0, .22, 0, .2, .18, .26, holder);
    mesh(kit.round, white, 0, .19, .1, .13, .12, .14, holder);
    mesh(kit.round, body, 0, .42, .12, .14, .14, .14, holder);
    mesh(new THREE.ConeGeometry(.04, .1, 4).rotateX(Math.PI / 2), beak, 0, .41, .28, 1, 1, 1, holder);
    for (const s of [-1, 1]) mesh(kit.round, eye, s * .07, .45, .22, .025, .025, .025, holder);
    mesh(kit.box, body, 0, .26, -.28, .1, .04, .2, holder).rotation.x = .4;
    for (const s of [-1, 1]) mesh(kit.box, beak, s * .06, .03, .02, .03, .07, .08, holder); // little feet on the ridge
    const wings = [-1, 1].map(s => {
      const pivot = addGroup(THREE, holder, 'Roof bird wing', s * .17, .27, 0);
      mesh(kit.round, body, s * .05, 0, 0, .06, .12, .2, pivot);
      return { pivot, s };
    });
    return { group, holder, wings, k };
  });
  const hit = createHitBox(THREE, root, { radius: .9, y: .3, name: 'birds hit area' });
  let hop = 0, fly = 0, clock = x, beat = 0, time = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { hop = variation ? 0 : t; fly = variation ? hold(t, 0, .78) * (reducedMotion() ? .3 : 1) : 0; },
    rest() { hop = 0; fly = 0; } });
  return {
    id: 'birds', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'birdsFly' : 'birds'); },
    update(dt) {
      reaction.update(dt);
      clock += dt * 1.6; beat += dt * (4 + fly * 6); time += dt;
      for (const { group, holder, wings, k } of birds) {
        // Hop: each bird hops in turn. Fly: all flutter up round a small loop and back.
        const turnHop = hop ? Math.sin(Math.PI * Math.max(0, Math.min(1, (hop - k * .22) / .3))) : 0;
        const loop = fly * Math.PI * 2 * smooth(fly);
        group.position.set(Math.sin(loop + k) * .5 * fly, turnHop * .25 + fly * (1.1 + Math.sin(beat * .3 + k) * .1), (k - 1) * .62 + Math.cos(loop + k) * .4 * fly - .4 * fly);
        holder.rotation.x = Math.max(0, Math.sin(clock + k * 2)) * .25 * (1 - fly) - turnHop * .2;
        for (const { pivot, s } of wings) pivot.rotation.z = s * (fly * (.6 + Math.sin(beat) * .5) + turnHop * .5);
      }
    },
    reset() { reaction.reset(); },
  };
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
export function createClouds({ THREE, scene, kit }, { count = 8, seed = 23, color = 0xffffff, emissive = 0x6a7a8a } = {}) {
  const random = seededRandom(seed);
  const material = new THREE.MeshLambertMaterial({ color, emissive, flatShading: true });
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

/** The sky dome: a gradient from a warm horizon to the blue above. */
export function createSkyDome({ THREE, scene }, { horizon = 0xfff2d6, sky = 0x9ad8f5, name = 'Sky' } = {}) {
  const geometry = new THREE.SphereGeometry(80, 24, 12);
  const low = new THREE.Color(horizon), high = new THREE.Color(sky), c = new THREE.Color(), colors = [];
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, p.getY(i) / 30))); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = name;
  dome.renderOrder = -1;
  scene.add(dome);
  return dome;
}

/** Soft green hills in a ring round the scene (scenery, batched). */
export function createHills({ THREE, scene, kit }, { seed = 3, colors = [0x7fbf5f, 0x6fae55, 0x8fca6a] } = {}) {
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Hills');
  const hill = colors.map(kit.matte);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + random() * .3, r = 26 + random() * 8, s = 5 + random() * 5;
    kit.mesh(kit.facet, hill[i % 3], Math.sin(a) * r, 0, Math.cos(a) * r, s * 1.6, s * .6, s, group);
  }
  batchStaticMeshes(THREE, group);
  return group;
}
