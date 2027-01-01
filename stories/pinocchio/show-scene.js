import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createSunShadows } from './light.js';
import { createCloseUps } from './close-up.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { createShowFilm } from './show-watch.js';
import { mergeColoredParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { pinocchioPose } from './camera.js';
import { createBruno, createChirp, createMusicNotes, createPinocchio } from './characters.js';
import { buildSquareSet } from './square-scene.js';
import { createBunting, createCaravan, createGoldCoins, createParasols, createPuppetStage, createStagePuppet } from './stage.js';
import { createDuckFamily, createGoosePostman, createHedgehogCart, createVillager } from './folk.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'show');
// A bright, hot noon on the square.
export const NOON = Object.freeze({ grass: 0xb8c060, dry: 0xe0c870, cobble: 0xe2cfa6, cobbleDark: 0xc0a882, sky: 0x4aa0f0, horizon: 0xfff0c0, fog: 0xfaecc8 }); // hot and hazy
const toward = (x, z, [tx, tz]) => Math.atan2(tx - x, tz - z); // the yaw that looks at a point

// Where things stand (world space). Bruno's theatre stands on the square where the
// fountain was in the morning view; the fountain is off to one side.
const STAGE = { x: 0, z: -3.2, width: 6.4, depth: 3.2, floor: .9, height: 3.2 };
const FLOOR = STAGE.floor, CENTER = [STAGE.x, STAGE.z + .7];
export const SHOW_LAYOUT = Object.freeze({
  stage: STAGE,
  fountain: { x: 8.6, z: -8.4, radius: 1.6 },
  caravan: { x: 0, z: -10.6, yaw: 0 },
  pinocchio: { x: 0, y: FLOOR, z: -2.4, yaw: 0 },
  bruno: { x: 2.35, y: FLOOR, z: -2.5, yaw: -.5 },
  puppets: [
    { kind: 'clown', x: -2.15, y: FLOOR, z: -2.3, yaw: .35 },
    { kind: 'ballerina', x: -1.1, y: FLOOR, z: -3.25, yaw: .15 },
    { kind: 'knight', x: 1.15, y: FLOOR, z: -3.25, yaw: -.15 },
  ],
  coins: { x: 1.2, y: FLOOR, z: -1.95 },
  chirp: { x: -1.05, y: FLOOR, z: -1.95, yaw: .2 }, // on Pinocchio's school books, left on the stage
  // The audience: people and animals in an arc in front of the stage.
  audience: [
    { kind: 'hen', x: -5.4, z: -.4 }, { kind: 'lady', x: -4.2, z: 1.7 }, { kind: 'dog', x: -2.4, z: 2.5 },
    { kind: 'badger', x: 2.5, z: 2.5 }, { kind: 'farmer', x: 4.3, z: 1.7 }, { kind: 'grandpa', x: 5.4, z: -.3 },
  ].map(spot => ({ ...spot, yaw: toward(spot.x, spot.z, CENTER) })),
  ducks: { x: 0, z: 3.4, radius: 1 },
  goose: { x: 6.6, z: 2.6, yaw: toward(6.6, 2.6, CENTER) },
  hedgehog: { x: -6.9, z: 2.6, yaw: toward(-6.9, 2.6, CENTER) + Math.PI / 2 },
});
const L = SHOW_LAYOUT;
const TOP = FLOOR + STAGE.height;

// The opening's path: Pinocchio walks in through the audience to the front of the
// stage, hops up, lays his school book by Chirp and goes to the middle to dance.
export const ARRIVE = Object.freeze([[-1.6, 0, 6.2], [-1.4, 0, 1.2], [-.3, 0, -.8]]);
const HOP_TO = [-.6, -2], BOOK_SPOT = [-.75, -2.1];
// Where Bruno gives Pinocchio the coins.
export const GIVE_SPOT = Object.freeze({ x: 1.2, z: -2.45 });
// The opening, in step with the cinematic: Pinocchio walks in (0 to 2.4 s), the
// curtains open (2.4), he hops on stage (2.8 to 3.5), lays his book down (3.9) and
// dances with the puppets (4.8); Bruno sneezes (6.6) and cries with joy (9.3), then
// gives him the five gold coins (walks over 10.2, coins 11.4) and goes back.
export const SHOW_STEPS = Object.freeze({ walk: [0, 2.4], curtain: 2.4, hop: [2.8, 3.5], book: 3.9, toSpot: [4, 4.6], dance: 4.8, sneeze: 6.6, sob: 9.3, gift: 10.2, settle: 14 });
const STEPS = SHOW_STEPS;
// Bruno's gift, timed from its start (the opening's, or a story tap's): he walks to
// Pinocchio, holds out his paws, the coins jump and Pinocchio takes them, and back.
export const GIFT = Object.freeze({ walk: [0, 1], offer: [1, 2.4], coins: 1.2, take: [1.5, 2.7], back: [2.6, 3.6], end: 3.8 });
// The story tap on Bruno (every other tap): he sneezes or sobs, then gives the coins again.
const GIFT_TAP_DELAY = 2.6;

export const GIFT_CINEMATIC = Object.freeze({
  duration: 7.6, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.6, look: [L.bruno.x, 2.8, L.bruno.z], angle: -.35, distance: 3.6, height: .3 },
    { t: 3.8, look: [.9, 1.9, -2.3], angle: .25, distance: 3.4, height: .5 },
    { t: 5.6, look: [.4, 1.6, -2.3], angle: -.2, distance: 3.4, height: .5 },
  ]),
});

