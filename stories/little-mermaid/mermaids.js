import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createFigure } from './figure.js';
import { buildTail, TAIL_SEGMENTS } from './tail.js';

// The Little Mermaid and her two older sisters. The upper body is a person of figure.js
// (the Universal Humanoid's rig); the legs and feet are replaced by a jointed, scaled
// tail (tail.js) mounted on the hips joint. This specialized part is the documented
// exception to the humanoid rule in AGENTS.md.
//
// Designs are original: none of them uses the red hair, green tail and purple shell
// top of film adaptations.
const TAU = Math.PI * 2;
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

export const MERMAIDS = Object.freeze([
  Object.freeze({ id: 'little-mermaid', name: 'Little Mermaid', height: 2, headSize: 1.2, x: 0, y: 2, z: .7, yaw: 0,
    skin: '#f1c7a5', eyes: '#2f8fb0', hair: { style: 'long', color: '#f2c14e' }, top: '#ff8fa3', tail: 0x36c2c9, fin: 0xff9ec4, scale: 0x7fe3e0,
    costume: Object.freeze({ mermaid: true, trim: 0xffc2d4, necklace: 0xfff6ea, bangles: 0xfff6ea, starfish: 0xff8a5c, pearls: 0xfff6ea }) }),
  Object.freeze({ id: 'sister-1', name: 'Big sister Coral', height: 1.65, headSize: 1.12, x: -1.7, y: 1.8, z: -.7, yaw: .7,
    skin: '#c98b62', hair: { style: 'bun', color: '#4a2f2a' }, top: '#ffd166', tail: 0x6b7cff, fin: 0xb9a4ff, scale: 0x9fb0ff, eyes: '#5a3b22',
    costume: Object.freeze({ mermaid: true, trim: 0xff9f7a, necklace: 0xffe9c8, bangles: 0xff9f7a, crown: 0xff7f6a, earrings: 0xffe9c8 }) }),
  Object.freeze({ id: 'sister-2', name: 'Big sister Pearl', height: 1.7, headSize: 1.1, x: 1.6, y: 1.9, z: -1.1, yaw: -.6,
    skin: '#8d5a3c', hair: { style: 'ponytail', color: '#1f1a24' }, top: '#9de0c0', tail: 0xe05aa0, fin: 0xffb3d9, scale: 0xf28cc0, eyes: '#3f7a5a',
    costume: Object.freeze({ mermaid: true, trim: 0xe6fff2, necklace: 0xffffff, bangles: 0xffffff, pearls: 0xffffff, ribbon: 0xffb3d9, earrings: 0xffffff }) }),
]);

// A "?" in a soft bubble with a sparkle, shown above a wondering mermaid.
function buildWonderBubble(THREE, parent, y) {
  const group = addGroup(THREE, parent, 'Wonder bubble', .25, y, .1);
  group.visible = false;
  const ink = new THREE.MeshLambertMaterial({ color: 0xffe066, flatShading: true, emissive: 0x6b5200 });
  const hook = new THREE.Mesh(new THREE.TorusGeometry(.13, .045, 5, 10, Math.PI * 1.4), ink);
  hook.rotation.z = -Math.PI * .45;
  hook.position.y = .1;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .1, 6), ink);
  stem.position.y = -.07;
  const dot = new THREE.Mesh(new THREE.IcosahedronGeometry(.05, 0), ink);
  dot.position.y = -.2;
  const bubble = new THREE.Mesh(new THREE.IcosahedronGeometry(.36, 1),
    new THREE.MeshBasicMaterial({ color: 0xd8f6ff, transparent: true, opacity: .28, depthWrite: false }));
  const sparkle = new THREE.Mesh(new THREE.OctahedronGeometry(.09, 0), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  sparkle.position.set(-.42, -.25, .1);
  group.add(hook, stem, dot, bubble, sparkle);
  return { group, sparkle };
}

/**
 * One mermaid. Idle: floats, the tail kicks slowly, the arms drift. Taps alternate
 * between two reactions: the Little Mermaid spins and waves, then cheers with both
 * arms up; a sister somersaults, then twirls and waves.
 */
