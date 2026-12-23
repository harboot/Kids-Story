import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createWalkCycle } from '../../core/story-travel.js';
import { createStorySound, music } from './audio.js';
import { createBuffalo } from './buffalo.js';
import { createValleyCharacter } from './characters.js';
import { BLOOM_TREE, CRADLE, createCradle, createHomeYard, homeGround, POOL } from './home-yard.js';
import { createYardHen } from './lunch-props.js';
import { metadata } from './metadata.js';

// Scene 3: Samosir grows up in three short pictures. Toba rocks the cradle he built
// while Ibu sings to the baby; the light turns golden and back, and a wobbly toddler
// walks into Ibu's arms; it turns once more, and a laughing boy chases the hen round the
// garden, then bites into a banana: he is always hungry.
export const HOME_STEPS = Object.freeze({
  lullaby: [.2, 3.6], evening: [3.7, 5.3], toddle: [4.7, 7.0], cuddle: [6.9, 8.1], morning: [8.1, 9.9], chase: [8.2, 11.2], snack: [11.3, 13.2], settle: 13.4,
});
const S = HOME_STEPS;
const TODDLER_SIZE = .62;
// The camera leaves the cradle before the baby goes, and reaches the toddler after he appears.
export const BABY_GONE = 5.3, TODDLER_THERE = 3.2;
export const HOME_LAYOUT = Object.freeze({
  mother: { x: -.2, z: -1.35, sing: .85, cuddle: -1.25, rest: .1 },
  toba: { x: 2.3, z: -1.4, rock: -.85, rest: -.35 },
  child: { from: [-3.9, 0, -.15], hug: [-.98, 0, -.98], rest: [-1.45, 0, 0], yaw: .46 },
  hen: { x: -2.35, z: .8 },
  buffalo: { x: POOL.x, z: POOL.z, yaw: -.75 },
});
const L = HOME_LAYOUT;
const toddle = createPathMover([L.child.from, [-2.6, 0, -.45], [-1.7, 0, -.7], L.child.hug]);
const LOOP = [[-2.0, 0, .45], [-2.75, 0, .0], [-2.5, 0, -.75], [-1.8, 0, -.6], L.child.rest];
const chasePath = createPathMover([L.child.hug, [-1.2, 0, .05], ...LOOP]);
const chaseAgain = createPathMover([L.child.rest, ...LOOP]);
const henPath = createPathMover([[-3.3, 0, .4], [-3.45, 0, -.8], [-2.5, 0, -1.55], [-1.35, 0, -1.2], [-.65, 0, -.25], [-1.15, 0, .85], [L.hen.x, 0, L.hen.z]], { closed: true });
const HEN_START = henPath.length - Math.hypot(-3.3 - L.hen.x, .4 - L.hen.z);

export const HOME_POSE = {
  position: [.3, 1.75, 3.7], target: [.3, 1.0, -1.1],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 65,
};
export const HOME_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.9, 1.3, -1.4], angle: -.2, distance: 5.2, height: .9 },
    // Close on the baby, between Ibu and Toba.
    { t: 2.2, look: [.93, .9, -1.2], angle: .02, distance: 1.95, height: .65 },
    { t: 3.5, look: [.9, .92, -1.2], angle: .1, distance: 2.1, height: .62 },
    // Down the garden path to the toddler, then into Ibu's arms.
    { t: 5.3, look: [-2.5, .65, -.5], angle: .55, distance: 2.7, height: .65 },
    { t: 7.3, look: [-.75, .75, -1.05], angle: .12, distance: 2.4, height: .6 },
    { t: 9.7, look: [-1.8, .75, -.2], angle: .1, distance: 3.9, height: 1.0 },
    // The boy and his banana.
    { t: 11.8, look: [-1.4, 1.0, 0], angle: .3, distance: 2.2, height: .35 },
  ],
});
// The hen's story tap: Samosir chases it round the garden again.
export const CHASE_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [-1.8, .75, -.2], angle: .1, distance: 3.9, height: 1.0 },
    { t: 3.7, look: [-1.6, .8, -.05], angle: .15, distance: 3.3, height: .8 },
  ],
});
const REPLAY_RUN = [.6, 3.8];
export { homeGround };

