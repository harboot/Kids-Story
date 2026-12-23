import { blade, creatureMesh, sideEye, taperedBody } from './creature-shapes.js';
import { blend, darker, ellipsoid, rgb, rounded, sweep } from './sculpt.js';
import { createGroundMesh } from '../../core/terrain.js';
import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createBubbles } from '../../core/effects/bubbles.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { seededRandom } from '../../core/random.js';
import { seaFloorHeight } from './sea-floor.js';

// Scene 7: the sea witch's cave. Kept soft for young children: purple and green
// glow, round shapes, warm light from the cauldron, nothing sharp or dark.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
export const CAVE = Object.freeze({ water: 0x3b2f6b, glow: 0x6fe0c0, floor: 0x5b4a7a, moss: 0x4f8a6e, rock: 0x4a3d6a, fog: 0x2f2858 });

/** The cave: floor, walls of round purple rock beyond the camera, glowing dots, an arched entrance with a little whirlpool. */
export function createCave({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }) {
  const { mesh, matte } = kit;
  const random = seededRandom(11);
  const between = (a, b) => a + random() * (b - a);

  const domeGeometry = new THREE.SphereGeometry(60, 24, 12);
  const low = new THREE.Color(CAVE.fog), high = new THREE.Color(0x174a52), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 40))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Cave water';
  dome.renderOrder = -1;
  scene.add(dome);

  const floorColor = new THREE.Color(CAVE.floor), moss = new THREE.Color(CAVE.moss);
  scene.add(createGroundMesh(THREE, {
    size: [64, 64], segments: [48, 48], height: seaFloorHeight, name: 'Cave floor',
    tint(x, z, color) { return color.copy(floorColor).lerp(moss, .5 + .5 * Math.sin(x * .5) * Math.cos(z * .45)); },
  }));

  // Walls: tall rounded rocks in a ring beyond the camera (portrait reaches ~16).
  const rock = [CAVE.rock, 0x564780, 0x3f3560].map(matte);
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU + between(-.08, .08), r = between(18, 21.5), x = Math.sin(a) * r, z = Math.cos(a) * r;
    const h = between(5, 11);
    mesh(kit.facet, rock[i % 3], x, seaFloorHeight(x, z) + h * .4, z, between(2.4, 3.4), h * .6, between(2.2, 3));
  }
  // Glowing dots on the floor and walls: soft lights of the cave.
  const glowMaterial = new THREE.MeshBasicMaterial({ color: CAVE.glow });
  const pinkGlow = new THREE.MeshBasicMaterial({ color: 0xff9ad8 });
  for (let i = 0; i < 40; i++) {
    const a = random() * TAU, r = between(6, 17), x = Math.sin(a) * r, z = Math.cos(a) * r;
    mesh(kit.round, i % 3 ? glowMaterial : pinkGlow, x, seaFloorHeight(x, z) + between(.05, r > 12 ? 3 : .2), z, .08, .08, .08);
  }
  // Small boulders between the things in the middle.
  for (const [x, z, s] of [[-6.2, -2.5, .8], [6.4, .8, .7], [1.2, -6.4, .9], [-3.4, 6.2, .6], [5.4, 5.6, .7]]) mesh(kit.facet, rock[(s * 10) % 3 | 0], x, seaFloorHeight(x, z) + s * .3, z, s, s * .7, s);

  // The entrance arch at the back, with a little whirlpool turning in it.
  const gate = { x: -2.4, z: -7.6 };
  const arch = addGroup(THREE, scene, 'Cave entrance', gate.x, seaFloorHeight(gate.x, gate.z), gate.z, .3);
  for (const side of [-1, 1]) mesh(kit.facet, rock[0], side * 1.6, 1.4, 0, .8, 1.8, .9, arch);
  mesh(kit.facet, rock[1], 0, 3.1, 0, 2.4, .7, 1, arch);
  const whirl = addGroup(THREE, arch, 'Whirlpool', 0, 1.4, 0);
  const swirl = new THREE.MeshLambertMaterial({ color: 0x9fe8ff, emissive: 0x2a6f8a, transparent: true, opacity: .55, depthWrite: false, flatShading: true });
  const rings = [1, .72, .45].map((radius, k) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, .06, 4, 18, TAU * .8), swirl);
    ring.position.z = -k * .15;
    whirl.add(ring);
    return ring;
  });
  const whirlHit = createHitBox(THREE, arch, { radius: 1.4, y: 1.4, name: 'whirlpool hit area' });
  let spin = 0, whirlBoost = 0;
  const whirlReaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { whirlBoost = pulse(t); }, rest() { whirlBoost = 0; } });

  const bubbles = createBubbles(THREE, scene, { count: 48, ceiling: 9, color: 0xd9f7ff });
  const sparkles = createSparkles(THREE, scene, { count: 64 });
  const vents = [[-5, 2], [3, -4.6], [5.8, 3], [-1.5, 4.8]].map(([x, z]) => ({ x, y: seaFloorHeight(x, z) + .1, z, wait: between(.5, 3) }));
  const at = new THREE.Vector3();
  return {
    bubbles, sparkles, height: seaFloorHeight, gate,
    whirlpool: {
      id: 'whirlpool', object: arch, hit: whirlHit,
      onTap() { whirlReaction.trigger(); sound('whirlpool'); bubbles.emit(whirl.getWorldPosition(at), { amount: 8, spread: .8, size: .07 }); },
    },
    update(dt) {
      whirlReaction.update(dt);
      spin += dt * (1.2 + whirlBoost * 3.5) * (reducedMotion() ? .4 : 1);
      rings.forEach((ring, k) => { ring.rotation.z = spin * (1 + k * .5); });
      for (const vent of vents) {
        vent.wait -= dt;
        if (vent.wait > 0) continue;
        vent.wait = reducedMotion() ? 6 : between(2.5, 5);
        bubbles.emit(vent, { amount: 3, speed: .9, spread: .25, size: .06, random });
      }
      bubbles.update(dt); sparkles.update(dt);
    },
    reset() { whirlReaction.reset(); bubbles.clear(); sparkles.clear(); },
  };
}

