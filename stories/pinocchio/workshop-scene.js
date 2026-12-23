import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { createWorkshopRoom } from './rooms.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createGeppetto, createMusicNotes, createPinocchio, starGeometry } from './characters.js';
import { createMoon, createStarrySky, createCoatPeg, createCuckooClock, createFireplace, createMarionettes, createRockingHorse, createShavings, createToyShelf, createVillage, createWorkbench, createWorkshopDecor, createWorkshopDetails } from './workshop.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'workshop');
const TAU = Math.PI * 2;
export const GOLDEN = Object.freeze({ grass: 0xa8b860, dry: 0xc8b26a, cobble: 0xb8a48a, sky: 0x8fb4dc, horizon: 0xffd49a, fog: 0xf6dcb0 });
// A fresh, bright morning (scene 10).
export const MORNING = Object.freeze({ grass: 0x9ac868, dry: 0xc0c47a, cobble: 0xc4b6a0, sky: 0x8ec6f0, horizon: 0xfff2d6, fog: 0xeef2e6 });
// A bright moonlit night (kept light enough to see everything).
export const NIGHT = Object.freeze({ grass: 0x5a7a62, dry: 0x6a7a6a, cobble: 0x7a7a8a, sky: 0x24305a, horizon: 0x4a5a8a, fog: 0x2a3660 });

// Where things stand (world space). The workshop's open front faces the starting camera.
export const WORKSHOP_LAYOUT = Object.freeze({
  room: { x: 0, z: -1, width: 7, depth: 5, height: 3, rise: 1.5 },
  bench: { x: -.5, z: -2.05 },
  pinocchio: { x: .2, z: -2.05, yaw: .35 }, // standing on the bench, not alive yet
  geppetto: { x: 1.3, z: -1.75, yaw: -1.25 }, // beside the bench, carving
  shavings: { x: .2, z: -.9, radius: 1 },
  clock: { x: 2.3, y: 2.15, z: -3.38 },
  shelf: { x: 3.22, z: -2.4, yaw: -Math.PI / 2 },
  horse: { x: 2.2, z: .3, yaw: -.7 },
  decor: { bed: { x: -2.75, z: .5 }, woodPile: { x: -2.6, z: -2.9 }, toolRack: { x: -1.3, y: 2.25, z: -3.36 }, stool: { x: 1.3, z: -.4 } },
  details: {
    paintTable: { x: 3, z: -.6 }, geranium: { x: 3.2, y: 1.17, z: -.3 }, sawhorse: { x: -1.3, z: .75, yaw: .3 }, planks: { x: -3.1, z: 1.35 },
    barrel: { x: 2.9, z: -3 }, broom: { x: 1.75, z: -3.22 }, rug: { x: .4, z: .45 }, lantern: { x: -1.6, y: 2.4, z: -2 }, herbs: { x: -2.4, y: 2.82, z: .125 },
    parts: { x: -.2, y: .99, z: -2.35 }, toys: { x: 1, z: 1 },
    pictures: [{ x: -3.38, y: 1.9, z: .5, yaw: Math.PI / 2, w: .8, h: .55, sky: 0x9ad0f0 }, { x: -2.65, y: 2.05, z: -3.38, w: .6, h: .5, sky: 0xffc890 }],
    shelves: [{ x: -3.38, y: 1.55, z: -2.75, yaw: Math.PI / 2 }],
  },
  marionettes: { x: 1.42, y: 2.55, z: -3.4 },
  coat: { x: 3.36, y: 2.05, z: .85, yaw: -Math.PI / 2 },
  // The camera only turns this far either way, so it always looks in through the open front.
  turnLimit: .8,
  cypresses: [{ id: 'cypress-1', x: -6.2, z: -2.6, h: 4.4 }, { id: 'cypress-2', x: 5.8, z: -3.4, h: 5 }, { id: 'cypress-3', x: -5.6, z: -5.2, h: 3.6 }],
  star: { x: -5, y: 15, z: -42 },
  moon: { x: -18, y: 8.5, z: -24 },
});
const L = WORKSHOP_LAYOUT, R = L.room;
export const WORKSHOP_VIEW = Object.freeze({ target: [R.x, 1.45, R.z - .4], position: [R.x, 3.5, R.z - .4 + 7.4] });
const WINDOW = { x: R.x, y: 2.05, z: R.z - R.depth / 2 };

