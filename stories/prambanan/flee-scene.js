import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createSetGround, fleeTint } from './ground.js';
import { addTropicalFlanks } from './landscape.js';
import { createFleeFilm } from './flee-watch.js';
import { metadata } from './metadata.js';
import { createBuilders, createDistantTemples } from './midnight-scene.js';
import { createTemple, createUnfinishedStone } from './temple.js';

// Scene 8: the last, half-built temple by the river under the false orange glow.
// The spirits look up at the sky in surprise, drop their stones and fly away; the
// camera comes down to the unfinished temple and the stone left on the ground.
export const FLEE_STEPS = Object.freeze({ look: [.4, 2.6], drop: [2.6, 3.6], flee: [3.8, 7.4], settle: 10.6 });
const S = FLEE_STEPS;
export const FLEE_LAYOUT = Object.freeze({
  temple: { x: 0, z: -1.4, scale: .85, top: 2.5 },
  spirits: [[-2, 1.1], [2.1, 1.3], [-2.6, -3.4], [2.4, -3.6]],
  stone: { x: 2.2, z: 1.6 },
  river: 6.4,
  frog: { x: 4.7, z: 2.6 },
});
const L = FLEE_LAYOUT;
// The finished temples on the far side of the field (the other 999).
const finished = [[], [], []];
for (let i = 0; i < 45; i++) {
  const row = i % 3, column = Math.floor(i / 3);
  finished[row].push([-17 - row * 6.5 - 1.2 * Math.sin(i), -30 + column * 4.2 + row * 1.4, 5.4 + .5 * (i % 4)]);
}
export const FLEE_POSE = { position: [-2.4, 3.1, 8.6], target: [.9, 1.5, -.6] };
// The stone's story tap: it wobbles up as if someone tried to lift it, then thuds down.
export const STONE_CINEMATIC = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [L.stone.x, .8, L.stone.z], angle: .5, distance: 3.4, height: .9 },
    { t: 3.4, look: [L.stone.x, .8, L.stone.z], angle: .45, distance: 3.6, height: 1 },
  ],
});
export function fleeGround(x, z) {
  const { temple } = L;
  if (Math.abs(x - temple.x) < 2.8 * temple.scale && Math.abs(z - temple.z) < 2.8 * temple.scale) return 4 * temple.scale;
  for (const row of finished) for (const [tx, tz, h] of row) if (Math.abs(x - tx) < 2.6 && Math.abs(z - tz) < 2.6) return 1.1 * h;
  return .12;
}

function createRiverSide(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Temple field by the river');
  // One patterned floor: grass, the work site and the river's bed and banks.
  createSetGround(THREE, land, { size: 110, tint: fleeTint(L) });
  // A gentle river along the east side of the field (its banks are in the floor).
  const water = matte(0x4f8590), current = matte(0x5b97a0);
  for (let i = 0; i < 24; i++) {
    const z = -40 + i * 3.6, x = L.river + 1.3 * Math.sin(i * .5);
    mesh(box, water, x, .025, z, 3.2, .02, 3.8, land).rotation.y = .12 * Math.cos(i * .5);
    mesh(box, current, x + .3 * Math.sin(i), .03, z, .6, .01, 1.2, land);
    mesh(facet, matte(0x7c7a76), x + (i % 2 ? 2 : -2), .12, z + .8, .35, .2, .3, land);
  }
  const frogRock = mesh(round, matte(0x7c7a76), L.frog.x, .1, L.frog.z, .45, .22, .4, land);
  frogRock.name = 'Frog rock';
  // Torches round the work site, still burning.
  const rack = addGroup(THREE, scene, 'Work site torches');
  const wood = matte(0x674936), iron = matte(0x544441);
  const gold = new THREE.MeshBasicMaterial({ color: 0xffbc55 }), core = new THREE.MeshBasicMaterial({ color: 0xffe7a0 });
  const shape = new THREE.ConeGeometry(.143, .45, 7);
  const flames = [[-3.8, 2.8], [3.6, 2.4], [-4.2, -4.6], [3.9, -5]].map(([x, z], i) => {
    mesh(box, wood, x, .71, z, .058, 1.42, .058, rack);
    mesh(box, iron, x, 1.36, z, .17, .143, .17, rack);
    const flame = addGroup(THREE, rack, 'Torch flame', x, 1.57, z, i * .52);
    mesh(shape, gold, 0, 0, 0, 1, 1, 1, flame);
    mesh(shape, core, 0, -.075, .015, .53, .62, .52, flame);
    return flame;
  });
  // Dropped stones lying round the temple.
  const grey = [matte(0x837f87), matte(0x99929a)];
  for (let i = 0; i < 6; i++) mesh(box, grey[i % 2], -2.6 + i * 1.1, .14, 1.9 + .6 * Math.sin(i * 2), .5, .28, .42, land).rotation.y = i * .7;
  return { rack, flames };
}

