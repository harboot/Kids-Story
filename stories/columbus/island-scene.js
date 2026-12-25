import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { christopherPose } from './camera.js';
import { createCrowd, crowdGround } from './crowd.js';
import { createSky } from './harbour.js';
import { ISLAND_PLACES, createIslandFriends, friendsGround } from './island-friends.js';
import { createIsland } from './island.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson, townLook } from './people.js';
import { shapesOf } from './props.js';
import { ISLAND_FOLK } from './townsfolk.js';

// Scene 7, "The Island of Guanahani" (12 October 1492), seen from the Taíno side: a child of
// the island is busy with a parrot when three strange ships lie off the beach. Christopher
// comes ashore and gives a red cap and glass beads; the child brings cotton. Every tap on the
// child is the next: the parrot comes to say hello, the cotton is held up, the beads are looked at.
export const ISLAND_LAYOUT = Object.freeze({ child: Object.freeze({ x: 0, z: 0, yaw: .1 }), start: Object.freeze({ x: -2.2, z: -1.6 }), landing: Object.freeze({ x: -1, z: -9 }), meet: Object.freeze({ x: 1.7, z: -1.3 }) });
const L = ISLAND_LAYOUT;
export const ISLAND_STEPS = Object.freeze({ look: [2, 4], walk: [2.6, 4.6], come: [4, 8], greet: [8, 9.6], give: [9.2, 11], bring: [10.4, 12.2], wave: [11.8, 13.2], settle: 13.8 });
const S = ISLAND_STEPS;
const folkGround = crowdGround(ISLAND_FOLK);
export const islandGround = (x, z) => Math.max(friendsGround(x, z), folkGround(x, z), Math.hypot(x - L.meet.x, z - L.meet.z) < .8 || Math.hypot(x - 3.3, z + 2.6) < .8 ? 2.3 : -1);
export const ISLAND_POSE = christopherPose([0, 0, 0], { orbitGround: islandGround });
export const ISLAND_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 2, 3], angle: .2, distance: 9, height: 3.6 }, // the village
    { t: 2.6, look: [-1.4, 1.2, -1], angle: .3, distance: 5.4, height: 2 }, // the child and the parrot
    { t: 5, look: [-4, 2, -18], angle: .1, distance: 12, height: 1.6 }, // strange ships
    { t: 7.6, look: [.4, 1.3, -2], angle: -.6, distance: 6, height: 1.6 }, // the strangers come
    { t: 10, look: [.6, 1.3, -.6], angle: .1, distance: 4.8, height: 1.8 }, // the presents
    { t: 12.4, look: [0, 1.4, 0], angle: .1, distance: 5.6, height: 1.2 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['parrot', 'cotton', 'beads']),
  parrot: Object.freeze({ end: 7.6, fly: [.5, 6.2], wave: [2.2, 4.6], cheer: [5.6, 6.8] }),
  cotton: Object.freeze({ end: 7.4, lift: [.6, 4.4], cheer: [5.2, 6.4] }),
  beads: Object.freeze({ end: 7.8, lift: [.6, 4], nod: [3.4, 5.6], wave: [5.8, 6.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  parrot: view(7.8, { t: 2, look: [0, 1.8, 0], angle: .35, distance: 4.6, height: .8 }, { t: 5.2, look: [0, 2, 0], angle: -.3, distance: 5.6, height: 1.4 }),
  cotton: view(7.6, { t: 1.8, look: [0, 1.8, 0], angle: -.2, distance: 4.4, height: .8 }, { t: 4.8, look: [0, 1.6, 0], angle: .35, distance: 5.6, height: 1.4 }),
  beads: view(8, { t: 1.8, look: [0, 1.7, 0], angle: .15, distance: 3.8, height: .7 }, { t: 5.2, look: [.4, 1.5, -.4], angle: -.35, distance: 5.8, height: 1.4 }),
});
const TAU_LOOP = Math.PI * 2;
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

/** A ball of cotton thread, a string of beads, and a green parrot that flies to the child. */
function createGifts(THREE, scene, kit) {
  const make = name => { const group = addGroup(THREE, scene, name); return [group, shapesOf(THREE, kit)(group)]; };
  const [cotton, c] = make('Cotton ball'); c.ball(0xfffaf0, 0, 0, 0, .24); c.ball(0xf0e8d8, .14, .08, .08, .1); c.ball(0xf0e8d8, -.12, .1, .06, .11);
  const [beads, b] = make('Bead string'); for (let i = 0; i < 9; i++) b.ball([0x3fc4e8, 0xffd23a, 0x52c46a, 0xe86ab0][i % 4], -.28 + .07 * i, -.14 * Math.sin(i / 8 * Math.PI), 0, .045);
  const [parrot, p] = make('Flying parrot'); p.ball(0x2fae4a, 0, 0, 0, .15, .18, .22); p.ball(0x2fae4a, 0, .2, .14, .12); p.cone(0xf0c040, 0, .18, .29, .05, .13, 5).rotation.x = Math.PI / 2; p.ball(0x2f7ac4, 0, -.04, -.3, .06, .05, .22);
  const wings = [-1, 1].map(s => { const wing = addGroup(THREE, parrot, 'Flying wing', s * .12, .04, 0); shapesOf(THREE, kit)(wing).ball(0x2f8a9a, s * .24, 0, 0, .26, .03, .13); return { wing, s }; });
  const hide = () => { cotton.visible = beads.visible = parrot.visible = false; };
  hide();
  return { cotton, beads, parrot, wings, hide };
}

export function createIslandScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'island'), ...ISLAND_POSE, renderScene: scene, intro: ISLAND_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe8ff, fog: [46, 125], hemisphere: [0xffffff, 0xc8a878, 2.2], sun: { color: 0xfff0d0, intensity: 2.2, position: [5, 9, 3] } });
  const sound = createStorySound(audio), sky = createSky(THREE, scene), { sea } = createIsland(THREE, scene, kit);
  const friends = createIslandFriends(THREE, scene, kit, { sound });
  const child = createPerson(THREE, scene, kit, 'taino', { ...L.child, sound });
  const columbus = createPerson(THREE, scene, kit, 'mapman', { x: L.landing.x, z: L.landing.z, sound });
  const sailor = createPerson(THREE, scene, kit, 'shipmate', { x: L.landing.x + 1.4, z: L.landing.z, sound, look: townLook('man', 2, '#8a6a3a') });
  const crowd = createCrowd(THREE, scene, kit, ISLAND_FOLK, { sound });
  const gifts = createGifts(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 60 });
  const walk = createPathMover([[L.start.x, 0, L.start.z], [-1, 0, -.6], [0, 0, 0]]);
  const come = createPathMover([[L.landing.x, 0, L.landing.z], [.8, 0, -5], [L.meet.x, 0, L.meet.z]]);
  const follow = createPathMover([[L.landing.x + 1.4, 0, L.landing.z], [2.8, 0, -5.4], [3.3, 0, -2.6]]);
  const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = -2;
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  const place = (person, mover, k, yaw, walking) => { const way = mover.progress(k); Object.assign(person.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: walking > .05 ? way.yaw : yaw, walk: walking }); };
  function ashore() { // where the strangers stand once they have landed
    place(columbus, come, 1, face(L.meet, L.child), 0); place(sailor, follow, 1, face({ x: 3.3, z: -2.6 }, L.child), 0);
  }
  function calm() {
    gifts.hide(); resetTravel(child.travel); resetTravel(columbus.travel); resetTravel(sailor.travel);
    if (clock.settled) ashore();
    for (const person of [child, columbus, sailor]) person.update(0);
  }

  function opening(t, dt) {
    const way = walk.progress(smooth(part(t, S.walk)));
    const facing = t < S.look[0] ? -1.9 : t < S.walk[1] - .3 ? way.yaw : t < S.greet[0] ? Math.PI : t < S.wave[0] ? face(L.child, L.meet) : L.child.yaw;
    heading = turnToward(heading, facing, dt);
    Object.assign(child.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.walk[0], S.walk[1] - .3], .4),
      lift: .45 * hold(t, S.bring, .8), wave: hold(t, S.wave, .7) });
    const stride = hold(t, [S.come[0], S.come[1] - .3], .5);
    place(columbus, come, smooth(part(t, S.come)), face(L.meet, L.child), stride);
    place(sailor, follow, smooth(part(t, S.come)), face({ x: 3.3, z: -2.6 }, L.child), stride);
    Object.assign(columbus.travel, { bow: .45 * hold(t, S.greet, .8), lift: .4 * hold(t, S.give, .8) });
    gifts.beads.visible = t > S.give[0] && t < S.give[1];
    gifts.beads.position.set((L.meet.x + L.child.x) / 2, 1.55, (L.meet.z + L.child.z) / 2); gifts.beads.rotation.y = face(L.child, L.meet);
    gifts.cotton.visible = t > S.bring[0] && t < S.bring[1];
    gifts.cotton.position.set(.3, 1.5 + .1 * Math.sin(t * 3), -.25);
    if (clock.passed(.1)) sound('surf');
    if (clock.passed(1)) sound('drum');
    if (clock.passed(S.look[0])) sound('parrot');
    if (clock.passed(S.come[0])) sound('conch');
    if (clock.passed(S.give[0])) { sound('beads'); sparkle(.8, 1.8, -.7, 0xffe07a); }
    if (clock.passed(S.bring[0])) sound('parrot');
    if (clock.passed(S.wave[0])) sound('hello');
  }

  function work(time) {
    if (time >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = child.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.child.yaw });
    if (now === 'parrot') { // it flies a loop round the child and lands on the shoulder
      const k = part(time, I.fly), shoulder = hold(time, [I.fly[0] + 2, I.fly[1] - 1], .9), turn = TAU_LOOP * smooth(part(time, [I.fly[0], I.fly[0] + 2.4]));
      gifts.parrot.visible = k > 0 && k < 1;
      const far = 1 - shoulder, out = smooth(part(time, [I.fly[1] - 1, I.fly[1]]));
      gifts.parrot.position.set(far * (1.7 * Math.sin(turn) - 2.6 * (1 - smooth(part(time, I.fly))) * (1 - out) - 2.6 * out) + shoulder * .42, 1.5 + far * (.7 + .2 * Math.sin(time * 4)), far * 1.1 * Math.cos(turn) * (1 - out) - far * 2.4 * out);
      for (const { wing, s } of gifts.wings) wing.rotation.z = s * .7 * far * Math.sin(time * 9);
      travel.wave = hold(time, I.wave, .8); travel.cheer = hold(time, I.cheer, .8);
      if (trick.passed(I.fly[0])) sound('parrot');
      if (trick.passed(I.wave[0])) { sound('parrot'); sparkle(.5, 2.4, 0, 0x8aff9a, 10); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'cotton') { // soft thread, spun by hand
      const up = hold(time, I.lift, .8);
      travel.lift = .5 * up; travel.cheer = hold(time, I.cheer, .8);
      gifts.cotton.visible = up > .02; gifts.cotton.position.set(Math.sin(L.child.yaw) * .55, .9 + .85 * up, Math.cos(L.child.yaw) * .55); gifts.cotton.rotation.y = time * 1.4; gifts.cotton.scale.setScalar(.001 + up);
      if (trick.passed(I.lift[0])) { sound('bow'); sparkle(0, 2, .5, 0xffffff, 12); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // glass, something never seen here before
      const up = hold(time, I.lift, .8);
      travel.lift = .42 * up; travel.nod = hold(time, I.nod, .6); travel.wave = hold(time, I.wave, .6);
      gifts.beads.visible = up > .02; gifts.beads.position.set(Math.sin(L.child.yaw) * .55, .9 + .8 * up, Math.cos(L.child.yaw) * .55); gifts.beads.rotation.y = L.child.yaw + .5 * Math.sin(time * 1.6); gifts.beads.scale.setScalar(.001 + up);
      if (trick.passed(I.lift[0])) { sound('beads'); sparkle(0, 2, .5, 0x8ae0ff, 14); }
      if (trick.passed(I.nod[0])) sound('beads');
      if (trick.passed(I.wave[0])) sound('hello');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    for (const thing of [child, columbus, sailor, crowd, friends, sea, sky, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, child, columbus, sailor, crowd, friends, sea, sky]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = -2; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const plain = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
  return template.complete({ update, reset, music: MUSIC.island, tapTargets: [
    { id: 'child', object: child.object, hit: child.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[{ ...columbus, id: 'stranger', onTap: () => columbus.onTap() }, ...crowd.targets, ...friends.targets].map(plain),
  ].map(toTapTarget) });
}
