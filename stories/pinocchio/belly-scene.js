import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { createBubbles } from '../../core/effects/bubbles.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createChirp, createGeppetto, createMusicNotes, createPinocchio } from './characters.js';
import { createCandle } from './workshop.js';
import { buildBoat } from './shore.js';
import { BELLY, createBellyPool, createBellyRoom, createGeppettoCamp, createLittleFish } from './belly.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'belly');
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const hold = (t, a, b, edge = .2) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const ease = (value, target, dt, rate = 7, speed = 2.4) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));

// Where things stand (world space) inside the belly (front open toward +z).
export const BELLY_LAYOUT = Object.freeze({
  geppetto: { x: -1.1, z: -1.7, yaw: .55, seat: .5 }, // sitting on a crate by his candle
  table: { x: -.2, z: -2.3 },
  pinocchio: { x: .35, z: -.7, yaw: -1.1 },
  chirp: { x: 1.9, z: -2, yaw: -.5 }, // on a crate
  boat: { x: -3.9, z: -1.8, yaw: .35 },
  pool: { x: 3, z: .6 },
  crates: [[4.6, -3.4, .7], [5.4, -2.6, .5], [-3, -3.8, .55]],
  // The camera only turns this far either way, so it always looks in through the open front.
  turnLimit: .8,
});
const L = BELLY_LAYOUT;
const CRATE = .4; // Chirp's crate
export const BELLY_VIEW = Object.freeze({ target: [0, 1.4, -.8], position: [0, 3.2, 6.6] });

/**
 * The 13-second cinematic follows the story text: in through the whale's yawning
 * mouth after Pinocchio, along the curved ribs toward the candlelight, Geppetto by his
 * candle, a close-up of the hug, the feather tickle, then the big sneeze that blows
 * the boat out of the mouth (and back).
 */
export const BELLY_INTRO = Object.freeze({
  duration: 13,
  keys: Object.freeze([
    { t: 0, look: [-7, 2.1, -.4], angle: -1.57, distance: 7, height: .5 },
    { t: 2, look: [-3, 1.4, -.2], angle: -1.2, distance: 4.2, height: .4 },
    { t: 3.8, look: [L.table.x - .3, 1.2, L.table.z + .2], angle: -.6, distance: 3.4, height: .6 },
    { t: 5.4, look: [-.4, 1.5, -1.2], angle: .2, distance: 2.6, height: .3 },
    { t: 7.4, look: [0, 1.6, -1], angle: .35, distance: 4, height: 1 },
    { t: 9.6, look: [-2, 1.6, -1], angle: -.3, distance: 6, height: 1.4 },
    { t: 11, look: [-5, 1.6, -.5], angle: -.8, distance: 6, height: 1 },
  ]),
});
// The opening, in step with the cinematic: Pinocchio walks in from the mouth (WALK_IN),
// "My boy!", the hug, a tickle, then the big sneeze (the boat out of the mouth and back).
export const BELLY_STEPS = Object.freeze({ walk: [.3, 3.6], myBoy: 3.8, hug: 4.4, tickle: 7.8, sneeze: 9, settle: 13 });
export const WALK_IN = Object.freeze([[-6.4, 0, -.3], [-2.6, 0, .3], [L.pinocchio.x, 0, L.pinocchio.z]]);
// The story tap on Pinocchio (every other tap, the first after the opening): a tickle,
// then at once the big sneeze; the camera follows the boat to the mouth and back.
export const BIG_SNEEZE = Object.freeze({ sneeze: 1.4, end: 5 });
export const SNEEZE_CINEMATIC = Object.freeze({
  duration: 7.6, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1, look: [L.pinocchio.x, 1.4, L.pinocchio.z], angle: .3, distance: 2.8, height: .4 },
    { t: 2.8, look: [-2, 1.6, -1], angle: -.3, distance: 6, height: 1.4 },
    { t: 4.2, look: [-5, 1.6, -.5], angle: -.8, distance: 6, height: 1 },
    { t: 6, look: [L.boat.x, 1, L.boat.z], angle: -.4, distance: 4.4, height: .8 },
  ]),
});
// The big sneeze (the third tickle): seconds into it.
export const SNEEZE = Object.freeze({ blow: 1, out: 1.9, back: 3.4 });

