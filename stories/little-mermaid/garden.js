import { createGroundMesh } from '../../core/terrain.js';
import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createSplash } from '../../core/effects/splash.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { createPrinceCharacter } from './ship.js';
import { MERMAIDS } from './mermaids.js';

// Scene 8: the palace garden on a sunny morning. A flat lawn with marble paths,
// a ring of hedges, trees beyond, and the people and things of the garden.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
export const GARDEN = Object.freeze({ lawn: 0x7fc46a, path: 0xeee6d6, hedge: 0x3f8f4e, sky: 0x8fd3f5, horizon: 0xfff0d0, fog: 0xe8f4ff });

/** Lawn, paths, hedges, trees and the morning sky. The ground is flat (y = 0). */
export function createGarden({ THREE, scene, kit }) {
  const { mesh, matte } = kit;
  const random = seededRandom(8);
  const lawn = new THREE.Color(GARDEN.lawn), path = new THREE.Color(GARDEN.path), dark = new THREE.Color(0x5fa64f);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [60, 60], name: 'Garden lawn',
    tint(x, z, color) {
      const onPath = Math.abs(x) < 1.1 && z < 4 || Math.abs(Math.hypot(x, z) - 6) < .7;
      return onPath ? color.copy(path) : color.copy(lawn).lerp(dark, .5 + .5 * Math.sin(x * .8) * Math.sin(z * .7));
    },
  }));
  const domeGeometry = new THREE.SphereGeometry(80, 24, 12);
  const low = new THREE.Color(GARDEN.horizon), high = new THREE.Color(GARDEN.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 30))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Morning sky';
  dome.renderOrder = -1;
  scene.add(dome);

  const group = addGroup(THREE, scene, 'Garden scenery');
  // A ring of low hedges (low enough for the portrait camera to look over).
  const hedge = matte(GARDEN.hedge);
  for (let i = 0; i < 30; i++) {
    const a = i / 30 * TAU;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI))) < .45) continue; // open toward the palace
    mesh(kit.box, hedge, Math.sin(a) * 12.5, .45, Math.cos(a) * 12.5, 2.4, .9, .8, group).rotation.y = a;
  }
  // Trees beyond: round trees and slim cypresses.
  const trunk = matte(0x8a6440), leaf = [0x3f8f4e, 0x55a85c, 0x357d44, 0x2f6f3e].map(matte);
  const cypress = new THREE.ConeGeometry(.7, 1, 6).translate(0, .5, 0);
  for (let i = 0; i < 30; i++) {
    const a = random() * TAU, r = 17.5 + random() * 8, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (z < -12 && Math.abs(x) < 13) continue; // where the palace stands
    const h = 3 + random() * 2.5;
    if (i % 3 === 0) mesh(cypress, leaf[3], x, 0, z, 1, h * 1.4, 1, group);
    else {
      mesh(kit.round, trunk, x, h * .3, z, .2, h * .3, .2, group);
      for (let k = 0; k < 3; k++) mesh(kit.facet, leaf[k], x + (k - 1) * .6, h * .75 + (k % 2) * .5, z + (k - 1) * .3, h * .33, h * .28, h * .33, group);
    }
  }
  // Flower pots by the steps and along the path.
  const pot = matte(0xc8744a), bloom = [0xff7aa8, 0xffd166, 0xffffff].map(matte);
  for (const [x, z] of [[-1.6, -3.3], [1.6, -3.3], [-1.6, 3.2], [1.6, 3.2]]) {
    mesh(new THREE.CylinderGeometry(.32, .24, .5, 8).translate(0, .25, 0), pot, x, 0, z, 1, 1, 1, group);
    for (let k = 0; k < 5; k++) mesh(kit.round, bloom[k % 3], x + Math.sin(k * 1.3) * .18, .6 + (k % 2) * .08, z + Math.cos(k * 1.3) * .18, .1, .1, .1, group);
  }
  batchStaticMeshes(THREE, group);
  const sparkles = createSparkles(THREE, scene, { count: 64 });
  return { sparkles, height: () => 0, update(dt) { sparkles.update(dt); }, reset() { sparkles.clear(); } };
}

