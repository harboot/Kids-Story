import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createStoryClock, createActionClock, createStoryTap, hold, span, smooth, turnToward } from '../../core/story-timeline.js';
import { createPathMover } from '../../core/path-mover.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction } from '../../core/tap-reactions.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createSplash } from '../../core/effects/splash.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBigBlue, createChirp, createGeppetto, createMusicNotes, createPinocchio } from './characters.js';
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
  whale: { x: -15, z: -14, yaw: 2.4, scale: 1.25, float: -1.1 },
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

// The opening, in step with the cinematic: the boat rocks and breaks in two, Pinocchio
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

/**
 * The 13.5-second cinematic follows the story text: the little boat on the big waves,
 * Geppetto in the water, a close-up as he holds on to his boy, alongside them as they
 * swim off, over Chirp's shoulder toward the shore, across the sea to the villagers
 * and their lanterns, and back.
 */
export const SWIM_INTRO = Object.freeze({
  duration: S.settle,
  keys: Object.freeze([
    { t: 0, look: [B.x, .9, B.z], angle: .5, distance: 6, height: 2.4 },
    { t: 1.9, look: [B.x + .4, .8, B.z - .2], angle: .7, distance: 5.2, height: 1.9 },
    { t: 3.5, look: [-3.6, .6, -.6], angle: 1.1, distance: 4.4, height: 1.7 },
    { t: 5.1, look: [MEET.x, .6, MEET.z], angle: 1.4, distance: 3.2, height: 1.5 },
    { t: 6.5, look: [-1.6, .6, -.8], angle: 1.4, distance: 4.2, height: 1.7 },
    { t: 8.2, look: [L.chirp.x, 1, L.chirp.z], angle: -.4, distance: 3.8, height: 2.5 },
    { t: 10.2, look: [V.x, 1.4, V.z], angle: -.54, distance: 7, height: 2.6 },
    { t: 11.3, look: [V.x, 1.5, V.z], angle: -.35, distance: 8, height: 2.8 },
  ]),
});

// The story tap on Pinocchio: he paddles with all his might, the villagers cheer them on
// from the beach, and he is back in his place when the camera returns.
export const PADDLE = Object.freeze({ paddle: [.1, 3.8], forward: [1.8, 4.4], cheer: 3.6, end: 6.8 });
export const PADDLE_CINEMATIC = Object.freeze({
  duration: 8.4, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.3, look: [.1, .6, 0], angle: HOME.yaw - .3, distance: 3.3, height: 2.1 },
    { t: 4, look: [V.x, 1.4, V.z], angle: -.54, distance: 7, height: 2.6 },
    { t: 5.6, look: [V.x, 1.5, V.z], angle: -.4, distance: 8, height: 2.8 },
  ]),
});

// How the two lie in the water (in the swimmers' space, +z is forward).
const PRONE = Object.freeze({ y: -.2, z: -.7, pitch: 1.25 }); // Pinocchio, swimming on his front
const RIDE = Object.freeze({ y: -.12, z: -1.6, pitch: 1.12 }); // Geppetto, lying on his back

