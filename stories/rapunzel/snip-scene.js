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

// Scene 6: the same tower room in bright daylight. Dame Gothel climbs in at the window.
// Rapunzel says by mistake that the prince climbs faster, and covers her mouth. The
// witch frowns, sees the silk ladder on its peg and points at it, steps up with her big
// scissors and snips off the long braid: it drops softly to the floor like a ribbon
// (about 3 s). Rapunzel looks down, sad. The camera stands near the window this time
// (scene 5 stood across the room) and turns in place.
export const SNIP_STEPS = Object.freeze({
  enter: [0, 2.4], walk: [2.4, 3.8], slip: [3.7, 5.5], oops: [5.2, 6.4], frown: [5.6, 7.4], point: [6.2, 7.4],
  approach: [6.9, 8.1], snip: [8.3, 9.3], sad: [9.1, 11.2], settle: 11.4,
});
const S = SNIP_STEPS;
const W = ROOM.window;
export const SNIP_LAYOUT = Object.freeze({
  gothel: { outside: [0, -1.1, -ROOM.radius - .5], sill: [0, W.sill - .05, -ROOM.radius + .1], inside: [-.3, 0, -3.1], stand: [-.9, 0, .6], snip: [1.3, 0, 2.4] },
  rapunzel: [.8, 0, 1.9],
});
const L = SNIP_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const R_TO_GOTHEL = yawTo(L.rapunzel, L.gothel.stand);
const G_TO_RAPUNZEL = yawTo(L.gothel.stand, L.rapunzel);
const G_TO_LADDER = yawTo(L.gothel.stand, [ROOM.peg.x, 0, ROOM.peg.z]);
const G_SNIP = yawTo(L.gothel.snip, L.rapunzel);
// Rapunzel turns away toward the window, and the witch steps up behind her.
const R_TO_SNIP = Math.PI + .2;
const inward = createPathMover([L.gothel.inside, [-.7, 0, -1.4], L.gothel.stand]);
const toSnip = createPathMover([L.gothel.stand, [-.15, 0, 2.45], [.6, 0, 2.85], L.gothel.snip]);

export const SNIP_POSE = {
  position: [.3, 1.6, -1.7], target: [.35, 1.3, 2],
  framing: { verticalFov: 60, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 55,
};
export const SNIP_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Dame Gothel climbs in at the window.
    { t: 0, look: [0, 1.3, -3.6], angle: .35, distance: 2.5, height: .25 },
    { t: 2.4, look: [-.6, 1.5, -1.6], angle: -.5, distance: 1.9, height: .15 },
    // Rapunzel lets slip that the prince climbs faster: her face.
    { t: 4.4, look: [.8, 1.55, 1.9], angle: -2.6, distance: 2, height: .05 },
    // The witch frowns and points at the silk ladder: her face.
    { t: 6.5, look: [-.9, 1.6, .6], angle: 2.05, distance: 2, height: .05 },
    // Snip! Both of them, from the window side.
    { t: 8.5, look: [1, 1.5, 2.15], angle: 3.2, distance: 2.6, height: .15 },
    // Rapunzel looks down, sad.
    { t: 10.1, look: [.8, 1.45, 1.9], angle: 3.3, distance: 1.9, height: .1 },
  ],
});
// Dame Gothel's story tap: her stern face while she snaps the scissors again.
export const SCISSORS_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [1.1, 1.6, 2.2], angle: 3.4, distance: 2.2, height: .1 },
    { t: 3.4, look: [1.1, 1.6, 2.2], angle: 3.3, distance: 2.2, height: .1 },
  ],
});
export const snipGround = roomGround;

