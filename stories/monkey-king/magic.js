import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';

// Sun Wukong's magic, shared by every scene of "The Monkey King":
//   createGoldenStaff   the Ruyi Jingu Bang: grows tall, shrinks to a needle, twirls
//   createMagicCloud    the golden somersault cloud he rides
//   createMagicPuff     pooled puffs of golden smoke (a change of shape, clones appearing)
//   createShapeShift    turns a hero into an animal (bird, rabbit) or a little pine, and back
//   createMirrorClones  copies of a hero that share its geometry and materials and copy
//                       its pose every frame (cheap: no second rig to animate)
//   leapArc             the height of a big leap at progress 0..1
// Everything eases from phase clocks advanced by speed × dt (AGENTS.md tempo rules), and
// nothing allocates per frame.
const TAU = Math.PI * 2;
const lambert = (THREE, color, extra = {}) => new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra });

/** Height of a big leap at progress `t` (0..1): a smooth arc up to `height` and back down. */
export const leapArc = (t, height = 1) => (t <= 0 || t >= 1 ? 0 : 4 * height * t * (1 - t));

/** Eases `value` toward `target` at `rate` (per second), the same at any frame rate. */
const approach = (value, target, rate, dt) => target + (value - target) * Math.exp(-rate * dt);

/** A golden thread wound round the staff from `from` to `to` (fractions of its length). */
function staffThread(THREE, length, from, to, turns) {
  class Thread extends THREE.Curve {
    getPoint(k, target = new THREE.Vector3()) {
      const a = k * turns * TAU;
      return target.set(Math.sin(a) * .033, (from + (to - from) * k) * length, Math.cos(a) * .033);
    }
  }
  return new THREE.TubeGeometry(new Thread(), turns * 9, .0065, 4);
}

/**
 * The golden staff (Ruyi Jingu Bang): a deep red shaft with golden threads wound round it,
 * and long golden ends with raised rings and a ruby band. It lies along its local +y with
 * its grip at the origin. `grow(size)` eases its length to `size` times normal (6: as tall
 * as a palace pillar; .08: a needle); `twirl(amount)` eases a baton twirl in or out (0..1),
 * always round its middle. `carry(hand, upright)`: for a staff in a hero's hand, how high
 * the hand is above the ground and how upright the staff is (0..1), so that an upright staff
 * stands on the ground and never goes through it. `update(dt)` moves it.
 */