export function createMermaid({ THREE, scene, sea = null, bubbles, splash = null, sound = () => {}, reducedMotion = () => false }, look, { reaction: style = 'spin', water = null, carry = null, comfort: comfortAt = null, fine = false, pilot = false } = {}) {
  const character = createFigure({
    version: 1, id: look.id,
    body: { preset: 'female', height: look.height, headSize: look.headSize },
    face: { preset: 'round', expression: 'smile', eyeSize: 1.25, eyeColor: look.eyes },
    skin: { color: look.skin },
    hair: look.hair,
    clothing: { top: { style: 'sleeveless_vest', color: look.top }, bottom: { style: 'underwear', color: '#' + look.tail.toString(16).padStart(6, '0') }, footwear: { style: 'barefoot' } },
  }, look.costume, { fine, pilot });
  const root = addGroup(THREE, scene, look.name, look.x, look.y, look.z, look.yaw);
  // Hold the rig with its hips at the root, so the tail hangs below. (A holder group,
  // because rig.reset() restores the rig root's own transform every frame.)
  const holder = addGroup(THREE, root, `${look.name} body`, 0, -character.joints.get('hips').position.y, 0);
  holder.add(character.root);
  const tail = buildTail(character.joints.get('hips'), look, look.height, { fine, pilot });
  const hit = createHitBox(THREE, root, { radius: look.height * .5, y: .1, name: `${look.id} hit area` });
  const turn = createRigRotator(character);
  // Styles: spin (scene 1), flip (sisters), wonder (scene 2), surface (scene 3: she
  // rises from the water and flicks her tail up in a splash), waveDive (scene 3
  // sisters: they wave, then dive under and come back up).
  const kinds = { flip: ['flip', 'twirl'], wonder: ['wonder', 'cheer'], surface: ['surface', 'cheer'], waveDive: ['waveDive', 'twirl'], hug: ['hug', 'swimOn'], peek: ['peek', 'peekOther'], longing: ['sigh', 'dream'], comfort: ['comfort', 'comfort'], rescue: ['rescue', 'rescue'], voice: ['sing', 'sing'], staff: ['raise', 'raise'], farewell: ['byeWave', 'kiss'] }[style] ?? ['spin', 'cheer'];
  const sounds = { spin: 'mermaid', cheer: 'cheer', flip: 'sister', twirl: 'twirl', wonder: 'wonder', surface: 'surface', waveDive: 'sisterWave', hug: 'hug', swimOn: 'swimOn', peek: 'peek', peekOther: 'peek', sigh: 'sigh', dream: 'dream', comfort: 'sisterHug', rescue: 'hug', sing: 'voice', raise: 'witch', byeWave: 'goodbye', kiss: 'kiss' };
  // "wonder" (scene 2): she tilts her head, leans in and a "?" bubble rises, eyes sparkling.
  const thought = kinds.includes('wonder') ? buildWonderBubble(THREE, root, look.height * .95) : null;
  let spin = 0, flip = 0, waveArm = 0, cheer = 0, kick = 0, swim = 0, wave = 0, wonder = 0, wonderTime = 0, rise = 0, dive = 0, splashed = 0, hug = 0, onward = 0, peekUp = 0, peekSide = 1, sigh = 0, dream = 0, reach = 0, embrace = 0, sing = 0, raise = 0, kissIn = 0, kissOut = 0;
  // voice (scene 7): she lifts her chin and sings, a hand on her heart. staff (the
  // sea witch, scene 7): she raises her shell staff high.
  // longing (scene 6): she rests her arms on a rock and gazes at the palace; a tap
  // sighs, the next dreams with her head on her hands. comfort (scene 6 sisters):
  // a tap glides her over to `comfort` (the Little Mermaid) for a hug, then back.
  const lean = style === 'longing';
  // `carry` (scene 4): she holds someone in her arms; a tap hugs tighter and lifts
  // his head higher, the next swims on strongly through the waves.
  if (carry) root.add(carry);
  const carryRest = carry ? { y: carry.position.y, x: carry.rotation.x } : null;
  const reaction = createTapReaction({ duration: style === 'flip' ? 2.4 : 2.6, variations: 2,
    apply(t, variation) {
      const kind = kinds[variation], e = pulse(t), calm = reducedMotion();
      kick = kind === 'cheer' ? e * 1.6 : kind === 'wonder' ? e * .3 : e;
      wonder = kind === 'wonder' ? e : 0;
      wonderTime = t;
      rise = kind === 'surface' ? e : 0;
      hug = kind === 'hug' ? e : 0;
      const hold = (a, b) => smooth((t - a) / .25) * (1 - smooth((t - b) / .25));
      sigh = kind === 'sigh' ? hold(0, .7) : 0;
      dream = kind === 'dream' ? hold(0, .72) : 0;
      const toward = kind === 'comfort' || kind === 'rescue'; // rescue (scene 4): she swims to the prince and holds him
      reach = toward ? hold(0, .72) * (calm ? .3 : 1) : 0;
      embrace = toward ? hold(.22, .62) : 0;
      sing = kind === 'sing' ? hold(0, .72) : 0;
      raise = kind === 'raise' ? hold(0, .7) : 0;
      // kiss (scene 10 sisters): a hand to her lips, then the arm opens toward the sky.
      kissIn = kind === 'kiss' ? hold(0, .4) : 0;
      kissOut = kind === 'kiss' ? hold(.38, .75) : 0;
      if (kind === 'dream') kick = e * .5;
      onward = kind === 'swimOn' ? e : 0;
      if (kind === 'hug') kick = e * .5;
      if (kind === 'swimOn') kick = e * 1.3;
      // Wave during the first third, then dive under and come back up.
      dive = kind === 'waveDive' && !calm ? pulse((t - .32) / .68) : 0;
      if (kind === 'waveDive') { waveArm = pulse(t / .36); kick = dive; }
      // peek (scene 5): up and out from behind the rock, a look, then down out of sight.
      if (kind === 'peek' || kind === 'peekOther') {
        const up = Math.min(1, t / .2), held = 1 - Math.max(0, Math.min(1, (t - .55) / .2));
        peekUp = (up * up * (3 - 2 * up)) * held * (calm ? .4 : 1);
        peekSide = kind === 'peek' ? 1 : -1;
        dive = calm ? 0 : pulse(Math.max(0, (t - .6) / .4)) * .35;
      } else peekUp = 0;
      if (kind === 'surface') kick = e * .9;
      // Splashes: the tail flick at its height (surface), into and out of the water (dive).
      const marks = kind === 'surface' ? [.45] : kind === 'waveDive' ? [.36, .9] : kind === 'swimOn' ? [.15, .55] : kind.startsWith('peek') ? [.66] : [];
      while (splashed < marks.length && t >= marks[splashed]) { splashed++; makeSplash(); }
      if (kind !== 'waveDive') waveArm = kind === 'spin' || kind === 'twirl' || kind === 'byeWave' ? e : 0;
      cheer = kind === 'cheer' ? e : 0;
      flip = kind === 'flip' ? (calm ? e * .4 : t * TAU) : 0;
      spin = kind === 'spin' ? (calm ? e * .6 : t * TAU) : kind === 'twirl' ? (calm ? e * .6 : t * TAU * 2) : 0;
    },
    rest() { spin = 0; flip = 0; waveArm = 0; cheer = 0; kick = 0; wonder = 0; rise = 0; dive = 0; hug = 0; onward = 0; peekUp = 0; sigh = 0; dream = 0; reach = 0; embrace = 0; sing = 0; raise = 0; kissIn = 0; kissOut = 0; } });
  const point = new THREE.Vector3();
  const phase = look.x * 1.7 + look.z;
  // Story travel (scene openings and story taps): the scene moves her along a path.
  // `weight` blends from her home spot (0) to the travel spot (1); `swim` speeds the
  // tail and lays her forward a little; `hold` puts her arms round someone she
  // carries; `point` stretches her right arm out ahead. Set every frame by the
  // scene, eased there.
  // Film acting (Watch mode): `reach` both hands forward and down, `think` a hand to
  // the chin, `nod` chin down (negative: up), `tilt` head to a side, `lean` forward,
  // `shut` closes the eyes (above .5), `greet` waves calmly.
  const travel = { weight: 0, swim: 0, hold: 0, point: 0, reach: 0, think: 0, nod: 0, tilt: 0, lean: 0, shut: 0, greet: 0, position: new THREE.Vector3(look.x, look.y, look.z), yaw: look.yaw };
  function makeSplash() {
    if (!splash || water === null) return;
    const at = rise ? tail.fin.getWorldPosition(point) : root.getWorldPosition(point);
    splash.emit({ x: at.x, y: water, z: at.z }, { amount: 12, speed: 2.2, spread: .5 });
  }

  return {
    id: look.id, root, object: root, hit, character, tail, travel,
    onTap() {
      splashed = 0;
      sound(sounds[kinds[reaction.trigger()]]);
      bubbles.emit((lean ? character.joints.get('head') : tail.fin).getWorldPosition(point), { amount: 6, spread: .3, size: .06 });
    },
    update(dt, time) {
      reaction.update(dt);
      const calm = reducedMotion() ? .4 : 1, t = time + phase;
      // At the surface (scenes 3 and 4) she rides the waves.
      const waves = water !== null && sea?.height ? sea.height(look.x, look.z) * .8 : 0;
      root.position.set(look.x, look.y + waves + Math.sin(t * 1.1) * .12 * calm + (dive ? -dive * 2.8 : kick * .35) + peekUp * .6, look.z);
      root.rotation.set(flip + (peekUp || style === 'peek' ? 0 : dive * .9) - rise * .25, look.yaw + spin + Math.sin(t * .3) * .15 * calm, peekUp * peekSide * .45, 'YXZ');
      if (comfortAt && reach) {
        const dx = comfortAt.x - look.x, dz = comfortAt.z - look.z, d = Math.hypot(dx, dz), k = reach * Math.max(0, (d - 1) / d);
        root.position.x += dx * k; root.position.z += dz * k;
        let turnBy = Math.atan2(dx, dz) - look.yaw;
        turnBy = Math.atan2(Math.sin(turnBy), Math.cos(turnBy));
        root.rotation.y += turnBy * reach;
      }
      if (travel.weight > 0) {
        root.position.lerp(travel.position, travel.weight);
        const base = root.rotation.y - spin, by = Math.atan2(Math.sin(travel.yaw - base), Math.cos(travel.yaw - base)); // (a spin still turns on top)
        root.rotation.y += by * travel.weight;
        root.rotation.x += .45 * travel.swim; // lying forward into the swim
      }
      character.reset();
      character.life(dt, travel.shut > .5);
      turn('spine', .08 + Math.sin(t * 1.6) * .04 * calm);
      turn('chest', .04);
      turn('head', -.05 + Math.sin(t * .7) * .06, Math.sin(t * .5) * .25 * calm, 0);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.25 + Math.sin(t * 1.3 + sign) * .12 * calm, 0, sign * (.35 + Math.sin(t * 1.1) * .08));
        turn(`${side}Elbow`, -.45);
      }
      if (cheer) for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -2.3 * cheer, 0, sign * .3 * cheer);
        turn(`${side}Elbow`, .3 * cheer);
      }
      if (wonder) {
        turn('head', .15 * wonder, 0, .38 * wonder); // a curious tilt
        turn('spine', .2 * wonder);
        turn('rightShoulder', -.9 * wonder, 0, -.2 * wonder);
        turn('rightElbow', -1.5 * wonder); // a hand to her chin
      }
      if (thought) {
        thought.group.visible = wonder > .02;
        thought.group.scale.setScalar(.4 + wonder * .9);
        thought.group.position.y = look.height * .95 + wonderTime * .35;
        thought.sparkle.rotation.y = time * 2;
        thought.sparkle.scale.setScalar(.6 + Math.abs(Math.sin(time * 3)) * .6);
      }
      if (carry) {
        for (const [side, sign] of [['left', 1], ['right', -1]]) { // arms round him, tighter on a tap
          turn(`${side}Shoulder`, -1.05 - .3 * hug, 0, -sign * (.15 + .25 * hug));
          turn(`${side}Elbow`, -1.25 - .35 * hug);
        }
        turn('head', -.12 - .15 * onward, 0, .1 * hug);
        carry.position.y = carryRest.y + .3 * hug + .1 * onward;
        carry.rotation.x = carryRest.x + .28 * hug;
        root.translateZ(onward * .7); // swims on a little, then drifts back
      }
      if (lean) { // arms folded on the rock, chin up toward the palace
        turn('spine', .25 - .18 * sigh + .05 * dream);
        turn('head', .05 + .2 * dream - .12 * sigh, 0, .3 * dream + .12 * sigh);
        for (const [side, sign] of [['left', 1], ['right', -1]]) {
          turn(`${side}Shoulder`, -1 + .25 * sigh - .5 * dream, 0, -sign * (.3 + .1 * dream));
          turn(`${side}Elbow`, -1.3 - .7 * dream);
        }
      }
      if (sing) {
        turn('head', -.28 * sing); turn('chest', -.1 * sing);
        turn('rightShoulder', -.9 * sing, 0, .35 * sing); turn('rightElbow', -1.3 * sing); // hand on her heart
        turn('leftShoulder', -.3 * sing, 0, .6 * sing);
      }
      if (raise) { turn('rightShoulder', -2.1 * raise, 0, -.25 * raise); turn('rightElbow', .35 * raise); turn('head', -.15 * raise); }
      if (kissIn || kissOut) {
        turn('rightShoulder', -1.15 * kissIn - 1.7 * kissOut, 0, -.15 * kissIn - .35 * kissOut);
        turn('rightElbow', -2 * kissIn - .15 * kissOut);
        turn('head', -.05 * kissIn - .25 * kissOut);
      }
      if (embrace) for (const [side, sign] of [['left', 1], ['right', -1]]) { // arms round her little sister
        turn(`${side}Shoulder`, -1.15 * embrace, 0, -sign * .25 * embrace);
        turn(`${side}Elbow`, -1.1 * embrace);
      }
      if (rise) for (const [side, sign] of [['left', 1], ['right', -1]]) { // arms open wide: the first sight of the sky
        turn(`${side}Shoulder`, -.6 * rise, 0, sign * 1.1 * rise);
        turn(`${side}Elbow`, .3 * rise);
      }
      if (waveArm) {
        turn('rightShoulder', -1.6 * waveArm, 0, -.4 * waveArm);
        turn('rightElbow', -.6 * waveArm - .3 * waveArm * Math.sin(wave));
      }
      // Phases advance by speed × dt, so a speed change during a reaction never
      // jumps the wave (sin(time × speed) would shake when the speed changes).
      const sweep = travel.swim * (1 - travel.hold);
      if (sweep) for (const [side, sign] of [['left', 1], ['right', -1]]) { // arms back along her sides
        turn(`${side}Shoulder`, .35 * sweep, 0, sign * -.2 * sweep);
        turn(`${side}Elbow`, .3 * sweep);
      }
      if (travel.point) { turn('rightShoulder', -1.45 * travel.point, 0, -.15 * travel.point); turn('rightElbow', .35 * travel.point); turn('head', -.12 * travel.point); }
      if (travel.hold) for (const [side, sign] of [['left', 1], ['right', -1]]) { // arms round someone she carries (scene 4)
        turn(`${side}Shoulder`, -1.1 * travel.hold, 0, -sign * .2 * travel.hold);
        turn(`${side}Elbow`, -1.2 * travel.hold);
      }
      if (travel.reach) for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, -.85 * travel.reach, 0, -sign * .25 * travel.reach);
        turn(`${side}Elbow`, -.2 * travel.reach);
      }
      if (travel.think) { turn('rightShoulder', -.9 * travel.think, 0, -.2 * travel.think); turn('rightElbow', -1.5 * travel.think); }
      if (travel.lean) turn('spine', .35 * travel.lean);
      if (travel.greet) { turn('rightShoulder', -1.5 * travel.greet, 0, -.4 * travel.greet); turn('rightElbow', (-.7 - .3 * Math.sin(time * 4)) * travel.greet); }
      if (travel.nod || travel.tilt) turn('head', .35 * travel.nod, 0, .35 * travel.tilt);
      swim += dt * (2.2 + (kick + travel.swim) * 2.6);
      wave += dt * 7;
      const amplitude = (.14 + (kick + travel.swim * .8) * .22) * calm;
      // When she rises (scene 3) the tail curls back so its fin flicks up out of the water.
      tail.joints.forEach((joint, s) => { joint.rotation.x = .05 + Math.sin(phase + swim - s * .6) * amplitude * (s ? 1 : .4) + (s >= 2 ? .38 * rise : 0); });
      tail.fin.rotation.x = Math.sin(phase + swim - TAIL_SEGMENTS * .6) * amplitude * 1.4;
      // A smaller lateral flex follows the same phase as the existing kick.
      // This adds secondary movement without touching any cue or travel position.
      if (pilot) {
        const flow = (.035 + .045 * travel.swim) * calm;
        tail.joints.forEach((joint, s) => { joint.rotation.z = Math.sin(phase + swim - s * .6 + .8) * flow * s / TAIL_SEGMENTS; });
        tail.fin.rotation.y = Math.sin(phase + swim - TAIL_SEGMENTS * .6 + .8) * flow * 1.5;
      }
    },
    reset() { reaction.reset(); if (pilot) { swim = wave = 0; for (const joint of tail.joints) joint.rotation.z = 0; tail.fin.rotation.y = 0; } for (const key of ['weight', 'swim', 'hold', 'point', 'reach', 'think', 'nod', 'tilt', 'lean', 'shut', 'greet']) travel[key] = 0; },
  };
}

export function createMermaids(ctx, { pilot = false } = {}) {
  const reactions = { 'little-mermaid': 'spin', 'sister-1': 'flip', 'sister-2': 'flip' };
  return MERMAIDS.map(look => createMermaid(ctx, look, { reaction: reactions[look.id], pilot }));
}
