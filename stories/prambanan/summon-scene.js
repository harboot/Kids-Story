import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createSetGround, summonTint } from './ground.js';
import { createPalacePerson } from './characters.js';
import { metadata } from './metadata.js';
import { createBuilders } from './midnight-scene.js';
import { addForest } from './village.js';

// Scene 4: a rocky hill at the edge of the forest under a rising full moon. Bandung
// sits very still on a flat rock with his eyes closed; blue light glows from the
// ground and the spirits rise one by one, then line up and bow to him.
export const SUMMON_STEPS = Object.freeze({ still: [.4, 3.6], glow: [3.4, 4.6], rise: [4.2, 7.8], bow: [8.2, 9.9], settle: 10.8 });
const S = SUMMON_STEPS;
export const SUMMON_LAYOUT = Object.freeze({
  rock: { x: 0, z: -.7, height: .45 },
  spirits: [[-2.15, -.1], [2.15, -.1], [-2.35, -1.5], [2.35, -1.5], [-1.2, -2.6], [1.2, -2.6]],
  owl: { x: -3.6, z: 1.2 },
  moon: [7, 9.5, -34],
});
const L = SUMMON_LAYOUT;
export const SUMMON_POSE = {
  position: [.3, 1.55, 4.3], target: [0, 1.05, -.8],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
export const SUMMON_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The moon over the hill, Bandung small and still on his rock.
    { t: 0, look: [0, 1.5, -.8], angle: .22, distance: 4.8, height: .7 },
    // His face: eyes closed, very still.
    { t: 2.4, look: [0, 1.38, -.7], angle: .08, distance: 2.1, height: .1 },
    { t: 3.7, look: [0, 1.38, -.7], angle: .05, distance: 2.2, height: .1 },
    // The glow spreads and the spirits rise round him.
    { t: 5.6, look: [0, 1.05, -1.2], angle: .42, distance: 5.2, height: .9 },
    // They line up and bow.
    { t: 8.4, look: [0, 1.1, -1.1], angle: .25, distance: 4.5, height: .55 },
  ],
});
// Bandung's story tap: he calls again; the glow pulses and the spirits bow.
export const CALL_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.3, look: [0, 1.38, -.7], angle: .08, distance: 2.2, height: .1 },
    { t: 2.6, look: [0, 1.1, -1.1], angle: .25, distance: 4.5, height: .55 },
    { t: 3.8, look: [0, 1.1, -1.1], angle: .25, distance: 4.5, height: .55 },
  ],
});
const trees = Array.from({ length: 16 }, (_, i) => {
  const a = i * Math.PI * 2 / 16 + .2;
  const r = 9.5 + 2.2 * Math.sin(i * 2.7);
  return [Math.sin(a) * r, Math.cos(a) * r, 3.4 + .9 * ((i * 5) % 3)];
}).filter(([x, z]) => z > -6);
export function summonGround(x, z) {
  for (const [tx, tz, h] of trees) if (Math.hypot(x - tx, z - tz) < 1.6) return h + .8;
  if (Math.hypot(x - L.rock.x, z - L.rock.z) < 1) return L.rock.height + 1.5;
  return .15;
}