export function createGoldenStaff(THREE, parent, { length = 1.7, name = 'Golden staff' } = {}) {
  const object = addGroup(THREE, parent, name);
  const spinner = addGroup(THREE, object, 'Staff twirl');
  const shaft = addGroup(THREE, spinner, 'Staff shaft');
  const red = lambert(THREE, 0x9e1f24, { emissive: 0x240404 }), gold = lambert(THREE, 0xf6c544, { emissive: 0x5a3a00 });
  const bronze = lambert(THREE, 0xc88a24, { emissive: 0x2c1800 }), ruby = lambert(THREE, 0xd8283a, { emissive: 0x4a0610 });
  const part = (geometry, material, y) => { const m = new THREE.Mesh(geometry, material); m.position.y = y * length; shaft.add(m); return m; };
  const drum = (top, bottom, h) => new THREE.CylinderGeometry(top, bottom, h * length, 12);
  part(drum(.03, .03, .72), red, 0);
  part(staffThread(THREE, length, .09, .34, 5), gold, 0);
  part(staffThread(THREE, length, -.34, -.09, 5), gold, 0);
  for (const y of [-.075, .075]) part(drum(.037, .037, .014), gold, y);
  // The ends, from the shaft outward: a flared collar, a ruby band, a carved sleeve, a cap.
  for (const s of [-1, 1]) {
    part(s > 0 ? drum(.046, .034, .025) : drum(.034, .046, .025), gold, s * .3525);
    part(drum(.043, .043, .012), ruby, s * .371);
    part(drum(.042, .042, .1), gold, s * .427);
    for (const y of [.392, .414, .436, .458]) part(drum(.047, .047, .007), bronze, s * y);
    part(s > 0 ? drum(.038, .054, .024) : drum(.054, .038, .024), gold, s * .488);
  }
  let size = 1, target = 1, spin = 0, twirlTarget = 0, twirlAmount = 0, foot = null;
  const place = () => { spinner.position.y = foot === null ? 0 : (length * size / 2 - foot) * (1 - twirlAmount); };
  return {
    object, shaft, length,
    get size() { return size; },
    get twirling() { return twirlAmount; },
    /** The staff's length now (units). */
    get reach() { return length * size; },
    grow(next = 1) { target = Math.max(.05, Math.min(8, next)); },
    twirl(amount = 1) { twirlTarget = Math.max(0, Math.min(1, amount)); },
    carry(hand, upright = 1) {
      const reach = length * size;
      foot = Math.min(hand, reach * .7) * upright + reach * .55 * (1 - upright); // how much of it is below the hand
      place();
    },
    update(dt) {
      if (!(dt > 0)) return;
      size = approach(size, target, 3.2, dt);
      twirlAmount = approach(twirlAmount, twirlTarget, 3, dt);
      spin += dt * 6 * twirlAmount; // at most about one turn a second: calm
      // Twirling stops on the nearest half turn (the staff looks the same both ways up).
      if (twirlTarget === 0) spin = approach(spin, Math.round(spin / Math.PI) * Math.PI, 3 * (1 - twirlAmount), dt);
      // The thickness grows more slowly than the length, so a tall staff stays slender.
      const thick = Math.sqrt(size);
      shaft.scale.set(thick, size, thick);
      spinner.rotation.z = spin;
      place();
    },
    reset() { size = target = 1; spin = 0; twirlTarget = twirlAmount = 0; shaft.scale.set(1, 1, 1); spinner.rotation.z = 0; place(); },
  };
}

/**
 * The golden somersault cloud: a soft heap of cream and gold puffs with a curling tail.
 * `rider` is the group a hero stands in (at the top of the cloud). `update(dt)` bobs it
 * gently and swirls its tail; `pose({ fly })` (0..1) streams the tail out behind it.
 * Its tap reaction spins it once round with a sparkle sound (a scene adds the sound).
 */
export function createMagicCloud(THREE, parent, kit, { x = 0, y = 0, z = 0, name = 'Magic cloud', scale = 1 } = {}) {
  const { mesh, round } = kit;
  const object = addGroup(THREE, parent, name, x, y, z);
  object.scale.setScalar(scale);
  const swirl = addGroup(THREE, object, 'Cloud swirl');
  const cream = lambert(THREE, 0xfffaf0, { emissive: 0x4a4436 }), gold = lambert(THREE, 0xffd65a, { emissive: 0x5a3c00 });
  // Round cream puffs with small golden curls along the rim (the cloud of old paintings).
  const puffs = [[0, 0, 0, .5, .3, .42], [.46, -.02, .1, .34, .26, .3], [-.44, -.02, .06, .36, .27, .32],
    [.14, .12, -.26, .32, .24, .28], [-.18, .14, .24, .3, .22, .26], [.3, -.08, -.24, .26, .2, .24], [-.3, -.06, -.28, .28, .2, .24],
    [0, .2, 0, .28, .22, .26]];
  puffs.forEach(([px, py, pz, sx, sy, sz]) => mesh(round, cream, px, py, pz, sx, sy, sz, swirl));
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU;
    mesh(new THREE.TorusGeometry(.09, .025, 4, 10, Math.PI * 1.5), gold, Math.sin(a) * .62, -.08, Math.cos(a) * .48, 1, 1, 1, swirl).rotation.y = a;
  }
  const tail = addGroup(THREE, object, 'Cloud tail', 0, -.05, -.55);
  const tailPuffs = [0, 1, 2, 3].map(i => {
    const puff = addGroup(THREE, tail, 'Cloud tail puff', Math.sin(i * 1.3) * .1, i * .04, -i * .26);
    mesh(round, i % 2 ? gold : cream, 0, 0, 0, .22 - i * .04, .16 - i * .025, .2 - i * .03, puff);
    return puff;
  });
  const rider = addGroup(THREE, object, 'Cloud rider', 0, .26, 0);
  let bob = x + z, swish = 0, fly = 0, spin = 0, spinning = -1;
  return {
    object, rider, swirl,
    hit: createHitBox(THREE, object, { radius: .8, y: 0, name: 'Cloud hit area' }),
    /** Spins the cloud once round (its tap reaction, about 2 s). */
    spin() { spinning = 0; },
    get busy() { return spinning >= 0; },
    pose({ fly: next = 0 } = {}) { fly = next; },
    update(dt) {
      if (!(dt > 0)) return;
      bob += dt * 1.8; swish += dt * (2 + 3 * fly);
      swirl.position.y = .06 * Math.sin(bob);
      swirl.rotation.y = .12 * Math.sin(bob * .5) + spin;
      rider.position.y = .26 + .06 * Math.sin(bob);
      tailPuffs.forEach((puff, i) => {
        puff.position.x = Math.sin(swish + i * 1.1) * (.08 + .05 * i) * (1 - .5 * fly);
        puff.position.z = -i * (.26 + .14 * fly);
        puff.position.y = i * .04 + .03 * Math.sin(swish * .7 + i);
      });
      if (spinning >= 0) {
        spinning += dt;
        spin = smooth(spinning / 2) * TAU;
        if (spinning >= 2) { spinning = -1; spin = 0; }
      }
    },
    reset() { bob = x + z; swish = 0; fly = 0; spin = 0; spinning = -1; swirl.position.y = 0; swirl.rotation.y = 0; rider.position.y = .26; },
  };
}

