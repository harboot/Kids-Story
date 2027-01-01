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
import { createBellyFilm } from './belly-watch.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createChirp, createGeppetto, createMusicNotes, createPinocchio } from './characters.js';
import { createCandle } from './workshop.js';
import { buildBoat } from './shore.js';
import { addPainted, crateParts, createHalo, leafGeometry, strandGeometry, turnedGeometry } from './finish.js';
import { createSunShadows } from './light.js';
import { createCloseUps } from './close-up.js';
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

// Close-ups of the small and the far things (close-up.js).
export const BELLY_CLOSE_UPS = Object.freeze({
  candle: { look: [L.table.x, 1.05, L.table.z], angle: -.02, distance: 2, height: .45 },
  chirp: { look: [L.chirp.x, .95, L.chirp.z], angle: .25, distance: 2.1, height: .35 },
  fish: { look: [L.pool.x, .35, L.pool.z], angle: .1, distance: 2.3, height: 1.3 },
  boat: { look: [L.boat.x, .9, L.boat.z], angle: -.1, distance: 4, height: 1 },
});
// The film: Pinocchio's way in from the mouth to the candlelight.
export const WALK_IN = Object.freeze([[-6.4, 0, -.3], [-2.6, 0, .3], [L.pinocchio.x, 0, L.pinocchio.z]]);
// A tap on Geppetto: he gets up, the boy comes to him, up in the air and down again (seconds).
const HUG = Object.freeze({ come: [0, .8], up: [.75, 1.6], down: [2.5, 3.1], back: [3.1, 3.85], end: 3.9 });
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
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...BELLY_VIEW, turnLimit: L.turnLimit });
  const kit = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0x1a2448, fog: [22, 60], fogColor: 0x1a2448,
    hemisphere: [0xf4c8e0, 0x6a3c6e, 1.35],
    sun: { color: 0xffe8f0, intensity: 1.1, position: [3, 8, 12] }, // soft light in through the open front
  });
  const glow = new THREE.PointLight(0xffb070, 4.2, 11, 1.4); // the candle's warm glow round the camp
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
  createGeppettoCamp(ctx, { table: L.table, seat: { x: L.geppetto.x - Math.sin(L.geppetto.yaw) * .12, z: L.geppetto.z - Math.cos(L.geppetto.yaw) * .12, yaw: L.geppetto.yaw }, crates: L.crates });
  const pool = createBellyPool({ ...ctx, bubbles, splash }, L.pool);
  const fish = createLittleFish(ctx, { ...L.pool, radius: .85 });
  const candle = createCandle(ctx, { x: L.table.x - .05, y: .61, z: L.table.z - .1 });
  // Geppetto's boat, with its lantern. Tap: it rocks and the lantern swings.
  const boatRoot = addGroup(THREE, scene, "Geppetto's boat", L.boat.x, 0, L.boat.z, L.boat.yaw);
  const hull = addGroup(THREE, boatRoot, 'Boat hull', 0, .3, 0);
  buildBoat(THREE, kit, hull, 0x3a7ab8, { mast: false }); // (the whale swallowed the mast)
  addPainted(THREE, hull, 'Lantern pole', [{ geometry: strandGeometry(THREE, [[0, 0, -1.72], [0, .9, -1.76], [0, 1.22, -1.72], [0, 1.3, -1.5], [0, 1.24, -1.36]], [.035, .03, .026, .022, .018], { sides: 7 }), color: 0xb8804e, low: 0x6a4a2c }]);
  const lantern = addGroup(THREE, hull, 'Boat lantern', 0, 1.22, -1.36);
  addPainted(THREE, lantern, 'Lantern frame', [{ geometry: new THREE.TorusGeometry(.04, .009, 5, 12), color: 0x4a4c5c, at: [0, -.05, 0] }, { geometry: turnedGeometry(THREE, [[.12, -.14], [.05, -.09], [0, -.08]], 10), color: 0x4a4c5c }, { geometry: new THREE.CylinderGeometry(.1, .1, .03, 10), color: 0x4a4c5c, at: [0, -.36, 0] }], { double: true });
  addPainted(THREE, lantern, 'Lantern glass', [{ geometry: turnedGeometry(THREE, [[.07, -.34], [.1, -.28], [.1, -.2], [.07, -.14]], 10), color: 0xfff0b8, low: 0xffb050 }], { lit: false });
  createHalo(THREE, lantern, { color: 0xffc070, size: 1.1, opacity: .45, position: [0, -.24, 0] });
  const boatHit = createHitBox(THREE, boatRoot, { radius: 1.2, y: .8, name: 'boat hit area' });
  const AFLOAT = { x: -3.9, z: -.75, yaw: -Math.PI / 2, far: 7.3, sea: -.42 }; // the film's ending: out of the mouth, onto the night sea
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
      if (stage?.ride >= 0) { // everyone aboard: `ride` 0..1 shoots out of the mouth, then she floats away
        const u = stage.ride, away = smooth(u) * 5.6 + stage.float * (AFLOAT.far - 5.6), sea = smooth((u - .45) / .55);
        boatRoot.position.set(AFLOAT.x - away, AFLOAT.sea * sea + Math.sin(Math.PI * u) * .35 + Math.sin(rockClock * .6) * .05 * sea * calm, AFLOAT.z);
        boatRoot.rotation.set(0, AFLOAT.yaw, 0);
        hull.rotation.x = -Math.sin(Math.PI * Math.min(1, u * 1.4)) * .16 + Math.sin(rockClock * .5) * .03 * sea * calm;
        return;
      }
      hull.rotation.x = 0;
      boatRoot.position.set(L.boat.x - gone * 9, Math.sin(Math.PI * Math.min(1, gone)) * 1.1, L.boat.z + gone * 1.4);
      boatRoot.rotation.y = L.boat.yaw + gone * 1.2;
    },
    reset() { boatReaction.reset(); rock = rockWant = 0; gone = 0; },
  };

  // What the film asks for right now (belly-watch.js); null in play.
  let stage = null;

  // Geppetto on his crate (main), Pinocchio with a gull feather, Chirp on a crate.
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0xff7a9a });
  const geppetto = createGeppetto({ ...ctx, notes }, { ...L.geppetto, carve: false, expressive: true });
  const gTurn = createRigRotator(geppetto.character);
  let chisel = null, glass = null;
  geppetto.root.traverse(node => { if (node.name === 'Chisel') chisel = node; if (!glass && node.isMesh && node.geometry.type === 'CircleGeometry') glass = node.material; });
  const clearGlass = glass?.color.clone(), misty = new THREE.Color(0xffffff);
  const pinocchio = createPinocchio({ ...ctx, notes }, { ...L.pinocchio, alive: true });
  const pTurn = createRigRotator(pinocchio.character);
  const feather = addGroup(THREE, pinocchio.character.joints.get('rightWrist'), 'Gull feather', 0, -.08, .05);
  addPainted(THREE, feather, 'Feather shape', [{ geometry: strandGeometry(THREE, [[0, -.05, 0], [0, .2, .01], [0, .52, .07]], [.009, .007, .002], { sides: 5 }), color: 0xfff4e0 }, { geometry: leafGeometry(THREE, .5, .17), color: 0xffffff, low: 0xe4ecf8, at: [0, .06, -.02] }, { geometry: leafGeometry(THREE, .14, .09), color: 0x8a94ac, at: [0, .46, .045], turn: [.25, 0, 0] }], { double: true });
  feather.rotation.x = -.6;
  const crate = addGroup(THREE, scene, 'Chirp crate', L.chirp.x, 0, L.chirp.z, L.chirp.yaw);
  addPainted(THREE, crate, 'Crate planks', crateParts(THREE, .7, CRATE, .6));
  const chirp = createChirp({ ...ctx, notes }, { x: 0, y: CRATE, z: 0, perch: false, parent: crate });
  const chirpTarget = { ...chirp, object: crate, hit: createHitBox(THREE, crate, { radius: .72, y: .8, name: 'Chirp crate hit area' }), onTap() { chirp.onTap(); sound('chirp'); } };

  // Tap Geppetto: he gets up and hugs Pinocchio, lifting him up high; his glasses mist up.
  // Tap Pinocchio: he tickles with the feather and the whale rumbles; the third
  // tickle makes Big Blue sneeze "AH-AH-CHOOO!": wind, spray and foam, the boat
  // blown out of the mouth and back, everyone leaning back, Chirp spinning.
  let hugClock = -1, tickleClock = -1, sneezeClock = -1, tickles = 0;
  const w = { hug: 0, mist: 0, tickle: 0, lean: 0 }, want = { ...w };
  let lift = 0, sit = 1;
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
  let bigClock = -1, sneezeNext = true, settled = true;
  const ready = () => settled && bigClock < 0 && sneezeClock < 0 && hugClock < 0 && !pinocchio.busy;
  const pinocchioTarget = {
    ...pinocchio,
    cinematic: () => (!film.playing && !closeUps.playing && sneezeNext && ready() ? SNEEZE_CINEMATIC : null),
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
  const G = L.geppetto, P = L.pinocchio, fx = Math.sin(G.yaw), fz = Math.cos(G.yaw), STAND = .42;
  const stand = { x: G.x + fx * STAND, z: G.z + fz * STAND }, front = { x: stand.x + fx * .56, z: stand.z + fz * .56 }; // (on his feet he is clear of the crate)
  const toFront = Math.atan2(front.x - P.x, front.z - P.z), toPapa = G.yaw + Math.PI;
  const step = (t, [a, b]) => smooth((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const mixAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
  // Without the film: Geppetto sits by his candle and the boy stands with him, or the hug is on.
  const place = t => {
    const come = t < 0 ? 0 : step(t, HUG.come), back = t < 0 ? 0 : step(t, HUG.back), near = come * (1 - back), up = t < 0 ? 0 : step(t, [0, .7]) * (1 - step(t, [3.1, 3.85]));
    lift = t < 0 ? 0 : step(t, HUG.up) * (1 - step(t, HUG.down)); sit = 1 - up;
    Object.assign(geppetto.travel, { weight: 1, x: mix(G.x, stand.x, up), z: mix(G.z, stand.z, up), yaw: G.yaw, walk: 0, sit, seat: G.seat, joy: t < 0 ? .35 : 1, hug: 0, kneel: 0 });
    const turned = t < 0 ? P.yaw : t < HUG.down[1] ? mixAngle(mixAngle(P.yaw, toFront, step(t, [0, .3])), toPapa, step(t, [.5, .9])) : mixAngle(toPapa, P.yaw, back);
    Object.assign(pinocchio.travel, { weight: 1, x: mix(P.x, front.x, near), z: mix(P.z, front.z, near), yaw: turned, walk: t < 0 ? 0 : Math.max(Math.sin(Math.PI * come), Math.sin(Math.PI * back)), joy: t < 0 ? 0 : 1 - back });
  };
  const story8 = {
    update(dt) {
      if (hugClock >= 0) { hugClock += dt; if (hugClock > HUG.end) hugClock = -1; }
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
        if (stage) blow *= .1; // (the film keeps the boat for later)
        if (s > SNEEZE.back) { sneezeClock = -1; tickleClock = -1; belly.breathe(0); }
      }
      boat.blow(blow);
      want.hug = hugClock >= 0 ? hold(hugClock, .5, 2.9, .3) : 0;
      want.mist = hugClock >= 0 ? hold(hugClock, 1, 3.4, .5) : stage?.mist ?? 0;
      want.tickle = tickleClock >= 0 && sneezeClock < 0 ? hold(tickleClock / 2.2, 0, .85) : sneezeClock >= 0 && sneezeClock < SNEEZE.blow ? 1 : stage?.tickle ?? 0;
      want.lean = sneezeClock >= 0 ? hold(sneezeClock / SNEEZE.back, .25, .7, .1) : 0;
      for (const key of Object.keys(w)) w[key] = ease(w[key], want[key], dt, 6, key === 'mist' ? 1 : 1.4);
      if (!stage) { place(hugClock); pinocchio.root.position.y = lift * .75; }
      chirp.root.rotation.y = sneezeClock >= 0 ? smooth((sneezeClock - SNEEZE.blow) / 1.6) * Math.PI * 4 : 0;
    },
    pose() {
      const calm = reducedMotion() ? .4 : 1, wiggle = Math.sin((hugClock >= 0 ? hugClock : 0) * 9), aboard = stage?.ride >= 0 ? 1 : 0;
      // Geppetto: his arms round his boy, up in the air.
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        gTurn(`${side}Shoulder`, -1.75 * w.hug - 1.2 * aboard * (stage?.cheer ?? 0), 0, sign * (-.25 * w.hug + .3 * aboard * (stage?.cheer ?? 0))); gTurn(`${side}Elbow`, -.5 * w.hug);
        gTurn(`${side}Knee`, -.55 * aboard);
      }
      gTurn('spine', -.12 * lift - .25 * w.lean);
      gTurn('head', -.25 * lift);
      if (chisel) chisel.visible = false;
      if (glass) { glass.color.copy(clearGlass).lerp(misty, w.mist); glass.opacity = .45 + w.mist * .5; }
      // Pinocchio: the feather tickling, legs kicking happily when lifted, leaning back in the sneeze.
      const tick = Math.sin((stage ? stage.clock : tickleClock >= 0 ? tickleClock : 0) * 10) * (stage ? stage.reach ?? 0 : 1) * calm;
      pTurn('rightShoulder', -2.2 * w.tickle + tick * .25 * w.tickle + .55 * (stage?.reach ?? 0) * w.tickle, 0, 0); pTurn('rightElbow', -.6 * w.tickle + tick * .3 * w.tickle);
      for (const [side, sign] of [['left', 1], ['right', -1]]) { pTurn(`${side}Hip`, sign * wiggle * .35 * lift * calm - 1.5 * aboard); pTurn(`${side}Knee`, .4 * lift + 1.05 * aboard); }
      pTurn('leftShoulder', -2 * lift - 2.5 * aboard * (stage?.cheer ?? 0), 0, .3 * aboard); pTurn('rightShoulder', -2 * lift * (1 - w.tickle) - 2.5 * aboard * (stage?.cheer ?? 0), 0, -.3 * aboard);
      feather.visible = stage?.feather ?? true;
      pTurn('spine', -.3 * w.lean);
      pTurn('head', -.2 * w.tickle - .2 * w.lean);
    },
    reset() { hugClock = tickleClock = sneezeClock = humAfter = -1; tickles = 0; for (const key of Object.keys(w)) w[key] = want[key] = 0; lift = 0; sit = 1; belly.breathe(0); },
  };

  // At rest: together by the candle. The film (belly-watch.js) sets `stage` and places everyone itself.
  const walkIn = createPathMover(WALK_IN), BENCH = { papa: -.35, boy: .55, y: .47 };
  const crateHome = crate.position.clone(), boyHip = pinocchio.character.joints.get('leftHip').getWorldPosition(new THREE.Vector3()).y;
  const aboard = new THREE.Vector3();
  const riding = { // on the benches of the boat, wherever she is
    update() {
      if (!(stage?.ride >= 0)) return;
      boatRoot.updateMatrixWorld(true);
      const sitAt = (root, z, y) => { hull.localToWorld(aboard.set(0, 0, z)); root.position.set(aboard.x, aboard.y - .3 + y, aboard.z); root.rotation.y = boatRoot.rotation.y; };
      Object.assign(geppetto.travel, { weight: 0, sit: 1, seat: .3, walk: 0, kneel: 0, hug: 0 }); pinocchio.travel.weight = 0;
      geppetto.update(0); pinocchio.update(0);
      sitAt(geppetto.root, BENCH.papa, BENCH.y - .3); sitAt(pinocchio.root, BENCH.boy, BENCH.y + .05 - boyHip); sitAt(crate, -1.12, BENCH.y);
    },
    reset() { crate.position.copy(crateHome); crate.rotation.y = L.chirp.yaw; pinocchio.root.position.y = geppetto.root.position.y = 0; pinocchio.root.visible = true; },
  };
  const closeUps = createCloseUps({ ready: () => !film.playing && ready() });
  const targets = [geppettoTarget, pinocchioTarget, chirpTarget, candle, boat, pool, fish, belly].map(target => (BELLY_CLOSE_UPS[target.id] ? closeUps.wrap(target, BELLY_CLOSE_UPS[target.id]) : target));
  const things = [closeUps, bigSneeze, story8, belly, geppetto, pinocchio, chirp, candle, boat, pool, fish, riding];
  const film = createBellyFilm({
    hero: pinocchio, papa: geppetto, chirp, candle, fish, belly, sound, walkIn, spots: { home: P, seat: G, stand },
    stage: next => { stage = next; },
    sneeze() { sneezeClock = 0; sound('ahChoo'); },
    gust() { // out they go
      belly.shake(1); sound('splash');
      for (let k = 0; k < 5; k++) splash.emit(at.set(-2 - k * .9, .3, -1.4 + (k % 2) * 1.6), { amount: 12, speed: 3.6, spread: 1.2, size: .12 });
      for (let k = 0; k < 4; k++) sparkles.emit(at.set(-2 - k * 1.3, 1.4, -.6), { amount: 10, spread: .8, speed: 1.4, size: .1, life: 1.4, tint: 0xe8f6ff });
    },
    splash: () => splash.emit(boatRoot.getWorldPosition(at).setY(-.35), { amount: 34, speed: 3, spread: 1.5, size: .13 }),
    start() { // Geppetto alone by his candle
      sparkles.clear(); notes.clear();
      for (const thing of things) thing.reset();
      settled = true;
    },
  });
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  place(-1);
  things.push(createSunShadows(ctx, sun, { center: [-.6, -1], half: 5.6, intensity: .5, keep: node => !/^(Belly|Stomach|Mouth|Lips|Rib|Glow)/.test(node.name) }));
  return Object.assign(template.complete({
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
    reset() { film.reset(); sparkles.clear(); notes.clear(); stage = null; for (const thing of things) thing.reset(); place(-1); },
  }), { watch: film });
}
