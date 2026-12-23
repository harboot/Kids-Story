import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { wukongPose } from './camera.js';
import { createHero } from './characters.js';
import { createCrane } from './critters.js';
import { HEAVEN_LAYOUT, createHeavenPalace, heavenGround } from './heaven.js';
import { createFairies, createJadeEmperor, createSoldier } from './heaven-people.js';
import { createMagicCloud, createMagicPuff, createMirrorClones, leapArc } from './magic.js';
import { metadata } from './metadata.js';
import { addMonkeySky } from './sky.js';

// Scene 5, "Trouble in Heaven": the palace above the clouds. Wukong flies in on his
// cloud to the garden of the peaches of immortality, picks a peach and munches it
// happily, leaving a mess (the fairy maidens gasp). The heavenly soldiers come running
// from the Jade Emperor's hall; Wukong plucks a hair, blows on it, and there are five
// Wukongs hopping about! Two soldiers chase the same monkey and bump into each other,
// helmets spinning, and the Jade Emperor claps a hand to his forehead. Taps: Wukong
// (story tap) makes his copies again; the peach tree drops a peach and Wukong catches
// and eats it; soldiers slip, the Emperor startles, the dragon curls, the gong booms.
export const HEAVEN_SCENE_LAYOUT = Object.freeze({
  arrive: [8.6, 3.2, 10.4], wukong: [-3.4, .4, .5], cloud: [-2, .9, 1.9],
  clones: [[-5.6, 2.4, .4], [-1.2, 2.9, -.3], [-1.4, -1.9, .2], [-3.8, 3.7, 0]],
  emperor: [0, -10.6, 0],
  soldiers: [
    { id: 'soldier-1', home: [-2.2, -9.6], chase: [.3, -2.9], rest: [.75, -2.05], tunic: '#c0322a' },
    { id: 'soldier-2', home: [2.2, -9.6], chase: [1.2, 2.3], rest: [1.2, 2.3], tunic: '#3a6ab0' },
    { id: 'soldier-3', home: [4.2, -8.8], chase: [1.7, -.1], rest: [1.25, -.95], tunic: '#2f8a5a' },
  ],
  fairies: { x: -8.4, z: 4.4, yaw: 2.2, members: [{ dx: -.55, dz: 0, yaw: .1, dress: '#f4b8c8', sash: 0x7ad0c0 }, { dx: .6, dz: .2, yaw: -.2, dress: '#c8b8f0', sash: 0xf6c04a }] },
  crane: HEAVEN_LAYOUT.crane,
});
const L = HEAVEN_SCENE_LAYOUT;
export const heavenSceneGround = heavenGround;
export const HEAVEN_STEPS = Object.freeze({ arrive: [0, 2.4], hop: [2.4, 3], reach: [3, 3.9], pick: 3.5, munch: [3.9, 5.4], mess: 4.8,
  run: [5, 7], shock: [5, 6.8], hair: [7, 8.1], blow: 7.5, clone: 8.1, about: [8.3, 11.4], dash: [9.5, 10.2], bump: 10.2,
  sit: [10.2, 11.6], facepalm: [10.9, 12.6], unclone: 12.6, settle: 13.6 });
const S = HEAVEN_STEPS;
export const HEAVEN_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Wukong rides his cloud in over the bridge to the peach garden.
    { t: 0, look: [4.6, 2, 5.6], angle: .2, distance: 6, height: 1.4 },
    { t: 2.4, look: [-3.2, 1.3, .6], angle: .6, distance: 5.6, height: .6 },
    // He picks a peach and munches it, the fairies gasp.
    { t: 4.4, look: [-4.2, 1.3, .8], angle: 1.1, distance: 3.8, height: .3 },
    // The soldiers come running from the hall.
    { t: 6.2, look: [0, 1.2, -4.4], angle: .45, distance: 8.4, height: 1.2 },
    // He plucks a hair and blows: five Wukongs!
    { t: 7.7, look: [-3.4, 1.4, .5], angle: .7, distance: 3.6, height: .2 },
    { t: 9.3, look: [-2.4, 1, .6], angle: .35, distance: 8, height: 1.4 },
    // Two soldiers bump into each other.
    { t: 10.3, look: [1, 1, -1.5], angle: 1.5, distance: 5.4, height: .8 },
    // The Jade Emperor claps a hand to his forehead.
    { t: 11.8, look: [0, 1.7, -10.6], angle: 0, distance: 6, height: .6 },
  ],
});
// Wukong's story tap: he plucks a hair, blows, and his copies hop about, then vanish.
export const CLONE = Object.freeze({ hair: [.05, 1.2], blow: .7, show: 1.2, hide: 4.4, end: 5 });
export const CLONE_CINEMATIC = Object.freeze({
  duration: 5.2, fromPose: true, absolute: true,
  keys: [
    { t: .9, look: [-3.4, 1.4, .5], angle: .7, distance: 3.8, height: .3 },
    { t: 2.4, look: [-2.8, 1, .8], angle: .4, distance: 7.6, height: 1.4 },
  ],
});
// The peach tree's tap: a peach falls; Wukong reaches up, catches it and eats it.
export const CATCH = Object.freeze({ reach: [.1, 1], peach: .9, munch: [1, 2.2], end: 2.6 });

