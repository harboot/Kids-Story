import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { creatureMesh, fishParts } from './creature-shapes.js';
import { surface } from './sculpt.js';

// Fish and jellyfish of "Life Under the Sea". Models face +Z. Each factory
// returns { id, root, hit, onTap, update(dt, time), reset() }.
const TAU = Math.PI * 2;
const DART = 2; // seconds a tapped fish darts or loops

/** One fish: the painted body, the tail fin on its own pivot and the point of its mouth. `fine` is for AR. */
export function buildFish({ THREE }, parent, kind, name, { fine = false } = {}) {
  const { parts, tail: tailParts, size: [, h, len] } = fishParts(kind, { fine });
  const root = addGroup(THREE, parent, name);
  const body = addGroup(THREE, root, `${name} body`);
  creatureMesh(body, parts, `${name} skin`, { fine });
  const tail = addGroup(THREE, body, `${name} tail`, 0, 0, -len * .92);
  creatureMesh(tail, tailParts, `${name} tail fin`, { fine });
  const mouth = addGroup(THREE, body, `${name} mouth`, 0, -h * .05, len * 1.02);
  return { root, body, tail, mouth };
}

/**
 * A fish (or a small school) circling the diorama. The leader is the tap target;
 * school members follow the same path. Taps alternate: bubbles from every mouth with
 * a dart forward, then bubbles with a loop-the-loop.
 */
export function createFishSchool(ctx, { id, kind, count = 1, radius, height, speed, phase = 0, scale = 1 }) {
  const { THREE, scene, bubbles, sound = () => {}, reducedMotion = () => false } = ctx;
  const root = addGroup(THREE, scene, `Fish school ${id}`);
  const fish = Array.from({ length: count }, (_, i) => {
    const model = buildFish(ctx, root, kind, i ? `${kind} fish ${i + 1}` : `${kind} fish`);
    model.root.scale.setScalar(scale * (i ? .85 : 1));
    return { ...model, lag: i * .32, offset: (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .35, lift: (i % 2) * .25 };
  });
  const leader = fish[0];
  const hit = createHitBox(THREE, leader.body, { radius: .55, name: `${id} hit area` });
  let gathered = null, angle = phase, boost = 0, wagBoost = 0, loop = 0, wag = 0;
  const reaction = createTapReaction({ duration: DART, variations: 2,
    apply(t, variation) {
      boost = pulse(t) * (reducedMotion() ? .5 : variation ? .8 : 2.6);
      wagBoost = pulse(t) * 2;
      loop = variation && !reducedMotion() ? -t * TAU : 0;
    },
    rest() { boost = 0; wagBoost = 0; loop = 0; } });
  const mouthPoint = new THREE.Vector3();
  function place(time) {
    const direction = Math.sign(speed);
    for (const member of fish) {
      // Gathered, the school circles someone closely (the same speed through the water).
      const r = gathered ? gathered.radius + member.offset * .4 : radius + member.offset;
      const a = gathered ? (angle - phase) * radius / gathered.radius + phase - member.lag * direction * 2.2 : angle - member.lag * direction;
      const c = gathered?.center;
      member.root.position.set((c?.[0] ?? 0) + Math.sin(a) * r, (c?.[1] ?? height) + member.lift + Math.sin(time * .8 + a) * .18, (c?.[2] ?? 0) + Math.cos(a) * r);
      member.root.rotation.y = Math.atan2(Math.cos(a) * direction, -Math.sin(a) * direction);
    }
  }
  place(0);
  return {
    id, root, object: leader.root, hit,
    /** Circles `center` at `radius` (Watch mode) until called with nothing. */
    gather(center = null, radius = 1.3) { gathered = center && { center, radius }; },
    /**
     * Where the leader will be ({ x, y, z, yaw }) `seconds` from now when it is tapped at
     * the times `taps` from now: a tap's camera moment travels along with it.
     */
    ahead(seconds, taps = []) {
      let way = seconds;
      taps.forEach((at, i) => {
        const strength = (reaction.variation + 1 + i) % 2 ? .8 : 2.6; // as in the reaction
        way += strength * DART / Math.PI * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, (seconds - at) / DART))));
      });
      const a = angle + speed / radius * way, direction = Math.sign(speed);
      return { x: Math.sin(a) * radius, y: height, z: Math.cos(a) * radius, yaw: Math.atan2(Math.cos(a) * direction, -Math.sin(a) * direction), angle: a };
    },
    onTap() {
      const variation = reaction.trigger();
      for (const member of fish) bubbles.emit(member.mouth.getWorldPosition(mouthPoint), { amount: 5, speed: 1.2, spread: .05, size: .05 });
      sound(variation ? 'loop' : 'dart');
      sound('bubbles');
    },
    update(dt, time) {
      reaction.update(dt);
      angle += speed / radius * (1 + boost) * dt;
      place(time);
      const calm = reducedMotion() ? .4 : 1;
      wag += dt * (6 + wagBoost * 2.5); // Accumulated, so a faster wag never jumps.
      for (const member of fish) {
        member.tail.rotation.y = Math.sin(wag + member.lag * 4) * .45 * calm;
        member.body.rotation.x = loop;
      }
    },
    reset() { reaction.reset(); gathered = null; angle = phase; place(0); },
  };
}

