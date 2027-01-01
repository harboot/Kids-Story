import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, createActionClock, createStoryTap, hold, span, smooth, turnToward } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { metadata } from './metadata.js';
import { mergeColoredParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createSwimFilm } from './swim-watch.js';
import { createBigBlue, createChirp, createGeppetto, createMusicNotes, createPinocchio } from './characters.js';
import { addPainted, crateParts, lobeGeometry } from './finish.js';
import { createNightLand } from './shore.js';
import { createSunShadows } from './light.js';
import { createCloseUps } from './close-up.js';
import { createBreakingBoat, createDolphins, createGulls, createHomeShore, createRoughSea } from './swim.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'swim');
const ease = (value, target, dt, rate = 6, speed = 1.7) => value + Math.max(-dt * speed, Math.min(dt * speed, (target - value) * Math.min(1, dt * rate)));
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = t => Math.max(0, Math.min(1, t));

// A pink and gold dawn over a blue-green sea.
export const DAWN = Object.freeze({ sky: 0x7fa6d8, horizon: 0xffc9a0, glow: 0xffe2a0, fog: 0xe0bfb4 });

// Where things stand (world space, sea level y 0). The village shore lies `toShore`
// radians round from +z, `distance` away; Big Blue rests in the open sea beyond the
// camera ring, side on; the swimmers are in the middle.
export const SWIM_LAYOUT = Object.freeze({
  swimmers: { x: 0, z: 0, yaw: 1.95 },
  boat: { x: -5.2, z: 1.2, yaw: 1.9 },
  chirp: { x: -2.2, z: 3.2, yaw: .3 }, // on a floating crate
  dolphins: { x: 5.4, z: -4.6, radius: 2.3 },
  gulls: { x: 1.4, y: 4.4, z: -3.4, radius: 3 },
  whale: { x: -15, z: -14, yaw: 2.4, scale: 1.25, float: -.45, lift: .1 },
  shore: { toShore: 2.6, distance: 26 },
  crowd: { x: 12.1, z: -20.1 }, // the villagers on the beach
});
const L = SWIM_LAYOUT, HOME = L.swimmers, B = L.boat, V = L.crowd;
const bow = l => [B.x + Math.sin(B.yaw) * l, B.z + Math.cos(B.yaw) * l]; // a spot along the boat
const near = (x, z, p, r) => Math.hypot(x - p.x, z - p.z) < r;

/** The height the camera must clear at (x, z) (tests/pinocchio-camera.test.mjs). */
export function swimGround(x, z) {
  const { toShore } = L.shore, along = x * Math.sin(toShore) + z * Math.cos(toShore), across = x * Math.cos(toShore) - z * Math.sin(toShore);
  if (along > 19.5 && Math.abs(across) < 22) return 9; // the beach, the houses and the lighthouse
  if (near(x, z, L.whale, 10)) return 4;
  if (near(x, z, B, 3.2)) return 2; // the boat's mast
  if (near(x, z, L.chirp, .9)) return 1.9;
  if (near(x, z, L.dolphins, 3.3)) return 1.5;
  return .45; // the crest of a swell
}

// The story, told by the film (swim-watch.js): the boat rocks and breaks in two, Pinocchio
// leaps out and swims round to Geppetto, who climbs on his back; they set off, Chirp
// points to the shore, the dolphins leap, and the villagers light their lanterns.
export const SWIM_STEPS = Object.freeze({
  creak: .5, crack: 1.9, leap: [1.9, 2.8], fall: [2, 2.9], fetch: [2.8, 4.4], hold: 4.5, climb: [4.5, 5.5],
  away: [5.8, 8.2], chirp: 7.4, dolphins: 8.6, lanterns: [9.4, 11.4], cheer: 11, settle: 13.5,
});
const S = SWIM_STEPS;
const [JX, JZ] = bow(2.9);
export const MEET = Object.freeze({ x: -3.7, z: -1.15 }); // where Geppetto climbs on his back
const OVERBOARD = Object.freeze({ x: -4.9, z: -1.15 }); // where Geppetto floats until then
const FETCH = createPathMover([[JX, 0, JZ], [-2.3, 0, -1.1], [MEET.x, 0, MEET.z]]);
const AWAY = createPathMover([[MEET.x, 0, MEET.z], [-1.8, 0, -.8], [HOME.x, 0, HOME.z]]);