export function createSnipScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'snip'),
    renderScene: scene, ...SNIP_POSE, intro: SNIP_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xbfe0f0, hemisphere: [0xfff6e4, 0x8a7a6a, 2],
    sun: { color: 0xfff0d0, intensity: 1.6, position: [0, 6, -10] },
  });
  const sound = createStorySound(audio);
  const set = createTowerRoom(THREE, scene, kit, { day: true });
  // A shaft of sunlight on the floor from the window.
  mesh(box, matte(0xd8b07a), 0, .012, -2.4, 1.3, .01, 2.6, set.room);
  set.rungs.forEach((rung, i) => { rung.visible = i < 6; });

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel[0], L.rapunzel[2], R_TO_GOTHEL, sound, { tapSound: 'sorry' });
  const braid = addLongBraid(THREE, kit, rapunzel);
  const gothel = createPerson(THREE, scene, kit, 'gothel', L.gothel.outside[0], L.gothel.outside[2], Math.PI, sound, { tapSound: 'wag' });
  // The witch's big scissors (in her hand while she snips) and the cut braid on the floor.
  const scissors = addGroup(THREE, gothel.grip, 'Big scissors', 0, -.04, .06);
  const blades = [-1, 1].map(side => {
    const blade = addGroup(THREE, scissors, 'Scissor blade');
    mesh(box, matte(0xc8ccd4), 0, 0, .14, .025, .015, .28, blade);
    mesh(new THREE.TorusGeometry(.05, .015, 4, 10), matte(0x3a3340), side * .03, 0, -.04, 1, 1, 1, blade).rotation.x = Math.PI / 2;
    return blade;
  });
  const fallen = addGroup(THREE, scene, 'Cut braid', L.rapunzel[0] - .55, 0, L.rapunzel[2] + .3, -1.9);
  const gold = matte(0xe8b84f), light = matte(0xf3cf6e);
  for (let i = 0; i < 12; i++) mesh(round, i % 2 ? light : gold, Math.sin(i * .5) * .35, .06, -i * .1, .08, .06, .07, fallen);
  for (let ring = 0; ring < 3; ring++) mesh(new THREE.TorusGeometry(.26 + ring * .14, .07, 5, 14), ring % 2 ? light : gold, .2, .05, -1.5, 1, 1, 1, fallen).rotation.x = Math.PI / 2;
  mesh(round, matte(0x6f9a58), 0, .07, .05, .09, .06, .09, fallen);
  const sparrow = addGroup(THREE, scene, 'Sill sparrow', -.55, W.sill + .02, -ROOM.radius + .3, 2.2);
  const sparrowBody = addGroup(THREE, sparrow, 'Sparrow body');
  mesh(round, matte(0x9a6a44), 0, .08, 0, .08, .07, .12, sparrowBody);
  mesh(round, matte(0xe8d6b4), 0, .07, .05, .055, .05, .06, sparrowBody);
  mesh(round, matte(0x9a6a44), 0, .16, .07, .05, .05, .05, sparrowBody);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !gothel.busy && !rapunzel.busy });
  const snapAgain = createActionClock(SCISSORS_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: SCISSORS_REPLAY,
    ready: () => clock.settled && !snapAgain.active,
    playing: () => snapAgain.active,
    start() { snapAgain.start(); sound('snip'); },
    react() { gothel.onTap(); },
  });
  const shimmer = createActionClock(2.2), sway = createActionClock(2.4), hop = createActionClock(2), spin = createActionClock(2.4), slide = createActionClock(2.2);
  let gHeading = Math.PI, rHeading = R_TO_GOTHEL, idle = 0, wheelTurn = 0, swayPhase = 0;

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = snapAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(.2)) sound('climb');
      if (clock.passed(S.slip[0])) sound('sing');
      if (clock.passed(S.oops[0])) sound('gasp');
      if (clock.passed(S.frown[0])) sound('caught');
      if (clock.passed(S.snip[0] + .3)) sound('snip');
      if (clock.passed(S.sad[0] + .3)) sound('sorry');
    }
    // Dame Gothel climbs in, walks over, frowns at the ladder, and steps up to snip.
    let g, gFacing;
    if (settled || t >= S.approach[1]) { g = L.gothel.snip; gFacing = G_SNIP; }
    else if (t >= S.approach[0]) { const m = toSnip.progress(smooth(span(t, S.approach))); g = m.position; gFacing = m.yaw; }
    else if (t >= S.walk[1]) { g = L.gothel.stand; gFacing = t >= S.point[0] ? G_TO_LADDER : G_TO_RAPUNZEL; }
    else if (t >= S.walk[0]) { const m = inward.progress(smooth(span(t, S.walk))); g = m.position; gFacing = m.yaw; }
    else {
      const u = span(t, S.enter), a = L.gothel.outside, b = L.gothel.sill, c = L.gothel.inside;
      if (u < .55) { const k = smooth(u / .55); g = a.map((v, i) => v + (b[i] - v) * k); }
      else { const k = smooth((u - .55) / .45); g = b.map((v, i) => v + (c[i] - v) * k); g[1] = b[1] * (1 - k) + .25 * Math.sin(Math.PI * k); }
      gFacing = 0;
    }
    gHeading = settled ? G_SNIP : turnToward(gHeading, gFacing, dt, 3.2);
    gothel.object.position.set(...g);
    gothel.object.rotation.y = gHeading;
    const frowning = settled ? 1 : hold(t, [S.frown[0], S.settle + 2], .4);
    const snipping = Math.max(settled ? 0 : hold(t, [S.approach[1] - .2, S.snip[1] + .2], .35), again < 0 ? 0 : hold(again, [.5, 3.9], .4));
    const snapPhase = settled && again < 0 ? 0 : Math.max(0, Math.sin(Math.PI * 2 * (again >= 0 ? again : t - S.snip[0])));
    gothel.pose(dt, {
      climb: settled ? 0 : hold(t, [0, S.enter[1] * .55], .3), crouch: settled ? 0 : .4 * hold(t, [S.enter[1] * .5, S.enter[1]], .3),
      walk: settled ? 0 : hold(t, [S.walk[0], S.walk[1] - .1], .25) + hold(t, [S.approach[0], S.approach[1] - .1], .25),
      point: settled ? 0 : hold(t, S.point, .35), hold: snipping, cross: settled ? (1 - snipping) * .9 : hold(t, [S.sad[0], S.settle + 2], .5) * (1 - snipping),
      expression: frowning > .3 ? 'angry' : undefined, talking: !settled && t > S.point[0] && t < S.point[1],
    });
    scissors.visible = snipping > .05;
    blades.forEach((blade, i) => { blade.rotation.y = (i ? 1 : -1) * .35 * snapPhase * snipping; });

    // Rapunzel lets it slip, covers her mouth, loses her long braid, and looks down.
    const cut = settled || t > S.snip[0] + .35;
    braid.cut.visible = !cut;
    const drop = settled ? 1 : smooth(span(t, [S.snip[0] + .35, S.snip[1]]));
    fallen.visible = cut;
    fallen.position.y = .5 * (1 - drop);
    fallen.rotation.z = .4 * (1 - drop);
    rHeading = settled ? R_TO_SNIP : turnToward(rHeading, t >= S.approach[0] ? R_TO_SNIP : R_TO_GOTHEL, dt, 3);
    rapunzel.object.rotation.y = rHeading;
    const oops = settled ? 0 : hold(t, S.oops, .3);
    const sad = settled ? 1 : hold(t, [S.sad[0], S.settle + 2], .6);
    rapunzel.pose(dt, {
      cheek: oops, bow: .45 * sad, open: .2 * (settled ? 0 : hold(t, S.slip, .4)),
      talking: !settled && t > S.slip[0] + .2 && t < S.slip[1] - .2,
      expression: sad > .3 ? 'sad' : oops > .3 ? 'surprised' : 'smile',
    });

    // Props: the cut braid shimmers, the ladder sways, the sparrow, the wheel, a book.
    const sh = shimmer.update(dt), shK = sh < 0 ? 0 : hold(sh, [0, 1.7], .4);
    fallen.scale.setScalar(1 + .12 * shK);
    const sw = sway.update(dt), swK = sw < 0 ? 0 : hold(sw, [0, 1.9], .45);
    swayPhase += dt * 4;
    set.peg.rotation.z = .2 * swK * Math.sin(swayPhase);
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.5], .4);
    sparrowBody.position.y = .18 * hK * Math.abs(Math.sin(h * 6));
    sparrowBody.rotation.y = .4 * Math.sin(idle * .7) + 2 * hK;
    const sp = spin.update(dt), spK = sp < 0 ? 0 : hold(sp, [0, 1.9], .45);
    wheelTurn += dt * 5 * spK;
    set.wheel.rotation.x = wheelTurn;
    const b = slide.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.7], .45);
    set.book.position.z = .12 + .25 * bK;
    set.book.rotation.z = .3 * bK;
  }

  function reset() {
    idle = 0;
    wheelTurn = 0;
    swayPhase = 0;
    gHeading = Math.PI;
    rHeading = R_TO_GOTHEL;
    for (const action of [clock, snapAgain, storyTap, shimmer, sway, hop, spin, slide]) action.reset();
    rapunzel.reset();
    gothel.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...gothel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      rapunzel,
      prop('cut-braid', fallen, .7, .1, shimmer, 'leaves'),
      prop('silk-ladder', set.peg, .6, -.8, sway, 'weave'),
      prop('sparrow', sparrow, .4, .1, hop, 'chirp'),
      prop('spinning-wheel', set.spinner, .8, .8, spin, 'spin'),
      prop('bookshelf', set.shelf, .9, 1.1, slide, 'page'),
    ].map(toTapTarget),
  });
}
