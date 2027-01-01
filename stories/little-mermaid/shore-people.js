import { addGroup } from '../../core/geometry.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createFigure } from './figure.js';
import { createPrinceCharacter } from './ship.js';
import { beachHeight } from './beach.js';

// Scene 5's people on the beach: the prince lying on the sand, and the kind girl
// from the chapel who finds him.
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

/**
 * The prince lying on his back on the sand, head inland (−X), feet toward the sea.
 * Idle: slow breathing. Taps alternate: he slowly lifts his head and looks round at
 * the girl, then he lifts a hand.
 */
export function createLyingPrince({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { x, z, pilot = false }) {
  const prince = createPrinceCharacter({ expression: 'neutral', pilot });
  // Feet at the root; the holder lays the standing rig on its back (face up, head −Z),
  // the root's yaw turns the head toward −X.
  const root = addGroup(THREE, scene, 'Prince on the sand', x, beachHeight(x, z) + .14, z, Math.PI / 2);
  // The sand rises inland under his head: tilt him along the slope so his head
  // rests on the sand instead of sinking into it.
  root.rotation.order = 'YXZ';
  const holder = addGroup(THREE, root, 'Prince lying');
  holder.rotation.x = -Math.PI / 2;
  holder.add(prince.root);
  const turn = createRigRotator(prince);
  const hit = createHitBox(THREE, root, { radius: .95, y: .25, name: 'prince hit area' });
  hit.position.z = -.85; // the middle of his body
  let breath = 0, lift = 0, look = 0, hand = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      const e = smooth(t / .35) * (1 - smooth((t - .7) / .3)), calm = reducedMotion() ? .5 : 1;
      lift = (variation ? .4 : 1) * e * calm;
      look = variation ? 0 : e * calm;
      hand = variation ? e * calm : 0;
    },
    rest() { lift = 0; look = 0; hand = 0; } });
  // Story travel (scene 5's opening): `weight` blends his feet from their spot (0)
  // to `x` (1), out in the shallows where the Little Mermaid pushes him ashore;
  // in the water he floats at the surface.
  const travel = { weight: 0, x };
  const slope = px => Math.atan2(beachHeight(px - 1.6, z) - beachHeight(px, z), 1.6);
  return {
    id: 'prince', root, object: root, hit, travel,
    get busy() { return reaction.active; },
    onTap() { sound(reaction.trigger() ? 'princeHand' : 'princeWake'); },
    update(dt) {
      reaction.update(dt);
      if (travel.weight > 0) {
        const px = x + (travel.x - x) * travel.weight, sand = beachHeight(px, z) + .14, afloat = smooth((.1 - sand) / .2);
        root.position.set(px, Math.max(sand, .06), z);
        root.rotation.x = slope(px) * (1 - afloat);
      } else { root.position.set(x, beachHeight(x, z) + .14, z); root.rotation.x = slope(x); }
      breath += dt * 1.4; // a phase clock: slow, even breathing
      prince.reset();
      prince.life(dt, lift < .15 && !hand); // asleep until he lifts his head
      const b = Math.sin(breath) * (reducedMotion() ? .4 : 1);
      turn('chest', -.03 + b * .03);
      turn('spine', .12 * lift);
      // Head lifts (chin toward chest) and turns toward the girl on his left.
      turn('head', .45 * lift, -.7 * look, 0);
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        turn(`${side}Shoulder`, .1, 0, sign * .25);
        turn(`${side}Elbow`, -.25);
      }
      if (hand) { turn('leftShoulder', -1.3 * hand, 0, .2 * hand); turn('leftElbow', -.7 * hand); }
      turn('leftHip', .05); turn('rightHip', -.12);
      turn('rightKnee', .25);
    },
    reset() { reaction.reset(); breath = 0; travel.weight = 0; },
  };
}

/** The kind girl's look (scene 5, and scene 9 where she dances with the prince). */
export const KIND_GIRL = Object.freeze({
  version: 1, id: 'kind-girl',
  body: { preset: 'female', height: 1.65, headSize: 1.12 },
  face: { preset: 'round', expression: 'smile', eyeSize: 1.2, eyeColor: '#6a4a2a' },
  skin: { color: '#d9a07a' },
  hair: { style: 'ponytail', color: '#8a3b22' },
  clothing: { top: { style: 'long_sleeve_shirt', color: '#f4f1e6', trimColor: '#7fb3d9' }, bottom: { style: 'trousers', color: '#7fb3d9' }, footwear: { style: 'sandals' } },
});

/** The kind girl as a figure: a blue tunic skirt with an apron, a ribbon and a flower in her hair. */
export const createKindGirl = ({ pilot = false } = {}) => createFigure(KIND_GIRL, { tunic: 0x7fb3d9, trim: 0x4f83b9, apron: 0xfff6e2, sash: 0xe8846a, collar: 0xffffff, lace: 0xffffff, ribbon: 0xe8846a, flower: 0xffd6e4 }, { pilot });

