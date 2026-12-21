import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { createStorySound, music } from './audio.js';
import { wukongPose } from './camera.js';
import { CAVE_LAYOUT, caveGround, createWaterCurtainCave } from './cave.js';
import { createHero } from './characters.js';
import { createMagicPuff, leapArc } from './magic.js';
import { createMonkey, createMonkeyGroup } from './monkeys.js';
import { addCaveDecor, CAVE_DECOR_LAYOUT } from './decor.js';
import { metadata } from './metadata.js';

// Scene 2, "King of the Monkeys": inside the Water Curtain Cave. Daylight shines
// through the waterfall over the cave's mouth. Wukong (still wild: no clothes yet)
// leaps in through the falling water onto the stone bridge, looks round the cave in
// wonder, turns and calls the others; the monkeys hop in through the curtain one
// after another, and Wukong jumps up onto the stone throne, where they crown him with
// flowers and cheer.
const C = CAVE_LAYOUT;
export const CAVE_SCENE_LAYOUT = Object.freeze({
  behind: [.9, -12.6], bridge: [1.8, -8.4], bridgeTop: .45, front: [0, -1.6], seat: [0, -3.3], seatHeight: 1.4,
  gate: [0, -10.2],
  monkeys: [
    { id: 'monkeys-feast', x: -4.6, z: -1.2, yaw: .6, members: [{ dx: -1.2, dz: .6, yaw: 1, activity: 'eat' }, { dx: .9, dz: .9, yaw: -.8, activity: 'eat' }, { dx: 0, dz: -1.3, yaw: 3.1, activity: 'clap' }] },
    { id: 'monkeys-tidy', x: 2.6, z: 3.6, yaw: -.4, members: [{ dx: 0, dz: 0, activity: 'sweep' }, { dx: .9, dz: .3, yaw: -.6, activity: 'juggle' }] },
    { id: 'monkeys-band', x: 4.6, z: 2.6, yaw: -1, members: [{ dx: .2, dz: .4, yaw: -.6, activity: 'drum' }, { dx: -.5, dz: -.4, activity: 'clap' }] },
    { id: 'monkeys-elders', x: -3.6, z: 3.8, yaw: .3, members: [{ dx: -.7, dz: .9, yaw: .8, activity: 'scratch' }, { dx: .8, dz: .9, yaw: -.6, activity: 'sit' }, { dx: 0, dz: -1.2, yaw: 3, activity: 'groom' }] },
  ],
});
const L = CAVE_SCENE_LAYOUT;
// The banner poles and braziers of the decor stand inside the cameras' reach.
export const caveSceneGround = (x, z) => {
  let h = caveGround(x, z);
  if (CAVE_DECOR_LAYOUT.banners.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < .6)) h = Math.max(h, 3.5);
  if (CAVE_DECOR_LAYOUT.braziers.some(([bx, bz]) => Math.hypot(x - bx, z - bz) < .5)) h = Math.max(h, 1.3);
  return h;
};
export const CAVE_STEPS = Object.freeze({ leap: [2.2, 3.4], wonder: [3.6, 6.2], call: [6.2, 7.8], monkeys: [7.2, 10.4], walk: [8.6, 10.4], hop: [10.4, 11.2], crown: [11.2, 12.4], cheer: [11.4, 12.8], settle: 13.4 });
const S = CAVE_STEPS;
export const CAVE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Inside the cave, facing the shining curtain of water.
    { t: 0, look: [0, 3.2, -11], angle: .5, distance: 6.2, height: -.7 },
    // He bursts through it onto the stone bridge…
    { t: 2.6, look: [1.8, 1.5, -8.4], angle: .3, distance: 4.6, height: .5 },
    { t: 4.6, look: [1.8, 1.9, -8.4], angle: .9, distance: 3.2, height: .2 },
    // …and looks round the cave in wonder.
    { t: 5.6, look: [1, 1.6, -5], angle: 1.3, distance: 5, height: 2.2 },
    { t: 6.8, look: [-3, 1.5, -2], angle: -.5, distance: 6, height: 2.8 },
    // The monkeys hop in through the curtain.
    { t: 8.6, look: [1, 1.1, -8.6], angle: .45, distance: 6, height: 2 },
    // Up onto the stone throne, crowned with flowers.
    { t: 10.6, look: [0, 2, -3.6], angle: .1, distance: 5.2, height: 1 },
    { t: 12, look: [0, 2.7, -3.3], angle: .05, distance: 3.4, height: .2 },
  ],
});
// Wukong's story tap: the monkeys cheer their king again, and his crown sparkles.
export const CROWN = Object.freeze({ cheer: [.3, 2.8], end: 3.8 });
export const CROWN_CINEMATIC = Object.freeze({
  duration: 4.4, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [0, 2.8, -3.3], angle: .2, distance: 3.6, height: .2 },
    { t: 3.2, look: [0, 2.7, -3.3], angle: -.15, distance: 4.4, height: .6 },
  ],
});

