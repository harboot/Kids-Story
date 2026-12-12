import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';

// Fish and jellyfish of "Life Under the Sea". Models face +Z. Each factory
// returns { id, root, hit, onTap, update(dt, time), reset() }.
const TAU = Math.PI * 2;

const FISH = {
  clown: { body: 0xff8a2a, fin: 0xff6a1a, stripe: 0xffffff, size: [.22, .26, .42] },
  tang: { body: 0x2f6fe0, fin: 0xffd23f, stripe: 0x1d3f8f, size: [.12, .34, .46] },
  yellow: { body: 0xffd23f, fin: 0xffe680, stripe: 0xf2a93b, size: [.12, .34, .46] },
  puffer: { body: 0xffd84a, fin: 0xf2b134, stripe: 0xc98a2a, size: [.3, .3, .34] },
};

export function buildFish({ THREE, kit }, parent, kind, name) {
  const { matte, mesh } = kit, look = FISH[kind], [w, h, len] = look.size;
  const root = addGroup(THREE, parent, name);
  const body = addGroup(THREE, root, `${name} body`);
  mesh(kit.round, matte(look.body), 0, 0, 0, w, h, len, body);
  if (kind === 'clown') for (const z of [.18, -.12]) mesh(kit.round, matte(look.stripe), 0, 0, z, w * 1.06, h * (1.04 - Math.abs(z)), .05, body);
  if (kind === 'tang' || kind === 'yellow') mesh(kit.round, matte(look.stripe), 0, h * .1, .05, w * 1.05, h * .55, len * .6, body);
  if (kind === 'puffer') for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU;
    mesh(kit.facet, matte(look.stripe), Math.cos(a) * w * .95, Math.sin(a) * h * .5 + h * .2, -.02, .035, .035, .035, body);
  }
  const fin = new THREE.ConeGeometry(1, 1, 4).rotateX(Math.PI / 2).translate(0, 0, -.5);
  const tail = addGroup(THREE, body, `${name} tail`, 0, 0, -len * .92);
  mesh(fin, matte(look.fin), 0, 0, 0, .025, h * .85, len * .65, tail);
  mesh(fin, matte(look.fin), 0, h * .9, -.02, .02, h * .45, len * .5, body).rotation.x = -.5;
  for (const side of [-1, 1]) {
    mesh(kit.round, matte(0xffffff), side * w * .72, h * .25, len * .58, .07, .07, .07, body);
    mesh(kit.round, matte(0x1b1b2a), side * w * .78, h * .26, len * .63, .038, .038, .038, body);
    const pectoral = mesh(fin, matte(look.fin), side * w * .9, -h * .2, len * .1, .015, h * .3, len * .3, body);
    pectoral.rotation.y = side * .5;
  }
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
  let angle = phase, boost = 0, wagBoost = 0, loop = 0, wag = 0;
  const reaction = createTapReaction({ duration: 2, variations: 2,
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
      const a = angle - member.lag * direction, r = radius + member.offset;
      member.root.position.set(Math.sin(a) * r, height + member.lift + Math.sin(time * .8 + a) * .18, Math.cos(a) * r);
      member.root.rotation.y = Math.atan2(Math.cos(a) * direction, -Math.sin(a) * direction);
    }
  }
  place(0);
  return {
    id, root, object: leader.root, hit,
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
    reset() { reaction.reset(); angle = phase; place(0); },
  };
}

/** A jellyfish drifting up and down; the bell pulses. Taps alternate: a strong pulse upward, then a glowing twirl. */
export function createJellyfish({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { id, x, z, y, color = 0xff9ad5 }) {
  const root = addGroup(THREE, scene, `Jellyfish ${id}`, x, y, z);
  const material = new THREE.MeshLambertMaterial({ color, transparent: true, opacity: .72, flatShading: true, emissive: color, emissiveIntensity: .15 });
  const bell = new THREE.Mesh(new THREE.SphereGeometry(.42, 9, 5, 0, TAU, 0, Math.PI / 2), material);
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
