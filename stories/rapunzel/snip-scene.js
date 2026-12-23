import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { addLongBraid, braidMaterials, createPerson } from './characters.js';
import { addButterfly } from './critters.js';
import { metadata } from './metadata.js';
import { addSparrow, createTowerRoom, ROOM, roomGround } from './room.js';

// Scene 6: the same tower room in bright daylight, sunlight falling in at the window.
// Dame Gothel climbs in. Rapunzel says by mistake that the prince climbs faster and
// covers her mouth (her face, close). The witch frowns, points at the silk ladder beside
// the window, then steps up behind her with big silver scissors: snip! The long braid
// drops softly to the floor (seen from the side). Rapunzel turns and looks down at it,
// sad, and the witch points to the window: Rapunzel must go far away, with a little
// bundle. The camera ends by the window, facing them.
export const SNIP_STEPS = Object.freeze({
  enter: [0, 2.4], walk: [2.4, 3.6], slip: [3.5, 5.2], oops: [5, 6.2], frown: [5.4, 7.2], point: [6, 7.3],
  approach: [7.2, 8.4], snip: [8.6, 9.6], sad: [9.4, 11], send: [11, 12.6], settle: 13,
});
const S = SNIP_STEPS;
const W = ROOM.window;
const R0 = [.6, 0, 1.2];
// Rapunzel turns away from the witch to snip: toward the bed side and the window.
const FACE_SNIP = [.74, -.67], BACK = [-.74, .67], SIDE = [-.67, -.74];
const around = (base, ...steps) => steps.reduce((p, [v, k]) => [p[0] + v[0] * k, 0, p[2] + v[1] * k], base);
export const SNIP_LAYOUT = Object.freeze({
  gothel: { outside: [0, -1.1, -ROOM.radius - .5], sill: [0, W.sill - .05, -ROOM.radius + .1], inside: [-.3, 0, -3.1], stand: [-.4, 0, -.9], snip: around(R0, [BACK, .45], [SIDE, .45]), back: [1.3, 0, .55] },
  rapunzel: R0, away: [.45, 0, .5],
  // The cut braid lies from her heels back along the floor, ending in its coil.
  fallen: around(R0, [BACK, .2]),
});
const L = SNIP_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const R_TO_GOTHEL = yawTo(L.rapunzel, L.gothel.stand);
const G_TO_RAPUNZEL = yawTo(L.gothel.stand, L.rapunzel);
const G_TO_LADDER = yawTo(L.gothel.stand, [ROOM.peg.x, 0, ROOM.peg.z]);
const G_SNIP = yawTo(L.gothel.snip, [L.rapunzel[0], 0, L.rapunzel[2]]);
const G_TO_WINDOW = yawTo(L.gothel.back, [0, 0, -ROOM.radius]);
const R_TO_SNIP = Math.atan2(FACE_SNIP[0], FACE_SNIP[1]);
const R_TO_BRAID = yawTo(L.rapunzel, around(L.fallen, [BACK, .9]));
const R_TO_WINDOW = yawTo(L.away, [0, 0, -ROOM.radius]);
const inward = createPathMover([L.gothel.inside, [-.7, 0, -1.9], L.gothel.stand]);
const toSnip = createPathMover([L.gothel.stand, [-.45, 0, .2], L.gothel.snip]);
const stepBack = createPathMover([L.gothel.snip, [.2, 0, .45], L.gothel.back]);
const STEP_BACK = [S.snip[1], S.snip[1] + 1.2];

