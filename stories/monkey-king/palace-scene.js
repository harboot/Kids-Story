import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound, music } from './audio.js';
import { wukongPose } from './camera.js';
import { createHero } from './characters.js';
import { createGoldenStaff, createMagicPuff } from './magic.js';
import { metadata } from './metadata.js';
import { PALACE_LAYOUT, createSeaPalace, palaceGround } from './seapalace.js';
import { createCrab, createDragonKing, createShrimpGuard } from './sea-people.js';
import { addMonkeySky } from './sky.js';

// Scene 4, "The Golden Staff": the Dragon King's palace under the sea. Wukong dives down
// in a stream of bubbles and the Dragon King welcomes him; the shrimp guards bring
// weapons, but Wukong shakes his head (too light!). Then the great iron pillar in the
// hall begins to glow: Wukong takes hold of it and it shrinks into a staff, he twirls it
// and makes it as tiny as a needle, and the Dragon King's jaw drops. Taps: Wukong
// twirls his staff; the staff (story tap) grows as tall as a tower, shrinks to a needle
// and comes back.
export const PALACE_SCENE_LAYOUT = Object.freeze({
  dive: [2.6, 5.4], meet: [1, -1.6], wukong: [1.8, -2.6, .3], pillar: PALACE_LAYOUT.pillar,
  king: [-1.4, -4.6, .5],
  shrimps: [{ id: 'shrimp-guard-1', x: -3.6, z: -1.6, yaw: 1.3, weapon: 'sword' }, { id: 'shrimp-guard-2', x: 4.4, z: -1.2, yaw: -1.3, weapon: 'halberd' }],
  crabs: [{ id: 'crab-guard-1', x: -5.4, z: 2.8, yaw: .8 }, { id: 'crab-guard-2', x: 5.8, z: 2.6, yaw: -.8, color: 0xe8703a }],
});
const L = PALACE_SCENE_LAYOUT;
export const palaceSceneGround = palaceGround;
export const PALACE_STEPS = Object.freeze({ dive: [0, 2.6], walk: [2.8, 4.4], welcome: [3.6, 5.4], bow: [4.6, 5.6],
  offer1: [5.6, 7.1], shake1: [6.3, 7.1], offer2: [7.1, 8.6], shake2: [7.8, 8.6], glow: [8.4, 9.6], toPillar: [8.8, 9.5],
  shrink: [9.5, 10.8], twirl: [10.9, 12], needle: 12, gape: [12.2, 13.4], back: 13, settle: 13.8 });
const S = PALACE_STEPS;
export const PALACE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Wukong comes down through the water in a stream of bubbles.
    { t: 0, look: [2.6, 4.6, 5.4], angle: .3, distance: 6, height: .6 },
    { t: 2.4, look: [2.2, 1.2, 3], angle: .6, distance: 5, height: .6 },
    // The Dragon King welcomes him; the shrimp guards bring their weapons.
    { t: 4.2, look: [-.2, 1.4, -2.8], angle: 1.2, distance: 5.4, height: .5 },
    { t: 6.2, look: [-1.4, 1.2, -1.6], angle: -.5, distance: 5.2, height: .6 },
    { t: 7.8, look: [2.8, 1.2, -1.6], angle: .7, distance: 5, height: .6 },
    // The iron pillar glows (looking up), shrinks in his hands, he twirls it.
    { t: 9.2, look: [1.8, 3.4, -3.4], angle: .3, distance: 7, height: -.6 },
    { t: 11, look: [1.8, 1.4, -2.8], angle: .25, distance: 3.8, height: .3 },
    // A needle! The Dragon King's jaw drops.
    { t: 12.6, look: [.2, 1.5, -3.4], angle: .25, distance: 5.6, height: .5 },
  ],
});
// The staff's story tap: it grows as tall as a tower, shrinks to a needle, comes back.
export const GROW = Object.freeze({ hold: [.2, 4.9], up: .4, needle: 2.8, back: 4, end: 5.6, tall: 5 });
export const GROW_CINEMATIC = Object.freeze({
  duration: 6, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [1.8, 3.4, -2.6], angle: .3, distance: 7.4, height: -.4 },
    { t: 2.4, look: [1.8, 4.6, -2.6], angle: .45, distance: 8.6, height: -.6 },
    { t: 4, look: [1.8, 1.6, -2.6], angle: .2, distance: 3.6, height: .3 },
  ],
});
// Wukong's tap: a calm baton twirl of the staff.
export const TWIRL = Object.freeze({ spin: [.05, 1.8], end: 2.4 });

// The camera orbits round Wukong in the throne hall, almost all the way; the rocks on one
// side stop the turn there.
export const PALACE_POSE = wukongPose([L.wukong[0], 1, L.wukong[1]], { turnRange: [-140, 175] });