/**
 * The kind girl from the chapel: a cream blouse, a sky-blue skirt over trousers, an
 * apron and an auburn ponytail with a ribbon. Idle: she stands near the prince's head, looking down at
 * him with a gentle sway. Taps alternate: she hurries a step closer and kneels to
 * help him up, then she waves and calls for help.
 */
export function createGirl({ THREE, scene, sound = () => {}, reducedMotion = () => false }, { x, z, yaw = 0, toward = 0, pilot = false }) {
  const character = createKindGirl({ pilot });
  const root = addGroup(THREE, scene, 'Kind girl', x, beachHeight(x, z), z, yaw);
  root.add(character.root);
  const turn = createRigRotator(character);
  const hit = createHitBox(THREE, root, { radius: .85, y: .85, name: 'girl hit area' });
  // How far the hips drop when she kneels: measured once from the pose itself.
  const ankle = new THREE.Vector3();
  function kneelPose(k) {
    turn('spine', .35 * k);
    turn('head', .3 * k);
    turn('leftHip', -1.35 * k); turn('leftKnee', 1.9 * k);
    turn('rightHip', -.25 * k); turn('rightKnee', 2.1 * k);
    turn('leftShoulder', -1 * k, 0, .1 * k); turn('leftElbow', -.5 * k);
    turn('rightShoulder', -1.1 * k, 0, -.1 * k); turn('rightElbow', -.4 * k);
  }
  character.reset(); kneelPose(1); character.root.updateMatrixWorld(true);
  const footY = Math.min(...['leftAnkle', 'rightAnkle'].map(id => root.worldToLocal(character.joints.get(id).getWorldPosition(ankle)).y));
  const kneelDrop = Math.max(0, footY - .06);
  character.reset();

  let kneel = 0, step = 0, waveArm = 0, wave = 0, sway = 0;
  const reaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, variation) {
      const calm = reducedMotion() ? .4 : 1;
      if (variation === 0) {
        step = smooth(t / .3) * (1 - smooth((t - .78) / .22)) * calm;
        kneel = smooth((t - .2) / .25) * (1 - smooth((t - .75) / .2));
        waveArm = 0;
      } else {
        step = 0; kneel = 0;
        waveArm = smooth(t / .2) * (1 - smooth((t - .8) / .2)) * calm;
      }
    },
    rest() { kneel = 0; step = 0; waveArm = 0; } });
  // Story travel (scene 5's opening): `weight` blends her from her spot (0) to
  // `x`/`z`/`yaw` (1); `walk` swings her legs and arms as she runs.
  const travel = { weight: 0, x, z, yaw, walk: 0 };
  return {
    id: 'girl', root, object: root, hit, character, travel,
    get busy() { return reaction.active; },
    onTap() { sound(reaction.trigger() ? 'girlWave' : 'girl'); },
    update(dt) {
      reaction.update(dt);
      sway += dt * .9; wave += dt * 6;
      const calm = reducedMotion() ? .4 : 1;
      // The step: a short hurry toward the prince along `toward`.
      const w = travel.weight;
      const sx = x + Math.sin(toward) * .45 * step + (travel.x - x) * w, sz = z + Math.cos(toward) * .45 * step + (travel.z - z) * w;
      root.position.set(sx, beachHeight(sx, sz) - kneelDrop * kneel, sz);
      root.rotation.y = yaw + Math.atan2(Math.sin(travel.yaw - yaw), Math.cos(travel.yaw - yaw)) * w;
      character.reset();
      character.life(dt);
      turn('spine', .12 + Math.sin(sway) * .03 * calm); // looking down at him
      turn('head', .28 + Math.sin(sway * .7) * .05 * calm, Math.sin(sway * .5) * .12 * calm, 0);
      turn('leftShoulder', -.15, 0, .12); turn('rightShoulder', -.15, 0, -.12);
      turn('leftElbow', -.5); turn('rightElbow', -.5);
      if (step) { const s = Math.sin(wave) * .3 * step * (1 - kneel); turn('leftHip', -s); turn('rightHip', s); } // steps fade into the kneel
      const run = travel.walk * w;
      if (run) { // running: legs and arms swing, a little lean forward
        const r = Math.sin(wave * 1.3) * run;
        turn('spine', -.1 * run); turn('head', -.25 * run);
        turn('leftHip', -.6 * r); turn('rightHip', .6 * r);
        turn('leftKnee', .5 * Math.max(0, r) + .2 * run); turn('rightKnee', .5 * Math.max(0, -r) + .2 * run);
        turn('leftShoulder', .5 * r); turn('rightShoulder', -.5 * r);
      }
      if (kneel) kneelPose(kneel);
      if (waveArm) {
        turn('head', -.35 * waveArm);
        turn('rightShoulder', -2.2 * waveArm, 0, -.35 * waveArm);
        turn('rightElbow', -.4 * waveArm - .25 * waveArm * (1 + Math.sin(wave)) * .5);
      }
    },
    reset() { reaction.reset(); travel.weight = travel.walk = 0; },
  };
}