/** The bubbling cauldron. Taps: colored bubbles pour up and the brew changes color; then a soft "pop" of sparkles. */
export function createCauldron({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { x, z }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Cauldron', x, seaFloorHeight(x, z), z);
  const iron = matte(0x3d3a52), rimColor = matte(0x5c5878);
  mesh(new THREE.SphereGeometry(1, 12, 8, 0, TAU, Math.PI * .3, Math.PI * .7), iron, 0, .85, 0, .85, .75, .85, root);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.7, .08, 5, 16).rotateX(Math.PI / 2), rimColor);
  rim.position.y = 1.29;
  root.add(rim);
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; mesh(kit.round, rimColor, Math.sin(a) * .5, .15, Math.cos(a) * .5, .14, .22, .14, root); }
  // A warm, friendly glow underneath (no flames).
  const ember = new THREE.MeshBasicMaterial({ color: 0xffb36b });
  for (let k = 0; k < 4; k++) mesh(kit.round, ember, Math.sin(k * 1.7) * .3, .06, Math.cos(k * 1.7) * .3, .12, .06, .12, root);
  const brews = [0x7cf2c4, 0xff8fd0, 0xffd36b, 0x9fb4ff].map(color => new THREE.Color(color));
  const liquidMaterial = new THREE.MeshLambertMaterial({ color: brews[0], emissive: brews[0], emissiveIntensity: .55, flatShading: true });
  const liquid = mesh(new THREE.CircleGeometry(.68, 16).rotateX(-Math.PI / 2), liquidMaterial, 0, 1.22, 0, 1, 1, 1, root);
  const pools = [0xa8ffe0, 0xffb3e6, 0xffe39a, 0xc4ceff].map(color => createBubbles(THREE, scene, { count: 24, ceiling: 7, color, opacity: .7, name: 'Cauldron bubbles' }));
  const hit = createHitBox(THREE, root, { radius: 1, y: .8, name: 'cauldron hit area' });
  let brew = 0, next = 0, blend = 0, boil = 0, poured = 0, popped = false, wait = 0;
  const surface = new THREE.Vector3();
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      boil = pulse(t);
      blend = variation ? 0 : smooth((t - .2) / .5);
      while (!variation && poured < 6 && t >= poured * .1) { pools[(brew + poured) % 4].emit(liquid.getWorldPosition(surface), { amount: 3, speed: 1.3, spread: .8, size: .09 }); poured++; }
      if (variation && !popped && t > .3) { popped = true; sparkles.emit(liquid.getWorldPosition(surface).setY(surface.y + .4), { amount: 14, spread: .5, speed: 1.2, tint: brews[brew].getHex(), sphere: 1 }); }
    },
    rest() { boil = 0; if (blend >= 1) brew = next; blend = 0; } });
  return {
    id: 'cauldron', object: root, hit,
    onTap() {
      if (blend > 0) brew = next;
      blend = 0; poured = 0; popped = false;
      next = (brew + 1) % brews.length;
      sound(reaction.trigger() ? 'cauldronPop' : 'cauldron');
    },
    update(dt) {
      reaction.update(dt);
      liquidMaterial.color.copy(brews[brew]).lerp(brews[next], blend);
      liquidMaterial.emissive.copy(liquidMaterial.color);
      liquidMaterial.emissiveIntensity = .55 + boil * .4;
      wait -= dt;
      if (wait <= 0) { wait = reducedMotion() ? 3 : 1.1; pools[brew].emit(liquid.getWorldPosition(surface), { amount: 2, speed: .8, spread: .6, size: .07 }); }
      for (const pool of pools) pool.update(dt);
    },
    reset() { reaction.reset(); brew = 0; next = 0; blend = 0; for (const pool of pools) pool.clear(); },
  };
}

