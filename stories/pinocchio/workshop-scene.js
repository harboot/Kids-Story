import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { mergeRigidParts } from './merge-parts.js';
import { woodMaterial } from './finish.js';
import { createCloseUps } from './close-up.js';
import { createWorkshopRoom } from './rooms.js';
import { createStorySound } from './audio.js';
import { createWorkshopFilm } from './workshop-watch.js';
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

// The small things on the walls get a camera moment of their own (close-up.js); their hosts
// (scenes 1 and 2) wrap the targets. The sight lines are checked in tests/pinocchio-workshop.
export const WORKSHOP_CLOSE_UPS = Object.freeze({
  'cuckoo-clock': { look: [L.clock.x, L.clock.y - .1, L.clock.z + .1], angle: -.1, distance: 2.1, height: .12 },
  'toy-ship': { look: [L.shelf.x - .05, 2.1, L.shelf.z - .1], angle: -.95, distance: 1.9, height: .15 },
  marionettes: { look: [L.marionettes.x, L.marionettes.y - .5, L.marionettes.z + .1], angle: .3, distance: 2.3, height: .25 },
});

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
export function buildWorkshopSet(ctx, { night = false, palette = null, openSides = false, barrel = null } = {}) {
  const { THREE, scene, kit, sound, sparkles, reducedMotion } = ctx;
  const { mesh, matte } = kit;
  kit.wood ??= woodMaterial(THREE);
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
  const beamMaterial = new THREE.MeshBasicMaterial({ color: night ? 0xa8c8ff : 0xffe2a0, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexColors: true });
  // It falls through the window onto the floor: the patch of light lies where the beam ends.
  const from = new THREE.Vector3(WINDOW.x, WINDOW.y, WINDOW.z + .12), patchAt = new THREE.Vector3(WINDOW.x + (night ? 1 : -1) * 1.62, .109, WINDOW.z + 3.35), along = patchAt.clone().sub(from), length = along.length();
  const beamGeometry = new THREE.CylinderGeometry(.66, .8, length, 20, 1, true).translate(0, -length / 2, 0), fade = [];
  for (let i = 0; i < beamGeometry.attributes.position.count; i++) { const k = 1 + beamGeometry.attributes.position.getY(i) / length * .85; fade.push(k, k, k); } // it thins out on its way down
  beamGeometry.setAttribute('color', new THREE.Float32BufferAttribute(fade, 3));
  const beam = new THREE.Mesh(beamGeometry, beamMaterial);
  beam.name = night ? 'Moonbeam' : 'Sunbeam';
  beam.raycast = () => {};
  beam.position.copy(from);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), along.clone().normalize());
  scene.add(beam);
  const patchMaterial = new THREE.MeshBasicMaterial({ color: night ? 0x8fb0f0 : 0xffc878, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });
  const patch = addGroup(THREE, scene, 'Window light on the floor', patchAt.x, patchAt.y, patchAt.z);
  const quarter = new THREE.CircleGeometry(.66, 8, .05, Math.PI / 2 - .1).rotateX(-Math.PI / 2); // four panes, between the window's bars
  for (let k = 0; k < 4; k++) { const pane = new THREE.Mesh(quarter, patchMaterial); pane.rotation.y = k * Math.PI / 2; pane.raycast = () => {}; pane.name = 'Pane of light'; patch.add(pane); }
  patch.rotation.y = Math.atan2(along.x, along.z); patch.scale.z = 1.35;
  // Dust that drifts slowly in the light.
  const dust = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.011, 0), new THREE.MeshBasicMaterial({ color: night ? 0xdfe8ff : 0xfff0c8, transparent: true, opacity: .75, depthWrite: false }), 26);
  dust.name = 'Dust in the light'; dust.raycast = () => {}; dust.frustumCulled = false;
  scene.add(dust);
  const motes = Array.from({ length: 26 }, () => ({ u: random(), a: random() * TAU, d: Math.sqrt(random()) * .6, speed: .012 + random() * .016, size: .6 + random() * .9 }));
  const mote = new THREE.Matrix4(), side = new THREE.Vector3(along.z, 0, -along.x).normalize(), over = new THREE.Vector3().crossVectors(side, along).normalize();
  let dustClock = 0;
  const drift = dt => {
    dustClock += dt * (reducedMotion() ? .3 : 1);
    motes.forEach((m, i) => {
      const u = (m.u + dustClock * m.speed) % 1, a = m.a + dustClock * .12;
      at.copy(from).addScaledVector(along, u).addScaledVector(side, Math.cos(a) * m.d).addScaledVector(over, Math.sin(a) * m.d);
      const size = m.size * Math.sin(Math.PI * u);
      dust.setMatrixAt(i, mote.makeScale(size, size, size).setPosition(at));
    });
    dust.instanceMatrix.needsUpdate = true;
  };
  drift(0);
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
      beamMaterial.opacity = .1 + shine * .16;
      patchMaterial.opacity = .3 + shine * .3;
      drift(dt);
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
  createWorkshopDetails(ctx, barrel ? { ...L.details, barrel } : L.details);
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

/**
 * The soft key light of the workshop's scenes: it comes in through the open front and
 * gives everyone and everything in the room a shadow on the floor, the bench and the
 * walls (one map, fitted to the room). Call it last, after the merge; `update(dt)` per frame.
 */