/** The Little Mermaid with legs: the Universal Humanoid in her colours, with a flowing dress (scenes 8 and 9). */
export function createDressedMermaid(THREE) {
  const look = MERMAIDS[0];
  const character = createHumanoidCharacter({
    version: 1, id: 'little-mermaid',
    body: { preset: 'female', height: look.height, headSize: look.headSize },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.25 },
    skin: { color: look.skin },
    hair: look.hair,
    clothing: { top: { style: 'sleeveless_vest', color: look.top }, bottom: { style: 'shorts', color: '#7fe3e0' }, footwear: { style: 'barefoot' } },
  });
  // The dress: a soft bell-shaped skirt in the colours of her old tail. It starts at
  // her waist, just over the hem of her top, and is closed at the top (the cap sits
  // inside her body), so no gap shows round the waist from any side or from above.
  const skirtMaterial = new THREE.MeshLambertMaterial({ color: 0x5fd6d2, side: THREE.DoubleSide, flatShading: true });
  const profile = [[0, .16], [.16, .16], [.19, .12], [.215, .03], [.26, -.1], [.33, -.27], [.42, -.47], [.5, -.66], [.55, -.8]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const skirt = new THREE.Mesh(new THREE.LatheGeometry(profile, 18), skirtMaterial);
  skirt.name = 'Dress skirt';
  character.joints.get('hips').add(skirt);
  const trim = new THREE.MeshLambertMaterial({ color: 0xff9ec4, flatShading: true });
  const hem = new THREE.Mesh(new THREE.TorusGeometry(.55, .035, 4, 18).rotateX(Math.PI / 2), trim);
  hem.position.y = -.82;
  skirt.add(hem);
  const sash = new THREE.Mesh(new THREE.TorusGeometry(.175, .035, 4, 18).rotateX(Math.PI / 2), trim); // a sash at the waist
  sash.position.y = .14;
  skirt.add(sash);
  return { character, skirt };
}

/** The Little Mermaid with legs and a flowing dress. Taps: she twirls, the dress flaring; then she dances an arabesque. */
export function createDancer({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { character, skirt } = createDressedMermaid(THREE);
  const root = addGroup(THREE, scene, 'Little Mermaid dancing', x, 0, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character);
  const hit = createHitBox(THREE, root, { radius: .9, y: 1, name: 'little-mermaid hit area' });
  let spin = 0, spinRate = 0, twirl = 0, arabesque = 0, sway = 0;
  const duration = 2.6;
  const reaction = createTapReaction({ duration, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .25 : 1;
      twirl = variation ? 0 : hold(t, 0, .8);
      spinRate = variation ? 0 : pulse(t) * TAU * Math.PI / (2 * duration) * calm; // one full turn
      arabesque = variation ? hold(t, 0, .75, .25) : 0;
    },
    rest() { twirl = 0; spinRate = 0; arabesque = 0; } });
  // Story travel (scene 8's opening): `weight` blends her from her spot (0) to
  // `x`/`z`/`yaw` (1); `lie` lays her on her back on the grass (1) or stands her up
  // (0); `look` bends her head to her new feet, `wobble` sways her unsteady, `walk`
  // swings her legs.
  const travel = { weight: 0, x, z, yaw, lie: 0, look: 0, wobble: 0, walk: 0 };
  let walkClock = 0, wobbleClock = 0;
  return {
    id: 'little-mermaid', root, object: root, hit, character, travel,
    get busy() { return reaction.active; },
    onTap() { sound(reaction.trigger() ? 'curtsy' : 'dance'); },
    update(dt) {
      reaction.update(dt);
      sway += dt * 1.2;
      spin += spinRate * dt;
      const calm = reducedMotion() ? .4 : 1, w = travel.weight;
      walkClock += dt * 7; wobbleClock += dt * 2.4;
      root.rotation.set(0, yaw + spin, 0);
      root.position.set(x, twirl * .05, z);
      if (w) {
        root.position.x += (travel.x - x) * w; root.position.z += (travel.z - z) * w;
        root.rotation.y += Math.atan2(Math.sin(travel.yaw - yaw), Math.cos(travel.yaw - yaw)) * w;
        root.rotation.x = -1.45 * travel.lie * w;
        root.rotation.z = Math.sin(wobbleClock) * .1 * travel.wobble * w * calm;
        root.position.y += .14 * travel.lie * w;
      }
      character.reset();
      turn('spine', Math.sin(sway * .5) * .03 * calm, 0, Math.sin(sway) * .04 * calm);
      turn('head', -.05, Math.sin(sway * .4) * .15 * calm, Math.sin(sway) * .06 * calm);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        // Idle: hands lightly out from the dress. Twirl: arms rise into a crown.
        turn(`${side}Shoulder`, -.2 - 2.3 * twirl, 0, sign * (.35 + .1 * Math.sin(sway) - .1 * twirl + 1.05 * arabesque));
        turn(`${side}Elbow`, -.3 - .5 * twirl);
      }
      // Arabesque: one leg reaches back, the body leans forward, arms open wide.
      turn('spine', .35 * arabesque);
      turn('head', -.3 * arabesque);
      turn('leftHip', .95 * arabesque);
      turn('leftKnee', .15 * arabesque);
      if (w) {
        turn('head', .55 * travel.look * w); turn('spine', .15 * travel.look * w); // looking down at her feet
        const step = Math.sin(walkClock) * .45 * travel.walk * w;
        turn('leftHip', -step); turn('rightHip', step); turn('leftKnee', Math.max(0, step) * .6); turn('rightKnee', Math.max(0, -step) * .6);
      }
      const flare = Math.max(twirl, arabesque * .5) * (reducedMotion() ? .4 : 1);
      skirt.scale.set(1 + flare * .55, 1 - flare * .15, 1 + flare * .55);
    },
    reset() { reaction.reset(); spin = 0; travel.weight = 0; },
  };
}

