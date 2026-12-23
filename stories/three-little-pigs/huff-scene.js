import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { smooth } from '../../core/math.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig, createWolf } from './characters.js';
import { createAppleTree } from './farm.js';
import { FARM } from './farm-scene.js';
import { createCow, createDucks, createHayCart, createHuffBlast, createRabbits, createSparrows, createStrawBits, createStrawHouse, createWheatField, createWindStreaks } from './meadow.js';
import { STRAW_LAYOUT, buildMeadowLand } from './straw-scene.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'huff');
const L = STRAW_LAYOUT; // the same meadow as scene 2, the same day

// Wolfie stands front-right of the straw house and blows toward it; the wind (and
// the roof, when the house blows down) goes away from him.
export const HUFF_LAYOUT = Object.freeze({
  wolfie: { x: 2.4, z: -.6, scale: 1.25 },
  pip: { x: L.house.x, z: L.house.z + .2, yaw: 0, scale: 1.12 }, // hidden inside; seen panicking in the heap once the house blows down
  wind: [L.house.x - 2.4, L.house.z + .6], // from Wolfie toward the house
});
const H = HUFF_LAYOUT;
const windLength = Math.hypot(...H.wind), WIND = [H.wind[0] / windLength, H.wind[1] / windLength];

const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const WOLF_YAW = Math.atan2(WIND[0], WIND[1]); // facing the house, blowing

// The opening's story actions, in step with the camera (seconds): Wolfie strolls up
// from the road to the straw house door and knocks (tok tok tok), steps back to his
// spot, takes a big breath and blows: the house strains and falls, and there is Pip,
// squealing in the heap. The house stays down until the opening ends; when play
// starts it stands again (Pip hidden inside), so a child can blow it down too.
export const HUFF_STEPS = Object.freeze({ walk: [0, 3], knock: [3.3, 4.8], back: [5, 6.4], blow: 6.6, settle: 12 });
export const DOOR = Object.freeze({ x: L.house.x + .2, z: L.house.z + L.house.radius + .9 }); // where he knocks
const ROAD = { x: 6.4, z: 4.2 };
const TO_DOOR = createPathMover([[ROAD.x, 0, ROAD.z], [3, 0, 1.6], [DOOR.x, 0, DOOR.z]]);
const BACK = createPathMover([[DOOR.x, 0, DOOR.z], [H.wolfie.x, 0, H.wolfie.z]]);

// The story tap on Wolfie while the house stands: his big blow, the camera beside
// him, then along the blast to the house as it falls, and down to Pip in the heap.
export const BLOW = Object.freeze({ blow: .3, end: 6.4 });
export const BLOW_CINEMATIC = Object.freeze({
  duration: 7, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1, look: [H.wolfie.x, 1.9, H.wolfie.z], angle: -.9, distance: 3, height: .4 },
    { t: 2.6, look: [.6, 1.6, -1.8], angle: 0, distance: 6, height: 2 },
    { t: 4.6, look: [L.house.x, 1.2, L.house.z], angle: .5, distance: 7.5, height: 3 },
    { t: 6, look: [L.house.x, 1, L.house.z + .2], angle: .2, distance: 5, height: 1.6 },
  ]),
});

/**
 * The 12-second opening cinematic follows the story text: from behind Wolfie as he
 * strolls up from the road, to his knock on the straw house door ("Little pig,
 * little pig, let me come in!"), close to his puffed-up cheeks, wide as the house
 * blows down, then down to Pip squealing in the heap of straw.
 */
export const HUFF_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [5, 1.4, 3], angle: 1, distance: 6, height: 3.5 },
    { t: 2.8, look: [DOOR.x, 1.6, DOOR.z - .3], angle: .6, distance: 3.8, height: .8 },
    { t: 5.6, look: [H.wolfie.x, 1.9, H.wolfie.z], angle: -.9, distance: 3, height: .4 },
    { t: 8, look: [L.house.x, 1.2, L.house.z], angle: .5, distance: 7.5, height: 3 },
    { t: 10.2, look: [L.house.x, 1, L.house.z + .2], angle: .2, distance: 5, height: 1.6 },
  ]),
});