function createHill(THREE, scene, kit) {
  const { mesh, matte, box, round, facet } = kit;
  const land = addGroup(THREE, scene, 'Rocky hill at the forest edge');
  // One patterned floor: dark grass, moss and grey grit round the rocks.
  createSetGround(THREE, land, { size: 90, tint: summonTint() });
  mesh(round, matte(0x5a6a55), 0, -.6, -1, 9, 1.1, 7, land);
  const rock = [matte(0x6f7480), matte(0x878a94), matte(0x5d616c)];
  // The flat meditation rock.
  mesh(facet, rock[0], L.rock.x, L.rock.height / 2, L.rock.z, 1.8, L.rock.height, 1.5, land);
  mesh(box, rock[1], L.rock.x, L.rock.height - .02, L.rock.z, 1.3, .06, 1.05, land);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4, r = 3.3 + (i % 5) * 1.1;
    mesh(facet, rock[i % 3], Math.sin(a) * r, .15 + .1 * (i % 3), Math.cos(a) * r - 1, .5 + .25 * (i % 4), .35 + .2 * (i % 3), .45 + .2 * (i % 2), land)
      .rotation.y = a;
  }
  const bark = matte(0x3e3a35), greens = [matte(0x2f4a3c), matte(0x36533f), matte(0x2a4036)];
  for (const [x, z, h] of trees) {
    mesh(new THREE.CylinderGeometry(.12, .22, h, 7), bark, x, h / 2, z, 1, 1, 1, land);
    for (let j = 0; j < 3; j++) mesh(j === 1 ? facet : round, greens[j], x + .3 * Math.cos(j * 2), h + .35 * j, z + .3 * Math.sin(j * 2), 1.5 - .25 * j, 1.1, 1.5 - .25 * j, land);
  }
  // A bare tree where the owl sits.
  const snag = addGroup(THREE, scene, 'Owl tree', L.owl.x, 0, L.owl.z);
  mesh(new THREE.CylinderGeometry(.1, .18, 2.2, 7), bark, 0, 1.1, 0, 1, 1, 1, snag);
  const limb = mesh(new THREE.CylinderGeometry(.05, .08, 1, 6), bark, .3, 1.9, 0, 1, 1, 1, snag);
  limb.rotation.z = -1.1;
  return land;
}

function createOwl(THREE, scene, kit) {
  const { mesh, matte, round, facet } = kit;
  const owl = addGroup(THREE, scene, 'Night owl', L.owl.x + .05, 2.2, L.owl.z, .8);
  const brown = matte(0x8a6a4c), cream = matte(0xe8d6b0), dark = matte(0x2b2522), beak = matte(0xd59a45);
  mesh(round, brown, 0, .3, 0, .3, .4, .27, owl);
  mesh(round, cream, 0, .25, .14, .2, .28, .14, owl);
  const head = addGroup(THREE, owl, 'Owl head', 0, .78, 0);
  mesh(round, brown, 0, 0, 0, .3, .26, .27, head);
  for (const side of [-1, 1]) {
    mesh(round, cream, side * .12, .02, .2, .1, .1, .05, head);
    mesh(round, matte(0xf2c24a), side * .12, .02, .24, .06, .06, .03, head);
    mesh(round, dark, side * .12, .02, .265, .03, .03, .02, head);
    mesh(facet, brown, side * .17, .25, 0, .06, .14, .06, head).rotation.z = side * -.3;
    mesh(round, brown, side * .27, .22, -.02, .1, .3, .2, owl);
  }
  mesh(facet, beak, 0, -.07, .27, .04, .06, .05, head);
  // The owl stands on a hidden perch so it reads at the size rule (1.4).
  mesh(round, brown, 0, -.42, -.05, .14, .32, .12, owl);
  return { owl, head };
}

