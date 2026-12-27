import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { createFigure, dressSkirt } from './figure.js';
import { MERMAIDS } from './mermaids.js';

// Scene 10, the upper layer: soft low poly clouds, a rainbow, the daughters of the
// air (light, see-through spirits with gauzy wings) and the sparkling foam that
// rises from the sea up to the clouds. The designs are original.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));

/** A puffy cloud. `root` rides the bounce (put riders on it); the puffs squash and stretch. */
function buildCloud(THREE, parent, material, { x, y, z, size = 1, puffs = 6, random }) {
  const root = addGroup(THREE, parent, 'Cloud', x, y, z);
  const body = addGroup(THREE, root, 'Cloud puffs');
  const geometry = new THREE.IcosahedronGeometry(1, 0);
  for (let k = 0; k < puffs; k++) {
    const a = k / puffs * TAU + random() * .5, r = (.5 + random() * .6) * size;
    const s = (.55 + random() * .45) * size;
    const puff = new THREE.Mesh(geometry, material);
    puff.position.set(Math.cos(a) * r, -.15 * size + random() * .25 * size, Math.sin(a) * r * .7);
    puff.scale.set(s * 1.2, s * .6, s);
    puff.rotation.y = random() * TAU;
    body.add(puff);
  }
  const top = new THREE.Mesh(geometry, material);
  top.scale.set(size * 1.1, size * .55, size * .9);
  top.position.y = .05 * size;
  body.add(top);
  return { root, body };
}

export function cloudMaterial(THREE) {
  return new THREE.MeshLambertMaterial({ color: 0xfff6f2, emissive: 0x4a3038, flatShading: true });
}

/** A tappable cloud: a tap makes it bounce softly, twice, like a pillow. */
export function createCloud({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { id, x, y, z, size = 1, seed = 1, material = cloudMaterial(THREE) }) {
  const { root, body } = buildCloud(THREE, scene, material, { x, y, z, size, random: seededRandom(seed) });
  root.name = `Cloud ${id}`;
  const hit = createHitBox(THREE, root, { radius: size * 1.3, name: `${id} hit area` });
  let bounce = 0, squash = 0;
  const reaction = createTapReaction({ duration: 2.2, variations: 1,
    apply(t) {
      const calm = reducedMotion() ? .4 : 1, fade = 1 - t;
      bounce = Math.sin(t * Math.PI * 2) * fade * calm; // down, up, settle
      squash = Math.sin(t * Math.PI * 4) * fade * calm;
    },
    rest() { bounce = 0; squash = 0; } });
  let drift = seed;
  return {
    id, root, object: root, hit,
    onTap() { reaction.trigger(); sound('cloudBounce'); },
    update(dt) {
      reaction.update(dt);
      drift += dt * .5;
      root.position.y = y + Math.sin(drift) * .08 - bounce * .35 * size;
      body.scale.set(1 + squash * .12, 1 - squash * .16, 1 + squash * .12);
    },
    reset() { reaction.reset(); },
  };
}

/** Far clouds all round the sky: scenery only, batched into a few draw calls. */
export function createCloudRing({ THREE, scene }, { count = 14, seed = 21, material = cloudMaterial(THREE) } = {}) {
  const random = seededRandom(seed);
  const group = addGroup(THREE, scene, 'Far clouds');
  for (let i = 0; i < count; i++) {
    const a = i / count * TAU + random() * .3, r = 24 + random() * 10;
    buildCloud(THREE, group, material, { x: Math.sin(a) * r, y: 6 + random() * 7, z: Math.cos(a) * r, size: 1.8 + random() * 1.6, puffs: 5 + Math.floor(random() * 3), random });
  }
  batchStaticMeshes(THREE, group);
  return group;
}

/**
 * The rainbow: six faceted bands in an arch standing in the sea. A tap lights the
 * colours one after another; the next tap lights them back the other way.
 */
export function createRainbow({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { x, z, radius = 8 }) {
  const root = addGroup(THREE, scene, 'Rainbow', x, 0, z, Math.atan2(-x, -z));
  const colours = [0xff6b6b, 0xffa94d, 0xffe066, 0x8ce99a, 0x74c0fc, 0xb197fc];
  const bands = colours.map((color, i) => {
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .5, depthWrite: false, fog: false });
    const band = new THREE.Mesh(new THREE.TorusGeometry(radius - i * .36, .19, 3, 30, Math.PI), material);
    band.name = 'Rainbow band';
    root.add(band);
    return band;
  });
  const hit = new THREE.Mesh(new THREE.TorusGeometry(radius - .9, 1.6, 4, 16, Math.PI), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'rainbow hit area';
  root.add(hit);
  const glow = bands.map(() => 0);
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) {
      for (let i = 0; i < bands.length; i++) {
        const k = variation ? bands.length - 1 - i : i;
        glow[i] = pulse((t - k * .09) / .5);
      }
    },
    rest() { glow.fill(0); } });
  return {
    id: 'rainbow', root, object: root, hit,
    onTap() { sound(reaction.trigger() ? 'rainbowBack' : 'rainbow'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .5 : 1;
      bands.forEach((band, i) => {
        band.material.opacity = .5 + glow[i] * .45 * calm;
        band.scale.setScalar(1 + glow[i] * .03 * calm);
      });
    },
    reset() { reaction.reset(); },
  };
}

