import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox } from '../../core/story-scene.js';
import { addGroup } from '../../core/geometry.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createGroundMesh } from '../../core/terrain.js';
import { batchStaticMeshes } from '../../core/static-batch.js';
import { seededRandom } from '../../core/random.js';
import { smooth } from '../../core/math.js';
import { createPathMover } from '../../core/path-mover.js';
import { metadata } from './metadata.js';
import { createMusicNotes, createPig } from './characters.js';
import { createAppleTree, createChickens, createClothesline, createClouds, createCountryside, createFlowersAndButterflies, createMountains, createRoofBirds, createVegetablePatch, createWell, createWindmill, createWoodCottage } from './farm.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'farm');
const TAU = Math.PI * 2;
export const FARM = Object.freeze({ grass: 0x8fca6a, dark: 0x6fae55, path: 0xd8b98a, sky: 0x9ad8f5, horizon: 0xfff2d6, fog: 0xeaf6ff });

// Where things are in scene 1. The cottage door faces +Z; the dirt path winds
// from the yard gate (+Z) to the hills.
export const FARM_LAYOUT = Object.freeze({
  cottage: { x: -.4, z: -2.2 },
  mother: { x: -.4, z: -.1, yaw: .1 },
  // The three little pigs end the opening out on the dirt path, setting off, turned
  // back to wave to their mother; the opening starts them in front of her.
  pigs: [{ kind: 'pip', x: 2.3, z: 5.5, yaw: -2.75 }, { kind: 'pod', x: 1.4, z: 6.1, yaw: -2.9 }, { kind: 'penny', x: .5, z: 5.4, yaw: -3.0 }],
  front: [{ x: .8, z: 1.5 }, { x: -.4, z: 1.8 }, { x: -1.6, z: 1.5 }],
  via: [{ x: 1.9, z: 3.4 }, { x: 1.2, z: 3.8 }, { x: .3, z: 3.4 }],
  well: { x: 4.4, z: -.4, yaw: -.6 },
  clothesline: { x: -5, z: -1.2, yaw: .4, length: 2.8 },
  chickens: { x: 3.6, z: 3.4 },
  patch: { x: 3.4, z: -4.6, yaw: -.3 },
  trees: [{ id: 'apple-tree-1', x: 5.6, z: -6.2, seed: 1 }, { id: 'apple-tree-2', x: -5.6, z: 3, seed: 2 }, { id: 'apple-tree-3', x: -4.4, z: -6, seed: 3, size: .9 }],
  windmill: { x: -15, z: -19 },
  flowers: [{ x: 2.2, z: -1.6 }, { x: -2.8, z: 4.6 }, { x: 5.4, z: 1.8 }, { x: -6.4, z: -3.6 }, { x: -1.6, z: 6.8 }],
});
const L = FARM_LAYOUT;
const hold = (t, a, b, edge) => smooth((t - a) / edge) * (1 - smooth((t - b) / edge));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const facing = (from, to) => Math.atan2(to.x - from.x, to.z - from.z);

// The opening's story actions, in step with the camera (seconds): Mother Pig waves
// her handkerchief ("You are big now"), hugs her three little ones, they walk off
// down the dirt path one after another, then turn back and wave goodbye.
export const FARM_STEPS = Object.freeze({ hanky: 2.6, hug: 5.3, walk: [6.9, 9.7], stagger: .2, wave: [10, 11.6], settle: 12.6 });
const WALKS = L.pigs.map((home, i) => createPathMover([[L.front[i].x, 0, L.front[i].z], [L.via[i].x, 0, L.via[i].z], [home.x, 0, home.z]], { smoothing: .8 }));

// The story tap on Mother Pig (every other tap): "Goodbye, my dears!" She waves her
// handkerchief, the three little pigs wave back from the path, and the camera goes
// from beside her to the pigs and back to her smiling face.
export const FAREWELL = Object.freeze({ mother: [.3, 5.2], pigs: [1.3, 5.6], stagger: .25, end: 6.6 });
const PIGS_AT = [1.43, 1.1, 5.67]; // the middle of the three on the path
export const FAREWELL_CINEMATIC = Object.freeze({
  duration: 7, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.4, look: PIGS_AT, angle: -2.35, distance: 4.6, height: 1.5 }, // from beside Mother Pig, out to the path
    { t: 3.6, look: PIGS_AT, angle: -2.9, distance: 3.2, height: .5 }, // the pigs waving back
    { t: 5.6, look: [L.mother.x, 1.5, L.mother.z], angle: .35, distance: 3.2, height: .3 }, // her smiling face
  ]),
});

/**
 * The 12-second opening cinematic follows the story text: from the sky above the
 * hills, down to Mother Pig waving her handkerchief to her little ones ("you are
 * big now"), close as she hugs them, ahead of them as they walk off down the dirt
 * path, then round to the side as they turn and wave goodbye.
 */
