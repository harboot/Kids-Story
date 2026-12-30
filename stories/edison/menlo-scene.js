import { createMenloFilm } from './menlo-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { FAR } from '../../core/outside.js';
import { createStorySound } from './audio.js';
import { thomasPose } from './camera.js';
import { createGlim } from './glim.js';
import { LAB, TABLE_TOP, createLab, createLathe, createPlanTable, labGround } from './lab.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createKit } from './props.js';

// Scene 5, "The Invention Factory": late one evening at Menlo Park, about 1876. Thomas has an
// idea, his team gets to work, Mary brings supper with the children and the clock runs on.
// Every other tap on Thomas draws another idea.
export const MENLO_LAYOUT = Object.freeze({
  start: Object.freeze({ x: -4.3, z: -1.6 }),
  thomas: Object.freeze({ x: -.45, z: -.65, yaw: .05 }),
  batchelor: Object.freeze({ x: 1.35, z: .15, yaw: -.75 }),
  kruesi: Object.freeze({ x: 3.5, z: -2.15, yaw: -.3 }),
  mary: Object.freeze({ x: -2.35, z: 1.55, yaw: .85 }),
  dot: Object.freeze({ x: -1.6, z: 2.5, yaw: .45 }),
  maryStart: Object.freeze({ x: -5.2, z: 3.4 }),
  dotStart: Object.freeze({ x: -4.8, z: 4.1 }),
  dash: Object.freeze([-4.35, 2.1]),
  glim: Object.freeze([.9, 3, -.8]),
});
const L = MENLO_LAYOUT;
export const MENLO_STEPS = Object.freeze({ walk: [.6, 3], idea: [3.4, 6], work: [4.4, 11.4], family: [5.6, 8.4], settle: 13 });
const S = MENLO_STEPS;
export const menloGround = (x, z) => Math.max(labGround(x, z), ...[[L.thomas, 2.6], [L.batchelor, 2.5], [L.kruesi, 2.4], [L.mary, 2.3], [L.dot, 1.6]].map(([who, tall]) => (Math.hypot(x - who.x, z - who.z) < .65 ? tall : 0)));
export const MENLO_POSE = thomasPose([-.4, 1.35, .1], { orbitGround: menloGround, turnLimit: .8 });
export const MENLO_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 3, -4], angle: .06, distance: 7, height: .1 }, // night at the windows
    { t: 3, look: [-.6, 1.5, -.2], angle: .14, distance: 4.8, height: 1.1 }, // Thomas at his drawing
    { t: 4.8, look: [-.5, 2.1, .2], angle: .02, distance: 4.6, height: .7 }, // an idea!
    { t: 6.6, look: [2.2, 1.4, -.8], angle: -.24, distance: 4.9, height: 1.2 }, // the team at work
    { t: 8.8, look: [-2, 1.2, 1.6], angle: .2, distance: 4.9, height: 1.2 }, // supper with the family
    { t: 11.2, look: [-.2, 1.7, -.6], angle: -.04, distance: 6.4, height: 1.3 }, // long into the night
  ],
});
export const IDEA = Object.freeze({ end: 4.8 });
export const IDEA_CINEMATIC = Object.freeze({ duration: 5.4, fromPose: true, absolute: true,
  keys: [{ t: 1.6, look: [-.5, 1.9, .2], angle: .16, distance: 4.3, height: .9 }, { t: 3.6, look: [0, 1.7, 0], angle: -.14, distance: 5.2, height: 1.1 }] });

