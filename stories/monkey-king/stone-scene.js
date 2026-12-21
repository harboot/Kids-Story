import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound, music } from './audio.js';
import { wukongPose } from './camera.js';
import { createHero } from './characters.js';
import { createCrane, createDeer } from './critters.js';
import { addMountainDecor } from './decor.js';
import { createMagicPuff, leapArc } from './magic.js';
import { createMonkeyGroup } from './monkeys.js';
import { createFlowerFruitMountain, createRainbow, MOUNTAIN_LAYOUT, mountainGround, waterfallTarget } from './mountain.js';
import { metadata } from './metadata.js';
import { addMonkeySky } from './sky.js';
import { createMagicStone, STONE_HEIGHT } from './stone.js';

// Scene 1, "Born from a Stone": the top of Flower Fruit Mountain on a bright morning.
// The magic stone on its ledge glows in the first sunlight, golden cracks spread over
// it, and it opens like an egg: out comes a little stone monkey (Wukong, wild: no
// clothes yet). He blinks, stretches, his eyes flash gold, and he leaps down to the
// meadow while the monkeys of the mountain come out of the trees to meet him.
export const STONE_LAYOUT = Object.freeze({
  stone: [0, -.6], ledge: .45, wukong: [.5, 2.3, 0],
  crane: [-5.4, -3.4, .9], deer: [6.3, .6, -1.3],
  monkeys: [
    { id: 'monkeys-peach', x: 2.8, z: 2, yaw: -.7, from: [5.6, 4.8], members: [{ dx: -.6, dz: 0, activity: 'eat' }, { dx: .6, dz: .2, yaw: -.4, activity: 'clap' }] },
    { id: 'monkeys-grooming', x: -2.9, z: 1.6, yaw: .7, from: [-5.6, 4.2], members: [{ dx: -.5, dz: 0, activity: 'groom' }, { dx: .65, dz: .15, yaw: -.6, activity: 'sit' }] },
    { id: 'monkeys-playing', x: 4.3, z: -1.9, yaw: -1.2, from: [7.6, -3.6], members: [{ dx: 0, dz: 0, activity: 'hop' }, { dx: .75, dz: .45, activity: 'wave' }, { dx: -.7, dz: .5, activity: 'scratch' }] },
    { id: 'monkeys-riverside', x: -4.6, z: -1.6, yaw: 1.1, from: [-7.4, -4.6], members: [{ dx: 0, dz: 0, activity: 'juggle' }, { dx: .3, dz: .6, yaw: .4, activity: 'eat' }] },
  ],
});
const L = STONE_LAYOUT;
const mountain = mountainGround(MOUNTAIN_LAYOUT);
export const stoneGround = (x, z) => {
  const d = Math.hypot(x - L.stone[0], z - L.stone[1]);
  return Math.max(mountain(x, z), d < 1.5 ? L.ledge + STONE_HEIGHT : d < 2.4 ? L.ledge + .1 : 0);
};
export const STONE_STEPS = Object.freeze({ glow: [0, 3], crack: [2.6, 5], open: [5, 6], rise: [5.8, 7.2], blink: 7.2, stretch: [7.6, 9.2], shine: [8, 9.4], leap: [9.6, 10.8], meet: [9.4, 11.8], settle: 12.6 });
const S = STONE_STEPS;
export const STONE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // From the foot of the great waterfall, to the stone glowing in the sunrise.
    { t: 0, look: [-3.5, 6, -16], angle: .5, distance: 9.5, height: -1.2 },
    { t: 2.6, look: [0, 1.8, -.6], angle: .65, distance: 5.6, height: 1.4 },
    // Close on the cracks, then on the newborn monkey's face.
    { t: 5, look: [0, 1.9, -.6], angle: .15, distance: 3.6, height: .4 },
    { t: 7.4, look: [0, 2.05, -.6], angle: .08, distance: 2.5, height: .1 },
    // He leaps down; the monkeys come out to meet him.
    { t: 9.8, look: [.4, 1.3, 1.4], angle: -.5, distance: 4.8, height: 1 },
    { t: 11.2, look: [0, 1.2, 1], angle: .15, distance: 6.4, height: 1.9 },
  ],
});
// Wukong's story tap: his eyes flash gold again, close up.
export const SHINE = Object.freeze({ shine: [.6, 3.2], end: 4.2 });
export const SHINE_CINEMATIC = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [.5, 1.55, 2.3], angle: .2, distance: 2.6, height: .1 },
    { t: 3.4, look: [.5, 1.7, 2.3], angle: .3, distance: 2.9, height: .3 },
  ],
});

