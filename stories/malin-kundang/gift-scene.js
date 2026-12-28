import { createGiftFilm, giftStoryAt } from './gift-watch.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { heroPose } from './camera.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createVillager } from './characters.js';
import { createChickens } from './chickens.js';
import { createHands } from './held-props.js';
import { createHomeSet, homeGround } from './home.js';
import { metadata } from './metadata.js';
import { createParcel } from './parcel.js';
import { createTradingShip } from './trading-ship.js';
import { createAroma, createBowl, createCat, createLeafTable, createSpoon, createStove, KITCHEN } from './yard-kitchen.js';

// Scene 7: Malin's ship lies in the bay. The fisherman runs up the hill with the news;
// Ibu hops for joy, cooks Malin's favorite food, wraps it in a banana leaf and hurries
// down the path to the shore (scene 8 meets her there).
export const GIFT_STEPS = Object.freeze({
  run: [.1, 3.1], news: [3.1, 4.5], joy: [3.5, 4.8], toStove: [4.8, 5.3], stir: [5.3, 7], bowl: [7, 7.5], toTable: [7.4, 8.1],
  serve: [8.1, 8.6], fold: [8.7, 9.7], pick: [9.8, 10.3], hurry: [10.4, 12.4], wave: [12.2, 12.9], settle: 13.7,
});
const S = GIFT_STEPS;
export const GIFT_LAYOUT = Object.freeze({
  first: [1.6, 0, .25], stove: [2.2, 0, .22], table: [1.03, 0, .25], shore: [1, 0, 3.2], fisher: [-.9, 0, 3], hen: [3.1, 0, 2.4], ship: [1, -6.5, 50],
});
const L = GIFT_LAYOUT;
const news = createPathMover([[.9, 0, 14.5], [1.1, 0, 9], [-.1, 0, 4.8], L.fisher]);
const hurry = createPathMover([L.table, [.28, 0, .35], [.3, 0, 1.45], [.6, 0, 2.4], L.shore]);
const SHORE_YAW = .4, FISHER_YAW = Math.atan2(L.first[0] - L.fisher[0], L.first[2] - L.fisher[2]);

export const GIFT_POSE = heroPose({ hero: [1, 0, 3.2], angle: .95, ground: homeGround });
/** The story tap: Ibu hugs the parcel and waves to the ship. */
export const HUG = Object.freeze({ hug: [0, 1.7], wave: [1.7, 3], end: 4 });
export const HUG_CINEMATIC = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [{ t: 1.1, look: [1, 1.25, 3.2], angle: .5, distance: 3, height: .3 }, { t: 3.3, look: [1, 1.25, 3.2], angle: .62, distance: 3.2, height: .35 }],
});
export function giftGround(x, z) {
  for (const [sx, sz, r, h] of [[...KITCHEN.stove, .6, 1], [...KITCHEN.table, .6, .75]]) if (Math.hypot(x - sx, z - sz) < r) return h;
  return homeGround(x, z);
}