export const FARM_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [0, 1, 7], angle: .2, distance: 6, height: 16 },
    { t: 2.6, look: [L.mother.x, 1.3, .6], angle: .5, distance: 5, height: 1.4 },
    { t: 5.2, look: [L.mother.x, 1.1, .8], angle: 1.1, distance: 3.6, height: .6 },
    { t: 7.6, look: [1.2, 1, 3.8], angle: .25, distance: 5.2, height: 1.4 },
    { t: 10, look: [.5, 1.2, 2.6], angle: -1.3, distance: 6.5, height: 2 },
  ]),
});

/**
 * The farm without the family: light, land, the cottage, animals and props. Also the
 * stage of the coloring page (coloring.js). Returns its tap targets.
 */
export function buildFarm({ THREE, scene, kit, sound = () => {}, reducedMotion = () => false }) {
  const { mesh, matte } = kit;
  setupSceneLighting(THREE, scene, {
    sky: FARM.sky, fog: [30, 110], fogColor: FARM.fog,
    hemisphere: [0xf2f8ff, 0x7fae5a, 1.7],
    sun: { color: 0xfff1d6, intensity: 2, position: [8, 14, 8] },
  });
  const random = seededRandom(3);

  // Ground with a winding dirt path, a sky dome and soft hills all round.
  const grass = new THREE.Color(FARM.grass), dark = new THREE.Color(FARM.dark), dirt = new THREE.Color(FARM.path);
  scene.add(createGroundMesh(THREE, {
    size: [90, 90], segments: [60, 60], name: 'Farm ground',
    tint(x, z, color) {
      const onPath = Math.abs(x - Math.sin(z * .25) * 1.6) < .8 && z > .4;
      return onPath ? color.copy(dirt) : color.copy(grass).lerp(dark, .5 + .5 * Math.sin(x * .7) * Math.sin(z * .6));
    },
  }));
  const domeGeometry = new THREE.SphereGeometry(80, 24, 12);
  const low = new THREE.Color(FARM.horizon), high = new THREE.Color(FARM.sky), c = new THREE.Color(), colors = [];
  const dp = domeGeometry.attributes.position;
  for (let i = 0; i < dp.count; i++) { c.copy(low).lerp(high, Math.max(0, Math.min(1, dp.getY(i) / 30))); colors.push(c.r, c.g, c.b); }
  domeGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const dome = new THREE.Mesh(domeGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.name = 'Morning sky';
  dome.renderOrder = -1;
  scene.add(dome);
  const scenery = addGroup(THREE, scene, 'Farm scenery');
  const hill = [0x7fbf5f, 0x6fae55, 0x8fca6a].map(matte);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU + random() * .3, r = 26 + random() * 8, s = 5 + random() * 5;
    mesh(kit.facet, hill[i % 3], Math.sin(a) * r, 0, Math.cos(a) * r, s * 1.6, s * .6, s, scenery);
  }
  // A wooden fence round the yard, open where the path leaves.
  const post = matte(0xa77a4c), rail = matte(0xc29a68);
  const posts = 26, step = TAU / posts, fenceR = 8.5, span = 2 * fenceR * Math.sin(step / 2);
  const gate = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .3; // the gate toward the path (+Z)
  for (let i = 0; i < posts; i++) {
    const a = i * step, mid = a + step / 2;
    if (gate(a)) continue;
    mesh(kit.box, post, Math.sin(a) * fenceR, .45, Math.cos(a) * fenceR, .14, .9, .14, scenery);
    if (gate(a + step)) continue;
    // Rails run from this post to the next, along the circle (rotation.y = angle turns local X onto the tangent).
    const rx = Math.sin(mid) * fenceR * Math.cos(step / 2), rz = Math.cos(mid) * fenceR * Math.cos(step / 2);
    for (const y of [.62, .32]) mesh(kit.box, rail, rx, y, rz, span + .06, .08, .06, scenery).rotation.y = mid;
  }
  batchStaticMeshes(THREE, scenery);

  // Mother Pig's cottage: a whole wooden house (decoration, no fading walls), with little birds on the roof.
  const cottage = createWoodCottage({ THREE, scene, kit }, L.cottage);
  const cottageHit = cottage.hit;
  const sparkles = createSparkles(THREE, scene, { count: 48 });
  const smokeAt = new THREE.Vector3();
  let wiggle = 0;
  const cottageReaction = createTapReaction({ duration: 2.4, variations: 1, apply(t) { wiggle = pulse(t); }, rest() { wiggle = 0; } });
  const cottageTarget = {
    id: 'cottage', object: cottage.root, hit: cottageHit,
    onTap() {
      cottageReaction.trigger();
      sound('cottage');
      if (cottage.chimney) sparkles.emit(cottage.chimney.localToWorld(smokeAt.set(0, 1.1, 0)), { amount: 10, spread: .3, speed: .8, size: .14, life: 1.8, tint: 0xf4f4f4 });
    },
  };

  const ctx = { THREE, scene, kit, sound, sparkles, reducedMotion };
  const trees = L.trees.map(tree => createAppleTree(ctx, tree));
  const well = createWell(ctx, L.well);
  const clothesline = createClothesline(ctx, L.clothesline);
  const chickens = createChickens(ctx, L.chickens);
  const windmill = createWindmill(ctx, L.windmill);
  createVegetablePatch(ctx, L.patch);
  createCountryside(ctx, { count: 60, keepOut: [{ x: L.windmill.x, z: L.windmill.z, r: 4 }, { x: 0, z: 14, r: 3 }] });
  createMountains(ctx);
  const birds = createRoofBirds(ctx, cottage.ridge);
  const flowers = createFlowersAndButterflies(ctx, { patches: L.flowers });
  const clouds = createClouds(ctx, { count: 16 });
  const things = [birds, chickens, ...trees, well, clothesline, windmill];
  return {
    ctx, targets: [...things, cottageTarget],
    update(dt) {
      cottageReaction.update(dt);
      cottage.root.scale.set(1 + wiggle * .02, 1 - wiggle * .015, 1 + wiggle * .02);
      for (const thing of things) thing.update(dt);
      flowers.update(dt);
      clouds.update(dt);
      sparkles.update(dt);
    },
    reset() { cottageReaction.reset(); sparkles.clear(); for (const thing of things) thing.reset(); },
  };
}