// The camera orbits round Wukong where he lands in the meadow. On either side the mountain
// slopes rise close behind him, so the turn stops there instead of going into the hill.
export const STONE_POSE = wukongPose([L.wukong[0], 1, L.wukong[1]], { turnRange: [-50, 80] });

export function createStoneScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'stone'), ...STONE_POSE, renderScene: scene, intro: STONE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xcfe8f0, fog: [24, 80], fogColor: 0xdcecee,
    hemisphere: [0xfff4dc, 0x6f8a5a, 2.05],
    sun: { color: 0xfff0c8, intensity: 2, position: [8, 10, 6] },
  });
  addMonkeySky(THREE, scene, { top: 0x6fb2e6, horizon: 0xf3e4c8, clouds: 0xfff6ea, sun: { direction: [.6, .35, .5], color: 0xfff2c0, size: 4.5 } });
  const sound = createStorySound(audio);
  const set = createFlowerFruitMountain(THREE, scene, kit);
  const decor = addMountainDecor(THREE, scene, kit, MOUNTAIN_LAYOUT);
  const rainbow = createRainbow(THREE, scene, { x: MOUNTAIN_LAYOUT.pool.x, y: 0, z: MOUNTAIN_LAYOUT.pool.z + .4, radius: 3.2 });
  const stone = createMagicStone(THREE, scene, kit, { x: L.stone[0], z: L.stone[1], ledge: L.ledge, sound });
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2], look: 'wild', sound });
  // Golden light from his eyes (the legend: it shone up to the sky).
  const beams = addGroup(THREE, wukong.head, 'Golden eye beams', 0, .06, .3);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffd23a, fog: false });
  for (const s of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(.03, .16, 6, 6).translate(0, 3, 0), beamMat);
    beam.name = 'Eye beam';
    beam.position.x = s * .11;
    beam.rotation.x = 1.05;
    beams.add(beam);
  }
  beams.visible = false;
  const crane = createCrane(THREE, scene, kit, { x: L.crane[0], z: L.crane[1], yaw: L.crane[2], sound });
  const deer = createDeer(THREE, scene, kit, { x: L.deer[0], z: L.deer[1], yaw: L.deer[2], sound });
  const groups = L.monkeys.map(g => createMonkeyGroup(THREE, scene, kit, { ...g, sound, name: 'Monkeys' }));
  const puff = createMagicPuff(THREE, scene, { count: 24 });
  const sparkles = createSparkles(THREE, scene, { count: 40, name: 'Stone sparkles' });

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !wukong.busy, onSettle() { resetTravel(wukong.travel); wukong.object.position.y = 0; } });
  const shine = createActionClock(SHINE.end);
  const storyTap = createStoryTap({ plan: SHINE_CINEMATIC,
    ready: () => clock.settled && !shine.active && !wukong.busy,
    playing: () => shine.active,
    start() { shine.start(); sound('shine'); },
    react() { wukong.onTap(); } });
  const point = { x: 0, y: 0, z: 0 };
  const burst = (x, y, z, options) => { point.x = x; point.y = y; point.z = z; sparkles.emit(point, options); };

  function update(dt) {
    const t = clock.update(dt), settled = clock.settled;
    const e = shine.update(dt);
    // The stone: glow, cracks, open (it stays open once he is born).
    const open = settled ? 1 : smooth(span(t, S.open));
    stone.pose({ glow: settled ? .15 : Math.max(smooth(span(t, S.glow)) * (1 - .8 * open), .15 * open), crack: settled ? 1 : smooth(span(t, S.crack)), open });
    if (!settled) {
      if (clock.passed(.3)) sound('morning');
      if (clock.passed(S.crack[0])) sound('crack');
      if (clock.passed(S.open[0])) {
        sound('pop');
        point.x = L.stone[0]; point.y = L.ledge + 1.6; point.z = L.stone[1];
        puff.emit(point, { amount: 16, size: .5, spread: 1.4 });
        burst(L.stone[0], L.ledge + 1.8, L.stone[1], { amount: 18, spread: 1.6, tint: 0xffd23a });
      }
      if (clock.passed(S.shine[0])) sound('shine');
      if (clock.passed(S.meet[0])) sound('chatter');
    }
    // Wukong: hidden inside the stone, rises from a crouch, stretches, leaps down.
    const born = settled || t >= S.open[0] + .2;
    wukong.object.visible = born;
    if (!settled) {
      const leap = span(t, S.leap), u = smooth(leap);
      const [sx, sz] = L.stone, [hx, hz] = L.wukong;
      Object.assign(wukong.travel, {
        weight: 1, x: sx + (hx - sx) * u, z: sz + (hz - sz) * u, yaw: 0,
        crouch: 1 - smooth(span(t, S.rise)), cheer: hold(t, S.stretch, .7), lookUp: .6 * hold(t, S.shine, .5),
      });
      wukong.object.position.y = L.ledge * (1 - u) + (leap > 0 && leap < 1 ? leapArc(leap, 1.1) : 0);
      wukong.expression = t < S.blink ? 'sleepy' : 'smile';
    }
    // The golden eye beams (opening, and his story tap).
    const beam = Math.max(settled ? 0 : hold(t, S.shine, .35), e < 0 ? 0 : hold(e, SHINE.shine, .35));
    beams.visible = beam > .02;
    beams.scale.set(1, Math.max(.01, beam), 1);
    if (shine.passed(SHINE.shine[0])) burst(L.wukong[0], 2, L.wukong[1], { amount: 12, spread: 1, tint: 0xffd23a });
    wukong.travel.lookUp = settled ? .6 * (e < 0 ? 0 : hold(e, SHINE.shine, .5)) : wukong.travel.lookUp;
    wukong.update(dt);
    // The monkeys come out of the trees to meet him, then go on with their day.
    const meet = settled ? 1 : smooth(span(t, S.meet));
    groups.forEach((group, i) => {
      const g = L.monkeys[i];
      group.object.position.set(g.from[0] + (g.x - g.from[0]) * meet, 0, g.from[1] + (g.z - g.from[1]) * meet);
      group.object.visible = settled || t > S.meet[0] - .2;
      group.update(dt, { walk: settled ? 0 : hold(t, [S.meet[0], S.meet[1] - .3], .4), look: 0 });
    });
    crane.update(dt);
    deer.update(dt);
    rainbow.update(dt);
    stone.update(dt);
    set.update(dt);
    decor.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, shine, storyTap]) action.reset();
    wukong.reset();
    wukong.object.position.y = 0;
    for (const thing of [stone, crane, deer, rainbow, set, decor, ...groups]) thing.reset();
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  const fall = set.waterfall;
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...wukong, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...stone, onTap() { stone.onTap(); burst(L.stone[0], L.ledge + 1.4, L.stone[1], { amount: 10, spread: 1.4, tint: 0xffd23a }); } },
      ...groups, crane, deer,
      waterfallTarget(THREE, fall, () => {
        rainbow.trigger(); sound('splash');
        point.x = MOUNTAIN_LAYOUT.pool.x; point.y = .4; point.z = MOUNTAIN_LAYOUT.pool.z + .6;
        puff.emit(point, { amount: 10, size: .4, spread: 1.6, tint: 0xffffff });
      }),
      ...set.peaches.map((tree, i) => ({ id: `peach-tree-${i + 1}`, object: tree.object, hit: tree.hit, onTap() { tree.onTap(); sound('peach'); } })),
    ].map(toTapTarget),
  });
}