/** The prince in the garden, smiling. Taps: he claps for her dancing; then he bows and welcomes her in. */
export function createGardenPrince({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const prince = createPrinceCharacter({ expression: 'smile' });
  const root = addGroup(THREE, scene, 'Prince in the garden', x, 0, z, yaw);
  root.add(prince.root);
  const turn = createRigRotator(prince);
  const hit = createHitBox(THREE, root, { radius: .85, y: .95, name: 'prince hit area' });
  let clap = 0, clapClock = 0, bow = 0, sway = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { clap = variation ? 0 : hold(t, 0, .8); bow = variation ? hold(t, 0, .75, .25) : 0; },
    rest() { clap = 0; bow = 0; } });
  // Story travel (scene 8's opening): `weight` blends him from his spot (0) to
  // `x`/`z`/`yaw` (1); `walk` swings his legs, `offer` holds out his hand to her.
  const travel = { weight: 0, x, z, yaw, walk: 0, offer: 0 };
  let walkClock = 0;
  return {
    id: 'prince', root, object: root, hit, travel,
    get busy() { return reaction.active; },
    onTap() { sound(reaction.trigger() ? 'princeBow' : 'clap'); },
    update(dt) {
      reaction.update(dt);
      sway += dt; walkClock += dt * 7;
      const w = travel.weight;
      root.position.x = x + (travel.x - x) * w; root.position.z = z + (travel.z - z) * w;
      root.rotation.y = yaw + Math.atan2(Math.sin(travel.yaw - yaw), Math.cos(travel.yaw - yaw)) * w;
      clapClock += dt * 8 * clap; // a phase clock: steady claps, never a jitter
      const calm = reducedMotion() ? .4 : 1;
      prince.reset();
      turn('head', -.04 + Math.sin(sway * .6) * .04 * calm, Math.sin(sway * .4) * .12 * calm, 0);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        const together = clap * (.55 + .2 * Math.sin(clapClock)); // hands meet in front of his chest
        turn(`${side}Shoulder`, -.15 - 1.05 * clap, 0, sign * (.15 - together));
        turn(`${side}Elbow`, -.2 - 1.2 * clap);
      }
      root.position.y = Math.abs(Math.sin(clapClock * .5)) * .04 * clap;
      // The bow: he leans forward, his right hand on his heart, the left sweeping out toward the palace.
      turn('spine', .45 * bow);
      turn('head', .2 * bow);
      turn('rightShoulder', -.9 * bow, 0, .3 * bow); turn('rightElbow', -1.4 * bow);
      turn('leftShoulder', -.5 * bow, 0, .9 * bow);
      if (w) {
        const step = Math.sin(walkClock) * .45 * travel.walk * w;
        turn('leftHip', -step); turn('rightHip', step); turn('leftKnee', Math.max(0, step) * .6); turn('rightKnee', Math.max(0, -step) * .6);
        turn('rightShoulder', -1.25 * travel.offer * w, 0, .15 * travel.offer * w); turn('rightElbow', .2 * travel.offer * w); // his hand held out to her
      }
    },
    reset() { reaction.reset(); travel.weight = 0; },
  };
}

/** The marble fountain. Taps: the jet springs up high with a big splash; then a ring of spray and sparkles. */
export function createFountain({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { x, z, scale = 1 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Fountain', x, 0, z);
  root.scale.setScalar(scale);
  const marble = matte(0xf2ece0), shade = matte(0xd9d0c2);
  mesh(new THREE.CylinderGeometry(1.35, 1.45, .5, 16).translate(0, .25, 0), marble, 0, 0, 0, 1, 1, 1, root);
  mesh(new THREE.CircleGeometry(1.2, 16).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x6fc6ea, emissive: 0x1a4a66, flatShading: true }), 0, .46, 0, 1, 1, 1, root);
  mesh(new THREE.CylinderGeometry(.14, .2, 1.2, 8).translate(0, .6, 0), shade, 0, .4, 0, 1, 1, 1, root);
  mesh(new THREE.SphereGeometry(.55, 10, 5, 0, TAU, Math.PI / 2, Math.PI / 2), marble, 0, 1.65, 0, 1, .55, 1, root);
  const water = new THREE.MeshLambertMaterial({ color: 0xbfeaff, emissive: 0x3a7aa0, transparent: true, opacity: .6, depthWrite: false, flatShading: true });
  const jet = mesh(new THREE.CylinderGeometry(.06, .1, 1, 6).translate(0, .5, 0), water, 0, 1.65, 0, 1, .5, 1, root);
  mesh(new THREE.CylinderGeometry(.55, 1.1, 1.15, 14, 1, true), water, 0, 1.08, 0, 1, 1, 1, root); // the water veil from the bowl
  const splash = createSplash(THREE, scene, { count: 90, name: 'Fountain spray' });
  const hit = createHitBox(THREE, root, { radius: 1.3, y: .9, name: 'fountain hit area' });
  let high = 0, ring = 0, wait = 0, rang = false;
  const top = new THREE.Vector3(x, 0, z);
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { high = variation ? 0 : hold(t, 0, .75) * (reducedMotion() ? .4 : 1); ring = variation ? pulse(t) : 0; },
    rest() { high = 0; ring = 0; } });
  return {
    id: 'fountain', object: root, hit,
    onTap() {
      rang = false;
      sound(reaction.trigger() ? 'fountainRing' : 'fountain');
    },
    update(dt) {
      reaction.update(dt);
      jet.scale.y = .5 + high * 2;
      top.y = (1.65 + jet.scale.y) * scale;
      wait -= dt;
      if (wait <= 0) {
        wait = reducedMotion() ? .4 : .12;
        splash.emit(top, { amount: 3 + Math.round(high * 4), speed: (1.4 + high * 1.5) * Math.sqrt(scale), spread: (.3 + high * .2) * scale, size: .05 * scale });
      }
      if (ring > .5 && !rang) {
        rang = true;
        sparkles.emit({ x, y: 2.2 * scale, z }, { amount: 18, spread: 1.4 * scale, ring: scale, tint: 0xd8f4ff });
        splash.emit({ x, y: 1.9 * scale, z }, { amount: 20, speed: 2 * Math.sqrt(scale), spread: 1.2 * scale, size: .06 * scale });
      }
      splash.update(dt);
    },
    reset() { reaction.reset(); splash.clear(); },
  };
}