// The small and the far things, each with a camera moment of its own (close-up.js).
export const SHOW_CLOSE_UPS = Object.freeze({
  coins: { look: [L.coins.x, FLOOR + .6, L.coins.z], angle: .1, distance: 1.9, height: .5 },
  chirp: { look: [L.chirp.x, FLOOR + .55, L.chirp.z], angle: -.15, distance: 1.9, height: .3 },
  ducks: { look: [L.ducks.x, .35, L.ducks.z], angle: .35, distance: 2.9, height: 1 },
  goose: { look: [L.goose.x, 1.05, L.goose.z], angle: -.95, distance: 2.6, height: .35 },
  hedgehog: { look: [L.hedgehog.x, .55, L.hedgehog.z], angle: .9, distance: 2.6, height: .7 },
  fountain: { look: [L.fountain.x, 1.5, L.fountain.z], angle: .25, distance: 4.6, height: 1, lead: 1.4, back: 1.6 },
  'school-bell': { look: [0, 7.1, -24], angle: .2, distance: 6.5, height: -.6, lead: 2, hold: 2.5, back: 2.1 },
});
const REACH = 5.3; // a little wider: Bruno and the puppets dance beside him
export const SHOW_POSE = pinocchioPose({ ...L.pinocchio, reach: REACH });

