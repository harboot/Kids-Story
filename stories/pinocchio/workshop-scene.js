import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { metadata } from './metadata.js';
import { createWorkshopRoom } from './rooms.js';
import { createStorySound, music } from './audio.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'workshop');
const TAU = Math.PI * 2;
export const GOLDEN = Object.freeze({ grass: 0xa8b860, dry: 0xc8b26a, cobble: 0xb8a48a, sky: 0x8fb4dc, horizon: 0xffd49a, fog: 0xf6dcb0 });

// Where things stand (world space). The workshop's open front faces the starting camera.
export const WORKSHOP_LAYOUT = Object.freeze({
  room: { x: 0, z: -1, width: 7, depth: 5, height: 3, rise: 1.5 },
  bench: { x: -.5, z: -2.55 },
  cypresses: [{ id: 'cypress-1', x: -6.2, z: -2.6, h: 4.4 }, { id: 'cypress-2', x: 5.8, z: -3.4, h: 5 }, { id: 'cypress-3', x: -4.6, z: 4.6, h: 3.6 }],
});
const L = WORKSHOP_LAYOUT, R = L.room;
const WINDOW = { x: R.x, y: 2.05, z: R.z - R.depth / 2 };

/**
 * The 10-second cinematic follows the story text: from the evening sky above the
 * roof, down to the round window, in to the workbench, then round to the window
 * where the first star will shine.
 */
export const WORKSHOP_INTRO = Object.freeze({
  duration: 10,
  keys: Object.freeze([
    { t: 0, look: [0, 3, -8], angle: .25, distance: 13, height: 9 },
    { t: 2.6, look: [WINDOW.x, WINDOW.y, WINDOW.z], angle: .12, distance: 6.4, height: .8 },
    { t: 5.2, look: [L.bench.x, 1, L.bench.z], angle: -.2, distance: 5.4, height: 1.5 },
    { t: 7.8, look: [WINDOW.x, WINDOW.y, WINDOW.z], angle: .5, distance: 7.2, height: 1.2 },
  ]),
});

/** A slim Italian cypress: a flame-shaped column (this story's own tree). */
function cypressGeometry(THREE) {
  const profile = [[0, 0], [.12, 0], [.12, .25], [.42, .3], [.55, .5], [.58, .7], [.5, .85], [.34, .95], [0, 1]];
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 7);
}

