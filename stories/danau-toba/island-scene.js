import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBuffalo } from './buffalo.js';
import { createValleyCharacter } from './characters.js';
import { createGoldenFish } from './golden-fish.js';
import { createSolu } from './island-boats.js';
import { BAY, createIslandShore, createWaterLilies, islandGround, islandHeight, STONE } from './island-shore.js';
import { metadata } from './metadata.js';

// Scene 10: a bright morning on Samosir Island, some time later. Samosir looks out over
// the lake; the golden fish leaps from the bay to say hello and he waves, smiling; it
// leaps again, and the neighbours arrive in their boats: he is not alone.
export const ISLAND_STEPS = Object.freeze({
  dawn: [0, 3.4], leap: [5.3, 6.6], wave: [6.0, 9.0], again: [7.8, 9.1], boats: [4.6, 11.0], welcome: [9.8, 12.0], settle: 12.8,
});
const S = ISLAND_STEPS;
export const ISLAND_LAYOUT = Object.freeze({
  child: { x: STONE.x, z: STONE.z, lake: 2.2, fish: 1.15, boats: -1.7, rest: .7 },
  buffalo: { x: 5.3, z: -3.1, yaw: -.7 },
});
const L = ISLAND_LAYOUT;
const nearPath = createPathMover([[-8.5, 0, -16], [-4.6, 0, -9], [-2.45, 0, -2.9]]);
const farPath = createPathMover([[13, 0, -20], [7, 0, -12.5], [3.1, 0, -7.4]]);

export const ISLAND_POSE = {
  position: [.3, 1.95, 4.5], target: [.2, .95, -1],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 60,
};
export const ISLAND_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // From over the lake: the boy on his green island; then close on his face.
    { t: 0, look: [-.5, 1.3, .2], angle: 2.35, distance: 8, height: 1.9 },
    { t: 3.0, look: [-.72, 1.15, 0], angle: 1.95, distance: 2.6, height: .4 },
    { t: 4.0, look: [-.7, 1.12, 0], angle: 1.7, distance: 2.7, height: .42 },
    // Samosir and the leaping fish together.
    { t: 5.4, look: [.6, .95, -.15], angle: .3, distance: 4.0, height: .8 },
    { t: 8.0, look: [.65, 1.0, -.2], angle: .12, distance: 4.1, height: .75 },
    // Past his shoulder to the boats.
    { t: 10.6, look: [-1.9, .85, -2.2], angle: -.02, distance: 5.0, height: 1.15 },
  ],
});
// The fish's story tap: it leaps twice beside Samosir, who laughs and waves.
export const FISH_LEAPS = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.0, look: [.7, .95, -.2], angle: .28, distance: 3.7, height: .75 },
    { t: 3.6, look: [.75, 1.0, -.25], angle: .1, distance: 3.6, height: .7 },
  ],
});
const REPLAY_LEAPS = [[1.0, 2.3], [2.6, 3.9]];
const OPENING_LEAPS = [S.leap, S.again];
export { islandGround };