/** A round flower bed. Taps: the flowers close, then bloom wide, and butterflies flutter up and settle again. */
export function createFlowerBed({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { id, x, z, colors = [0xff7aa8, 0xffd166, 0xb69cff] }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, `Flower bed ${id}`, x, 0, z);
  mesh(new THREE.TorusGeometry(.75, .09, 4, 16).rotateX(Math.PI / 2), matte(0xd9d0c2), 0, .08, 0, 1, 1, 1, root);
  mesh(new THREE.CircleGeometry(.72, 16).rotateX(-Math.PI / 2), matte(0x7a5a3c), 0, .06, 0, 1, 1, 1, root);
  const stem = matte(0x3f8f4e), middle = matte(0xffe066);
  const petalShape = new THREE.SphereGeometry(1, 6, 4);
  const flowers = Array.from({ length: 9 }, (_, k) => {
    const a = k / 9 * TAU * 2.0, r = k ? .22 + (k % 3) * .16 : 0, h = .45 + (k % 3) * .12;
    const fx = Math.sin(a) * r, fz = Math.cos(a) * r;
    mesh(new THREE.CylinderGeometry(.025, .03, h, 5).translate(0, h / 2, 0), stem, fx, .06, fz, 1, 1, 1, root);
    const head = addGroup(THREE, root, 'Flower head', fx, .06 + h, fz);
    head.rotation.x = -.25;
    const petals = addGroup(THREE, head, 'Petals');
    const petalMaterial = matte(colors[k % colors.length]);
    for (let p = 0; p < 5; p++) {
      const pa = p / 5 * TAU;
      mesh(petalShape, petalMaterial, Math.sin(pa) * .1, 0, Math.cos(pa) * .1, .08, .025, .11, petals).rotation.y = pa;
    }
    mesh(kit.round, middle, 0, .02, 0, .05, .04, .05, head);
    return { head, petals, phase: k * .9 };
  });
  // Butterflies hidden in the bed until a tap.
  const wingMaterial = [new THREE.MeshLambertMaterial({ color: 0xffa94d, side: THREE.DoubleSide, flatShading: true }), new THREE.MeshLambertMaterial({ color: 0x8fd3ff, side: THREE.DoubleSide, flatShading: true })];
  const wingShape = new THREE.CircleGeometry(.16, 5).translate(.15, 0, 0).rotateX(-Math.PI / 2);
  const butterflies = [0, 1, 2].map(k => {
    const fly = addGroup(THREE, root, 'Butterfly');
    const wings = [-1, 1].map(side => { const w = new THREE.Mesh(wingShape, wingMaterial[k % 2]); w.scale.x = side; fly.add(w); return w; });
    mesh(kit.round, matte(0x3a2a2a), 0, 0, 0, .025, .025, .1, fly);
    fly.visible = false;
    return { fly, wings, offset: k / 3 * TAU, flap: k };
  });
  const hit = createHitBox(THREE, root, { radius: 1, y: .45, name: `${id} hit area` });
  let close = 0, bloom = 0, flight = 0, sway = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      close = variation ? 0 : hold(t, 0, .3, .15);
      bloom = hold(t, variation ? 0 : .3, .8);
      flight = t;
    },
    rest() { close = 0; bloom = 0; flight = 0; } });
  return {
    id, object: root, hit,
    onTap() { reaction.trigger(); sound('flowers'); },
    update(dt) {
      reaction.update(dt);
      sway += dt;
      const calm = reducedMotion() ? .4 : 1;
      for (const f of flowers) {
        f.petals.scale.setScalar(Math.max(.35, 1 - close * .6 + bloom * .45));
        f.head.rotation.z = Math.sin(sway * 1.2 + f.phase) * .08 * calm;
      }
      for (const b of butterflies) {
        const up = pulse(flight);
        b.fly.visible = flight > .05 && flight < .95;
        if (!b.fly.visible) continue;
        b.flap += dt * 14;
        const a = b.offset + flight * TAU * .8 * calm;
        b.fly.position.set(Math.sin(a) * (.3 + up * .9), .5 + up * 1.6, Math.cos(a) * (.3 + up * .9));
        b.fly.rotation.y = a + Math.PI / 2;
        b.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (.2 + Math.sin(b.flap) * .7); });
      }
    },
    reset() { reaction.reset(); },
  };
}