/** A glowing sea anemone. Taps: it closes up, then opens wide and glows; the next glows pink. */
export function createAnemone({ THREE, scene, kit, bubbles, sound = () => {}, reducedMotion = () => false }, { id, x, z, color = 0x6fe0c0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, `Anemone ${id}`, x, seaFloorHeight(x, z), z);
  mesh(new THREE.CylinderGeometry(.42, .5, .55, 9).translate(0, .27, 0), matte(0x8a5aa8), 0, 0, 0, 1, 1, 1, root);
  const tipColors = [new THREE.Color(color), new THREE.Color(0xff9ad8)];
  const tipMaterial = new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .5, flatShading: true });
  const stalk = matte(0xb98ad8);
  const tentacleShape = new THREE.CylinderGeometry(.04, .07, .8, 5).translate(0, .4, 0);
  const tentacles = Array.from({ length: 14 }, (_, k) => {
    const a = k / 14 * TAU, ring = k % 2 ? .32 : .2;
    const pivot = addGroup(THREE, root, 'Anemone tentacle', Math.sin(a) * ring, .52, Math.cos(a) * ring, a);
    mesh(tentacleShape, stalk, 0, 0, 0, 1, k % 2 ? 1 : 1.15, 1, pivot);
    mesh(kit.round, tipMaterial, 0, k % 2 ? .82 : .94, 0, .08, .08, .08, pivot);
    return { pivot, lean: k % 2 ? .75 : .45, phase: k * .7 };
  });
  const hit = createHitBox(THREE, root, { radius: .9, y: .7, name: `${id} hit area` });
  let close = 0, bloom = 0, sway = 0, tint = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) {
      close = smooth(t / .25) * (1 - smooth((t - .3) / .2));
      bloom = smooth((t - .4) / .2) * (1 - smooth((t - .8) / .2));
      tint = variation;
    },
    rest() { close = 0; bloom = 0; } });
  const at = new THREE.Vector3();
  return {
    id, object: root, hit,
    onTap() { sound('anemone'); reaction.trigger(); bubbles?.emit(root.getWorldPosition(at).setY(root.position.y + 1), { amount: 4, spread: .4, size: .05 }); },
    update(dt) {
      reaction.update(dt);
      sway += dt * 1.1;
      const calm = reducedMotion() ? .4 : 1;
      for (const { pivot, lean, phase } of tentacles) pivot.rotation.x = lean * (1 - close * 1.2 + bloom * .45) + Math.sin(sway + phase) * .08 * calm;
      tipMaterial.color.copy(tipColors[0]).lerp(tipColors[1], tint * bloom);
      tipMaterial.emissive.copy(tipMaterial.color);
      tipMaterial.emissiveIntensity = .5 + bloom * 1.1;
    },
    reset() { reaction.reset(); },
  };
}