/**
 * Sparkling foam on the sea where the Little Mermaid dived in, and the lights that
 * rise from it up to the clouds, joining the two layers. A tap bursts the foam into
 * many lights that float up; the next tap sends them up in rainbow colours.
 */
export function createFoam({ THREE, scene, sea, sound = () => {}, reducedMotion = () => false }, { x, z, top }) {
  const random = seededRandom(31);
  const root = addGroup(THREE, scene, 'Sea foam', x, 0, z);
  const bits = 34;
  const foam = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8a7a88, flatShading: true }), bits);
  foam.name = 'Foam';
  foam.frustumCulled = false;
  root.add(foam);
  const spots = Array.from({ length: bits }, () => {
    const a = random() * TAU, r = Math.sqrt(random()) * 1.25;
    return { x: Math.cos(a) * r, z: Math.sin(a) * r, size: .1 + random() * .16, phase: random() * TAU };
  });
  const hit = createHitBox(THREE, root, { radius: 1.6, y: .2, name: 'foam hit area' });
  // The rising lights: one instanced mesh, each light on a gentle spiral to `top`.
  const count = 64;
  const lights = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0).scale(.6, 1, .6), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), count);
  lights.name = 'Rising foam lights';
  lights.frustumCulled = false;
  scene.add(lights);
  const pool = Array.from({ length: count }, () => ({ alive: false, age: 0, life: 1, a: 0, r: 0, size: 0, ox: 0, oz: 0 }));
  const matrix = new THREE.Matrix4(), hidden = new THREE.Matrix4().makeScale(0, 0, 0), q = new THREE.Quaternion(), at = new THREE.Vector3(), scale = new THREE.Vector3(), colour = new THREE.Color();
  for (let i = 0; i < count; i++) { lights.setMatrixAt(i, hidden); lights.setColorAt(i, colour.set(0xffffff)); }
  const soft = [0xfff6d0, 0xffffff, 0xffd6e8, 0xd8f4ff];
  const rainbow = [0xff8787, 0xffc078, 0xffe066, 0x8ce99a, 0x74c0fc, 0xb197fc];
  let cursor = 0;
  function rise(amount, palette, delay = 0) {
    for (let n = 0; n < amount; n++) {
      const light = pool[cursor];
      const a = random() * TAU, r = Math.sqrt(random()) * 1.1;
      Object.assign(light, { alive: true, age: -delay - n * .05, life: 3.4 + random() * 1.2, a: random() * TAU, r: .25 + random() * .5,
        size: .07 + random() * .08, ox: Math.cos(a) * r, oz: Math.sin(a) * r });
      lights.setColorAt(cursor, colour.set(palette[Math.floor(random() * palette.length)]));
      cursor = (cursor + 1) % count;
    }
    lights.instanceColor.needsUpdate = true;
  }
  let puff = 0, next = 0, time = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2, apply(t) { puff = pulse(t); }, rest() { puff = 0; } });
  return {
    id: 'foam', root, object: root, hit,
    onTap() {
      const variation = reaction.trigger();
      rise(reducedMotion() ? 10 : 24, variation ? rainbow : soft);
      sound('foamRise');
    },
    update(dt) {
      reaction.update(dt);
      time += dt;
      next -= dt;
      if (next <= 0) { next = reducedMotion() ? .9 : .32; rise(1, soft); } // a steady thin stream
      for (let i = 0; i < bits; i++) {
        const s = spots[i], wx = x + s.x, wz = z + s.z;
        const k = s.size * (1 + puff * .6) * (.85 + Math.sin(time * 1.3 + s.phase) * .15);
        at.set(s.x, sea.height(wx, wz) + .02 + puff * .15, s.z);
        foam.setMatrixAt(i, matrix.compose(at, q.identity(), scale.set(k * 1.4, k * .6, k * 1.4)));
      }
      foam.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < count; i++) {
        const light = pool[i];
        if (!light.alive) continue;
        light.age += dt;
        if (light.age < 0) continue;
        if (light.age >= light.life) { light.alive = false; lights.setMatrixAt(i, hidden); continue; }
        const k = light.age / light.life, ease = k * k * (3 - 2 * k), spin = light.a + light.age * 1.4;
        const spread = light.r * (1 - k * .6);
        at.set(x + light.ox * (1 - k) + (top.x - x) * ease + Math.cos(spin) * spread,
          .1 + (top.y - .1) * k,
          z + light.oz * (1 - k) + (top.z - z) * ease + Math.sin(spin) * spread);
        const grow = Math.sin(Math.PI * Math.min(1, k * 1.15)) * light.size + .02;
        q.setFromAxisAngle(scale.set(0, 1, 0), spin);
        lights.setMatrixAt(i, matrix.compose(at, q, scale.setScalar(grow)));
      }
      lights.instanceMatrix.needsUpdate = true;
    },
    reset() {
      reaction.reset(); time = 0; next = 0;
      for (let i = 0; i < count; i++) { pool[i].alive = false; lights.setMatrixAt(i, hidden); }
      lights.instanceMatrix.needsUpdate = true;
    },
  };
}

