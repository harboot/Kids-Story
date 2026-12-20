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
import { createHero } from './characters.js';
import { seatRider, createWhiteHorse } from './horse.js';
import { createMagicCloud, createMagicPuff, createMirrorClones, createShapeShift, leapArc } from './magic.js';
import { metadata } from './metadata.js';

// Phase 1 preview, "Meet the Heroes": a small courtyard on a green hill with bamboo,
// peach trees and a red pavilion, where the four heroes stand together so the cast and
// Wukong's magic can be tried in the browser before the story's scenes are built. It
// is replaced by scene 1 in Phase 2. The opening greets each hero in turn; Wukong's
// story tap is a magic show (staff twirl, grow, needle, bird, clones); the cloud's tap
// is a ride round the courtyard.
const TAU = Math.PI * 2;
export const HEROES_LAYOUT = Object.freeze({
  wukong: [0, 1.3, 0], cloud: [-1.4, 1, 2.4], horse: [-2.7, -.5, .55], bajie: [2.8, -.6, -.45], sha: [.9, -2.5, -.15],
  pavilion: [0, -7.4], gong: [-4.6, -2.8, .9], peaches: [[4.6, 3.3], [-4.9, 2.6], [5.6, -3.6]],
});
const L = HEROES_LAYOUT;
// The camera must stay this far above (x, z): flat ground in the courtyard, the
// pavilion roof behind it and the hills beyond (exported for the camera test).
export const heroesGround = (x, z) => {
  if (Math.abs(x - L.pavilion[0]) < 2.6 && Math.abs(z - L.pavilion[1]) < 2.6) return 3.9;
  const r = Math.hypot(x, z);
  return r > 13 ? (r - 13) * .5 : 0;
};
export const HEROES_STEPS = Object.freeze({ wukong: [1.6, 4], tang: [4.4, 6.4], bajie: [6.8, 8.6], sha: [9, 10.8], settle: 12 });
const S = HEROES_STEPS;
export const HEROES_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.4, 0], angle: .25, distance: 8.5, height: 3 },
    { t: 2.4, look: [0, 1.3, 1.3], angle: .1, distance: 3.4, height: .6 },
    { t: 5.2, look: [-2.7, 1.9, -.5], angle: .9, distance: 4, height: .5 }, // from his right, clear of the cloud
    { t: 7.8, look: [2.8, 1.1, -.6], angle: -.45, distance: 3.6, height: .5 },
    { t: 10, look: [.9, 1.4, -2.5], angle: -.15, distance: 4.4, height: .6 },
  ],
});
// Wukong's story tap: his magic show, close up.
export const SHOW = Object.freeze({ twirl: [.3, 2.4], grow: 2.6, needle: 3.8, back: 4.8, bird: [5.2, 6.8], clones: [7.2, 9.3], end: 10.2 });
// (Every hold() window ends, with its .7 s edge, before `end`, so no pose is left half-way.)
export const SHOW_CINEMATIC = Object.freeze({
  duration: 10.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [0, 1.3, 1.3], angle: .2, distance: 3.6, height: .5 },
    { t: 3.2, look: [0, 2.6, 1.3], angle: .3, distance: 5.2, height: .2 },
    { t: 5.6, look: [0, 1.8, 1.3], angle: .05, distance: 4, height: .4 },
    { t: 8.2, look: [0, 1, 1.1], angle: 0, distance: 6.2, height: 1.6 },
  ],
});
// The cloud ride: Wukong leaps on, flies once round the courtyard and hops off.
export const RIDE = Object.freeze({ on: [0, .9], fly: [.9, 6.3], off: [6.3, 7.3], end: 7.4, radius: 3.8, height: 2.4 });