// Scene 4: on the way to school Pinocchio joins Bruno's puppet show, dances with the
// puppets, and Bruno (sneezing and crying with joy) gives him five gold coins.
export function createShowScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...SHOW_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: NOON.sky, fog: [34, 96], fogColor: NOON.fog,
    hemisphere: [0xfff8e8, 0xb09a6a, 1.45],
    sun: { color: 0xfff0c8, intensity: 3, position: [5, 22, 8] }, // the hot noon sun, high
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 80 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const at = new THREE.Vector3();

  // The square from scene 3 at noon (no small tent: Bruno's big theatre stands here now).
  const audienceBenches = [-1, 1].map(s => ({ x: s * 2.7, z: .5, yaw: toward(s * 2.7, .5, CENTER) }));
  const ring = REACH * 1.45; // the camera's portrait distance from Pinocchio
  const set = buildSquareSet(ctx, {
    palette: NOON, fountain: L.fountain, tent: false,
    clear: (x, z) => Math.abs(Math.hypot(x - L.pinocchio.x, z - L.pinocchio.z) - ring) < 1.4, // nothing tall on the camera's path
    benches: [{ x: -7.8, z: 4.2, yaw: toward(-7.8, 4.2, [0, 0]) }, { x: 8, z: 3.2, yaw: toward(8, 3.2, [0, 0]) }, ...audienceBenches],
    crates: [{ x: -7.2, z: -3.4, yaw: .6 }, { x: 5.4, z: -7.6, yaw: -.4 }],
  });
  const stage = createPuppetStage(ctx, STAGE);
  createCaravan(ctx, L.caravan);
  const front = STAGE.z + STAGE.depth / 2;
  createBunting(ctx, [
    [[-STAGE.width / 2, TOP + .1, front], [-9.2, 3, -.2]],
    [[STAGE.width / 2, TOP + .1, front], [9.2, 3, .2]],
    [[-STAGE.width / 2, TOP + .1, front], [STAGE.width / 2, TOP + .1, front]],
  ]);

  // On the stage: Pinocchio dancing, the three puppets, Bruno, the coins, Chirp.
  const notes = createMusicNotes(THREE, scene, { count: 14, color: 0x3a2f6a });
  const pinocchio = createPinocchio({ ...ctx, notes }, { ...L.pinocchio, alive: true, show: true });
  const puppets = L.puppets.map(({ kind, ...spot }) => createStagePuppet(ctx, kind, spot));
  const bruno = createBruno({
    ...ctx,
    onSneeze(point) { // the sneeze makes the curtains billow and the flags fly
      stage.flutter();
      sparkles.emit(point, { amount: 24, spread: .5, speed: 1.4, size: .1, life: 1.3, tint: 0xffffff });
    },
  }, L.bruno);
  const coins = createGoldCoins(ctx, L.coins);
  const chirp = createChirp({ ...ctx, notes }, L.chirp);
  // Pinocchio's tap: he dances a cancan and the puppets dance with him.
  let noteWait = 0;
  const pinocchioTarget = { ...pinocchio, onTap() { pinocchio.onTap(); for (const puppet of puppets) puppet.onTap(); noteWait = 1.4; } };

  // The audience, people and animals, and more folk round the square.
  const audience = L.audience.map(({ kind, ...spot }) => createVillager(ctx, kind, { ...spot, audience: true, hot: true }));
  createParasols(ctx, audienceBenches.map(bench => ({ ...bench, x: bench.x * 1.4 }))); // beside the benches: they never hide the stage
  const ducks = createDuckFamily(ctx, L.ducks);
  const goose = createGoosePostman(ctx, L.goose);
  const hedgehog = createHedgehogCart(ctx, L.hedgehog);

  // A pouch for the coins in Pinocchio's hand (once Bruno has given them), and the
  // school book he carries in and lays down by Chirp.
  const pouch = addGroup(THREE, pinocchio.hand, 'Coin pouch', 0, -.1, .06);
  kit.mesh(kit.facet, kit.matte(0x9a6a3a), 0, 0, 0, .14, .16, .14, pouch);
  kit.mesh(kit.facet, kit.matte(0xf2c23a), 0, .09, 0, .06, .02, .06, pouch);
  pouch.visible = false;
  const book = addGroup(THREE, pinocchio.hand, 'Carried school book', -.02, -.1, .1);
  kit.mesh(kit.box, kit.matte(0xd0403a), 0, 0, 0, .2, .26, .05, book);
  kit.mesh(kit.box, kit.matte(0xf6efdc), .012, 0, 0, .18, .24, .045, book);
  const P = L.pinocchio, B = L.bruno;
  const arrive = createPathMover(ARRIVE), toSpot = createPathMover([[HOP_TO[0], 0, HOP_TO[1]], [BOOK_SPOT[0] + .3, 0, BOOK_SPOT[1] - .1], [P.x, 0, P.z]]);
  const toGive = createPathMover([[B.x, 0, B.z], [GIVE_SPOT.x, 0, GIVE_SPOT.z]]), fromGive = createPathMover([[GIVE_SPOT.x, 0, GIVE_SPOT.z], [B.x, 0, B.z]]);
  const GIVE_YAW = Math.atan2(P.x - GIVE_SPOT.x, P.z - GIVE_SPOT.z), TO_BRUNO = Math.atan2(GIVE_SPOT.x - P.x, GIVE_SPOT.z - P.z);
  let bHeading = B.yaw, pHeading = P.yaw, giftClock = -1, giftNext = true;
  // Bruno's gift `g` seconds in (or < 0: none): where he is, his pose, Pinocchio's turn.
  const gift = (g, dt) => {
    let place = { position: [B.x, 0, B.z], yaw: B.yaw };
    if (g >= GIFT.walk[0] && g < GIFT.walk[1]) place = toGive.progress(smooth(span(g, GIFT.walk)));
    else if (g >= GIFT.walk[1] && g < GIFT.back[0]) place = { position: [GIVE_SPOT.x, 0, GIVE_SPOT.z], yaw: GIVE_YAW };
    else if (g >= GIFT.back[0] && g < GIFT.back[1]) place = fromGive.progress(smooth(span(g, GIFT.back)));
    bHeading = turnToward(bHeading, place.yaw, dt);
    Object.assign(bruno.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: bHeading, walk: hold(g, GIFT.walk, .35) + hold(g, GIFT.back, .35), offer: hold(g, GIFT.offer, .5) });
    return { take: hold(g, GIFT.take, .5), turn: g >= GIFT.walk[0] && g < GIFT.back[0] + .4 };
  };
  const giftCues = (before, g) => {
    if (before < GIFT.coins && g >= GIFT.coins) coins.onTap();
    if (before < GIFT.take[0] + .3 && g >= GIFT.take[0] + .3) { pouch.visible = true; sound('cling'); sparkles.emit(pouch.getWorldPosition(at), { amount: 18, spread: .3, speed: .6, size: .08, life: 1.4, tint: 0xffe08a }); }
  };

  // The story: Pinocchio arrives, the curtains open, the dance, Bruno's sneeze, tears and
  // gift (played by the film, show-watch.js; at rest it has all happened).
  let story = 0, filmAt = 0, done = {};
  const opening = {
    update(dt) {
      const before = story;
      story = film.playing ? filmAt : story + dt;
      const t = story;
      stage.setOpen(t >= STEPS.curtain ? 1 : 0);
      const cue = (key, fn) => { if (t >= STEPS[key] && !done[key]) { done[key] = true; fn(); } };
      cue('curtain', () => { sound('tada'); sparkles.emit(at.set(STAGE.x, TOP - .3, front + .2), { amount: 18, spread: 1.2, speed: .8, size: .1, life: 1.6, tint: 0xffe08a }); for (const puppet of puppets) puppet.onTap(); });
      if (before < STEPS.hop[0] && t >= STEPS.hop[0]) sound('hop');
      cue('book', () => { book.visible = false; sound('pages'); });
      cue('dance', () => { if (!pinocchio.busy) pinocchioTarget.onTap(); });
      cue('sneeze', () => { if (!bruno.busy) bruno.onTap(); });
      cue('sob', () => { if (!bruno.busy) bruno.onTap(); });
      if (!done.settle) {
        // Pinocchio: walks in, hops up, lays his book down, to the middle; turns to Bruno for the coins.
        let place = { position: [P.x, 0, P.z], yaw: P.yaw }, y = FLOOR;
        if (t < STEPS.walk[1]) { place = arrive.progress(smooth(span(t, STEPS.walk))); y = 0; }
        else if (t < STEPS.hop[0]) { place = { position: ARRIVE[2], yaw: Math.PI }; y = 0; }
        else if (t < STEPS.hop[1]) { const u = smooth(span(t, STEPS.hop)); place = { position: [ARRIVE[2][0] + (HOP_TO[0] - ARRIVE[2][0]) * u, 0, ARRIVE[2][2] + (HOP_TO[1] - ARRIVE[2][2]) * u], yaw: Math.PI }; y = FLOOR * u + Math.sin(Math.PI * u) * .45; }
        else if (t < STEPS.toSpot[0]) place = { position: [HOP_TO[0], 0, HOP_TO[1]], yaw: Math.atan2(BOOK_SPOT[0] - HOP_TO[0], BOOK_SPOT[1] - HOP_TO[1]) };
        else if (t < STEPS.toSpot[1]) place = toSpot.progress(smooth(span(t, STEPS.toSpot)));
        const g = t - STEPS.gift, given = gift(g, dt);
        if (t >= STEPS.dance) place = { position: [P.x, 0, P.z], yaw: given.turn ? TO_BRUNO : P.yaw };
        pHeading = turnToward(pHeading, place.yaw, dt);
        pinocchio.root.position.y = y;
        Object.assign(pinocchio.travel, {
          weight: 1, x: place.position[0], z: place.position[2], yaw: pHeading,
          walk: hold(t, STEPS.walk, .4) + hold(t, STEPS.toSpot, .2), carry: Math.max(hold(t, [-1, STEPS.book], .4), given.take),
          hush: Math.max(1 - smooth((t - STEPS.toSpot[1] + .2) / .6), given.take),
        });
        giftCues(before - STEPS.gift, g);
        // Play starts once everyone is back in place: the taps start from their first reaction again.
        if (t >= STEPS.settle && bHeading === B.yaw && pHeading === P.yaw && !bruno.busy && !pinocchio.busy) {
          done.settle = true; bruno.reset(); pinocchio.reset();
        }
      }
      // Music notes rise over the stage while the dance is on.
      noteWait -= dt;
      if (noteWait > 0 && Math.floor(noteWait * 3) !== Math.floor((noteWait + dt) * 3)) notes.emit(pinocchio.head.localToWorld(at.set(0, .3, 0)));
    },
    reset() { // at rest: on stage, the curtains open, the coins his
      story = STEPS.settle; done = { curtain: true, book: true, dance: true, sneeze: true, sob: true, settle: true };
      noteWait = 0; bHeading = B.yaw; pHeading = P.yaw; giftClock = -1; giftNext = true;
      stage.setOpen(1); pouch.visible = true; book.visible = false; pinocchio.root.position.y = FLOOR;
    },
  };
  // Every other tap on Bruno after the opening: a sneeze or happy tears, then the gift again.
  const giving = {
    update(dt) {
      if (giftClock < 0) return;
      const before = giftClock;
      giftClock += dt;
      const g = giftClock - GIFT_TAP_DELAY, given = gift(g, dt);
      giftCues(before - GIFT_TAP_DELAY, g);
      pHeading = turnToward(pHeading, given.turn ? TO_BRUNO : P.yaw, dt);
      Object.assign(pinocchio.travel, { weight: 1, x: P.x, z: P.z, yaw: pHeading, carry: given.take, hush: given.take });
      if (g > GIFT.end && bHeading === B.yaw && pHeading === P.yaw) {
        giftClock = -1;
        Object.assign(bruno.travel, { weight: 0, walk: 0, offer: 0 });
        Object.assign(pinocchio.travel, { weight: 0, carry: 0, hush: 0 });
      }
    },
    reset() {},
  };
  const closeUps = createCloseUps({ ready: () => !film.playing && giftClock < 0 });
  const ready = () => !film.playing && done.settle && giftClock < 0 && !bruno.busy && !closeUps.playing;
  const brunoTarget = {
    ...bruno,
    cinematic: () => (giftNext && ready() ? GIFT_CINEMATIC : null),
    onTap() {
      if (giftNext && ready()) { giftClock = 0; giftNext = false; bruno.onTap(); return; }
      if (giftClock < 0) giftNext = true;
      bruno.onTap(); // (during the gift too: a sneeze or a sob, never ignored)
    },
  };

  const targets = [brunoTarget, pinocchioTarget, ...puppets, chirp, stage, coins, ...audience, ducks, goose, hedgehog, ...set.targets]
    .map(target => (SHOW_CLOSE_UPS[target.id] ? closeUps.wrap(target, SHOW_CLOSE_UPS[target.id]) : target));
  const film = createShowFilm({
    pinocchio: pinocchioTarget, hero: pinocchio, bruno, chirp, puppets, audience, coins,
    at: seconds => { filmAt = seconds; },
    start() { // before the show: Pinocchio out in the square, his book in his hand
      sparkles.clear(); notes.clear();
      for (const thing of things) thing.reset();
      story = 0; filmAt = 0; done = {}; stage.setOpen(0); pouch.visible = false; book.visible = true; pinocchio.root.position.y = 0;
    },
  });
  mergeColoredParts(THREE, scene, { faces: true }); // fewer draw calls on phones (many characters; no face here blinks or talks)
  const shadows = createSunShadows(ctx, sun, { center: [0, -.8], half: 9, height: 1, intensity: .6 });
  const things = [opening, giving, stage, pinocchio, ...puppets, bruno, coins, chirp, ...audience, ducks, goose, hedgehog, set, closeUps, shadows];
  opening.reset();
  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.show,
    update(dt) {
      for (const thing of things) thing.update(dt);
      notes.update(dt);
      sparkles.update(dt);
    },
    reset() { film.reset(); sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); opening.reset(); },
  }), { watch: film });
}