// A daughter of the air: a person of figure.js in a long flowing dress, made light and
// see-through, glowing softly, with gauzy wings on her back.
function buildSpirit(THREE, { id, height, headSize, skin, eyes = '#6a8fc0', hair, dress, hem, wing }) {
  const character = createFigure({
    version: 1, id,
    body: { preset: 'female', height, headSize },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.25, eyeColor: eyes },
    skin: { color: skin },
    hair,
    clothing: { top: { style: 'sleeveless_vest', color: dress }, bottom: { style: 'shorts', color: dress }, footwear: { style: 'barefoot' } },
  }, { skirt: true, lowNeck: true, trim: hem, collar: hem, necklace: 0xffffff, bangles: 0xffffff, pearls: 0xffffff, flower: hem });
  const k = height / 2, scaled = rows => rows.map(row => row.map(v => v * k));
  const skirt = new THREE.Mesh(dressSkirt(scaled([[-1.08, .6, .56], [-.8, .52, .48], [-.5, .41, .37], [-.2, .29, .26], [0, .225, .19], [.12, .17, .135], [.2, .145, .115]]), { color: dress, low: wing, trim: hem }),
    new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, roughness: .8 }));
  skirt.name = 'Spirit dress';
  character.joints.get('hips').add(skirt);
  // Wings: two gauzy pairs on her back, pointed and gently scalloped like a dragonfly's.
  const wingMaterial = new THREE.MeshBasicMaterial({ color: wing, transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false });
  const wings = [];
  const outlinePoints = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU, r = 1 + .035 * Math.cos(a * 11); return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r * (.62 + .38 * Math.cos(a / 2) ** 2) * (1 - .25 * Math.max(0, -Math.cos(a)))); });
  const shape = new THREE.ShapeGeometry(new THREE.Shape(outlinePoints));
  for (const side of [-1, 1]) {
    const pivot = addGroup(THREE, character.joints.get('chest'), 'Spirit wing', side * .05 * k, .05 * k, -.17 * k);
    for (const [y, sx, sy, tilt] of [[.14, .38, .2, .55], [-.13, .27, .15, -.45]]) for (const [size, off] of [[1, 0], [.62, .006]]) { // a paler inner panel in each
      const leaf = new THREE.Mesh(shape, wingMaterial);
      leaf.scale.set(side * sx * k * size, sy * k * size, 1);
      leaf.position.set(side * sx * k * .92, y * k, off * k);
      leaf.rotation.z = side * tilt;
      pivot.add(leaf);
    }
    wings.push({ pivot, side });
  }
  // Light and see-through, with a soft glow of its own.
  const airy = new Set();
  character.root.traverse(node => { if (node.isMesh && node.material !== wingMaterial) airy.add(node.material); });
  for (const material of airy) {
    material.transparent = true;
    material.opacity = .86;
    if (material !== skirt.material) material.side = THREE.FrontSide;
    material.emissive.set(dress).multiplyScalar(.2);
  }
  return { character, skirt, wings };
}

