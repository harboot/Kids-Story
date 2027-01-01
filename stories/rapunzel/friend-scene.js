import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { createFriendFilm, FRIEND_FILM as F } from './friend-watch.js';
import { addLongBraid, createPerson } from './characters.js';
import { metadata } from './metadata.js';
import { createPainter } from './painted.js';
import { addSparrow, addWindowLight, createTowerRoom, ROOM, roomGround } from './room.js';

// Scene 5: inside the tower room at night, by candlelight. The prince climbs in through the
// window; Rapunzel backs away, startled; he bows and is kind, and she smiles. They talk by
// the window of the world outside. He brings a spool of silk and she weaves a ladder on the
// peg beside the window, while night after night the moon crosses the window, the sill
// candle burns down and the ladder grows. At rest both are by the window with the ladder.
/** The film's script, in its own seconds. */
export const FRIEND_STEPS = Object.freeze({
  enter: [.5, 5.4], retreat: [1.2, 3.8], startle: [.2, 12.4], bow: [13.6, 17.4], smile: 19.4, chat: [20, 25], wish: [26.2, 31.4],
  walk: [32, 34], gift: [34, 37.6], idea: [39, 44], weave: [45, 64], nights: [51.8, 57.8], grow: [45.5, 63.4], proud: [64.8, 70], settle: 71,
});
/** When people have changed place in the dark between two shots. */
const CUTS = [F.wish, F.silk, F.weave, F.nights, F.grow, F.ladder];
const S = FRIEND_STEPS;
const W = ROOM.window;
// Where she stands to weave: beside the ladder, facing it, by the window.
const WEAVE_AT = [ROOM.peg.x - .62, ROOM.peg.z + .38];
export const FRIEND_LAYOUT = Object.freeze({
  prince: { outside: [0, -1.1, -ROOM.radius - .5], sill: [0, W.sill - .05, -ROOM.radius + .1], inside: [.35, 0, -2.6], gift: [-1.05, 0, -1.55], watch: [.38, 0, -2.95], view: [.62, 0, -2.95], aside: [-1.3, 0, .3] },
  rapunzel: { window: [-.55, -2.5], view: [-.35, -2.95], back: [-1.95, -.75], weave: WEAVE_AT },
});
const L = FRIEND_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const TO_PRINCE = yawTo(L.rapunzel.back, [L.prince.inside[0], L.prince.inside[2]]);
const TO_RAPUNZEL = yawTo([L.prince.gift[0], L.prince.gift[2]], L.rapunzel.back);
const TO_LADDER = yawTo(L.rapunzel.weave, [ROOM.peg.x, ROOM.peg.z]);
// When the ladder has grown she turns round to the room (and the camera) and smiles.
const TO_ROOM = yawTo(L.rapunzel.weave, [1.5, -2]);
// While she weaves he watches her, half turned toward the bed side of the room.
const PRINCE_WATCH = yawTo([L.prince.watch[0], L.prince.watch[2]], [1.9, -2.5]);
const toGift = createPathMover([L.prince.inside, [-.4, 0, -2.1], L.prince.gift]);
const retreat = createPathMover([[L.rapunzel.window[0], 0, L.rapunzel.window[1]], [-1.3, 0, -1.55], [L.rapunzel.back[0], 0, L.rapunzel.back[1]]]);
/** Rungs on the ladder before and after she weaves. */
export const RUNGS = Object.freeze({ before: 2, after: 7 });
/** The moon's way across the window while the nights pass, where it stands at rest, and the candle's height. */
export const EVENINGS = Object.freeze({ moon: [[.7, 4, -12.9], [-4.4, 4.7, -12.6]], rest: [-9, 4.05, -9.35], wish: [3.57, 4, -11.9], wax: [1, .4] });
/** How far through [a, b] the time `t` is, 0..1. */
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export const FRIEND_POSE = {
  position: [2.1, 1.6, -2.35], target: [.2, 1.35, -2.95],
  framing: { verticalFov: 60, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 55,
};
// Rapunzel's story tap: close by her while she weaves another rung and smiles.
export const WEAVE_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [1.15, 1.4, -3.3], angle: .95, distance: 1.3, height: .12 },
    { t: 3.4, look: [1.15, 1.4, -3.3], angle: 1.0, distance: 1.3, height: .12 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: FRIEND_POSE, ...plan });