export const PADDLE = Object.freeze({ paddle: [.1, 3.8], forward: [1.8, 4.4], cheer: 3.6, end: 6.8 });
export const PADDLE_CINEMATIC = Object.freeze({
  duration: 8.4, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.3, look: [.1, .6, 0], angle: HOME.yaw - .3, distance: 3.3, height: 2.1 },
    { t: 4, look: [V.x, 1.4, V.z], angle: -.54, distance: 7, height: 2.6 },
    { t: 5.6, look: [V.x, 1.5, V.z], angle: -.4, distance: 8, height: 2.8 },
  ]),
});

// Close-ups of the small and the far things (close-up.js).
export const SWIM_CLOSE_UPS = Object.freeze({
  chirp: { look: [L.chirp.x, .85, L.chirp.z], angle: .3, distance: 2.5, height: .9 },
  dolphins: { look: [L.dolphins.x, .8, L.dolphins.z], angle: .5, distance: 5.2, height: 1.5, hold: 2.6 },
  gulls: { look: [L.gulls.x, L.gulls.y - .2, L.gulls.z], angle: .1, distance: 5, height: -.6, hold: 2.6 },
  'big-blue': { look: [L.whale.x + 1.4, 1.7, L.whale.z - 1], angle: .9, distance: 11.5, height: 1.8, lead: 1.4, hold: 3, back: 1.7 },
  villagers: { look: [V.x, 1.5, V.z], angle: -.52, distance: 6, height: 1.7, lead: 1.3, hold: 2.8, back: 1.6 },
  lighthouse: { look: [22.9, 6.2, -16.4], angle: -.75, distance: 10.5, height: 1.2, lead: 1.4, hold: 2.6, back: 1.7 },
});

// How the two lie in the water (in the swimmers' space, +z is forward).
const PRONE = Object.freeze({ y: -.2, z: -.7, pitch: 1.25 }); // Pinocchio, swimming on his front
const RIDE = Object.freeze({ y: -.12, z: -1.6, pitch: 1.12 }); // Geppetto, lying on his back