/** The witch's potion bottle on a rock shelf. Taps: it sparkles and spins; `glow()` lights it when her voice flows in. */
export function createPotion({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { x, z }) {
  const { mesh, matte } = kit;
  const base = seaFloorHeight(x, z);
  const shelf = addGroup(THREE, scene, 'Potion shelf', x, base, z);
  mesh(kit.facet, matte(0x5f5088), 0, .45, 0, .75, .55, .65, shelf);
  const root = addGroup(THREE, shelf, 'Potion bottle', 0, .95, 0);
  const glass = new THREE.MeshLambertMaterial({ color: 0xd9b3ff, emissive: 0xb05cff, emissiveIntensity: .3, transparent: true, opacity: .85, flatShading: true });
  mesh(new THREE.SphereGeometry(.34, 10, 8), glass, 0, .32, 0, 1, 1.05, 1, root);
  mesh(new THREE.CylinderGeometry(.1, .13, .3, 8), glass, 0, .75, 0, 1, 1, 1, root);
  mesh(new THREE.CylinderGeometry(.12, .1, .12, 8), matte(0xb88a5a), 0, .95, 0, 1, 1, 1, root);
  const heart = mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xffe8ff }), 0, .3, 0, .12, .12, .12, root);
  const hit = createHitBox(THREE, shelf, { radius: .8, y: 1.1, name: 'potion hit area' });
  let spin = 0, spinRate = 0, shine = 0, filled = 0, fillTime = 0;
  const duration = 2.2;
  const reaction = createTapReaction({ duration, variations: 1,
    apply(t) { shine = pulse(t); spinRate = pulse(t) * TAU * Math.PI / (2 * duration) * (reducedMotion() ? .2 : 1); },
    rest() { shine = 0; spinRate = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'potion', object: shelf, hit, mouth: () => root.localToWorld(at.set(0, 1, 0)).clone(),
    onTap() { reaction.trigger(); sound('potion'); sparkles.emit(root.getWorldPosition(at).setY(at.y + .4), { amount: 10, spread: .6, tint: 0xf3d1ff }); },
    /** Her voice flows in: the bottle glows bright, then settles. */
    glow() { fillTime = 1.6; },
    update(dt) {
      reaction.update(dt);
      fillTime = Math.max(0, fillTime - dt);
      filled = fillTime > 0 ? pulse(1 - fillTime / 1.6) : 0;
      spin += spinRate * dt;
      root.rotation.y = spin;
      glass.emissiveIntensity = .3 + shine * .6 + filled * 1.2;
      heart.scale.setScalar(.12 + filled * .1 + shine * .04);
    },
    reset() { reaction.reset(); fillTime = 0; spin = 0; },
  };
}

/** A pufferfish. Taps: it puffs up round, then lets the air out in a stream of bubbles. */
export function createPufferfish({ THREE, scene, kit, bubbles, sound = () => {}, reducedMotion = () => false }, { id = 'pufferfish', x, y, z, yaw = 0, color = 0xf2d36b }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, `Pufferfish ${id}`, x, y, z, yaw);
  const body = addGroup(THREE, root, 'Pufferfish body');
  const skin = matte(color), belly = matte(0xfff2c4), spot = matte(0xb98a3a), fin = matte(0xf2a94a);
  mesh(kit.round, skin, 0, 0, 0, .62, .55, .66, body);
  mesh(kit.round, belly, 0, -.2, .05, .5, .36, .55, body);
  for (const [sx, sy, sz] of [[.3, .35, -.1], [-.3, .3, .05], [0, .45, -.3], [.4, .1, -.35], [-.42, .05, -.3]]) mesh(kit.round, spot, sx, sy, sz, .07, .05, .07, body);
  const spikes = [];
  const spikeShape = new THREE.ConeGeometry(.05, .16, 4).translate(0, .08, 0);
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * TAU, up = (k % 4) * .45 - .5;
    const holder = addGroup(THREE, body, 'Pufferfish spike', Math.sin(a) * .58 * Math.cos(up), Math.sin(up) * .52, Math.cos(a) * .58 * Math.cos(up));
    holder.lookAt(holder.position.clone().multiplyScalar(3));
    holder.rotateX(Math.PI / 2);
    holder.add(new THREE.Mesh(spikeShape, spot));
    holder.scale.setScalar(.4);
    spikes.push(holder);
  }
  for (const side of [-1, 1]) {
    mesh(kit.round, matte(0xffffff), side * .28, .2, .5, .14, .15, .1, body);
    mesh(kit.round, matte(0x1b1b2a), side * .28, .2, .58, .07, .08, .05, body);
  }
  mesh(kit.round, matte(0xd9706b), 0, -.04, .66, .07, .05, .04, body);
  const tail = addGroup(THREE, body, 'Pufferfish tail', 0, 0, -.62);
  mesh(new THREE.ConeGeometry(.28, .4, 4).rotateX(-Math.PI / 2), fin, 0, 0, -.15, 1, 1, .4, tail);
  const fins = [-1, 1].map(side => { const f = addGroup(THREE, body, 'Pufferfish fin', side * .6, 0, .05); mesh(kit.facet, fin, side * .1, 0, 0, .14, .1, .05, f); return f; });
  const hit = createHitBox(THREE, root, { radius: .9, name: `${id} hit area` });
  let puff = 0, swimClock = 0, finClock = 0, letOut = 0, released = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 1,
    apply(t) { puff = smooth(t / .3) * (1 - smooth((t - .6) / .3)); letOut = t > .6 && t < .95 ? 1 : 0; },
    rest() { puff = 0; letOut = 0; } });
  const at = new THREE.Vector3();
  return {
    id, object: root, hit,
    onTap() { released = 0; reaction.trigger(); sound('puffer'); },
    update(dt, time) {
      reaction.update(dt);
      swimClock += dt * .8;
      finClock += dt * (5 + puff * 3);
      const calm = reducedMotion() ? .4 : 1;
      const s = 1 + puff * .35 * (reducedMotion() ? .5 : 1);
      body.scale.setScalar(s);
      for (const spike of spikes) spike.scale.setScalar(.4 + puff * .8);
      root.position.y = y + Math.sin(swimClock) * .15 * calm;
      root.rotation.y = yaw + Math.sin(swimClock * .5) * .3 * calm;
      tail.rotation.y = Math.sin(finClock) * .35;
      fins.forEach((f, i) => { f.rotation.y = Math.sin(finClock + i * Math.PI) * .4; });
      if (letOut && released < 4) { released += dt * 6; bubbles?.emit(body.localToWorld(at.set(0, -.04, .75)), { amount: 1, spread: .1, size: .06, speed: 1.2 }); }
    },
    reset() { reaction.reset(); },
  };
}

