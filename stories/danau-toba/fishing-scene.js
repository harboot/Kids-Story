import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createValleyCharacter } from './characters.js';
import { metadata } from './metadata.js';
import { createGoldenFish } from './golden-fish.js';
import { createRiverGarden } from './river-garden.js';
import { createValley, hillHeight, riverCenter, fishingRiverLevel as riverLevel, valley } from './valley.js';

// Scene 1: Toba lives alone. On a misty morning at a quiet forest river he casts,
// waits, and lands a shining golden fish in his basket, then turns to look at it.
export const FISHING_STEPS = Object.freeze({
  cast: [1.8, 3.0], wait: [3.0, 4.6], bite: [4.6, 5.5], land: [5.5, 6.8], turn: [6.8, 7.7], marvel: [7.6, 10.4], settle: 10.9,
});
const S = FISHING_STEPS;
const [bankX, bankZ] = valley.bank;
export const FISHING_LAYOUT = Object.freeze({
  toba: { x: bankX - .69, z: bankZ, yaw: 1.08, turned: .62 },
  float: { x: 1.77, z: .88 },
  basket: { x: -.58, z: 1.32 },
});
const L = FISHING_LAYOUT;
const FLIGHT_YAW = Math.atan2(-(L.basket.z - L.float.z), L.basket.x - L.float.x);
export const FISHING_POSE = { position: [3.9, 2.85, 6.2], target: [-.05, .9, .75] };
// Shots: the lonely misty river with Toba small on the bank; close on him as he casts;
// Toba and the float together while he waits; closer as the fish bites and he pulls (his
// face visible); following the fish into the basket; then close on his smile.
export const FISHING_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.2, .7, 1.4], angle: 1.25, distance: 7.6, height: 1.9 },
    { t: 1.7, look: [-.85, 1.25, .75], angle: 1.15, distance: 3.4, height: .45 },
    { t: 3.0, look: [-.1, 1.0, .75], angle: 1.05, distance: 3.7, height: .55 },
    { t: 4.0, look: [.45, .4, .8], angle: 1.0, distance: 4.4, height: 1.0 },
    { t: 5.2, look: [.2, .8, .8], angle: .9, distance: 3.6, height: .6 },
    { t: 6.5, look: [-.45, .75, 1.2], angle: .7, distance: 3.2, height: .8 },
    { t: 8.0, look: [-.8, 1.2, 1.0], angle: .62, distance: 2.5, height: .35 },
    { t: 9.6, look: [-.75, 1.15, 1.0], angle: .55, distance: 2.8, height: .45 },
  ],
});
// The float's story tap replays the bite and the catch from the waiting float.
const REPLAY_FROM = 3.8;
export const CATCH_REPLAY = Object.freeze({
  duration: S.settle - REPLAY_FROM, fromPose: true, absolute: true,
  keys: [
    { t: .3, look: [.45, .4, .8], angle: 1.0, distance: 4.4, height: 1.0 },
    { t: 1.4, look: [.2, .8, .8], angle: .9, distance: 3.6, height: .6 },
    { t: 2.8, look: [-.45, .75, 1.2], angle: .7, distance: 3.2, height: .8 },
    { t: 4.3, look: [-.8, 1.2, 1.0], angle: .62, distance: 2.5, height: .35 },
    { t: 5.8, look: [-.75, 1.15, 1.0], angle: .55, distance: 2.8, height: .45 },
  ],
});
export const fishingGround = (x, z) => hillHeight(x, z);