// Scene 9: the boat breaks on the big waves, and Pinocchio, who floats because he is made
// of wood, carries Geppetto on his back all the way to the shore.
export function createSwimScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene });
  const kit = createSceneKit(THREE, scene);
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: DAWN.sky, fog: [40, 120], fogColor: DAWN.fog,
    hemisphere: [0xf2ecff, 0x7a8a9a, 2.1],
    sun: { color: 0xffd8a8, intensity: 1.7, position: [-12, 9, -6] }, // the rising sun
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 80 });
  const splash = createSplash(THREE, scene, { count: 150 });
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0xff7a9a });
  const ctx = { THREE, scene, kit, sound, sparkles, splash, notes, reducedMotion };
  const at = new THREE.Vector3();
  const calmly = () => (reducedMotion() ? .4 : 1);

  buildSky(THREE, scene);
  const sea = createRoughSea(ctx, { ...L.shore, glow: [-.803, -.596] });
  const { height } = sea;
  const shore = createHomeShore(ctx, L.shore);
  const boat = createBreakingBoat(ctx, { ...B, height });
  const dolphins = createDolphins(ctx, { ...L.dolphins, height });
  const gulls = createGulls(ctx, L.gulls);
  // Rocks far out in the open sea, all round (decoration).
  addPainted(THREE, scene, 'Sea rocks', [[-.9, 27, 2.4], [-.2, 31, 3.4], [.5, 25, 1.8], [1.2, 30, 3], [1.75, 27, 2], [-1.5, 32, 3.2]].flatMap(([a, r, s], k) => {
    const x = Math.sin(a) * r, z = Math.cos(a) * r, lobe = (seed, at, size, color, low) => ({ geometry: lobeGeometry(THREE, seed, 2), color, low, at, size });
    return [lobe(k + 1, [x, s * .35, z], [s, s * 1.25, s * .9], 0xa49cac, 0x4c4c60), lobe(k + 3, [x + s * .9, 0, z + s * .4], [s * .6, s * .65, s * .6], 0x928a9c, 0x44465a), lobe(k + 5, [x - s * .7, -.1, z - s * .3], [s * .5, s * .45, s * .5], 0x9a92a2, 0x44465a), lobe(k + 2, [x, s * 1.3, z], [s * .62, s * .34, s * .56], 0x9ab878, 0x5c7a58)];
  }));

  // Big Blue in the open sea, watching them go home (the largest figure).
  const whale = createBigBlue({ ...ctx,
    onSpout: point => sparkles.emit(point, { amount: 24, spread: 1.4, speed: 1, size: .12, life: 1.8, tint: 0xe8f6ff }),
    onSplash: point => splash.emit(at.set(point.x, 0, point.z), { amount: 30, speed: 4, spread: 1.6, size: .2 }),
  }, { ...L.whale, y: L.whale.float });
  whale.root.rotation.order = 'YXZ'; whale.root.rotation.x = -L.whale.lift;

  // Chirp on a floating crate. Tap: he turns toward the shore and chirps the way.
  const crate = addGroup(THREE, scene, 'Chirp crate', L.chirp.x, 0, L.chirp.z, L.chirp.yaw);
  addPainted(THREE, crate, 'Crate planks', crateParts(THREE, .9, .5, .8)).position.y = -.15;
  const chirp = createChirp(ctx, { x: 0, y: .35, z: 0, perch: false, parent: crate });
  const toShoreYaw = Math.atan2(V.x - L.chirp.x, V.z - L.chirp.z) - L.chirp.yaw;
  let pointFor = 0, chirpYaw = 0, crateClock = 0;
  const chirpTarget = {
    id: 'chirp', object: crate, hit: createHitBox(THREE, crate, { radius: .85, y: .8, name: 'Chirp crate hit area' }),
    onTap() { pointFor = 2.6; chirp.onTap(); sound('chirp'); },
    update(dt) {
      pointFor = Math.max(0, pointFor - dt);
      chirpYaw = turnToward(chirpYaw, pointFor > 0 ? toShoreYaw : 0, dt, 3);
      chirp.root.rotation.y = chirpYaw;
      crateClock += dt * calmly();
      crate.position.y = height(L.chirp.x, L.chirp.z);
      crate.rotation.set(Math.sin(crateClock * 1.1) * .06, L.chirp.yaw, Math.sin(crateClock * .9 + 1) * .07);
      chirp.update(dt);
    },
    reset() { pointFor = chirpYaw = crateClock = 0; chirp.reset(); },
  };

  // The two swimmers: Pinocchio in the water, Geppetto on his back.
  const pair = addGroup(THREE, scene, 'Swimmers', ...[HOME.x, 0, HOME.z], HOME.yaw);
  const pinocchio = createPinocchio(ctx, { alive: true, parent: pair });
  const geppetto = createGeppetto(ctx, { carve: false, expressive: true, parent: pair });
  const pTurn = createRigRotator(pinocchio.character), gTurn = createRigRotator(geppetto.character);
  let chisel = null;
  geppetto.root.traverse(node => { if (node.name === 'Chisel') chisel = node; });
  const pHit = createHitBox(THREE, pair, { radius: .75, y: .2, name: 'Pinocchio swimming hit area' });
  pHit.position.z = .6;
  const gHit = createHitBox(THREE, pair, { radius: .7, y: .5, name: 'Geppetto riding hit area' });
  gHit.position.z = -.5;

  // Reactions. Pinocchio: a burst of paddling, or a happy wave out of the water.
  // Geppetto: he hugs his boy tight, or waves to the people on the beach.
  const w = { paddle: 0, wave: 0, hug: 0, greet: 0 }, want = { ...w };
  const swimReaction = createTapReaction({ duration: 2.5, variations: 2,
    apply(t, v) { want.paddle = v ? 0 : hold(t, [0, .8]); want.wave = v ? hold(t, [0, .7], .3) : 0; },
    rest() { want.paddle = want.wave = 0; } });
  const rideReaction = createTapReaction({ duration: 2.6, variations: 2,
    apply(t, v) { want.hug = v ? 0 : hold(t, [0, .75]); want.greet = v ? hold(t, [0, .7], .3) : 0; },
    rest() { want.hug = want.greet = 0; } });
  const hug = () => { sound('heart'); notes.emit(pair.localToWorld(at.set(0, 1.1, 0))); sparkles.emit(pair.localToWorld(at.set(0, .9, 0)), { amount: 8, spread: .7, speed: .5, size: .07, life: 1.3, tint: 0xffb0c8 }); };

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => heading === HOME.yaw });
  const dash = createActionClock(PADDLE.end);
  const story = createStoryTap({ plan: PADDLE_CINEMATIC,
    ready: () => clock.settled && !dash.active && !swimReaction.active, playing: () => dash.active,
    start: () => { dash.start(); sound('yes'); sound('paddle'); },
    react: () => { const v = swimReaction.trigger(); sound(v ? 'giggle' : 'paddle'); } });
  const pinocchioTarget = { ...pinocchio, hit: pHit, cinematic: () => (film.playing || closeUps.playing ? null : story.cinematic()), onTap: story.onTap };
  const geppettoTarget = { ...geppetto, hit: gHit, onTap() { if (rideReaction.trigger()) sound('hello'); else hug(); } };

  let heading = B.yaw, spin = 0, stroke = 0, spray = 0, prone = 0, ride = 0, sit = 1, flail = 0;
  // The story, played by the film (swim-watch.js); at rest it has all happened.
  let filmAt = 0, was = 0, rowing = 0;
  const rest = () => { heading = HOME.yaw; spin = 0; clock.update(S.settle); };
  const swimmers = {
    update(dt) {
      const before = was, t = film.playing ? (was = filmAt) : clock.update(dt), calm = calmly();
      const passed = film.playing ? step => before < step && t >= step : clock.passed;
      const dashing = dash.update(dt);
      swimReaction.update(dt);
      rideReaction.update(dt);
      if (passed(S.creak)) sound('creak');
      if (passed(S.crack)) { sound('crack'); splash.emit(at.set(B.x, .1, B.z), { amount: 30, speed: 3.4, spread: 1.2, size: .13 }); }
      if (!reducedMotion()) {
        if (passed(S.leap[1])) { sound('splash'); splash.emit(at.set(JX, .1, JZ), { amount: 18, speed: 3, spread: .8, size: .11 }); }
        if (passed(S.fall[1])) splash.emit(at.set(OVERBOARD.x, .1, OVERBOARD.z), { amount: 18, speed: 2.4, spread: .8, size: .11 });
        if (passed(S.hold)) sound('yes');
        if (passed(S.climb[1])) hug();
        if (passed(S.away[0])) sound('paddle');
        if (passed(S.chirp)) chirpTarget.onTap();
        if (passed(S.dolphins)) dolphins.onTap();
        if (passed(S.lanterns[0])) sound('lanterns');
        if (passed(S.cheer)) shore.villagers.onTap();
      }
      if (dash.passed(PADDLE.cheer)) shore.villagers.onTap();
      rowing = film.playing ? sit * smooth((S.crack - .1 - t) / .4) : 0;
      boat.row(rowing, stroke * .5);
      boat.apart(smooth((t - S.crack) / 1.6));
      shore.light(clamp(span(t, S.lanterns)));

      // Where Pinocchio is: on the bow, leaping, swimming to Geppetto, then away with him.
      const [bx, bz] = bow(.9), leap = clamp(span(t, S.leap));
      let x, z, goal = HOME.yaw;
      if (t < S.leap[1]) { x = lerp(bx, JX, leap); z = lerp(bz, JZ, leap); goal = B.yaw; }
      else {
        const fetching = t < S.away[0], u = smooth(span(t, fetching ? S.fetch : S.away)), place = (fetching ? FETCH : AWAY).progress(u);
        [x, , z] = place.position;
        if (t < S.fetch[1]) goal = place.yaw;
        else if (!fetching && t < S.away[1] - .5) goal = place.yaw;
      }
      const go = dashing >= 0 ? hold(dashing, PADDLE.forward, 1.6) * 1.8 * calm : 0; // ahead with all his might, and back while the camera is at the beach
      x += Math.sin(HOME.yaw) * go; z += Math.cos(HOME.yaw) * go;
      const off = Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading)), wish = Math.max(-2.2, Math.min(2.2, off * 3.5));
      spin += Math.max(-dt * 7, Math.min(dt * 7, wish - spin)); // he turns with an easy start and stop
      heading += spin * dt;
      if (reducedMotion() || (Math.abs(Math.sin((heading - HOME.yaw) / 2)) < .002 && goal === HOME.yaw && Math.abs(spin) < .05)) { heading = HOME.yaw; spin = 0; }
      prone = smooth((leap - .3) / .7);
      ride = smooth(span(t, S.climb));
      const water = height(x, z);
      pair.position.set(x, lerp(height(B.x, B.z) + .05, water, leap) + Math.sin(Math.PI * leap) * 1, z);
      pair.rotation.y = heading;
      pinocchio.root.position.set(0, PRONE.y * prone, PRONE.z * prone);
      pinocchio.root.rotation.x = PRONE.pitch * prone;

      // Geppetto: on the bench, in the water beside the boat, then up on his boy's back.
      const over = clamp(span(t, S.fall));
      sit = 1 - smooth(over * 1.6);
      flail = smooth(over) * (1 - ride);
      const [ax, az] = bow(-.35);
      if (ride < 1) {
        pair.updateMatrixWorld();
        const gx = lerp(ax, OVERBOARD.x, smooth(over)), gz = lerp(az, OVERBOARD.z, smooth(over));
        at.set(gx, lerp(height(B.x, B.z) - .72, height(gx, gz) - 1.2, smooth(over)) + Math.sin(Math.PI * over) * .7, gz);
        pair.worldToLocal(at);
        geppetto.root.position.set(at.x * (1 - ride), lerp(at.y, RIDE.y, ride) + Math.sin(Math.PI * ride) * .25, lerp(at.z, RIDE.z, ride));
        const apartYaw = Math.atan2(Math.sin(B.yaw - heading), Math.cos(B.yaw - heading));
        geppetto.root.rotation.set(RIDE.pitch * ride, apartYaw * (1 - ride), 0);
      } else { geppetto.root.position.set(0, RIDE.y, RIDE.z); geppetto.root.rotation.set(RIDE.pitch, 0, 0); }

      const pushing = dashing >= 0 ? hold(dashing, PADDLE.paddle, .4) : 0;
      w.paddle = ease(w.paddle, Math.max(want.paddle, pushing), dt);
      for (const key of ['wave', 'hug', 'greet']) w[key] = ease(w[key], want[key], dt);
      stroke += dt * (4 + 2.2 * w.paddle);
      sea.speed((t < S.away[0] ? 0 : .4) + w.paddle);
      spray -= dt;
      if (prone > .99 && spray <= 0) { // his kicking feet
        spray = .5 - .34 * w.paddle;
        splash.emit(pair.localToWorld(at.set(0, .05, -.95)), { amount: 2 + Math.round(4 * w.paddle), speed: 1.3 + w.paddle * 1.3, spread: .3, size: .06 });
      }
    },
    /** Added on top of the two figures' own poses, after their updates. */
    pose() {
      const calm = calmly(), beat = Math.sin(stroke) * calm, kick = Math.sin(stroke * 1.4) * calm;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        const arm = prone * (side === 'left' ? 1 - w.wave : 1);
        pTurn(`${side}Shoulder`, (-1.8 + sign * beat * 1.05) * arm, 0, sign * Math.max(0, sign * Math.cos(stroke)) * .45 * arm * calm); pTurn(`${side}Elbow`, -.25 * arm);
        pTurn(`${side}Hip`, sign * kick * (.25 + .15 * w.paddle) * prone); pTurn(`${side}Knee`, .2 * prone);
      }
      pTurn('leftShoulder', -2.9 * w.wave, 0, .5 * w.wave); pTurn('leftElbow', Math.sin(stroke * 1.2) * .3 * w.wave);
      pTurn('spine', -.2 * prone); pTurn('head', -1.2 * prone); // looking ahead over the waves

      if (chisel) chisel.visible = false;
      const grip = ride, wave = Math.sin(stroke * .9) * calm;
      for (const [side, sign] of [['left', 1], ['right', -1]]) {
        const arm = grip * (side === 'right' ? 1 - w.greet : 1);
        gTurn(`${side}Shoulder`, -.6 * sit - (2.2 + sign * wave * .3) * flail - (2.15 - .3 * w.hug) * arm, 0, -sign * .22 * arm);
        gTurn(`${side}Elbow`, -.8 * sit - .3 * flail - (.35 + .75 * w.hug) * arm);
        gTurn(`${side}Hip`, -1.45 * sit + sign * wave * .2 * (flail + grip) * (1 - w.hug)); gTurn(`${side}Knee`, 1.5 * sit + .25 * (flail + grip));
      }
      if (rowing > .001) { // leaning into the oars
        const back = Math.cos(stroke * .5) * calm;
        for (const [side, sign] of [['left', 1], ['right', -1]]) { gTurn(`${side}Shoulder`, (-.35 - back * .3) * rowing, 0, sign * .1 * rowing); gTurn(`${side}Elbow`, (.1 + back * .4) * rowing); }
        gTurn('spine', (.05 + back * .16) * rowing);
      }
      gTurn('rightShoulder', -2.9 * w.greet, 0, -.6 * w.greet); gTurn('rightElbow', Math.sin(stroke * 1.2) * .35 * w.greet);
      gTurn('spine', -.15 * grip); gTurn('head', -.15 * flail - (1.15 - .5 * w.hug) * grip, 0, .2 * w.hug);
    },
    reset() {
      clock.reset(); dash.reset(); story.reset(); swimReaction.reset(); rideReaction.reset();
      heading = B.yaw; spin = stroke = spray = prone = ride = flail = 0; sit = 1;
      for (const key of Object.keys(w)) w[key] = want[key] = 0;
    },
  };
  const film = createSwimFilm({
    boat: B, meet: MEET, chirp: L.chirp, village: V, hero: pinocchio, papa: geppetto, cricket: chirp, whale,
    at: seconds => { filmAt = seconds; },
    start() {
      sparkles.clear(); notes.clear(); splash.clear();
      for (const thing of things) thing.reset();
      filmAt = was = 0;
      for (const thing of [boat, swimmers, pinocchio, geppetto]) thing.update(0);
    },
  });

  const closeUps = createCloseUps({ ready: () => !film.playing && clock.settled && !dash.active });
  const targets = [pinocchioTarget, geppettoTarget, chirpTarget, dolphins, whale, gulls, shore.villagers, shore.lighthouse, boat].map(target => (SWIM_CLOSE_UPS[target.id] ? closeUps.wrap(target, SWIM_CLOSE_UPS[target.id]) : target));
  const things = [closeUps, sea, swimmers, pinocchio, geppetto, chirpTarget, boat, dolphins, gulls, whale, shore];
  mergeColoredParts(THREE, scene); // fewer draw calls on phones
  swimmers.reset();
  rest();
  things.push(createSunShadows(ctx, sun, { center: [-2, 0], half: 6.5, intensity: .42 }));
  sea.water.receiveShadow = true;
  return Object.assign(template.complete({
    tapTargets: targets.map(toTapTarget), music: MUSIC.swim,
    update(dt) {
      for (const thing of things) thing.update(dt);
      swimmers.pose();
      notes.update(dt); sparkles.update(dt); splash.update(dt);
    },
    reset() { film.reset(); sparkles.clear(); notes.clear(); splash.clear(); for (const thing of things) thing.reset(); rest(); },
  }), { watch: film });
}