// Scene 8: inside Big Blue, Pinocchio finds Geppetto by his candle. They hug, then
// Pinocchio tickles the whale with a gull feather: three tickles and Big Blue sneezes.
export function createBellyScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: BELLY_INTRO, ...BELLY_VIEW, turnLimit: L.turnLimit });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0x1a2448, fog: [22, 60], fogColor: 0x1a2448,
    hemisphere: [0xffd8e0, 0x8a4a6a, 1.7],
    sun: { color: 0xffe8f0, intensity: 1.1, position: [3, 8, 12] }, // soft light in through the open front
  });
  const glow = new THREE.PointLight(0xffb070, 2.4, 11, 1.4); // the candle's warm glow round the camp
  glow.position.set(L.table.x, 2, L.table.z + .6);
  scene.add(glow);
  const mouthLight = new THREE.PointLight(0x8ab0ff, 1.4, 9, 1.6); // a little moonlight in through the mouth
  mouthLight.position.set(-BELLY.length / 2 + 1, 2, 0);
  scene.add(mouthLight);
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 90 });
  const splash = createSplash(THREE, scene, { count: 120 });
  const bubbles = createBubbles(THREE, scene, { count: 40, ceiling: 4.5 });
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const at = new THREE.Vector3();

  // The belly, Geppetto's camp, the pool and its fish, the candle.
  const belly = createBellyRoom(ctx);
  createGeppettoCamp(ctx, { table: L.table, seat: { x: L.geppetto.x - Math.sin(L.geppetto.yaw) * .1, z: L.geppetto.z - Math.cos(L.geppetto.yaw) * .1 }, crates: L.crates });
  const pool = createBellyPool({ ...ctx, bubbles, splash }, L.pool);
  const fish = createLittleFish(ctx, { ...L.pool, radius: .85 });
  const candle = createCandle(ctx, { x: L.table.x - .05, y: .61, z: L.table.z - .1 });
  // Geppetto's boat, with its lantern. Tap: it rocks and the lantern swings.
  const boatRoot = addGroup(THREE, scene, "Geppetto's boat", L.boat.x, 0, L.boat.z, L.boat.yaw);
  const hull = addGroup(THREE, boatRoot, 'Boat hull', 0, .3, 0);
  buildBoat(THREE, kit, hull, 0x3a7ab8, { mast: true });
  const lantern = addGroup(THREE, hull, 'Boat lantern', .55, .9, -.7);
  mesh(new THREE.CylinderGeometry(.01, .01, .3, 4), matte(0x3a3a3a), 0, .15, 0, 1, 1, 1, lantern);
  mesh(kit.round, new THREE.MeshBasicMaterial({ color: 0xffc870 }), 0, -.05, 0, .1, .13, .1, lantern);
  const boatHit = createHitBox(THREE, boatRoot, { radius: 1.2, y: .8, name: 'boat hit area' });
  let rock = 0, rockWant = 0, rockClock = 0, gone = 0;
  const boatReaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { rockWant = hold(t, 0, .85); }, rest() { rockWant = 0; } });
  const boat = {
    id: 'boat', object: boatRoot, hit: boatHit,
    onTap() { boatReaction.trigger(); sound('creak'); },
    /** 0 = in place, 1 = blown out of the mouth by the sneeze. */
    blow(k) { gone = k; },
    update(dt) {
      boatReaction.update(dt);
      const calm = reducedMotion() ? .4 : 1;
      rock = ease(rock, rockWant, dt, 5, 2);
      rockClock += dt * 2.2;
      hull.rotation.z = Math.sin(rockClock) * (.02 + rock * .14) * calm;
      lantern.rotation.z = -Math.sin(rockClock - .4) * (.05 + rock * .4) * calm;
      boatRoot.position.set(L.boat.x - gone * 9, Math.sin(Math.PI * Math.min(1, gone)) * 1.6, L.boat.z + gone * 1.4);
      boatRoot.rotation.y = L.boat.yaw + gone * 1.2;
    },
    reset() { boatReaction.reset(); rock = rockWant = 0; gone = 0; },
  };

  // Geppetto on his crate (main), Pinocchio with a gull feather, Chirp on a crate.
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0xff7a9a });
  const geppetto = createGeppetto({ ...ctx, notes }, { ...L.geppetto, carve: false });
  const gTurn = createRigRotator(geppetto.character);
  let chisel = null, glass = null;
  geppetto.root.traverse(node => { if (node.name === 'Chisel') chisel = node; if (!glass && node.isMesh && node.geometry.type === 'CircleGeometry') glass = node.material; });
  const clearGlass = glass?.color.clone(), misty = new THREE.Color(0xffffff);
  const pinocchio = createPinocchio({ ...ctx, notes }, { ...L.pinocchio, alive: true });
  const pTurn = createRigRotator(pinocchio.character);
  const feather = addGroup(THREE, pinocchio.character.joints.get('rightWrist'), 'Gull feather', 0, -.08, .05);
  mesh(new THREE.CylinderGeometry(.008, .008, .5, 4), matte(0xf6f0e6), 0, .2, 0, 1, 1, 1, feather);
  mesh(kit.round, matte(0xffffff), 0, .3, 0, .07, .2, .02, feather);
  mesh(kit.round, matte(0x9aa0b0), 0, .46, 0, .04, .06, .015, feather);
  feather.rotation.x = -.6;
  const crate = addGroup(THREE, scene, 'Chirp crate', L.chirp.x, 0, L.chirp.z, L.chirp.yaw);
  mesh(kit.box, matte(0x9a6a40), 0, CRATE / 2, 0, .7, CRATE, .6, crate);
  for (const y of [.1, CRATE - .1]) mesh(kit.box, matte(0x6a4a2c), 0, y, .31, .72, .06, .02, crate);
  const chirp = createChirp({ ...ctx, notes }, { x: 0, y: CRATE, z: 0, perch: false, parent: crate });
  const chirpTarget = { ...chirp, object: crate, hit: createHitBox(THREE, crate, { radius: .72, y: .8, name: 'Chirp crate hit area' }), onTap() { chirp.onTap(); sound('chirp'); } };

  // Tap Geppetto: he gets up and hugs Pinocchio, lifting him up high; his glasses mist up.
  // Tap Pinocchio: he tickles with the feather and the whale rumbles; the third
  // tickle makes Big Blue sneeze "AH-AH-CHOOO!": wind, spray and foam, the boat
  // blown out of the mouth and back, everyone leaning back, Chirp spinning.
  let hugClock = -1, tickleClock = -1, sneezeClock = -1, tickles = 0;
  const w = { sit: 1, hug: 0, lift: 0, mist: 0, tickle: 0, lean: 0 }, want = { ...w };
  const hug = () => { hugClock = 0; sound('heart'); };
  const tickle = (counts = true) => {
    if (sneezeClock >= 0) { sound('giggle'); return; }
    if (counts) tickles += 1;
    if (tickles >= 3) { tickles = 0; sneezeClock = 0; tickleClock = 0; sound('ahChoo'); return; }
    tickleClock = 0; sound('tickle'); belly.shake(.5);
    humAfter = .5;
  };
  let humAfter = -1; // a little "mmm" from the whale after a tickle
  const geppettoTarget = { ...geppetto, onTap() { hug(); } };
  let bigClock = -1, sneezeNext = true, settled = false;
  const ready = () => settled && bigClock < 0 && sneezeClock < 0 && hugClock < 0 && !pinocchio.busy;
  const pinocchioTarget = {
    ...pinocchio,
    cinematic: () => (sneezeNext && ready() ? SNEEZE_CINEMATIC : null),
    onTap() {
      if (sneezeNext && ready()) { sneezeNext = false; bigClock = 0; tickles = 0; tickle(false); return; }
      if (bigClock < 0) sneezeNext = true;
      tickle();
    },
  };
  const bigSneeze = {
    update(dt) {
      if (bigClock < 0) return;
      const before = bigClock;
      bigClock += dt;
      if (before < BIG_SNEEZE.sneeze && bigClock >= BIG_SNEEZE.sneeze) { tickles = 2; tickle(); }
      if (bigClock >= BIG_SNEEZE.end && sneezeClock < 0) bigClock = -1;
    },
    reset() { bigClock = -1; sneezeNext = true; },
  };
  const P0 = new THREE.Vector3(L.pinocchio.x, 0, L.pinocchio.z);
  const G = L.geppetto, TURN_TO_GEPPETTO = Math.atan2(Math.sin(G.yaw + Math.PI - L.pinocchio.yaw), Math.cos(G.yaw + Math.PI - L.pinocchio.yaw)), front = new THREE.Vector3(G.x + Math.sin(G.yaw) * .62, 0, G.z + Math.cos(G.yaw) * .62);
  const story8 = {
    update(dt) {
      if (hugClock >= 0) { hugClock += dt; if (hugClock > 3.2) hugClock = -1; }
      if (tickleClock >= 0) { tickleClock += dt; if (tickleClock > 2.2 && sneezeClock < 0) tickleClock = -1; }
      if (humAfter >= 0) { humAfter -= dt; if (humAfter < 0) sound('hum'); }
      let blow = 0;
      if (sneezeClock >= 0) {
        const before = sneezeClock;
        sneezeClock += dt;
        const s = sneezeClock;
        belly.breathe(s < SNEEZE.blow ? smooth(s / SNEEZE.blow) : 1 - smooth((s - SNEEZE.blow) / .4));
        if (before < SNEEZE.blow && s >= SNEEZE.blow) {
          belly.shake(1); sound('splash');
          for (let k = 0; k < 6; k++) splash.emit(at.set(-1 + k * .9, .3, -3 + (k % 2)), { amount: 10, speed: 4, spread: 1.4, size: .14 });
          for (let k = 0; k < 4; k++) sparkles.emit(at.set(-2 - k * 1.2, 1.5, -1), { amount: 10, spread: .8, speed: 1.4, size: .1, life: 1.4, tint: 0xe8f6ff });
          bubbles.emit(pool.object.localToWorld(at.set(0, .3, 0)), { amount: 16, speed: 2, spread: .8, size: .1 });
        }
        blow = s < SNEEZE.blow ? 0 : s < SNEEZE.out ? smooth((s - SNEEZE.blow) / (SNEEZE.out - SNEEZE.blow)) : 1 - smooth((s - SNEEZE.out) / (SNEEZE.back - SNEEZE.out));
        if (s > SNEEZE.back) { sneezeClock = -1; tickleClock = -1; belly.breathe(0); }
      }
      boat.blow(blow);
      const hugT = hugClock >= 0 ? hugClock / 3.2 : -1;
      want.hug = hugT >= 0 ? hold(hugT, .08, .85) : 0;
      want.sit = hugT >= 0 ? 1 - hold(hugT, 0, .9) : 1;
      want.lift = hugT >= 0 ? hold(hugT, .2, .75) : 0;
      want.mist = hugT >= 0 ? hold(hugT, .3, .95, .1) : 0;
      want.tickle = tickleClock >= 0 && sneezeClock < 0 ? hold(tickleClock / 2.2, 0, .85) : sneezeClock >= 0 && sneezeClock < SNEEZE.blow ? 1 : 0;
      want.lean = sneezeClock >= 0 ? hold(sneezeClock / SNEEZE.back, .25, .7, .1) : 0;
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 6, key === 'mist' ? 1 : 1.4);
      // Pinocchio is lifted up in front of Geppetto, then set down again.
      if (pinocchio.travel.weight === 0) { // (in the opening he walks in himself)
        pinocchio.root.position.lerpVectors(P0, front, smooth(w.lift * 1.4)).setY(w.lift * .75);
        pinocchio.root.rotation.y = L.pinocchio.yaw + TURN_TO_GEPPETTO * smooth(w.lift * 1.4);
      }
      chirp.root.rotation.y = sneezeClock >= 0 ? smooth((sneezeClock - SNEEZE.blow) / 1.6) * Math.PI * 4 : 0;
    },
    pose() {
      const calm = reducedMotion() ? .4 : 1, wiggle = Math.sin((hugClock >= 0 ? hugClock : 0) * 9);
      // Geppetto: sitting on his crate (stands up for the hug), arms round his boy.
      geppetto.character.root.position.y -= G.seat * w.sit;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        gTurn(`${side}Hip`, -1.45 * w.sit); gTurn(`${side}Knee`, 1.5 * w.sit);
        gTurn(`${side}Shoulder`, -.5 * w.sit - 1.9 * w.hug, 0, sign * -.25 * w.hug); gTurn(`${side}Elbow`, -.9 * w.sit - .6 * w.hug);
      }
      gTurn('spine', .1 * w.sit - .12 * w.lift - .25 * w.lean);
      gTurn('head', -.25 * w.lift);
      if (chisel) chisel.visible = false;
      if (glass) { glass.color.copy(clearGlass).lerp(misty, w.mist); glass.opacity = .45 + w.mist * .5; }
      // Pinocchio: the feather tickling, legs kicking happily when lifted, leaning back in the sneeze.
      const tick = Math.sin((tickleClock >= 0 ? tickleClock : 0) * 10) * calm;
      pTurn('rightShoulder', -2.2 * w.tickle + tick * .25 * w.tickle, 0, 0); pTurn('rightElbow', -.6 * w.tickle + tick * .3 * w.tickle);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { pTurn(`${side}Hip`, sign * wiggle * .35 * w.lift * calm); pTurn(`${side}Knee`, .4 * w.lift); }
      pTurn('leftShoulder', -2 * w.lift); pTurn('rightShoulder', -2 * w.lift);
      pTurn('spine', -.3 * w.lean);
      pTurn('head', -.2 * w.tickle - .2 * w.lean);
    },
    reset() { hugClock = tickleClock = sneezeClock = humAfter = -1; tickles = 0; for (const key of Object.keys(w)) w[key] = want[key] = key === 'sit' ? 1 : 0; belly.breathe(0); },
  };

  // The opening: Pinocchio walks in from the mouth to the candlelight, Geppetto calls
  // "My boy!", the hug, a tickle, then the big sneeze; play starts at settle.
  const S = BELLY_STEPS, walkIn = createPathMover(WALK_IN);
  const turnToward = (from, to, dt) => { const d = Math.atan2(Math.sin(to - from), Math.cos(to - from)); return Math.abs(d) <= dt * 3.4 ? to : from + Math.sign(d) * dt * 3.4; };
  let story = 0, heading = 0, stroll = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) { story = S.settle; Object.assign(pinocchio.travel, { weight: 0, walk: 0 }); }
      const before = story;
      story += dt;
      const t = story, passed = k => before < k && t >= k;
      if (t < S.settle && pinocchio.travel.weight > 0 || before === 0) {
        const u = Math.max(0, Math.min(1, (t - S.walk[0]) / (S.walk[1] - S.walk[0]))), place = walkIn.progress(u);
        const goal = u < 1 ? place.yaw : L.pinocchio.yaw;
        heading = before === 0 ? walkIn.progress(0).yaw : turnToward(heading, goal, dt);
        stroll = ease(stroll, u > 0 && u < 1 ? 1 : 0, dt, 6, 3);
        Object.assign(pinocchio.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: heading, walk: stroll });
        if (u >= 1 && heading === L.pinocchio.yaw && stroll < .01) Object.assign(pinocchio.travel, { weight: 0, walk: 0 });
      }
      if (reducedMotion()) { if (!settled && sneezeClock < 0) settled = true; return; }
      if (passed(S.myBoy)) sound('yes');
      if (passed(S.hug)) hug();
      if (passed(S.tickle)) tickle(false);
      if (passed(S.sneeze)) { tickles = 2; tickle(); }
      if (!settled && t >= S.settle && sneezeClock < 0 && hugClock < 0) { settled = true; tickles = 0; }
    },
    reset() { story = 0; settled = false; heading = 0; stroll = 0; Object.assign(pinocchio.travel, { weight: 0, walk: 0 }); },
  };
  const targets = [geppettoTarget, pinocchioTarget, chirpTarget, candle, boat, pool, fish, belly];
  const things = [opening, bigSneeze, story8, belly, geppetto, pinocchio, chirp, candle, boat, pool, fish];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  return template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.belly,
    update(dt) {
      for (const thing of things) thing.update(dt);
      story8.pose();
      notes.update(dt);
      sparkles.update(dt);
      splash.update(dt);
      bubbles.update(dt);
    },
    reset() { sparkles.clear(); notes.clear(); for (const thing of things) thing.reset(); },
  });
}
