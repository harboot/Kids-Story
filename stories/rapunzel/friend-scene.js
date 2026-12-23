import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { addLongBraid, createPerson } from './characters.js';
import { metadata } from './metadata.js';
import { addSparrow, createTowerRoom, ROOM, roomGround } from './room.js';

// Scene 5: inside the tower room at night, by candlelight. The prince climbs in through
// the window; Rapunzel, at her spinning wheel, turns to him (the camera sees her as he
// does), is startled and steps back, then slowly smiles (about 3 s). He holds out a spool
// of silk thread, she takes it and weaves a ladder on the peg beside the window. While
// she weaves, the evenings pass: the moon crosses the window, the sill candle burns down
// and the ladder grows a rung at a time. The camera ends by the bed, with both of them,
// the ladder and the moon in one frame.
export const FRIEND_STEPS = Object.freeze({
  enter: [0, 2.4], startle: [1.9, 4.2], smile: [4, 6], walk: [5.2, 6.4], gift: [6.3, 7.9], weave: [8.6, 11.4], evenings: [9, 11.4], settle: 12,
});
const S = FRIEND_STEPS;
const W = ROOM.window;
// Where she stands to weave: beside the ladder, facing it, by the window.
const WEAVE_AT = [ROOM.peg.x - .62, ROOM.peg.z + .38];
export const FRIEND_LAYOUT = Object.freeze({
  prince: { outside: [0, -1.1, -ROOM.radius - .5], sill: [0, W.sill - .05, -ROOM.radius + .1], inside: [.35, 0, -2.6], gift: [-1.05, 0, -1.55], watch: [.1, 0, -2.25] },
  rapunzel: { wheel: [-1.55, -1.25], back: [-1.95, -.75], weave: WEAVE_AT },
});
const L = FRIEND_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const AT_WHEEL = yawTo(L.rapunzel.wheel, [ROOM.wheel.x, ROOM.wheel.z]);
const TO_PRINCE = yawTo(L.rapunzel.back, [L.prince.inside[0], L.prince.inside[2]]);
const TO_RAPUNZEL = yawTo([L.prince.gift[0], L.prince.gift[2]], L.rapunzel.back);
const TO_LADDER = yawTo(L.rapunzel.weave, [ROOM.peg.x, ROOM.peg.z]);
// When the ladder has grown she turns round to the room (and the camera) and smiles.
const TO_ROOM = yawTo(L.rapunzel.weave, [1.5, -2]);
// While she weaves he watches her, half turned toward the bed side of the room.
const PRINCE_WATCH = yawTo([L.prince.watch[0], L.prince.watch[2]], [1.6, -2.7]);
const toGift = createPathMover([L.prince.inside, [-.4, 0, -2.1], L.prince.gift]);
const toWatch = createPathMover([L.prince.gift, [-.5, 0, -1.7], L.prince.watch]);
const toLadder = createPathMover([[L.rapunzel.back[0], 0, L.rapunzel.back[1]], [-1.25, 0, -2.4], [.1, 0, -2.95], [L.rapunzel.weave[0], 0, L.rapunzel.weave[1]]]);
/** Rungs on the ladder before and after she weaves. */
export const RUNGS = Object.freeze({ before: 2, after: 7 });
/** The moon's way across the window and the sill candle's height while the evenings pass. */
export const EVENINGS = Object.freeze({ moon: [[-1.3, 2.25], [-2.3, 2.75]], wax: [1, .4] });