/**
 * Little music notes that float from the Little Mermaid's mouth into the bottle:
 * her voice going to the witch. `emit(from, to, onArrive)` sends three notes.
 */
export function createVoiceNotes({ THREE, scene, kit }) {
  const material = new THREE.MeshBasicMaterial({ color: 0xffe28a });
  const notes = Array.from({ length: 6 }, () => {
    const note = addGroup(THREE, scene, 'Voice note');
    kit.mesh(kit.round, material, 0, 0, 0, .1, .08, .08, note);
    kit.mesh(kit.box, material, .08, .16, 0, .025, .32, .025, note);
    kit.mesh(kit.box, material, .13, .3, 0, .1, .04, .025, note);
    note.visible = false;
    return { note, age: -1, from: new THREE.Vector3(), to: new THREE.Vector3(), last: false, onArrive: null };
  });
  let cursor = 0;
  const point = new THREE.Vector3();
  return {
    emit(from, to, onArrive) {
      for (let k = 0; k < 3; k++) {
        const n = notes[cursor]; cursor = (cursor + 1) % notes.length;
        n.age = -k * .3; n.from.copy(from); n.to.copy(to); n.last = k === 2; n.onArrive = onArrive;
      }
    },
    update(dt) {
      for (const n of notes) {
        if (n.age < -.9) continue;
        n.age += dt;
        const t = n.age / 1.6;
        n.note.visible = t >= 0 && t < 1;
        if (t >= 1) { n.age = -1; if (n.last) n.onArrive?.(); continue; }
        if (t < 0) continue;
        const k = smooth(t);
        point.copy(n.from).lerp(n.to, k);
        point.y += Math.sin(Math.PI * t) * .7;
        n.note.position.copy(point);
        n.note.rotation.z = Math.sin(n.age * 4) * .25;
        n.note.scale.setScalar(Math.min(1, t * 6) * (1 - Math.max(0, (t - .85) / .15) * .7));
      }
    },
    reset() { for (const n of notes) { n.age = -1; n.note.visible = false; } },
  };
}

/**
 * A friendly little shark circling the cave above everyone's heads: rounded nose,
 * big eyes, a smile. Taps: a swift barrel roll, then a happy tail-flick dash.
 */