export function createGiftScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'gift'), renderScene: scene, ...GIFT_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createCueSound(audio, SOUNDS);
  const { bananas, sky } = createHomeSet(THREE, scene, kit, { mood: 'noon' });
  const { ship, sails } = createTradingShip(THREE, scene, kit);
  ship.name = 'Malin’s ship in the bay';
  ship.position.fromArray(L.ship);
  ship.scale.setScalar(1.5);
  const mother = createVillager(THREE, scene, kit, 'mother', L.first[0], L.first[2], 0, sound);
  const fisher = createVillager(THREE, scene, kit, 'fisher', L.fisher[0], L.fisher[2], 0, sound);
  const stove = createStove(THREE, scene, kit, sound);
  const { leaf, fold } = createLeafTable(THREE, scene, kit);
  const { bowl, curry } = createBowl(THREE, scene, kit);
  const spoon = createSpoon(THREE, scene, kit);
  const cat = createCat(THREE, scene, kit, sound);
  const hens = createChickens(THREE, scene, kit, sound, L.hen);
  const parcel = createParcel(THREE, scene, kit);
  parcel.scale.setScalar(1.45);
  const aroma = createAroma(THREE, parcel, kit);
  const hands = createHands(THREE, mother, scene);
  const held = new THREE.Vector3(), leafSpot = new THREE.Vector3(...KITCHEN.leaf);
  const stumpSpot = new THREE.Vector3(KITCHEN.stump[0], .38, KITCHEN.stump[1]), tableSpot = new THREE.Vector3(.74, .645, .98);

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const hug = createActionClock(HUG.end), sniff = createActionClock(2.2);
  const story = createStoryTap({
    plan: HUG_CINEMATIC, ready: () => clock.settled && !hug.active,
    playing: () => hug.active, start: () => { hug.start(); sound('greet'); }, react: () => mother.onTap(),
  });
  let time = 0, stroke = 0, yaw = 0, fisherYaw = 0;

  function moveMother(dt, t, hop) {
    const stepA = smooth(span(t, S.toStove)), stepB = smooth(span(t, S.toTable)), going = smooth(span(t, S.hurry));
    const path = hurry.progress(going);
    const x = going > 0 ? path.position[0] : L.first[0] + (L.stove[0] - L.first[0]) * stepA + (L.table[0] - L.stove[0]) * stepB;
    const z = going > 0 ? path.position[2] : L.first[2] + (L.stove[2] - L.first[2]) * stepA + (L.table[2] - L.stove[2]) * stepB;
    // Side steps along the kitchen keep her face toward the yard.
    const facing = going > 0 ? (going < 1 ? path.yaw : SHORE_YAW) : t < S.joy[1] ? -.55 : .5 * hold(t, S.toStove, .2) - .5 * hold(t, S.toTable, .2);
    yaw = dt > 0 ? turnToward(yaw, facing, dt, 4.5) : facing;
    mother.object.position.set(x, hop, z);
    mother.object.rotation.y = yaw;
  }

  // The story, played by the film (gift-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = giftStoryAt(filmAt);
    time += dt;
    const t = film.playing ? storyAt : clock.update(dt), again = hug.update(dt);
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    const joy = hold(t, S.joy, .35), stirring = hold(t, S.stir, .35);
    stroke += dt * 4.2 * stirring;
    const hugging = again < 0 ? 0 : hold(again, HUG.hug, .5);
    const hop = .13 * joy * Math.sin(Math.PI * 2 * Math.max(0, t - S.joy[0]) / 1.4) ** 2 + .05 * hugging * Math.sin(Math.PI * Math.max(0, again) / .85) ** 2;
    moveMother(dt, t, hop);
    const bowlHeld = hold(t, [S.bowl[0], S.serve[0]], .35), holding = smooth(span(t, S.pick));
    const wrapping = hold(t, [S.serve[1], S.pick[0]], .3);
    const waving = mother.pose(dt, {
      walk: Math.max(.6 * hold(t, S.toStove, .15), .7 * hold(t, [S.toTable[0], S.toTable[1] - .15], .15), 1.15 * hold(t, [S.hurry[0], S.hurry[1] - .3], .3)),
      pray: .75 * joy, lowered: -.7 * joy + .5 * wrapping + .35 * hugging,
      stir: stirring, carry: Math.max(.75 * bowlHeld, .62 * wrapping, holding * (.85 + .15 * hugging)), stroke,
      wave: Math.max(hold(t, S.wave, .7), again < 0 ? 0 : hold(again, HUG.wave, .7)),
    });

    // The fisherman runs up, points down to the bay, then watches her happily.
    const coming = smooth(span(t, S.run)), path = news.progress(coming);
    const pointing = hold(t, S.news, .4), leaving = Math.atan2(mother.object.position.x - L.fisher[0], mother.object.position.z - L.fisher[2]);
    const fisherFacing = coming < 1 ? path.yaw : pointing > .1 && t < S.news[1] ? .75 : t < S.hurry[0] ? FISHER_YAW : leaving;
    fisherYaw = dt > 0 ? turnToward(fisherYaw, fisherFacing, dt, 4) : fisherFacing;
    fisher.object.position.set(...path.position);
    fisher.object.rotation.y = fisherYaw;
    fisher.pose(dt, { walk: 1.1 * hold(t, [S.run[0], S.run[1] - .3], .3), reach: 1.15 * pointing, wave: .8 * hold(t, [S.hurry[1] - .4, S.settle - .8], .7) });

    hands.read();
    spoon(hands.right, stirring, stroke);
    // The bowl of curry goes from the stump to her hands and on to the table.
    held.copy(hands.middle).lerp(hands.left, waving); // the right hand waves
    held.x += .14 * Math.sin(yaw);
    held.z += .14 * Math.cos(yaw);
    bowl.position.copy(stumpSpot).lerp(held, smooth(span(t, S.bowl))).lerp(tableSpot, smooth(span(t, S.serve)));
    const served = smooth(span(t, S.serve));
    curry.visible = t >= S.bowl[0] - .1 && served < .6;
    const folded = smooth(span(t, S.fold)), wrapped = t >= S.fold[1];
    fold(served, folded);
    leaf.visible = !wrapped;
    parcel.visible = wrapped;
    // The parcel waits on the table, then stays in her hands.
    const smell = sniff.update(dt), lift = smell < 0 ? 0 : hold(smell, [0, 1.5], .4);
    parcel.position.copy(leafSpot).lerp(held, holding);
    parcel.position.y += .06 + .2 * lift + .05 * hugging;
    parcel.rotation.set(0, yaw * holding + .5 * lift * Math.sin(Math.max(0, smell) * 3), .1 * lift * Math.sin(Math.max(0, smell) * 4));
    aroma(time, wrapped ? .35 + .65 * Math.max(lift, hugging) : 0);

    stove.update(dt, stirring);
    cat.update(dt, Math.max(stirring, wrapping));
    hens.update(dt);
    sky(reducedMotion() ? 0 : time);
    ship.position.y = L.ship[1] + .06 * Math.sin(time * .9);
    for (const sail of sails) sail.rotation.y = .04 * Math.sin(time * 1.3);
    bananas.forEach(({ plant }, i) => { plant.rotation.z = .02 * Math.sin(time * .9 + i); });
    if (!reducedMotion()) {
      if (passed(S.news[0])) sound('greet');
      if (passed(S.stir[0])) sound('sizzle');
      if (passed(S.fold[0])) sound('leafWrap');
      if (passed(S.wave[0])) sound('greet');
    }
  }
  function rewind() {
    filmAt = storyAt = was = 0;
    time = 0;
    stroke = 0;
    yaw = fisherYaw = 0;
    for (const each of [clock, hug, sniff, story, mother, fisher, stove, cat, hens]) each.reset();
  }
  const film = createGiftFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    update, reset, music: MUSIC.gift,
    tapTargets: [
      { ...mother, cinematic: story.cinematic, onTap: story.onTap }, fisher, stove, cat, hens,
      { id: 'food-parcel', object: parcel, hit: createHitBox(THREE, parcel, { radius: .19 }), onTap() { if (!sniff.active) sniff.start(); sound('leafWrap'); } },
    ].map(toTapTarget),
  }), { watch: film });
}