/**
 * Pooled puffs of magic smoke, one InstancedMesh (opaque, no blending): each puff swells
 * and shrinks away while it drifts up. `emit(origin, { amount, size, tint })`.
 */
export function createMagicPuff(THREE, parent, { count = 40, name = 'Magic puff' } = {}) {
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true, emissive: 0x403020 }), count);
  mesh.name = name;
  mesh.frustumCulled = false;
  parent.add(mesh);
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0), matrix = new THREE.Matrix4(), color = new THREE.Color();
  const position = new THREE.Vector3(), scale = new THREE.Vector3(), turn = new THREE.Quaternion();
  const pool = Array.from({ length: count }, () => ({ alive: false, age: 0, life: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, size: 0 }));
  let cursor = 0;
  for (let i = 0; i < count; i++) { mesh.setMatrixAt(i, hidden); mesh.setColorAt(i, color.set(0xffffff)); }
  const emit = ({ x, y, z }, { amount = 10, size = .35, spread = .5, tint = 0xfff2c8, life = 1.1, random = Math.random } = {}) => {
    for (let n = 0; n < amount; n++) {
      const puff = pool[cursor], a = random() * TAU, out = .3 + random() * .6;
      Object.assign(puff, { alive: true, age: 0, life: life * (.8 + random() * .4), size: size * (.7 + random() * .6),
        x: x + Math.cos(a) * spread * .4, y: y + (random() - .3) * spread * .6, z: z + Math.sin(a) * spread * .4,
        vx: Math.cos(a) * out, vy: .2 + random() * .5, vz: Math.sin(a) * out });
      mesh.setColorAt(cursor, color.set(n % 3 === 0 ? 0xf6cf5a : tint));
      cursor = (cursor + 1) % count;
    }
    mesh.instanceColor.needsUpdate = true;
  };
  return {
    mesh, emit,
    get alive() { return pool.filter(p => p.alive).length; },
    update(dt) {
      if (!(dt > 0)) return;
      pool.forEach((p, i) => {
        if (!p.alive) return;
        p.age += dt;
        if (p.age >= p.life) { p.alive = false; mesh.setMatrixAt(i, hidden); return; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        p.vx *= .96; p.vz *= .96;
        const s = Math.sin(Math.PI * Math.min(1, p.age / p.life)) * p.size;
        mesh.setMatrixAt(i, matrix.compose(position.set(p.x, p.y, p.z), turn, scale.set(s, s * .85, s)));
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    clear() { pool.forEach((p, i) => { p.alive = false; mesh.setMatrixAt(i, hidden); }); mesh.instanceMatrix.needsUpdate = true; },
  };
}

/** A small bird (Wukong as a sparrow): faces +z, wings flap from `flap`. */
function buildBird(THREE, kit, parent) {
  const { mesh, round, facet } = kit;
  const bird = addGroup(THREE, parent, 'Bird form');
  const brown = lambert(THREE, 0xb8792e), cream = lambert(THREE, 0xf3d7ae), gold = lambert(THREE, 0xe7b53a), dark = lambert(THREE, 0x2a1a12);
  mesh(round, brown, 0, 0, 0, .3, .28, .42, bird);
  mesh(round, cream, 0, -.06, .12, .22, .2, .28, bird);
  mesh(round, brown, 0, .2, .32, .22, .22, .22, bird);
  mesh(new THREE.ConeGeometry(.06, .16, 4), gold, 0, .18, .56, 1, 1, 1, bird).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) mesh(round, dark, s * .12, .26, .46, .04, .05, .03, bird);
  mesh(facet, brown, 0, .05, -.46, .16, .05, .22, bird).rotation.x = -.3;
  // A tiny golden headband, so the child can tell it is still Wukong.
  mesh(new THREE.TorusGeometry(.18, .02, 4, 14).rotateX(Math.PI / 2), gold, 0, .28, .32, 1, 1, 1, bird);
  const wings = [-1, 1].map(s => {
    const wing = addGroup(THREE, bird, 'Bird wing', s * .26, .08, 0);
    mesh(facet, brown, s * .32, 0, 0, .38, .05, .22, wing);
    return { wing, s };
  });
  return { object: bird, wings };
}

/** A round rabbit with long ears (and the same golden headband). */
function buildRabbit(THREE, kit, parent) {
  const { mesh, round } = kit;
  const rabbit = addGroup(THREE, parent, 'Rabbit form');
  const fur = lambert(THREE, 0xe9dcc8), pink = lambert(THREE, 0xf2a7b4), dark = lambert(THREE, 0x2a1a12), gold = lambert(THREE, 0xe7b53a);
  mesh(round, fur, 0, .38, 0, .4, .38, .46, rabbit);
  mesh(round, fur, 0, .78, .3, .28, .27, .27, rabbit);
  for (const s of [-1, 1]) {
    mesh(round, dark, s * .12, .86, .52, .045, .055, .03, rabbit);
    const ear = addGroup(THREE, rabbit, 'Rabbit ear', s * .11, 1, .24);
    mesh(round, fur, 0, .28, 0, .08, .3, .05, ear);
    mesh(round, pink, 0, .28, .03, .05, .22, .03, ear);
    ear.rotation.z = -s * .15;
  }
  mesh(round, pink, 0, .76, .57, .05, .04, .03, rabbit);
  mesh(round, fur, 0, .3, -.46, .14, .14, .14, rabbit);
  mesh(new THREE.TorusGeometry(.26, .025, 4, 14).rotateX(Math.PI / 2), gold, 0, .95, .28, 1, 1, 1, rabbit);
  return { object: rabbit };
}

/** A little pine tree (the funniest disguise), with a monkey tail peeking out. */
function buildPine(THREE, kit, parent) {
  const { mesh, round } = kit;
  const pine = addGroup(THREE, parent, 'Pine form');
  const green = lambert(THREE, 0x3f7a46), light = lambert(THREE, 0x5a9a52), bark = lambert(THREE, 0x6a4a30), fur = lambert(THREE, 0xc8893a);
  mesh(new THREE.CylinderGeometry(.08, .12, .6, 6), bark, 0, .3, 0, 1, 1, 1, pine);
  for (let i = 0; i < 3; i++) mesh(new THREE.ConeGeometry(.6 - i * .14, .6, 7), i % 2 ? light : green, 0, .75 + i * .38, 0, 1, 1, 1, pine);
  mesh(round, fur, .14, .25, -.1, .05, .05, .2, pine).rotation.x = .8;
  return { object: pine };
}

const FORMS = { bird: buildBird, rabbit: buildRabbit, pine: buildPine };
export const SHAPES = Object.freeze(Object.keys(FORMS));

/**
 * Turns a hero (from characters.js) into another shape and back. `shift(name)` hides the
 * hero's rig behind a puff and shows the form in its place; `shift(null)` turns it back.
 * The forms are built once and hidden. `update(dt)` animates the shown form (the bird
 * flaps and hovers, the rabbit hops, the pine sways).
 */
export function createShapeShift(THREE, kit, hero, puff, { forms = SHAPES, sound = () => {} } = {}) {
  const holder = addGroup(THREE, hero.object, `${hero.name} shapes`);
  const built = Object.fromEntries(forms.map(name => {
    const form = FORMS[name](THREE, kit, holder);
    form.object.visible = false;
    return [name, form];
  }));
  let current = null, clock = 0;
  const point = { x: 0, y: 0, z: 0 }, world = new THREE.Vector3();
  return {
    forms: built,
    get current() { return current; },
    shift(name = null) {
      if (name && !built[name]) throw new TypeError(`Unknown shape: ${name}`);
      if (name === current) return;
      hero.object.updateWorldMatrix(true, false);
      world.set(0, hero.height * .5, 0).applyMatrix4(hero.object.matrixWorld);
      point.x = world.x; point.y = world.y; point.z = world.z;
      puff?.emit(point, { amount: 14, size: .38, spread: .8 });
      sound('puff');
      if (current) built[current].object.visible = false;
      current = name;
      if (current) built[current].object.visible = true;
      hero.rig.root.visible = !current;
      clock = 0;
    },
    update(dt) {
      if (!(dt > 0) || !current) return;
      clock += dt;
      const form = built[current];
      if (current === 'bird') {
        form.object.position.y = 1 + .25 * Math.sin(clock * 2);
        form.wings.forEach(({ wing, s }) => { wing.rotation.z = s * .7 * Math.sin(clock * 8); });
      } else if (current === 'rabbit') {
        form.object.position.y = .25 * Math.abs(Math.sin(clock * 3.2));
      } else {
        form.object.rotation.z = .06 * Math.sin(clock * 1.7);
      }
    },
    reset() {
      for (const form of Object.values(built)) { form.object.visible = false; form.object.position.set(0, 0, 0); form.object.rotation.set(0, 0, 0); }
      current = null; clock = 0;
      hero.rig.root.visible = true;
    },
  };
}

/**
 * Fewer draw calls for copies: the solid parts on the same joint become one mesh with
 * their colours painted on. Parts that change on their own (the monkey's own mouth and
 * smile, which have names) and hidden ones stay as they are.
 */
function paintTogether(THREE, root) {
  const groups = new Map(), painted = new Map();
  root.traverse(node => {
    if (!node.isMesh || !node.visible || node.children.length || /^Monkey|hit area/.test(node.name)) return;
    const { type, flatShading, transparent, map } = node.material;
    if (!/Lambert|Standard/.test(type) || transparent || map) return;
    const kind = `${type} ${flatShading}`, key = `${node.parent.uuid} ${kind}`;
    if (!groups.has(key)) groups.set(key, { joint: node.parent, kind, parts: [] });
    groups.get(key).parts.push(node);
  });
  for (const { joint, kind, parts } of groups.values()) {
    if (parts.length < 2) continue;
    if (!painted.has(kind)) {
      const material = parts[0].material.clone();
      material.color.set(0xffffff); material.emissive.set(0x000000);
      material.vertexColors = true; material.side = THREE.DoubleSide;
      painted.set(kind, material);
    }
    const positions = [], normals = [], colors = [], tint = new THREE.Color();
    for (const part of parts) {
      part.updateMatrix();
      const baked = part.geometry.clone().applyMatrix4(part.matrix), flat = baked.index ? baked.toNonIndexed() : baked;
      tint.copy(part.material.color).add(part.material.emissive);
      for (const value of flat.attributes.position.array) positions.push(value);
      for (const value of flat.attributes.normal.array) normals.push(value);
      for (let i = 0; i < flat.attributes.position.count; i++) colors.push(tint.r, tint.g, tint.b);
      baked.dispose();
      part.removeFromParent();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const mesh = new THREE.Mesh(geometry, painted.get(kind));
    mesh.castShadow = parts.some(part => part.castShadow);
    joint.add(mesh);
  }
}

/**
 * Copies of a hero ("he plucked a hair, blew on it, and there were five of him!"): each
 * copy is a deep clone of the hero's object (shared geometry and materials, the parts of
 * a joint painted together) whose joints follow the hero's pose every frame. Place them with `spots` ([x, z, yaw] around the
 * hero, in its parent's space); `show(on)` brings them in (or away) with a puff, and
 * each copy hops on its own phase while shown. Build before mergeRigidParts.
 */
export function createMirrorClones(THREE, parent, hero, { spots, puff = null, name = 'Wukong copy', sound = () => {} } = {}) {
  if (!Array.isArray(spots) || !spots.length) throw new TypeError('Mirror clones need spots');
  // One model for all the copies: `sources` pairs each of its nodes with the hero's.
  const heroNodes = [], pairs = new Map(), model = hero.object.clone(true);
  hero.object.traverse(node => heroNodes.push(node));
  let index = 0;
  model.traverse(node => pairs.set(node, heroNodes[index++]));
  paintTogether(THREE, model);
  const sources = [];
  model.traverse(node => sources.push(pairs.get(node)));
  const copies = spots.map(([x, z, yaw], i) => {
    const object = model.clone(true);
    object.name = `${name} ${i + 1}`;
    // The copy's own hit areas and shape forms are not needed.
    object.traverse(node => { if (/hit area|shapes$/.test(node.name)) node.visible = false; });
    object.position.set(x, 0, z);
    object.rotation.set(0, yaw, 0);
    object.visible = false;
    parent.add(object);
    const nodes = [];
    object.traverse(node => nodes.push(node));
    return { object, nodes, x, z, yaw, phase: i * 1.7 };
  });
  let on = false, amount = 0, clock = 0;
  const point = { x: 0, y: 0, z: 0 };
  const burst = copy => { point.x = copy.x; point.y = .8; point.z = copy.z; puff?.emit(point, { amount: 8, size: .32, spread: .6 }); };
  return {
    copies,
    get shown() { return on; },
    show(next = true) {
      if (next === on) return;
      on = next;
      copies.forEach(burst);
      sound('puff');
    },
    update(dt) {
      if (!(dt > 0)) return;
      clock += dt;
      amount = on ? 1 : 0;
      copies.forEach(copy => {
        copy.object.visible = amount > 0;
        if (!copy.object.visible) return;
        // Follow the hero's pose: every part below the root copies its source.
        for (let i = 1; i < copy.nodes.length; i++) {
          const from = sources[i], to = copy.nodes[i];
          if (!from) continue; // painted together: it moves with its joint
          to.position.copy(from.position); to.quaternion.copy(from.quaternion); to.scale.copy(from.scale);
          if (!/hit area|shapes$/.test(to.name)) to.visible = from.visible;
        }
        // A cheerful hop of its own.
        copy.object.position.y = .25 * Math.max(0, Math.sin(clock * 3 + copy.phase));
      });
    },
    reset() { on = false; amount = 0; clock = 0; for (const copy of copies) copy.object.visible = false; },
  };
}

/**
 * The golden light from Wukong's fiery eyes: two beams from his head, `length` long, leaning
 * `pitch` radians from straight up (π/2: level). `shine(amount)` grows them out (0..1).
 */
export function createEyeBeams(THREE, hero, { length = 6, pitch = 1.05, width = .16 } = {}) {
  const beams = addGroup(THREE, hero.head, 'Golden eye beams', 0, .06, .3);
  const material = new THREE.MeshBasicMaterial({ color: 0xffd23a, fog: false });
  for (const s of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.03, width, length, 6).translate(0, length / 2, 0), material);
    beam.name = 'Eye beam';
    beam.position.x = s * .11;
    beam.rotation.x = pitch;
    beams.add(beam);
  }
  beams.visible = false;
  return {
    object: beams,
    shine(amount) { beams.visible = amount > .02; beams.scale.set(1, Math.max(.01, amount), Math.max(.01, pitch > 1.3 ? amount : 1)); },
  };
}
