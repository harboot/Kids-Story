import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth } from '../../core/math.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig, createWolf } from './characters.js';
import { createFireflies } from './forest.js';
import { createBrickHouse, createOwl, createSheep } from './bricks.js';
import { BRICKS_LAYOUT, NIGHT, NIGHT_LAND, buildBrickHill } from './bricks-scene.js';
import { createBrickInterior, createCat, createSoupPot, createWashing } from './interior.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'dinner');
const L = BRICKS_LAYOUT; // the same hill and the same open-front brick house as scene 9
const H = L.house, W = 3.5, D = 2.8, CHIMNEY_Z = -D * .45;
// Two torches by the front corners, out to the sides so they never block the view inside (house space).
const SIDE_TORCHES = [{ x: -W - 1.1, z: D - .4 }, { x: W + 1.1, z: D - .4 }];
const local = (x, z, yaw = 0) => ({ x: H.x + x, z: H.z + z, yaw });

// Everyone round the long dinner table: the pigs behind it (facing the open front),
// Wolfie at one end with his spoon, Mother Pig at the other, the soup pot on the fire.
export const DINNER_LAYOUT = Object.freeze({
  pip: { ...local(-1.9, -.35), scale: 1.15 },
  pod: { ...local(-.9, -.35), scale: 1.15 },
  penny: { ...local(.15, -.35), scale: 1.15 },
  mother: { ...local(-2.95, .6, Math.PI / 2), scale: .95 },
  wolfie: { ...local(1.75, .6, -Math.PI / 2), scale: 1.25 },
  pot: { ...local(W - .9, CHIMNEY_Z), y: .25 },
  cat: local(-2.75, -.6, Math.PI / 2),
  washing: local(0, -.9),
  owl: { x: -7.2, z: -1.4, yaw: .8 }, sheep: L.sheep,
});
const P = DINNER_LAYOUT;

const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const lerp = (a, b, t) => a + (b - a) * t;
const path = points => createPathMover(points.map(([px, pz]) => [H.x + px, 0, H.z + pz]));

// The opening's story actions, in step with the camera (seconds): everyone quiet,
// looking at Wolfie; his tummy rumbles and he bows his head, sorry; Penny raises her
// ladle and offers him soup; Mother Pig comes in at the door carrying an apple pie
// (user decision), sets it on the table; Wolfie eats, tail wagging, and the party
// starts: singing, laughing, a toast, swaying.
export const DINNER_STEPS = Object.freeze({ rumble: 1.5, offer: 4, walk: [5.2, 8.4], pie: 8.6, eat: 8.8, party: 9.4, settle: 13 });
const MOTHER_IN = path([[.6, D + 2.2], [0, D + .2], [-1, 2.15], [-2.95, 2], [P.mother.x - H.x, P.mother.z - H.z]]);
export const MOTHER_FROM = Object.freeze({ x: H.x + .6, z: H.z + D + 2.2 }); // outside, at the door

// The story tap on the soup pot (every other tap, once play starts): sharing the
// soup. Penny goes to the pot, fills her ladle, takes it round to Wolfie, he eats,
// and she goes back to her place; the camera follows the ladle.
export const SHARE = Object.freeze({ toPot: [.2, 1.8], dip: 2, toWolf: [2.8, 4.6], offer: 4.8, eat: 5.2, back: [5.6, 7], end: 7.2 });
const PENNY_TO_POT = path([[P.penny.x - H.x, P.penny.z - H.z], [1.2, -.6], [1.9, -.95]]);
const PENNY_TO_WOLF = path([[1.9, -.95], [1.55, -.1]]);
const PENNY_BACK = path([[1.55, -.1], [1, -.3], [P.penny.x - H.x, P.penny.z - H.z]]);
export const SHARE_CINEMATIC = Object.freeze({
  duration: 7.6, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1, look: [P.pot.x, 1, P.pot.z], angle: .5, distance: 6, height: 1 },
    { t: 3.2, look: [H.x + 1.6, 1.3, H.z - .3], angle: .25, distance: 5.5, height: 1 },
    { t: 5, look: [P.wolfie.x, 1.5, P.wolfie.z], angle: .2, distance: 4.2, height: .6 },
    { t: 6.2, look: [H.x - .6, 1.2, H.z + .4], angle: .3, distance: 7.2, height: 2.4 },
  ]),
});

