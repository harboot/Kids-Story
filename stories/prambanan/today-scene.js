import { addGroup } from '../../core/geometry.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { seededRandom } from '../../core/random.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createBackgroundVillager, createPalacePerson } from './characters.js';
import { createBird } from './finale-scene.js';
import { createSetGround, todayTint } from './ground.js';
import { addFinaleAtmosphere, addTropicalForestRing } from './landscape.js';
import { metadata } from './metadata.js';
import { createDistantTemples } from './midnight-scene.js';
import { createRaraStatue } from './statue.js';
import { createTemple } from './temple.js';

// Scene 10: Prambanan today, on a golden afternoon. Two children run up the path to the
// guide, who tells them the old story (his face). They look up at Rara's statue and it
// shines softly; then the lanterns light and doves fly over the tall temples. The camera
// stands on the path and turns in place.
export const TODAY_STEPS = Object.freeze({ run: [.1, 2.7], tell: [2.6, 5.6], look: [5.3, 9], glow: [6.1, 8.9], lanterns: [8.6, 10.2], birds: [8.8, 11.4], settle: 11.6 });
const S = TODAY_STEPS;
export const TODAY_LAYOUT = Object.freeze({
  main: { x: 0, z: -14, scale: 1.3 },
  sides: [[-7.8, -15, .85], [7.8, -15, .85]],
  statue: { x: 2.1, z: -1.9, yaw: -.27 },
  guide: { x: .45, z: -.8, toChildren: -.8, toStatue: .75 },
  girl: { path: [[-5.2, 0, 2.5], [-3, 0, 1.4], [-1.5, 0, .25]], toStatue: 2.1, rest: 1.15 },
  boy: { path: [[-6.3, 0, 2.9], [-3.4, 0, 2.2], [-.7, 0, 1.1]], toStatue: 2.36, rest: 1.3 },
  visitors: [['visitor-one', -3.6, -4.3, 2.6], ['visitor-two', -5, -5, 2.2], ['visitor-three', -1.1, -7.4, 3], ['visitor-four', 4.6, -5.6, -2.5]],
  lamps: [[-1.95, -3.2], [1.95, -4.6], [-1.95, -6.6], [1.95, -8], [-3.4, 1.9], [3.5, 1.5]],
  doves: { x: -2.9, z: -1.3 },
});
const L = TODAY_LAYOUT;
const runs = { girl: createPathMover(L.girl.path), boy: createPathMover(L.boy.path) };
// Rows of small shrines all round, far off; the way in from the south stays open.
const shrines = [[30, 14, 7.4], [46, 20, 7.1], [63, 28, 6.8]].map(([radius, count, height], row) =>
  Array.from({ length: count }, (_, i) => {
    const a = (i + row * .5) * 2 * Math.PI / count;
    return [radius * Math.sin(a), -8 + radius * Math.cos(a), height + .2 * (i % 5)];
  }).filter(([x, z]) => z < 0 || Math.abs(x) > 6));
export const TODAY_POSE = {
  position: [0, 1.7, 5.6], target: [.25, 1.65, -.6],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 70,
};
export const TODAY_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The children run up the path, the temples tall behind them.
    { t: 0, look: [-3.7, 1.3, 1.8], angle: .4, distance: 4.6, height: .3 },
    { t: 2.2, look: [-1.2, 1.35, .3], angle: -.2, distance: 4, height: .25 },
    // The guide tells the old story: his face.
    { t: 3.9, look: [.45, 1.58, -.8], angle: -.5, distance: 2.6, height: .06 },
    { t: 5.2, look: [.45, 1.58, -.8], angle: -.42, distance: 2.6, height: .06 },
    // Rara's statue shines softly.
    { t: 6.8, look: [2.05, 1.85, -1.8], angle: -.3, distance: 3.6, height: .1 },
    { t: 8.4, look: [2.05, 1.9, -1.8], angle: -.24, distance: 3.2, height: .05 },
    // Doves fly over the tall temples and the lanterns light.
    { t: 10.2, look: [.2, 3.9, -8], angle: .02, distance: 12.6, height: -.9 },
  ],
});
// The statue's story tap: it shines again and the children look up.
export const GLOW_AGAIN = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.3, look: [2.05, 1.85, -1.8], angle: -.3, distance: 3.6, height: .1 },
    { t: 3.7, look: [2.05, 1.9, -1.8], angle: -.24, distance: 3.2, height: .05 },
  ],
});
export function todayGround(x, z) {
  for (const [cx, cz, scale] of [[L.main.x, L.main.z, L.main.scale], ...L.sides]) {
    if (Math.abs(x - cx) < 2.7 * scale && Math.abs(z - cz) < 2.7 * scale) return 8.15 * scale;
  }
  if (Math.hypot(x - L.statue.x, z - L.statue.z) < 1.2) return 4;
  for (const [lx, lz] of L.lamps) if (Math.hypot(x - lx, z - lz) < .35) return 1.75;
  return .1;
}

