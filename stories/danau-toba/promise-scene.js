import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { createValleyCharacter } from './characters.js';
import { metadata } from './metadata.js';
import { createRiverGarden } from './river-garden.js';
import { createValley, riverCenter, riverLevel, valley, valleyGround } from './valley.js';

const settle = 13.4;
export const POSE = { position: [4.3, 3.05, 5.9], target: [.21, .92, .42] };
export const INTRO = {
  duration: settle, absolute: true,
  keys: [
    { t: 0, look: [-2.7, 2.45, -5.4], angle: .57, distance: 11.6, height: 4.25 },
    { t: 3.1, look: [.81, .73, .57], angle: .68, distance: 5.25, height: 1.48 },
    { t: 5.45, look: [.9, .83, .6], angle: .80, distance: 4.42, height: 1.37 },
    { t: 8.3, look: [.06, 1.03, .48], angle: .60, distance: 4.55, height: 1.47 },
    { t: 11.1, look: [.02, 1.05, .45], angle: .54, distance: 4.86, height: 1.52 },
  ],
};
export const REPLAY = {
  duration: 8.25, fromPose: true, absolute: true,
  keys: [
    { t: 1.35, look: [1.22, .65, .67], angle: .75, distance: 4.4, height: 1.48 },
    { t: 3.55, look: [.12, .91, .48], angle: .57, distance: 4.48, height: 1.46 },
    { t: 6.45, look: [.02, 1.06, .43], angle: .51, distance: 4.82, height: 1.47 },
  ],
};