// Where Geppetto stands to wish on the star: beside the bench, below the round window.
export const WISH_SPOT = Object.freeze({ x: .95, z: -2.95, yaw: Math.atan2(WINDOW.x - .95, WINDOW.z + 2.95) });
// His walk to the window and back (seconds from the start of the walk): out, the wish
// with the star twinkling, back to his bench, then he turns to it again.
export const WISH_WALK = Object.freeze({ out: [0, 2.2], wish: [2.4, 4.8], star: 2.8, back: [5, 6.8], end: 7.6 });
// The opening, in step with the cinematic: Geppetto whistles and carves while the
// puppet sits in a heap on the bench, puffs the shavings away, stands Pinocchio up
// (the cuckoo clock calls), then walks to the window and wishes on the first star.
export const WORKSHOP_STEPS = Object.freeze({ whistle: .6, shavings: 1.9, stand: 3, cuckoo: 4, walk: 4.4, settle: 12.6 });

/**
 * The 12-second cinematic follows the story text: from the evening sky above the
 * village roofs down to the workbench where Geppetto carves (shavings fly), the
 * puppet's face as he stands him up, Geppetto walking to the round window, and the
 * first star he wishes on. The camera stays in front of the open wall throughout.
 */
export const WORKSHOP_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [0, 3, -8], angle: .25, distance: 13, height: 9 },
    { t: 2.2, look: [WORKSHOP_LAYOUT.pinocchio.x, 1.3, WORKSHOP_LAYOUT.pinocchio.z], angle: -.3, distance: 4.6, height: .6 },
    { t: 4.2, look: [WORKSHOP_LAYOUT.pinocchio.x, 1.75, WORKSHOP_LAYOUT.pinocchio.z], angle: .12, distance: 4.4, height: .2 },
    { t: 6.4, look: [.8, 1.9, -2.6], angle: .3, distance: 5.2, height: .6 },
    { t: 8.4, look: [WINDOW.x - 1, WINDOW.y + 1.5, WINDOW.z], angle: .45, distance: 7.4, height: 1.4 },
  ]),
});
// The story tap on Geppetto (every other tap): he walks to the window again and
// wishes on the star; the camera follows him, rises to the window and the star, and
// comes back with him to the bench.
export const WISH_CINEMATIC = Object.freeze({
  duration: 8, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.8, look: [.8, 1.9, -2.6], angle: .3, distance: 5.2, height: .6 },
    { t: 3.8, look: [WINDOW.x - 1, WINDOW.y + 1.5, WINDOW.z], angle: .45, distance: 7.4, height: 1.4 },
    { t: 6, look: [WORKSHOP_LAYOUT.geppetto.x, 1.7, WORKSHOP_LAYOUT.geppetto.z], angle: .1, distance: 5, height: .5 },
  ]),
});
const WISH_TAP_LEAD = .4; // the tap moment starts this long before he sets off

/** A slim Italian cypress: a flame-shaped column (this story's own tree). */
export function cypressGeometry(THREE) {
  const profile = [[0, 0], [.12, 0], [.12, .25], [.42, .3], [.55, .5], [.58, .7], [.5, .85], [.34, .95], [0, 1]];
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 7);
}

/**
 * Geppetto's workshop and the village round it, shared by the scenes set there
 * (1, 2 and 9): ground, sky, hills, village, the cut-away workshop with all its
 * props, the round window (with a sunbeam by day, a moonbeam and a smiling moon by
 * night) and three tappable cypresses. `night` swaps colours and lights; the scene
 * sets up its own lighting. Returns the tap targets and the room.
 */