export function createMenloScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'menlo'), ...MENLO_POSE, framing: { far: FAR }, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  setupSceneLighting(THREE, scene, { sky: 0x2a2c5a, fog: [42, 110], fogColor: 0x4a4a80, hemisphere: [0xfff2e0, 0x8a6a5a, 2], sun: { color: 0xffe0b8, intensity: 1.4, position: [3, 7, 9] } });
  const room = createLab(THREE, scene, kit, { sound }), table = createPlanTable(THREE, scene, kit, { sound }), lathe = createLathe(THREE, scene, kit, { sound });
  const person = (who, spot) => createPerson(THREE, scene, kit, who, { ...spot, sound });
  const thomas = person('inventor', L.thomas), batchelor = person('batchelor', L.batchelor), kruesi = person('kruesi', L.kruesi), mary = person('mary', L.mary), dot = person('dot', L.dot);
  const family = [thomas, batchelor, kruesi, mary, dot], dash = createDash(THREE, scene, kit, L.dash, sound);
  const glim = createGlim(THREE, scene, kit, { x: L.glim[0], y: L.glim[1], z: L.glim[2], sound });
  const sparkles = createSparkles(THREE, scene, { count: 50 }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 10) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1, tint });
  const spot = who => [who.x, 0, who.z];
  const thomasWay = createPathMover([spot(L.start), [-2.3, 0, -1.6], spot(L.thomas)]);
  const maryWay = createPathMover([spot(L.maryStart), [-3.6, 0, 2.3], spot(L.mary)]), dotWay = createPathMover([spot(L.dotStart), [-3, 0, 3.3], spot(L.dot)]);

  let storyTime = 0, passed = () => false;
  const film = createMenloFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const idea = createActionClock(IDEA.end, { onEnd: calm });
  const story = createStoryTap({ plan: IDEA_CINEMATIC, ready: () => !film.playing && !idea.active && !thomas.busy, playing: () => idea.active, start: () => idea.start(), react: () => thomas.onTap() });
  const heading = { thomas: 1.5, mary: 1.8, dot: 1.8 };

  /** Where play starts: everybody at their place, the lamps up, the lathe turning slowly. */
  function calm() {
    for (const who of family) resetTravel(who.travel);
    table.draw = 0; lathe.turn = 0; room.light = 1; glim.bright = 0;
  }
  function walkIn(name, who, path, window, home, t, dt, extra) {
    const way = path.progress(smooth(span(t, window))), want = t < window[1] - .5 ? way.yaw : home.yaw;
    heading[name] = t < .05 ? way.yaw : turnToward(heading[name], want, dt, 3.5);
    Object.assign(who.travel, { weight: 1, x: way.position[0], z: way.position[2], yaw: heading[name], walk: hold(t, [window[0], window[1] - .2], .3), ...extra });
  }
  function opening(t, dt) {
    walkIn('thomas', thomas, thomasWay, S.walk, L.thomas, t, dt, { think: hold(t, [3, 4], .5), cheer: hold(t, [4.4, 5.6], .6), mix: hold(t, [6.6, 11], .7) });
    walkIn('mary', mary, maryWay, S.family, L.mary, t, dt, { heart: hold(t, [8.8, 10.4], .7), wave: hold(t, [10.8, 12], .7) });
    walkIn('dot', dot, dotWay, [S.family[0] + .2, S.family[1] + .4], L.dot, t, dt, { wave: hold(t, [9.2, 10.6], .7), clap: hold(t, [10.8, 12], .7) });
    Object.assign(batchelor.travel, { point: hold(t, [5, 6.6], .7), mix: hold(t, [6.8, 11.4], .7), clap: hold(t, [3.9, 5], .5) });
    Object.assign(kruesi.travel, { mix: hold(t, S.work, .7) });
    table.draw = hold(t, S.idea, .7); lathe.turn = hold(t, S.work, .8); glim.bright = hold(t, [3.6, 5.6], .5);
    room.light = smooth(span(t, [4.4, 11.6]));
    if (passed(.2)) sound('night');
    if (passed(S.walk[0])) sound('steps');
    if (passed(1.8)) sound('scratch');
    if (passed(S.idea[0] + .2)) { sound('glow'); sparkle(LAB.table[0], TABLE_TOP + 1.3, LAB.table[1], 0xfff27a, 14); }
    if (passed(4.6)) { sound('lamp'); sparkle(LAB.lamp[0], 1.9, LAB.lamp[1], 0xffd884, 10); }
    if (passed(S.work[0] + .4)) sound('crank');
    if (passed(S.family[0])) sound('steps');
    if (passed(S.family[1])) { sound('giggle'); sparkle(LAB.basket[0], 1.2, LAB.basket[1], 0xffc0e8, 10); }
    if (passed(11.4)) sound('chime');
  }
  /** Thomas draws the next idea and the whole lab joins in. */
  function thinking(n) {
    Object.assign(thomas.travel, { think: hold(n, [.1, 1], .5), cheer: hold(n, [1.6, 2.8], .6) });
    batchelor.travel.clap = hold(n, [2, 3.4], .7); kruesi.travel.wave = hold(n, [2.2, 3.6], .7); mary.travel.clap = hold(n, [2.4, 3.6], .7); dot.travel.cheer = hold(n, [2.2, 3.4], .7);
    table.draw = hold(n, [.8, 3.4], .7); lathe.turn = hold(n, [1.8, 3.6], .7); glim.bright = hold(n, [1.2, 3.4], .6);
    if (idea.passed(.2)) sound('scratch');
    if (idea.passed(1.4)) { sound('glow'); sparkle(LAB.table[0], TABLE_TOP + 1.3, LAB.table[1], 0xfff27a, 14); }
    if (idea.passed(2.2)) sound('crank');
    if (idea.passed(3.4)) sound('giggle');
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, step);
    else { const n = idea.update(step); if (idea.active) thinking(n); }
    passed = () => false;
    for (const thing of [...family, dash, glim, table, lathe, room, sparkles]) thing.update(step);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ idea, story, ...family, dash, glim, table, lathe, room]) thing.reset();
    heading.thomas = 1.5; heading.mary = heading.dot = 1.8; sparkles.clear(); calm(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({ update, reset, music: MUSIC.menlo, tapTargets: [
    { ...targetOf(thomas), cinematic: story.cinematic, onTap: story.onTap },
    ...[batchelor, kruesi, mary, dot, dash, table, lathe, glim, ...room.targets].map(targetOf),
  ].map(toTapTarget) }), { watch: film });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });

