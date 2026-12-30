import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createBrushFilm } from './brush-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { bathGround, createBathroomFriends } from './bathroom-friends.js';
import { createBathroom } from './bathroom.js';
import { createBubbles, createToothbrush, createTools } from './brushing.js';
import { momoPose } from './camera.js';
import { metadata } from './metadata.js';
import { createMomo } from './momo.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { arc, createKit, hopSquash, lerp } from './props.js';

// Scene 3, "Brush, Brush, Brush": Momo combs his wool with a toothbrush at the mirror. Kirana comes
// in, giggles and shows him: paste on the brush, round and round until the room is full of
// bubbles, a rinse, and a smile that shines. Every tap on Momo is the next game: a beard of
// foam, a ride in a giant bubble, a smile in the hand mirror.
export const BRUSH_LAYOUT = Object.freeze({ momo: Object.freeze({ x: 0, z: 0, yaw: .1 }), kirana: Object.freeze({ x: 2.25, z: .3, yaw: -.3 }), basin: Object.freeze([.1, -3.3]), door: Object.freeze([5.8, -1.3]) });
const L = BRUSH_LAYOUT;
export const BRUSH_STEPS = Object.freeze({ hair: [-1, 3.9], enter: [1.3, 3.8], no: [3.6, 4.9], come: [4.2, 5.4], paste: [5.4, 6.7], scrub: [6.8, 10.1], rinse: [10.2, 11.2], shine: [11.2, 13], bloom: [12.1, 12.9], cheer: [12.7, 13.3], settle: 13.95 });
const S = BRUSH_STEPS;
export const brushGround = (x, z) => Math.max(bathGround(x, z), Math.hypot(x - L.kirana.x, z - L.kirana.z) < .7 ? 1.9 : 0);
export const BRUSH_POSE = momoPose([0, 0, 0], { orbitGround: brushGround, turnLimit: .7 });
export const BRUSH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.1, 1.8, -3.4], angle: .2, distance: 5.2, height: .8 }, // what a fine comb!
    { t: 2, look: [.2, 1.7, -3.2], angle: 0, distance: 4.8, height: .8 },
    { t: 3.8, look: [1.2, 1.3, -1.5], angle: -.1, distance: 5.4, height: 1.1 }, // Kirana giggles
    { t: 5.6, look: [.7, 1.3, .1], angle: .1, distance: 4.9, height: .9 }, // paste on the brush
    { t: 8.4, look: [.8, 1.5, 0], angle: -.12, distance: 5.3, height: .8 }, // round and round
    { t: 11, look: [.1, 1.1, .4], angle: .05, distance: 3.9, height: .6 }, // how they shine!
    { t: 12.8, look: [0, 1.6, 0], angle: .08, distance: 4.8, height: .8 }, // his third flower
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['beard', 'bubble', 'shine']),
  beard: Object.freeze({ end: 8.2, scrub: [.4, 3], foam: [.8, 6.2], proud: [3.4, 6], cheer: [6.7, 7.4] }),
  bubble: Object.freeze({ end: 8, blow: [.3, 1.7], float: [1.4, 5.4], pop: 6.6, cheer: [6.8, 7.3] }),
  shine: Object.freeze({ end: 6.8, mirror: [.2, 5.2], grin: [1.1, 5], glints: Object.freeze([1.7, 2.9, 4.1]), cheer: [5.4, 6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  beard: view(8.3, { t: 1.6, look: [0, 1.2, .3], angle: .15, distance: 4.6, height: .8 }, { t: 5.8, look: [0, 1.2, .2], angle: -.15, distance: 4.8, height: .7 }),
  bubble: view(8.1, { t: 1.6, look: [0, 1.6, 0], angle: .15, distance: 6, height: .6 }, { t: 5.4, look: [0, 2.4, 0], angle: -.15, distance: 6.8, height: .2 }),
  shine: view(6.9, { t: 1.5, look: [.1, 1.1, .4], angle: .1, distance: 4, height: .6 }, { t: 4.6, look: [.1, 1.1, .4], angle: -.1, distance: 4, height: .6 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
// The brush in Momo's own space: its head and the hand that holds it, at his teeth and in his wool.
const TEETH = [[0, .66, 1.17], [1, .66, .5]], HAIR = [[.1, 1.72, .3], [1, 1.24, .1]];
const MOUTH = { up: .07, ahead: .24 }; // Kirana's mouth: above her neck joint, in front of her

export function createBrushScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'brush'), ...BRUSH_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene);
  setupSceneLighting(THREE, scene, { sky: 0xc4ecf6, hemisphere: [0xf8feff, 0xa8ccd4, 2.25], sun: { color: 0xfff4dc, intensity: 1.9, position: [-4, 8, 7] } });
  const sound = createStorySound(audio);
  createBathroom(THREE, scene, kit);
  const friends = createBathroomFriends(THREE, scene, kit, { sound }), tools = createTools(THREE, scene, kit), bubbles = createBubbles(THREE, scene);
  const momo = createMomo(THREE, scene, kit, { sound }), kirana = createPerson(THREE, scene, kit, 'kirana', { ...L.kirana, sound }), sparkles = createSparkles(THREE, scene, { count: 90 });
  const brush = createToothbrush(THREE, momo.object, kit, 'Momo toothbrush', 0xf2705a), hers = createToothbrush(THREE, scene, kit, 'Kirana toothbrush', 0x58b4d8);
  const enter = createPathMover([[L.door[0], 0, L.door[1]], [4, 0, -1.4], [L.kirana.x, 0, L.kirana.z]]);

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createBrushFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => !film.playing && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = -1.4, turned = .5, foamy = 0, hand = 0; // hand: how big her brush is
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, wrist = new THREE.Vector3(), mouth = new THREE.Vector3(), sparkle = (x, y, z, tint, amount = 14, options = {}) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint, ...options });
  const tool = (object, [x, y, z], size, [rx, ry, rz] = [0, 0, 0]) => { object.visible = size > .02; object.position.set(x, y, z); object.rotation.set(rx, ry, rz); object.scale.setScalar(Math.max(.02, size)); };
  /** Momo's brush between his wool (k = 0) and his teeth (k = 1), going round at `turn` radians. */
  function brushAt(k, turn, size, paste, sweep = 0) {
    const mix = i => [0, 1, 2].map(n => lerp(HAIR[i][n], TEETH[i][n], k)), head = mix(0), hold = mix(1), r = .075;
    head[0] += r * Math.cos(turn) * k + sweep; head[1] += r * Math.sin(turn) * k; hold[0] += r * .5 * Math.cos(turn) * k + sweep * .6; hold[1] += r * .5 * Math.sin(turn) * k; brush.hold(head, hold, size, paste);
  }
  function calm() {
    momo.set({ ...L.momo, flowers: 3 }); momo.update(0); resetTravel(kirana.travel); kirana.update(0); brush.object.visible = false; foamy = hand = 0; for (const object of Object.values(tools)) object.visible = false; bubbles.giant.visible = false; friends.state.shine = 0;
  }
  /** Her brush runs from her mouth through her right hand. */
  function follow() {
    hers.object.visible = hand > .02; if (!hers.object.visible) return;
    const { x, z } = kirana.object.position, yaw = kirana.object.rotation.y; kirana.object.updateWorldMatrix(true, true);
    kirana.joint('rightWrist').getWorldPosition(wrist); kirana.joint('head').getWorldPosition(mouth); mouth.set(x + Math.sin(yaw) * MOUTH.ahead, mouth.y + MOUTH.up, z + Math.cos(yaw) * MOUTH.ahead);
    hers.hold(mouth.toArray(), wrist.toArray(), .42 * hand, 0);
  }

  function opening(t, dt) {
    const [bx, bz] = L.basin, joy = hold(t, S.cheer, .4), come = smooth(part(t, S.come)), hop = part(t, S.come) * 3 % 1, hair = hold(t, S.hair, .3), scrub = hold(t, S.scrub, .3), shine = hold(t, S.shine, .3);
    turned = turnToward(turned, t < S.no[0] - .3 ? .5 : t < S.come[0] ? 1 : L.momo.yaw, dt, 4);
    const pose = { flowers: 2 + smooth(part(t, S.bloom)), x: bx * (1 - come), z: bz * (1 - come), yaw: turned, y: arc(part(t, S.come) < 1 ? hop : 0, .45), squash: hopSquash(hop, t, S.come) + .02 * scrub * Math.sin(t * 7), roll: .08 * hair * Math.sin(t * 4),
      right: Math.max(.95 * hair, .3 * hold(t, [S.come[0], S.rinse[1]], .4), joy), left: Math.max(.3 * hold(t, S.rinse, .3), joy), joy: Math.max(hair, joy, hold(t, [7.6, 9.4], .3)), open: .3 * hold(t, [S.no[0], S.come[0]], .2), grin: Math.max(scrub, shine) };
    foamy = .55 * smooth(part(t, [S.scrub[0] + .3, S.scrub[1] - .4])) * (1 - smooth(part(t, [S.rinse[0] + .2, S.rinse[1] - .2]))); pose.foam = foamy; momo.set(pose);
    brushAt(smooth(part(t, [S.hair[1], S.come[1]])), t * 7 * smooth(part(t, [S.scrub[0], S.scrub[0] + .4])), 1 - smooth(part(t, [S.scrub[1], S.scrub[1] + .3])), smooth(part(t, [S.paste[0] + .6, S.paste[1] - .2])) * (1 - smooth(part(t, [S.scrub[0] + .4, S.scrub[0] + 1.6]))), .2 * hair * Math.sin(t * 4));
    // Kirana: in at the door, "not your hair!", and she brushes too.
    const place = enter.progress(smooth(part(t, S.enter))), walking = t > S.enter[0] && t < S.enter[1] - .25;
    heading = turnToward(heading, walking || t < S.enter[0] ? place.yaw : t < S.come[0] ? Math.atan2(bx - L.kirana.x, bz - L.kirana.z) : t < S.paste[1] ? -1.1 : L.kirana.yaw, dt, 5);
    Object.assign(kirana.travel, { weight: 1, x: place.position[0], z: place.position[2], yaw: heading, walk: hold(t, [S.enter[0], S.enter[1] - .3], .3), giggle: hold(t, [2.8, 3.9], .5), point: hold(t, [4, 5], .4), weave: hold(t, S.paste, .4), brush: hold(t, [S.scrub[0], S.scrub[1] - .3], .5), cheer: hold(t, [12.2, 13], .5) });
    hand = hold(t, [S.scrub[0], S.scrub[1] - .3], .4);
    // The tube flies over from her hands, squeezes and flies back; the cup for the rinse.
    const u = part(t, S.paste), over = smooth(u * 3) * (1 - smooth(u * 3 - 2)), press = hold(t, [S.paste[0] + .5, S.paste[1] - .5], .15);
    tool(tools.tube, [lerp(1.7, .12, over), lerp(1.1, 1.36, over), lerp(.5, 1.34, over)], .9 * hold(t, [S.paste[0], S.paste[1] - .2], .2) * (1 - .1 * press), [0, 0, -.15 * over]);
    const sip = hold(t, [S.rinse[0], S.rinse[1] - .25], .25); tool(tools.cup, [.42, .55 + .26 * sip, 1.28], sip, [0, 0, .7 * sip]);
    friends.state.shine = shine;

    if (passed(.1) || passed(1.7)) sound('comb');
    if (passed(S.enter[0])) sound('steps');
    if (passed(2.9)) sound('giggle');
    if (passed(S.no[0])) sound('uhoh');
    if (passed(S.come[0]) || passed(4.8)) sound('hop');
    if (passed(S.paste[0] + .5)) sound('squeeze');
    if (passed(S.scrub[0]) || passed(8.7)) sound('scrub');
    if (passed(8)) sound('bubble');
    if (passed(S.rinse[0])) sound('gargle');
    if (passed(S.shine[0] + .3)) { sound('shine'); glint(); }
    if (passed(S.bloom[0] + .1)) { sound('bloom'); sparkle(0, 2, .5, 0xa98af0, 22); }
    if (passed(S.cheer[0])) sound('cheer');
  }
  const glint = () => { sparkle(.1, .8, 1.35, 0xffffff, 12, { spread: .5, size: .16 }); sparkle(.25, .85, 1.35, 0xfff2a0, 6, { spread: .4, size: .22 }); };

  function work(n) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], joy = hold(n, I.cheer, .5), pose = { ...L.momo, flowers: 3, left: joy, right: joy, joy, open: .7 * joy };
    foamy = 0;
    if (now === 'beard') { // a beard like a wise old wizard
      const scrub = hold(n, I.scrub, .4), proud = hold(n, I.proud, .7); foamy = pose.foam = smooth(part(n, [I.foam[0], 3.2])) * (1 - smooth(part(n, [I.foam[1], I.foam[1] + .5]))); pose.grin = scrub; pose.right = Math.max(joy, .3 * scrub, .22 * proud); pose.left = Math.max(joy, .22 * proud);
      brushAt(1, n * 7, scrub, 0); pose.lean = -.1 * proud; pose.roll = .06 * proud * Math.sin(n * 2.6); pose.joy = Math.max(joy, proud); kirana.travel.giggle = hold(n, [3, 5.8], .7);
      if (trick.passed(I.scrub[0]) || trick.passed(1.9)) sound('scrub');
      if (trick.passed(I.proud[0])) sound('giggle');
      if (trick.passed(I.foam[1])) { sound('pop'); sparkle(0, .8, 1.3, 0xffffff, 24, { spread: 1 }); }
    } else if (now === 'bubble') { // up he goes in the biggest bubble of all
      const float = hold(n, I.float, 1.3), grown = smooth(part(n, I.blow)), whole = n < I.pop; Object.assign(pose, { y: 1.3 * float, roll: .1 * float * Math.sin(n * 1.7), yaw: L.momo.yaw + .3 * float * Math.sin(n * 1.1), open: Math.max(pose.open, .8 * float), step: .6 * float, left: Math.max(joy, .5 * float), right: Math.max(joy, .5 * float), squash: .12 * hold(n, [I.pop, I.pop + .06], .1) });
      const { giant } = bubbles; giant.visible = whole && grown > .02; giant.position.set(0, pose.y + 1.24 * grown, 0); giant.scale.set(1.72 * Math.max(.02, grown) * (1 + .03 * Math.sin(n * 3)), 1.62 * Math.max(.02, grown) * (1 - .03 * Math.sin(n * 3)), 1.72 * Math.max(.02, grown)); foamy = .5 * float; kirana.travel.lift = hold(n, [2.4, 5], .7);
      if (trick.passed(I.blow[0])) sound('bubble');
      if (trick.passed(I.float[0])) sound('balloon');
      if (trick.passed(I.pop)) { sound('pop'); sparkle(0, 1.3, 0, 0xbfe8ff, 26, { sphere: 2.6, life: .8 }); }
    } else { // look at all those teeth
      const up = hold(n, I.mirror, .7); pose.grin = hold(n, I.grin, .4); pose.right = Math.max(joy, .3 * up); pose.lean = .06 * up; pose.roll = .06 * up * Math.sin(n * 2); friends.state.shine = pose.grin; kirana.travel.cheer = hold(n, [3, 4.8], .7);
      tool(tools.mirror, [1.18, 1.15 + .15 * up, 1.25], up, [0, .45, -.1]);
      if (trick.passed(I.mirror[0])) sound('hello');
      for (const at of I.glints) if (trick.passed(at)) { sound('shine'); glint(); }
    }
    momo.set(pose);
    if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, 0, 0xffd24a); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step);
    if (film.playing) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t);
    passed = () => false;
    for (const thing of [momo, kirana, friends, sparkles]) thing.update(step);
    follow(); bubbles.show(Math.min(1, foamy * 1.9), step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [trick, momo, kirana, friends, bubbles]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = -1.4; turned = .5; calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  calm(); momo.set({ ...L.momo, flowers: 10, wrap: 1, foam: 1, grin: 1 }); momo.update(0); brushAt(1, 0, 1, 1); hers.hold([0, 0, 0], [1, 0, 0], 1, 1); for (const object of Object.values(tools)) object.visible = true; friends.update(0);
  mergeColoredParts(THREE, scene); // while everything is shown
  reset();
  return { ...template.complete({ update, reset, music: MUSIC.brush, tapTargets: [
    { id: 'momo', object: momo.object, hit: momo.hit, cinematic: story.cinematic, onTap: story.onTap },
    ...[kirana, ...friends.targets].map(({ id, object, hit, onTap }) => ({ id, object, hit, onTap })),
  ].map(toTapTarget) }), watch: film };
}