// Scene 5: Wolfie huffs and puffs and blows the straw house down; Pip is left panicking in the heap.
export function createHuffScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: HUFF_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: FARM.sky, fog: [30, 110], fogColor: FARM.fog,
    hemisphere: [0xf8f6ea, 0x9aae5a, 1.7],
    sun: { color: 0xfff0cc, intensity: 2.1, position: [-6, 14, 9] },
  });
  const sound = createStorySound(audio);
  const at = new THREE.Vector3();
  const sparkles = createSparkles(THREE, scene, { count: 32 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const { stream, flowers, clouds } = buildMeadowLand(ctx);

  // A windy day: streaks of wind, straw and bits of grass blowing across the meadow.
  const wind = createWindStreaks(ctx, { direction: WIND, strength: .45 });
  const straw = createStrawBits(THREE, scene, { count: 110 });
  const grassBits = createStrawBits(THREE, scene, { count: 50, color: 0x7fa84a, size: .16 });


  // The straw house (it can blow down), Wolfie, Pip and the animals.
  const notes = createMusicNotes(THREE, scene);
  const house = createStrawHouse({ ...ctx, straw }, { ...L.house, collapsible: true, fall: WIND });
  let gust = 0;
  // Only Wolfie's huff blows the house down: a big blast from his mouth to the house.
  const blast = createHuffBlast(ctx);
  const mouth = new THREE.Vector3();
  const dust = createStrawBits(THREE, scene, { count: 70, color: 0xcdb98e, size: .1 });
  const leaves = createStrawBits(THREE, scene, { count: 40, color: 0x5f9a3a, size: .2 });
  for (const bits of [straw, grassBits, dust, leaves]) bits.setWind(WIND[0] * 2.4, WIND[1] * 2.4);
  const wolfie = createWolf({ ...ctx, onBlow() {
    gust = 1; sound('bigGust');
    wolfie.head.getWorldPosition(mouth).add(at.set(WIND[0] * .45, -.1, WIND[1] * .45));
    blast.start(mouth, WIND, Math.hypot(L.house.x - mouth.x, L.house.z - mouth.z));
    house.blowDown();
  } }, { ...H.wolfie, yaw: Math.atan2(WIND[0], WIND[1]) });
  // Pip hides inside his solid house. When it blows down he is seen in the heap,
  // panicking; when the house is rebuilt he is hidden inside again.
  const pip = createPig({ ...ctx, notes }, 'pip', { ...H.pip, panic: true });
  let pipShown = false;
  pip.root.visible = false;
  const cart = createHayCart({ ...ctx, straw }, L.cart);
  const cow = createCow(ctx, L.cow);
  const ducks = createDucks(ctx, L.ducks);
  const rabbits = createRabbits(ctx, L.rabbits);
  const sparrows = createSparrows(ctx, { ...L.sparrows, roof: house.top });
  const wheat = createWheatField(ctx, { ...L.wheat, breeze: 2.4 });
  const trees = L.trees.map(tree => createAppleTree(ctx, tree));
  const things = [wolfie, pip, house, cart, cow, ducks, rabbits, sparrows, wheat, ...trees];
  let blowWait = 0, blastWait = 0;

  // The opening: what the story text says happens, played as the camera flies in.
  const S = HUFF_STEPS;
  let story = 0, heading = TO_DOOR.progress(0).yaw; // Wolfie's heading eases round to where he is going or looking
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) story = S.settle; // straight to play: the house standing
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      if (before > S.settle + .1) return;
      let spot, yaw, walk = 0;
      if (story < S.back[0]) { // up from the road to the door, and a knock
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
      if (passed(S.knock[0] + .3)) sound('knock');
      if (passed(S.knock[0] + .3) && !house.down) house.onTap(); // the knock makes the flimsy house wobble
      if (passed(S.blow) && !wolfie.busy) wolfie.blow(); // and the big blow: the house strains and falls
      if (passed(S.settle)) { // play starts: the house stands again, Pip hidden inside
        house.setLevel(0);
        for (const thing of [wolfie, pip]) if (!thing.busy) thing.reset();
        Object.assign(wolfie.travel, { weight: 0, walk: 0, knock: 0 });
      }
    },
    reset() { story = 0; heading = TO_DOOR.progress(0).yaw; Object.assign(wolfie.travel, { weight: 0, walk: 0, knock: 0 }); },
  };

  // The story tap on Wolfie while the house stands: his big blow (BLOW_CINEMATIC).
  let moment = -1;
  const blowing = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      if (before < BLOW.blow && moment >= BLOW.blow && !wolfie.busy) wolfie.blow();
      if (moment > BLOW.end) moment = -1;
    },
    reset() { moment = -1; },
  };
  const ready = () => story > S.settle && moment < 0 && !house.down && !house.straining && !wolfie.busy;
  const wolfTarget = {
    ...wolfie,
    cinematic: () => (ready() ? BLOW_CINEMATIC : null),
    onTap() {
      if (ready()) { moment = 0; return; }
      wolfie.onTap(); // while the house is down: his usual blow or sneeze
    },
  };

  return template.complete({
    tapTargets: things.map(thing => (thing === wolfie ? wolfTarget : thing)).map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.huff,
    update(dt) {
      opening.update(dt);
      blowing.update(dt);
      for (const thing of things) thing.update(dt);
      if (!pipShown && house.down && house.level > .3) { pipShown = true; pip.place(H.pip.x, H.pip.z, H.pip.yaw, true); pip.root.visible = true; sound('pigScared'); }
      else if (pipShown && !house.down && house.level < .5) { pipShown = false; pip.root.visible = false; }
      gust = Math.max(0, gust - dt * .45);
      wind.gust(gust);
      wheat.gust(gust);
      blast.update(dt);
      // The huff: dust, leaves and straw whipped up along the blast, toward the house.
      blastWait -= dt;
      if (gust > .25 && blastWait <= 0) {
        blastWait = reducedMotion() ? .25 : .06;
        const along = Math.random(), push = [WIND[0] * 6 * gust, WIND[1] * 6 * gust];
        at.set(H.wolfie.x + (L.house.x - H.wolfie.x) * along, .1, H.wolfie.z + (L.house.z - H.wolfie.z) * along);
        dust.emit(at, 3, .8, .5, push);
        leaves.emit(at, 1, 1, 1.1, push);
        straw.emit(at.set(L.house.x + WIND[0], 1.2 + Math.random() * 2, L.house.z + WIND[1]), 2, 1.4, .8, push);
      }
      dust.update(dt);
      leaves.update(dt);
      // Straw and grass bits lifted by the wind, upwind of the middle, more in a gust.
      blowWait -= dt;
      if (blowWait <= 0) {
        blowWait = reducedMotion() ? .5 : .18 - gust * .1;
        const across = (Math.random() - .5) * 14, back = 7 + Math.random() * 3;
        at.set(-WIND[0] * back - WIND[1] * across, .1, -WIND[1] * back + WIND[0] * across);
        straw.emit(at, 2 + Math.round(gust * 5), 1, .8);
        grassBits.emit(at.set(at.x + 1, .05, at.z), 1 + Math.round(gust * 3), 1.4, .6);
      }
      straw.update(dt);
      grassBits.update(dt);
      wind.update(dt);
      stream.update(dt);
      notes.update(dt);
      flowers.update(dt);
      clouds.update(dt);
      sparkles.update(dt);
    },
    reset() { gust = 0; blast.clear(); dust.clear(); leaves.clear(); straw.clear(); grassBits.clear(); notes.clear(); sparkles.clear(); for (const thing of things) thing.reset(); pipShown = false; pip.place(H.pip.x, H.pip.z, H.pip.yaw, true); pip.root.visible = false; opening.reset(); blowing.reset(); },
  });
}
