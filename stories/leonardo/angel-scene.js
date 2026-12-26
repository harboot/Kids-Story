import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { FAR } from '../../core/outside.js';
import { createAngel } from './angel.js';
import { createStorySound } from './audio.js';
import { leonardoPose } from './camera.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { TAU, shapesOf } from './props.js';
import { createRico } from './rico.js';
import { createWorkshopFriends, workshopFriendsGround } from './workshop-friends.js';
import { WORKSHOP, createWorkshop } from './workshop.js';

// Scene 3, "The Angel": a busy day in Verrocchio's workshop. Leonardo paints a little
// angel, stroke by stroke; she begins to shine, and his master and the other apprentice
// stop their work to look. Every tap on him is the next: the angel shines, he adds some
// colour, and white feathers swirl round him.
export const ANGEL_LAYOUT = Object.freeze({
  leonardo: Object.freeze({ x: 0, z: 0, yaw: .15 }), painting: Object.freeze({ x: 1.75, z: -.9, yaw: -.3 }), rico: Object.freeze({ x: -1.6, y: .46, z: .7, yaw: .7 }),
  master: Object.freeze({ x: -2.5, z: -2.2, yaw: .9 }), masterFrom: Object.freeze({ x: -6.6, z: -3.8 }),
  lorenzo: Object.freeze({ x: -1.1, z: -2.9, yaw: .75 }), lorenzoWork: Object.freeze({ x: -4.9, z: -2.6 }),
});
const L = ANGEL_LAYOUT;
/** Where he stands to paint: beside the panel, facing it. */
const PAINT = Object.freeze({ x: .85, z: -.1, yaw: 2.3 });
export const ANGEL_STEPS = Object.freeze({ paint: [1.6, 6.2], glow: [6.2, 11], come: [5.6, 8.2], step: [6.4, 7.8], wonder: [8.4, 11.2], cheer: [11.4, 12.6], settle: 13.8 });
const S = ANGEL_STEPS;
export const angelGround = (x, z) => Math.max(workshopFriendsGround(x, z),
  Math.abs(x) > WORKSHOP.half - .5 || z < WORKSHOP.back + 1 ? WORKSHOP.height : 0,
  Math.hypot(x - L.painting.x, z - L.painting.z) < 1.2 ? 3.1 : 0, Math.hypot(x - L.master.x, z - L.master.z) < .9 ? 2.5 : 0, Math.hypot(x - L.lorenzo.x, z - L.lorenzo.z) < .8 ? 2 : 0);