export const SNIP_POSE = {
  position: [1.6, 1.6, -1.2], target: [-.05, 1.3, .7],
  framing: { verticalFov: 60, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 55,
};
export const SNIP_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Dame Gothel climbs in at the sunny window.
    { t: 0, look: [0, 1.3, -3.6], angle: .35, distance: 2.5, height: .25 },
    { t: 2.4, look: [-.6, 1.5, -1.6], angle: -.5, distance: 1.9, height: .15 },
    // Rapunzel lets slip that the prince climbs faster, and covers her mouth: her face.
    { t: 4.4, look: [.6, 1.55, 1.2], angle: -2.45, distance: 1.7, height: .05 },
    { t: 5.6, look: [.6, 1.55, 1.2], angle: -2.5, distance: 1.55, height: .05 },
    // The witch frowns and points at the silk ladder: both in one frame, from the side.
    { t: 6.8, look: [.55, 1.45, -2.2], angle: 1.1, distance: 1.8, height: .4 },
    // Snip! From the side: the braid down her back, the scissors, both faces.
    { t: 8.9, look: [.35, 1.45, 1.15], angle: -2.77, distance: 1.8, height: .15 },
    { t: 9.5, look: [.3, 1.4, 1.2], angle: -2.7, distance: 1.8, height: .15 },
    { t: 10.1, look: [.45, 1.35, 1.3], angle: -1.45, distance: 1.25, height: .4 },
    // Rapunzel looks down at her long braid on the floor, sad.
    { t: 10.8, look: [.3, 1.2, 1.5], angle: -.7, distance: 1.5, height: .4 },
    { t: 11.4, look: [.45, 1.35, 1], angle: -1.5, distance: 1.1, height: .3 },
    // The witch sends her away: from the window side.
    { t: 12.2, look: [.2, 1.35, .6], angle: 2.6, distance: 2.1, height: .15 },
  ],
});
// Dame Gothel's story tap: her stern face while she snaps the scissors again.
export const SCISSORS_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [1.3, 1.65, .55], angle: 3.4, distance: 1.6, height: .05 },
    { t: 3.4, look: [1.3, 1.65, .55], angle: 3.3, distance: 1.6, height: .05 },
  ],
});
export const snipGround = roomGround;