const flutter = (wings, phase, amount) => { for (const { pivot, side } of wings) pivot.rotation.y = side * (.35 + Math.sin(phase) * amount); };

/**
 * The Little Mermaid as a daughter of the air, floating on a cloud. Taps: she spins,
 * leaving a trail of sparkles; then she sends a breeze of kind wishes down to the sea.
 */
export function createSkyMermaid({ THREE, scene, sparkles, sound = () => {}, reducedMotion = () => false }, { x, y, z, yaw = 0 }) {
  const look = MERMAIDS[0];
  const { character, skirt, wings } = buildSpirit(THREE, { id: 'little-mermaid', height: 2.2, headSize: look.headSize, skin: look.skin, eyes: look.eyes, hair: look.hair,
    dress: '#bff3ef', hem: 0xff9ec4, wing: 0xc8f4ff });
  const root = addGroup(THREE, scene, 'Little Mermaid, daughter of the air', x, y, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character);
  const hit = createHitBox(THREE, root, { radius: 1.1, y: 1.1, name: 'little-mermaid hit area' });
  const duration = 2.6;
  let spin = 0, spinRate = 0, twirl = 0, wish = 0, open = 0, float = 0, beat = 0, trail = 0, breeze = 0;
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .25 : 1;
      twirl = variation ? 0 : hold(t, 0, .8);
      spinRate = variation ? 0 : pulse(t) * TAU * Math.PI / (2 * duration) * calm; // one full, gentle turn
      wish = variation ? hold(t, 0, .42) : 0; // hands to her heart...
      open = variation ? hold(t, .38, .78) : 0; // ...then open wide toward the sea
    },
    rest() { twirl = 0; spinRate = 0; wish = 0; open = 0; } });
  const hand = new THREE.Vector3();
  // Story travel (scene 10's opening): `appear` grows her in from nothing (0) to her
  // full size (1) as the foam's lights reach her cloud; `x`/`y`/`z` carry her off it.
  const travel = { appear: 1, x: 0, y: 0, z: 0 };
  return {
    id: 'little-mermaid', root, object: root, hit, character, travel,
    get busy() { return reaction.active; },
    onTap() { trail = 0; breeze = 0; sound(reaction.trigger() ? 'breeze' : 'spiritSpin'); },
    update(dt) {
      reaction.update(dt);
      root.visible = travel.appear > .01;
      root.scale.setScalar(Math.max(.01, travel.appear));
      const calm = reducedMotion() ? .4 : 1;
      float += dt * 1.1; beat += dt * (2.4 + twirl * 1.6);
      spin += spinRate * dt;
      root.rotation.y = yaw + spin;
      root.position.set(x + travel.x, y + .12 + Math.sin(float) * .1 * calm + twirl * .25 + travel.y, z + travel.z);
      character.reset();
      character.life(dt);
      turn('spine', -.04 + Math.sin(float * .5) * .03 * calm);
      turn('head', -.08, Math.sin(float * .4) * .15 * calm, Math.sin(float) * .05 * calm);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        // Idle: arms a little out, as if gliding on the air. Spin: arms rise high.
        turn(`${side}Shoulder`, -.25 - 2.2 * twirl - .9 * wish - .9 * open, 0, sign * (.55 + .08 * Math.sin(float) - .3 * twirl - .35 * wish + .5 * open));
        turn(`${side}Elbow`, -.35 - .4 * twirl - 1.4 * wish + .25 * open);
      }
      turn('head', -.2 * open + .1 * wish);
      turn('leftHip', .12); turn('rightHip', -.05); turn('leftKnee', .2); // toes pointed, floating
      skirt.scale.set(1 + twirl * .35, 1, 1 + twirl * .35);
      flutter(wings, beat, .12 + twirl * .1);
      if (twirl > .2 && sparkles) { // the sparkle trail from her hands
        trail -= dt;
        if (trail <= 0) {
          trail = .06;
          for (const side of ['leftHand', 'rightHand']) {
            const joint = character.joints.get(side) ?? character.joints.get(side.replace('Hand', 'Wrist'));
            if (joint) sparkles.emit(joint.getWorldPosition(hand), { amount: 1, spread: .05, speed: .15, size: .1, life: 1.1, tint: side === 'leftHand' ? 0xfff3b0 : 0xffc8e0 });
          }
        }
      }
      if (open > .3 && sparkles) { // a breeze of wishes drifting down toward the sea
        breeze -= dt;
        if (breeze <= 0) {
          breeze = .08;
          root.getWorldPosition(hand);
          sparkles.emit({ x: hand.x, y: hand.y + 1.2, z: hand.z + .5 }, { amount: 2, spread: .8, speed: .4, size: .09, life: 1.4, tint: 0xd8f4ff });
        }
      }
    },
    reset() { reaction.reset(); spin = 0; travel.appear = 1; travel.x = travel.y = travel.z = 0; },
  };
}