export function buildWorkshopSet(ctx, { night = false, palette = null, openSides = false } = {}) {
  const { THREE, scene, kit, sound, sparkles, reducedMotion } = ctx;
  const { mesh, matte } = kit;
  const random = seededRandom(11);
  const at = new THREE.Vector3();
  const P = palette ?? (night ? NIGHT : GOLDEN);

  // Ground: dry grass, a cobbled yard in front of the workshop and a lane.
  const grass = new THREE.Color(P.grass), dry = new THREE.Color(P.dry), cobble = new THREE.Color(P.cobble), dark = new THREE.Color(night ? 0x4a4a5a : 0x9a8870);
  scene.add(createGroundMesh(THREE, {
    size: [100, 100], segments: [70, 70], name: 'Village ground',
    tint(x, z, color) {
      const yard = Math.abs(x - R.x) < R.width / 2 + 1.4 && z > R.z - R.depth / 2 - 1 && z < R.z + R.depth / 2 + 2.4;
      const lane = Math.abs(x - 1.6 - Math.sin(z * .2) * .8) < 1 && z > 0;
      if (yard || lane) return color.copy(cobble).lerp(dark, (Math.sin(x * 4.1) * Math.sin(z * 3.7) + 1) * .25);
      return color.copy(grass).lerp(dry, .5 + .5 * Math.sin(x * .5) * Math.sin(z * .45));
    },
  }));
  const domeGeometry = new THREE.SphereGeometry(85, 24, 12), low = new THREE.Color(P.horizon), high = new THREE.Color(P.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 34))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = night ? 'Night sky' : palette ? 'Morning sky' : 'Afternoon sky';
  dome.renderOrder = -1;
  scene.add(dome);

  // Soft hills all round and a ring of distant cypresses (scenery, batched).
  const scenery = addGroup(THREE, scene, 'Village scenery');
  const hill = (night ? [0x4a5a6a, 0x3f4f60, 0x55657a] : [0xb0b468, 0x9aa85c, 0xc2b874]).map(matte), far = (night ? [0x2a4a3a, 0x335540] : [0x46703f, 0x557d47]).map(matte), cypress = cypressGeometry(THREE);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU + random() * .3, r = 30 + random() * 8, s = 6 + random() * 5;
    mesh(kit.facet, hill[i % 3], Math.sin(a) * r, 0, Math.cos(a) * r, s * 1.6, s * .55, s, scenery);
  }
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU + random() * .2, r = 25 + random() * 7, h = 3.5 + random() * 3;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .35) continue; // keep the view toward the open front clear
    mesh(cypress, far[i % 2], Math.sin(a) * r, 0, Math.cos(a) * r, h * .35, h, h * .35, scenery);
  }
  batchStaticMeshes(THREE, scenery);
  createVillage({ THREE, scene, kit }, { center: [R.x, R.z], inner: 15, outer: 25, count: 16, clear: [[-.45, .45]], night });

  // The workshop: a doll's house cutaway; a warm lamp glow inside.
  const room = createWorkshopRoom({ THREE, scene, kit }, { ...R, openSides });
  batchStaticMeshes(THREE, room.root.getObjectByName('Workshop walls'));
  batchStaticMeshes(THREE, room.root.getObjectByName('Workshop floor'));
  batchStaticMeshes(THREE, room.root.getObjectByName('Workshop roof'));
  const glow = new THREE.PointLight(night ? 0xffb060 : 0xffc27a, night ? 2 : 2.4, 9, 1.2);
  glow.position.set(R.x, 2.4, R.z);
  scene.add(glow);

  // A sunbeam (by night a moonbeam) slanting in through the round window. Tap: the window lights up.
  const beamMaterial = new THREE.MeshBasicMaterial({ color: night ? 0xa8c8ff : 0xffe2a0, transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.62, 1, 2.6, 12, 1, true).translate(0, -1.3, 0), beamMaterial);
  beam.name = night ? 'Moonbeam' : 'Sunbeam';
  beam.raycast = () => {};
  beam.position.set(WINDOW.x, WINDOW.y, WINDOW.z + .15);
  beam.rotation.x = -.9;
  scene.add(beam);
  const windowHit = createHitBox(THREE, room.roundWindow.object, { radius: .95, name: 'round window hit area' });
  let shine = 0, shineWant = 0;
  const windowReaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { shineWant = pulse(t); }, rest() { shineWant = 0; } });
  const windowTarget = {
    id: 'round-window', object: room.roundWindow.object, hit: windowHit,
    onTap() {
      windowReaction.trigger();
      sound('window');
      sparkles.emit(at.set(WINDOW.x, WINDOW.y, WINDOW.z + .4), { amount: 18, spread: .6, speed: .7, size: .12, life: 2, tint: night ? 0xc8dcff : 0xffe6a0 });
    },
    update(dt) {
      windowReaction.update(dt);
      shine += (shineWant - shine) * Math.min(1, dt * 8);
      beamMaterial.opacity = .12 + shine * .22;
      room.roundWindow.object.scale.setScalar(1 + shine * .05);
      star.scale.setScalar(1 + shine * .8);
      if (moon) { moon.smile.scale.set(1 + shine * .4, 1 + shine * 1.2, 1); moon.root.scale.setScalar(1 + shine * .12); }
    },
    reset() { windowReaction.reset(); shine = shineWant = 0; },
  };
  // The first evening star, high in the sky beyond the round window; by night a sky
  // full of stars and a smiling moon.
  const star = new THREE.Mesh(starGeometry(THREE, .7, .3, .2), new THREE.MeshBasicMaterial({ color: 0xfff2b0, fog: false }));
  star.name = 'Evening star';
  star.position.set(L.star.x, L.star.y, L.star.z);
  scene.add(star);
  const moon = night ? createMoon(THREE, scene, L.moon) : null;
  if (night) createStarrySky(THREE, scene, { count: 120, seed: 4 });

  // Inside: the workbench, shavings, the fireplace, the cuckoo clock, the toy shelf,
  // a rocking horse, marionettes, Geppetto's coat and lots of craft and decor.
  const bench = createWorkbench(ctx, L.bench);
  const shavings = createShavings(ctx, L.shavings);
  const fireplace = createFireplace(ctx, { x: room.fireplace.x + .02, z: room.fireplace.z });
  const clock = createCuckooClock(ctx, { ...L.clock, sleepy: night });
  const shelf = createToyShelf(ctx, L.shelf);
  const horse = createRockingHorse(ctx, L.horse);
  createWorkshopDecor(ctx, L.decor);
  createWorkshopDetails(ctx, L.details);
  const marionettes = createMarionettes(ctx, L.marionettes);
  const coat = createCoatPeg(ctx, L.coat);
  // Three tall cypresses near the workshop. Tap: a slow sway in the breeze.
  const leaf = [0x3f6e3a, 0x4a7c42].map(matte), bark = matte(0x6a4a30);
  const cypresses = L.cypresses.map(({ id, x, z, h }, n) => {
    const root = addGroup(THREE, scene, `Cypress ${id}`, x, 0, z);
    const sway = addGroup(THREE, root, 'Cypress crown');
    mesh(kit.box, bark, 0, .2, 0, .16, .4, .16, root);
    mesh(cypress, leaf[n % 2], 0, .2, 0, h * .32, h, h * .32, sway);
    mesh(cypress, leaf[(n + 1) % 2], .1, h * .3, .08, h * .22, h * .6, h * .22, sway);
    const hit = createHitBox(THREE, root, { radius: 1.1, y: h * .5, name: `${id} hit area` });
    let bend = 0, clock = n * 1.7;
    const reaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { bend = pulse(t) * (reducedMotion() ? .3 : 1); }, rest() { bend = 0; } });
    return {
      id, object: root, hit,
      onTap() { reaction.trigger(); sound('cypress'); sparkles.emit(at.set(x, h * .7, z), { amount: 10, spread: .6, speed: .6, size: .1, life: 1.6, tint: 0x8fc070 }); },
      update(dt) { reaction.update(dt); clock += dt * .9; sway.rotation.z = Math.sin(clock) * (.012 + bend * .07); sway.rotation.x = Math.sin(clock * .7) * .01; },
      reset() { reaction.reset(); bend = 0; },
    };
  });

  const things = [bench, shavings, fireplace, clock, shelf, horse, marionettes, coat, windowTarget, ...cypresses];
  return {
    room, bench, shavings, fireplace, clock, shelf, horse, marionettes, coat, windowTarget, cypresses, moon,
    /** The props' tap targets, in the order the scenes list them. */
    targets: [bench, shavings, fireplace, clock, shelf, horse, marionettes, coat, windowTarget, ...(moon ? [{ ...windowTarget, id: 'moon', object: moon.root, hit: moon.hit }] : []), ...cypresses],
    update(dt) { for (const thing of things) thing.update(dt); },
    reset() { for (const thing of things) thing.reset(); },
  };
}