// The camera orbits round Wukong on his throne, close, so the hanging lanterns stay out of
// the way; it never goes behind the throne, where the cave wall and the water curtain stand.
export const CAVE_POSE = wukongPose([L.seat[0], L.seatHeight + 1, L.seat[1]], { distance: 5, height: 2.2, turnRange: [-120, 120] });

export function createCaveScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'cave'), ...CAVE_POSE, renderScene: scene, intro: CAVE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0x4a5a5a, fog: [16, 42], fogColor: 0x5a6a66,
    hemisphere: [0xfff0d8, 0x5a5048, 1.9],
    sun: { color: 0xfff4dc, intensity: 1.7, position: [2, 14, -6] },
  });
  // Warm light from the lanterns and the skylight above.
  const glow = new THREE.PointLight(0xffb070, 18, 18, 1.6);
  glow.position.set(0, 4.5, 1);
  scene.add(glow);
  const sound = createStorySound(audio);
  const set = createWaterCurtainCave(THREE, scene, kit, { sound });
  const decor = addCaveDecor(THREE, scene, kit, CAVE_LAYOUT, { createMonkey });
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: L.seat[0], z: L.seat[1], yaw: 0, look: 'wild', sound });
  // The crown of flowers the monkeys give him.
  const crown = addGroup(THREE, wukong.head, 'Flower crown', 0, .3, 0);
  const petals = [0xf3a9bd, 0xf6d24a, 0xffffff, 0xf08a5a];
  crown.add(new THREE.Mesh(new THREE.TorusGeometry(.36, .05, 5, 16).rotateX(Math.PI / 2), kit.matte(0x5f9a3a)));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const flower = new THREE.Mesh(kit.round, kit.matte(petals[i % 4]));
    flower.position.set(Math.sin(a) * .36, .04, Math.cos(a) * .36);
    flower.scale.setScalar(.09);
    crown.add(flower);
  }
  const groups = L.monkeys.map(g => createMonkeyGroup(THREE, scene, kit, { ...g, sound, name: 'Monkeys' }));
  // A monkey swinging on the vine (tap: a bigger swing and a whoop).
  const swinger = createMonkey(THREE, kit, set.vine, { x: 0, z: 0, yaw: 0, activity: 'wave', fur: 0xb97c3e, name: 'Swinging monkey' });
  swinger.object.position.y = -5.6;
  let swing = 0;
  const swingTap = createTapReaction({ duration: 2.4, apply(p) { swing = pulse(p); }, rest() { swing = 0; } });
  const vineTarget = { id: 'swinging-monkey', object: set.vine, hit: createHitBox(THREE, swinger.object, { y: .4, radius: .7 }), onTap() { swingTap.trigger(); sound('chatter'); } };
  const puff = createMagicPuff(THREE, scene, { count: 30 });
  const sparkles = createSparkles(THREE, scene, { count: 36, name: 'Crown sparkles' });

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !wukong.busy, onSettle() { resetTravel(wukong.travel); wukong.object.position.y = L.seatHeight; } });
  const cheer = createActionClock(CROWN.end);
  const storyTap = createStoryTap({ plan: CROWN_CINEMATIC,
    ready: () => clock.settled && !cheer.active && !wukong.busy,
    playing: () => cheer.active,
    start() { cheer.start(); sound('crown'); },
    react() { wukong.onTap(); } });
  const point = { x: 0, y: 0, z: 0 };
  let heading = 0, clockTime = 0;

  function update(dt) {
    clockTime += dt;
    const t = clock.update(dt), settled = clock.settled, c = cheer.update(dt);
    if (!settled) {
      if (clock.passed(S.leap[0])) sound('leap');
      if (clock.passed(S.leap[1] - .2)) {
        point.x = L.bridge[0]; point.y = 1; point.z = L.bridge[1] - 1.2;
        puff.emit(point, { amount: 12, size: .4, spread: 1.2, tint: 0xe8f6ff });
      }
      if (clock.passed(S.call[0] + .3)) sound('echo');
      if (clock.passed(S.monkeys[0])) sound('chatter');
      if (clock.passed(S.crown[0])) { sound('crown'); sound('cheer'); }
    }
    // Wukong's path: through the curtain to the bridge, a look round, a call back to
    // the curtain, a walk to the throne, a hop up onto its seat.
    if (!settled) {
      wukong.object.visible = t >= S.leap[0];
      let x, z, y = 0, face = 0, walking = 0;
      if (t < S.leap[1]) {
        const k = Math.max(0, span(t, S.leap)), u = smooth(k);
        x = L.behind[0] + (L.bridge[0] - L.behind[0]) * u; z = L.behind[1] + (L.bridge[1] - L.behind[1]) * u;
        y = L.bridgeTop * u + leapArc(k, 1.2); face = 0;
      } else if (t < S.walk[0]) {
        x = L.bridge[0]; z = L.bridge[1]; y = L.bridgeTop;
        face = t > S.call[0] && t < S.call[1] ? Math.PI : 0;
      } else if (t < S.hop[0]) {
        const u = smooth(span(t, S.walk));
        x = L.bridge[0] + (L.front[0] - L.bridge[0]) * u; z = L.bridge[1] + (L.front[1] - L.bridge[1]) * u;
        y = L.bridgeTop * (1 - smooth(span(t, [S.walk[0], S.walk[0] + .6])));
        face = Math.atan2(L.front[0] - L.bridge[0], L.front[1] - L.bridge[1]); walking = 1;
      } else {
        const k = Math.min(1, span(t, S.hop)), u = smooth(k);
        x = L.front[0] + (L.seat[0] - L.front[0]) * u; z = L.front[1] + (L.seat[1] - L.front[1]) * u;
        y = L.seatHeight * u + leapArc(k, .8); face = k < .5 ? Math.PI : 0; // up backwards, then he turns to his people
      }
      heading = turnToward(heading, face, dt, 3);
      Object.assign(wukong.travel, {
        weight: 1, x, z, yaw: heading,
        walk: walking * hold(t, [S.walk[0], S.walk[1] - .2], .3),
        look: .8 * Math.sin((t - S.wonder[0]) * 1.4) * hold(t, S.wonder, .6),
        lookUp: .45 * hold(t, [S.wonder[0], S.wonder[0] + 1.4], .5),
        wave: hold(t, S.call, .7),
        cheer: hold(t, S.cheer, .7),
      });
      wukong.object.position.y = y;
      wukong.expression = t > S.wonder[0] && t < S.wonder[1] ? 'surprised' : 'smile';
    } else {
      wukong.object.visible = true;
      wukong.travel.cheer = c < 0 ? 0 : hold(c, CROWN.cheer, .7);
    }
    // The crown appears when they crown him, and sparkles on his story tap.
    const crowned = settled ? 1 : smooth(span(t, S.crown));
    crown.visible = crowned > .01;
    crown.scale.setScalar(Math.max(.01, crowned * (1 + .15 * (c < 0 ? 0 : pulse(c / CROWN.end)))));
    if (clock.passed(S.crown[0] + .4) || cheer.passed(.4)) {
      point.x = L.seat[0]; point.y = L.seatHeight + 2; point.z = L.seat[1];
      sparkles.emit(point, { amount: 16, spread: 1.2, tint: 0xffd23a });
    }
    wukong.update(dt);
    // The monkeys hop in through the curtain one group after another, to their places.
    groups.forEach((group, i) => {
      const g = L.monkeys[i], start = S.monkeys[0] + i * .7, k = settled ? 1 : smooth(span(t, [start, start + 2.2]));
      group.object.visible = settled || t > start;
      group.object.position.set(L.gate[0] + (g.x - L.gate[0]) * k, 0, L.gate[1] + (g.z - L.gate[1]) * k);
      const walking = settled ? 0 : hold(t, [start, start + 2], .3);
      const cheering = settled ? (c < 0 ? 0 : hold(c, CROWN.cheer, .7)) : hold(t, S.cheer, .7);
      group.update(dt, { walk: walking, cheer: cheering });
    });
    swingTap.update(dt);
    set.vine.rotation.x = .35 * swing * Math.sin(clockTime * 2.4);
    swinger.update(dt);
    set.update(dt);
    decor.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, cheer, storyTap, swingTap]) action.reset();
    heading = 0; clockTime = 0; swing = 0;
    wukong.reset();
    wukong.object.position.y = L.seatHeight;
    for (const thing of [set, decor, swinger, ...groups]) thing.reset();
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  const curtainHit = createHitBox(THREE, set.curtain.object, { y: C.curtain.top * .45, radius: 2.4, name: 'Curtain hit area' });
  curtainHit.position.z = .5;
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...wukong, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      ...groups, vineTarget,
      { id: 'water-curtain', object: set.curtain.object, hit: curtainHit, onTap() {
        sound('splash');
        point.x = C.curtain.x; point.y = 1; point.z = C.curtain.z + .8;
        puff.emit(point, { amount: 12, size: .45, spread: 2.4, tint: 0xe8f6ff });
      } },
      set.targets.fruit, set.targets.drum, set.targets.tablet, set.targets.crystals,
    ].map(toTapTarget),
  });
}