/**
 * The 13-second opening cinematic follows the story text: close on Wolfie's rumbling
 * tummy, up to his shy face, across to Penny's ladle, to the door where Mother Pig
 * comes in with her apple pie, to her at the end of the table, then back and round
 * the table where they all eat together.
 */
export const DINNER_INTRO = Object.freeze({
  duration: 13,
  keys: Object.freeze([
    { t: 0, look: [P.wolfie.x, 1.1, P.wolfie.z], angle: .35, distance: 4.2, height: .2 },
    { t: 2.4, look: [P.wolfie.x, 1.9, P.wolfie.z], angle: .2, distance: 3.8, height: .3 },
    { t: 4.2, look: [P.penny.x, 1.5, P.penny.z], angle: 0, distance: 4.4, height: .5 },
    { t: 6.4, look: [H.x, 1.3, H.z + D + .4], angle: -.3, distance: 5, height: 1 },
    { t: 9, look: [P.mother.x + .6, 1.3, P.mother.z], angle: -.25, distance: 4.4, height: .6 },
    { t: 11.2, look: [H.x - .6, 1.2, H.z + .4], angle: .3, distance: 7.2, height: 2.4 },
  ]),
});

// Scene 10: Wolfie was only hungry and lonely; everyone shares warm soup as friends.
export function createDinnerScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: DINNER_INTRO, target: [H.x, 1.8, H.z + .6], position: [H.x, 5.2, H.z + .6 + 10.5] });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: NIGHT.sky, fog: [30, 105], fogColor: NIGHT.fog,
    hemisphere: [0x9aaae0, 0x3a3a50, 1.6],
    sun: { color: 0xd0dcff, intensity: 1.5, position: NIGHT.moon },
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 56 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stars, clouds } = buildBrickHill(ctx, NIGHT_LAND);

  // The house, open at the front; the dining room with its long table and the feast.
  const house = createBrickHouse(ctx, { ...H, finished: true, cutaway: true, torches: SIDE_TORCHES });
  const inside = createBrickInterior(ctx, { ...H, dining: true });
  const lamp = new THREE.PointLight(0xffc070, 3, 9, 1.2);
  lamp.position.copy(inside.lantern);
  const fireLight = new THREE.PointLight(0xff9040, 1.6, 4, 1.4);
  fireLight.position.set(P.pot.x, .9, P.pot.z);
  scene.add(lamp, fireLight);
  const notes = createMusicNotes(THREE, scene);
  const pot = createSoupPot(ctx, { ...P.pot, fire: true });
  const washing = createWashing(ctx, P.washing);
  const cat = createCat(ctx, P.cat);
  const wolfie = createWolf(ctx, { ...P.wolfie, dinner: true });
  const pip = createPig({ ...ctx, notes }, 'pip', { ...P.pip, laugh: true, party: 'sing' });
  const pod = createPig({ ...ctx, notes }, 'pod', { ...P.pod, laugh: true, party: 'laugh' });
  const penny = createPig({ ...ctx, notes }, 'penny', { ...P.penny, ladle: true, party: 'toast' });
  const mother = createPig({ ...ctx, notes }, 'mother', { ...P.mother, party: 'sway' });
  const owl = createOwl(ctx, P.owl);
  const sheep = createSheep(ctx, P.sheep);
  const fireflies = createFireflies(ctx, { count: 40, seed: 9, area: [[-12, 12], [-12, 6]] });
  const things = [wolfie, mother, pip, pod, penny, pot, washing, cat, owl, sheep];
  const pigs = [pip, pod, penny, mother];
  let glow = 0;

  // Mother Pig's apple pie: on the table, or in her hands as she comes in.
  const pie = inside.pie, pieRest = pie.position.clone(), carried = new THREE.Vector3();
  const holdPie = amount => { // 1: in her hands, 0: on the table
    if (amount <= 0) { pie.position.copy(pieRest); return; }
    const reach = .4 * P.mother.scale, yaw = mother.root.rotation.y;
    carried.set(mother.root.position.x + Math.sin(yaw) * reach, .98 * P.mother.scale, mother.root.position.z + Math.cos(yaw) * reach);
    pie.parent.worldToLocal(carried);
    pie.position.lerpVectors(pieRest, carried, amount);
  };

  // Walk a pig along a path between two story times, heading eased and clamped.
  const headings = new Map();
  const steer = (pig, mover, when, end, story, dt, endYaw) => {
    const { position, yaw: ahead } = mover.progress(smooth((story - when) / (end - when)));
    const yaw = story < end - .2 ? ahead : endYaw;
    let heading = headings.get(pig) ?? pig.root.rotation.y; // from where the pig faces now
    const turn = Math.atan2(Math.sin(yaw - heading), Math.cos(yaw - heading)) * (1 - Math.exp(-dt * 7));
    heading += Math.max(-dt * 3.5, Math.min(dt * 3.5, turn));
    headings.set(pig, heading);
    Object.assign(pig.travel, { x: position[0], z: position[2], yaw: heading, walk: hold(story, when, end - .15, .35) });
  };

  // The opening: what the story text says happens, played as the camera flies in.
  const S = DINNER_STEPS;
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) story = S.settle; // straight to play: the party
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      if (before > S.settle + .1) return;
      const hush = 1 - smooth((story - S.party) / .4);
      for (const pig of pigs) pig.travel.hush = hush; // all quiet, watching Wolfie, until the party starts
      steer(mother, MOTHER_IN, S.walk[0], S.walk[1], Math.max(S.walk[0], story), dt, P.mother.yaw);
      mother.travel.weight = 1 - smooth((story - S.walk[1] - .3) / .4);
      mother.travel.carry = 1 - smooth((story - S.pie) / .4);
      holdPie(mother.travel.carry);
      if (passed(S.rumble) && !wolfie.busy) wolfie.onTap(); // rumble... sorry
      if (passed(S.offer) && !penny.busy) penny.onTap(); // a ladle of soup, held out to him
      if (passed(S.eat)) wolfie.eat(); // he eats, tail wagging
      if (passed(S.settle)) {
        for (const thing of [wolfie, ...pigs]) if (!thing.busy) thing.reset();
        holdPie(0);
        headings.clear();
      }
    },
    reset() { story = 0; headings.clear(); for (const pig of pigs) pig.reset(); holdPie(0); },
  };

  // The story tap on the soup pot (every other tap, in play): sharing the soup.
  let moment = -1, potTaps = 0;
  const sharing = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      const passed = when => before < when && moment >= when;
      const T = SHARE;
      if (moment < T.toWolf[0]) steer(penny, PENNY_TO_POT, T.toPot[0], T.toPot[1], moment, dt, Math.atan2(P.pot.x - H.x - 1.9, P.pot.z - H.z + .95));
      else if (moment < T.back[0]) steer(penny, PENNY_TO_WOLF, T.toWolf[0], T.toWolf[1], moment, dt, Math.atan2(P.wolfie.x - H.x - 1.55, P.wolfie.z - H.z + .1));
      else steer(penny, PENNY_BACK, T.back[0], T.back[1], moment, dt, 0);
      penny.travel.weight = smooth(moment / .5) * (1 - smooth((moment - T.back[1]) / .2));
      penny.travel.hush = 1 - smooth((moment - T.back[1]) / .2);
      if (passed(T.dip) && !penny.busy) penny.onTap(); // the ladle up, full of soup
      if (passed(T.offer) && !penny.busy) penny.onTap();
      if (passed(T.eat)) wolfie.eat();
      if (moment > T.end) { moment = -1; Object.assign(penny.travel, { weight: 0, walk: 0, hush: 0 }); headings.delete(penny); }
    },
    reset() { moment = -1; potTaps = 0; },
  };
  const ready = () => story > S.settle && moment < 0 && potTaps % 2 === 0;
  const potTarget = {
    ...pot,
    cinematic: () => (ready() ? SHARE_CINEMATIC : null),
    onTap() {
      const tell = ready();
      if (story > S.settle && moment < 0) potTaps++;
      pot.onTap(); // the lid lifts, steam puffs up
      if (tell) moment = 0;
    },
  };

  return template.complete({
    tapTargets: things.map(thing => (thing === pot ? potTarget : thing)).map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.dinner,
    update(dt) {
      opening.update(dt);
      sharing.update(dt);
      for (const thing of things) thing.update(dt);
      house.update(dt);
      glow += dt * 7;
      fireLight.intensity = 1.6 + Math.sin(glow) * .2 + Math.sin(glow * 1.7) * .1;
      notes.update(dt);
      stars?.update(dt);
      clouds.update(dt);
      fireflies.update(dt);
      sparkles.update(dt);
    },
    reset() { notes.clear(); sparkles.clear(); house.reset(); for (const thing of things) thing.reset(); opening.reset(); sharing.reset(); },
  });
}
