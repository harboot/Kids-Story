import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { addLongBraid, createPerson } from './characters.js';
import { metadata } from './metadata.js';
import { createTowerRoom, ROOM, roomGround } from './room.js';

// Scene 5: inside the tower room at night, by candlelight. The prince climbs in through
// the window; Rapunzel, at her spinning wheel, turns, is startled and steps back, then
// slowly smiles (her face, about 3 s). He holds out a spool of silk thread, she takes
// it, and she starts to weave a ladder on the peg by the window. The camera stands in
// the middle of the room and turns in place (no wall in the way).
export const FRIEND_STEPS = Object.freeze({
  enter: [0, 2.6], startle: [2.4, 4.6], smile: [4.4, 6.6], walk: [5.6, 6.8], gift: [6.6, 8.4], weave: [8.6, 10.8], settle: 11.2,
});
const S = FRIEND_STEPS;
const W = ROOM.window;
export const FRIEND_LAYOUT = Object.freeze({
  prince: { outside: [0, -1.1, -ROOM.radius - .5], sill: [0, W.sill - .05, -ROOM.radius + .1], inside: [0, 0, -3.1], gift: [.75, 0, -2.25] },
  rapunzel: { wheel: [-1.55, -1.25], back: [-1.95, -.75], weave: [1.85, -2.05] },
});
const L = FRIEND_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const AT_WHEEL = yawTo(L.rapunzel.wheel, [ROOM.wheel.x, ROOM.wheel.z]);
const TO_PRINCE = yawTo(L.rapunzel.back, [L.prince.inside[0], L.prince.inside[2]]);
const TO_RAPUNZEL = yawTo([L.prince.gift[0], L.prince.gift[2]], L.rapunzel.back);
// She weaves with her back to the peg, facing into the room.
const TO_LADDER = yawTo(L.rapunzel.weave, [0, 0]);
const PRINCE_WATCH = yawTo([L.prince.gift[0], L.prince.gift[2]], L.rapunzel.weave);
const toGift = createPathMover([L.prince.inside, [.5, 0, -2.7], L.prince.gift]);
const toLadder = createPathMover([[...L.rapunzel.back.slice(0, 1), 0, L.rapunzel.back[1]], [0, 0, -1.2], [L.rapunzel.weave[0], 0, L.rapunzel.weave[1]]]);
/** Rungs on the ladder before and after she weaves. */
export const RUNGS = Object.freeze({ before: 2, after: 5 });

export const FRIEND_POSE = {
  position: [0, 1.6, 1.5], target: [.2, 1.3, -2],
  framing: { verticalFov: 60, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 55,
};
export const FRIEND_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The prince climbs in at the window.
    { t: 0, look: [0, 1.3, -3.9], angle: .12, distance: 2.9, height: .25 },
    { t: 1.6, look: [-.9, 1.4, -2.4], angle: .9, distance: 1.9, height: .1 },
    // Rapunzel turns, startled, then slowly smiles: her face.
    { t: 2.8, look: [-1.85, 1.55, -.85], angle: 2.05, distance: 2.1, height: .05 },
    { t: 5.6, look: [-1.95, 1.55, -.75], angle: 2.2, distance: 1.9, height: .05 },
    // He holds out the spool of silk: both of them.
    { t: 6.5, look: [-1.2, 1.4, -1.6], angle: 1.3, distance: 1.6, height: .12 },
    { t: 7.4, look: [-1, 1.35, -1.3], angle: .5, distance: 2.5, height: .15 },
    // She weaves the ladder on the peg.
    { t: 9.6, look: [2.1, 1.5, -2.25], angle: -.6, distance: 2.1, height: .1 },
  ],
});
// Rapunzel's story tap: close by her while she weaves another rung and smiles.
export const WEAVE_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [2.05, 1.5, -2.2], angle: -.65, distance: 2, height: .1 },
    { t: 3.4, look: [2.05, 1.5, -2.2], angle: -.55, distance: 2, height: .1 },
  ],
});
export const friendGround = roomGround;