// Scene 9: the boat breaks on the big waves, and Pinocchio, who floats because he is made
// of wood, carries Geppetto on his back all the way to the shore.
export function createSwimScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: SWIM_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte } = kit;
  setupSceneLighting(THREE, scene, {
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

  buildSky(THREE, scene, kit);
  const sea = createRoughSea(ctx, L.shore);
  const { height } = sea;
  const shore = createHomeShore(ctx, L.shore);
  const boat = createBreakingBoat(ctx, { ...B, height });
  const dolphins = createDolphins(ctx, { ...L.dolphins, height });
  const gulls = createGulls(ctx, L.gulls);
  // Rocks far out in the open sea, all round (decoration).
  const rocks = addGroup(THREE, scene, 'Sea rocks');
  const stone = [0x7a7484, 0x8a8290, 0x6a6676].map(matte), moss = matte(0x7a9a62);
  for (const [a, r, s] of [[-.9, 27, 2.4], [-.2, 31, 3.4], [.5, 25, 1.8], [1.2, 30, 3], [1.75, 27, 2], [-1.5, 32, 3.2]]) {
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    mesh(kit.round, stone[Math.round(r) % 3], x, s * .4, z, s, s * 1.2, s * .9, rocks);
    mesh(kit.round, stone[(Math.round(r) + 1) % 3], x + s * .9, 0, z + s * .4, s * .6, s * .6, s * .6, rocks);
    mesh(kit.round, moss, x, s * 1.35, z, s * .6, s * .3, s * .55, rocks);
  }
  batchStaticMeshes(THREE, rocks);

  // Big Blue in the open sea, watching them go home (the largest figure).
  const whale = createBigBlue({ ...ctx,
    onSpout: point => sparkles.emit(point, { amount: 24, spread: 1.4, speed: 1, size: .12, life: 1.8, tint: 0xe8f6ff }),
    onSplash: point => splash.emit(at.set(point.x, 0, point.z), { amount: 30, speed: 4, spread: 1.6, size: .2 }),
  }, { ...L.whale, y: L.whale.float });

  // Chirp on a floating crate. Tap: he turns toward the shore and chirps the way.
  const crate = addGroup(THREE, scene, 'Chirp crate', L.chirp.x, 0, L.chirp.z, L.chirp.yaw);
  mesh(kit.box, matte(0x9a6a40), 0, .1, 0, .9, .5, .8, crate);
  for (const y of [-.05, .27]) for (const s of [-1, 1]) mesh(kit.box, matte(0x6a4a2c), 0, y, s * .4, .94, .07, .04, crate);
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
  const geppetto = createGeppetto(ctx, { carve: false, parent: pair });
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
  const pinocchioTarget = { ...pinocchio, hit: pHit, cinematic: story.cinematic, onTap: story.onTap };
  const geppettoTarget = { ...geppetto, hit: gHit, onTap() { if (rideReaction.trigger()) sound('hello'); else hug(); } };

  let heading = B.yaw, stroke = 0, spray = 0, prone = 0, ride = 0, sit = 1, flail = 0;
  const swimmers = {
    update(dt) {
      const t = clock.update(dt), calm = calmly();
      const dashing = dash.update(dt);
      swimReaction.update(dt);
      rideReaction.update(dt);
      if (clock.passed(S.creak)) sound('creak');
      if (clock.passed(S.crack)) { sound('crack'); splash.emit(at.set(B.x, .1, B.z), { amount: 30, speed: 3.4, spread: 1.2, size: .13 }); }
      if (!reducedMotion()) {
        if (clock.passed(S.leap[1])) { sound('splash'); splash.emit(at.set(JX, .1, JZ), { amount: 18, speed: 3, spread: .8, size: .11 }); }
        if (clock.passed(S.fall[1])) splash.emit(at.set(OVERBOARD.x, .1, OVERBOARD.z), { amount: 18, speed: 2.4, spread: .8, size: .11 });
        if (clock.passed(S.hold)) sound('yes');
        if (clock.passed(S.climb[1])) hug();
        if (clock.passed(S.away[0])) sound('paddle');
        if (clock.passed(S.chirp)) chirpTarget.onTap();
        if (clock.passed(S.dolphins)) dolphins.onTap();
        if (clock.passed(S.lanterns[0])) sound('lanterns');
        if (clock.passed(S.cheer)) shore.villagers.onTap();
      }
      if (dash.passed(PADDLE.cheer)) shore.villagers.onTap();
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
      heading = reducedMotion() ? HOME.yaw : turnToward(heading, heading + Math.atan2(Math.sin(goal - heading), Math.cos(goal - heading)), dt);
      if (Math.abs(Math.sin((heading - HOME.yaw) / 2)) < 1e-6) heading = HOME.yaw;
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
      const [ax, az] = bow(-.55);
      if (ride < 1) {
        pair.updateMatrixWorld();
        const gx = lerp(ax, OVERBOARD.x, smooth(over)), gz = lerp(az, OVERBOARD.z, smooth(over));
        at.set(gx, lerp(height(B.x, B.z) - .68, height(gx, gz) - 1.2, smooth(over)) + Math.sin(Math.PI * over) * .7, gz);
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
        pTurn(`${side}Shoulder`, (-1.8 + sign * beat * .95) * arm); pTurn(`${side}Elbow`, -.25 * arm);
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
      gTurn('rightShoulder', -2.9 * w.greet, 0, -.6 * w.greet); gTurn('rightElbow', Math.sin(stroke * 1.2) * .35 * w.greet);
      gTurn('spine', -.15 * grip); gTurn('head', -.15 * flail - (1.15 - .5 * w.hug) * grip, 0, .2 * w.hug);
    },
    reset() {
      clock.reset(); dash.reset(); story.reset(); swimReaction.reset(); rideReaction.reset();
      heading = B.yaw; stroke = spray = prone = ride = flail = 0; sit = 1;
      for (const key of Object.keys(w)) w[key] = want[key] = 0;
    },
  };

  const targets = [pinocchioTarget, geppettoTarget, chirpTarget, dolphins, whale, gulls, shore.villagers, shore.lighthouse, boat];
  const things = [sea, swimmers, pinocchio, geppetto, chirpTarget, boat, dolphins, gulls, whale, shore];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  return template.complete({
    tapTargets: targets.map(toTapTarget), music: MUSIC.swim,
    update(dt) {
      for (const thing of things) thing.update(dt);
      swimmers.pose();
      notes.update(dt); sparkles.update(dt); splash.update(dt);
    },
    reset() { sparkles.clear(); notes.clear(); splash.clear(); for (const thing of things) thing.reset(); },
  });
}

// The dawn sky: blue above, gold round the rising sun, pink clouds, far blue mountains.
function buildSky(THREE, scene, kit) {
  const { mesh, matte } = kit;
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
  const far = addGroup(THREE, scene, 'Clouds and mountains');
  const cloud = [0xffe4d8, 0xffd2c4].map(matte), peak = [0x8a94b8, 0x9aa2c2].map(matte);
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * Math.PI * 2 + .3, x = Math.sin(a) * 64, z = Math.cos(a) * 64, y = 20 + (k % 3) * 4;
    for (let j = 0; j < 4; j++) mesh(kit.round, cloud[(k + j) % 2], x + Math.cos(a) * (j - 1.5) * 4, y + (j % 2), z - Math.sin(a) * (j - 1.5) * 4, 3.6, 1.7, 2.6, far);
  }
  const cone = new THREE.ConeGeometry(1, 1, 7);
  for (let k = 0; k < 20; k++) {
    const a = k / 20 * Math.PI * 2;
    if (Math.cos(a - sunYaw) > .9) continue; // the sun rises over the open sea
    const h = 9 + (k * 7) % 5 * 2.2;
    mesh(cone, peak[k % 2], Math.sin(a) * 74, h / 2 - 1, Math.cos(a) * 74, h * 1.1, h, h * 1.1, far).rotation.y = k;
  }
  batchStaticMeshes(THREE, far);
}