const yawTo = ([ax, az], [bx, bz]) => Math.atan2(bx - ax, bz - az);

// The camera orbits freely through 360° around the main character.
export const HEAVEN_POSE = wukongPose([L.wukong[0], 1, L.wukong[1]], { orbitGround: heavenSceneGround });

export function createHeavenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'heaven'), ...HEAVEN_POSE, renderScene: scene, intro: HEAVEN_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xbfe0f6, fog: [30, 90], fogColor: 0xf4ece6,
    hemisphere: [0xfff8ee, 0xd8c8e0, 2.3],
    sun: { color: 0xfff0d0, intensity: 2, position: [-6, 14, 8] },
  });
  addMonkeySky(THREE, scene, { top: 0x6aaee8, horizon: 0xfbeee4, below: 0xffffff, clouds: 0xffffff, sun: { direction: [-.5, .45, .6], color: 0xfff2c8, size: 4 } });
  const sound = createStorySound(audio);
  const puff = createMagicPuff(THREE, scene, { count: 40 });
  const sparkles = createSparkles(THREE, scene, { count: 44, name: 'Heaven sparkles' });
  const set = createHeavenPalace(THREE, scene, kit);
  const emperor = createJadeEmperor(THREE, scene, kit, { x: L.emperor[0], z: L.emperor[1], yaw: L.emperor[2], sound });
  const soldiers = L.soldiers.map(g => createSoldier(THREE, scene, kit, { id: g.id, x: g.home[0], z: g.home[1], tunic: g.tunic, sound }));
  const fairies = createFairies(THREE, scene, kit, { id: 'peach-fairies', ...L.fairies, sound });
  const crane = createCrane(THREE, scene, kit, { x: L.crane[0], z: L.crane[1], yaw: L.crane[2], sound });
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2], sound });
  const cloud = createMagicCloud(THREE, scene, kit, { x: L.cloud[0], y: L.cloud[1], z: L.cloud[2] });
  // A peach in his left hand (shown while he eats).
  const heldPeach = addGroup(THREE, wukong.rig.joints.get('leftWrist'), 'Held peach', 0, -.1, .06);
  kit.mesh(kit.round, kit.matte(0xf6a46a), 0, 0, 0, .11, .11, .11, heldPeach);
  kit.mesh(kit.round, kit.matte(0xee7f6a), .04, .02, .06, .06, .06, .04, heldPeach);
  kit.mesh(kit.round, kit.matte(0x6fa84c), 0, .1, 0, .06, .02, .04, heldPeach);
  const clones = createMirrorClones(THREE, scene, wukong, { spots: L.clones, puff, sound });

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !wukong.busy,
    onSettle() { resetTravel(wukong.travel); wukong.object.position.y = 0; } });
  const point = { x: 0, y: 0, z: 0 };
  const burst = (x, y, z, options) => { point.x = x; point.y = y; point.z = z; sparkles.emit(point, options); };
  const cloneAction = createActionClock(CLONE.end, { onEnd() { clones.show(false); } });
  const storyTap = createStoryTap({ plan: CLONE_CINEMATIC,
    ready: () => clock.settled && !cloneAction.active && !catcher.active && !wukong.busy,
    playing: () => cloneAction.active,
    start() { cloneAction.start(); },
    react() { wukong.onTap(); } });
  const catcher = createActionClock(CATCH.end);
  let yaw = L.wukong[2];
  const restYaw = L.soldiers.map(g => yawTo(g.rest, L.wukong));
  const soldierYaw = L.soldiers.map(g => yawTo(g.home, g.chase));

  function update(dt) {
    const step = dt > 0 ? dt : 0;
    const t = clock.update(dt), settled = clock.settled;
    let peachShown = false;
    if (!settled) {
      if (clock.passed(.1)) sound('whoosh');
      // In on the cloud, a hop down to his spot.
      const [ax, ay, az] = L.arrive, [cx, cy, cz] = L.cloud, [wx, wz] = L.wukong;
      const f = smooth(span(t, S.arrive));
      const fx = ax + (cx - ax) * f, fy = ay + (cy - ay) * f + .8 * Math.sin(Math.PI * f), fz = az + (cz - az) * f;
      cloud.object.position.set(fx, fy, fz);
      cloud.pose({ fly: hold(t, [0, S.arrive[1] - .3], .4) });
      cloud.object.rotation.y = Math.atan2(cx - ax, cz - az) * (1 - smooth(span(t, [S.arrive[1] - .6, S.hop[1]])));
      const off = smooth(span(t, S.hop)), riding = 1 - off;
      const x = fx + (wx - fx) * off, z = fz + (wz - fz) * off;
      const want = t < S.hop[0] ? Math.atan2(cx - ax, cz - az) : L.wukong[2];
      yaw = t < .05 ? want : turnToward(yaw, want, step, 3);
      const reachK = hold(t, S.reach, .4);
      Object.assign(wukong.travel, {
        weight: 1, x, z, yaw,
        surf: hold(t, [0, S.hop[0] + .1], .3),
        point: reachK, lookUp: .7 * reachK,
        munch: hold(t, S.munch, .35),
        palms: hold(t, S.hair, .35), cheer: hold(t, [S.about[0], S.about[1] - .9], .8),
      });
      wukong.object.position.y = (fy + .26) * riding + (t > S.hop[0] && t < S.hop[1] ? leapArc(span(t, S.hop), .8) : 0)
        + (t > S.reach[0] + .3 && t < S.reach[1] - .1 ? leapArc(span(t, [S.reach[0] + .3, S.reach[1] - .1]), .45) : 0);
      peachShown = t > S.pick && t < S.munch[1];
      if (clock.passed(S.hop[0])) sound('leap');
      if (clock.passed(S.pick)) { sound('peach'); set.peachTree.onTap(); }
      if (clock.passed(S.munch[0])) sound('munch');
      if (clock.passed(S.mess)) { set.mess.visible = true; sound('pop'); burst(-3.4, .6, .8, { amount: 14, spread: 1.6, tint: 0xf6a46a }); }
      fairies.act.gasp = hold(t, [S.munch[0] + .3, S.run[0] + .8], .4);
      // The soldiers come running, look about at all the monkeys, two bump together.
      soldiers.forEach((soldier, i) => {
        const g = L.soldiers[i], run = smooth(span(t, S.run));
        let sx = g.home[0] + (g.chase[0] - g.home[0]) * run, sz = g.home[1] + (g.chase[1] - g.home[1]) * run;
        let wantYaw = t < S.run[1] ? yawTo(g.home, g.chase) : yawTo([sx, sz], L.wukong);
        const bumper = i !== 1;
        if (bumper) {
          const d = smooth(span(t, S.dash));
          sx += (g.rest[0] - g.chase[0]) * d; sz += (g.rest[1] - g.chase[1]) * d;
          if (t > S.dash[0] - .3 && t < S.sit[1]) wantYaw = yawTo(g.rest, L.soldiers[i === 0 ? 2 : 0].rest);
          if (t >= S.sit[1]) wantYaw = restYaw[i];
        }
        soldierYaw[i] = t < .05 ? wantYaw : turnToward(soldierYaw[i], wantYaw, step, 4);
        soldier.object.position.set(sx, 0, sz);
        soldier.object.rotation.y = soldierYaw[i];
        Object.assign(soldier.act, {
          run: Math.max(hold(t, [S.run[0], S.run[1] - .2], .3), bumper ? hold(t, [S.dash[0], S.dash[1] - .1], .2) : 0),
          alarm: hold(t, [S.run[0] + .4, S.clone], .4),
          look: hold(t, [S.clone, bumper ? S.dash[0] : S.facepalm[1]], .4),
          sit: bumper ? hold(t, S.sit, .3) : 0,
        });
      });
      if (clock.passed(S.run[0])) sound('gong');
      if (clock.passed(S.blow)) { sound('whoosh'); burst(wx + .3, 1.5, wz + .5, { amount: 10, spread: .6, tint: 0xffd64a }); }
      if (clock.passed(S.clone)) { clones.show(true); sound('clones'); }
      if (clock.passed(S.bump)) { sound('boing'); burst(1, 1.6, -1.5, { amount: 14, spread: 1, tint: 0xffe07a }); }
      if (clock.passed(S.unclone)) clones.show(false);
      if (clock.passed(S.facepalm[0])) sound('gasp');
      Object.assign(emperor.act, { shock: hold(t, S.shock, .4), point: hold(t, [S.shock[0] + .6, S.run[1]], .4), facepalm: hold(t, S.facepalm, .4) });
      cloud.object.visible = true;
    } else {
      set.mess.visible = true;
      cloud.object.position.set(...L.cloud);
      cloud.object.rotation.y = 0;
      for (const key of Object.keys(emperor.act)) emperor.act[key] = 0;
      fairies.act.gasp = 0;
      soldiers.forEach((soldier, i) => {
        soldier.object.position.set(L.soldiers[i].rest[0], 0, L.soldiers[i].rest[1]);
        soldierYaw[i] = turnToward(soldierYaw[i], restYaw[i], step, 3);
        soldier.object.rotation.y = soldierYaw[i];
        for (const key of Object.keys(soldier.act)) soldier.act[key] = 0;
      });
    }
    // Wukong's story tap: pluck, blow, five Wukongs, gone again.
    const c = cloneAction.update(dt);
    if (c >= 0) {
      wukong.travel.palms = hold(c, CLONE.hair, .35);
      wukong.travel.cheer = hold(c, [CLONE.show + .1, CLONE.hide - .3], .8);
      if (cloneAction.passed(CLONE.blow)) { sound('whoosh'); burst(L.wukong[0] + .3, 1.5, L.wukong[1] + .5, { amount: 10, spread: .6, tint: 0xffd64a }); }
      if (cloneAction.passed(CLONE.show)) { clones.show(true); sound('clones'); }
      if (cloneAction.passed(CLONE.hide)) clones.show(false);
      for (const soldier of soldiers) soldier.act.look = hold(c, [CLONE.show, CLONE.hide], .4);
    }
    // The peach tree's tap: reach up, catch, munch.
    const k = catcher.update(dt);
    if (k >= 0 && c < 0) {
      const reachK = hold(k, CATCH.reach, .4);
      wukong.travel.point = reachK; wukong.travel.lookUp = .7 * reachK;
      wukong.travel.munch = hold(k, CATCH.munch, .3);
      if (catcher.passed(CATCH.munch[0])) sound('munch');
      peachShown = k > CATCH.peach && k < CATCH.munch[1];
    }
    if (settled && c < 0 && k < 0) Object.assign(wukong.travel, { palms: 0, cheer: 0, point: 0, lookUp: 0, munch: 0 });
    heldPeach.visible = peachShown;
    wukong.update(dt);
    clones.update(dt);
    emperor.update(dt);
    for (const soldier of soldiers) soldier.update(dt);
    fairies.update(dt);
    crane.update(dt);
    cloud.update(dt);
    set.update(dt);
    puff.update(dt);
    sparkles.update(dt);
  }

  function reset() {
    for (const action of [clock, cloneAction, catcher, storyTap]) action.reset();
    yaw = L.wukong[2];
    L.soldiers.forEach((g, i) => { soldierYaw[i] = yawTo(g.home, g.chase); });
    wukong.reset();
    wukong.object.position.y = 0;
    clones.reset();
    for (const thing of [emperor, fairies, crane, cloud, set, ...soldiers]) thing.reset();
    puff.clear(); sparkles.clear();
    update(0);
  }
  reset();
  mergeColoredParts(THREE, scene); // many characters: fewer draw calls on phones

  const cloudHit = cloud.hit;
  return template.complete({
    update, reset, music: MUSIC.heaven,
    tapTargets: [
      { ...wukong, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'peach-tree', object: set.peachTree.object, hit: set.peachTree.hit, onTap() {
        set.peachTree.onTap(); sound('peach');
        if (clock.settled && !catcher.active && !cloneAction.active && !wukong.busy) catcher.start();
      } },
      emperor, ...soldiers, fairies, crane,
      { id: 'magic-cloud', object: cloud.object, hit: cloudHit, onTap() { cloud.spin(); sound('whoosh'); burst(L.cloud[0], L.cloud[1] + .3, L.cloud[2], { amount: 10, spread: 1, tint: 0xffd64a }); } },
      { id: 'sky-dragon', object: set.dragon.object, hit: set.dragon.hit, onTap() { set.dragon.tap.trigger(); sound('roar'); } },
      { id: 'heaven-gong', object: set.gong.object, hit: set.gong.hit, onTap() { set.gong.tap.trigger(); sound('gong'); } },
    ].map(toTapTarget),
  });
}