export function createShark({ THREE, scene, bubbles, sound = () => {}, reducedMotion = () => false }, { radius = 6.8, y = 3.6, speed = .32, phase = 0 }) {
  const holder = addGroup(THREE, scene, 'Shark');
  const root = addGroup(THREE, holder, 'Shark model');
  root.rotation.order = 'YXZ';
  const body = addGroup(THREE, root, 'Shark body');
  const skin = rgb(0x7f9bb8), back = darker(skin, .2), belly = rgb(0xf2f6f8);
  // A chubby, friendly shark: painted belly, a round nose, soft fins, gills and a wide smile.
  creatureMesh(body, [
    taperedBody([[-1.1, .1, .11, 0], [-.8, .18, .2, 0], [-.3, .33, .36, 0], [.15, .375, .4, 0], [.6, .34, .355, 0], [.95, .25, .24, -.01], [1.15, .15, .13, -.02], [1.24, .04, .04, -.025]],
      (a, z, up) => blend(blend(skin, belly, Math.max(0, Math.min(1, (-up - .1) * 3.5))), back, Math.max(0, up - .35))),
    blade([0, .33, .1], [0, .8, -.24], .42, .04, back),
    ...[-1, 1].flatMap(s => [blade([s * .28, -.16, .32], [s * .74, -.34, -.06], .32, .035, back),
      ...sideEye([s * .235, .1, .86], .088, s, { iris: 0x4a7fa8 }),
      ellipsoid([s * .235, -.03, .94], [.045, .03, .04], blend(skin, rgb(0xff8fa8), .55), { nu: 7, nv: 4 }),
      ...[0, 1, 2].map(k => sweep([[s * (.345 - k * .004), .1, .5 - k * .085], [s * (.372 - k * .002), .01, .47 - k * .085], [s * (.35 - k * .002), -.08, .5 - k * .085]], rounded(.011, .3, .3), rounded(.011, .3, .3), darker(skin, .4), { nu: 4, nv: 4 }))]),
    sweep([-1, -.6, 0, .6, 1].map(k => [k * .185, -.125 + .055 * k * k, 1.1 - .17 * k * k]), rounded(.016, .2, .2), rounded(.014, .2, .2), rgb(0x3a4a5a), { nu: 5, nv: 10 }),
  ], 'Shark skin');
  const tail = addGroup(THREE, body, 'Shark tail', 0, 0, -1);
  creatureMesh(tail, [taperedBody([[-.42, .05, .07, 0], [-.2, .09, .1, 0], [.02, .135, .145, 0]], (a, z, up) => up > 0 ? back : skin),
    blade([0, .02, -.36], [0, .56, -.66], .3, .03, back), blade([0, -.02, -.34], [0, -.36, -.56], .24, .03, back)], 'Shark tail fin');
  root.scale.setScalar(.72); // about 2.2 long: smaller than the Little Mermaid
  const hit = createHitBox(THREE, root, { radius: 1.1, name: 'shark hit area' });
  let angle = phase, swim = 0, roll = 0, rollRate = 0, dash = 0;
  const duration = 2.4;
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .3 : 1;
      rollRate = variation ? 0 : pulse(t) * TAU * Math.PI / (2 * duration) * calm; // one full roll
      dash = variation ? pulse(t) * calm : pulse(t) * .4 * calm;
    },
    rest() { rollRate = 0; dash = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'shark', root: holder, object: root, hit,
    onTap() { sound(reaction.trigger() ? 'sharkDash' : 'shark'); bubbles?.emit(root.getWorldPosition(at), { amount: 6, spread: .6, size: .06 }); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      angle += dt * speed * (1 + dash * 1.6) * calm;
      swim += dt * (3 + dash * 5);
      roll += rollRate * dt;
      root.position.set(Math.sin(angle) * radius, y + Math.sin(angle * 2) * .3, Math.cos(angle) * radius);
      root.rotation.set(Math.cos(angle * 2) * .06, angle + Math.PI / 2, roll + .18);
      tail.rotation.y = Math.sin(swim) * (.3 + dash * .2);
      body.rotation.y = -Math.sin(swim) * .05;
    },
    reset() { reaction.reset(); roll = 0; },
  };
}

/**
 * A friendly crocodile resting on the sea floor: big round eyes on top, a soft
 * green skin and a grin. Taps: it opens its jaws wide in a big grin and swishes
 * its tail; then it lifts its head and paddles its feet.
 */