/** The golden fish: it circles in the bay with its back out of the water, and leaps. */
function createBayFish(THREE, scene, kit) {
  const { mesh, round, facet, matte } = kit;
  const fish = createGoldenFish(THREE, scene, kit, 'Golden fish of the lake');
  fish.scale.setScalar(1.3);
  const ringGeometry = new THREE.RingGeometry(.9, 1, 26).rotateX(-Math.PI / 2);
  const wake = mesh(ringGeometry, matte(0xdff3ec), BAY.x, .02, BAY.z, .5, 1, .5);
  wake.name = 'Fish wake';
  const ring = mesh(ringGeometry, matte(0xf2fbf6), BAY.x, .024, BAY.z, .1, 1, .1);
  ring.name = 'Leap ripple';
  const drops = Array.from({ length: 16 }, (_, i) => {
    const drop = mesh(i % 3 ? round : facet, matte(i % 3 ? 0xd4f0ec : 0xffd46e), 0, 0, 0, .05, .07, .05);
    drop.name = 'Leap droplet';
    return drop;
  });
  const splash = createActionClock(.95), centre = new THREE.Vector3();
  let phase = 0;
  return {
    object: fish,
    /** `leap`: -1 while swimming, or 0..1 through a leap; `burst`: it breaks the water now. */
    update(dt, time, leap, burst) {
      const flying = leap >= 0 && leap <= 1;
      phase += dt * (flying ? 1.5 : .75);
      const x = BAY.x + Math.cos(phase) * BAY.radius, z = BAY.z + Math.sin(phase) * BAY.radius;
      const up = flying ? Math.sin(Math.PI * leap) : 0;
      fish.position.set(x, .03 + .025 * Math.sin(time * 1.8) + 1.35 * up, z);
      // Nose up out of the water, nose down into it, easing in and out of level.
      const tip = flying ? .95 * Math.cos(Math.PI * leap) * smooth(leap / .28) * smooth((1 - leap) / .28) : 0;
      fish.rotation.set(0, -(phase + Math.PI / 2) + .10 * Math.sin(time * 5), tip);
      const size = .55 + .06 * Math.sin(time * 2);
      wake.position.set(x, .02, z);
      wake.scale.set(size, 1, size * .8);
      wake.visible = !flying;
      if (burst) { splash.start(); centre.set(x, 0, z); }
      const t = splash.update(dt), k = t < 0 ? 0 : t / .95;
      ring.visible = k > 0 && k < 1;
      ring.position.set(centre.x, .024, centre.z);
      ring.scale.set(.2 + 1.1 * k, 1, .2 + 1.0 * k);
      drops.forEach((drop, i) => {
        const a = i * 2.4, out = .15 + (.35 + i % 4 * .13) * k;
        drop.visible = k > 0 && k < 1;
        drop.position.set(centre.x + Math.cos(a) * out, .04 + (.55 + i % 5 * .16) * Math.sin(Math.PI * k), centre.z + Math.sin(a) * out);
        drop.scale.setScalar(.05 * (1 - .5 * k));
      });
    },
    reset() { phase = 2.6; splash.reset(); },
  };
}

/** Three bright birds on the jetty posts; a tap sends them once round over the water. */
function createJettyBirds(THREE, scene, kit, posts) {
  const { mesh, round, facet, box, matte } = kit;
  const flock = addGroup(THREE, scene, 'Jetty birds');
  const dark = matte(0x2d2a2c), bill = matte(0xf0a93c);
  const flight = createActionClock(3.4);
  const birds = [[0x2f8fb0, 0xf2a65a], [0xd3574c, 0xfbe3b8], [0x5a9a5b, 0xf3d468]].map(([color, breast], i) => {
    const bird = addGroup(THREE, flock, 'Jetty bird');
    bird.scale.setScalar(1.35);
    const back = matte(color), bib = matte(breast);
    mesh(round, back, 0, .12, 0, .095, .1, .15, bird);
    mesh(round, bib, 0, .105, .055, .08, .085, .1, bird);
    mesh(round, back, 0, .235, .095, .078, .074, .08, bird);
    mesh(facet, bill, 0, .225, .195, .022, .022, .07, bird);
    mesh(box, back, 0, .1, -.19, .06, .02, .16, bird).rotation.x = .25;
    for (const side of [-1, 1]) {
      mesh(round, dark, side * .05, .25, .145, .015, .017, .012, bird);
      mesh(box, bill, side * .03, .02, .01, .012, .05, .012, bird);
    }
    const wings = [-1, 1].map(side => {
      const wing = addGroup(THREE, bird, 'Jetty bird wing', side * .075, .15, -.01);
      mesh(facet, back, side * .12, 0, -.02, .15, .02, .09, wing);
      return wing;
    });
    return { bird, wings, post: posts[i], i };
  });
  let flap = 0;
  return {
    object: flock, action: flight,
    update(dt, time) {
      const t = flight.update(dt);
      flap += dt * 8;
      for (const { bird, wings, post, i } of birds) {
        // A closed loop from its post out over the lake and back.
        const u = t < 0 ? 0 : smooth(Math.max(0, Math.min(1, (t - i * .12) / 3.1))), a = u * Math.PI * 2;
        const air = t < 0 ? 0 : hold(t - i * .12, [.02, 2.5], .6), wide = 1.5 + i * .3;
        bird.position.set(post[0] + wide * Math.sin(a), post[1] + 1.25 * Math.sin(a / 2) ** 2, post[2] - wide * .8 * (1 - Math.cos(a)));
        const facing = .3 + i * .35 + .15 * Math.sin(time * .6 + i);
        const ahead = Math.PI / 2 + a; // along the loop
        bird.rotation.y = facing + air * Math.atan2(Math.sin(ahead - facing), Math.cos(ahead - facing));
        wings.forEach((wing, side) => { wing.rotation.z = (side ? 1 : -1) * (-1.2 * (1 - air) + .6 * air * Math.sin(flap + i)); });
      }
    },
    reset() { flap = 0; flight.reset(); },
  };
}