export const SPIRIT_LOOKS = Object.freeze([
  Object.freeze({ height: 1.48, headSize: 1.12, skin: '#e3b08c', hair: { style: 'ponytail', color: '#f6e7b8' }, dress: '#e9d8ff', hem: 0xb69cff, wing: 0xf0e0ff }),
  Object.freeze({ height: 1.45, headSize: 1.12, skin: '#8d5a3c', hair: { style: 'bun', color: '#2a1f2a' }, dress: '#ffe0ec', hem: 0xff9ec4, wing: 0xffe0f0 }),
  Object.freeze({ height: 1.46, headSize: 1.12, skin: '#f1c7a5', hair: { style: 'long', color: '#c97a4a' }, dress: '#d8f4ff', hem: 0x74c0fc, wing: 0xd8f4ff }),
  Object.freeze({ height: 1.44, headSize: 1.12, skin: '#c98b62', hair: { style: 'short', color: '#3a2a20' }, dress: '#fff2c8', hem: 0xffc078, wing: 0xfff6d8 }),
]);

/**
 * Two other daughters of the air, holding hands and slowly turning on their cloud.
 * Taps: they whirl round together; then they swing their joined hands and kick up their heels.
 */
export function createSpiritPair({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { id, x, y, z, looks, phase = 0 }) {
  const root = addGroup(THREE, scene, `Daughters of the air ${id}`, x, y, z);
  const gap = .32;
  const spirits = looks.map((look, i) => {
    const sign = i ? 1 : -1; // left spirit at -x reaches with her left hand (+x), right one with her right hand
    const spirit = buildSpirit(THREE, { id: `${id}-${i}`, ...look });
    const holder = addGroup(THREE, root, 'Daughter of the air', sign * gap, 0, 0, sign * -.25);
    holder.add(spirit.character.root);
    return { ...spirit, holder, sign, turn: createRigRotator(spirit.character) };
  });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(.07, 0), new THREE.MeshBasicMaterial({ color: 0xfff6c8 }));
  orb.position.set(0, .82, .08);
  root.add(orb);
  const hit = createHitBox(THREE, root, { radius: .95, y: .8, name: `${id} hit area` });
  const duration = 2.6;
  let turnAngle = phase, whirl = 0, lift = 0, swing = 0, swingPhase = 0, float = phase, beat = phase;
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .25 : 1;
      whirl = variation ? 0 : pulse(t) * TAU * Math.PI / (2 * duration) * calm; // one extra turn
      lift = variation ? 0 : hold(t, 0, .8);
      swing = variation ? hold(t, 0, .75, .25) * calm : 0;
    },
    rest() { whirl = 0; lift = 0; swing = 0; } });
  return {
    id, root, object: root, hit,
    onTap() { sound(reaction.trigger() ? 'spiritsDance' : 'spiritsTwirl'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      turnAngle += dt * .22 * calm + whirl * dt;
      float += dt * 1.2; beat += dt * 2.6; swingPhase += dt * 4.8;
      root.rotation.y = turnAngle;
      root.position.y = y + .1 + Math.sin(float) * .08 * calm + lift * .3;
      for (const { character, turn, sign, wings, skirt } of spirits) {
        character.reset();
        character.life(dt);
        const hand = sign < 0 ? 'left' : 'right', free = sign < 0 ? 'right' : 'left', out = -sign; // left uses +z for "out"
        const sway = Math.sin(swingPhase) * swing;
        turn(`${hand}Shoulder`, -.35 - .55 * sway - .6 * lift, 0, out * -(.9 - .15 * lift)); // reaching to her friend
        turn(`${hand}Elbow`, -.15);
        turn(`${free}Shoulder`, -.2 - 2 * lift, 0, -out * -(.45 + .2 * Math.sin(float)));
        turn(`${free}Elbow`, -.3);
        turn('head', -.06, sign * .2, sign * -.06);
        turn('spine', Math.sin(float * .5) * .03 * calm);
        // Heels kick up behind as they swing.
        turn('leftHip', .1 + .45 * swing * Math.max(0, Math.sin(swingPhase))); turn('rightHip', .05 + .45 * swing * Math.max(0, -Math.sin(swingPhase)));
        turn('leftKnee', .25 + .5 * swing); turn('rightKnee', .2 + .5 * swing);
        skirt.scale.set(1 + lift * .25, 1, 1 + lift * .25);
        flutter(wings, beat + sign, .12 + lift * .1);
      }
    },
    reset() { reaction.reset(); },
  };
}