function createFrog(THREE, scene, kit) {
  const { mesh, matte, round } = kit;
  const frog = addGroup(THREE, scene, 'River frog', L.frog.x, .2, L.frog.z, -.8);
  const green = matte(0x6f9a45), belly = matte(0xd8d49a), dark = matte(0x2a2a25);
  mesh(round, green, 0, .12, 0, .2, .13, .22, frog);
  mesh(round, belly, 0, .1, .08, .14, .08, .12, frog);
  for (const side of [-1, 1]) {
    mesh(round, green, side * .09, .24, .1, .06, .06, .06, frog);
    mesh(round, dark, side * .09, .26, .14, .03, .03, .02, frog);
    mesh(round, green, side * .16, .05, -.08, .08, .05, .14, frog);
  }
  return frog;
}

export function createFleeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'flee'),
    renderScene: scene, ...FLEE_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x6e5a6c, fogColor: 0x76606a, fog: [14, 62],
    hemisphere: [0xf0c8b0, 0x7d6f78, 1.62],
    sun: { color: 0xffb27a, intensity: 1.45, position: [12, 4, -6] },
  });
  const sound = createCueSound(audio, SOUNDS);
  const sky = scene.background.clone(), glowSky = new THREE.Color(0xd8906c);
  const fog = scene.fog.color.clone(), glowFog = new THREE.Color(0xb98479);
  const site = createRiverSide(THREE, scene, kit);
  addTropicalFlanks(THREE, scene, kit);
  createDistantTemples(THREE, scene, kit, [], finished);
  const { temple } = L;
  const half = createTemple(THREE, scene, kit, temple.x, temple.z, temple.scale);
  half.name = 'Unfinished last temple';
  // Unfinished: everything above the body is left off, with a few loose blocks on top.
  for (const part of [...half.children]) if (part.position.y > temple.top) part.removeFromParent();
  const grey = [kit.matte(0x837f87), kit.matte(0x99929a)];
  for (let i = 0; i < 5; i++) kit.mesh(kit.box, grey[i % 2], -1.1 + i * .55, 3.62, -.6 + .5 * (i % 2), .5, .3, .45, half).rotation.y = i * .5;
  const stone = createUnfinishedStone(THREE, scene, kit);
  const frog = createFrog(THREE, scene, kit);
  const droppedStones = [0, 2, 3].map(i => {
    const block = createUnfinishedStone(THREE, scene, kit);
    block.name = 'Dropped building stone';
    block.scale.setScalar(.7);
    return { block, station: L.spirits[i] };
  });
  const spirits = createBuilders(THREE, scene, kit, L.spirits);

  let storyTime = 0, passed = () => false;
  const film = createFleeFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const lift = createActionClock(STONE_CINEMATIC.duration), hop = createActionClock(2), flare = createActionClock(2.2);
  const storyTap = createStoryTap({
    plan: STONE_CINEMATIC,
    ready: () => !film.playing && !lift.active,
    playing: () => lift.active,
    start() { lift.start(); sound('builderOops'); },
    react() { sound('stoneSettle'); },
  });
  let time = 0, flicker = 0, drift = 0;

  function update(dt) {
    time += dt;
    const t = film.playing ? storyTime : S.settle, trying = lift.update(dt);
    if (!reducedMotion()) {
      if (passed(S.look[0] + .3)) sound('roosterDawn');
      if (passed(S.drop[0] + .7)) sound('stoneSettle');
      if (passed(S.flee[0])) sound('spiritsLeave');
    }
    passed = () => false;
    if (lift.passed(3)) sound('stoneSettle');
    const glow = smooth(span(t, [0, 3]));
    scene.background.copy(sky).lerp(glowSky, glow);
    scene.fog.color.copy(fog).lerp(glowFog, glow);
    lights.sun.intensity = 1.45 + .35 * glow;
    // The spirits look up, startled; the stones fall; then they fly away.
    const startled = hold(t, [S.look[0], S.flee[0] + .6], .5);
    drift += dt * 1.6;
    spirits.forEach(({ actor, arms }, i) => {
      const [x, z] = L.spirits[i];
      const delay = smooth(span(t, [S.flee[0] + i * .25, S.flee[1] + i * .1]));
      const go = !film.playing ? 1 : Math.max(0, Math.min(1, delay));
      actor.visible = go < .985;
      actor.position.set(x + (x < 0 ? -2.4 : 2.4) * go, .54 + .12 * Math.sin(drift + i) * (1 - go) + 5.5 * go, z - 9 * go);
      actor.rotation.y = Math.atan2(-x, 3 - z) + 2.6 * go;
      actor.rotation.x = -.35 * startled;
      arms.forEach((arm, j) => { arm.rotation.z = (j ? 1 : -1) * (.5 + .9 * startled + .1 * Math.sin(drift * 2 + i + j)); });
    });
    // Spirit 2 held the last stone over its head; it slips and thuds to the ground.
    const drop = Math.max(0, Math.min(1, span(t, S.drop)));
    const fall = drop * drop;
    const held = L.spirits[1];
    const tryLift = trying < 0 ? 0 : hold(trying, [.4, 2.6], .5);
    stone.position.set(held[0] + (L.stone.x - held[0]) * fall, 1.9 * (1 - fall) + .16 + .7 * tryLift, held[1] + (L.stone.z - held[1]) * fall);
    stone.rotation.z = .5 * fall + .12 * tryLift * Math.sin(Math.max(0, trying) * 6);
    for (const [i, { block, station: [x, z] }] of droppedStones.entries()) {
      const delay = .06 + i * .07, k = Math.max(0, Math.min(1, span(t, [S.drop[0] + delay, S.drop[1] + delay])));
      const fallen = k * k;
      block.position.set(x + Math.sign(x) * .24 * fallen, .13 + 1.87 * (1 - fallen), z + .33 * fallen);
      block.rotation.z = (i % 2 ? -1 : 1) * .55 * fallen;
    }
    // Torches flicker, and flare on a tap.
    const big = flare.update(dt);
    flicker += dt * 8.3;
    site.flames.forEach((flame, i) => {
      flame.scale.y = .88 + .21 * Math.sin(flicker + i * 1.29) + .6 * (big < 0 ? 0 : hold(big, [0, 1.6], .5));
    });
    // The frog hops onto its rock and back.
    const h = hop.update(dt), leap = h < 0 ? 0 : Math.sin(Math.PI * Math.min(1, h / 1.2));
    frog.position.y = .2 + .5 * leap;
    frog.rotation.y = -.8 + 1.2 * (h < 0 ? 0 : hold(h, [0, 1.5], .4));
  }

  function resetPose() {
    storyTime = 0; passed = () => false;
    time = 0; flicker = 0; drift = 0;
    for (const action of [lift, hop, flare, storyTap]) action.reset();
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    update, reset, music: MUSIC.flee,
    tapTargets: [
      { id: 'unfinished-stone', object: stone, hit: createHitBox(THREE, stone, { radius: .6 }), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'river-frog', object: frog, hit: createHitBox(THREE, frog, { y: .15, radius: .45 }), onTap() { if (!hop.active) hop.start(); sound('mouseNibble'); } },
      { id: 'site-torches', object: site.rack, hit: createHitBox(THREE, site.flames[1], { radius: .6 }), onTap() { if (!flare.active) flare.start(); sound('fireflies'); } },
    ].map(toTapTarget),
  }), { watch: film });
}