export function createHeroesScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'heroes'), renderScene: scene, intro: HEROES_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xbfe2ee, fog: [22, 64], fogColor: 0xcfe6ec,
    hemisphere: [0xfff6e2, 0x6f8a5a, 2.1],
    sun: { color: 0xfff0cc, intensity: 1.9, position: [6, 12, 7] },
  });
  const sound = createStorySound(audio);
  const set = buildCourtyard(THREE, scene, kit);

  // The cast.
  const wukong = createHero(THREE, scene, kit, 'wukong', { x: L.wukong[0], z: L.wukong[1], yaw: L.wukong[2], sound });
  const tang = createHero(THREE, scene, kit, 'tang', { sound });
  const horse = createWhiteHorse(THREE, scene, kit, { x: L.horse[0], z: L.horse[1], yaw: L.horse[2], sound });
  seatRider(THREE, horse, tang);
  const bajie = createHero(THREE, scene, kit, 'bajie', { x: L.bajie[0], z: L.bajie[1], yaw: L.bajie[2], sound });
  const sha = createHero(THREE, scene, kit, 'sha', { x: L.sha[0], z: L.sha[1], yaw: L.sha[2], sound });

  // Wukong's magic.
  const cloud = createMagicCloud(THREE, scene, kit, { x: L.cloud[0], y: L.cloud[1], z: L.cloud[2] });
  const puff = createMagicPuff(THREE, scene);
  const sparkles = createSparkles(THREE, scene, { count: 36, name: 'Magic sparkles' });
  const shapes = createShapeShift(THREE, kit, wukong, puff, { sound });
  const clones = createMirrorClones(THREE, scene, wukong, { puff, sound,
    spots: [[-1.6, 2.2, .3], [1.6, 2.2, -.3], [-1.1, .1, .5], [1.2, .2, -.5]] });
  const staff = wukong.props.staff;

  const greet = { wukong: 'wave', tang: 'palms', bajie: 'cheer', sha: 'wave' };
  const heroes = { wukong, tang, bajie, sha };
  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => Object.values(heroes).every(hero => !hero.busy),
    onSettle() { for (const hero of [wukong, bajie, sha]) resetTravel(hero.travel); tang.travel.palms = 0; } });
  const show = createActionClock(SHOW.end, { onEnd() { shapes.shift(null); clones.show(false); staff.grow(1); staff.twirl(0); wukong.travel.hold = wukong.travel.cheer = 0; } });
  const storyTap = createStoryTap({ plan: SHOW_CINEMATIC,
    ready: () => clock.settled && !show.active && !ride.active && !wukong.busy,
    playing: () => show.active,
    start() { show.start(); sound('sparkle'); },
    react() { if (!shapes.current) wukong.onTap(); } });
  const ride = createActionClock(RIDE.end, { onEnd() { resetTravel(wukong.travel); wukong.object.position.y = 0; } });
  let heading = 0, idle = 0;
  const point = { x: 0, y: 0, z: 0 };

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), settled = clock.settled;
    // The opening: each hero greets the camera in turn.
    if (!settled) {
      for (const [id, window] of Object.entries(S)) {
        if (id === 'settle') continue;
        const hero = heroes[id], amount = hold(t, window, .7);
        hero.travel[greet[id]] = amount;
        if (clock.passed(window[0])) sound(id === 'wukong' ? 'hello' : id === 'tang' ? 'bow' : id === 'bajie' ? 'oink' : 'heave');
      }
      if (clock.passed(.4)) sound('gong');
    }
    const s = show.update(dt);
    if (s >= 0) {
      wukong.travel.hold = hold(s, [SHOW.twirl[0], SHOW.back + .3], .5);
      if (show.passed(SHOW.twirl[0])) { staff.twirl(1); sound('twirl'); }
      if (show.passed(SHOW.twirl[1])) staff.twirl(0);
      if (show.passed(SHOW.grow)) { staff.grow(3.2); sound('grow'); }
      if (show.passed(SHOW.needle)) { staff.grow(.08); sound('shrink'); }
      if (show.passed(SHOW.back)) staff.grow(1);
      if (show.passed(SHOW.bird[0])) shapes.shift('bird');
      if (show.passed(SHOW.bird[1])) shapes.shift(null);
      if (show.passed(SHOW.clones[0])) { clones.show(true); sound('clones'); }
      if (show.passed(SHOW.clones[1])) clones.show(false);
      wukong.travel.cheer = hold(s, SHOW.clones, .7);
      if (show.passed(SHOW.grow) || show.passed(SHOW.clones[0])) {
        point.x = L.wukong[0]; point.y = 2.2; point.z = L.wukong[1];
        sparkles.emit(point, { amount: 14, spread: 1.4, tint: 0xffd64a });
      }
    }
    // The cloud ride.
    const r = ride.update(dt);
    if (r >= 0) {
      const home = { x: L.cloud[0], y: L.cloud[1], z: L.cloud[2] }, start = Math.atan2(home.x, home.z);
      const p = smooth(span(r, RIDE.fly)), out = hold(r, [RIDE.fly[0], RIDE.fly[1]], 1);
      const angle = start + p * TAU, radius = Math.hypot(home.x, home.z) + (RIDE.radius - Math.hypot(home.x, home.z)) * out;
      const cx = Math.sin(angle) * radius, cz = Math.cos(angle) * radius, cy = home.y + (RIDE.height - home.y) * out;
      cloud.object.position.set(cx, cy, cz);
      cloud.pose({ fly: out });
      heading = turnToward(heading, r > RIDE.fly[0] && r < RIDE.fly[1] ? angle + Math.PI / 2 : start, dt, 2.4);
      cloud.object.rotation.y = heading;
      // Leap on (from his spot to the cloud), ride, leap off (back to his spot).
      const onK = smooth(span(r, RIDE.on)), offK = smooth(span(r, RIDE.off));
      const riding = r < RIDE.off[0] ? onK : 1 - offK;
      const top = cy + .26;
      Object.assign(wukong.travel, { weight: riding, x: cx, z: cz, yaw: heading, surf: hold(r, [RIDE.on[1] - .2, RIDE.off[0] + .2], .5) });
      wukong.object.position.y = top * riding + (r < RIDE.on[1] ? leapArc(span(r, RIDE.on), .9) : r > RIDE.off[0] ? leapArc(span(r, RIDE.off), .9) : 0);
      if (ride.passed(RIDE.fly[0])) sound('whoosh');
    }
    for (const hero of Object.values(heroes)) hero.update(dt);
    horse.pose(dt, { graze: settled ? .15 + .1 * Math.sin(idle * .4) : 0 });
    cloud.update(dt);
    shapes.update(dt);
    clones.update(dt);
    puff.update(dt);
    sparkles.update(dt);
    set.update(dt);
  }

  function reset() {
    idle = 0;
    heading = 0;
    for (const action of [clock, show, storyTap, ride]) action.reset();
    shapes.reset(); clones.reset(); puff.clear(); sparkles.clear(); cloud.reset(); set.reset();
    cloud.object.position.set(...L.cloud); cloud.object.rotation.y = 0; cloud.pose({ fly: 0 });
    for (const hero of [wukong, bajie, sha]) hero.reset();
    tang.reset(); tang.travel.ride = 1;
    wukong.object.position.y = 0;
    horse.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);

  const cloudTarget = { id: 'magic-cloud', object: cloud.object, hit: cloud.hit,
    onTap() {
      if (clock.settled && !ride.active && !show.active && !wukong.busy) { ride.start(); sound('flip'); }
      else { cloud.spin(); sound('sparkle'); }
    } };
  const peachTarget = (tree, i) => ({ id: `peach-tree-${i + 1}`, object: tree.object, hit: tree.hit,
    onTap() { tree.tap.trigger(); sound('sparkle'); point.x = tree.object.position.x; point.y = 2.6; point.z = tree.object.position.z; sparkles.emit(point, { amount: 10, spread: 1.6, tint: 0xffb0c0 }); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...wukong, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      tang, horse, bajie, sha, cloudTarget,
      { id: 'gong', object: set.gong.object, hit: set.gong.hit, onTap() { set.gong.tap.trigger(); sound('gong'); } },
      ...set.peaches.map(peachTarget),
    ].map(toTapTarget),
  });
}