function createBanana(THREE, kit, hand) {
  const banana = addGroup(THREE, hand, 'Samosir’s banana', 0, -.07, .05);
  banana.rotation.set(.5, 0, 0);
  kit.mesh(new THREE.TorusGeometry(.1, .026, 6, 8, 1.7), kit.matte(0xf5d24b), -.05, -.05, 0, 1, 1, 1, banana);
  kit.mesh(kit.facet, kit.matte(0xfff3cf), .05, -.05, 0, .025, .035, .025, banana);
  kit.mesh(kit.facet, kit.matte(0x7a5a34), -.065, .05, 0, .016, .022, .016, banana);
  return banana;
}

export function createHomeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'home'), ...HOME_POSE, renderScene: scene, intro: HOME_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, round, box, matte } = kit;
  const sound = createStorySound(audio);
  const yard = createHomeYard(THREE, scene, kit);
  const cradle = createCradle(THREE, scene, kit);
  const mother = createValleyCharacter(THREE, scene, kit, { id: 'woman', x: L.mother.x, z: L.mother.z, yaw: L.mother.sing, animateFace: true });
  const toba = createValleyCharacter(THREE, scene, kit, { id: 'toba', x: L.toba.x, z: L.toba.z, yaw: L.toba.rock, animateFace: true });
  const samosir = createValleyCharacter(THREE, scene, kit, { id: 'samosir', x: L.child.from[0], z: L.child.from[2], yaw: toddle.progress(0).yaw, animateFace: true });
  const banana = createBanana(THREE, kit, samosir.hand);
  const hen = createYardHen(THREE, scene, kit, L.hen.x, L.hen.z);
  hen.object.scale.setScalar(1.2);
  const buffalo = createBuffalo(THREE, scene, kit, { ...L.buffalo, onMoo: () => sound('moo') });

  // Ibu's lullaby drifts up as little notes; petals fall from the frangipani.
  const noteColors = [0xf3a6b2, 0xf6c84e, 0x7fc3c9].map(color => new THREE.MeshBasicMaterial({ color }));
  const notes = Array.from({ length: 6 }, (_, i) => {
    const note = addGroup(THREE, scene, 'Lullaby note');
    mesh(round, noteColors[i % 3], 0, 0, 0, .05, .038, .03, note);
    mesh(box, noteColors[i % 3], .042, .09, 0, .014, .18, .014, note);
    mesh(box, noteColors[i % 3], .075, .165, 0, .075, .035, .014, note);
    return note;
  });
  const petals = Array.from({ length: 22 }, (_, i) => {
    const petal = mesh(round, matte(i % 3 ? 0xfff4ea : 0xf3a6b2), 0, 0, 0, .07, .012, .045);
    petal.name = 'Falling petal';
    return petal;
  });

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const again = createActionClock(CHASE_REPLAY.duration);
  const cluck = createActionClock(1.8), rocking = createActionClock(3.2), sing = createActionClock(3.4);
  const munch = createActionClock(2.4), greet = createActionClock(2.2), shake = createActionClock(2.6);
  const gait = createWalkCycle({ rate: 9 }), henGait = createWalkCycle({ rate: 15 });
  const storyTap = createStoryTap({
    plan: CHASE_REPLAY,
    ready: () => clock.settled && !again.active && !cluck.active,
    playing: () => again.active,
    start() { munch.reset(); again.start(); sound('cluck'); sound('giggle'); },
    react() { if (clock.settled && !again.active && !cluck.active) { cluck.start(); sound('cluck'); } },
  });
  const daySky = scene.background.clone(), goldSky = new THREE.Color(0xf6bf84);
  const dayFog = scene.fog.color.clone(), goldFog = new THREE.Color(0xf0c79c);
  const daySun = yard.sun.color.clone(), goldSun = new THREE.Color(0xff9d4d);
  let idle = 0, song = 0, childHeading = 0, motherHeading = 0, tobaHeading = 0, henHeading = 0;
  const henPlace = u => henPath.at(HEN_START + u * henPath.length);

  function update(dt) {
    idle += dt;
    const time = clock.update(dt), t = Math.min(time, S.settle), replay = again.update(dt);
    if (!reducedMotion()) {
      for (const [step, cue] of [[S.lullaby[0], 'lullaby'], [1.4, 'cradle'], [S.toddle[0], 'giggle'], [S.cuddle[0] + .2, 'greet'], [S.chase[0], 'cluck'], [S.chase[0] + 1.2, 'giggle'], [S.snack[0] + .5, 'bite']]) {
        if (clock.passed(step)) sound(cue);
      }
    }

    // Two golden evenings: the days and the years go by.
    const golden = reducedMotion() ? 0 : Math.max(hold(t, S.evening, .7), hold(t, S.morning, .7));
    scene.background.copy(daySky).lerp(goldSky, golden);
    scene.fog.color.copy(dayFog).lerp(goldFog, golden);
    yard.sun.color.copy(daySun).lerp(goldSun, golden);
    yard.sun.position.set(6 - 15 * golden, 12 - 7 * golden, 9);
    yard.clouds.position.x = 1.6 * Math.sin(idle * .04);

    // Samosir: a toddler with his arms out, then a boy who runs.
    const replaying = replay >= 0;
    const run = replaying ? span(replay, REPLAY_RUN) : span(t, S.chase);
    const going = Math.max(0, Math.min(1, .8 * run + .2 * smooth(run)));
    const place = replaying ? chaseAgain.progress(going) : t < S.chase[0] ? toddle.progress(smooth(span(t, S.toddle))) : chasePath.progress(going);
    samosir.object.position.set(...place.position);
    const moving = replaying ? hold(replay, [REPLAY_RUN[0], REPLAY_RUN[1] - .25], .25)
      : Math.max(hold(t, [S.toddle[0], S.toddle[1] - .3], .3), hold(t, [S.chase[0], S.chase[1] - .25], .25));
    const resting = run >= .97 || run <= 0 && replaying;
    childHeading = turnToward(childHeading, resting ? L.child.yaw : place.yaw, dt, 5.2);
    samosir.object.rotation.y = childHeading;
    const small = 1 - smooth(span(t, [S.morning[0] + .1, S.morning[1] + .3]));
    samosir.object.scale.setScalar(1 - (1 - TODDLER_SIZE) * small);
    samosir.object.visible = t > TODDLER_THERE;
    const stride = gait.update(dt, moving, 3 * (1 - small));
    samosir.object.rotation.z = .09 * small * moving * Math.sin(stride);
    const munching = munch.update(dt);
    const bite = Math.max(hold(t, [S.snack[0], S.snack[1] - .6], .55), munching < 0 ? 0 : hold(munching, [0, 1.8], .55));
    const laugh = Math.max(replaying ? hold(replay, [REPLAY_RUN[1], 4.5], .4) : 0, hold(t, S.cuddle, .4));
    samosir.pose(idle, { dt, walk: moving, stride, carry: .95 * small * hold(t, [S.toddle[0] - .8, S.cuddle[1]], .4),
      eat: bite * (.9 + .1 * Math.sin(idle * 6)), surprise: .3 * laugh, expression: 'smile', talking: bite > .8 });
    banana.scale.setScalar(Math.max(.001, smooth(span(t, [S.chase[1] - .5, S.chase[1]]))));

    // Ibu sings by the cradle, kneels to catch the toddler, then watches her family.
    const singing = sing.update(dt);
    const song01 = Math.max(hold(t, S.lullaby, .5), singing < 0 ? 0 : hold(singing, [0, 2.8], .5));
    const cuddling = hold(t, [S.toddle[0] + .3, S.cuddle[1]], .6);
    motherHeading = turnToward(motherHeading, t < S.evening[0] + .2 ? L.mother.sing : t < S.chase[0] + .3 ? L.mother.cuddle : L.mother.rest, dt, 3);
    mother.object.rotation.y = motherHeading;
    mother.pose(idle, { dt, crouch: .85 * cuddling, pack: .85 * cuddling, promise: .35 * song01, expression: 'smile', talking: song01 > .6 });
    song += dt * song01;
    notes.forEach((note, i) => {
      const k = (song * .42 + i / notes.length) % 1;
      note.visible = song01 > .02;
      note.position.set(L.mother.x + .25 + .5 * k + .12 * Math.sin(k * 7 + i), 1.65 + .85 * k, L.mother.z + .3 + .12 * Math.cos(i * 2));
      note.rotation.z = .25 * Math.sin(k * 6 + i);
      note.scale.setScalar(Math.max(.001, 1.15 * song01 * Math.sin(Math.PI * k)));
    });

    // Toba rocks the cradle, then turns to his running boy.
    const push = rocking.update(dt);
    const rock = Math.max(hold(t, [-1, S.lullaby[1]], .9), push < 0 ? 0 : hold(push, [.1, 2.2], .7));
    tobaHeading = turnToward(tobaHeading, t < S.toddle[1] || push >= 0 ? L.toba.rock : L.toba.rest, dt, 2.6);
    toba.object.rotation.y = tobaHeading;
    toba.pose(idle, { dt, pack: rock * (.55 + .2 * Math.sin(idle * 2.1)), wave: pulse(greet.update(dt), 2.2), expression: 'smile' });
    const purr = push < 0 ? 0 : hold(push, [.3, 2.4], .5);
    cradle.update(dt, { rock, infant: t < BABY_GONE, peek: purr });

    // The hen runs one full round ahead of him.
    const flutter = cluck.update(dt);
    const henRun = replaying ? span(replay, [REPLAY_RUN[0] - .3, REPLAY_RUN[1] + .1]) : span(t, [S.chase[0] - .2, S.chase[1] + .2]);
    const henGoing = Math.max(0, Math.min(1, .75 * henRun + .25 * smooth(henRun)));
    const henAt = henPlace(henGoing % 1), hop = flutter < 0 ? 0 : hold(flutter, [.05, .9], .4);
    const fleeing = henRun > 0 && henRun < .97;
    hen.object.position.set(henAt.position[0], .32 * hop, henAt.position[2]);
    henHeading = turnToward(henHeading, fleeing ? henAt.yaw : -.5, dt, 6);
    hen.object.rotation.y = henHeading;
    const scurry = replaying ? hold(replay, [REPLAY_RUN[0] - .3, REPLAY_RUN[1] - .2], .3) : hold(t, [S.chase[0] - .2, S.chase[1]], .3);
    hen.pose(henGait.update(dt, scurry), scurry, fleeing ? 0 : .45 * Math.max(0, Math.sin(idle * 1.7)) ** 3 * (1 - hop));

    buffalo.update(dt);
    // A few petals always fall; a shaken tree lets go of many.
    const shaken = shake.update(dt), burst = shaken < 0 ? 0 : hold(shaken, [.05, 1.6], .5);
    yard.crown.rotation.z = .012 * Math.sin(idle * .9) + .07 * burst * Math.sin(shaken * 7);
    petals.forEach((petal, i) => {
      const k = (idle * (.13 + i % 4 * .012) + i * .618) % 1, a = i * 2.4, r = .5 + i % 5 * .33;
      petal.position.set(BLOOM_TREE.x + Math.cos(a) * r + .35 * Math.sin(k * 9 + i), 2.9 * (1 - k) + .03, BLOOM_TREE.z + .5 + Math.sin(a) * r + .3 * Math.cos(k * 7 + i));
      petal.rotation.set(k * 6 + i, i, k * 4);
      const show = i < 7 ? 1 : burst;
      petal.visible = show > .02;
      petal.scale.set(.07 * show, .012 * show, .045 * show);
    });
  }

  function reset() {
    idle = 0;
    song = 0;
    childHeading = toddle.progress(0).yaw;
    motherHeading = L.mother.sing;
    tobaHeading = L.toba.rock;
    henHeading = -.5;
    for (const action of [clock, again, cluck, rocking, sing, munch, greet, shake, gait, henGait, storyTap, cradle, buffalo]) action.reset();
    for (const figure of [mother, toba, samosir]) figure.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const once = (action, cue) => () => { if (!action.active) { action.start(); sound(cue); } };
  return template.complete({
    music, update, reset,
    tapTargets: [
      { id: 'home-hen', object: hen.object, hit: createHitBox(THREE, hen.object, { radius: .48, y: .3 }), ...storyTap },
      { id: 'cradle', object: cradle.object, hit: createHitBox(THREE, cradle.object, { radius: .55, y: .85 }), onTap: once(rocking, 'cradle') },
      { ...mother, onTap: once(sing, 'lullaby') },
      { ...toba, onTap: once(greet, 'greet') },
      { ...samosir, onTap() { if (clock.settled && !again.active && !munch.active) { munch.start(); sound('bite'); } } },
      buffalo,
      { id: 'frangipani', object: yard.tree, hit: createHitBox(THREE, yard.tree, { radius: 1.5, y: 2.6 }), onTap: once(shake, 'petals') },
    ].map(toTapTarget),
  });
}

const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