export function createSnipScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'snip'),
    renderScene: scene, ...SNIP_POSE, intro: SNIP_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xbfe0f0, hemisphere: [0xfff2dc, 0x8a7060, 1.65],
    sun: { color: 0xfff0d0, intensity: 1.9, position: [0, 6, -10] },
  });
  const sound = createStorySound(audio);
  const set = createTowerRoom(THREE, scene, kit, { day: true });
  // Sunlight from the window: a bright patch on the floor, a soft beam and dust motes.
  const sunny = new THREE.MeshBasicMaterial({ color: 0xffe8b0 });
  mesh(box, sunny, 0, .012, -2.6, 1.3, .01, 2.2, set.room);
  const beam = mesh(box, new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: .14, depthWrite: false }), 0, .95, -3.15, 1.3, .9, 2.4, set.room);
  beam.rotation.x = -.62;
  const motes = addGroup(THREE, scene, 'Dust motes', 0, 0, -3);
  const moteGlow = new THREE.MeshBasicMaterial({ color: 0xfffbe8 });
  for (let i = 0; i < 14; i++) mesh(round, moteGlow, -.55 + (i * .37) % 1.1, .3 + (i * .53) % 1.6, -.6 + (i * .29) % 1.2, .012, .012, .012, motes);
  set.rungs.forEach((rung, i) => { rung.visible = i < 8; });

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel[0], L.rapunzel[2], R_TO_GOTHEL, sound, { tapSound: 'sorry' });
  const braid = addLongBraid(THREE, kit, rapunzel);
  const gothel = createPerson(THREE, scene, kit, 'gothel', L.gothel.outside[0], L.gothel.outside[2], Math.PI, sound, { tapSound: 'wag' });
  // The witch's big silver scissors (in her hand while she snips).
  const scissors = addGroup(THREE, gothel.grip, 'Big scissors', 0, -.04, .06);
  const steel = new THREE.MeshLambertMaterial({ color: 0xeef2f8, emissive: 0x3a4048, flatShading: true });
  const blades = [-1, 1].map(side => {
    const blade = addGroup(THREE, scissors, 'Scissor blade');
    mesh(box, steel, 0, 0, .2, .05, .02, .4, blade);
    mesh(new THREE.TorusGeometry(.07, .022, 4, 10), matte(0x8a3a4a), side * .04, 0, -.06, 1, 1, 1, blade).rotation.x = Math.PI / 2;
    return blade;
  });
  // The sparkle of the snip at the nape of her neck.
  const sparkle = addGroup(THREE, rapunzel.object, 'Snip sparkle', 0, 1.25, -.24);
  for (const [sx, sy] of [[.03, .16], [.16, .03]]) mesh(box, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0, sx, sy, .02, sparkle).rotation.z = Math.PI / 4;
  // The cut braid: from her heels back along the floor to its big coil.
  const fallen = addGroup(THREE, scene, 'Cut braid', L.fallen[0], 0, L.fallen[2], R_TO_SNIP);
  const { gold, light } = braidMaterials(THREE);
  for (let i = 0; i < 11; i++) mesh(round, i % 2 ? light : gold, Math.sin(i * .5) * .15, .06, -i * .085, .085, .065, .075, fallen);
  for (let ring = 0; ring < 3; ring++) mesh(new THREE.TorusGeometry(.26 + ring * .14, .075, 5, 14), ring % 2 ? light : gold, .1, .05 + ring * .015, -1.2, 1, 1, 1, fallen).rotation.x = Math.PI / 2;
  mesh(round, matte(0xf1e4c4), 0, .07, .05, .09, .06, .09, fallen);
  // Her little bundle for the journey.
  const bundle = addGroup(THREE, rapunzel.grip, 'Bundle', 0, -.12, .04);
  mesh(round, matte(0xd8a06a), 0, -.05, 0, .11, .1, .1, bundle);
  for (const side of [-1, 1]) mesh(round, matte(0xb8784a), side * .04, .05, 0, .035, .05, .03, bundle);
  const sparrow = addGroup(THREE, scene, 'Sill sparrow', .62, W.sill + .02, -ROOM.radius + .3, 2.2);
  const sparrowBody = addGroup(THREE, sparrow, 'Sparrow body');
  addSparrow(THREE, kit, sparrowBody);
  // Day details (busier room, 2026-12-19): fresh flowers in a jug on the table, the
  // basket of food Dame Gothel brought up, set down by the window, and two butterflies
  // that flew in on the sunshine.
  const jug = addGroup(THREE, set.table, 'Flower jug', -.18, .83, .26);
  mesh(new THREE.CylinderGeometry(.06, .08, .18, 8), matte(0x6a9ad8), 0, .09, 0, 1, 1, 1, jug);
  for (let i = 0; i < 7; i++) {
    const a = i * .9, lean = .06 + (i % 3) * .03;
    mesh(box, matte(0x4f7d48), Math.cos(a) * lean / 2, .25, Math.sin(a) * lean / 2, .015, .22, .015, jug).rotation.set(Math.sin(a) * .3, 0, -Math.cos(a) * .3);
    mesh(round, matte([0xf2d060, 0xffffff, 0xe86a8a, 0xf2a03a][i % 4]), Math.cos(a) * lean, .36 + (i % 2) * .04, Math.sin(a) * lean, .045, .035, .045, jug);
  }
  const food = addGroup(THREE, scene, 'Food basket', -.95, 0, -3.45, .5);
  mesh(new THREE.CylinderGeometry(.26, .2, .24, 10), matte(0xb8894a), 0, .12, 0, 1, 1, 1, food);
  mesh(new THREE.TorusGeometry(.2, .025, 4, 10, Math.PI), matte(0x8a5a3a), 0, .24, 0, 1, 1, 1, food);
  mesh(box, matte(0xf2f0e6), -.05, .25, .02, .36, .02, .3, food).rotation.z = .1;
  mesh(round, matte(0xd8a060), -.08, .28, -.04, .13, .07, .08, food);
  for (const [x, z] of [[.09, .06], [.14, -.06], [.03, .12]]) mesh(round, matte(0xd84a3a), x, .29, z, .05, .05, .05, food);
  addButterfly(THREE, kit, scene, -1.05, 2.3, -3.62, .3, 0xf2a03a);
  addButterfly(THREE, kit, scene, 1.1, 1.95, -3.7, -.4, 0x6a9ae8);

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
    // Dame Gothel climbs in, walks over, frowns at the ladder, steps up to snip, and
    // then points to the window: Rapunzel must go.
    let g, gFacing;
    if (settled || t >= STEP_BACK[1]) { g = L.gothel.back; gFacing = settled || t >= S.send[0] ? G_TO_WINDOW : yawTo(L.gothel.back, L.rapunzel); }
    else if (t >= STEP_BACK[0]) { const m = stepBack.progress(smooth(span(t, STEP_BACK))); g = m.position; gFacing = m.yaw; }
    else if (t >= S.approach[1]) { g = L.gothel.snip; gFacing = G_SNIP; }
    else if (t >= S.approach[0]) { const m = toSnip.progress(smooth(span(t, S.approach))); g = m.position; gFacing = m.yaw; }
    else if (t >= S.walk[1]) { g = L.gothel.stand; gFacing = t >= S.point[0] ? G_TO_LADDER : G_TO_RAPUNZEL; }
    else if (t >= S.walk[0]) { const m = inward.progress(smooth(span(t, S.walk))); g = m.position; gFacing = m.yaw; }
    else {
      const u = span(t, S.enter), a = L.gothel.outside, b = L.gothel.sill, c = L.gothel.inside;
      if (u < .55) { const k = smooth(u / .55); g = a.map((v, i) => v + (b[i] - v) * k); }
      else { const k = smooth((u - .55) / .45); g = b.map((v, i) => v + (c[i] - v) * k); g[1] = b[1] * (1 - k) + .25 * Math.sin(Math.PI * k); }
      gFacing = 0;
    }
    gHeading = settled && reducedMotion() ? G_TO_WINDOW : turnToward(gHeading, gFacing, dt, 3.2);
    gothel.object.position.set(...g);
    gothel.object.rotation.y = gHeading;
    const frowning = settled ? 1 : hold(t, [S.frown[0], S.settle + 2], .4);
    const snipping = Math.max(settled ? 0 : hold(t, [S.approach[1] - .2, S.snip[1] + .2], .35), again < 0 ? 0 : hold(again, [.5, 3.9], .4));
    const snapPhase = settled && again < 0 ? 0 : Math.max(0, Math.sin(Math.PI * 2 * (again >= 0 ? again : t - S.snip[0])));
    const sending = settled ? 1 : hold(t, [S.send[0], S.settle + 2], .45);
    gothel.pose(dt, {
      climb: settled ? 0 : hold(t, [0, S.enter[1] * .55], .3), crouch: settled ? 0 : .4 * hold(t, [S.enter[1] * .5, S.enter[1]], .3),
      walk: settled ? 0 : hold(t, [S.walk[0], S.walk[1] - .1], .25) + hold(t, [S.approach[0], S.approach[1] - .1], .25) + hold(t, [STEP_BACK[0] + .1, STEP_BACK[1] - .1], .25),
      point: Math.max(settled ? 0 : hold(t, S.point, .35), sending) * (1 - snipping), hold: snipping,
      cross: settled ? 0 : hold(t, [S.sad[0], S.send[0] + .3], .4) * (1 - snipping),
      expression: frowning > .3 ? 'angry' : undefined, talking: !settled && ((t > S.point[0] && t < S.point[1]) || (t > S.send[0] + .2 && t < S.send[1])),
    });
    scissors.visible = snipping > .05;
    blades.forEach((blade, i) => { blade.rotation.y = (i ? 1 : -1) * .4 * snapPhase * snipping; });

    // Rapunzel lets it slip, covers her mouth, loses her long braid, looks down at it,
    // and walks toward the window with her bundle.
    const cut = settled || t > S.snip[0] + .35;
    braid.cut.visible = !cut;
    const drop = settled ? 1 : smooth(span(t, [S.snip[0] + .35, S.snip[1] + .1]));
    fallen.visible = cut;
    fallen.position.y = .9 * (1 - drop);
    fallen.rotation.z = .4 * (1 - drop);
    const flash = settled ? 0 : hold(t, [S.snip[0] + .25, S.snip[0] + .75], .2);
    sparkle.visible = flash > .02;
    sparkle.scale.setScalar(.3 + 1.2 * flash);
    sparkle.rotation.z = t * 3;
    const leave = settled ? 1 : smooth(span(t, [S.send[0] + .4, S.send[1]]));
    rapunzel.object.position.set(L.rapunzel[0] + (L.away[0] - L.rapunzel[0]) * leave, 0, L.rapunzel[2] + (L.away[2] - L.rapunzel[2]) * leave);
    const rFacing = settled || t >= S.send[0] + .2 ? R_TO_WINDOW : t >= S.sad[0] + .2 ? R_TO_BRAID : t >= S.approach[0] ? R_TO_SNIP : R_TO_GOTHEL;
    rHeading = settled && reducedMotion() ? R_TO_WINDOW : turnToward(rHeading, rFacing, dt, 3);
    rapunzel.object.rotation.y = rHeading;
    bundle.visible = settled || t > S.send[0] + .2;
    const oops = settled ? 0 : hold(t, S.oops, .3);
    const sad = settled ? 1 : hold(t, [S.sad[0], S.settle + 2], .6);
    const shocked = settled ? 0 : hold(t, [S.snip[0] + .3, S.sad[0] + .4], .3);
    rapunzel.pose(dt, {
      cheek: Math.max(oops, shocked * .7), bow: .3 * sad + .25 * (settled ? 0 : hold(t, [S.sad[0] + .3, S.send[0]], .4)),
      open: .2 * (settled ? 0 : hold(t, S.slip, .4)), hold: .7 * sending, walk: settled ? 0 : hold(t, [S.send[0] + .4, S.send[1] - .1], .25),
      talking: !settled && t > S.slip[0] + .2 && t < S.slip[1] - .2,
      expression: sad > .3 ? 'sad' : shocked > .3 || oops > .3 ? 'surprised' : 'smile',
    });

    motes.rotation.y += dt * .08;
    motes.position.y = .05 * Math.sin(idle * .5);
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
    motes.rotation.y = 0;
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
    update, reset, music: MUSIC.snip,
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