// Scene 1: on a golden afternoon Geppetto carves a puppet in his workshop (a doll's
// house with its front wall drawn only as lines) and names him Pinocchio; the first
// evening star shines over the village roofs.
export function createWorkshopScene({ THREE, scene, audio, reducedMotion = () => false }) {
  // Close in on the workshop (this scene is all about it), turning only round its open front.
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: WORKSHOP_INTRO, target: WORKSHOP_VIEW.target, position: WORKSHOP_VIEW.position, turnLimit: L.turnLimit });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: GOLDEN.sky, fog: [30, 95], fogColor: GOLDEN.fog,
    hemisphere: [0xfff0d8, 0x8a7a5a, 1.8],
    sun: { color: 0xffc888, intensity: 2.1, position: [6, 7, -12] }, // a low sun behind the round window
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 60 });
  const at = new THREE.Vector3();
  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const set = buildWorkshopSet(ctx);
  const { bench } = set;

  // Pinocchio stands on the bench (not alive yet) and Geppetto carves beside him.
  // (In the opening the puppet first sits in a heap until Geppetto stands him up.)
  const notes = createMusicNotes(THREE, scene, { count: 10, color: 0x6a3a2a });
  const pinocchio = createPinocchio({ ...ctx, notes }, { ...L.pinocchio, y: bench.top, alive: false });
  const geppetto = createGeppetto({ ...ctx, notes }, L.geppetto);
  // Tap the puppet and he flops down in a heap, clattering (Geppetto scratches his head);
  // tap again and he stands up by himself, as if he were alive.
  let puzzle = -1;
  const pinocchioTarget = { ...pinocchio, onTap() { pinocchio.onTap(); puzzle = 1; if (pinocchio.slumped) sparkles.emit(pinocchio.root.localToWorld(at.set(0, .2, 0)), { amount: 8, spread: .3, speed: .5, size: .06, life: .9, tint: 0xe8c690 }); } };
  const people = {
    id: 'people', update(dt) {
      if (puzzle >= 0) { puzzle -= dt; if (puzzle < 0) geppetto.scratch(); }
      notes.update(dt);
    },
    reset() { puzzle = -1; notes.clear(); },
  };

  // Geppetto's walk to the round window and back (the opening, and the story tap):
  // `walkClock` counts from his setting off (negative: he puts his carving down first).
  const G = L.geppetto, home = [G.x, 0, G.z], spot = [WISH_SPOT.x, 0, WISH_SPOT.z], bend = [1.4, 0, -2.45];
  const toWindow = createPathMover([home, bend, spot]), fromWindow = createPathMover([spot, bend, home]);
  const W = WISH_WALK, smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
  const span = (t, [a, b]) => (t - a) / (b - a), hold = (t, [a, b], edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
  let walkClock = null, heading = G.yaw;
  const walker = {
    start(lead = 0) { walkClock = -lead; heading = G.yaw; },
    get active() { return walkClock !== null; },
    update(dt) {
      if (walkClock === null) return;
      const before = walkClock;
      walkClock += dt;
      const t = walkClock;
      let place = { position: home, yaw: G.yaw };
      if (t >= W.out[0] && t < W.wish[0]) place = toWindow.progress(smooth(span(t, W.out)));
      else if (t >= W.wish[0] && t < W.back[0]) place = { position: spot, yaw: WISH_SPOT.yaw };
      else if (t >= W.back[0] && t < W.back[1]) place = fromWindow.progress(smooth(span(t, W.back)));
      const turnBy = Math.atan2(Math.sin(place.yaw - heading), Math.cos(place.yaw - heading));
      heading += Math.max(-dt * 3.2, Math.min(dt * 3.2, turnBy)); // turns calmly, never snaps
      Object.assign(geppetto.travel, {
        weight: 1, x: place.position[0], z: place.position[2], yaw: heading,
        walk: hold(t, W.out, .4) + hold(t, W.back, .4), wish: hold(t, [W.wish[0] + .1, W.wish[1]], .5),
      });
      if (before < W.star && t >= W.star) { set.windowTarget.onTap(); sound('fairy'); } // the first star twinkles for his wish
      if (t > W.end) { walkClock = null; Object.assign(geppetto.travel, { weight: 0, walk: 0, wish: 0 }); }
    },
    reset() { walkClock = null; heading = G.yaw; Object.assign(geppetto.travel, { weight: 0, walk: 0, wish: 0 }); },
  };

  // The opening, on the scene's own story clock (see WORKSHOP_STEPS).
  const S = WORKSHOP_STEPS;
  let story = 0, settled = false, wishNext = true;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) { story = S.settle; pinocchio.setSlumped(false, true); walker.reset(); }
      const before = story;
      story += dt;
      const passed = at => before < at && story >= at;
      if (before === 0) pinocchio.setSlumped(true, true); // a heap of pine wood on the bench
      if (passed(S.whistle)) geppetto.onTap(); // whistling as he carves, then a puff at the shavings
      if (passed(S.shavings)) bench.onTap();
      if (passed(S.stand)) { pinocchio.setSlumped(false); sound('creak'); sparkles.emit(pinocchio.root.localToWorld(at.set(0, .8, 0)), { amount: 14, spread: .4, speed: .6, size: .08, life: 1.4, tint: 0xffe6a0 }); }
      if (passed(S.cuckoo)) set.clock.onTap();
      if (passed(S.walk)) walker.start(.6);
      // Once the story has played, the taps start from their first reaction again
      // (waiting for a reaction a child started to finish, so nothing jumps).
      if (!settled && story >= S.settle && !walker.active && !geppetto.busy) { settled = true; geppetto.reset(); }
    },
    reset() { story = 0; settled = false; wishNext = true; },
  };

  // The story tap on Geppetto: every other tap he walks to the window and wishes on
  // the star again (WISH_CINEMATIC); the taps in between are his usual whistle or scratch.
  const ready = () => settled && !walker.active && !geppetto.busy;
  const geppettoTarget = {
    ...geppetto,
    cinematic: () => (wishNext && ready() ? WISH_CINEMATIC : null),
    onTap() {
      if (wishNext && ready()) { walker.start(WISH_TAP_LEAD); wishNext = false; sound('hello'); return; }
      if (!walker.active) wishNext = true;
      geppetto.onTap(); // (on his way he still whistles or scratches his head)
    },
  };

  const targets = [geppettoTarget, pinocchioTarget, ...set.targets];
  const things = [opening, walker, geppetto, pinocchio, set, people];
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  return template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.workshop,
    update(dt) {
      for (const thing of things) thing.update?.(dt);
      sparkles.update(dt);
    },
    reset() { sparkles.clear(); for (const thing of things) thing.reset?.(); },
  });
}