/** Sea birds gliding round high above: scenery, slow wing beats. */
export function createGulls({ THREE, scene, reducedMotion = () => false }, { count = 5, radius = 13, y = 9 } = {}) {
  const random = seededRandom(44);
  const white = new THREE.MeshLambertMaterial({ color: 0xfafafa, flatShading: true }), tip = new THREE.MeshLambertMaterial({ color: 0x5a6070, flatShading: true });
  const body = new THREE.ConeGeometry(.12, .7, 5).rotateX(Math.PI / 2), wing = new THREE.BoxGeometry(.7, .03, .22).translate(.35, 0, 0);
  const birds = Array.from({ length: count }, (_, i) => {
    const root = addGroup(THREE, scene, 'Gull', 0, 0, 0);
    root.add(new THREE.Mesh(body, white));
    const wings = [-1, 1].map(side => {
      const pivot = addGroup(THREE, root, 'Gull wing', side * .06, .04, 0);
      const piece = new THREE.Mesh(wing, side < 0 ? tip : white);
      piece.scale.x = side;
      pivot.add(piece);
      return { pivot, side };
    });
    return { root, wings, angle: i / count * TAU, r: radius * (.8 + random() * .4), y: y + random() * 3, speed: .16 + random() * .08, beat: random() * TAU };
  });
  return {
    update(dt) {
      const calm = reducedMotion() ? .4 : 1;
      for (const bird of birds) {
        bird.angle += dt * bird.speed * calm;
        bird.beat += dt * 3.2;
        bird.root.position.set(Math.sin(bird.angle) * bird.r, bird.y + Math.sin(bird.angle * 3) * .4, Math.cos(bird.angle) * bird.r);
        bird.root.rotation.set(0, bird.angle + Math.PI / 2, -.18);
        for (const { pivot, side } of bird.wings) pivot.rotation.z = side * (.15 + Math.sin(bird.beat) * .4);
      }
    },
  };
}