/** A jellyfish drifting up and down; the bell pulses. Taps alternate: a strong pulse upward, then a glowing twirl. */
export function createJellyfish({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { id, x, z, y, color = 0xff9ad5 }) {
  const root = addGroup(THREE, scene, `Jellyfish ${id}`, x, y, z);
  const material = new THREE.MeshLambertMaterial({ color, transparent: true, opacity: .72, flatShading: true, emissive: color, emissiveIntensity: .15 });
  const bell = new THREE.Mesh(surface(24, 8, (u, v) => { // a scalloped bell that curls in at its rim
    const a = u * TAU, f = v * 1.75, r = .42 * Math.sin(f) * (1 + .05 * v * v * Math.cos(a * 8));
    return [r * Math.sin(a), .42 * Math.cos(f) + .025 * v ** 4 * Math.cos(a * 8), r * Math.cos(a)];
  }, [1, 1, 1]), material);
  bell.name = 'Jellyfish bell';
  root.add(bell);
  addJellyCore(THREE, kit, root, color);
  const strands = [];
  const strand = new THREE.CylinderGeometry(.018, .01, 1, 4).translate(0, -.5, 0);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU;
    const s = new THREE.Mesh(strand, kit.matte(0xffc4e8));
    s.position.set(Math.cos(a) * .25, 0, Math.sin(a) * .25);
    s.scale.y = .7 + (i % 3) * .25;
    root.add(s);
    strands.push({ s, a });
  }
  const hit = createHitBox(THREE, root, { radius: .6, y: -.15, name: `${id} hit area` });
  let rise = 0, squeeze = 0, twirl = 0;
  const reaction = createTapReaction({ duration: 2, variations: 2,
    apply(t, variation) {
      squeeze = variation ? pulse(t) * .4 : pulse(t * 2 % 1);
      rise = pulse(t) * (reducedMotion() ? .2 : variation ? .3 : .9);
      twirl = variation && !reducedMotion() ? t * TAU : 0;
      material.emissiveIntensity = .15 + (variation ? pulse(t) * .8 : 0);
    },
    rest() { squeeze = 0; rise = 0; twirl = 0; material.emissiveIntensity = .15; } });
  return {
    id, root, object: root, hit,
    onTap() { sound(reaction.trigger() ? 'jellyGlow' : 'jelly'); },
    update(dt, time) {
      reaction.update(dt);
      root.rotation.y = twirl;
      const beat = (Math.sin(time * 2.4 + x) + 1) / 2;
      bell.scale.set(1 - beat * .12 - squeeze * .25, 1 + beat * .1 + squeeze * .3, 1 - beat * .12 - squeeze * .25);
      root.position.y = y + Math.sin(time * .5 + z) * .35 + rise;
      for (const { s, a } of strands) s.rotation.set(Math.sin(time * 2 + a) * .2, 0, Math.cos(time * 1.7 + a) * .2);
    },
    reset() { reaction.reset(); },
  };
}

// The jellyfish's inner glow: a small opaque core so it reads against bright water.
function addJellyCore(THREE, kit, parent, color) {
  const core = new THREE.Mesh(kit.round, kit.matte(color));
  core.position.y = .12;
  core.scale.set(.2, .14, .2);
  parent.add(core);
}