export function createFriendScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'friend'),
    renderScene: scene, ...FRIEND_POSE, intro: FRIEND_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0x1e2440, hemisphere: [0xffd8a8, 0x4a3a40, 1.35],
    sun: { color: 0x9ab0e8, intensity: .7, position: [0, 5, -9] },
  });
  const sound = createStorySound(audio);
  const set = createTowerRoom(THREE, scene, kit);
  const candleLight = new THREE.PointLight(0xffb060, 9, 9, 1.6);
  candleLight.name = 'Candle light';
  candleLight.position.set(ROOM.table.x, 1.5, ROOM.table.z);
  scene.add(candleLight);

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.wheel[0], L.rapunzel.wheel[1], AT_WHEEL, sound, { tapSound: 'sing' });
  addLongBraid(THREE, kit, rapunzel);
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.outside[0], L.prince.outside[2], Math.PI, sound);
  // The spool of silk thread: in his hand, then in hers.
  const spool = addGroup(THREE, scene, 'Silk spool');
  mesh(new THREE.CylinderGeometry(.07, .07, .14, 10), matte(0xf2e6c8), 0, 0, 0, 1, 1, 1, spool);
  for (const y of [-.08, .08]) mesh(new THREE.CylinderGeometry(.1, .1, .025, 10), matte(0x8a5a3a), 0, y, 0, 1, 1, 1, spool);
  // A sparrow on the window sill.
  const sparrow = addGroup(THREE, scene, 'Sill sparrow', .55, W.sill + .02, -ROOM.radius + .3, 2.6);
  const sparrowBody = addGroup(THREE, sparrow, 'Sparrow body');
  mesh(round, matte(0x9a6a44), 0, .08, 0, .08, .07, .12, sparrowBody);
  mesh(round, matte(0xe8d6b4), 0, .07, .05, .055, .05, .06, sparrowBody);
  mesh(round, matte(0x9a6a44), 0, .16, .07, .05, .05, .05, sparrowBody);
  mesh(kit.facet, matte(0xe0a43c), 0, .16, .12, .015, .015, .03, sparrowBody);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !rapunzel.busy && !prince.busy });
  const weaveAgain = createActionClock(WEAVE_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: WEAVE_REPLAY,
    ready: () => clock.settled && !weaveAgain.active,
    playing: () => weaveAgain.active,
    start() { weaveAgain.start(); sound('weave'); },
    react() { rapunzel.onTap(); },
  });
  const spin = createActionClock(2.4), slide = createActionClock(2.2), flare = createActionClock(2.2), hop = createActionClock(2), twirl = createActionClock(2.2);
  let pHeading = Math.PI, rHeading = AT_WHEEL, idle = 0, wheelTurn = 0, flicker = 0, spoolTurn = 0;

  function update(dt) {
    idle += dt;
    flicker += dt * 7;
    const t = clock.update(dt), again = weaveAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(.2)) sound('climb');
      if (clock.passed(S.startle[0] + .2)) sound('gasp');
      if (clock.passed(S.smile[0] + .6)) sound('greet');
      if (clock.passed(S.gift[0] + .3)) sound('leaves');
      if (clock.passed(S.weave[0])) sound('weave');
    }
    // The prince climbs up to the sill, steps down into the room, and brings the silk.
    let p, pFacing;
    if (settled || t >= S.walk[1]) { p = L.prince.gift; pFacing = t >= S.weave[0] || settled ? PRINCE_WATCH : TO_RAPUNZEL; }
    else if (t >= S.walk[0]) { const m = toGift.progress(smooth(span(t, S.walk))); p = m.position; pFacing = m.yaw; }
    else if (t >= S.enter[1]) { p = L.prince.inside; pFacing = Math.PI * 0 + yawTo([0, -3.1], L.rapunzel.back); }
    else {
      const u = span(t, S.enter);
      const a = L.prince.outside, b = L.prince.sill, c = L.prince.inside;
      if (u < .55) { const k = smooth(u / .55); p = a.map((v, i) => v + (b[i] - v) * k); }
      else { const k = smooth((u - .55) / .45); p = b.map((v, i) => v + (c[i] - v) * k); p[1] = b[1] * (1 - k) + .25 * Math.sin(Math.PI * k); }
      pFacing = 0;
    }
    pHeading = settled ? PRINCE_WATCH : turnToward(pHeading, pFacing, dt, 3.2);
    prince.object.position.set(...p);
    prince.object.rotation.y = pHeading;
    const giving = settled ? 0 : hold(t, [S.gift[0], S.gift[1] - .3], .4);
    prince.pose(dt, {
      climb: settled ? 0 : hold(t, [0, S.enter[1] * .55], .3), crouch: settled ? 0 : .4 * hold(t, [S.enter[1] * .5, S.enter[1]], .3),
      walk: settled ? 0 : hold(t, [S.walk[0], S.walk[1] - .1], .25), hold: Math.max(giving, settled ? 0 : hold(t, [S.walk[0], S.gift[0]], .3) * .6),
      bow: .3 * (settled ? 0 : hold(t, [S.enter[1], S.startle[1]], .4)), expression: 'smile', talking: giving > .5,
    });

    // Rapunzel turns from her wheel, is startled, smiles, takes the silk and weaves.
    let r, rFacing;
    if (settled || t >= S.weave[0]) { r = [L.rapunzel.weave[0], 0, L.rapunzel.weave[1]]; rFacing = TO_LADDER; }
    else if (t >= S.gift[1] - .2) { const m = toLadder.progress(smooth(span(t, [S.gift[1] - .2, S.weave[0]]))); r = m.position; rFacing = m.yaw; }
    else if (t >= S.startle[0]) {
      const k = smooth(span(t, [S.startle[0] + .2, S.startle[0] + 1]));
      r = [L.rapunzel.wheel[0] + (L.rapunzel.back[0] - L.rapunzel.wheel[0]) * k, 0, L.rapunzel.wheel[1] + (L.rapunzel.back[1] - L.rapunzel.wheel[1]) * k];
      rFacing = TO_PRINCE;
    } else { r = [L.rapunzel.wheel[0], 0, L.rapunzel.wheel[1]]; rFacing = AT_WHEEL; }
    rHeading = settled ? TO_LADDER : turnToward(rHeading, rFacing, dt, 4);
    rapunzel.object.position.set(...r);
    rapunzel.object.rotation.y = rHeading;
    const startled = settled ? 0 : hold(t, [S.startle[0], S.smile[0] + .4], .35);
    const weaving = Math.max(settled ? .35 : hold(t, [S.weave[0], S.settle + 2], .5), again < 0 ? 0 : hold(again, [.5, 4], .5));
    rapunzel.pose(dt, {
      open: .55 * startled, reach: .3 * (settled ? 0 : hold(t, [0, S.startle[0]], .3)),
      hold: Math.max(weaving * (.7 + .3 * Math.sin(idle * 3)), settled ? 0 : hold(t, [S.gift[0] + .9, S.weave[0]], .3) * .6),
      think: .4 * weaving * Math.max(0, Math.sin(idle * 3)),
      expression: startled > .3 && t < S.smile[0] + .3 ? 'surprised' : 'smile',
      talking: !settled && t > S.smile[0] + .5 && t < S.smile[1],
    });
    // The spool moves from his hand to hers.
    const inHers = settled || t > S.gift[0] + 1;
    (inHers ? rapunzel.grip : prince.grip).add(spool);
    spool.position.set(0, -.04, .04);
    spool.visible = settled || t > S.walk[0] - .3;
    spool.rotation.x = Math.PI / 2;
    // The ladder grows a rung at a time while she weaves.
    const woven = settled ? RUNGS.after : RUNGS.before + (RUNGS.after - RUNGS.before) * smooth(span(t, [S.weave[0] + .3, S.weave[1]]));
    const extra = again < 0 ? 0 : (again > 2 ? 1 : 0);
    set.rungs.forEach((rung, i) => { rung.visible = i < Math.round(woven) + extra; });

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
  }

  function reset() {
    idle = 0;
    flicker = 0;
    wheelTurn = 0;
    spoolTurn = 0;
    pHeading = Math.PI;
    rHeading = AT_WHEEL;
    for (const action of [clock, weaveAgain, storyTap, spin, slide, flare, hop, twirl]) action.reset();
    rapunzel.reset();
    prince.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...rapunzel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      prince,
      prop('silk-spool', spool, .4, 0, twirl, 'weave'),
      prop('candle', set.table, .6, 1, flare, 'bell'),
      prop('spinning-wheel', set.spinner, .8, .8, spin, 'spin'),
      prop('bookshelf', set.shelf, .9, 1.1, slide, 'page'),
      prop('sparrow', sparrow, .4, .1, hop, 'chirp'),
    ].map(toTapTarget),
  });
}