/** The courtyard: grass, a round stone floor, bamboo, peach trees, a red pavilion, a gong and far peaks. */
function buildCourtyard(THREE, scene, kit) {
  const { mesh, matte, round, box, facet } = kit;
  const grass = matte(0x7fb35a), stone = matte(0xc9c1b0), stone2 = matte(0xb3aa98);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 40).rotateX(-Math.PI / 2), grass);
  ground.name = 'Ground';
  scene.add(ground);
  const floor = addGroup(THREE, scene, 'Stone courtyard');
  mesh(new THREE.CylinderGeometry(4.8, 4.9, .08, 32), stone, 0, .04, 0, 1, 1, 1, floor);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU;
    mesh(box, stone2, Math.sin(a) * 4.5, .09, Math.cos(a) * 4.5, .9, .04, .5, floor).rotation.y = a;
  }
  mesh(new THREE.CylinderGeometry(1.1, 1.1, .04, 8), stone2, 0, .1, 0, 1, 1, 1, floor);

  // Bamboo clumps round the edge (green stalks with joints and leaf sprays).
  const bamboo = addGroup(THREE, scene, 'Bamboo grove');
  const stalk = matte(0x7aa64a), joint = matte(0x5f8a3a), leaves = matte(0x5a9a42), leaves2 = matte(0x77b552);
  const clumps = [[-7.6, -4], [7.8, -1.2], [-8.8, 3.6], [8.4, 4.8], [-4.2, -8.4], [4.8, -8.6], [-1.8, 9.6], [3.4, 10.2], [10.4, -5.8], [-10.6, -1]];
  clumps.forEach(([cx, cz], c) => {
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4 + c, x = cx + Math.cos(a) * .45 * (i % 3), z = cz + Math.sin(a) * .45 * (i % 3), h = 4.2 + (i * 37 % 10) * .25;
      const lean = (i % 2 ? .05 : -.05);
      mesh(new THREE.CylinderGeometry(.07, .09, h, 6), stalk, x, h / 2, z, 1, 1, 1, bamboo).rotation.z = lean;
      for (let j = 1; j < 5; j++) mesh(new THREE.CylinderGeometry(.095, .095, .06, 6), joint, x - lean * h * j / 5, h * j / 5, z, 1, 1, 1, bamboo);
      for (let j = 0; j < 3; j++) mesh(facet, j % 2 ? leaves : leaves2, x - lean * h + Math.cos(a + j * 2) * .4, h - j * .5, z + Math.sin(a + j * 2) * .4, .5, .14, .26, bamboo).rotation.y = a + j;
    }
  });

  // Peach trees: a twisting trunk, a pink-blossom crown and round peaches.
  const bark = matte(0x6a4a34), pink = matte(0xf3a9bd), pink2 = matte(0xf8c6d2), peachMat = matte(0xf6a46a);
  const peaches = L.peaches.map(([x, z], i) => {
    const object = addGroup(THREE, scene, 'Peach tree', x, 0, z, i);
    mesh(new THREE.CylinderGeometry(.14, .22, 1.6, 6), bark, 0, .8, 0, 1, 1, 1, object).rotation.z = .12;
    mesh(new THREE.CylinderGeometry(.08, .12, 1, 6), bark, .3, 1.7, 0, 1, 1, 1, object).rotation.z = -.5;
    const crown = addGroup(THREE, object, 'Peach crown', 0, 2.4, 0);
    for (const [px, py, pz, s] of [[0, 0, 0, 1], [.7, -.1, .2, .75], [-.6, -.15, -.1, .8], [.1, .4, -.4, .7], [-.2, .2, .5, .7]])
      mesh(round, s > .75 ? pink : pink2, px, py, pz, s, s * .8, s, crown);
    const fruit = addGroup(THREE, crown, 'Peaches');
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * TAU;
      mesh(round, peachMat, Math.cos(a) * .9, -.45 + (k % 2) * .3, Math.sin(a) * .9, .13, .13, .13, fruit);
    }
    let sway = i, shake = 0;
    const tap = createTapReaction({ duration: 2, apply(p) { shake = pulse(p); }, rest() { shake = 0; } });
    return { object, crown, fruit, tap, hit: createHitBox(THREE, object, { y: 2.2, radius: 1.4 }),
      update(dt) { sway += dt; tap.update(dt); crown.rotation.z = .03 * Math.sin(sway * .8) + .08 * shake * Math.sin(sway * 5); fruit.position.y = .06 * shake * Math.sin(sway * 7); },
      reset() { sway = i; tap.reset(); crown.rotation.z = 0; fruit.position.y = 0; } };
  });

  // A small red pavilion with a green-tiled roof whose corners turn up.
  const pavilion = addGroup(THREE, scene, 'Red pavilion', L.pavilion[0], 0, L.pavilion[1]);
  const red = matte(0xb8322c), jade = matte(0x3f8a6a), jade2 = matte(0x2f6e52), gold = matte(0xe0b041);
  mesh(box, stone2, 0, .2, 0, 3.6, .4, 3.6, pavilion);
  for (const [px, pz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) mesh(new THREE.CylinderGeometry(.13, .13, 2.4, 8), red, px, 1.6, pz, 1, 1, 1, pavilion);
  mesh(box, red, 0, 2.85, 0, 3.2, .2, 3.2, pavilion);
  mesh(new THREE.ConeGeometry(2.6, 1.1, 4), jade, 0, 3.5, 0, 1, 1, 1, pavilion).rotation.y = Math.PI / 4;
  mesh(box, jade2, 0, 3, 0, 3.9, .12, 3.9, pavilion);
  for (const [px, pz] of [[-1.95, -1.95], [1.95, -1.95], [-1.95, 1.95], [1.95, 1.95]]) mesh(facet, jade2, px, 3.12, pz, .25, .18, .25, pavilion);
  mesh(round, gold, 0, 4.1, 0, .14, .2, .14, pavilion);
  for (const s of [-1, 1]) mesh(round, matte(0xd8402e), s * 1.4, 2.45, 1.4, .2, .26, .2, pavilion); // lanterns

  // A bronze gong in a red wooden frame (it swings when tapped).
  const gongFrame = addGroup(THREE, scene, 'Gong stand', L.gong[0], 0, L.gong[1], L.gong[2]);
  for (const s of [-1, 1]) mesh(box, red, s * .75, .9, 0, .12, 1.8, .12, gongFrame);
  mesh(box, red, 0, 1.85, 0, 1.8, .14, .16, gongFrame);
  const disc = addGroup(THREE, gongFrame, 'Gong', 0, 1.78, 0);
  mesh(new THREE.CylinderGeometry(.55, .55, .06, 16).rotateX(Math.PI / 2), matte(0xc8902e), 0, -.6, 0, 1, 1, 1, disc);
  mesh(new THREE.CylinderGeometry(.18, .18, .08, 12).rotateX(Math.PI / 2), matte(0xe8b84a), 0, -.6, 0, 1, 1, 1, disc);
  let gongSwing = 0, gongClock = 0;
  const gongTap = createTapReaction({ duration: 2.2, apply(p) { gongSwing = pulse(p); }, rest() { gongSwing = 0; } });
  const gong = { object: gongFrame, tap: gongTap, hit: createHitBox(THREE, gongFrame, { y: 1.1, radius: .9 }) };

  // Far green peaks in the mist, tall and narrow like the mountains of old paintings.
  const peaks = addGroup(THREE, scene, 'Far peaks');
  const hill = [matte(0x6f9a7a), matte(0x86ad8c), matte(0x5d8a6c)];
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * TAU + .1, r = 30 + (i * 53 % 12), h = 9 + (i * 31 % 9);
    mesh(new THREE.ConeGeometry(3.6 + (i % 3), h, 6), hill[i % 3], Math.sin(a) * r, h / 2 - .5, Math.cos(a) * r, 1, 1, 1, peaks);
  }
  return {
    peaches, gong,
    update(dt) {
      for (const tree of peaches) tree.update(dt);
      gongTap.update(dt);
      gongClock += dt * 6;
      disc.rotation.x = .35 * gongSwing * Math.sin(gongClock);
    },
    reset() { for (const tree of peaches) tree.reset(); gongTap.reset(); gongClock = 0; disc.rotation.x = 0; },
  };
}