/** Three doves on a marble bench. Taps: they fly up in a circle and land again; then they bob and coo. */
export function createDoves({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0 }) {
  const { mesh, matte } = kit;
  const root = addGroup(THREE, scene, 'Doves', x, 0, z, yaw);
  const marble = matte(0xf2ece0);
  mesh(kit.box, marble, 0, .5, 0, 1.55, .14, .55, root);
  for (const side of [-1, 1]) mesh(kit.box, matte(0xd9d0c2), side * .58, .22, 0, .2, .44, .45, root);
  const white = matte(0xfbfaf6), grey = matte(0xd8dbe2), beak = matte(0xf2a3a3), eye = matte(0x222222);
  const doves = [-.5, 0, .5].map((dx, k) => {
    // Each faces the way it will set off round the circle, so it turns little as it flies.
    const offset = [-.5, 1.6, 3.6][k];
    const dove = addGroup(THREE, root, 'Dove', dx, .57, 0, offset + Math.PI / 2);
    const body = addGroup(THREE, dove, 'Dove body', 0, .14, 0);
    mesh(kit.round, white, 0, 0, 0, .14, .13, .22, body);
    mesh(new THREE.ConeGeometry(.08, .2, 4).rotateX(-Math.PI / 2 - .3), grey, 0, .02, -.24, 1, 1, 1, body);
    const head = addGroup(THREE, body, 'Dove head', 0, .12, .16);
    mesh(kit.round, white, 0, 0, 0, .08, .08, .09, head);
    mesh(new THREE.ConeGeometry(.025, .07, 4).rotateX(Math.PI / 2), beak, 0, -.01, .1, 1, 1, 1, head);
    for (const side of [-1, 1]) mesh(kit.round, eye, side * .055, .02, .05, .015, .015, .015, head);
    const wings = [-1, 1].map(side => { const hinge = addGroup(THREE, body, 'Dove wing', side * .1, .06, 0); mesh(kit.facet, grey, side * .14, 0, -.02, .16, .03, .14, hinge); return { hinge, side }; });
    return { dove, body, head, wings, home: dove.position.clone(), yaw: dove.rotation.y, offset, flap: k, bob: k };
  });
  const hit = createHitBox(THREE, root, { radius: 1, y: .6, name: 'doves hit area' });
  let flight = 0, coo = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) { flight = variation ? 0 : t; coo = variation ? hold(t, 0, .8) : 0; },
    rest() { flight = 0; coo = 0; } });
  return {
    id: 'doves', object: root, hit,
    onTap() { sound(reaction.trigger() ? 'coo' : 'doves'); },
    update(dt) {
      reaction.update(dt);
      const calm = reducedMotion() ? .3 : 1;
      for (const d of doves) {
        const away = hold(flight, .02, .8, .18) * calm;
        d.flap += dt * 9 * Math.min(1, away * 3);
        d.bob += dt * (3 + coo * 4);
        const a = d.offset + flight * TAU;
        // A circle round the bench and up, blended from (and back to) its spot.
        d.dove.position.set(d.home.x + (Math.sin(a) * 1.6 - d.home.x) * away, d.home.y + away * 2.2, d.home.z + Math.cos(a) * 1.6 * away);
        const turnBy = a + Math.PI / 2 - d.yaw; // starts at 0 and grows; wrapped, it never passes ±π while blending
        d.dove.rotation.y = d.yaw + Math.atan2(Math.sin(turnBy), Math.cos(turnBy)) * away;
        for (const { hinge, side } of d.wings) hinge.rotation.z = side * (away * (.4 + Math.sin(d.flap) * .55));
        d.head.rotation.x = Math.sin(d.bob) * .12 * (.3 + coo);
        d.body.rotation.x = coo * Math.max(0, Math.sin(d.bob)) * .15;
      }
    },
    reset() { reaction.reset(); },
  };
}