export function createWorkshopShadows({ THREE, scene }, { color = 0xffe6c4, intensity = 1.3, position = [-2.6, 6.2, 6.4] } = {}) {
  const key = new THREE.DirectionalLight(color, intensity);
  key.name = 'Workshop key light';
  key.position.set(R.x + position[0], position[1], R.z + position[2]);
  key.target.position.set(R.x, 1, R.z);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4.4, right: 4.4, top: 3.6, bottom: -3.4, near: 2, far: 15 });
  key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.intensity = .55;
  scene.add(key, key.target);
  const inside = new THREE.Box3(new THREE.Vector3(R.x - R.width / 2, 0, R.z - R.depth / 2), new THREE.Vector3(R.x + R.width / 2, R.height, R.z + R.depth / 2 + .8)), at = new THREE.Vector3();
  const BUILT = /^(Workshop (walls|roof|floor|beams)|Side window|Round window)/;
  scene.updateMatrixWorld(true);
  scene.traverse(node => {
    if (!node.isMesh) return;
    const { material } = node;
    let built = false;
    for (let n = node; n; n = n.parent) if (BUILT.test(n.name)) built = true;
    if (built) { node.castShadow = false; node.receiveShadow = !/roof/.test(node.parent.name); return; }
    if (material.visible === false || material.transparent || material.isMeshBasicMaterial || material.emissive?.getHex()) { node.castShadow = node.receiveShadow = false; return; }
    node.castShadow = node.isInstancedMesh ? /^Workshop (decor|details)/.test(node.name) : inside.containsPoint(node.getWorldPosition(at));
    if (node.isInstancedMesh) node.receiveShadow = node.castShadow;
  });
  return createShadowClock(scene, key);
}

// Scene 1: on a golden afternoon Geppetto carves a puppet in his workshop (a doll's
// house with its front wall drawn only as lines) and names him Pinocchio; the first
// evening star shines over the village roofs.
export function createWorkshopScene({ THREE, scene, audio, reducedMotion = () => false }) {
  // Close in on the workshop (this scene is all about it), turning only round its open front.
  const template = createStoryScene({ ...SCENE, renderScene: scene , target: WORKSHOP_VIEW.target, position: WORKSHOP_VIEW.position, turnLimit: L.turnLimit });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: GOLDEN.sky, fog: [30, 95], fogColor: GOLDEN.fog,
    hemisphere: [0xfff0d8, 0x8a6f50, 1.5],
    sun: { color: 0xffc07a, intensity: 2.1, position: [6, 7, -12] }, // a low sun behind the round window: a warm edge on everyone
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
  const geppetto = createGeppetto({ ...ctx, notes, onShave: point => sparkles.emit(point, { amount: 2, spread: .05, speed: .5, size: .05, life: .9, tint: 0xf3d9a4 }) }, { ...L.geppetto, expressive: true });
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
  let walkClock = null, heading = G.yaw, pace = 1;
  const walker = {
    start(lead = 0, slower = 1) { walkClock = -lead; heading = G.yaw; pace = slower; },
    get active() { return walkClock !== null; },
    update(dt) {
      if (walkClock === null) return;
      const before = walkClock;
      walkClock += dt / pace;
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

  const closeUps = createCloseUps({ ready: () => !film.playing && !walker.active });
  // Watch mode's film (workshop-watch.js).
  let wishNext = true;
  const film = createWorkshopFilm({ pinocchio, geppetto, set, sound, layout: L, spot: WISH_SPOT, window: WINDOW,
    sparkle: () => sparkles.emit(pinocchio.root.localToWorld(at.set(0, .8, 0)), { amount: 14, spread: .4, speed: .6, size: .08, life: 1.4, tint: 0xffe6a0 }),
    start() { for (const thing of [set, geppetto, pinocchio, walker, people, closeUps]) thing.reset(); pinocchio.setSlumped(true, true); } }); // a heap of pine wood on the bench

  // The story tap on Geppetto: every other tap he walks to the window and wishes on
  // the star again (WISH_CINEMATIC); the taps in between are his usual whistle or scratch.
  const ready = () => !film.playing && !walker.active && !geppetto.busy && !closeUps.playing;
  const geppettoTarget = {
    ...geppetto,
    cinematic: () => (wishNext && ready() ? WISH_CINEMATIC : null),
    onTap() {
      if (wishNext && ready()) { walker.start(WISH_TAP_LEAD); wishNext = false; sound('hello'); return; }
      if (!walker.active) wishNext = true;
      geppetto.onTap(); // (on his way he still whistles or scratches his head)
    },
  };

  const targets = [geppettoTarget, pinocchioTarget, ...set.targets].map(target => (WORKSHOP_CLOSE_UPS[target.id] ? closeUps.wrap(target, WORKSHOP_CLOSE_UPS[target.id]) : target));
  mergeRigidParts(THREE, scene); // fewer draw calls on phones
  const shadows = createWorkshopShadows(ctx), things = [walker, geppetto, pinocchio, set, people, closeUps, shadows];
  return Object.assign(template.complete({
    tapTargets: targets.map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.workshop,
    update(dt) {
      for (const thing of things) thing.update?.(dt);
      sparkles.update(dt);
    },
    reset() { sparkles.clear(); for (const thing of things) thing.reset?.(); wishNext = true; film.reset(); },
  }), { watch: film });
}