// The dawn sky: blue above, gold round the rising sun, pink clouds, far blue mountains.
function buildSky(THREE, scene) {
  const sunAt = new THREE.Vector3(-62, 9, -46), sunYaw = Math.atan2(sunAt.x, sunAt.z);
  const geometry = new THREE.SphereGeometry(100, 28, 14), low = new THREE.Color(DAWN.horizon), high = new THREE.Color(DAWN.sky), gold = new THREE.Color(DAWN.glow), c = new THREE.Color(), colors = [];
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const up = clamp(p.getY(i) / 45), toSun = Math.max(0, Math.cos(Math.atan2(p.getX(i), p.getZ(i)) - sunYaw));
    c.copy(low).lerp(high, smooth(up)).lerp(gold, toSun ** 6 * (1 - up) * .8);
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Dawn sky';
  dome.renderOrder = -1;
  scene.add(dome);
  const sun = new THREE.Mesh(new THREE.IcosahedronGeometry(6, 2), new THREE.MeshBasicMaterial({ color: 0xfff0b8, fog: false }));
  sun.name = 'Rising sun';
  sun.position.copy(sunAt);
  scene.add(sun);
  const clouds = Array.from({ length: 9 }, (_, k) => {
    const a = k / 9 * Math.PI * 2 + .3, x = Math.sin(a) * 64, z = Math.cos(a) * 64, y = 20 + (k % 3) * 4;
    return [[-2, 0, .62], [-1, .9, .95], [0, 1.5, 1.15], [1.1, .8, .9], [2.1, 0, .6]].map(([j, up, s], i) => ({ geometry: lobeGeometry(THREE, k + i, 2), color: 0xfff0e6, low: 0xf6b8b0, at: [x + Math.cos(a) * j * 3, y + up, z - Math.sin(a) * j * 3], size: [3.7 * s, 2 * s, 2.8 * s], turn: [0, a, 0] }));
  }).flat();
  addPainted(THREE, scene, 'Dawn clouds', clouds, { lit: false }).material.fog = false;
  const peaks = [];
  for (let k = 0; k < 20; k++) {
    const a = k / 20 * Math.PI * 2, h = 10 + (k * 7) % 5 * 2.4;
    if (Math.cos(a - sunYaw) < .9) peaks.push([Math.sin(a) * 74, Math.cos(a) * 74, h * 1.15, h]); // (the sun rises over the open sea)
  }
  createNightLand(THREE, scene, { peaks, colors: { rock: [0xa8b0d0, 0x9aa4c8, 0xb4b8d4], foot: 0x7c86ac, snow: [0xfff4ec, 0xf0c8c4] } });
}
