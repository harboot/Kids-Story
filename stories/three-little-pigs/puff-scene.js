import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth } from '../../core/math.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { createPig, createWolf } from './characters.js';
import { createFlowersAndButterflies } from './farm.js';
import { createHuffBlast, createRabbits, createStrawBits, createWindStreaks } from './meadow.js';
import { createDeer, createFireflies, createLongShadows, createMushrooms, createOakTree, createSquirrels, createStickHouse, createStickPile } from './forest.js';
import { EVENING, STICKS_LAYOUT, buildWoodsLand, setupEveningLight } from './sticks-scene.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'puff');
const L = STICKS_LAYOUT; // the same edge of the woods as scene 3, the same evening

// Wolfie stands front-right of the stick house and blows toward it. Pod and Pip hide
// inside: peeking from the windows while it stands, panicking in the sticks once it
// tumbles down.
export const PUFF_LAYOUT = Object.freeze({
  wolfie: { x: 2.8, z: .6, scale: 1.25 },
  pod: { x: L.house.x + 1.1, z: L.house.z + .3, yaw: -.2, scale: 1.1 },
  pip: { x: L.house.x - 1.1, z: L.house.z + .3, yaw: .2, scale: 1.1 },
  wind: [L.house.x - 2.8, L.house.z - .6], // from Wolfie toward the house
});
const P = PUFF_LAYOUT;
const windLength = Math.hypot(...P.wind), WIND = [P.wind[0] / windLength, P.wind[1] / windLength];

const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const WOLF_YAW = Math.atan2(WIND[0], WIND[1]); // facing the house, blowing

// The opening's story actions, in step with the camera (seconds): Pod and Pip peek
// out of the stick house windows; Wolfie comes up the footpath to the round door and
// knocks (the pigs duck), steps back to his spot and blows: the house tumbles down
// and two little pigs squeal in the sticks. It stays down to the end of the opening;
// when play starts it stands again, the pigs back at the windows (user decisions).
export const PUFF_STEPS = Object.freeze({ walk: [2.2, 4], knock: [4.1, 5.3], back: [5.4, 6.4], blow: 6.5, settle: 12 });
export const DOOR = Object.freeze({ x: L.house.x + .15, z: L.house.z + 2.3 }); // at the gap in the little front fence
const FOOTPATH = { x: .6, z: 6 };
const TO_DOOR = createPathMover([[FOOTPATH.x, 0, FOOTPATH.z], [-.3, 0, 2.6], [DOOR.x, 0, DOOR.z]]);
const BACK = createPathMover([[DOOR.x, 0, DOOR.z], [P.wolfie.x, 0, P.wolfie.z]]);

// The story tap on Wolfie while the house stands: his big blow, the camera beside
// him, along the blast to the house as it tumbles, and down to the pigs in the sticks.
export const PUFF_BLOW = Object.freeze({ blow: .3, end: 6.4 });
export const PUFF_BLOW_CINEMATIC = Object.freeze({
  duration: 7, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1, look: [P.wolfie.x, 2, P.wolfie.z], angle: -.5, distance: 3.2, height: .6 },
    { t: 2.6, look: [1, 1.4, -1.1], angle: .2, distance: 6, height: 2 },
    { t: 4.6, look: [L.house.x + .6, 1.4, L.house.z], angle: .9, distance: 7.5, height: 2.6 },
    { t: 6, look: [L.house.x, 1, L.house.z + .3], angle: .3, distance: 5, height: 1.4 },
  ]),
});

/**
 * The 12-second opening cinematic follows the story text: down the footpath to Pod
 * and Pip peeking from the stick house windows, round to Wolfie knocking at the round
 * door, close on his puffed-up cheeks, wide as the house tumbles down, then to the
 * two pigs squealing in the sticks.
 */
export const PUFF_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [L.house.x, 1, 3], angle: .2, distance: 8, height: 9 },
    { t: 2.4, look: [L.house.x, 1.3, L.house.z + 1.5], angle: .15, distance: 4.2, height: .5 },
    { t: 4.8, look: [DOOR.x, 1.5, DOOR.z - .5], angle: .8, distance: 3.6, height: .7 },
    { t: 7, look: [P.wolfie.x, 2, P.wolfie.z], angle: -.5, distance: 3.2, height: .6 },
    { t: 9.4, look: [L.house.x + .6, 1.6, L.house.z], angle: .9, distance: 7.5, height: 2.6 },
    { t: 11, look: [L.house.x, 1, L.house.z + .3], angle: .3, distance: 5, height: 1.4 },
  ]),
});

