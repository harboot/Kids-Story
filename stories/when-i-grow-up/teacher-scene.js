import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { childrenView, createChild, createWorker } from './cast.js';
import { createChalk } from './chalk.js';
import { CLASSROOM, classroomGround, createClassroom } from './classroom.js';
import { createSpray } from './crops.js';
import { metadata } from './metadata.js';
import { createJoinIn } from './people.js';
import { addSky } from './sky.js';

// Scene 9, "The Teacher": the school bell rings and the children come in. The teacher draws a
// bird on the blackboard; it leaves the board and flies through the classroom. A pupil pours
// into the toy volcano, and pink foam goes whoosh. Then the shy pupil puts up a hand: every
// question is a good question. Every tap on the teacher is the next lesson: another drawing
// that comes alive (butterfly, fish, bird), the volcano, and the giant book with its castle.
const [BX, BY, BZ] = CLASSROOM.board;
export const TEACHER_LAYOUT = Object.freeze({
  eyes: Object.freeze({ eye: Object.freeze([-2.7, 1.4, 3.7]), look: Object.freeze([1, 1.9, -1.5]) }), // what the children see
  hero: Object.freeze({ x: 1.75, z: -1.3, yaw: -.05 }), draw: Object.freeze([.45, -1.95, -2.55]), // where he draws: x, z and the way he looks
  drawing: Object.freeze({ x: BX - .15, y: BY + .15, z: BZ + .09 }),
  girl: Object.freeze({ x: -1.95, z: .9, yaw: 1.7 }), boy: Object.freeze({ x: -2.9, z: 1.8, yaw: 1.75 }), pupil: Object.freeze({ x: 4.5, z: .45, yaw: -1.45 }), shy: Object.freeze({ x: -4.95, z: .2, yaw: 1.4 }),
});
const L = TEACHER_LAYOUT;
export const TEACHER_STEPS = Object.freeze({ bell: [.3, 1.6], enter: [1.2, 3.6], hello: [1.8, 2.7], go: [3, 3.8], draw: [4, 5.6], fly: [5.8, 9.6], back: [6, 6.9], pour: [9, 10], foam: [9.8, 11], fade: [12.4, 13.8], laugh: [10.6, 11.6], ask: [11.9, 12.9], settle: 13.9 });
const S = TEACHER_STEPS;
export const teacherGround = classroomGround;
export const TEACHER_POSE = Object.freeze({ position: [.6, 3.4, 9.6], target: [.2, 1.95, 0], turnLimit: .7 });
export const TEACHER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 6.6, 4.6], angle: .1, distance: 17, height: .2 }, // the school and its bell
    { t: 2, look: [-1.8, 1.7, .6], angle: .15, distance: 8, height: 1.2 }, // good morning
    { t: 3.8, look: [-.4, 2.2, -2], angle: .12, distance: 6.2, height: .6 }, // chalk on the board
    { t: 5.7, look: [-.8, 2.4, -2.2], angle: 0, distance: 6, height: .5 },
    { t: 7.6, look: [0, 2.7, .2], angle: .1, distance: 9.4, height: .6 }, // round the room it flies
    { t: 9.4, look: [3.2, 1.3, .6], angle: -.12, distance: 5.4, height: .9 }, // the volcano
    { t: 11, look: [3, 1.4, .5], angle: -.05, distance: 5.4, height: .9 },
    { t: 12.6, look: [-1.2, 1.6, -.3], angle: .1, distance: 9, height: 1.2 }, // a question
  ],
});
export const LESSONS = Object.freeze({ order: Object.freeze(['draw', 'volcano', 'read']), pictures: Object.freeze(['butterfly', 'fish', 'bird']),
  draw: Object.freeze({ end: 9.2, go: [.2, 1], draw: [1.2, 2.8], back: [3.2, 4.1], fly: [3, 7.8] }), volcano: Object.freeze({ end: 7.2, pour: [.8, 1.9], foam: [1.7, 2.9], fade: [5, 6.7] }), read: Object.freeze({ end: 7, book: [.2, 5.4], open: [.9, 5] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const LESSON_CINEMATICS = Object.freeze({
  draw: view(9.4, { t: 1.4, look: [-.4, 2.3, -2], angle: .1, distance: 6.6, height: .6 }, { t: 3.2, look: [-.4, 2.4, -1.8], angle: .05, distance: 7, height: .6 }, { t: 5, look: [0, 2.7, .2], angle: .05, distance: 9.6, height: .6 }, { t: 7.8, look: [0, 2.5, -.4], angle: 0, distance: 9, height: .6 }),
  volcano: view(7.4, { t: 1.4, look: [3, 1.4, .3], angle: -.1, distance: 6, height: 1 }, { t: 5, look: [2.9, 1.5, .2], angle: .02, distance: 6, height: 1 }),
  read: view(7.2, { t: 1.6, look: [-3.8, 1.4, -1.4], angle: .3, distance: 6.6, height: 1.4 }, { t: 4.8, look: [-3.6, 1.4, -1.4], angle: .2, distance: 6.8, height: 1.4 }),
});
const CHALK = Object.freeze([-2.05, .1, -.25, 0]); // the arm that draws (see `reach` in people.js)
const lerp = (a, b, k) => a + (b - a) * k, lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createTeacherScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'teacher'), ...TEACHER_POSE, renderScene: scene, intro: TEACHER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xd8f0fa, fog: [36, 98], fogColor: 0xe6f4f2, hemisphere: [0xffffff, 0xb8ac98, 2.2], sun: { color: 0xfff2d4, intensity: 2, position: [-5, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x429ae8, mid: 0xa2d8f6, horizon: 0xf2f6e4, sun: { direction: [-.6, .5, -.6], color: 0xfff4c0, size: 4 } });
  const sound = createStorySound(audio), room = createClassroom(THREE, scene, kit, { sound }), chalk = createChalk(THREE, scene, kit, L.drawing);
  const hero = createWorker(THREE, scene, kit, 'teacher', { ...L.hero, sound }), pupil = createWorker(THREE, scene, kit, 'lost', { ...L.pupil, sound }), shy = createWorker(THREE, scene, kit, 'shy-pupil', { ...L.shy, sound });
  const girl = createChild(THREE, scene, kit, 'girl', { ...L.girl, hat: 'teacher', copies: 'cheer', sound }), boy = createChild(THREE, scene, kit, 'boy', { ...L.boy, hat: 'teacher', copies: 'clap', sound }), crowd = [girl, boy, pupil, shy];
  const flask = kit.mesh(new THREE.CylinderGeometry(.035, .1, .24, 10), new THREE.MeshLambertMaterial({ color: 0x8ae0f0, emissive: 0x205060, flatShading: true }), 0, -.1, .06, 1, 1, 1, pupil.joint('rightWrist')); flask.name = 'Flask'; flask.visible = false;
  const drops = createSpray(THREE, scene, 'Pouring', 0x8ae0f0, .05, 14), hand = new THREE.Vector3(), sparkles = createSparkles(THREE, scene, { count: 44 }), spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount: 14, spread: 1, tint }); };
  const D = L.drawing, round = createPathMover([[D.x, D.y, D.z + .1], [D.x - .3, D.y + .1, -1.5], [-3.4, 3.2, .1], [-3.2, 3.2, 2.2], [-.6, 3, 3.1], [2.6, 3.1, 2.4], [4.2, 3.4, .2], [3, 3.6, -1.5], [.8, 3.4, -1.3], [D.x + .2, D.y + .1, -1.7], [D.x, D.y, D.z + .1]], { smoothing: 1 });
  const ways = [[girl, L.girl, createPathMover([[-9.6, 0, 2.1], [-5.6, 0, 2.1], [L.girl.x, 0, L.girl.z]])], [boy, L.boy, createPathMover([[-11, 0, 2.1], [-6, 0, 2.1], [L.boy.x, 0, L.boy.z]])]];

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(), onSettle() { for (const one of [hero, ...crowd]) resetTravel(one.travel); settled(); } });
  const lesson = createActionClock(Math.max(...LESSONS.order.map(key => LESSONS[key].end)), { onEnd() { resetTravel(hero.travel); joining.rest(); settled(); } }), joining = createJoinIn(crowd);
  const ready = () => clock.settled && !lesson.active && !hero.busy;
  let next = 0, now = 'draw', pictures = 0, heading = 0, flying = 0, pouring = 0, stepNow = 0;
  const story = {
    cinematic: () => (ready() ? LESSON_CINEMATICS[LESSONS.order[next]] : null),
    onTap() { sound('hello'); if (!ready()) return; now = LESSONS.order[next]; next = (next + 1) % LESSONS.order.length; hero.gear.holding = now === 'draw' ? 'chalk' : now === 'read' ? 'book' : null; lesson.start(); },
  };
  function settled() { Object.assign(room, { foam: 0, whoosh: 0, open: 0, ring: 0 }); chalk.drawn = chalk.there = 1; chalk.fly(0); hero.gear.holding = null; pouring = 0; }
  /** The drawing leaves the board, flies round the room and settles back into the board; `t` with its window. */
  function flight(t, window) {
    const { position, yaw } = round.progress(smooth(span(t, window))); flying = t < window[0] ? yaw : turnToward(flying, yaw, stepNow, 6.5); const size = hold(t, [window[0] - .3, window[1] - .1], .5); chalk.fly(size, position, flying, .15 * Math.sin(t * 2)); chalk.there = 1 - smooth(span(t, [window[0] - .3, window[0] + .2])) + smooth(span(t, [window[1] - .1, window[1] + .4]));
  }
  const walkTo = (there, back) => { const k = there * (1 - back); return [lerp(L.hero.x, L.draw[0], k), lerp(L.hero.z, L.draw[1], k)]; }, draws = t => { hero.aim = [CHALK[0] + .16 * Math.sin(t * 5), CHALK[1] + .14 * Math.cos(t * 4), CHALK[2], 0]; };

  function opening(t, step) {
    const T = hero.travel, [x, z] = walkTo(smooth(span(t, S.go)), smooth(span(t, S.back))), want = t < S.go[0] - .1 ? -.7 : t < S.draw[1] + .1 ? L.draw[2] : t < S.back[1] - .3 ? .9 : t < S.laugh[1] ? .75 : t < S.ask[1] + .2 ? -1.1 : L.hero.yaw;
    heading = t < .05 ? -.7 : turnToward(heading, want, step, 4); draws(t); hero.gear.holding = 'chalk';
    Object.assign(T, { weight: 1, x, z, yaw: heading, walk: Math.max(hold(t, [S.go[0], S.go[1] - .25], .2), hold(t, [S.back[0], S.back[1] - .25], .2)), wave: Math.max(hold(t, S.hello, .5) * (t < 3.4 ? 1 : 0), hold(t, [S.ask[0] + .5, S.ask[1]], .7)), reach: hold(t, [S.go[1] - .2, S.draw[1]], .6), clap: hold(t, S.laugh, .7) });
    ways.forEach(([one, place, way], i) => { const from = S.enter[0] + i * .15, k = way.progress(smooth(span(t, [from, S.enter[1] + i * .15]))); Object.assign(one.travel, { weight: 1, x: k.position[0], z: k.position[2], yaw: lerpAngle(k.yaw, place.yaw, smooth(span(t, [S.enter[1] - .5, S.enter[1] + .3]))), walk: hold(t, [from, S.enter[1] - .25], .25) }); });
    chalk.drawn = Math.max(0, Math.min(1, span(t, S.draw))); if (t > S.fly[0] - .4) flight(t, S.fly); else { chalk.there = 1; chalk.fly(0); }
    room.ring = hold(t, S.bell, .4); pouring = hold(t, [S.pour[0] + .3, S.pour[1]], .3); room.foam = smooth(span(t, S.foam)) * (1 - smooth(span(t, S.fade))); room.whoosh = hold(t, [S.foam[0], S.laugh[1]], .6); pupil.travel.reach = hold(t, S.pour, .6); shy.travel.wave = hold(t, S.ask, .7);
    if (clock.passed(S.bell[0])) sound('schoolBell');
    if (clock.passed(S.hello[0]) || clock.passed(S.ask[0])) sound('hello');
    for (const at of [0, .55, 1.1]) if (clock.passed(S.draw[0] + at)) sound('chalk');
    if (clock.passed(S.fly[0])) { sound('birds'); sparkle(D.x, D.y, D.z + .4, 0xffffff); }
    if (clock.passed(S.fly[0] + 1.8)) sound('flutter');
    if (clock.passed(S.pour[0] + .3)) sound('bubbles');
    if (clock.passed(S.foam[0])) { sound('fizz'); sparkle(CLASSROOM.volcano[0], 1.8, CLASSROOM.volcano[1], 0xff9ac8); }
    if (clock.passed(S.laugh[0])) sound('giggle');
    if (clock.passed(S.ask[0] + .7)) sound('ding');
    girl.travel.cheer = Math.max(hold(t, [S.fly[0] + .3, S.fly[0] + 1.6], .7), hold(t, S.laugh, .7)); boy.travel.clap = hold(t, S.laugh, .7); shy.travel.clap = 0;
  }

  function work(n) {
    if (n >= LESSONS[now].end) { lesson.stop(); return; }
    const T = hero.travel, I = LESSONS[now], cheer = (from, to) => { girl.travel.cheer = pupil.travel.cheer = hold(n, [from, to], .7); boy.travel.clap = shy.travel.clap = hold(n, [from + .1, to], .7); }; Object.assign(T, { weight: 1, x: L.hero.x, z: L.hero.z });
    if (now === 'draw') { // wipe the board, draw something new, and off it flies
      const [x, z] = walkTo(smooth(span(n, I.go)), smooth(span(n, I.back))), at = hold(n, [.1, I.back[0] - .1], .9); Object.assign(T, { x, z, yaw: lerpAngle(L.hero.yaw, L.draw[2], at), walk: Math.max(hold(n, [I.go[0], I.go[1] - .25], .2), hold(n, [I.back[0], I.back[1] - .25], .2)), reach: hold(n, [I.go[1] - .3, I.draw[1]], .6), wave: hold(n, [4.6, 5.8], .7) }); draws(n);
      if (lesson.passed(I.draw[0] - .1)) { chalk.picture = LESSONS.pictures[pictures % 3]; pictures++; }
      if (n < I.draw[0] - .1) { chalk.drawn = 1; chalk.there = 1 - smooth(span(n, [.2, .9])); } else { chalk.drawn = Math.max(0, Math.min(1, span(n, I.draw))); chalk.there = 1; if (n > I.fly[0] - .4) flight(n, I.fly); } cheer(4, 5.8);
      for (const at of [0, .55, 1.1]) if (lesson.passed(I.draw[0] + at)) sound('chalk');
      if (lesson.passed(I.fly[0])) { sound(chalk.picture === 'fish' ? 'bubbles' : chalk.picture === 'bird' ? 'birds' : 'flutter'); sparkle(D.x, D.y, D.z + .4, 0xffffff); }
      if (lesson.passed(I.fly[1] + .1)) { sound('chime'); sparkle(D.x, D.y, D.z + .4, 0xffe07a); }
    } else if (now === 'volcano') {
      T.yaw = lerpAngle(L.hero.yaw, .75, hold(n, [.1, 5], .8)); T.cheer = hold(n, [2.2, 3.6], .7); pupil.travel.reach = hold(n, I.pour, .6); pouring = hold(n, [I.pour[0] + .3, I.pour[1]], .3); room.foam = smooth(span(n, I.foam)) * (1 - smooth(span(n, I.fade))); room.whoosh = hold(n, [I.foam[0], 4.4], .6); cheer(3.2, 4.8);
      if (lesson.passed(I.pour[0] + .3)) sound('bubbles');
      if (lesson.passed(I.foam[0])) { sound('fizz'); sparkle(CLASSROOM.volcano[0], 1.8, CLASSROOM.volcano[1], 0xff9ac8); }
      if (lesson.passed(3)) sound('giggle');
    } else { // he reads aloud, and the giant book opens
      T.yaw = lerpAngle(L.hero.yaw, -.85, hold(n, [.1, 5.4], .8)); T.carry = .95 * hold(n, I.book, .7); room.open = smooth(span(n, [I.open[0], I.open[0] + 1.6])) * (1 - smooth(span(n, [I.open[1], I.open[1] + 1.6]))); cheer(2.4, 4.2);
      if (lesson.passed(I.open[0]) || lesson.passed(I.open[1])) sound('pages');
      if (lesson.passed(I.open[0] + 1)) { sound('chime'); sparkle(CLASSROOM.book[0], 1.7, CLASSROOM.book[1], 0xffd84a); }
    }
    joining.soften();
  }

  function update(dt) {
    const step = stepNow = dt > 0 ? dt : 0, t = clock.update(step); pupil.aim = [-2.15, -.1, -.2, .2]; flask.visible = pupil.pose('reach') > .2;
    if (!clock.settled) opening(t, step); else { const n = lesson.update(step); joining.update(step); if (lesson.active) work(n); }
    for (const thing of [hero, ...crowd, room, chalk, sky, sparkles]) thing.update(step);
    pupil.joint('rightWrist').getWorldPosition(hand); const [vx, vz] = CLASSROOM.volcano; hand.y -= 1.2; drops.update(step, pouring, hand, [vx - hand.x, vz - hand.z], .06, .25); drops.object.position.y = 1.2;
  }
  function reset() {
    for (const thing of [clock, lesson, hero, ...crowd, room, chalk, sky, joining, drops]) thing.reset();
    sparkles.clear(); settled(); next = pictures = flying = 0; now = 'draw'; heading = -.7; hero.aim = [...CHALK];
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music: MUSIC.teacher, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    ...[girl, boy, pupil, shy, ...room.targets].map(targetOf),
  ].map(toTapTarget) }) };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