export function createCrocodile({ THREE, scene, kit, bubbles, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Crocodile', x, seaFloorHeight(x, z), z, yaw);
  root.scale.setScalar(.75); // about 2.3 long: smaller than the Little Mermaid
  const skin = matte(0x5fae5a), belly = matte(0xd8e8a0), ridge = matte(0x4a9448), white = matte(0xffffff), dark = matte(0x1b2333);
  const body = addGroup(THREE, root, 'Crocodile body', 0, .26, 0);
  mesh(kit.round, skin, 0, 0, 0, .42, .22, .7, body);
  mesh(kit.round, belly, 0, -.1, 0, .36, .12, .62, body);
  for (let k = 0; k < 4; k++) mesh(kit.facet, ridge, 0, .2, -.45 + k * .3, .08, .06, .08, body);
  const legs = [];
  for (const [lx, lz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const leg = addGroup(THREE, body, 'Crocodile leg', lx * .38, -.1, lz * .42);
    mesh(kit.round, skin, lx * .08, -.08, 0, .1, .08, .12, leg);
    legs.push({ leg, phase: (lx * lz > 0 ? 0 : Math.PI) });
  }
  const head = addGroup(THREE, body, 'Crocodile head', 0, .02, .68);
  mesh(kit.round, skin, 0, .02, .1, .3, .16, .26, head);
  for (const side of [-1, 1]) { // big friendly eyes on top
    mesh(kit.round, skin, side * .14, .17, .08, .1, .09, .1, head);
    mesh(kit.round, white, side * .14, .21, .14, .07, .07, .06, head);
    mesh(kit.round, dark, side * .14, .22, .18, .035, .04, .03, head);
  }
  const jaw = addGroup(THREE, head, 'Crocodile upper jaw', 0, .04, .22);
  mesh(kit.box, skin, 0, .02, .32, .3, .1, .66, jaw);
  for (const side of [-1, 1]) mesh(kit.round, dark, side * .07, .07, .62, .02, .02, .02, jaw); // nostrils
  for (let k = 0; k < 5; k++) for (const side of [-1, 1]) mesh(new THREE.ConeGeometry(.025, .06, 4).rotateX(Math.PI), white, side * .12, -.05, .12 + k * .11, 1, 1, 1, jaw);
  const lower = addGroup(THREE, head, 'Crocodile lower jaw', 0, -.06, .22);
  mesh(kit.box, belly, 0, -.02, .3, .28, .07, .6, lower);
  mesh(kit.box, matte(0xf28c9c), 0, .02, .25, .2, .02, .4, lower); // pink mouth inside
  const tail = [];
  let parent = body;
  for (let k = 0; k < 3; k++) {
    const seg = addGroup(THREE, parent, 'Crocodile tail', 0, 0, k ? -.36 : -.62);
    mesh(kit.round, skin, 0, 0, -.18, .26 - k * .07, .15 - k * .03, .24, seg);
    mesh(kit.facet, ridge, 0, .14 - k * .03, -.18, .06, .05, .06, seg);
    tail.push(seg);
    parent = seg;
  }
  const hit = createHitBox(THREE, root, { radius: 1.2, y: .4, name: 'crocodile hit area' });
  let grin = 0, lift = 0, swish = 0, swishClock = 0, paddleClock = 0, idle = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      const h = smooth(t / .2) * (1 - smooth((t - .75) / .25));
      grin = variation ? 0 : h * (reducedMotion() ? .5 : 1);
      lift = variation ? h : 0;
      swish = h;
    },
    rest() { grin = 0; lift = 0; swish = 0; } });
  const at = new THREE.Vector3();
  return {
    id: 'crocodile', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'crocPaddle' : 'croc'); bubbles?.emit(head.getWorldPosition(at), { amount: 5, spread: .3, size: .06 }); },
    update(dt) {
      reaction.update(dt);
      idle += dt * .7;
      swishClock += dt * (1 + swish * 3);
      paddleClock += dt * 6 * lift;
      const calm = reducedMotion() ? .4 : 1;
      jaw.rotation.x = -.05 - grin * .55 - Math.max(0, Math.sin(idle * .5)) * .04;
      lower.rotation.x = grin * .15;
      head.rotation.x = -lift * .35 + Math.sin(idle) * .02;
      tail.forEach((seg, k) => { seg.rotation.y = Math.sin(swishClock - k * .7) * (.08 + swish * .25) * calm; });
      for (const { leg, phase } of legs) leg.rotation.x = Math.sin(paddleClock + phase) * .5 * lift;
      body.position.y = .26 + lift * .1;
    },
    reset() { reaction.reset(); },
  };
}