/** A harp player. Taps: she plays, and little notes float up from the harp. */
export function createHarpist({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0, notes }) {
  const { mesh, matte } = kit;
  const character = createHumanoidCharacter({
    version: 1, id: 'harpist',
    body: { preset: 'normal', height: 1.55, headSize: 1.1 },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.1 },
    skin: { color: '#b07a55' },
    hair: { style: 'bun', color: '#2a1f1a' },
    clothing: { top: { style: 'long_sleeve_shirt', color: '#6a8fd0' }, bottom: { style: 'trousers', color: '#3d4a6a' }, footwear: { style: 'shoes' } },
  });
  const root = addGroup(THREE, scene, 'Harpist', x, 0, z, yaw);
  root.add(character.root);
  const gold = matte(0xe0b04a);
  const harp = addGroup(THREE, root, 'Harp', .05, 0, .42);
  mesh(kit.box, gold, 0, .55, -.15, .07, 1.1, .07, harp).rotation.x = .1; // pillar
  mesh(kit.box, gold, 0, .1, .15, .08, .08, .55, harp); // base
  const neck = mesh(kit.box, gold, 0, 1.08, .1, .07, .07, .6, harp);
  neck.rotation.x = .55;
  const strings = matte(0xfff5d6);
  for (let k = 0; k < 6; k++) mesh(kit.box, strings, 0, .55 + k * .05, -.05 + k * .07, .01, .8 - k * .1, .01, harp);
  const turn = createRigRotator(character);
  const hit = createHitBox(THREE, root, { radius: .85, y: .85, name: 'harpist hit area' });
  let play = 0, strum = 0, sway = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { play = hold(t, 0, .8); }, rest() { play = 0; } });
  const from = new THREE.Vector3(), to = new THREE.Vector3();
  return {
    id: 'harpist', object: root, hit,
    onTap() {
      reaction.trigger(); sound('harp');
      harp.localToWorld(from.set(0, 1, 0));
      notes?.emit(from, to.copy(from).add(new THREE.Vector3(Math.sin(yaw) * .8, 1.6, Math.cos(yaw) * .8)));
    },
    update(dt) {
      reaction.update(dt);
      sway += dt;
      strum += dt * (1.5 + play * 5);
      const calm = reducedMotion() ? .4 : 1;
      character.reset();
      turn('head', .12, Math.sin(sway * .5) * .1 * calm, Math.sin(sway * .8) * .05 * calm);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.85 + Math.sin(strum + sign) * (.05 + .12 * play), 0, sign * .1);
        turn(`${side}Elbow`, -1.1 + Math.cos(strum + sign) * (.05 + .15 * play));
      }
      turn('spine', .08 + Math.sin(strum * .5) * .04 * play);
    },
    reset() { reaction.reset(); },
  };
}

/**
 * A garden visitor (guard, gardener, children). Idle: a gentle sway. Taps: their
 * own action (salute, water the flowers, jump for joy), then a wave.
 */