export function createFishingScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, round, facet, box, matte } = kit;
  const sound = createStorySound(audio);
  const { sun, hemisphere } = createValley(THREE, scene, kit, { lowerRiver: true, forest: true });
  // A soft misty morning: pale sky, close fog and low warm sun.
  scene.background.setHex(0xd6e4dc);
  scene.fog = new THREE.Fog(0xd6e4dc, 9, 38);
  sun.color.setHex(0xffe0b8);
  sun.intensity = 1.7;
  sun.position.set(-10, 7, 5);
  hemisphere.intensity = 1.65;
  const garden = createRiverGarden(THREE, scene, kit, sound, reducedMotion);
  const toba = createValleyCharacter(THREE, scene, kit, { id: 'toba', x: L.toba.x, z: L.toba.z, yaw: L.toba.yaw, animateFace: true });

  const float = addGroup(THREE, scene, 'Fishing float', L.float.x, riverLevel + .04, L.float.z);
  mesh(round, matte(0xc84b43), 0, .1, 0, .101, .086, .101, float);
  mesh(round, matte(0xffe5af), 0, .036, 0, .114, .071, .114, float);
  const floatHit = createHitBox(THREE, float, { radius: .43, y: .04 });
  const fish = createGoldenFish(THREE, scene, kit);
  const gold = matte(0xffbd45);

  // A woven basket on the bank catches the fish.
  const basket = addGroup(THREE, scene, 'Toba’s fish basket', L.basket.x, 0, L.basket.z);
  const weave = [0xb58a52, 0x9c7443].map(matte);
  mesh(new THREE.CylinderGeometry(.34, .25, .32, 10, 1, true), new THREE.MeshLambertMaterial({ color: 0xb58a52, side: THREE.DoubleSide }), 0, .16, 0, 1, 1, 1, basket);
  mesh(new THREE.CylinderGeometry(.25, .25, .03, 10), weave[1], 0, .015, 0, 1, 1, 1, basket);
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(.26 + i * .04, .016, 4, 14), weave[i % 2], 0, .06 + i * .11, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
  const basketHit = createHitBox(THREE, basket, { radius: .5, y: .2 });

  const rod = addGroup(THREE, scene, 'Bamboo fishing rod');
  const bamboo = [0xb6a16b, 0xc6ae76].map(matte);
  const sections = Array.from({ length: 4 }, (_, i) => {
    const shaft = mesh(new THREE.CylinderGeometry(.023 - i * .0035, .027 - i * .0035, 1, 8), bamboo[i % 2], 0, 0, 0, 1, 1, 1, rod);
    shaft.name = 'Bamboo rod section';
    return shaft;
  });
  // After the catch the rod rests on the bank.
  const restingRod = addGroup(THREE, scene, 'Resting bamboo rod', L.toba.x - .25, .04, L.toba.z - .45, -.35);
  mesh(new THREE.CylinderGeometry(.018, .026, 1.9, 8), bamboo[0], 0, 0, 0, 1, 1, 1, restingRod).rotation.z = Math.PI / 2 - .04;
  const linePoints = new Float32Array(9 * 3);
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePoints, 3).setUsage(THREE.DynamicDrawUsage));
  const line = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({ color: 0x534f40 }));
  line.name = 'Fishing line';
  line.frustumCulled = false;
  scene.add(line);
  const up = new THREE.Vector3(0, 1, 0);
  const handPoint = new THREE.Vector3(), rodDirection = new THREE.Vector3();
  const from = new THREE.Vector3(), to = new THREE.Vector3(), delta = new THREE.Vector3();
  const lineEnd = new THREE.Vector3(), hook = new THREE.Vector3(), linePoint = new THREE.Vector3();

  function poseRod(cast, lift, tension) {
    toba.object.updateMatrixWorld(true);
    toba.hand.getWorldPosition(handPoint);
    rod.position.copy(handPoint);
    rodDirection.set(L.float.x - handPoint.x, .80 - 1.04 * cast + .96 * lift, L.float.z - handPoint.z).normalize();
    from.set(0, 0, 0);
    sections.forEach((shaft, i) => {
      const step = (i + 1) / sections.length;
      to.copy(rodDirection).multiplyScalar(1.77 * step);
      to.y -= (.10 + .31 * tension) * step * step;
      delta.subVectors(to, from);
      shaft.scale.y = delta.length();
      shaft.quaternion.setFromUnitVectors(up, delta.normalize());
      shaft.position.copy(from).lerp(to, .5);
      from.copy(to);
    });
    lineEnd.copy(handPoint).add(to);
    hook.copy(float.position);
    hook.y += .085;
    for (let i = 0; i < linePoints.length / 3; i++) {
      const step = i / (linePoints.length / 3 - 1);
      linePoint.copy(lineEnd).lerp(hook, step);
      linePoint.y -= .14 * (1 - tension) * Math.sin(step * Math.PI);
      linePoints.set([linePoint.x, linePoint.y, linePoint.z], i * 3);
    }
    lineGeometry.attributes.position.needsUpdate = true;
  }

  const ripple = mesh(new THREE.TorusGeometry(1, .026, 5, 25), matte(0xa9d8c6), L.float.x, riverLevel + .016, L.float.z, .13, .13, .13);
  ripple.name = 'Fishing ripple';
  ripple.rotation.x = Math.PI / 2;
  const sparks = Array.from({ length: 11 }, (_, i) => {
    const glint = mesh(facet, i % 2 ? gold : matte(0xffedab), 0, 0, 0, .06, .06, .06);
    glint.name = 'Golden glint';
    return glint;
  });
  const droplets = Array.from({ length: 8 }, () => {
    const drop = mesh(round, matte(0xb8ebe4), 0, 0, 0, .05, .076, .05);
    drop.name = 'Splash droplet';
    return drop;
  });
  // Drifting morning mist over the water.
  const mistMaterial = new THREE.MeshLambertMaterial({ color: 0xf4f6f0, transparent: true, opacity: .42, depthWrite: false });
  const mist = Array.from({ length: 7 }, (_, i) => {
    const puff = mesh(round, mistMaterial, 0, 0, 0, 2.4 + i % 3 * .7, .28, 1.3);
    puff.name = 'Morning mist';
    puff.userData.phase = i * 1.7;
    return puff;
  });
  const rock = addGroup(THREE, scene, 'Frog’s river stone', 1.03, 0, 2.21);
  mesh(facet, matte(0x818779), 0, .04, 0, .38, .16, .29, rock);
  const frog = addGroup(THREE, scene, 'Frog', 1.03, .18, 2.21, .51);
  const green = matte(0x76a451);
  mesh(round, green, 0, .08, 0, .148, .116, .19, frog);
  for (const x of [-.10, .10]) {
    mesh(round, green, x, .172, .112, .062, .058, .061, frog);
    mesh(round, matte(0x263d38), x, .182, .162, .026, .027, .019, frog);
  }
  const leaf = mesh(new THREE.CylinderGeometry(.41, .32, .035, 9), matte(0x628d4c), 1.95, riverLevel + .026, 2.22, 1, 1, .78);
  leaf.name = 'Floating leaf';
  for (let i = 0; i < 13; i++) {
    const z = -12 + i * 1.61;
    mesh(box, matte(0x83b9ad), riverCenter(z) + Math.sin(i * 2.5) * 1.36, riverLevel + .012, z, .16, .008, .33);
  }

  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const retell = createActionClock(CATCH_REPLAY.duration);
  const bob = createActionClock(2.2), hop = createActionClock(2.2), greet = createActionClock(2.2), flop = createActionClock(2);
  const storyTap = createStoryTap({
    plan: CATCH_REPLAY,
    ready: () => clock.settled && !retell.active,
    playing: () => retell.active,
    start() { bob.reset(); retell.start(); },
    react() { if (clock.settled && !retell.active) { bob.start(); sound('splash'); } },
  });
  let idle = 0;

  function update(dt) {
    idle += dt;
    garden.update(dt);
    const openingTime = clock.update(dt);
    const replayTime = retell.update(dt);
    const replaying = clock.settled && retell.active && replayTime >= 0;
    const playing = !clock.settled || replaying;
    // Settled, the story rests at its last step; a replay runs it again from the waiting float.
    const time = !clock.settled ? openingTime : replaying ? replayTime + REPLAY_FROM : S.settle;
    if (!reducedMotion() && playing) {
      if (clock.passed(S.bite[0]) || retell.passed(S.bite[0] - REPLAY_FROM)) sound('splash');
      if (clock.passed(S.land[1]) || retell.passed(S.land[1] - REPLAY_FROM)) sound('magic');
    }
    const bobTime = bob.update(dt), frogTime = hop.update(dt), flopTime = flop.update(dt);
    const leap = clamp01(span(time, [S.bite[0] + .3, S.land[1]]));
    const landed = time >= S.land[1];
    const travel = smooth(leap);
    const basketTop = [L.basket.x, .3, L.basket.z];
    fish.visible = time >= S.bite[0] + .3;
    const flap = landed ? Math.sin(idle * 2.6) * .12 + .5 * Math.sin(Math.PI * clamp01(flopTime / 2)) : 0;
    fish.position.set(
      L.float.x + (basketTop[0] - L.float.x) * travel,
      landed ? basketTop[1] + .06 + .22 * Math.abs(flap) : riverLevel + (basketTop[1] - riverLevel) * travel + 1.25 * Math.sin(Math.PI * leap),
      L.float.z + (basketTop[2] - L.float.z) * travel);
    fish.rotation.set(landed ? .35 * flap : 0, FLIGHT_YAW, landed ? .1 * flap : .6 * Math.sin(leap * Math.PI * 2));

    const cast = clock.settled ? 0 : hold(time, S.cast, .45);
    const castProgress = clock.settled ? 1 : smooth(span(time, [S.cast[0] + .15, S.cast[1] + .2]));
    const tension = hold(time, [S.bite[0] - .2, S.land[0] + .4], .55);
    const lift = hold(time, [S.bite[0], S.land[0] + .2], .6);
    const holding = time < S.land[1];
    // Toba's story pose at a step; a replay blends in from the settled pose over its first .8 s.
    const posed = t => ({
      yaw: L.toba.yaw + (L.toba.turned - L.toba.yaw) * smooth(span(t, S.turn)),
      fishing: hold(t, [replaying ? REPLAY_FROM - .2 : -.7, S.land[1] - .75], .7) - .29 * cast,
      marvel: hold(t, [S.marvel[0], 99], .6),
      startled: hold(t, [S.bite[0], S.bite[1] + .4], .3),
    });
    const now = posed(time);
    if (replaying && replayTime < .8) {
      const rest = posed(S.settle), w = smooth(replayTime / .8);
      for (const key of Object.keys(now)) now[key] = rest[key] + (now[key] - rest[key]) * w;
    }
    toba.object.rotation.y = now.yaw;
    const greeting = pulse(greet.update(dt), 2.2);
    toba.pose(idle, {
      dt, fishing: now.fishing, lift, crouch: .32 * now.marvel, surprise: .6 * now.startled + .4 * now.marvel + .3 * pulse(flopTime, 2),
      wave: greeting, expression: time >= S.land[1] ? 'smile' : undefined,
    });
    rod.visible = line.visible = holding;
    restingRod.visible = !holding;

    const splash = playing && time >= S.bite[0] && time < S.bite[0] + 1.22 ? time - S.bite[0] : bobTime;
    const ripplePhase = splash >= 0 && splash < 1.22 ? splash / 1.22 : 0;
    ripple.visible = ripplePhase > 0;
    ripple.scale.setScalar(.14 + ripplePhase * .62);
    const uncast = 1 - castProgress;
    const nibble = .05 * Math.sin(Math.PI * clamp01(span(time, [S.wait[0] + .5, S.wait[0] + 1]))) + .05 * Math.sin(Math.PI * clamp01(span(time, [S.wait[1] - .6, S.wait[1] - .2])));
    const floatHeight = riverLevel + .038 + .024 * Math.sin(idle * 3) - .075 * Math.sin(ripplePhase * Math.PI) - (playing ? nibble : 0);
    const dunk = playing ? hold(time, [S.bite[0], S.bite[0] + .6], .2) : 0;
    float.position.set(L.float.x - .98 * uncast, floatHeight - .12 * dunk + (1.04 - floatHeight) * uncast + .52 * Math.sin(castProgress * Math.PI), L.float.z - .21 * uncast);
    if (rod.visible) poseRod(cast, lift, tension); // after the float moves, so the line stays attached
    droplets.forEach((drop, i) => {
      const step = clamp01(span(splash, [0, .73]));
      drop.visible = step > 0 && step < 1;
      const distance = step * (.42 + (i % 3) * .16), angle = i * Math.PI / 4;
      drop.position.set(L.float.x + distance * Math.cos(angle), riverLevel + Math.sin(step * Math.PI) * (.34 + (i % 3) * .19), L.float.z + distance * Math.sin(angle));
    });
    // Glints rise from the basket when the fish lands, and again when it flops.
    const shine = Math.max(clamp01(span(time, [S.land[1] - .1, S.land[1] + 1.6])) * (playing ? 1 : 0), clamp01(flopTime / 1.6));
    sparks.forEach((glint, i) => {
      const step = clamp01(shine - i * .02);
      glint.visible = step > 0 && step < 1;
      const angle = i * 2.4 + step * 4, radius = .15 + Math.sin(step * Math.PI) * .45;
      glint.position.set(L.basket.x + Math.cos(angle) * radius, .35 + (i % 4) * .16 + step * .5, L.basket.z + Math.sin(angle) * radius);
      glint.scale.setScalar(.08 * Math.sin(step * Math.PI));
    });
    mist.forEach((puff, i) => {
      const z = -9 + ((i * 3.1 + idle * .16) % 21);
      puff.position.set(riverCenter(z) + .6 * Math.sin(puff.userData.phase + idle * .1), riverLevel + .35 + .1 * (i % 3), z);
    });
    const jump = clamp01(span(frogTime, [0, .88])), back = clamp01(span(frogTime, [1.37, 2.2]));
    const onLeaf = smooth(jump) - smooth(back);
    frog.position.set(1.03 + .92 * onLeaf, .18 + (riverLevel + .05 - .18) * onLeaf + .53 * (Math.sin(jump * Math.PI) + Math.sin(back * Math.PI)), 2.21);
    leaf.rotation.z = .35 * hold(frogTime, [.54, 1.34], .4);
  }

  function reset() {
    idle = 0;
    garden.reset();
    for (const action of [clock, retell, bob, hop, greet, flop, storyTap]) action.reset();
    toba.resetFace();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'fishing'), ...FISHING_POSE, renderScene: scene, intro: FISHING_INTRO }).complete({
    tapTargets: [
      { id: 'float', object: float, hit: floatHit, ...storyTap },
      { id: 'golden-fish', object: basket, hit: basketHit, onTap() { flop.start(); sound('magic'); } },
      { id: 'frog-stone', object: rock, hit: createHitBox(THREE, rock, { radius: .47, y: .12 }), onTap() { if (!hop.active) hop.start(); sound('frog'); } },
      { ...toba, onTap() { if (!greet.active) greet.start(); sound('greet'); } },
      ...garden.targets,
    ].map(toTapTarget),
    music: MUSIC.fishing, update, reset,
  });
}

const clamp01 = value => Math.max(0, Math.min(1, value));
const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