// Scene 6: Wolfie huffs and puffs and blows the stick house down; Pod and Pip panic in the sticks.
export function createPuffScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: PUFF_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupEveningLight(THREE, scene);
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 32 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stream, clouds, woods } = buildWoodsLand(ctx);
  const at = new THREE.Vector3();

  // An evening breeze, and twigs, autumn leaves and dust for Wolfie's huff.
  const wind = createWindStreaks(ctx, { direction: WIND, strength: .3 });
  const twigs = createStrawBits(THREE, scene, { count: 90, color: 0x8a5a32, size: .32 });
  const leaves = createStrawBits(THREE, scene, { count: 70, color: 0xd8762e, size: .2 });
  const dust = createStrawBits(THREE, scene, { count: 70, color: 0xc8a878, size: .1 });
  for (const bits of [twigs, leaves, dust]) bits.setWind(WIND[0] * 2.4, WIND[1] * 2.4);

  // The stick house (only Wolfie's huff blows it down), its lantern, Wolfie and the pigs.
  const house = createStickHouse(ctx, { ...L.house, collapsible: true, fall: WIND, bits: twigs, peekers: true });
  const lanternLight = new THREE.PointLight(0xffb060, 2, 5, 1.5);
  lanternLight.position.copy(house.lantern);
  scene.add(lanternLight);
  let gust = 0;
  const blast = createHuffBlast(ctx);
  const mouth = new THREE.Vector3();
  const huff = () => {
    gust = 1; sound('bigGust');
    wolfie.head.getWorldPosition(mouth).add(at.set(WIND[0] * .45, -.1, WIND[1] * .45));
    blast.start(mouth, WIND, Math.hypot(L.house.x - mouth.x, L.house.z - mouth.z));
    house.blowDown();
  };
  // Every tap on Wolfie blows: a huff and a puff, or a giant sneeze that does the same.
  const wolfie = createWolf({ ...ctx, onBlow: huff, onSneeze: huff }, { ...P.wolfie, yaw: Math.atan2(WIND[0], WIND[1]) });
  const pod = createPig(ctx, 'pod', { ...P.pod, panic: true });
  const pip = createPig(ctx, 'pip', { ...P.pip, panic: true });
  const pigs = [[pod, P.pod], [pip, P.pip]];
  let pigsShown = false;
  const showPigs = shown => { pigsShown = shown; for (const [pig, spot] of pigs) { pig.place(spot.x, spot.z, spot.yaw, true); pig.root.visible = shown; } };
  showPigs(false);
  // While the house stands, the same two pigs are seen inside, peeking out of the windows.
  const peekers = [['pod', house.windows[1]], ['pip', house.windows[0]]].map(([kind, spot]) => ({ ...createPig(ctx, kind, { ...spot, peek: true }), id: `${kind}-window` }));

  const pile = createStickPile(ctx, L.pile);
  const oaks = L.oaks.map(oak => createOakTree(ctx, oak));
  const squirrels = createSquirrels(ctx, { ...L.squirrels, trunk: L.oaks[0] });
  const rabbits = createRabbits(ctx, L.rabbits);
  const mushrooms = createMushrooms(ctx, L.mushrooms);
  const deer = createDeer(ctx, L.deer);
  const flowers = createFlowersAndButterflies(ctx, { patches: L.flowers, butterflies: 3 });
  const fireflies = createFireflies(ctx, { count: 40 });
  createLongShadows(ctx, { sun: EVENING.sun, spots: [
    ...woods.spots, ...L.oaks.map(o => ({ x: o.x, z: o.z, h: 4.5 * o.size, w: 2.4 * o.size })),
    { x: P.wolfie.x, z: P.wolfie.z, h: 2.4, w: .8 }, { x: L.deer.x, z: L.deer.z, h: 1.4, w: .6 }, { ...L.pile, h: .5, w: 1.4 }, { ...L.squirrels, h: .6, w: 1.6 },
    { ...L.mushrooms, h: .6, w: 1.4 }, { ...L.rabbits, h: .6, w: 1.2 }, ...L.bushes.map(b => ({ ...b, h: .8, w: 1.4 })),
  ] });
  const things = [wolfie, pod, pip, ...peekers, house, pile, squirrels, rabbits, mushrooms, deer, ...oaks];
  let blastWait = 0;

  // The opening: what the story text says happens, played as the camera flies in.
  const S = PUFF_STEPS;
  let story = 0, heading = TO_DOOR.progress(0).yaw; // Wolfie's heading eases round to where he is going or looking
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) story = S.settle; // straight to play: the house standing
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      if (before > S.settle + .1) return;
      let spot, yaw, walk;
      if (story < S.back[0]) { // up the footpath to the round door, and a knock
        const { position, yaw: ahead } = TO_DOOR.progress(smooth((story - S.walk[0]) / (S.walk[1] - S.walk[0])));
        spot = position; yaw = story < S.walk[1] ? ahead : Math.atan2(L.house.x - DOOR.x, L.house.z - DOOR.z);
        walk = hold(story, S.walk[0], S.walk[1] - .2, .35);
      } else { // back to his spot, turned to blow
        const { position, yaw: ahead } = BACK.progress(smooth((story - S.back[0]) / (S.back[1] - S.back[0])));
        spot = position; yaw = story < S.back[1] - .3 ? ahead : WOLF_YAW;
        walk = hold(story, S.back[0], S.back[1] - .2, .3);
      }
      const turn = Math.atan2(Math.sin(yaw - heading), Math.cos(yaw - heading)) * (1 - Math.exp(-dt * 7));
      heading += Math.max(-dt * 3.5, Math.min(dt * 3.5, turn)); // eased, and never faster than a calm turn
      Object.assign(wolfie.travel, { x: spot[0], z: spot[2], yaw: heading, walk, knock: hold(story, S.knock[0], S.knock[1], .3), weight: 1 - smooth((story - S.back[1]) / .5) });
      if (passed(S.knock[0] + .3)) { sound('knock'); if (!house.down) house.onTap(); } // tok tok tok: the house wobbles
      if (passed(S.blow) && !wolfie.busy) wolfie.blow(); // and the big blow: the house strains and tumbles down
      if (passed(S.settle)) { // play starts: the house stands again, the pigs back at the windows
        house.setLevel(0);
        for (const thing of [wolfie, ...peekers]) if (!thing.busy) thing.reset();
        Object.assign(wolfie.travel, { weight: 0, walk: 0, knock: 0 });
      }
    },
    reset() { story = 0; heading = TO_DOOR.progress(0).yaw; Object.assign(wolfie.travel, { weight: 0, walk: 0, knock: 0 }); },
  };

  // The story tap on Wolfie while the house stands: his big blow (PUFF_BLOW_CINEMATIC).
  let moment = -1;
  const blowing = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      if (before < PUFF_BLOW.blow && moment >= PUFF_BLOW.blow && !wolfie.busy) wolfie.blow();
      if (moment > PUFF_BLOW.end) moment = -1;
    },
    reset() { moment = -1; },
  };
  const ready = () => story > S.settle && moment < 0 && !house.down && !house.straining && !wolfie.busy;
  const wolfTarget = {
    ...wolfie,
    cinematic: () => (ready() ? PUFF_BLOW_CINEMATIC : null),
    onTap() {
      if (ready()) { moment = 0; return; }
      wolfie.onTap(); // while the house is down: his usual blow or sneeze
    },
  };

  return template.complete({
    tapTargets: things.map(thing => (thing === wolfie ? wolfTarget : thing)).map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.puff,
    update(dt) {
      opening.update(dt);
      blowing.update(dt);
      // The pigs at the windows: seen while the house stands, ducking at a knock or in the wind.
      const standing = !house.down && house.level < .05;
      for (const pig of peekers) { pig.root.visible = standing; pig.duck(wolfie.travel.knock > .2 || house.straining || gust > .2); }
      for (const thing of things) thing.update(dt);
      if (!pigsShown && house.down && house.level > .3) { showPigs(true); sound('pigScared'); }
      else if (pigsShown && !house.down && house.level < .5) showPigs(false);
      lanternLight.intensity = 2 * Math.max(0, 1 - house.level * 3);
      gust = Math.max(0, gust - dt * .45);
      wind.gust(gust);
      blast.update(dt);
      // The huff: dust, leaves and twigs whipped up along the blast, toward the house.
      blastWait -= dt;
      if (gust > .25 && blastWait <= 0) {
        blastWait = reducedMotion() ? .25 : .06;
        const along = Math.random(), push = [WIND[0] * 6 * gust, WIND[1] * 6 * gust];
        at.set(P.wolfie.x + (L.house.x - P.wolfie.x) * along, .1, P.wolfie.z + (L.house.z - P.wolfie.z) * along);
        dust.emit(at, 3, .8, .5, push);
        leaves.emit(at, 2, 1.2, 1.1, push);
        twigs.emit(at.set(L.house.x + WIND[0], 1 + Math.random() * 1.8, L.house.z + WIND[1]), 1, 1.4, .8, push);
      }
      for (const bits of [twigs, leaves, dust]) bits.update(dt);
      wind.update(dt);
      stream.update(dt);
      flowers.update(dt);
      clouds.update(dt);
      fireflies.update(dt);
      sparkles.update(dt);
    },
    reset() {
      gust = 0; blast.clear(); for (const bits of [twigs, leaves, dust]) bits.clear(); sparkles.clear();
      for (const thing of things) thing.reset();
      showPigs(false);
      opening.reset();
      blowing.reset();
    },
  });
}