// Scene 1 (foundation): Geppetto's workshop on a golden afternoon, as a doll's
// house with its front wall drawn only as lines. Geppetto, Pinocchio, the tools,
// toys, cuckoo clock, fireplace and the village outside come in the next stages.
export function createWorkshopScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const target = [R.x, 1.4, R.z];
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: WORKSHOP_INTRO, target, position: [R.x, 4.6, R.z + 10.5] });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte } = kit;
  setupSceneLighting(THREE, scene, {
    sky: GOLDEN.sky, fog: [30, 95], fogColor: GOLDEN.fog,
    hemisphere: [0xfff0d8, 0x8a7a5a, 1.8],
    sun: { color: 0xffc888, intensity: 2.1, position: [6, 7, -12] }, // a low sun behind the round window
  });
  const sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 60 });
  const random = seededRandom(11);
  const at = new THREE.Vector3();

  // Ground: dry golden grass, a cobbled yard in front of the workshop and a lane.
  const grass = new THREE.Color(GOLDEN.grass), dry = new THREE.Color(GOLDEN.dry), cobble = new THREE.Color(GOLDEN.cobble), dark = new THREE.Color(0x9a8870);
  scene.add(createGroundMesh(THREE, {
    size: [100, 100], segments: [70, 70], name: 'Village ground',
    tint(x, z, color) {
      const yard = Math.abs(x - R.x) < R.width / 2 + 1.4 && z > R.z - R.depth / 2 - 1 && z < R.z + R.depth / 2 + 2.4;
      const lane = Math.abs(x - 1.6 - Math.sin(z * .2) * .8) < 1 && z > 0;
      if (yard || lane) return color.copy(cobble).lerp(dark, (Math.sin(x * 4.1) * Math.sin(z * 3.7) + 1) * .25);
      return color.copy(grass).lerp(dry, .5 + .5 * Math.sin(x * .5) * Math.sin(z * .45));
    },
  }));
  const domeGeometry = new THREE.SphereGeometry(85, 24, 12), low = new THREE.Color(GOLDEN.horizon), high = new THREE.Color(GOLDEN.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 34))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Afternoon sky';
  dome.renderOrder = -1;
  scene.add(dome);

  // Soft hills all round and a ring of distant cypresses (scenery, batched).
  const scenery = addGroup(THREE, scene, 'Village scenery');
  const hill = [0xb0b468, 0x9aa85c, 0xc2b874].map(matte), far = [0x46703f, 0x557d47].map(matte), cypress = cypressGeometry(THREE);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU + random() * .3, r = 30 + random() * 8, s = 6 + random() * 5;
    mesh(kit.facet, hill[i % 3], Math.sin(a) * r, 0, Math.cos(a) * r, s * 1.6, s * .55, s, scenery);
  }
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU + random() * .2, r = 15 + random() * 9, h = 3 + random() * 3;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .35) continue; // keep the view toward the open front clear
    mesh(cypress, far[i % 2], Math.sin(a) * r, 0, Math.cos(a) * r, h * .35, h, h * .35, scenery);
  }
  batchStaticMeshes(THREE, scenery);

  // The workshop: a doll's house cutaway; a warm lamp glow inside.
  const room = createWorkshopRoom({ THREE, scene, kit }, R);
  batchStaticMeshes(THREE, room.root.getObjectByName('Workshop walls'));
  batchStaticMeshes(THREE, room.root.getObjectByName('Workshop floor'));
  batchStaticMeshes(THREE, room.root.getObjectByName('Workshop roof'));
  const glow = new THREE.PointLight(0xffc27a, 2.4, 9, 1.2);
  glow.position.set(R.x, 2.4, R.z);
  scene.add(glow);

  // A sunbeam slanting in through the round window. Tap: the window lights up gold.
  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: .12, depthWrite: false, blending: THREE.AdditiveBlending });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.62, 1, 2.6, 12, 1, true).translate(0, -1.3, 0), beamMaterial);
  beam.name = 'Sunbeam';
  beam.raycast = () => {};
  beam.position.set(WINDOW.x, WINDOW.y, WINDOW.z + .15);
  beam.rotation.x = -.9;
  scene.add(beam);
  const windowHit = createHitBox(THREE, room.roundWindow.object, { radius: .95, name: 'round window hit area' });
  let shine = 0;
  const windowReaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { shine = pulse(t); }, rest() { shine = 0; } });
  const windowTarget = {
    id: 'round-window', object: room.roundWindow.object, hit: windowHit,
    onTap() {
      windowReaction.trigger();
      sound('window');
      sparkles.emit(at.set(WINDOW.x, WINDOW.y, WINDOW.z + .4), { amount: 18, spread: .6, speed: .7, size: .12, life: 2, tint: 0xffe6a0 });
    },
    update(dt) { windowReaction.update(dt); beamMaterial.opacity = .12 + shine * .22; room.roundWindow.object.scale.setScalar(1 + shine * .05); },
    reset() { windowReaction.reset(); shine = 0; },
  };

  // Geppetto's workbench under the window, with a vise, a pine block and curly shavings.
  // Tap: shavings swirl up like ribbons.
  const bench = addGroup(THREE, scene, 'Workbench', L.bench.x, 0, L.bench.z);
  const oak = matte(0x9a6a40), pale = matte(0xe8c690), iron = matte(0x5a5a62);
  mesh(kit.box, oak, 0, .92, 0, 2.4, .14, .9, bench);
  for (const [lx, lz] of [[-1.05, -.35], [1.05, -.35], [-1.05, .35], [1.05, .35]]) mesh(kit.box, oak, lx, .43, lz, .14, .86, .14, bench);
  mesh(kit.box, oak, 0, .3, 0, 2.2, .08, .7, bench); // the lower shelf
  mesh(kit.box, iron, 1.05, 1.04, .38, .3, .16, .18, bench); // the vise
  mesh(kit.box, pale, -.35, 1.15, 0, .5, .34, .34, bench); // a block of pine
  const curls = [];
  for (let k = 0; k < 7; k++) curls.push(mesh(new THREE.TorusGeometry(.06, .018, 4, 8, Math.PI * 1.5), pale, -.8 + k * .26, 1.01, (k % 3 - 1) * .2, 1, 1, 1, bench));
  const benchHit = createHitBox(THREE, bench, { radius: 1.3, y: .8, name: 'workbench hit area' });
  let swirl = 0, curlClock = 0;
  const benchReaction = createTapReaction({ duration: 2.2, variations: 1, apply(t) { swirl = pulse(t) * (reducedMotion() ? .3 : 1); }, rest() { swirl = 0; } });
  const benchTarget = {
    id: 'workbench', object: bench, hit: benchHit,
    onTap() {
      benchReaction.trigger();
      sound('shavings');
      sparkles.emit(at.set(L.bench.x, 1.2, L.bench.z), { amount: 22, spread: .8, speed: 1.1, size: .1, life: 1.8, tint: 0xf3d9a4 });
    },
    update(dt) {
      benchReaction.update(dt);
      curlClock += dt * 2.4;
      curls.forEach((curl, k) => { curl.position.y = 1.01 + swirl * (.25 + .12 * Math.sin(curlClock + k)); curl.rotation.y = swirl * (curlClock + k); });
    },
    reset() { benchReaction.reset(); swirl = 0; curls.forEach(curl => { curl.position.y = 1.01; curl.rotation.y = 0; }); },
  };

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

  const things = [windowTarget, benchTarget, ...cypresses];
  return template.complete({
    tapTargets: things.map(({ id, object, hit, onTap }) => ({ id, object, pickObject: object, hitArea: hit, onTap })),
    music,
    update(dt) {
      for (const thing of things) thing.update(dt);
      sparkles.update(dt);
    },
    reset() { sparkles.clear(); for (const thing of things) thing.reset(); },
  });
}
