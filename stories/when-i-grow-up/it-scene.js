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
import { LAB, codeSpot, createLab, labGround } from './lab.js';
import { metadata } from './metadata.js';
import { createJoinIn } from './people.js';
import { createPet } from './pets.js';
import { DANCES, createBug, createRobot, createRocket } from './robot.js';
import { addSky } from './sky.js';

// Scene 6, "The IT Engineer": an evening in the robot lab. The helper robot turns in circles,
// its lamps red. The engineer types and the robot's code floats out of her screens as blocks
// of light; one block blinks, and out of it comes a tiny bug. It lands on her hand and flies
// off to live on the plant, the block clicks into place, light runs through the servers to the
// robot, and the robot turns green and dances. Every tap on her is the next idea: a new dance,
// a rocket that flies out of the big screen, and a toy from the 3D printer.
export const IT_LAYOUT = Object.freeze({
  eyes: Object.freeze({ eye: Object.freeze([-2.3, 1.35, 3.3]), look: Object.freeze([.35, 1.75, -.2]) }), // what the children see
  hero: Object.freeze({ x: .3, z: -.2, yaw: .3 }), type: LAB.desk[2],
  girl: Object.freeze({ x: -1.75, z: .55, yaw: .95 }), boy: Object.freeze({ x: -2.85, z: 1.35, yaw: 1.15 }), coder: Object.freeze({ x: LAB.beanbag[0], z: LAB.beanbag[1] + .1, yaw: .55 }),
  robot: Object.freeze({ x: 2.5, z: 1.3, yaw: -.2 }), circle: Object.freeze([1.9, 2.1, .9]), // the robot's muddled round: x, z, radius
  bug: Object.freeze([LAB.plant[0], 1.95, LAB.plant[1]]), cat: Object.freeze({ x: LAB.cushion[0], z: LAB.cushion[1], yaw: -.6 }),
});
const L = IT_LAYOUT;
export const IT_STEPS = Object.freeze({ oh: [1.7, 2.7], type: [2.9, 5.2], code: [3.3, 5], bug: [5.4, 7], hand: [5.6, 7.9], fly: [8, 9.1], fix: [7.9, 8.6], flow: [8.6, 9.9], green: [9.7, 10.2], home: [10, 11], dance: [10.8, 12.8], settle: 13.8 });
const S = IT_STEPS;
export const itGround = labGround;
export const IT_POSE = Object.freeze({ position: [.9, 3.3, 9.6], target: [.3, 2, 0], turnLimit: .7 });
export const IT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 5.2, 4.6], angle: .12, distance: 16, height: .6 }, // the lab from outside
    { t: 2, look: [1.7, 1.1, 1.7], angle: .12, distance: 6.2, height: 1.2 }, // round and round
    { t: 3.3, look: [.8, 1.7, -.3], angle: -.1, distance: 5.6, height: .8 }, // she types
    { t: 5.2, look: [2.3, 2.7, -1], angle: -.05, distance: 6.2, height: .4 }, // the code
    { t: 6.8, look: [.6, 2, 0], angle: .12, distance: 4.8, height: .4 }, // a bug!
    { t: 8.3, look: [1.5, 2.4, -.8], angle: .05, distance: 6.6, height: .7 }, // it fits
    { t: 10, look: [2.6, 1.2, 1], angle: .05, distance: 6, height: 1 }, // green light
    { t: 12, look: [1.3, 1.5, .6], angle: .1, distance: 6.6, height: 1.1 },
  ],
});
export const IDEAS = Object.freeze({ order: Object.freeze(['dance', 'rocket', 'print']), type: Object.freeze([.3, 1.3]),
  dance: Object.freeze({ end: 6.6, swap: [1.1, 2.3], play: [2.2, 5.2] }), rocket: Object.freeze({ end: 8, fly: [1.9, 7] }), print: Object.freeze({ end: 7, clear: [.2, .9], print: [1.3, 4], hop: [4.3, 5.8] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const IDEA_CINEMATICS = Object.freeze({
  dance: view(6.8, { t: 1.3, look: [2, 2.2, -.4], angle: 0, distance: 7.4, height: .8 }, { t: 3, look: [2, 1.3, .9], angle: .05, distance: 6.2, height: 1 }, { t: 5.2, look: [2, 1.3, .9], angle: .15, distance: 6.2, height: 1 }),
  rocket: view(8.2, { t: 1.4, look: [-1.8, 3, -2], angle: .1, distance: 9, height: .4 }, { t: 6.4, look: [-.2, 2.8, -.8], angle: .02, distance: 10, height: .5 }),
  print: view(7.2, { t: 1.4, look: [4.4, 1.5, .8], angle: -.15, distance: 4.8, height: .9 }, { t: 5.6, look: [4.2, 1.5, .8], angle: -.05, distance: 5, height: .9 }),
});
const HAND = Object.freeze([-1.7, -.1, -.4, 0]); // the hand she holds out to the bug
const lerp = (a, b, k) => a + (b - a) * k, lerpAngle = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createItScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'it-engineer'), ...IT_POSE, renderScene: scene, intro: IT_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x3a4a8c, fog: [26, 90], fogColor: 0x4a4a8a, hemisphere: [0xf4f4ff, 0x9a90c0, 2.1], sun: { color: 0xffeed8, intensity: 1.5, position: [-4, 9, 9] } });
  const sky = addSky(THREE, scene, { top: 0x101c4c, mid: 0x2c3c80, horizon: 0x7a64a8, sun: { direction: [-.45, .62, -.6], color: 0xfff6d8, size: 5 }, clouds: { color: 0x7a80b8, emissive: 0x2a3060 } });
  const sound = createStorySound(audio), lab = createLab(THREE, scene, kit, { sound }), { code } = lab;
  const hero = createWorker(THREE, scene, kit, 'it-engineer', { ...L.hero, sound }), coder = createWorker(THREE, scene, kit, 'coder', { ...L.coder, sound });
  const girl = createChild(THREE, scene, kit, 'girl', { ...L.girl, hat: 'robot', copies: 'cheer', sound }), boy = createChild(THREE, scene, kit, 'boy', { ...L.boy, hat: 'robot', copies: 'clap', sound }), crowd = [girl, boy, coder];
  const robot = createRobot(THREE, scene, kit, { ...L.robot, sound }), bug = createBug(THREE, scene, kit, { home: L.bug, sound }), rocket = createRocket(THREE, scene, kit), cat = createPet(THREE, scene, kit, 'cat', { ...L.cat, sound });
  const sparkles = createSparkles(THREE, scene, { count: 44 }), spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount: 14, spread: 1, tint }); };
  const [sx, sy] = LAB.screen, round = createPathMover([[sx, sy, LAB.back + .4], [-4, 4, -2.4], [-4.1, 3.7, .6], [-2.2, 3.5, 2.4], [1, 3.5, 2.7], [3.6, 3.8, 1.4], [4.2, 4.1, -.8], [2.6, 4.4, -2.8], [0, 4.2, -3.6], [sx, sy, LAB.back + .4]], { smoothing: 1 });

  const sitDown = () => { coder.travel.sit = 1; coder.travel.weight = 1; };
  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy || reducedMotion(), onSettle() { for (const one of [hero, ...crowd]) resetTravel(one.travel); sitDown(); settled(); } });
  const idea = createActionClock(Math.max(...IDEAS.order.map(key => IDEAS[key].end)), { onEnd: endIdea }), joining = createJoinIn(crowd);
  const ready = () => clock.settled && !idea.active && !hero.busy;
  let next = 0, now = 'dance', dances = 0, heading = L.hero.yaw, angle = 0, time = 0, flying = 0, printed = 0;
  const story = {
    cinematic: () => (ready() ? IDEA_CINEMATICS[IDEAS.order[next]] : null),
    onTap() {
      sound('hello'); if (!ready()) return;
      now = IDEAS.order[next]; next = (next + 1) % IDEAS.order.length; if (now === 'dance') { dances++; code.next = code.order.map(place => (place * 3 + dances) % LAB.code.count); } idea.start();
    },
  };
  /** Everything mended: the code in a row, the robot green on its spot, the bug on the plant. */
  function settled() {
    Object.assign(lab, { calm: 1, flow: 0, disco: 0, working: 0, hop: 0, print: printed }); Object.assign(code, { out: 1, bad: 0 }); lab.picture('smile');
    Object.assign(robot, { mood: 1, dance: 0, twirl: 0, spot: { ...L.robot } }); bug.at = [...L.bug]; bug.size = 1; rocket.show(0, 0);
  }
  function endIdea() { resetTravel(hero.travel); joining.rest(); sitDown(); code.order = code.next; code.swap = 0; if (now === 'print') printed = 1; settled(); }
  const typing = k => { hero.travel.carry = (.86 + .05 * Math.sin(time * 9)) * k; };

  const hand = new THREE.Vector3(), [blockX, blockY, blockZ] = codeSpot(LAB.code.bug);
  function opening(t, step) {
    const T = hero.travel, want = t < S.oh[0] - .3 ? L.type : t < S.type[0] - .3 ? .75 : t < S.hand[0] - .3 ? L.type : t < S.fix[1] ? .75 : L.hero.yaw;
    heading = t < .05 ? L.type : turnToward(heading, want, step, 3.4);
    Object.assign(T, { weight: 1, x: L.hero.x, z: L.hero.z, yaw: heading, reach: hold(t, S.hand, .7), wave: hold(t, [S.fix[1] - .1, S.fix[1] + .5], .7), cheer: hold(t, [S.dance[0], S.dance[1] - .5], .7) });
    typing(Math.max(hold(t, [0, S.oh[0] - .7], .5), hold(t, S.type, .5))); hero.aim = [...HAND];
    // The muddled robot: round and round, until the light reaches it; then home to dance.
    const speed = 2.3 * (1 - smooth(span(t, [S.flow[1] - .7, S.green[0]]))), [cx, cz, r] = L.circle; angle += speed * step; const driven = smooth(span(t, S.home)), { spot: at } = robot;
    at.x = lerp(cx + r * Math.cos(angle), L.robot.x, driven); at.z = lerp(cz + r * Math.sin(angle), L.robot.z, driven); at.yaw = t < S.green[0] ? -angle : turnToward(at.yaw, L.robot.yaw, step, 3.4);
    robot.mood = smooth(span(t, S.green)); robot.dance = hold(t, S.dance, .7); robot.twirl = DANCES[0](span(t, S.dance)); lab.calm = robot.mood; lab.flow = span(t, S.flow); lab.disco = hold(t, S.dance, .8);
    // The code flies out; the bug's block blinks, then clicks into the row.
    code.out = smooth(span(t, S.code)); code.bad = smooth(span(t, [S.code[1] - .5, S.code[1]])) * (1 - smooth(span(t, S.fix)));
    hero.joint('rightWrist').getWorldPosition(hand); hand.y += .22; const out = smooth(span(t, S.bug)), away = smooth(span(t, S.fly)), loop = Math.sin(out * Math.PI) * .35;
    bug.size = smooth(span(t, [S.bug[0], S.bug[0] + .5])); bug.at = [[blockX, hand.x, L.bug[0]], [blockY, hand.y, L.bug[1]], [blockZ + .3, hand.z, L.bug[2]]].map(([a, b, c], i) => lerp(lerp(a, b, out), c, away) + (i === 1 ? .5 * Math.sin(away * Math.PI) : i ? loop : 0) + (i ? 0 : loop * Math.sin(t * 5)));
    if (clock.passed(.9) || clock.passed(1.9)) sound('robotSad');
    if (clock.passed(S.type[0] + .1) || clock.passed(S.type[0] + 1.2)) sound('keys');
    if (clock.passed(S.code[0] + .3)) sound('data');
    if (clock.passed(S.bug[0])) { sound('pop'); sparkle(blockX, blockY, blockZ + .4, 0xff8ab0); }
    if (clock.passed(S.bug[1] + .1)) sound('giggle');
    if (clock.passed(S.fix[1])) { sound('ding'); sparkle(blockX, blockY, blockZ + .3, 0x8affc0); }
    if (clock.passed(S.flow[0] + .2)) sound('data');
    if (clock.passed(S.green[0])) { sound('robot'); lab.picture('smile'); }
    if (clock.passed(S.dance[0])) { sound('dance'); sparkle(L.robot.x, 2.2, L.robot.z, 0xffd84a); }
    girl.travel.cheer = hold(t, [S.dance[0], S.dance[1] - .3], .7); boy.travel.clap = hold(t, [S.dance[0], S.dance[1] - .3], .7); coder.travel.cheer = hold(t, [S.dance[0] + .3, S.dance[1] - .4], .7); sitDown();
  }

  function work(n) {
    if (n >= IDEAS[now].end) { idea.stop(); return; }
    const T = hero.travel, I = IDEAS[now], cheer = (from, to) => { girl.travel.cheer = hold(n, [from, to], .7); boy.travel.clap = coder.travel.cheer = hold(n, [from + .1, to], .7); };
    Object.assign(T, { weight: 1, x: L.hero.x, z: L.hero.z, yaw: lerpAngle(L.hero.yaw, L.type, hold(n, [0, IDEAS.type[1]], .8)) }); typing(hold(n, IDEAS.type, .6));
    if (idea.passed(IDEAS.type[0])) sound('keys');
    if (now === 'dance') { // the blocks swap places, and the robot has a new dance
      code.swap = span(n, I.swap); robot.dance = hold(n, I.play, .7); robot.twirl = DANCES[dances % DANCES.length](Math.max(0, Math.min(1, span(n, I.play)))); lab.disco = hold(n, I.play, .8); T.clap = hold(n, [I.play[0] + .3, I.play[1] - .3], .7); cheer(3.2, 4.8);
      if (idea.passed(I.swap[0])) sound('data');
      if (idea.passed(I.play[0]) || idea.passed(I.play[0] + 1.6)) sound('dance');
      if (idea.passed(I.play[0] + .2)) sparkle(L.robot.x, 2.2, L.robot.z, 0xffd84a);
    } else if (now === 'rocket') { // it flies out of the big screen, once round the room and back in
      const u = smooth(span(n, I.fly)), { position, yaw } = round.progress(u); flying = n < I.fly[0] ? yaw : turnToward(flying, yaw, stepNow, 6); rocket.object.position.set(...position); rocket.object.rotation.set(0, flying, .2 * Math.sin(n * 2)); rocket.show(hold(n, [I.fly[0], I.fly[1] - .4], .4), n); T.wave = hold(n, [2.6, 5], .7); cheer(3, 5.4);
      if (idea.passed(1)) lab.picture('rocket');
      if (idea.passed(I.fly[0])) { sound('takeoff'); sparkle(sx, sy, LAB.back + .7, 0x8ad8ff); }
      if (idea.passed(I.fly[1])) { sound('chime'); lab.picture('smile'); }
    } else { // layer by layer: a toy robot that hops
      lab.print = n < I.print[0] ? printed * (1 - smooth(span(n, I.clear))) : Math.max(0, Math.min(1, span(n, I.print))); lab.working = hold(n, [I.print[0] - .4, I.print[1] - .2], .5); lab.hop = hold(n, I.hop, .5); T.cheer = hold(n, [4.3, 5.4], .7); cheer(4.3, 5.6);
      if (idea.passed(I.print[0]) || idea.passed(I.print[0] + 1.4)) sound('printer');
      if (idea.passed(I.print[1] + .1)) { sound('ding'); sparkle(LAB.printer[0], 1.8, LAB.printer[1], 0xffd84a); }
      if (idea.passed(I.hop[0])) sound('boing');
    }
    joining.soften();
  }

  let stepNow = 0;
  function update(dt) {
    const step = stepNow = dt > 0 ? dt : 0, t = clock.update(step); time += step;
    if (!clock.settled) opening(t, step); else { const n = idea.update(step); joining.update(step); if (idea.active) work(n); }
    for (const thing of [hero, ...crowd, lab, robot, bug, cat, sky, sparkles]) thing.update(step);
  }
  function reset() {
    printed = 0; for (const thing of [clock, idea, hero, ...crowd, lab, robot, bug, cat, sky, joining]) thing.reset();
    sparkles.clear(); coder.object.position.y = SEAT; sitDown(); rocket.show(0, 0); hero.aim = [...HAND]; next = dances = angle = time = flying = 0; now = 'dance'; heading = L.type;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childrenView([girl, boy], L.eyes), ...template.complete({ update, reset, music: MUSIC.itEngineer, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap },
    ...[girl, boy, coder, robot, bug, cat, ...lab.targets].map(targetOf),
  ].map(toTapTarget) }) };
}
const SEAT = -.42; // the coder sinks into the beanbag
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