export const ANGEL_POSE = leonardoPose([0, .1, 0], { orbitGround: angelGround, turnLimit: .75 });
export const ANGEL_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3, -7], angle: .1, distance: 8.2, height: .6 }, // Florence through the arches
    { t: 2.2, look: [-3.6, 1.4, -2], angle: .45, distance: 5.6, height: 1.6 }, // the busy workshop
    { t: 4.2, look: [1.5, 1.7, -.8], angle: -.3, distance: 4.2, height: .8 }, // stroke by stroke
    { t: 6.6, look: [1.7, 1.7, -.9], angle: -.2, distance: 3.6, height: .5 }, // the angel shines
    { t: 8.8, look: [-.6, 1.7, -1.2], angle: .15, distance: 6, height: 1.2 }, // everyone stops
    { t: 10.8, look: [.6, 1.7, -.8], angle: -.1, distance: 5.4, height: 1 },
    { t: 12.6, look: [0, 1.4, 0], angle: .1, distance: 4.8, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['shine', 'paint', 'feathers']),
  shine: Object.freeze({ end: 7.6, glow: [.6, 5.4], point: [.2, 3], wonder: [1.4, 5], cheer: [5.4, 6.6] }),
  paint: Object.freeze({ end: 8, go: [0, 1.6], paint: [1.4, 5.2], back: [4.8, 6.4], cheer: [6.4, 7.2] }),
  feathers: Object.freeze({ end: 8, swirl: [.3, 6.4], turn: [1.2, 5.6], cheer: [1.8, 4], wave: [5, 6.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  shine: view(7.8, { t: 1.8, look: [1.5, 1.7, -.8], angle: -.25, distance: 4, height: .6 }, { t: 5, look: [-.2, 1.7, -.8], angle: .15, distance: 6, height: 1.1 }),
  paint: view(8.2, { t: 1.8, look: [1.2, 1.6, -.6], angle: -.4, distance: 4.4, height: 1.2 }, { t: 5, look: [1.3, 1.6, -.7], angle: -.15, distance: 4, height: .9 }),
  feathers: view(8.2, { t: 1.8, look: [0, 1.8, 0], angle: .2, distance: 5.6, height: 1 }, { t: 5.6, look: [0, 1.8, 0], angle: -.25, distance: 5.6, height: 1.3 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const lerp = (a, b, k) => a + (b - a) * k;

/** His brush, and the white feathers that fly round him. */
function createBits(THREE, scene, kit) {
  const own = shapesOf(THREE, kit), brush = addGroup(THREE, scene, 'Paint brush'), b = own(brush);
  b.pipe(0xb98250, 0, 0, 0, .025, .025, .5, 6).rotation.x = Math.PI / 2; b.ball(0xf0b84a, 0, 0, .3, .05, .05, .09);
  const feathers = Array.from({ length: 12 }, (_, i) => { const one = addGroup(THREE, scene, 'Feather'), f = own(one); f.ball(i % 3 ? 0xffffff : 0xf4d8d0, 0, 0, 0, .08, .22, .02); f.box(0xd8c4a0, 0, -.04, 0, .015, .5, .015); return one; });
  const hide = () => { brush.visible = false; for (const one of feathers) one.visible = false; };
  hide();
  return { brush, feathers, hide };
}

export function createAngelScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'angel'), ...ANGEL_POSE, framing: { far: FAR }, renderScene: scene, intro: ANGEL_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xbfe0f4, fog: [42, 105], fogColor: 0xd8e4ec, hemisphere: [0xfff6e8, 0x9a6a52, 2], sun: { color: 0xffedc4, intensity: 1.7, position: [-4, 8, 8] } });
  const sound = createStorySound(audio);
  createWorkshop(THREE, scene, kit);
  const friends = createWorkshopFriends(THREE, scene, kit, { sound });
  const boy = createPerson(THREE, scene, kit, 'apprentice', { ...L.leonardo, sound });
  const master = createPerson(THREE, scene, kit, 'verrocchio', { ...L.master, sound }), lorenzo = createPerson(THREE, scene, kit, 'lorenzo', { ...L.lorenzo, sound });
  const painting = createAngel(THREE, scene, kit, { ...L.painting, sound });
  // Rico's stool.
  const stool = shapesOf(THREE, kit)(addGroup(THREE, scene, 'Stool', L.rico.x, 0, L.rico.z));
  stool.pipe(0x9a6a40, 0, .4, 0, .5, .5, .1, 14); for (let i = 0; i < 3; i++) stool.pipe(0x7a5030, .3 * Math.sin(i * 2.1), .18, .3 * Math.cos(i * 2.1), .06, .07, .38, 6);
  const rico = createRico(THREE, scene, kit, { ...L.rico, sound });
  const bits = createBits(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 70 });
  const stepOut = createPathMover([[PAINT.x, 0, PAINT.z], [.5, 0, .45], [0, 0, 0]]);
  const fromWork = createPathMover([[L.masterFrom.x, 0, L.masterFrom.z], [-4.4, 0, -3.4], [L.master.x, 0, L.master.z]]);
  const fromStone = createPathMover([[L.lorenzoWork.x, 0, L.lorenzoWork.z], [-3, 0, -3.3], [L.lorenzo.x, 0, L.lorenzo.z]]);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, onSettle: calm });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd: calm });
  const ready = () => clock.settled && !trick.active;
  let next = 0, now = TRICKS.order[0], heading = PAINT.yaw, turns = [0, 0];
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; trick.start(); },
  };
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1.2, tint });
  const shine = () => sparkle(L.painting.x - .2, 1.9, L.painting.z + .4, 0xfff2a8, 18);
  function calm() {
    bits.hide(); painting.glow = 0; painting.painted = 1; rico.look = rico.hop = rico.copy = 0; friends.state.grinding = 0;
    Object.assign(boy.travel, { weight: 0, walk: 0, paint: 0, point: 0, cheer: 0, wave: 0, nod: 0, gaze: 0 });
    for (const who of [master, lorenzo]) Object.assign(who.travel, { weight: 0, walk: 0, startle: 0, nod: 0, cheer: 0, point: 0 });
    boy.update(0); master.update(0); lorenzo.update(0);
  }
  /** The brush in front of his painting hand. */
  function holdBrush(amount) {
    const yaw = boy.travel.weight ? boy.travel.yaw : L.leonardo.yaw;
    bits.brush.visible = amount > .1;
    bits.brush.position.set(boy.object.position.x + Math.sin(yaw) * .66 - Math.cos(yaw) * .3, 1.48 + .08 * Math.sin(boy.travel.paint * 9), boy.object.position.z + Math.cos(yaw) * .66 + Math.sin(yaw) * .3);
    bits.brush.rotation.set(0, yaw, 0); bits.brush.scale.setScalar(.001 + .999 * amount);
  }

  function opening(t, dt) {
    const paint = hold(t, S.paint, .6), away = smooth(part(t, S.step)), way = stepOut.progress(away);
    heading = t < S.step[0] ? PAINT.yaw : turnToward(heading, t < S.step[1] - .4 ? way.yaw : L.leonardo.yaw, dt);
    Object.assign(boy.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading, walk: hold(t, [S.step[0], S.step[1] - .2], .4),
      paint, point: hold(t, [8, 9.8], .7), cheer: hold(t, S.cheer, .7) });
    holdBrush(paint);
    painting.painted = smooth(part(t, [2, 5.8])); painting.glow = hold(t, S.glow, 1);
    // Their work first; then they come to look.
    const walk = hold(t, [S.come[0], S.come[1] - .2], .5);
    [[master, fromWork, L.master, L.masterFrom], [lorenzo, fromStone, L.lorenzo, L.lorenzoWork]].forEach(([who, path, home], i) => {
      const go = path.progress(smooth(part(t, S.come)));
      turns[i] = t < S.come[0] ? path.progress(.02).yaw : turnToward(turns[i], t < S.come[1] - .5 ? go.yaw : home.yaw, dt);
      Object.assign(who.travel, { weight: 1, x: go.position[0], z: go.position[2], yaw: turns[i], walk, startle: i ? hold(t, [8.6, 10], .6) : 0,
        nod: i ? 0 : hold(t, S.wonder, .7), cheer: hold(t, S.cheer, .7) });
    });
    friends.state.grinding = hold(t, [0, S.come[0]], .4);
    rico.look = hold(t, [3, 11], .7); rico.copy = hold(t, S.cheer, .6); rico.hop = hold(t, [8.6, 9.8], .5);
    if (clock.passed(.1)) { sound('morning'); sound('grind'); }
    if (clock.passed(1)) sound('chisel');
    if (clock.passed(S.paint[0])) sound('dab');
    if (clock.passed(S.glow[0])) { sound('angel'); shine(); }
    if (clock.passed(S.come[0])) sound('steps');
    if (clock.passed(8.6)) { sound('magic'); shine(); }
    if (clock.passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.7, 0, 0xffd23a); }
  }

  function work(n, dt) {
    if (n >= TRICKS[now].end) { trick.stop(); return; }
    const I = TRICKS[now], travel = boy.travel;
    Object.assign(travel, { weight: 1, x: 0, z: 0, yaw: L.leonardo.yaw, cheer: hold(n, I.cheer, .7) });
    for (const who of [master, lorenzo]) { const home = who === master ? L.master : L.lorenzo; Object.assign(who.travel, { weight: 1, x: home.x, z: home.z, yaw: home.yaw }); }
    if (now === 'shine') {
      painting.glow = hold(n, I.glow, 1); travel.point = hold(n, I.point, .7);
      master.travel.nod = hold(n, I.wonder, .7); lorenzo.travel.startle = hold(n, [I.wonder[0], 3.6], .6); lorenzo.travel.cheer = hold(n, I.cheer, .7);
      rico.hop = hold(n, I.wonder, .6);
      if (trick.passed(I.glow[0])) { sound('angel'); shine(); }
      if (trick.passed(2.6)) { sound('magic'); shine(); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'paint') { // back to the panel for a few more strokes
      const to = smooth(part(n, I.go)) * (1 - smooth(part(n, I.back))), moving = Math.max(hold(n, I.go, .4), hold(n, I.back, .4));
      const way = stepOut.progress(1 - to), want = n < I.go[1] - .4 ? way.yaw + Math.PI : n < I.back[0] ? PAINT.yaw : n < I.back[1] - .4 ? way.yaw : L.leonardo.yaw;
      heading = turnToward(heading, want, dt);
      Object.assign(travel, { x: way.position[0], z: way.position[2], yaw: heading, walk: moving, paint: hold(n, I.paint, .6) });
      holdBrush(travel.paint);
      painting.glow = .5 * hold(n, [3.6, 5.8], .8); rico.look = travel.paint; master.travel.nod = hold(n, [3, 5.4], .7);
      if (trick.passed(I.paint[0])) sound('dab');
      if (trick.passed(2.6) || trick.passed(3.8)) shine();
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else { // white feathers, like an angel's, swirl round him
      const out = hold(n, I.swirl, 1.2);
      Object.assign(travel, { yaw: L.leonardo.yaw + TAU * smooth(part(n, I.turn)), gaze: hold(n, I.cheer, .8), wave: hold(n, I.wave, .7) });
      bits.feathers.forEach((one, i) => {
        const a = i / bits.feathers.length * TAU + 1.3 * n;
        one.visible = out > .02; one.position.set(Math.sin(a) * 1.4 * out, lerp(.2, 1.9 + .6 * Math.sin(i * 2.4 + n * 2), out), Math.cos(a) * 1.4 * out);
        one.rotation.set(.3 * Math.sin(n * 3 + i), a, .9 * Math.sin(n * 2 + i * 1.7)); one.scale.setScalar(.001 + .999 * out);
      });
      rico.hop = hold(n, I.cheer, .7); lorenzo.travel.cheer = hold(n, I.cheer, .7);
      if (trick.passed(I.swirl[0])) sound('flutter');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.7, 0, 0xfff2e0, 18); }
      if (trick.passed(I.wave[0])) sound('hello');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step);
    else if (trick.update(step) >= 0 && trick.active) work(trick.t, step);
    for (const thing of [boy, master, lorenzo, painting, friends, rico, sparkles]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, trick, boy, master, lorenzo, painting, friends, rico]) thing.reset();
    sparkles.clear(); next = 0; now = TRICKS.order[0]; heading = PAINT.yaw; turns = [0, 0]; calm(); update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.angel, tapTargets: [
    { ...targetOf(boy), cinematic: story.cinematic, onTap: story.onTap },
    ...[master, lorenzo, painting, rico, ...friends.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