// Scene 1: Mother Pig sends the three little pigs off to build houses of their own.
export function createFarmScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: FARM_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const farm = buildFarm({ THREE, scene, kit, sound, reducedMotion }), { ctx } = farm;
  const notes = createMusicNotes(THREE, scene);
  const mother = createPig({ ...ctx, notes }, 'mother', L.mother);
  const pigs = L.pigs.map(({ kind, ...spot }) => createPig({ ...ctx, notes }, kind, spot));

  // The opening: what the story text says happens, played as the camera flies in.
  const S = FARM_STEPS;
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) story = S.settle; // straight to the end: the pigs out on the path
      const before = story;
      story += dt;
      const passed = at => before < at && story >= at;
      pigs.forEach((pig, i) => {
        const start = S.walk[0] + i * S.stagger, end = S.walk[1] + i * S.stagger;
        const u = smooth((story - start) / (end - start)), { position, yaw } = WALKS[i].progress(u);
        const toMother = facing(L.front[i], L.mother);
        Object.assign(pig.travel, {
          x: position[0], z: position[2],
          yaw: u >= 1 ? yaw : turnTo(toMother, yaw, smooth((story - start) / .5)), // turn from her to the path
          weight: 1 - smooth((story - end) / .6), // at the path's end: turn back round to face her (their own spot)
          walk: hold(story, start, end - .2, .35),
          wave: hold(story, S.wave[0] + i * S.stagger, S.wave[1], .7), // arm up and down gently (< 0.13 rad a frame)
        });
      });
      mother.travel.wave = hold(story, S.wave[0] - .2, S.wave[1] + .2, .7);
      if (passed(S.hanky) && !mother.busy) mother.onTap(); // the handkerchief: "you are big now!"
      if (passed(S.hug) && !mother.busy) mother.onTap(); // then a hug
      if (passed(S.wave[0])) { sound('pigWave'); sound('hanky'); }
      if (passed(S.settle) && !mother.busy) mother.reset(); // her next tap starts from her first reaction again
    },
    reset() { story = 0; for (const pig of [mother, ...pigs]) { pig.travel.weight = pig.travel.walk = pig.travel.wave = 0; } },
  };

  // The story tap on Mother Pig: every other tap a goodbye (FAREWELL_CINEMATIC); the
  // taps in between are her usual handkerchief and hug.
  let farewell = -1, goodbyeNext = true;
  const goodbye = {
    update(dt) {
      if (farewell < 0) return;
      const before = farewell;
      farewell += dt;
      const passed = at => before < at && farewell >= at;
      mother.travel.wave = hold(farewell, FAREWELL.mother[0], FAREWELL.mother[1], .7);
      pigs.forEach((pig, i) => { pig.travel.wave = hold(farewell, FAREWELL.pigs[0] + i * FAREWELL.stagger, FAREWELL.pigs[1], .7); });
      if (passed(FAREWELL.mother[0])) sound('hanky');
      if (passed(FAREWELL.pigs[0])) sound('pigWave');
      if (farewell > FAREWELL.end) { farewell = -1; for (const pig of [mother, ...pigs]) pig.travel.wave = 0; }
    },
    reset() { farewell = -1; goodbyeNext = true; },
  };
  const ready = () => story > S.settle && farewell < 0;
  const motherTarget = {
    ...mother,
    cinematic: () => (goodbyeNext && ready() && !mother.busy ? FAREWELL_CINEMATIC : null),
    onTap() {
      if (goodbyeNext && ready() && !mother.busy) { farewell = 0; goodbyeNext = false; return; }
      if (farewell < 0) goodbyeNext = true;
      mother.onTap();
    },
  };

  return template.complete({
    tapTargets: [motherTarget, ...pigs, ...farm.targets].map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) })),
    music: MUSIC.farm,
    update(dt) {
      opening.update(dt);
      goodbye.update(dt);
      for (const pig of [mother, ...pigs]) pig.update(dt);
      farm.update(dt);
      notes.update(dt);
    },
    reset() { farm.reset(); notes.clear(); for (const pig of [mother, ...pigs]) pig.reset(); opening.reset(); goodbye.reset(); },
  });
}