export function createIslandScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'island'), ...ISLAND_POSE, renderScene: scene, intro: ISLAND_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createStorySound(audio);
  const shore = createIslandShore(THREE, scene, kit);
  const lilies = createWaterLilies(THREE, scene, kit);
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: L.child.x, z: L.child.z, yaw: L.child.lake, animateFace: true });
  samosir.object.position.y = STONE.top;
  const fish = createBayFish(THREE, scene, kit);
  const birds = createJettyBirds(THREE, scene, kit, shore.posts);
  const buffalo = createBuffalo(THREE, scene, kit, { ...L.buffalo, y: islandHeight(L.buffalo.x, L.buffalo.z), onMoo: () => { sound('moo'); sound('splash'); } });
  const near = createSolu(THREE, scene, kit, { name: 'Neighbours’ boat', paint: 0xb63f34, cargo: true, people: [
    { z: -.95, facing: 0, shirt: 0x4f7f9a, cloth: 0x6d5343, skin: 0xb07a57, hat: true, paddle: true },
    { z: .95, facing: 0, shirt: 0xd08b4a, cloth: 0x7b4a63, skin: 0xc48f69, hat: false },
  ] });
  const far = createSolu(THREE, scene, kit, { name: 'Second boat', paint: 0xd9a441, people: [
    { z: -.95, facing: 0, shirt: 0x7a9a5e, cloth: 0x5d4a40, skin: 0xa87050, hat: true, paddle: true },
    { z: .95, facing: 0, shirt: 0xb45d6e, cloth: 0x57636d, skin: 0xbb8560, hat: true },
  ] });

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const leaps = createActionClock(FISH_LEAPS.duration), hop = createActionClock(1.3), greet = createActionClock(2.2);
  const hail = createActionClock(2.6), farHail = createActionClock(2.6), bloom = createActionClock(3);
  const storyTap = createStoryTap({
    plan: FISH_LEAPS,
    ready: () => clock.settled && !leaps.active && !hop.active,
    playing: () => leaps.active,
    start() { greet.reset(); leaps.start(); sound('magic'); },
    react() { if (clock.settled && !leaps.active && !hop.active) hop.start(); },
  });
  const sky = scene.background.clone(), dawnSky = new THREE.Color(0xf7cfa6);
  const fog = scene.fog.color.clone(), dawnFog = new THREE.Color(0xf3d9bd);
  const sun = shore.sun.color.clone(), dawnSun = new THREE.Color(0xffb877);
  let idle = 0, heading = L.child.lake, stroke = 0;

  const inLeap = (t, windows) => { for (const w of windows) { const k = span(t, w); if (k >= 0 && k <= 1) return k; } return -1; };

  function update(dt) {
    idle += dt;
    const time = clock.update(dt), t = Math.min(time, S.settle), replay = leaps.update(dt), jump = hop.update(dt);
    if (!reducedMotion()) {
      if (clock.passed(.3)) sound('bird');
      if (clock.passed(S.leap[0] - .1)) sound('magic');
      if (clock.passed(S.wave[0])) sound('greet');
      if (clock.passed(S.boats[0] + 3.2)) sound('paddle');
      if (clock.passed(S.welcome[0] + .2)) sound('greet');
      if (clock.passed(S.settle - .8)) sound('promise');
    }
    // The sunrise turns into a clear morning.
    const day = smooth(span(t, [1, 7]));
    scene.background.copy(dawnSky).lerp(sky, day);
    scene.fog.color.copy(dawnFog).lerp(fog, day);
    shore.sun.color.copy(dawnSun).lerp(sun, day);
    shore.sun.position.set(12 - 3 * day, 5 + 5 * day, 2 + 4 * day);
    shore.update(idle);

    // The fish: a splash as it leaves the water and one as it returns.
    let leap = -1, burst = false;
    if (replay >= 0) {
      leap = inLeap(replay, REPLAY_LEAPS);
      burst = REPLAY_LEAPS.flat().some(step => leaps.passed(step));
    } else if (jump >= 0) {
      leap = jump / 1.3;
      burst = hop.passed(.02) || hop.passed(1.28);
    } else if (!clock.settled && !reducedMotion()) {
      leap = inLeap(t, OPENING_LEAPS);
      burst = OPENING_LEAPS.flat().some(step => clock.passed(step));
    }
    if (burst) sound('splash');
    fish.update(dt, idle, leap, burst);

    // Samosir looks out, turns to the fish, then to the boats.
    const looking = t < S.leap[0] - .3 ? L.child.lake : t < S.welcome[0] - .5 ? L.child.fish : t < S.welcome[1] - .1 ? L.child.boats : replay >= 0 ? L.child.fish : L.child.rest;
    heading = turnToward(heading, looking, dt, 3);
    samosir.object.rotation.y = heading;
    const waving = Math.max(hold(t, S.wave, .7), hold(t, [S.welcome[0], S.welcome[1] - .5], .7), replay < 0 ? 0 : hold(replay, [1.4, 4], .8), pulse(greet.update(dt), 2.2));
    const amazed = Math.max(hold(t, [S.leap[0], S.leap[1] - .2], .35), replay < 0 ? 0 : hold(replay, [1, 1.9], .35));
    samosir.pose(idle, { dt, wave: .8 * waving, surprise: .55 * amazed, expression: amazed > .7 ? 'surprised' : 'smile' });

    // The boats glide in; their people paddle, then wave.
    const arrive = smooth(span(t, S.boats)), rowing = hold(t, [S.boats[0] - .5, S.boats[1] - .8], .8);
    stroke += dt * 3.2 * Math.max(rowing, .0001);
    const hailing = hail.update(dt), farHailing = farHail.update(dt), welcome = hold(t, S.welcome, .8);
    const a = nearPath.progress(arrive), b = farPath.progress(arrive);
    const wave = pulse(hailing, 2.6), farWave = pulse(farHailing, 2.6);
    near.update(idle, { x: a.position[0], z: a.position[2], yaw: a.yaw, row: rowing, stroke, wave: Math.max(welcome, wave), rock: wave });
    far.update(idle + 1.7, { x: b.position[0], z: b.position[2], yaw: b.yaw, row: rowing, stroke: stroke + .8, wave: Math.max(welcome, farWave), rock: farWave });

    const opening = bloom.update(dt);
    lilies.update(idle, opening < 0 ? 0 : hold(opening, [0, 2.1], .8));
    birds.update(dt, idle);
    buffalo.update(dt);
  }

  function reset() {
    idle = 0;
    stroke = 0;
    heading = L.child.lake;
    for (const action of [clock, leaps, hop, greet, hail, farHail, bloom, storyTap, fish, birds, buffalo]) action.reset();
    samosir.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const once = (action, cue) => () => { if (!action.active) { action.start(); sound(cue); } };
  const [birdX, birdY, birdZ] = shore.posts[1];
  const birdHit = createHitBox(THREE, birds.object, { radius: .7, y: birdY + .2 });
  birdHit.position.x = birdX;
  birdHit.position.z = birdZ;
  return template.complete({
    music: MUSIC.island, update, reset,
    tapTargets: [
      { id: 'golden-fish', object: fish.object, hit: createHitBox(THREE, fish.object, { radius: .55 }), ...storyTap },
      { ...samosir, onTap() { if (clock.settled && !leaps.active && !greet.active) { greet.start(); sound('greet'); } } },
      { id: 'near-boat', object: near.object, hit: createHitBox(THREE, near.object, { radius: 1, y: .6 }), onTap: once(hail, 'paddle') },
      { id: 'far-boat', object: far.object, hit: createHitBox(THREE, far.object, { radius: 1.2, y: .6 }), onTap: once(farHail, 'paddle') },
      { id: 'water-lilies', object: lilies.object, hit: createHitBox(THREE, lilies.object, { radius: .8, y: .1 }), onTap: once(bloom, 'lotus') },
      { id: 'jetty-birds', object: birds.object, hit: birdHit, onTap: once(birds.action, 'wings') },
      buffalo,
    ].map(toTapTarget),
  });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