export function createSummonScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'summon'),
    renderScene: scene, ...SUMMON_POSE, intro: SUMMON_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, round } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0x1f2a48, fogColor: 0x2c3758, fog: [14, 52],
    hemisphere: [0xb8c8f0, 0x5a6a8a, 1.55],
    sun: { color: 0xcfdcff, intensity: 1.05, position: [6, 9, -8] },
  });
  const sound = createCueSound(audio, SOUNDS);
  createHill(THREE, scene, kit);
  addForest(THREE, scene, kit).position.z = -8;
  const moon = addGroup(THREE, scene, 'Rising full moon', ...L.moon);
  mesh(round, new THREE.MeshBasicMaterial({ color: 0xfff1c9, fog: false }), 0, 0, 0, 2.4, 2.4, 2.4, moon);
  const halo = mesh(round, new THREE.MeshBasicMaterial({ color: 0xfff1c9, fog: false, transparent: true, opacity: .18, depthWrite: false }), 0, 0, -.2, 3.6, 3.6, .5, moon);
  halo.name = 'Moon halo';
  const owl = createOwl(THREE, scene, kit);

  const bandung = createPalacePerson(THREE, scene, kit, 'bandung', L.rock.x, L.rock.z, 0, sound, { animateFace: true });
  bandung.object.position.y = L.rock.height;
  const spirits = createBuilders(THREE, scene, kit, L.spirits);
  // The blue glow on the ground under each spirit, and sparks that drift up.
  const glowMaterial = new THREE.MeshBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: 0, depthWrite: false });
  const glows = L.spirits.map(([x, z]) => {
    const disc = mesh(new THREE.CircleGeometry(.7, 18), glowMaterial, x, .32, z, 1, 1, 1);
    disc.name = 'Spirit glow';
    disc.rotation.x = -Math.PI / 2;
    return disc;
  });
  const sparkMaterial = new THREE.MeshBasicMaterial({ color: 0xc6f0ff, transparent: true, opacity: 0, depthWrite: false });
  const sparks = Array.from({ length: 14 }, (_, i) => {
    const spark = mesh(round, sparkMaterial, 0, 0, 0, .05, .05, .05);
    spark.name = 'Rising spark';
    spark.userData = { x: L.spirits[i % 6][0] + .3 * Math.sin(i), z: L.spirits[i % 6][1] + .3 * Math.cos(i), phase: i * .37 };
    return spark;
  });
  const flyMaterial = new THREE.MeshBasicMaterial({ color: 0xf3f59a, transparent: true, opacity: .9, depthWrite: false });
  const swarm = addGroup(THREE, scene, 'Firefly swarm', 2.9, 0, 1.6);
  const fireflies = Array.from({ length: 12 }, (_, i) => {
    const fly = mesh(round, flyMaterial, 0, 0, 0, .05, .05, .05, swarm);
    fly.name = 'Firefly';
    fly.userData.phase = i * .9;
    return fly;
  });

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const callAgain = createActionClock(CALL_REPLAY.duration);
  const sleepy = createActionClock(2.4), hoot = createActionClock(2.2), dance = createActionClock(2.4), shine = createActionClock(2.4);
  const storyTap = createStoryTap({
    plan: CALL_REPLAY,
    ready: () => clock.settled && !callAgain.active,
    playing: () => callAgain.active,
    start() { callAgain.start(); sound('summon'); },
    react() { bandung.onTap(); },
  });
  let idle = 0, drift = 0, swirl = 0;

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = callAgain.update(dt);
    if (!reducedMotion()) {
      if (clock.passed(S.glow[0])) sound('summon');
      if (clock.passed(S.rise[0] + 1)) sound('spiritRise');
      if (clock.passed(S.bow[0])) sound('greet');
    }
    // The moon climbs over the forest while Bandung sits still.
    const climb = smooth(span(t, [0, 5]));
    moon.position.y = L.moon[1] - 4 + 4 * climb;
    const pulse = shine.update(dt);
    halo.scale.setScalar(1 + .35 * (pulse < 0 ? 0 : Math.sin(Math.PI * pulse / 2.4)));
    lights.hemisphere.intensity = 1.55 + .2 * climb;
    // Bandung: eyes closed and hands on his knees, then he opens his eyes and nods.
    const calling = again < 0 ? 0 : hold(again, [.3, 3.6], .5);
    const still = clock.settled ? calling : hold(t, [S.still[0], S.rise[1]], .5);
    bandung.pose(dt, { sit: 1, bow: .15 * still, gesture: .4 * hold(t, [S.glow[0], S.rise[0] + 1.2], .5),
      closed: still > .5, expression: still > .5 ? undefined : 'smile' });
    // The glow spreads and each spirit rises from it, then all bow.
    const glow = Math.max(clock.settled ? 0 : hold(t, [S.glow[0], S.bow[1]], .8), again < 0 ? 0 : hold(again, [.6, 3.4], .6));
    glowMaterial.opacity = .55 * glow;
    glows.forEach((disc, i) => disc.scale.setScalar(.6 + .5 * glow + .08 * Math.sin(idle * 2 + i)));
    const bowing = Math.max(hold(t, S.bow, .5), again < 0 ? 0 : hold(again, [2.2, 4.2], .5));
    const yawn = sleepy.update(dt), stretch = yawn < 0 ? 0 : hold(yawn, [0, 1.8], .5);
    drift += dt * 1.6;
    spirits.forEach(({ actor, arms }, i) => {
      const [x, z] = L.spirits[i];
      const rise = clock.settled ? 1 : smooth(span(t, [S.rise[0] + i * .45, S.rise[0] + i * .45 + 1.4]));
      actor.visible = rise > .01;
      actor.position.set(x, -1.1 + 1.55 * rise + .12 * Math.sin(drift + i) * rise, z);
      actor.rotation.y = Math.atan2(L.rock.x - x, L.rock.z - z);
      actor.rotation.x = .45 * bowing;
      const lift = i === 0 ? stretch : 0;
      arms.forEach((arm, j) => { arm.rotation.z = (j ? 1 : -1) * (.25 + .35 * (1 - rise) + 1.9 * lift + .1 * Math.sin(drift * 1.4 + i + j)); });
      if (i === 0) actor.rotation.z = .25 * lift * Math.sin(Math.max(0, yawn) * 3);
    });
    sparkMaterial.opacity = .9 * glow;
    sparks.forEach(spark => {
      const { x, z, phase } = spark.userData;
      const k = (idle * .45 + phase) % 1;
      spark.position.set(x + .15 * Math.sin(idle + phase * 5), .3 + 2.4 * k, z);
      spark.scale.setScalar(.06 * (1 - k));
    });
    // The owl turns its head; fireflies drift and gather on a tap.
    const look = hoot.update(dt);
    owl.head.rotation.y = .9 * (look < 0 ? 0 : hold(look, [0, 1.7], .5)) * Math.sin(Math.max(0, look) * 2.2);
    const gather = dance.update(dt), together = gather < 0 ? 0 : hold(gather, [0, 1.8], .5);
    swirl += dt * (.6 + .6 * together);
    fireflies.forEach((fly, i) => {
      const a = swirl + fly.userData.phase;
      const r = 1.2 - .7 * together;
      fly.position.set(Math.cos(a) * r, .8 + .5 * Math.sin(a * 1.7 + i) + .5 * together, Math.sin(a * 1.3) * r);
    });
    flyMaterial.opacity = .55 + .35 * Math.sin(idle * 3) ** 2;
  }

  function reset() {
    idle = 0;
    drift = 0;
    swirl = 0;
    for (const action of [clock, callAgain, sleepy, hoot, dance, shine, storyTap]) action.reset();
    bandung.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    update, reset, music: MUSIC.summon,
    tapTargets: [
      { ...bandung, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'sleepy-spirit', object: spirits[0].actor, hit: createHitBox(THREE, spirits[0].actor, { y: .8, radius: .56 }),
        onTap() { if (!sleepy.active) sleepy.start(); sound('builderOops'); } },
      { id: 'night-owl', object: owl.owl, hit: createHitBox(THREE, owl.owl, { y: .4, radius: .5 }),
        onTap() { if (!hoot.active) hoot.start(); sound('owl'); } },
      { id: 'fireflies', object: swarm, hit: createHitBox(THREE, swarm, { y: 1, radius: .9 }),
        onTap() { if (!dance.active) dance.start(); sound('fireflies'); } },
      { id: 'full-moon', object: moon, hit: createHitBox(THREE, moon, { radius: 3 }),
        onTap() { if (!shine.active) shine.start(); sound('moonGlow'); } },
    ].map(toTapTarget),
  });
}