/** Baby Dash, snug in a wooden cradle that rocks. */
function createDash(THREE, scene, kit, [x, z], sound) {
  const { mesh, box, round, matte } = kit, object = addGroup(THREE, scene, 'Dash', x, 0, z, .7), cradle = addGroup(THREE, object, 'Cradle');
  const wood = matte(0x7a4c2c), skin = matte(0xf6ccac), dark = matte(0x2a2228);
  for (const s of [-1, 1]) { mesh(box, wood, s * .36, .42, 0, .07, .42, 1, cradle); mesh(box, wood, 0, .48, s * .52, .78, .52, .07, cradle); mesh(new THREE.TorusGeometry(.6, .045, 6, 16, 1.5).rotateZ(-Math.PI / 2 - .75), wood, 0, .66, s * .42, 1, 1, 1, cradle); }
  mesh(box, wood, 0, .24, 0, .76, .07, 1, cradle); mesh(box, matte(0x6a9ac8), 0, .46, -.1, .64, .22, .72, cradle); mesh(box, matte(0xfdf6e8), 0, .53, .32, .6, .16, .34, cradle);
  const head = addGroup(THREE, cradle, 'Dash head', 0, .72, .3); mesh(round, skin, 0, 0, 0, .19, .18, .18, head); mesh(round, matte(0xc88a44), 0, .15, -.03, .09, .07, .09, head); for (const s of [-1, 1]) { mesh(round, dark, s * .07, .08, .15, .022, .022, .018, head); mesh(round, matte(0xf0a8a0), s * .11, .02, .14, .035, .028, .02, head); }
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.65, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.name = 'Dash hit area'; hit.position.set(0, .6, 0); object.add(hit);
  let time = 0, wanted = 0, extra = 0;
  return {
    id: 'dash', object, hit,
    onTap() { wanted = 2.2; sound('giggle'); },
    update(dt) {
      time += dt; wanted = Math.max(0, wanted - dt); extra += Math.max(-dt * 1.6, Math.min(dt * 1.6, Math.min(1, wanted) - extra));
      cradle.rotation.z = (.04 + .14 * extra) * Math.sin(time * 2.4); head.rotation.x = -.3 * extra;
    },
    reset() { time = wanted = extra = 0; cradle.rotation.z = head.rotation.x = 0; },
  };
}