export function createVisitor({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { id, look, action, x, z, yaw = 0 }) {
  const character = createHumanoidCharacter({ version: 1, id, face: { preset: 'round', expression: 'smile', eyeSize: 1.15 }, ...look });
  const root = addGroup(THREE, scene, `Visitor ${id}`, x, 0, z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character);
  let can = null;
  if (action === 'water') { // a watering can in the right hand
    can = addGroup(THREE, character.joints.get('rightWrist'), 'Watering can', 0, -.12, .05);
    kit.mesh(new THREE.CylinderGeometry(.12, .13, .22, 8), kit.matte(0x5f9fd0), 0, 0, 0, 1, 1, 1, can);
    kit.mesh(new THREE.CylinderGeometry(.02, .03, .3, 5), kit.matte(0x5f9fd0), 0, .05, .2, 1, 1, 1, can).rotation.x = 1.1;
  }
  const hit = createHitBox(THREE, root, { radius: .8, y: look.body.height * .5, name: `${id} hit area` });
  let act = 0, wave = 0, clock = 0, sway = Math.random() * 6, poured = 0;
  const reaction = createTapReaction({ duration: 2.4, variations: 2,
    apply(t, variation) { act = variation ? 0 : hold(t, 0, .8); wave = variation ? hold(t, 0, .8) : 0; },
    rest() { act = 0; wave = 0; } });
  const at = new THREE.Vector3();
  return {
    id, object: root, hit,
    onTap() { poured = 0; const v = reaction.trigger(); sound(v ? 'visitorWave' : { salute: 'salute', water: 'water', jump: 'jump', clap: 'clap' }[action]); },
    update(dt) {
      reaction.update(dt);
      sway += dt * .9;
      clock += dt * (action === 'jump' ? 5.2 : 6) * Math.max(act, wave);
      const calm = reducedMotion() ? .4 : 1;
      character.reset();
      root.position.y = 0;
      turn('head', -.03, Math.sin(sway * .5) * .15 * calm, Math.sin(sway) * .04 * calm);
      turn('spine', 0, 0, Math.sin(sway) * .03 * calm);
      turn('leftShoulder', -.1, 0, .12); turn('rightShoulder', -.1, 0, -.12);
      turn('leftElbow', -.25); turn('rightElbow', -.25);
      if (action === 'salute' && act) { turn('rightShoulder', -1.5 * act, 0, -.9 * act); turn('rightElbow', -2 * act); turn('head', -.1 * act); }
      if (action === 'water' && act) {
        turn('rightShoulder', -1.1 * act, 0, 0); turn('rightElbow', .1 * act); turn('spine', .2 * act);
        if (can && act > .9 && poured < 6) { poured += dt * 4; sparkles?.emit(can.localToWorld(at.set(0, .1, .45)), { amount: 1, spread: .15, speed: .3, tint: 0x9fdcff, size: .08 }); }
      }
      if (action === 'jump' && act) {
        root.position.y = Math.max(0, Math.sin(clock)) * .3 * act * calm; // little hops for joy
        turn('leftShoulder', -2.3 * act, 0, .3 * act); turn('rightShoulder', -2.3 * act, 0, -.3 * act);
        turn('leftKnee', .5 * act * Math.max(0, Math.sin(clock))); turn('rightKnee', .5 * act * Math.max(0, Math.sin(clock)));
      }
      if (action === 'clap' && act) for (const [side, sign] of [['left', 1], ['right', -1]]) { // claps for the dancers
        turn(`${side}Shoulder`, -1.05 * act, 0, sign * (.1 - act * (.55 + .2 * Math.sin(clock * 1.4))));
        turn(`${side}Elbow`, -1.2 * act);
      }
      if (wave) { turn('rightShoulder', -2.2 * wave, 0, -.35 * wave); turn('rightElbow', -.3 * wave - .25 * wave * (1 + Math.sin(clock)) * .5); }
    },
    reset() { reaction.reset(); },
  };
}

/**
 * Party decorations for the garden: poles with strings of little flags and paper
 * lanterns between them, ribbons, party tables with cakes and cups (all batched
 * scenery), and bunches of balloons that bob in the breeze. A tap on a bunch sends
 * its balloons bouncing up and swaying, then they settle; the next tap twirls them.
 */
export function createPartyDecor({ THREE, scene, kit, sparkles, sound = () => {}, reducedMotion = () => false }, { poles, tables, balloons }) {
  const { mesh, matte } = kit;
  const group = addGroup(THREE, scene, 'Party decorations');
  const colours = [0xff6b8a, 0xffd166, 0x7bdff2, 0xb69cff, 0x9be564, 0xff9f43];
  const flagMaterials = colours.map(color => new THREE.MeshLambertMaterial({ color, flatShading: true, side: THREE.DoubleSide }));
  const lanternMaterials = colours.map(color => new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: .25, flatShading: true }));
  const pole = matte(0xf2ece0), gold = matte(0xe8b84a), cord = matte(0x6a5a4a);
  const flag = new THREE.ConeGeometry(.2, .42, 3).rotateX(Math.PI).rotateY(Math.PI / 6);
  const poleHeight = 3.4;
  poles.forEach(([x, z], i) => {
    mesh(new THREE.CylinderGeometry(.07, .09, poleHeight, 6).translate(0, poleHeight / 2, 0), pole, x, 0, z, 1, 1, 1, group);
    mesh(kit.round, gold, x, poleHeight + .08, z, .14, .14, .14, group);
    // Ribbons wound round the pole.
    for (let k = 0; k < 3; k++) mesh(kit.box, flagMaterials[(i + k) % 6], x, .8 + k * .9, z, .2, .5, .2, group).rotation.set(.4, k, .3);
  });
  // Strings of flags and lanterns between neighbouring poles, sagging in the middle.
  for (let i = 0; i < poles.length - 1; i++) {
    const [ax, az] = poles[i], [bx, bz] = poles[i + 1];
    const span = Math.hypot(bx - ax, bz - az), steps = Math.max(6, Math.round(span / .55)), yaw = Math.atan2(bx - ax, bz - az);
    for (let k = 0; k <= steps; k++) {
      const f = k / steps, sag = Math.sin(Math.PI * f) * .9, x = ax + (bx - ax) * f, z = az + (bz - az) * f, y = poleHeight - .1 - sag;
      if (k < steps) mesh(kit.box, cord, x + (bx - ax) / steps / 2, y - .02, z + (bz - az) / steps / 2, .02, .02, span / steps * 1.05, group).rotation.y = yaw;
      if (k === 0 || k === steps) continue;
      if (k % 3 === 0) mesh(kit.round, lanternMaterials[(k + i) % 6], x, y - .3, z, .2, .26, .2, group);
      else mesh(flag, flagMaterials[(k + i) % 6], x, y - .22, z, 1, 1, 1, group).rotation.y = yaw + Math.PI / 2;
    }
  }
  // Party tables: a white cloth, a cake with candles, cups and fruit.
  const cloth = matte(0xfffaf0), cake = matte(0xffd6e0), cream = matte(0xffffff), wood = matte(0x9a6a44), cup = matte(0x7bdff2), fruit = [0xff6b6b, 0xffd166, 0x9be564].map(matte);
  for (const { x, z, yaw = 0 } of tables) {
    const t = addGroup(THREE, group, 'Party table', x, 0, z, yaw);
    for (const [lx, lz] of [[-.8, -.4], [.8, -.4], [-.8, .4], [.8, .4]]) mesh(kit.box, wood, lx, .38, lz, .08, .76, .08, t);
    mesh(kit.box, cloth, 0, .8, 0, 2, .08, 1.1, t);
    mesh(kit.box, cloth, 0, .62, .56, 2, .36, .02, t);
    mesh(kit.box, cloth, 0, .62, -.56, 2, .36, .02, t);
    mesh(new THREE.CylinderGeometry(.3, .3, .26, 10).translate(0, .13, 0), cake, -.3, .84, 0, 1, 1, 1, t);
    mesh(new THREE.CylinderGeometry(.2, .2, .2, 10).translate(0, .1, 0), cream, -.3, 1.1, 0, 1, 1, 1, t);
    for (let k = 0; k < 3; k++) {
      mesh(kit.box, flagMaterials[k], -.38 + k * .08, 1.36, 0, .025, .12, .025, t);
      mesh(kit.round, gold, -.38 + k * .08, 1.45, 0, .03, .04, .03, t);
    }
    for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(.06, .05, .14, 6).translate(0, .07, 0), cup, .25 + (k % 2) * .3, .84, -.25 + Math.floor(k / 2) * .5, 1, 1, 1, t);
    for (let k = 0; k < 5; k++) mesh(kit.round, fruit[k % 3], .75 + Math.sin(k * 2) * .1, .9 + (k % 2) * .06, Math.cos(k * 2) * .12, .07, .07, .07, t);
  }
  batchStaticMeshes(THREE, group);

  // Bunches of balloons on strings, tied to a little weight on the lawn.
  const balloonShape = new THREE.SphereGeometry(.24, 8, 6).scale(1, 1.2, 1);
  const balloonMaterials = colours.map(color => new THREE.MeshLambertMaterial({ color, flatShading: true }));
  const stringGeometry = new THREE.CylinderGeometry(.008, .008, 1, 3).translate(0, .5, 0);
  const bunches = balloons.map(({ id, x, z }, n) => {
    const root = addGroup(THREE, scene, `Balloons ${id}`, x, 0, z);
    mesh(new THREE.CylinderGeometry(.12, .14, .14, 8), gold, 0, .07, 0, 1, 1, 1, root);
    const bunch = addGroup(THREE, root, 'Balloon bunch', 0, .14, 0);
    const parts = [0, 1, 2, 3, 4].map(k => {
      const a = k / 5 * TAU + n, lean = .18 + (k % 2) * .08, length = 1.25 + (k % 3) * .15;
      const holder = addGroup(THREE, bunch, 'Balloon', 0, 0, 0);
      holder.rotation.set(Math.cos(a) * lean, 0, Math.sin(a) * lean);
      const string = new THREE.Mesh(stringGeometry, cord);
      string.scale.y = length;
      holder.add(string);
      const balloon = new THREE.Mesh(balloonShape, balloonMaterials[(k + n) % 6]);
      balloon.position.y = length + .28;
      holder.add(balloon);
      return { holder, base: { x: holder.rotation.x, z: holder.rotation.z }, phase: a };
    });
    const hit = createHitBox(THREE, root, { radius: .7, y: 1.4, name: `${id} hit area` });
    let lift = 0, twirl = 0, spin = 0, clock = n * 1.7;
    const reaction = createTapReaction({ duration: 2.4, variations: 2,
      apply(t, variation) {
        const calm = reducedMotion() ? .3 : 1;
        lift = variation ? 0 : pulse(t) * calm;
        twirl = variation ? pulse(t) * TAU * Math.PI / (2 * 2.4) * calm : 0; // one gentle turn
      },
      rest() { lift = 0; twirl = 0; } });
    const top = new THREE.Vector3();
    return {
      id, object: root, hit,
      onTap() {
        sound(reaction.trigger() ? 'balloonTwirl' : 'balloons');
        sparkles?.emit(root.localToWorld(top.set(0, 1.8, 0)), { amount: 10, spread: .8, speed: .6, tint: colours[n % 6] });
      },
      update(dt) {
        reaction.update(dt);
        clock += dt * 1.1;
        spin += twirl * dt;
        bunch.rotation.y = spin + Math.sin(clock * .4) * .15;
        bunch.position.y = .14 + lift * .35;
        for (const part of parts) {
          part.holder.rotation.x = part.base.x * (1 + lift * .6) + Math.sin(clock + part.phase) * .05;
          part.holder.rotation.z = part.base.z * (1 + lift * .6) + Math.cos(clock * .9 + part.phase) * .05;
        }
      },
      reset() { reaction.reset(); spin = 0; },
    };
  });
  return { balloons: bunches };
}
