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
import { addLongBraid, addShortHair, createPerson } from './characters.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { createButterfly } from './critters.js';
import { addFoodBasket } from './garden-props.js';
import { metadata } from './metadata.js';
import { createPainter } from './painted.js';
import { addSparrow, addWindowBeam, addWindowLight, createTowerRoom, ROOM, roomGround } from './room.js';
import { createSnipFilm, SNIP_FILM as F } from './snip-watch.js';
import { addPlaitAlong, hairMaterial } from './tower-braid.js';

// Scene 6: the same tower room in bright daylight, the sun falling in at the window. Dame
// Gothel climbs in with her basket. Rapunzel says by mistake that the prince climbs faster
// and covers her mouth. The witch frowns, sees the silk ladder, and steps up behind her with
// big silver scissors: snip! The long braid sinks to the floor. Rapunzel touches her short
// hair, and the witch points to the window: she must go far away, with a little bundle.
/** The film's script, in its own seconds. */
export const SNIP_STEPS = Object.freeze({
  enter: [.5, 5.4], set: [6.8, 9.6], walk: [9.8, 12.9], slip: [13.5, 18.6], oops: [19.7, 25.2], frown: [25.8, 31], point: [32.2, 37],
  snip: [38.2, 43], cut: 41, sad: [44, 70], send: [56, 61], look: [62, 66.6], turn: 67, settle: 69,
});
/** When people have changed place in the dark between two shots. */
const CUTS = [F.snip, F.fall, F.send, F.goodbye];
const S = SNIP_STEPS;
const W = ROOM.window;
const R0 = [.6, 0, 1.2];
// Rapunzel turns away from the witch to snip: toward the bed side and the window.
const FACE_SNIP = [.74, -.67], BACK = [-.74, .67], SIDE = [-.67, -.74];
const around = (base, ...steps) => steps.reduce((p, [v, k]) => [p[0] + v[0] * k, 0, p[2] + v[1] * k], base);
export const SNIP_LAYOUT = Object.freeze({
  gothel: { outside: [0, -1.1, -ROOM.radius - .5], sill: [0, W.sill - .05, -ROOM.radius + .1], inside: [-.3, 0, -3.1], stand: [-.4, 0, -.9], snip: around(R0, [BACK, .45], [SIDE, .45]), back: [1.3, 0, .55] },
  basket: [-.95, .12, -3.4], goodbye: [.25, 0, -.6],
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
/** How far through [a, b] the time `t` is, 0..1. */
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export const SNIP_POSE = {
  position: [1.6, 1.6, -1.2], target: [-.05, 1.3, .7],
  framing: { verticalFov: 60, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 55,
};
// Dame Gothel's story tap: her stern face while she snaps the scissors again.
export const SCISSORS_REPLAY = Object.freeze({
  duration: 4.6, fromPose: true, absolute: true,
  keys: [
    { t: 1.1, look: [1.3, 1.65, .55], angle: 3.4, distance: 1.6, height: .05 },
    { t: 3.4, look: [1.3, 1.65, .55], angle: 3.3, distance: 1.6, height: .05 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: SNIP_POSE, ...plan });
export const SNIP_CLOSEUPS = Object.freeze({
  'cut-braid': near({ look: [-.05, .12, 1.8], angle: -2.5, distance: 1.6, height: 1.3, arrive: 1.5, back: 1.5 }),
  'silk-ladder': near({ look: [1.5, 1.35, -3.55], angle: -.35, distance: 1.7, height: .25 }),
  sparrow: near({ look: [.62, 1.08, -3.9], angle: .1, distance: 1.4, height: .35 }),
  'spinning-wheel': near({ look: [-2.55, .95, -1.5], angle: 1.2, distance: 1.9, height: .6, arrive: 1.5, back: 1.5 }),
  bookshelf: near({ look: [-3.1, 1.65, -1.85], angle: 1.1, distance: 1.7, height: .4, arrive: 1.5, back: 1.5 }),
});
export const snipGround = roomGround;

export function createSnipScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'snip'),
    renderScene: scene, ...SNIP_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xbfe0f0, hemisphere: [0xfff2dc, 0x8a7060, 1.65],
    sun: { color: 0xfff0d0, intensity: 1.9, position: [-1.5, 8, -7] },
  });
  const sound = createStorySound(audio);
  const set = createTowerRoom(THREE, scene, kit, { day: true });
  // Sunlight from the window: a bright patch on the floor, a soft beam and dust motes.
  addWindowLight(THREE, set.room, { color: 0xffe6a8, opacity: .75, near: -3.1, far: -1.2 });
  addWindowBeam(THREE, set.room, { color: 0xfff4d0, opacity: .075 });
  const motes = addGroup(THREE, scene, 'Dust motes', 0, 0, -3);
  const moteGlow = new THREE.MeshBasicMaterial({ color: 0xfffbe8 });
  for (let i = 0; i < 14; i++) mesh(round, moteGlow, -.55 + (i * .37) % 1.1, .3 + (i * .53) % 1.6, -.6 + (i * .29) % 1.2, .012, .012, .012, motes);
  set.rungs.forEach((rung, i) => { rung.visible = i < 8; });

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel[0], L.rapunzel[2], R_TO_GOTHEL, sound, { tapSound: 'sorry' });
  const braid = addLongBraid(THREE, kit, rapunzel), locks = addShortHair(THREE, kit, rapunzel);
  const gothel = createPerson(THREE, scene, kit, 'gothel', L.gothel.outside[0], L.gothel.outside[2], Math.PI, sound, { tapSound: 'wag' });
  // The witch's big silver scissors (in her hand while she snips).
  const scissors = addGroup(THREE, gothel.grip, 'Big scissors', 0, -.04, .06);
  const handle = new THREE.TorusGeometry(.055, .014, 5, 14), plate = new THREE.ConeGeometry(.035, .36, 4);
  const blades = [-1, 1].map(side => {
    const blade = addGroup(THREE, scissors, 'Scissor blade'), shape = createPainter(THREE);
    shape.add(plate, 0xeef2f8, { at: [side * .008, side * .006, .2], turn: [Math.PI / 2, 0, 0], scale: [.8, 1, .25] });
    shape.add(box, 0xd4dae4, { at: [side * -.02, 0, -.02], turn: [0, side * .35, 0], scale: [.022, .016, .13] });
    shape.add(handle, 0x8a3a4a, { at: [side * -.05, 0, -.12], turn: [Math.PI / 2, 0, 0], scale: [.9, 1.25, 1] });
    shape.add(round, 0xd8a84a, { at: [0, .012, .03], scale: [.016, .008, .016] });
    shape.mesh('Steel', blade, { emissive: 0x2a3038 });
    return blade;
  });
  // The sparkle of the snip at the nape of her neck.
  const sparkle = addGroup(THREE, rapunzel.object, 'Snip sparkle', 0, 1.25, -.24);
  for (const [sx, sy] of [[.03, .16], [.16, .03]]) mesh(box, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0, sx, sy, .02, sparkle).rotation.z = Math.PI / 4;
  // The cut braid: from her heels back along the floor to its big coil.
  const fallen = addGroup(THREE, scene, 'Cut braid', L.fallen[0], 0, L.fallen[2], R_TO_SNIP);
  const floorWay = [[0, .09, .02], [.06, .085, -.25], [-.08, .085, -.5], [.02, .085, -.78], ...Array.from({ length: 24 }, (_, i) => {
    const a = .9 - i * .5, r = .44 - i * .011;
    return [.02 + Math.cos(a) * r - .2, .085 + .05 * (i / 23), -1.2 + Math.sin(a) * r * .9];
  })];
  const cutHair = createPainter(THREE), lobe = new THREE.SphereGeometry(1, 7, 5);
  addPlaitAlong(cutHair, lobe, new THREE.CatmullRomCurve3(floorWay.map(p => new THREE.Vector3(...p))), 82, .1);
  for (const [x, z] of [[0, .1], [.05, .08], [-.05, .07], [.02, .13]]) cutHair.add(lobe, 0xf7cf68, { at: [x, .08, z], scale: [.03, .025, .08] });
  for (const side of [-1, 1]) cutHair.add(lobe, 0x5f9a50, { at: [side * .1, .14, -.03], turn: [0, side * .4, side * .3], scale: [.09, .035, .05] });
  cutHair.mesh('Plaited hair', fallen, hairMaterial(1));
  // Her little bundle for the journey.
  const bundle = addGroup(THREE, rapunzel.grip, 'Bundle', 0, -.12, .04);
  const wrap = createPainter(THREE);
  wrap.add(round, 0xd8a06a, { at: [0, -.08, 0], scale: [.14, .12, .13] }).add(round, 0xc88a54, { at: [0, .025, 0], scale: [.05, .035, .05] });
  for (const side of [-1, 1]) wrap.add(round, 0xe0b080, { at: [side * .055, .055, 0], turn: [0, 0, side * -.7], scale: [.06, .025, .03] });
  for (let i = 0; i < 9; i++) wrap.add(round, 0xf4e4c4, { at: [Math.sin(i * 2.4) * .125, -.1 + .05 * Math.sin(i * 1.7), Math.cos(i * 2.4) * .117], scale: [.016, .016, .016] });
  wrap.mesh('Cloth bundle', bundle);
  const sparrow = addGroup(THREE, scene, 'Sill sparrow', .62, W.sill + .02, -ROOM.radius + .3, 2.2);
  const sparrowBody = addGroup(THREE, sparrow, 'Sparrow body');
  addSparrow(THREE, kit, sparrowBody);
  // Fresh flowers in a jug on the table, the witch's basket, and two butterflies on the sunshine.
  const jug = addGroup(THREE, set.table, 'Flower jug', -.24, .835, .22), posy = createPainter(THREE);
  posy.add(new THREE.LatheGeometry([[0, 0], [.06, 0], [.085, .07], [.05, .15], [.065, .19]].map(p => new THREE.Vector2(...p)), 12), 0x6a9ad8);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, r = .03 + i * .011, y = .36 - i * .009 + .03 * (i % 2);
    posy.add(box, 0x4f7d48, { at: [Math.sin(a) * r * .6, y / 2 + .08, Math.cos(a) * r * .6], turn: [Math.cos(a) * .35, 0, -Math.sin(a) * .35], scale: [.01, y - .14, .01] });
    for (let k = 0; k < 5; k++) posy.add(round, [0xf2d060, 0xffffff, 0xe86a8a, 0xf2a03a][i % 4], { at: [Math.sin(a) * r + Math.cos(k * 1.257) * .026, y, Math.cos(a) * r + Math.sin(k * 1.257) * .026], scale: [.02, .01, .02] });
    posy.add(round, 0xe0a030, { at: [Math.sin(a) * r, y + .008, Math.cos(a) * r], scale: [.014, .01, .014] });
  }
  posy.mesh('Jug of flowers', jug);
  const food = addFoodBasket(THREE, kit, gothel.grip, 'Food basket', 0, -.24, 0);
  const butterflies = [[-.95, 2.05, -3.5, 0xf2a03a], [.3, 1.5, -2.6, 0x6a9ae8]].map(([x, y, z, color], i) => ({ ...createButterfly(THREE, kit, scene, color), home: [x, y, z], phase: i * 2.1 }));
  // One soft shadow map: the sun through the window.
  for (const root of [rapunzel.object, gothel.object, fallen, set.bed, set.spinner, set.table, set.basket, set.peg]) root.traverse(node => {
    if (node.isMesh && !node.material.transparent && !node.material.isMeshBasicMaterial) node.castShadow = true;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4.6, right: 4.6, top: 5, bottom: -5, near: .5, far: 20 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0006;
  sun.shadow.normalBias = .03;
  sun.shadow.intensity = .5;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !gothel.busy && !rapunzel.busy });
  const closeUps = createCloseUps();
  const snapAgain = createActionClock(SCISSORS_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: SCISSORS_REPLAY,
    ready: () => clock.settled && !snapAgain.active && !closeUps.active,
    playing: () => snapAgain.active,
    start() { snapAgain.start(); closeUps.block(SCISSORS_REPLAY.duration); sound('snip'); },
    react() { gothel.onTap(); },
  });
  const shimmer = createActionClock(2.2), sway = createActionClock(2.4), hop = createActionClock(2), spin = createActionClock(2.4), slide = createActionClock(2.2);
  let gHeading = G_TO_WINDOW, rHeading = R_TO_WINDOW, idle = 0, wheelTurn = 0, swayPhase = 0;

  // The story, played by the film (snip-watch.js); at rest it is already over.
  let filmAt = 0, was = 0;

  /** Where Dame Gothel is and which way she faces at second `t` of the film. */
  function gothelAt(t) {
    if (t >= F.fall) return [L.gothel.back, t < F.send ? yawTo(L.gothel.back, L.rapunzel) : t < F.goodbye ? G_TO_WINDOW : yawTo(L.gothel.back, L.goodbye)];
    if (t >= F.snip) return [L.gothel.snip, G_SNIP];
    if (t >= S.walk[1]) return [L.gothel.stand, t >= S.point[0] - .6 ? G_TO_LADDER : G_TO_RAPUNZEL];
    if (t >= S.walk[0]) { const m = inward.progress(smooth(span(t, S.walk))); return [m.position, m.yaw]; }
    if (t >= S.enter[1]) return [L.gothel.inside, yawTo(L.gothel.inside, t >= S.set[0] - .6 ? L.basket : [.3, 0, 1])];
    // Up to the sill, a moment crouched on it, then down into the room.
    const a = L.gothel.outside, b = L.gothel.sill, c = L.gothel.inside, up = smooth(part(t, [S.enter[0], S.enter[0] + 2.2])), down = smooth(part(t, [S.enter[0] + 3.1, S.enter[1]]));
    const p = a.map((v, i) => v + (b[i] - v) * up);
    return [[p[0] + (c[0] - b[0]) * down, p[1] - b[1] * down * down + .12 * Math.sin(Math.PI * down), p[2] + (c[2] - b[2]) * down], 0];
  }
  function rapunzelAt(t) {
    if (t >= F.goodbye) return [L.goodbye, t >= S.turn ? R_TO_WINDOW : 2.9];
    if (t >= F.send) return [L.away, yawTo(L.away, L.gothel.back)];
    if (t >= F.snip) return [L.rapunzel, t >= F.fall ? R_TO_BRAID : R_TO_SNIP];
    return [L.rapunzel, R_TO_GOTHEL];
  }

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = snapAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    const quick = CUTS.some(passed) ? 100 : dt;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if (passed(S.enter[0] + .1)) sound('climb');
      if (passed(S.set[0] + 1)) sound('leaves');
      if (passed(S.slip[0])) sound('sing');
      if (passed(S.oops[0])) sound('gasp');
      if (passed(S.frown[0])) sound('caught');
      if (passed(S.cut - 1.6) || passed(S.cut - .1)) sound('snip');
      if (passed(F.fall + .2)) sound('braid');
      if (passed(F.sad + .3)) sound('sorry');
    }
    const [g, gFacing] = settled ? [L.gothel.back, G_TO_WINDOW] : gothelAt(t);
    gHeading = settled ? G_TO_WINDOW : turnToward(gHeading, gFacing, quick, 2.8);
    gothel.object.position.set(...g);
    gothel.object.rotation.y = gHeading;
    const snipping = Math.max(act([S.snip[0] - 1, S.cut + 1.1], .45), again < 0 ? 0 : hold(again, [.5, 3.9], .4));
    // Two snaps in the film; her story tap snaps once a second.
    const snap = again >= 0 ? Math.max(0, Math.sin(Math.PI * 2 * again)) : showing ? Math.max(0, Math.sin(Math.PI * 2 * (t - S.cut + 1.6) / 1.5 + .6)) : 0;
    const sending = settled ? 1 : act(S.send, .6), setting = act(S.set, .8);
    gothel.pose(dt, {
      climb: act([-1, S.enter[0] + 2], .4), haul: Math.cos(t * 3.2), crouch: Math.max(.5 * act([S.enter[0] + 1.8, S.enter[0] + 3.9], .5), .3 * setting), reach: .75 * setting,
      walk: .8 * act([S.walk[0], S.walk[1] - .2], .35), point: Math.max(act(S.point, .5), sending) * (1 - snipping),
      hold: Math.max(snipping, .32 * act([S.enter[1] - .6, S.set[0] + .4], .4)), cross: act([S.frown[0] + 2.2, S.frown[1] - .2], .6) + act([F.fall + .2, F.send - .4], .5) + act([F.goodbye - .5, S.settle + 2], .5),
      bow: .25 * act([S.frown[0], S.frown[1]], .6), look: .2 * act(S.point, .5) * Math.sin(t),
      expression: settled || t > S.frown[0] ? 'angry' : undefined, talking: act([S.frown[0] + .3, S.frown[0] + 2], .2) > .5 || act([S.send[0] + .2, S.send[1] - .6], .2) > .5,
    });
    scissors.visible = snipping > .05;
    blades.forEach((blade, i) => { blade.rotation.y = (i ? 1 : -1) * (.06 + .36 * snap) * snipping; });
    const carried = showing && t < S.set[0] + 1.3;
    (carried ? gothel.grip : scene).add(food);
    food.position.set(...(carried ? [0, -.24, 0] : L.basket));

    // Rapunzel lets it slip, covers her mouth, loses her long braid and must go.
    const cut = settled || t >= S.cut, sinking = showing ? smooth(part(t, [S.cut, S.cut + .9])) : 1, slump = 1 - .7 * sinking;
    braid.cut.visible = !settled && t < F.fall;
    braid.cut.scale.y = slump;
    braid.cut.position.y = .075 + 1.085 * slump;
    braid.top.visible = !cut;
    locks.forEach((lock, i) => { lock.visible = cut; lock.rotation.x = .12 + .03 * Math.sin(idle * 1.3 + i); });
    fallen.visible = settled || t >= F.fall;
    const flash = act([S.cut - .15, S.cut + .4], .2);
    sparkle.visible = flash > .02;
    sparkle.scale.setScalar(.3 + 1.2 * flash);
    sparkle.rotation.z = t * 3;
    const [r, rFacing] = settled ? [L.away, R_TO_WINDOW] : rapunzelAt(t);
    rHeading = settled ? R_TO_WINDOW : turnToward(rHeading, rFacing, quick, 2.2);
    rapunzel.object.position.set(...r);
    rapunzel.object.rotation.y = rHeading;
    if (quick > 1) braid.reset();
    braid.follow(dt, rHeading);
    bundle.visible = settled || t >= F.send;
    const sad = settled ? 1 : act(S.sad, .8), shocked = act([S.cut, F.fall + 1], .3), oops = act(S.oops, .5), worried = act([S.frown[0], F.snip + 2], .6);
    const looking = act(S.look, .7);
    rapunzel.pose(dt, {
      cheek: Math.max(.95 * oops, .6 * shocked, .8 * act([F.sad + .2, F.sad + 4.8], .8)), bow: .3 * sad * (1 - .7 * looking) + .35 * act([F.fall + .4, F.sad - .2], .6) + .15 * worried,
      open: .35 * act([S.slip[0] + .2, S.slip[1] - 1], .6) + .12 * oops, hold: settled ? .7 : .7 * act([F.send - 1, S.settle + 2], .3),
      look: .75 * looking * Math.sin((t - S.look[0]) * 1.25), lookUp: .15 * looking, talking: act([S.slip[0] + .3, S.slip[1] - 1], .2) > .5,
      closed: act([F.sad + 3.4, F.sad + 4.4], .2) > .5,
      expression: sad > .3 && shocked < .3 ? 'sad' : shocked > .3 || oops > .3 || worried > .3 ? 'surprised' : 'smile',
    });

    motes.rotation.y += dt * .08;
    motes.position.y = .05 * Math.sin(idle * .5);
    butterflies.forEach(({ fly, flap, home, phase }) => {
      const a = idle * .55 + phase;
      fly.position.set(home[0] + .28 * Math.sin(a), home[1] + .12 * Math.sin(a * 2.3), home[2] + .2 * Math.cos(a * 1.3));
      fly.rotation.y = a + .8 * Math.sin(a * .7);
      flap(idle + phase);
    });
    set.curtains.forEach((curtain, i) => { curtain.rotation.x = .035 * Math.sin(idle * 1.1 + i * 2); });
    // Props: the cut braid shimmers, the ladder sways, the sparrow, the wheel, a book.
    const sh = shimmer.update(dt), shK = sh < 0 ? 0 : hold(sh, [0, 1.7], .4);
    fallen.scale.setScalar(1 + .08 * shK);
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
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    idle = 0;
    wheelTurn = 0;
    swayPhase = 0;
    gHeading = G_TO_WINDOW;
    rHeading = R_TO_WINDOW;
    motes.rotation.y = 0;
    shadows.reset();
    for (const action of [clock, snapAgain, storyTap, closeUps, shimmer, sway, hop, spin, slide]) action.reset();
    rapunzel.reset();
    gothel.reset();
    braid.reset();
  }
  const film = createSnipFilm({ at: value => { filmAt = value; }, start() { rewind(); gHeading = 0; rHeading = R_TO_GOTHEL; update(0); } });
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
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }), ...closeUps.target(SNIP_CLOSEUPS[id], play(action, cue)) });
  return Object.assign(template.complete({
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
  }), { watch: film });
}