export const FRIEND_CLOSEUPS = Object.freeze({
  'silk-spool': near({ look: [.91, 1.02, -2.67], angle: .95, distance: 1.2, height: .35 }),
  candle: near({ look: [ROOM.table.x, 1.12, ROOM.table.z], angle: 2.2, distance: 1.6, height: .45, arrive: 1.5, back: 1.5, lift: 1.1 }),
  'spinning-wheel': near({ look: [-2.55, .95, -1.5], angle: 1.2, distance: 1.9, height: .6, arrive: 1.5, back: 1.5, lift: 1.1 }),
  bookshelf: near({ look: [-3.1, 1.65, -1.85], angle: 1.1, distance: 1.7, height: .4, arrive: 1.5, back: 1.5, lift: 1.1 }),
  sparrow: near({ look: [.55, 1.08, -3.9], angle: -.9, distance: 1.5, height: .35, arrive: 1.5, back: 1.5, lift: 1.1 }),
});
export const friendGround = roomGround;

export function createFriendScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'friend'),
    renderScene: scene, ...FRIEND_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0x1e2440, hemisphere: [0x9a8ab0, 0x3a3038, 1.25],
    sun: { color: 0x9ab4f0, intensity: .9, position: [-1.5, 8, -7] },
  });
  const sound = createStorySound(audio);
  const set = createTowerRoom(THREE, scene, kit);
  // Warm pools of candlelight: the table candle and the one on the window sill.
  const candleLight = new THREE.PointLight(0xffa850, 10, 6, 1.4);
  candleLight.name = 'Candle light';
  candleLight.position.set(ROOM.table.x, 1.5, ROOM.table.z);
  scene.add(candleLight);
  const sillLight = new THREE.PointLight(0xffb060, 7, 4.5, 1.4);
  sillLight.name = 'Sill candle light';
  // Placed on the room side of the sill so it lights her face while she weaves.
  sillLight.position.set(1.3, 1.8, -2.6);
  scene.add(sillLight);

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.weave[0], L.rapunzel.weave[1], TO_ROOM, sound, { tapSound: 'sing' });
  const braid = addLongBraid(THREE, kit, rapunzel);
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.outside[0], L.prince.outside[2], Math.PI, sound);
  // The spool of silk thread: in his hand, then in hers.
  const spool = addGroup(THREE, scene, 'Silk spool'), reel = createPainter(THREE), turned = new THREE.CylinderGeometry(1, 1, 1, 12), round12 = new THREE.TorusGeometry(1, .14, 4, 14);
  for (const y of [-.055, .055]) reel.add(turned, 0xd8a84a, { at: [0, y, 0], scale: [.065, .016, .065] });
  for (let i = 0; i < 7; i++) reel.add(round12, i % 2 ? 0xfff6e0 : 0xf2e2b8, { at: [0, -.04 + i * .0133, 0], turn: [Math.PI / 2, 0, 0], scale: [.044, .044, .06] });
  reel.add(turned, 0xfff2d4, { scale: [.045, .09, .045] });
  reel.mesh('Silk thread', spool, { emissive: 0x3a2c18 });
  // A sparrow on the window sill.
  const sparrow = addGroup(THREE, scene, 'Sill sparrow', .55, W.sill + .02, -ROOM.radius + .3, 2.6);
  const sparrowBody = addGroup(THREE, sparrow, 'Sparrow body');
  addSparrow(THREE, kit, sparrowBody);
  // Moonlight on the floor, and a moth that flutters round the sill candle.
  addWindowLight(THREE, set.room, { color: 0xa8bcf0, opacity: .42, x: .1, near: -3.7, far: -1.3 });
  const moth = addGroup(THREE, scene, 'Moth', -.18, W.sill + .55, -ROOM.radius + .3), mothBody = addGroup(THREE, moth, 'Moth body', .22, 0, 0);
  mesh(round, matte(0xd8ccb0), 0, 0, 0, .012, .012, .035, mothBody);
  const mothWings = [-1, 1].map(side => {
    const wing = addGroup(THREE, mothBody, 'Moth wing');
    mesh(round, matte(0xf2e8d0), side * .035, 0, .005, .035, .004, .028, wing);
    mesh(round, matte(0xd8c4a0), side * .026, 0, -.025, .024, .004, .02, wing);
    return { wing, side };
  });
  // One soft shadow map: the moon through the window.
  for (const root of [rapunzel.object, prince.object, set.bed, set.spinner, set.table, set.basket, set.peg, set.sillCandle]) root.traverse(node => {
    if (node.isMesh && !node.material.transparent && !node.material.isMeshBasicMaterial) node.castShadow = true;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4.6, right: 4.6, top: 5, bottom: -5, near: .5, far: 20 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0006;
  sun.shadow.normalBias = .03;
  sun.shadow.intensity = .55;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !rapunzel.busy && !prince.busy });
  const closeUps = createCloseUps();
  const weaveAgain = createActionClock(WEAVE_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: WEAVE_REPLAY,
    ready: () => clock.settled && !weaveAgain.active && !closeUps.active,
    playing: () => weaveAgain.active,
    start() { weaveAgain.start(); closeUps.block(WEAVE_REPLAY.duration); sound('weave'); },
    react() { rapunzel.onTap(); },
  });
  const spin = createActionClock(2.4), slide = createActionClock(2.2), flare = createActionClock(2.2), hop = createActionClock(2), twirl = createActionClock(2.2);
  let pHeading = PRINCE_WATCH, rHeading = TO_ROOM, idle = 0, wheelTurn = 0, flicker = 0, spoolTurn = 0;

  // The story, played by the film (friend-watch.js); at rest it is already over.
  let filmAt = 0, was = 0;
  const flat = ([x, z]) => [x, 0, z];

  /** Where the prince is and which way he looks at second `t` of the film. */
  function princeAt(t) {
    if (t >= F.ladder) return [L.prince.watch, yawTo([L.prince.watch[0], L.prince.watch[2]], [1, -3.2])];
    if (t >= F.nights) return [L.prince.aside, 2.6];
    if (t >= F.weave) return [L.prince.watch, yawTo([L.prince.watch[0], L.prince.watch[2]], L.rapunzel.weave)];
    if (t >= S.walk[1]) return [L.prince.gift, TO_RAPUNZEL];
    if (t >= F.silk) { const m = toGift.progress(smooth(span(t, S.walk))); return [m.position, t > S.walk[1] - .4 ? TO_RAPUNZEL : m.yaw]; }
    if (t >= F.wish) return [L.prince.view, yawTo([L.prince.view[0], L.prince.view[2]], t > S.wish[0] + 2.4 ? L.rapunzel.view : [.1, -6])];
    if (t >= S.enter[1]) return [L.prince.inside, yawTo([L.prince.inside[0], L.prince.inside[2]], L.rapunzel.back)];
    // Up to the sill, a moment crouched on it, then down into the room.
    const a = L.prince.outside, b = L.prince.sill, c = L.prince.inside, up = smooth(part(t, [S.enter[0], S.enter[0] + 2.2])), down = smooth(part(t, [S.enter[0] + 3.1, S.enter[1]]));
    const p = a.map((v, i) => v + (b[i] - v) * up);
    return [[p[0] + (c[0] - b[0]) * down, p[1] - b[1] * down * down + .12 * Math.sin(Math.PI * down), p[2] + (c[2] - b[2]) * down], 0];
  }
  function rapunzelAt(t) {
    if (t >= F.ladder) return [flat(L.rapunzel.weave), t > S.proud[0] + .3 ? TO_ROOM : TO_LADDER];
    if (t >= F.weave) return [flat(L.rapunzel.weave), TO_LADDER];
    if (t >= F.silk) return [flat(L.rapunzel.back), yawTo(L.rapunzel.back, [L.prince.gift[0], L.prince.gift[2]])];
    if (t >= F.wish) return [flat(L.rapunzel.view), yawTo(L.rapunzel.view, [-.2, -6])];
    return [retreat.progress(smooth(span(t, S.retreat))).position, TO_PRINCE]; // backwards, never turning her back
  }

  function update(dt) {
    idle += dt;
    flicker += dt * 7;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = weaveAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    const quick = CUTS.some(passed) ? 100 : dt;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if (passed(S.enter[0] + .1)) sound('climb');
      if (passed(F.surprise + .3)) sound('gasp');
      if (passed(S.bow[0] + .4) || passed(S.chat[0] + .4)) sound('greet');
      if (passed(S.gift[0] + .3)) sound('leaves');
      if (passed(S.idea[0] + .3)) sound('joy');
      if (passed(S.weave[0]) || passed(F.grow + .2)) sound('weave');
    }
    const [p, pFacing] = settled ? [L.prince.watch, PRINCE_WATCH] : princeAt(t);
    pHeading = settled ? PRINCE_WATCH : turnToward(pHeading, pFacing, quick, 3);
    prince.object.position.set(...p);
    prince.object.rotation.y = pHeading;
    const giving = act([S.gift[0] - .3, S.gift[1] - 1.4], .5), bowing = act(S.bow, .9), gazing = act(S.wish, .6), proud = act(S.proud, .7);
    prince.pose(dt, {
      climb: act([-1, S.enter[0] + 2], .4), haul: Math.cos(t * 3.2), crouch: Math.max(.55 * act([S.enter[0] + 1.8, S.enter[0] + 3.9], .5), .25 * act([S.enter[1] - .5, S.enter[1] + .5], .35)),
      walk: act([S.walk[0], S.walk[1] - .1], .3), hold: Math.max(giving, .6 * act([F.silk - 1, S.gift[0]], .3)),
      bow: .9 * bowing + .25 * act([S.enter[1], S.bow[0]], .5), open: .4 * act([S.chat[0], S.chat[1] - 1.5], .6) + .3 * act([S.bow[0] + 2.6, S.bow[1] + 1.2], .5),
      look: .25 * act(S.startle, .5) * Math.sin(t * .9), lookUp: .25 * gazing + .2 * proud, expression: 'smile',
      talking: act([S.bow[0] + 1.6, S.bow[1] + 1], .2) > .5 || act([S.chat[0] + 2.6, S.chat[1]], .2) > .5 || act([S.gift[0] + .2, S.gift[1] - 1.6], .2) > .5,
    });

    // Rapunzel backs away, smiles, looks out at the world, takes the silk and weaves.
    const [r, rFacing] = settled ? [flat(L.rapunzel.weave), again >= 0 ? TO_LADDER : TO_ROOM] : rapunzelAt(t);
    rHeading = (settled && again < 0 && reducedMotion()) ? TO_ROOM : turnToward(rHeading, rFacing, quick, 3.2);
    rapunzel.object.position.set(...r);
    rapunzel.object.rotation.y = rHeading;
    if (quick > 1) braid.reset();
    braid.follow(dt, rHeading);
    const startled = act(S.startle, .6), chatting = act(S.chat, .6), idea = act(S.idea, .6), taking = act([S.gift[0] + 1.3, F.weave], .6);
    const weaving = Math.max(act([S.weave[0], F.ladder + .4], .5), again < 0 ? 0 : hold(again, [.5, 4], .5)), stitch = Math.sin(idle * 2.6);
    rapunzel.pose(dt, {
      walk: .45 * act([S.retreat[0], S.retreat[1] - .2], .3), open: .25 * startled * (t < F.surprise ? 1 : 0) + .35 * act([S.idea[0] + .4, S.idea[0] + 3], .6) + .25 * chatting * Math.max(0, Math.sin(t * 1.3)),
      cheek: .75 * act([F.surprise - .5, S.startle[1]], .7) + .8 * act([S.wish[0] + 1.6, S.wish[1]], .8), lookUp: .3 * gazing + .2 * weaving * Math.max(0, stitch) + .2 * proud,
      hold: settled ? Math.max(.62, weaving * (.62 + .16 * stitch)) : Math.max(weaving * (.55 + .28 * stitch), .7 * taking, .6 * proud),
      reach: .22 * weaving * Math.max(0, -stitch), bow: .12 * weaving + .2 * taking * (1 - idea), look: -.25 * gazing * smooth(span(t, [S.wish[0] + 2, S.wish[0] + 3.2])) + .2 * weaving * Math.sin(idle * 1.3),
      expression: startled > .3 ? 'surprised' : 'smile',
      talking: act([S.chat[0], S.chat[0] + 2.4], .2) > .5 || act([S.wish[0] + .2, S.wish[0] + 2.4], .2) > .5 || act([S.idea[0] + .3, S.idea[0] + 2.6], .2) > .5,
    });
    // The spool moves from his hand to hers.
    const inHers = settled || t > S.gift[0] + 1.7;
    (inHers ? rapunzel.grip : prince.grip).add(spool);
    spool.position.set(0, -.04, .04);
    spool.visible = settled || t >= F.silk;
    spool.rotation.x = Math.PI / 2;
    // The ladder grows a rung at a time while she weaves; the newest swings a little.
    const woven = Math.round(settled ? RUNGS.after : RUNGS.before + (RUNGS.after - RUNGS.before) * part(t, S.grow)) + (again > 2 ? 1 : 0);
    set.rungs.forEach((rung, i) => { rung.visible = i < woven; });
    set.peg.rotation.z = .025 * weaving * Math.sin(idle * 2.6);
    // The nights pass: the moon crosses the window and the sill candle burns down.
    const [m0, m1] = EVENINGS.moon, elapsed = smooth(part(t, S.nights));
    if (settled || t >= F.ladder) set.moon.position.set(...EVENINGS.rest);
    else if (t < F.nights) set.moon.position.set(...(t >= F.wish && t < F.silk ? EVENINGS.wish : EVENINGS.rest));
    else set.moon.position.set(...m0.map((v, i) => v + (m1[i] - v) * elapsed + (i === 1 ? .25 * Math.sin(Math.PI * elapsed) : 0)));
    set.moon.rotation.y = Math.atan2(-set.moon.position.x, -set.moon.position.z);
    set.clouds.rotation.y = .03 * Math.sin(idle * .05) + .25 * (settled ? 1 : elapsed);
    const height = EVENINGS.wax[0] + (EVENINGS.wax[1] - EVENINGS.wax[0]) * (settled ? 1 : elapsed);
    set.wax.scale.y = height;
    set.sillFlame.position.y = .07 + .3 * height;
    set.sillFlame.scale.setScalar(1 + .08 * Math.sin(flicker * 1.4));
    sillLight.intensity = 7 * (1 + .05 * Math.sin(flicker * 1.4));
    moth.rotation.y = idle * 2.3;
    moth.position.y = W.sill + .25 + .3 * height + .06 * Math.sin(idle * 3.1);
    mothWings.forEach(({ wing, side }) => { wing.rotation.z = side * (.35 + .6 * Math.sin(idle * 13)); });
    set.curtains.forEach((curtain, i) => { curtain.rotation.x = .03 * Math.sin(idle * .9 + i * 2); });

    // Props: the spinning wheel, a book, the candle, the sparrow.
    const s = spin.update(dt), sK = s < 0 ? 0 : hold(s, [0, 1.9], .45);
    wheelTurn += dt * 5 * sK;
    set.wheel.rotation.x = wheelTurn;
    const b = slide.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.7], .45);
    set.book.position.z = .12 + .25 * bK;
    set.book.rotation.z = .3 * bK;
    const f = flare.update(dt), fK = f < 0 ? 0 : hold(f, [0, 1.7], .45);
    set.flame.scale.set(1 + .1 * Math.sin(flicker) + .5 * fK, 1 + .15 * Math.sin(flicker * 1.3) + 1.2 * fK, 1 + .5 * fK);
    candleLight.intensity = 9 * (1 + .06 * Math.sin(flicker * 1.1) + .6 * fK);
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.5], .4);
    sparrowBody.position.y = .18 * hK * Math.abs(Math.sin(h * 6));
    sparrowBody.rotation.y = .4 * Math.sin(idle * .7) + 2 * hK;
    const w = twirl.update(dt), wK = w < 0 ? 0 : hold(w, [0, 1.7], .45);
    spoolTurn += dt * 6 * wK;
    spool.rotation.y = spoolTurn;
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    idle = 0;
    flicker = 0;
    wheelTurn = 0;
    spoolTurn = 0;
    pHeading = PRINCE_WATCH;
    rHeading = TO_ROOM;
    shadows.reset();
    for (const action of [clock, weaveAgain, storyTap, closeUps, spin, slide, flare, hop, twirl]) action.reset();
    rapunzel.reset();
    prince.reset();
    braid.reset();
  }
  const film = createFriendFilm({ at: value => { filmAt = value; }, start() { rewind(); pHeading = 0; rHeading = TO_PRINCE; update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  // A tap during a reaction only sounds again: starting over would make the thing jump.
  const play = (action, cue) => () => { if (!action.active) action.start(); sound(cue); };
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }), ...closeUps.target(FRIEND_CLOSEUPS[id], play(action, cue)) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.friend,
    tapTargets: [
      { ...rapunzel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      prince,
      prop('silk-spool', spool, .4, 0, twirl, 'weave'),
      prop('candle', set.table, .6, 1, flare, 'bell'),
      prop('spinning-wheel', set.spinner, .8, .8, spin, 'spin'),
      prop('bookshelf', set.shelf, .9, 1.1, slide, 'page'),
      prop('sparrow', sparrow, .4, .1, hop, 'chirp'),
    ].map(toTapTarget),
  }), { watch: film });
}