export const FRIEND_POSE = {
  position: [2.1, 1.6, -2.35], target: [.2, 1.35, -2.95],
  framing: { verticalFov: 60, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 55,
};
export const FRIEND_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The prince climbs in at the window, the moon behind him.
    { t: 0, look: [0, 1.4, -3.9], angle: .12, distance: 2.9, height: .2 },
    { t: 1.5, look: [.1, 1.5, -3.2], angle: .15, distance: 2.1, height: .1 },
    // Rapunzel turns from her wheel, startled, as he sees her; then she slowly smiles.
    { t: 2.4, look: [-1.9, 1.5, -.8], angle: 2.1, distance: 1.7, height: .05 },
    { t: 3.4, look: [-1.95, 1.55, -.78], angle: 2.6, distance: 2, height: .05 },
    { t: 5.4, look: [-1.95, 1.55, -.76], angle: 2.5, distance: 1.7, height: .05 },
    // He holds out the spool of silk: both of them, from the side.
    { t: 6.9, look: [-1.5, 1.4, -1.15], angle: .72, distance: 1.9, height: .1 },
    // She carries the silk across the room to the ladder.
    { t: 7.9, look: [-.4, 1.35, -2.4], angle: .3, distance: 1.6, height: .12 },
    // She weaves by the window while the evenings pass: her face, her hands, the ladder.
    { t: 9, look: [.95, 1.4, -3.2], angle: 1.0, distance: 1.3, height: .15 },
    { t: 10.8, look: [.95, 1.45, -3.2], angle: 1.05, distance: 1.3, height: .15 },
  ],
});
// Rapunzel's story tap: close by her while she weaves another rung and smiles.
export const WEAVE_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [1.15, 1.4, -3.3], angle: .95, distance: 1.3, height: .12 },
    { t: 3.4, look: [1.15, 1.4, -3.3], angle: 1.0, distance: 1.3, height: .12 },
  ],
});
export const friendGround = roomGround;