export function createTodayScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'today'),
    renderScene: scene, ...TODAY_POSE, intro: TODAY_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, box, round } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xf7d9a0, fog: [48, 100], fogColor: 0xf0d2a4,
    hemisphere: [0xffe8c4, 0xa09070, 1.7],
    sun: { color: 0xffd48a, intensity: 1.95, position: [-9, 7, 7] },
  });
  const afternoon = scene.background.clone(), evening = new THREE.Color(0xf2b680);
  const haze = scene.fog.color.clone(), eveningHaze = new THREE.Color(0xe8b48a);
  const sound = createCueSound(audio, SOUNDS);
  createSetGround(THREE, scene, { size: 170, z: -8, tint: todayTint(L) });
  addTropicalForestRing(THREE, scene, kit, 0, -8, 74);
  const temple = createTemple(THREE, scene, kit, L.main.x, L.main.z, L.main.scale, { stairScale: 1.21, carved: true });
  for (const [x, z, scale] of L.sides) createTemple(THREE, scene, kit, x, z, scale);
  createDistantTemples(THREE, scene, kit, [], shrines);
  const small = shrines.flat();
  const atmosphere = addFinaleAtmosphere(THREE, scene, kit, (x, z) => {
    if (Math.abs(x) < 2 || Math.hypot((x - .4) / 1.25, z + .3) < 3.5) return false;
    if (Math.abs(x) < 13 && Math.abs(z - L.main.z - .6) < 6.4) return false;
    if (Math.hypot(x - TODAY_POSE.position[0], z - TODAY_POSE.position[2]) < 1.6) return false;
    return small.every(([sx, sz]) => Math.abs(x - sx) > 4.4 || Math.abs(z - sz) > 4.4);
  }, reducedMotion);
  const sunset = addGroup(THREE, scene, 'Golden afternoon sun', -21, 13, -62);
  mesh(round, new THREE.MeshBasicMaterial({ color: 0xfff0bc, fog: false }), 0, 0, 0, 3.4, 3.4, 3.4, sunset);

  // Shade trees and trimmed hedges along the lawns.
  const greenery = addGroup(THREE, scene, 'Park trees');
  const bark = matte(0x7a5f48), greens = [0x5f8a48, 0x6e9a52, 0x7faa5c].map(matte), random = seededRandom(77);
  for (const [x, z, h] of [[-8.6, -5.4, 3.4], [9.2, -4.6, 3.7], [-9.4, 3.6, 3.5], [8.8, 5, 3.3], [-6.2, 10.4, 3.6], [6.6, 11.6, 3.4]]) {
    mesh(new THREE.CylinderGeometry(.13, .24, h, 7), bark, x, h / 2, z, 1, 1, 1, greenery);
    for (let i = 0; i < 5; i++) mesh(round, greens[i % 3], x + (random() - .5) * 1.9, h + random() * .9, z + (random() - .5) * 1.9, 1.15, .85, 1.1, greenery);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) mesh(box, greens[i % 2], side * (4.6 + i * 1.25), .24, -7.4, 1.2, .48, .5, greenery);

  // Stone lanterns by the path; their glass lights up as the evening comes.
  const lanterns = addGroup(THREE, scene, 'Evening lanterns');
  const glass = new THREE.MeshLambertMaterial({ color: 0xf2dcae, flatShading: true, emissive: 0xffa93e, emissiveIntensity: 0 });
  const post = matte(0x8b857b), cap = matte(0xa9a296);
  const posts = L.lamps.map(([x, z]) => {
    const lamp = addGroup(THREE, lanterns, 'Stone lantern', x, 0, z);
    mesh(box, cap, 0, .07, 0, .44, .14, .44, lamp);
    mesh(box, post, 0, .6, 0, .2, .95, .2, lamp);
    mesh(box, cap, 0, 1.1, 0, .4, .08, .4, lamp);
    mesh(box, glass, 0, 1.29, 0, .28, .3, .28, lamp);
    mesh(new THREE.ConeGeometry(.33, .26, 4), cap, 0, 1.57, 0, 1, 1, 1, lamp).rotation.y = Math.PI / 4;
    return lamp;
  });

  const statue = createRaraStatue(THREE, scene, kit, L.statue);
  const guide = createPalacePerson(THREE, scene, kit, 'guide', L.guide.x, L.guide.z, L.guide.toChildren, sound, { animateFace: true });
  const kids = ['girl', 'boy'].map(id => {
    const start = runs[id].progress(0);
    const person = createPalacePerson(THREE, scene, kit, id, start.position[0], start.position[2], start.yaw, sound, { animateFace: true });
    return { id, person, start, heading: start.yaw, onTap() { person.onTap(); sound('children'); } };
  });
  const visitors = L.visitors.map(([id, x, z, yaw]) => createBackgroundVillager(THREE, scene, kit, id, x, z, yaw, sound));
  const birds = addGroup(THREE, scene, 'Doves on the lawn', L.doves.x, 0, L.doves.z);
  const flock = [[-.4, -.1], [0, .2], [.42, -.2]].map(([x, z]) => createBird(THREE, birds, kit, x, z));
  const flyover = addGroup(THREE, scene, 'Doves over the temples');
  const passing = Array.from({ length: 6 }, (_, i) => createBird(THREE, flyover, kit, -i * .75, (i % 2 ? 1 : -1) * Math.floor((i + 1) / 2) * .6));
  for (const { root } of passing) root.scale.setScalar(2);
  const sparks = createSparkles(THREE, scene, { count: 60, name: 'Soft statue light' });

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const shine = createActionClock(GLOW_AGAIN.duration), flare = createActionClock(2.6), takeoff = createActionClock(3.4), chime = createActionClock(2.4);
  const twinkle = createActionClock(2.4);
  const storyTap = createStoryTap({
    plan: GLOW_AGAIN,
    ready: () => clock.settled && !shine.active,
    playing: () => shine.active,
    start() { shine.start(); sound('statueGlow'); },
    react() { twinkle.start(); sound('statueGlow'); },
  });
  let guideYaw = L.guide.toChildren, idle = 0;
  const shimmer = () => sparks.emit({ x: L.statue.x - .1, y: 1.6, z: L.statue.z + .55 }, { amount: 9, spread: 1.5, speed: .35, size: .055, life: 1.7, tint: 0xffe3a0 });

  function update(dt) {
    idle += dt;
    atmosphere.update(dt);
    const t = clock.update(dt), again = shine.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(.4)) sound('children');
      if (clock.passed(S.tell[0] + .3)) sound('greet');
      if (clock.passed(S.glow[0])) sound('statueGlow');
      if (clock.passed(S.lanterns[0])) sound('lanternGlow');
      if (clock.passed(S.birds[0] + .3)) sound('doves');
      if ([.2, 1, 1.8].some(step => clock.passed(S.glow[0] + step))) shimmer();
    }
    if ([1.1, 1.9, 2.7].some(step => shine.passed(step))) shimmer();
    // The children run to the guide, listen, then look up at the statue.
    const looking = Math.max(settled ? 0 : hold(t, S.look, .6), again < 0 ? 0 : hold(again, [.6, 3.9], .6));
    kids.forEach((kid, i) => {
      const spot = runs[kid.id].progress(settled ? 1 : smooth(span(t, [S.run[0] + .1 * i, S.run[1] + .1 * i])));
      const running = settled ? 0 : hold(t, [S.run[0] - .1, S.run[1] - .35], .3);
      const facing = !settled && t < S.run[1] - .2 ? spot.yaw : looking > .05 ? L[kid.id].toStatue : L[kid.id].rest;
      kid.heading = turnToward(kid.heading, facing, dt, 3);
      kid.person.object.position.set(...spot.position);
      kid.person.object.rotation.y = kid.heading;
      kid.person.pose(dt, { walk: 1.25 * running, lookUp: .9 * looking + .25 * (1 - running), cheek: i ? 0 : .7 * looking, open: i ? .45 * looking : 0,
        expression: looking > .5 && i ? 'surprised' : 'smile' });
    });
    // The guide tells the story with open hands, then turns toward the statue too.
    const telling = settled ? 0 : hold(t, S.tell, .6);
    guideYaw = turnToward(guideYaw, looking > .05 ? L.guide.toStatue : L.guide.toChildren, dt, 1.8);
    guide.object.rotation.y = guideYaw;
    guide.pose(dt, { open: .55 * telling * (.8 + .2 * Math.sin(idle * 2)), bow: .15 * telling, gesture: .45 * looking,
      talking: telling > .5, expression: 'smile' });
    visitors.forEach(visitor => visitor.pose(dt));
    // The statue shines softly from within.
    const small = twinkle.update(dt);
    statue.glow(Math.max(settled ? 0 : hold(t, S.glow, .9), again < 0 ? 0 : hold(again, [.8, 3.6], .9), small < 0 ? 0 : hold(small, [0, 1.6], .7)));
    // Evening comes a little nearer and the lanterns light; a tap makes them flare.
    const dusk = settled ? 1 : smooth(span(t, S.lanterns)), bright = flare.update(dt);
    glass.emissiveIntensity = dusk * (.75 + .05 * Math.sin(idle * 2.2)) + .6 * (bright < 0 ? 0 : hold(bright, [0, 1.8], .6));
    scene.background.copy(afternoon).lerp(evening, dusk);
    scene.fog.color.copy(haze).lerp(eveningHaze, dusk);
    lights.sun.intensity = 1.95 - .25 * dusk;
    // A tap on the main temple sends a glimmer up its tower.
    chime.update(dt);
    [0, .35, .7, 1.05].forEach((step, i) => {
      if (chime.passed(step + .05)) sparks.emit({ x: L.main.x, y: 3.4 + i * 2.2, z: L.main.z + 3 - i * .7 }, { amount: 10, spread: 4 - i * .9, speed: .7, size: .16, life: 1.5, tint: 0xffe6a8 });
    });
    sparks.update(dt);
    // Doves: three take off from the lawn on a tap, six pass over the temples at the end.
    const pass = settled ? 1 : span(t, S.birds);
    flyover.visible = pass > 0 && pass < 1;
    if (flyover.visible) {
      flyover.position.set(-9 + 19 * smooth(pass), 6.4 + 1.2 * Math.sin(Math.PI * pass), -8.5);
      for (const { root, wings } of passing) {
        root.rotation.y = 1.4;
        wings.forEach((wing, j) => { wing.rotation.z = (j ? 1 : -1) * .55 * Math.sin(t * 8 + root.position.x); });
      }
    }
    const flight = takeoff.update(dt), pecking = flight < 0 ? 1 : 1 - hold(flight, [0, 2.8], .5);
    flock.forEach(({ root, wings, x, z }, i) => {
      const progress = smooth(span(flight, [i * .14, 3 + i * .13])), lift = Math.sin(Math.PI * progress), angle = progress * Math.PI * 2;
      root.position.set(x + 2.2 * Math.sin(angle) * lift, 2.3 * lift, z + 2.6 * (Math.cos(angle) - 1) * lift);
      root.rotation.y = -2.1 * lift * Math.sin(angle);
      root.rotation.x = .25 * pecking * Math.max(0, Math.sin(idle * 1.6 + i * 2));
      wings.forEach((wing, j) => { wing.rotation.z = (j ? 1 : -1) * lift * .66 * Math.sin(flight * 10); });
    });
  }

  function reset() {
    idle = 0;
    guideYaw = L.guide.toChildren;
    atmosphere.reset();
    sparks.clear();
    for (const action of [clock, shine, flare, takeoff, chime, twinkle, storyTap]) action.reset();
    for (const kid of kids) { kid.heading = kid.start.yaw; kid.person.reset(); }
    for (const actor of [guide, ...visitors]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({
    update, reset, music: MUSIC.today,
    tapTargets: [
      { ...statue, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      guide, ...kids.map(({ person, onTap }) => ({ ...person, onTap })), ...visitors,
      { id: 'main-temple', object: temple, hit: createHitBox(THREE, temple, { radius: 2.6, y: 4 }),
        onTap() { if (!chime.active) chime.start(); sound('templeBells'); } },
      { id: 'evening-lanterns', object: lanterns, hit: createHitBox(THREE, posts[0], { radius: .6, y: 1.1 }),
        onTap() { if (!flare.active) flare.start(); sound('lanternGlow'); } },
      { id: 'courtyard-doves', object: birds, hit: createHitBox(THREE, birds, { y: .31, radius: .66 }),
        onTap() { if (!takeoff.active) takeoff.start(); sound('doves'); } },
    ].map(toTapTarget),
  });
}