export function createPalaceScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'palace'), ...PALACE_POSE, renderScene: scene, intro: PALACE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0x2a6a8e, fog: [14, 52], fogColor: 0x2f7896,
    hemisphere: [0xcff4ff, 0x3a6a6a, 2.2],
    sun: { color: 0xe0f6ff, intensity: 1.7, position: [2, 14, 5] },
  });
  addMonkeySky(THREE, scene, { top: 0x6ac0e0, horizon: 0x2a6a8e, below: 0x1f5070, clouds: 0x8fd8f0 });
  const sound = createStorySound(audio);
  const puff = createMagicPuff(THREE, scene, { count: 36 });
  const sparkles = createSparkles(THREE, scene, { count: 44, name: 'Staff sparkles' });
  const set = createSeaPalace(THREE, scene, kit, { puff });
  const king = createDragonKing(THREE, scene, kit, { x: L.king[0], z: L.king[1], yaw: L.king[2], sound });
  const shrimps = L.shrimps.map(g => createShrimpGuard(THREE, scene, kit, { ...g, sound }));
  const crabs = L.crabs.map(g => createCrab(THREE, scene, kit, { ...g, sound }));
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2], sound });
  const staff = wukong.props.staff;
  // The great iron pillar in the middle of the hall (the same staff, very tall), with a glow ring.
  const pillarSpot = addGroup(THREE, scene, 'Iron pillar', L.pillar[0], 0, L.pillar[1]);
  const pillar = createGoldenStaff(THREE, pillarSpot, { length: 1.7, name: 'Pillar staff' });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe07a });
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(.6, .06, 5, 18).rotateX(Math.PI / 2), ringMat);
  glowRing.name = 'Pillar glow';
  pillarSpot.add(glowRing);
  const staffHit = createHitBox(THREE, staff.object, { y: 0, radius: .45, name: 'Staff hit area' });

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !wukong.busy,
    onSettle() { resetTravel(wukong.travel); wukong.object.position.y = 0; } });
  const point = { x: 0, y: 0, z: 0 };
  const burst = (x, y, z, options) => { point.x = x; point.y = y; point.z = z; sparkles.emit(point, options); };
  const grow = createActionClock(GROW.end, { onEnd() { staff.grow(1); } });
  const storyTap = createStoryTap({ plan: GROW_CINEMATIC,
    ready: () => clock.settled && !grow.active && !twirl.active && !wukong.busy,
    playing: () => grow.active,
    start() { grow.start(); },
    react() { wukong.onTap(); } });
  const twirl = createActionClock(TWIRL.end, { onEnd() { staff.twirl(0); } });
  let yaw = 0;
  const shrimpHome = L.shrimps.map(g => [g.x, g.z]);

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    const t = clock.update(dt), settled = clock.settled;
    if (!settled) {
      if (clock.passed(.1)) sound('bubble');
      // Down through the water, then over to the king, to the pillar, and to his spot.
      const walk = smooth(span(t, S.walk)), toPillar = smooth(span(t, S.toPillar));
      const [dx, dz] = L.dive, [mx, mz] = L.meet, [wx, wz] = L.wukong;
      const x = t < S.toPillar[0] ? dx + (mx - dx) * walk : mx + (wx - mx) * toPillar;
      const z = t < S.toPillar[0] ? dz + (mz - dz) * walk : mz + (wz - mz) * toPillar;
      const want = t < S.walk[1] ? Math.atan2(mx - dx, mz - dz) : t < S.glow[0] ? Math.atan2(L.king[0] - mx, L.king[1] - mz)
        : t < S.twirl[0] ? Math.PI : L.wukong[2];
      yaw = t < .05 ? want : turnToward(yaw, want, step, 3);
      const shake = Math.max(hold(t, S.shake1, .2), hold(t, S.shake2, .2));
      Object.assign(wukong.travel, {
        weight: 1, x, z, yaw,
        walk: Math.max(hold(t, S.walk, .3), hold(t, S.toPillar, .2)),
        surf: 1 - smooth(span(t, [S.dive[1] - .5, S.dive[1]])),
        bow: hold(t, S.bow, .4), look: .5 * shake * Math.sin((t - S.shake1[0]) * 9),
        hold: hold(t, [S.shrink[0], S.settle + 1], .4),
      });
      wukong.object.position.y = 7 * (1 - smooth(span(t, S.dive)));
      if (clock.passed(1) || clock.passed(2)) set.bubbleBurst(dx, wukong.object.position.y + 1.2, dz, 8);
      if (clock.passed(S.dive[1] - .2)) sound('splash');
      Object.assign(king.act, { welcome: hold(t, S.welcome, .5), point: hold(t, S.glow, .4), gape: hold(t, S.gape, .3) });
      // The shrimp guards step up and hold out their weapons, one after the other.
      shrimps.forEach((shrimp, i) => {
        const w = i ? S.offer2 : S.offer1, k = hold(t, w, .4), [hx, hz] = shrimpHome[i];
        shrimp.object.position.set(hx + (mx - hx) * .4 * k, 0, hz + (mz - hz) * .4 * k);
        shrimp.pose.offer = k;
        if (clock.passed(w[0])) sound('bow');
      });
      if (clock.passed(S.glow[0])) { sound('shine'); burst(L.pillar[0], 3, L.pillar[1], { amount: 18, spread: 2.4, tint: 0xffd64a }); }
      if (clock.passed(S.shrink[0])) { pillar.grow(1); sound('shrink'); }
      if (clock.passed(S.shrink[1])) burst(wx, 1.2, wz - .4, { amount: 12, spread: 1, tint: 0xffd64a });
      if (clock.passed(S.twirl[0])) { staff.twirl(1); sound('twirl'); }
      if (clock.passed(S.twirl[1])) staff.twirl(0);
      if (clock.passed(S.needle)) { staff.grow(.08); sound('shrink'); }
      if (clock.passed(S.gape[0])) sound('laugh');
      if (clock.passed(S.back)) { staff.grow(1); burst(wx, 1.4, wz, { amount: 10, spread: .8, tint: 0xffd64a }); }
      // The pillar until he takes hold of it, then the staff in his hand.
      const held = t >= S.shrink[1];
      pillarSpot.visible = !held;
      staff.object.visible = held;
      ringMat.color.setHex(0xffe07a);
      glowRing.visible = t > S.glow[0] && !held;
      glowRing.scale.setScalar(1 + .15 * Math.sin(t * 5));
    } else {
      pillarSpot.visible = false;
      staff.object.visible = true;
      for (const key of Object.keys(king.act)) king.act[key] = 0;
      shrimps.forEach((shrimp, i) => { shrimp.object.position.set(shrimpHome[i][0], 0, shrimpHome[i][1]); shrimp.pose.offer = 0; });
    }
    // The pillar stands on the floor while tall and floats up to his hand as it shrinks.
    pillar.update(step);
    pillar.object.position.y = Math.max(pillar.reach / 2, 1.05);
    // The staff's story tap: tall as a tower (its foot stays in his hand), a needle, back.
    const g = grow.update(dt);
    if (g >= 0) {
      wukong.travel.hold = hold(g, GROW.hold, .5);
      wukong.travel.lookUp = .6 * hold(g, [GROW.up, GROW.needle], .5);
      if (grow.passed(GROW.up)) { staff.grow(GROW.tall); sound('grow'); }
      if (grow.passed(GROW.needle)) { staff.grow(.08); sound('shrink'); }
      if (grow.passed(GROW.back)) { staff.grow(1); sound('sparkle'); burst(L.wukong[0], 1.4, L.wukong[1], { amount: 12, spread: .9, tint: 0xffd64a }); }
      if (grow.passed(GROW.up + .8)) burst(L.wukong[0], 5, L.wukong[1], { amount: 16, spread: 1.6, tint: 0xffd64a });
    }
    // Wukong's tap: a twirl.
    const w = twirl.update(dt);
    if (w >= 0 && g < 0) wukong.travel.hold = hold(w, TWIRL.spin, .4);
    if (twirl.passed(TWIRL.spin[1])) staff.twirl(0);
    if (settled && g < 0 && w < 0) { wukong.travel.hold = 0; wukong.travel.lookUp = 0; }
    // Keep a tall staff's foot in his hand.
    staff.object.position.y = Math.max(0, staff.reach - staff.length) / 2;
    wukong.update(dt);
    king.update(dt);
    for (const guard of [...shrimps, ...crabs]) guard.update(dt);
    set.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, grow, twirl, storyTap]) action.reset();
    yaw = 0;
    wukong.reset();
    wukong.object.position.y = 0;
    staff.reset(); pillar.reset(); pillar.grow(5.5); pillar.update(30);
    for (const thing of [king, set, ...shrimps, ...crabs]) thing.reset();
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...wukong, onTap() {
        if (!clock.settled || grow.active || twirl.active) { wukong.onTap(); return; }
        twirl.start(); staff.twirl(1); sound('twirl');
      } },
      { id: 'golden-staff', object: staff.object, hit: staffHit, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      king, ...shrimps, ...crabs,
      { id: 'treasure-chest', object: set.chest.object, hit: set.chest.hit, onTap() { set.chest.tap.trigger(); sound('treasure'); burst(PALACE_LAYOUT.chest[0], 1, PALACE_LAYOUT.chest[1], { amount: 14, spread: 1, tint: 0xffd64a }); } },
      { id: 'giant-pearl', object: set.clam.object, hit: set.clam.hit, onTap() { set.clam.tap.trigger(); sound('shine'); burst(PALACE_LAYOUT.clam[0], 1, PALACE_LAYOUT.clam[1], { amount: 12, spread: 1, tint: 0xffffff }); } },
      { id: 'sea-turtle', object: set.turtle.object, hit: set.turtle.hit, onTap() { set.turtle.tap.trigger(); sound('bubble'); } },
      { id: 'fish-school', object: set.fish.object, hit: set.fish.hit, onTap() { set.fish.tap.trigger(); sound('splash'); } },
    ].map(toTapTarget),
  });
}