export function createFriendScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'friend'),
    renderScene: scene, ...FRIEND_POSE, intro: FRIEND_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0x1e2440, hemisphere: [0x9a8ab0, 0x3a3038, 1.25],
    sun: { color: 0x9ab4f0, intensity: .85, position: [0, 5, -9] },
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

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.wheel[0], L.rapunzel.wheel[1], AT_WHEEL, sound, { tapSound: 'sing' });
  addLongBraid(THREE, kit, rapunzel);
  const prince = createPerson(THREE, scene, kit, 'prince', L.prince.outside[0], L.prince.outside[2], Math.PI, sound);
  // The spool of silk thread: in his hand, then in hers.
  const spool = addGroup(THREE, scene, 'Silk spool');
  mesh(new THREE.CylinderGeometry(.045, .045, .1, 10), new THREE.MeshLambertMaterial({ color: 0xfff2d4, emissive: 0x4a3a20, flatShading: true }), 0, 0, 0, 1, 1, 1, spool);
  for (const y of [-.055, .055]) mesh(new THREE.CylinderGeometry(.065, .065, .018, 10), matte(0xd8a84a), 0, y, 0, 1, 1, 1, spool);
  // A sparrow on the window sill.
  const sparrow = addGroup(THREE, scene, 'Sill sparrow', .55, W.sill + .02, -ROOM.radius + .3, 2.6);
  const sparrowBody = addGroup(THREE, sparrow, 'Sparrow body');
  addSparrow(THREE, kit, sparrowBody);
  // Night details (busier room, 2026-12-19): a pale patch of moonlight on the floor under
  // the window, fireflies over the pines outside, and a moth circling the sill candle.
  mesh(box, new THREE.MeshBasicMaterial({ color: 0x9ab0e0, transparent: true, opacity: .35, depthWrite: false }), -.15, .013, -2.75, 1.1, .01, 1.7, set.room);
  const nightGlow = new THREE.MeshBasicMaterial({ color: 0xfaf690 });
  for (let i = 0; i < 12; i++) mesh(round, nightGlow, -4 + (i * 1.71) % 6.5, 1 + (i * .43) % 1.1, -.45, .04, .04, .04, set.outside);
  const moth = addGroup(THREE, scene, 'Moth', -.18, W.sill + .55, -ROOM.radius + .3);
  const mothBody = addGroup(THREE, moth, 'Moth body', .22, 0, 0);
  mesh(round, matte(0xd8ccb0), 0, 0, 0, .015, .015, .04, mothBody);
  for (const side of [-1, 1]) mesh(box, matte(0xeee4cc), side * .04, .005, 0, .06, .005, .05, mothBody).rotation.z = side * .4;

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
    const toWatchAt = [S.weave[0] - .2, S.weave[0] + 1.2];
    if (settled || t >= toWatchAt[1]) { p = L.prince.watch; pFacing = PRINCE_WATCH; }
    else if (t >= toWatchAt[0]) { const m = toWatch.progress(smooth(span(t, toWatchAt))); p = m.position; pFacing = m.yaw; }
    else if (t >= S.walk[1]) { p = L.prince.gift; pFacing = TO_RAPUNZEL; }
    else if (t >= S.walk[0]) { const m = toGift.progress(smooth(span(t, S.walk))); p = m.position; pFacing = m.yaw; }
    else if (t >= S.enter[1]) { p = L.prince.inside; pFacing = yawTo([L.prince.inside[0], L.prince.inside[2]], L.rapunzel.back); }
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
      walk: settled ? 0 : Math.max(hold(t, [S.walk[0], S.walk[1] - .1], .25), hold(t, [toWatchAt[0], toWatchAt[1] - .1], .25)), hold: Math.max(giving, settled ? 0 : hold(t, [S.walk[0], S.gift[0]], .3) * .6),
      bow: .3 * (settled ? 0 : hold(t, [S.enter[1], S.startle[1]], .4)), expression: 'smile', talking: giving > .5,
    });

    // Rapunzel turns from her wheel, is startled, smiles, takes the silk and weaves.
    let r, rFacing;
    if (settled || t >= S.weave[0]) { r = [L.rapunzel.weave[0], 0, L.rapunzel.weave[1]]; rFacing = again >= 0 || (!settled && t < S.weave[1]) ? TO_LADDER : TO_ROOM; }
    else if (t >= S.gift[1] - .2) { const m = toLadder.progress(smooth(span(t, [S.gift[1] - .2, S.weave[0]]))); r = m.position; rFacing = m.yaw; }
    else if (t >= S.startle[0]) {
      const k = smooth(span(t, [S.startle[0] + .2, S.startle[0] + 1]));
      r = [L.rapunzel.wheel[0] + (L.rapunzel.back[0] - L.rapunzel.wheel[0]) * k, 0, L.rapunzel.wheel[1] + (L.rapunzel.back[1] - L.rapunzel.wheel[1]) * k];
      rFacing = TO_PRINCE;
    } else { r = [L.rapunzel.wheel[0], 0, L.rapunzel.wheel[1]]; rFacing = AT_WHEEL; }
    rHeading = settled && again < 0 && reducedMotion() ? TO_ROOM : turnToward(rHeading, rFacing, dt, 4);
    rapunzel.object.position.set(...r);
    rapunzel.object.rotation.y = rHeading;
    const startled = settled ? 0 : hold(t, [S.startle[0] + .2, S.smile[0] + .4], .35);
    const weaving = Math.max(settled ? 0 : hold(t, [S.weave[0], S.weave[1]], .5), again < 0 ? 0 : hold(again, [.5, 4], .5));
    rapunzel.pose(dt, {
      open: .3 * startled, cheek: .6 * startled, reach: .3 * (settled ? 0 : hold(t, [0, S.startle[0]], .3)),
      hold: Math.max(weaving * (.45 + .2 * Math.sin(idle * 3)), settled ? 0 : hold(t, [S.gift[0] + .9, S.weave[0]], .3) * .6),
      think: .3 * weaving * Math.max(0, Math.sin(idle * 3)),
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
    // The evenings pass: the moon crosses the window and the sill candle burns down.
    const passed = settled ? 1 : smooth(span(t, S.evenings));
    const [m0, m1] = EVENINGS.moon;
    set.moon.position.x = m0[0] + (m1[0] - m0[0]) * passed;
    set.moon.position.y = m0[1] + (m1[1] - m0[1]) * passed;
    const height = EVENINGS.wax[0] + (EVENINGS.wax[1] - EVENINGS.wax[0]) * passed;
    set.wax.scale.y = height;
    set.sillFlame.position.y = .07 + .3 * height;
    set.sillFlame.scale.setScalar(1 + .08 * Math.sin(flicker * 1.4));
    sillLight.intensity = 7 * (1 + .05 * Math.sin(flicker * 1.4));
    moth.rotation.y = idle * 2.3;
    moth.position.y = W.sill + .25 + .3 * height + .06 * Math.sin(idle * 3.1);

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
  });
}