export function createPromiseScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, round, facet, box, matte } = kit;
  const sound = createStorySound(audio);
  const { sun } = createValley(THREE, scene, kit);
  sun.color.setHex(0xffd6a3);
  sun.intensity = 2.12;
  const garden = createRiverGarden(THREE, scene, kit, sound, reducedMotion);
  const [bankX, bankZ] = valley.bank;
  const toba = createValleyCharacter(THREE, scene, kit, { id: 'toba', x: bankX - .69, z: bankZ, yaw: 1.08 });
  const woman = createValleyCharacter(THREE, scene, kit, { id: 'woman', x: .24, z: -.48, yaw: -.68 });
  const floatX = 1.77, floatZ = .88;
  const float = addGroup(THREE, scene, 'Fishing float', floatX, riverLevel + .04, floatZ);
  mesh(round, matte(0xc84b43), 0, .1, 0, .101, .086, .101, float);
  mesh(round, matte(0xffe5af), 0, .036, 0, .114, .071, .114, float);
  const floatHit = createHitBox(THREE, float, { radius: .43, y: .04 });
  const fish = addGroup(THREE, scene, 'Golden fish');
  const gold = matte(0xffbd45), fin = matte(0xf38e36);
  mesh(round, gold, 0, 0, 0, .44, .244, .18, fish);
  mesh(facet, matte(0xffdf75), .08, -.103, 0, .31, .13, .152, fish);
  mesh(facet, fin, -.46, .07, 0, .21, .25, .068, fish).rotation.z = -.23;
  mesh(facet, fin, -.08, .18, 0, .22, .155, .06, fish);
  for (const side of [-1, 1]) {
    mesh(round, matte(0x443630), .244, .071, side * .144, .049, .045, .029, fish);
    mesh(facet, fin, -.09, -.05, side * .159, .15, .069, .049, fish).rotation.z = -.34;
  }
  const rod = addGroup(THREE, scene, 'Bamboo fishing rod');
  const rodMesh = mesh(box, matte(0xb4a460), 0, .92, 0, .034, 1.84, .034, rod);
  rodMesh.rotation.z = -.27;
  const linePoints = new Float32Array(6);
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.BufferAttribute(linePoints, 3));
  const line = new THREE.Line(lineGeometry, new THREE.LineBasicMaterial({ color: 0x6c6555 }));
  line.frustumCulled = false;
  scene.add(line);
  const handPoint = new THREE.Vector3(), lineEnd = new THREE.Vector3();
  const tip = new THREE.Vector3(Math.sin(.27) * .92, .92 + Math.cos(.27) * .92, 0);

  const ripple = mesh(new THREE.TorusGeometry(1, .026, 5, 25), matte(0xa9d8c6), floatX, riverLevel + .016, floatZ, .13, .13, .13);
  ripple.name = 'Fishing ripple';
  ripple.rotation.x = Math.PI / 2;
  const sparks = Array.from({ length: 13 }, (_, i) => {
    const glint = mesh(facet, i % 2 ? gold : matte(0xffedab), 0, 0, 0, .06, .06, .06);
    glint.name = 'Magic glint';
    return glint;
  });
  const droplets = Array.from({ length: 8 }, () => {
    const drop = mesh(round, matte(0xb8ebe4), 0, 0, 0, .05, .076, .05);
    drop.name = 'Splash droplet';
    return drop;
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

  const clock = createStoryClock({ settle, reducedMotion });
  const retell = createActionClock(REPLAY.duration);
  const bob = createActionClock(2.2), hop = createActionClock(2.2);
  const greet = createActionClock(2.2), reply = createActionClock(2.2);
  const storyTap = createStoryTap({
    plan: REPLAY,
    ready: () => clock.settled && !retell.active,
    playing: () => retell.active,
    start() { bob.reset(); retell.start(); },
    react() { if (clock.settled && !retell.active) { bob.start(); sound('splash'); } },
  });

  function update(dt) {
    garden.update(dt);
    const openingTime = clock.update(dt);
    const replayTime = retell.update(dt);
    const playing = !clock.settled || replayTime >= 0 && retell.active;
    const time = clock.settled ? replayTime + 3 : openingTime;
    if (!reducedMotion()) {
      if (clock.passed(3.9) || retell.passed(.9)) sound('splash');
      if (clock.passed(6.62) || retell.passed(3.62)) sound('magic');
      if (clock.passed(8.65) || retell.passed(5.65)) sound('promise');
    }
    const bobTime = bob.update(dt), frogTime = hop.update(dt);
    const catchProgress = activeProgress(time, [3.86, 6.48]);
    const fishHop = activeProgress(bobTime, [.05, 1.45]);
    const reveal = smooth(span(time, [6.58, 7.44]));
    fish.visible = playing ? time >= 3.86 && time < 6.98 : fishHop > 0 && fishHop < 1;
    woman.object.visible = !playing || time >= 6.75;
    woman.object.scale.setScalar(playing && woman.object.visible ? .53 + .47 * reveal : 1);
    const fishTravel = playing ? smooth(catchProgress) : 0;
    fish.position.set(floatX + (.24 - floatX) * fishTravel, riverLevel + (playing ? 1.16 * Math.sin(Math.PI * catchProgress) + .62 * fishTravel : .92 * Math.sin(Math.PI * fishHop)), floatZ + (-.48 - floatZ) * fishTravel);
    fish.rotation.set(0, playing ? 2.21 : 2.21 + .36 * Math.sin(fishHop * Math.PI), .43 * Math.sin((playing ? catchProgress : fishHop) * Math.PI * 2));
    const fishing = playing ? hold(time, [clock.settled ? 3 : -.7, 5.8], .8) : .29 * pulse(bobTime, 2.2);
    const promise = playing ? hold(time, [8.27, 10.17], .72) : 0;
    toba.pose(openingTime, { fishing, lift: playing ? hold(time, [3.9, 5.16], .65) : 0,
      promise, surprise: .57 * pulse(bobTime, 2.2), wave: pulse(greet.update(dt), 2.2) });
    woman.pose(openingTime, { promise, wave: pulse(reply.update(dt), 2.2) });
    toba.object.updateMatrixWorld(true);
    toba.hand.getWorldPosition(handPoint);
    rod.position.copy(handPoint);
    rod.rotation.set(.06, .10, -.56 - .66 * fishing);
    rod.visible = line.visible = playing && time < 6.56;
    if (rod.visible) {
      rod.updateMatrixWorld(true);
      const end = rod.localToWorld(lineEnd.copy(tip));
      linePoints.set([end.x, end.y, end.z, floatX, float.position.y + .09, floatZ]);
      lineGeometry.attributes.position.needsUpdate = true;
    }

    const splash = playing ? time - 3.89 : bobTime;
    const ripplePhase = splash >= 0 && splash < 1.22 ? splash / 1.22 : 0;
    ripple.visible = ripplePhase > 0;
    ripple.scale.setScalar(.14 + ripplePhase * .62);
    float.position.y = riverLevel + .038 + .024 * Math.sin(openingTime * 3) - .075 * Math.sin(ripplePhase * Math.PI);
    droplets.forEach((drop, i) => {
      const step = activeProgress(splash, [0, .73]);
      drop.visible = step > 0 && step < 1;
      const distance = step * (.42 + (i % 3) * .16);
      const angle = i * Math.PI / 4;
      drop.position.set(floatX + distance * Math.cos(angle), riverLevel + Math.sin(step * Math.PI) * (.34 + (i % 3) * .19), floatZ + distance * Math.sin(angle));
    });
    sparks.forEach((glint, i) => {
      const step = activeProgress(time - i * .018, [6.37, 7.83]);
      glint.visible = playing && step > 0 && step < 1;
      const angle = i * 2.4 + step * 4.2, radius = .17 + Math.sin(step * Math.PI) * .65;
      glint.position.set(.24 + Math.cos(angle) * radius, .42 + (i % 6) * .24 + step * .43, -.48 + Math.sin(angle) * radius);
      glint.scale.setScalar(.08 * Math.sin(step * Math.PI));
    });
    const jump = activeProgress(frogTime, [0, .88]);
    const back = activeProgress(frogTime, [1.37, 2.2]);
    const onLeaf = smooth(jump) - smooth(back);
    const frogHeight = .18 - .16 * onLeaf + .42 * (Math.sin(jump * Math.PI) + Math.sin(back * Math.PI));
    frog.position.set(1.03 + .92 * onLeaf, frogHeight, 2.21);
    leaf.rotation.z = .35 * hold(frogTime, [.54, 1.34], .4);
  }

  function reset() {
    garden.reset();
    for (const action of [clock, retell, bob, hop, greet, reply, storyTap]) action.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return createStoryScene({ ...metadata.scenes[0], ...POSE, renderScene: scene, intro: INTRO }).complete({
    tapTargets: [
      { id: 'float', object: float, hit: floatHit, ...storyTap },
      { id: 'frog-stone', object: rock, hit: createHitBox(THREE, rock, { radius: .47, y: .12 }),
        onTap() { if (!hop.active) hop.start(); sound('frog'); } },
      { ...toba, onTap() { if (!greet.active) greet.start(); sound('greet'); } },
      { ...woman, onTap() { if (!reply.active) reply.start(); sound('greet'); } },
      ...garden.targets,
    ].map(toTapTarget),
    music, update, reset,
  });
}

const activeProgress = (time, range) => Math.max(0, Math.min(1, span(time, range)));
const pulse = (time, duration) => time < 0 ? 0 : Math.sin(Math.PI * time / duration) ** 2;
export { valleyGround as promiseGround };
