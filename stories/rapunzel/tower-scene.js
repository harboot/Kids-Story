import { addGroup, paintCanvasTexture } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createShadowClock } from '../../core/shadow-clock.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createPerson } from './characters.js';
import { addClearingHorizon } from './clearing-nature.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { createFlyingBird } from './critters.js';
import { addFoodBasket } from './garden-props.js';
import { createTowerFilm, TOWER_FILM as F } from './tower-watch.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';
import { createTowerClearing, TOWER, towerGround } from './tower.js';
import { addBraidCoil, createBraid } from './tower-braid.js';

// Scene 2: the tall tower in a pine clearing on a misty morning. Rapunzel sings at the one
// window and the birds come to listen. Dame Gothel walks in with a basket and calls up,
// "Rapunzel, Rapunzel, let down your hair!" The golden braid tumbles to the ground behind
// its ribboned tip and she climbs it, hand over hand. At the window she warns the girl
// never to leave; alone again, Rapunzel watches the birds fly free. The film
// (tower-watch.js) plays all of it; at rest the braid hangs and the witch is on her way up.
/** The film's script, in its own seconds. */
export const TOWER_STEPS = Object.freeze({
  sing: [1, 31], land: [19.4, 21.2], arrive: [25.4, 31.2], call: [32.4, 36.6], flyOff: [37.2, 39], lean: [38, 46], fall: [40, 44.6],
  grab: [46.9, 48], climb: [48.6, 59.5], warn: [60.2, 64.6], nod: [64.4, 66.6], free: [68.4, 76], settle: 76,
});
const S = TOWER_STEPS, T = TOWER;
const CUTS = { hold: F.hold, inside: F.inside, alone: F.alone };
const FLOOR = T.height + .43;
export const TOWER_LAYOUT = Object.freeze({
  rapunzel: { x: T.x, y: FLOOR, z: T.z + T.roomRadius - .55, inside: -.42, alone: .1 },
  gothel: { enter: [-3.6, 0, 1.6], call: [2.2, 0, 3.8], braid: [.06, 0, 1.52], inside: [.42, FLOOR - .08, .2] },
  braidFoot: [T.x, 0, T.z + T.roomRadius + .18],
});
const L = TOWER_LAYOUT;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
/** How far `t` is through a window, 0..1. */
const part = (t, window) => Math.max(0, Math.min(1, span(t, window)));
const CALL_YAW = yawTo(L.gothel.call, L.braidFoot);
const CLIMB_YAW = yawTo(L.gothel.braid, L.braidFoot);
const arrival = createPathMover([L.gothel.enter, [-2.4, 0, 3.4], [-.2, 0, 4.3], L.gothel.call]);
// How high the witch has climbed at rest, and how high the film shows her climb. She goes
// up in pulls: PULLS hand-overs over the whole climb.
export const CLIMBED = 1.6;
const FILM_CLIMB = 4.2, PULLS = 9;
// Where the birds sit on the sill, and where they fly when they are free.
const PERCH = [[.36, T.sill + .02, 1], [-.38, T.sill + .02, 1.02]];

export const TOWER_POSE = {
  position: [3.2, 2.6, 7.8], target: [0, 5.2, .8],
  framing: { verticalFov: 54, maxDistanceScale: 1.2 }, tiltUp: 60,
};
// Rapunzel's story tap: up at the window while she sings and the braid swings.
export const SING_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [0, 9.25, .5], angle: .3, distance: 2.8, height: .1 },
    { t: 3.6, look: [0, 9.25, .5], angle: .2, distance: 2.8, height: .1 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: TOWER_POSE, ...plan });
export const TOWER_CLOSEUPS = Object.freeze({
  'bird-nest': near({ look: [-4.9, 3.6, 3.2], angle: .85, distance: 2.1, height: .75, arrive: 1.4, back: 1.4 }),
  squirrel: near({ look: [5.2, .95, 3.6], angle: -.35, distance: 2, height: .6, arrive: 1, back: 1.1 }),
  'mushroom-ring': near({ look: [-3.6, .25, -4.6], angle: -.55, distance: 2.7, height: 1.5, arrive: 1.9, back: 1.9, lift: .8 }),
  'stone-tower': near({ look: [.1, 13.8, -1], angle: .45, distance: 4.6, height: .5, arrive: 1.9, back: 1.9, stay: 2.2 }),
});
export const towerSceneGround = towerGround;

/** Soft morning light: slanting beams, and low mist between the trees (each needs a canvas for its soft edges). */
function addMorningAir(THREE, scene) {
  const soft = paintCanvasTexture(THREE, globalThis.document, 64, 64, (ink, w, h) => {
    const picture = ink.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const u = (i % w) / (w - 1) * 2 - 1, v = Math.floor(i / w) / (h - 1) * 2 - 1;
      picture.data.set([255, 255, 255, 255 * (1 - u * u) ** 2 * (1 - v * v)], i * 4);
    }
    ink.putImageData(picture, 0, 0);
  });
  const air = addGroup(THREE, scene, 'Morning air'), plane = new THREE.PlaneGeometry(1, 1);
  const layer = (color, opacity) => new THREE.MeshBasicMaterial({ color, map: soft, transparent: true, opacity: soft ? opacity : opacity * .3, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const light = layer(0xfff0bc, .26), mist = layer(0xf4f4ea, .55);
  for (const [x, z, yaw, wide] of [[7.5, 4.5, .9, 2.4], [9, -1.5, 1.1, 1.8], [5.5, 8.5, .7, 2], [-2.6, 9.5, .5, 1.5], [6.4, 1, 1, 1.2]]) {
    const beam = new THREE.Mesh(plane, light);
    beam.name = 'Sunbeam';
    beam.scale.set(wide, 17, 1);
    beam.position.set(x, 6, z);
    beam.rotation.set(0, yaw, .55);
    air.add(beam);
  }
  return Array.from({ length: 9 }, (_, i) => {
    const a = i / 9 * Math.PI * 2 + .3, r = 15.5 + (i % 3) * 1.6, bank = new THREE.Mesh(plane, mist);
    bank.name = 'Morning mist';
    bank.scale.set(13, 3.4 + (i % 2), 1);
    bank.position.set(Math.sin(a) * r, 1.1, Math.cos(a) * r);
    bank.rotation.y = a + Math.PI;
    air.add(bank);
    return { bank, a, r };
  });
}

export function createTowerScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'tower'),
    renderScene: scene, ...TOWER_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, round } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xeef0e2, fog: [22, 74], fogColor: 0xe4ebe0,
    hemisphere: [0xf6f4ea, 0x748a68, 1.6],
    sun: { color: 0xffe2a8, intensity: 2.5, position: [10, 11, 8] },
  });
  // A clear morning sky over the mist, and the low sun in the east.
  addSkyDome(THREE, scene, { top: 0x7fb4e2, horizon: 0xf8ecd0, below: 0xe4ebe0,
    sun: { direction: [1, .3, .55], color: 0xfffbe6, glow: 0xffe6a0, size: 4 } });
  const clouds = addClearingHorizon(THREE, scene, kit, { mountain: 0xb9c8cc, snow: 0xe9eef0, cloud: 0xffffff, glow: 0x8a8478 });
  const mists = addMorningAir(THREE, scene);
  const sound = createStorySound(audio);
  const set = createTowerClearing(THREE, scene, kit);

  const rapunzel = createPerson(THREE, scene, kit, 'rapunzel', L.rapunzel.x, L.rapunzel.z, 0, sound, { tapSound: 'sing' });
  rapunzel.object.position.y = L.rapunzel.y;
  const sillLocal = [0, T.sill + .03 - L.rapunzel.y, T.z + T.roomRadius + .29 - L.rapunzel.z];
  const braid = createBraid(THREE, kit, rapunzel.object, { from: [.1, 1.42, .08], sill: sillLocal, ground: -L.rapunzel.y });
  const coil = addBraidCoil(THREE, rapunzel.grip);
  const startArrive = arrival.progress(0);
  const gothel = createPerson(THREE, scene, kit, 'gothel', L.gothel.enter[0], L.gothel.enter[2], startArrive.yaw, sound, { tapSound: 'wag' });
  // Her basket for Rapunzel: in her hand, on her hip for the climb, and then on the sill.
  const basket = addFoodBasket(THREE, kit, gothel.grip, 'Basket in hand', 0, -.24, 0);
  const basketHip = addFoodBasket(THREE, kit, gothel.rig.joints.get('hips'), 'Basket on her hip', .3, -.12, .03);
  const basketSill = addFoodBasket(THREE, kit, scene, 'Basket on the sill', .5, T.sill + .1, .9);
  // Notes float up from the window while she sings.
  const notes = [0, 1, 2].map(i => {
    const note = addGroup(THREE, scene, 'Song note', 0, 0, 0);
    const ink = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xe0559a : 0x7a5ae0 });
    mesh(round, ink, 0, 0, 0, .11, .09, .07, note);
    mesh(kit.box, ink, .09, .2, 0, .025, .4, .025, note);
    mesh(kit.box, ink, .15, .37, 0, .12, .04, .025, note).rotation.z = -.5;
    return note;
  });
  const birds = [{}, { color: 0x6a90b8, breast: 0xf0b070, cap: 0x4f739a }].map((look, i) => ({ ...createFlyingBird(THREE, kit, scene, 'Window sparrow', look), phase: i * Math.PI, yaw: 0 }));

  // One soft shadow map over the clearing in front of the tower.
  sun.target.position.set(-1.5, 2, .5);
  sun.position.add(sun.target.position);
  scene.add(sun.target);
  for (const root of [rapunzel.object, gothel.object, set.tower, set.nestTree, set.stump, set.ring]) root.traverse(node => {
    if (node.isMesh && node.material.visible !== false && !node.material.transparent && node.name !== 'Tower room glow') node.castShadow = true;
  });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 12, bottom: -8, near: .5, far: 42 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0005;
  sun.shadow.normalBias = .04;
  sun.shadow.intensity = .6;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !gothel.busy });
  const closeUps = createCloseUps();
  const singAgain = createActionClock(SING_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: SING_REPLAY,
    ready: () => clock.settled && !singAgain.active && !closeUps.active,
    playing: () => singAgain.active,
    start() { singAgain.start(); closeUps.block(SING_REPLAY.duration); sound('sing'); },
    react() { rapunzel.onTap(); },
  });
  const chirp = createActionClock(2.2), nibble = createActionClock(2.3), bounce = createActionClock(2.2), wave = createActionClock(2.4);
  let heading = startArrive.yaw, facingHer = 0, idle = 0, swing = 0;

  // The story, played by the film (tower-watch.js); at rest it is already over.
  let filmAt = 0, was = 0;

  function update(dt) {
    idle += dt;
    swing += dt * 1.3;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = singAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    const quick = showing && Object.values(CUTS).some(cut => passed(cut)) ? 100 : dt;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if (passed(F.sing) || passed(F.birds + 2.6)) sound('sing');
      if (passed(S.land[1])) sound('chirp');
      if (passed(S.call[0])) sound('call');
      if (passed(S.fall[0])) sound('braid');
      if (passed(S.climb[0]) || passed(F.climb + .5)) sound('climb');
      if (passed(S.warn[0] + .2)) sound('wag');
      if (passed(S.free[0])) sound('chirp');
    }
    const inside = showing && t >= CUTS.inside && t < CUTS.alone, alone = showing && t >= CUTS.alone;

    // Rapunzel sings with the coil of hair in her hand, leans out and lets the braid down,
    // listens to the witch, and at the end dreams at the window with her cheek in her hand.
    const pulledUp = inside || alone;
    const falling = settled ? 1 : pulledUp ? 0 : part(t, S.fall) ** 1.6;
    braid.setLength(braid.length * falling);
    coil.visible = falling < .04;
    const singing = Math.max(act([S.sing[0], S.sing[1]], .7), again < 0 ? 0 : hold(again, [.8, 4.2], .6));
    const holding = act([S.grab[0], CUTS.inside], .6);
    const swayK = (settled ? .5 : .5 * act([S.fall[1] - .3, CUTS.inside], .8) * (1 - .6 * holding)) + (again < 0 ? 0 : hold(again, [.6, 4.4], .7));
    braid.sway(.05 * swayK * Math.sin(swing), .03 * swayK * Math.cos(swing * .7));
    const leaning = act(S.lean, .9), listening = act([F.birds + .6, 31], .8), dreaming = alone ? smooth((t - CUTS.alone - .2) / 1) : 0;
    const warned = act([S.warn[0], CUTS.alone], .6), nod = act(S.nod, .5);
    facingHer = turnToward(facingHer, inside ? .75 : alone ? -.15 : settled ? 0 : .1 * Math.sin(idle * .9) * singing, quick, 3);
    rapunzel.object.position.x = L.rapunzel.x + (inside ? L.rapunzel.inside : 0);
    rapunzel.object.position.z = L.rapunzel.z + L.rapunzel.alone * Math.max(leaning, dreaming);
    rapunzel.object.rotation.y = facingHer;
    rapunzel.pose(dt, {
      hold: falling > 0 && !pulledUp ? .9 * (1 - smooth(falling / .12)) : .9 - .35 * dreaming,
      open: .45 * act([S.fall[0], S.fall[0] + 1.6], .5),
      bow: .7 * leaning + .25 * listening + .3 * warned + .25 * nod * (.5 - .5 * Math.cos((t - S.nod[0]) * 5)) + .3 * dreaming,
      cheek: .95 * dreaming,
      look: .25 * singing * Math.sin(idle * .9) * (1 - listening) + listening * (Math.sin(idle * .55) > 0 ? .5 : -.5) * Math.min(1, Math.abs(Math.sin(idle * .55)) * 4) - .45 * dreaming * smooth((t - S.free[0]) / 1.6),
      lookUp: .2 * singing * (1 - listening) + .45 * dreaming * smooth((t - S.free[0]) / 2) - .35 * (settled ? 1 - singing : act([F.toss - .4, CUTS.inside], .5)),
      wave: settled && again >= 0 ? .5 * hold(again, [.9, 4], .8) : 0,
      talking: singing > .4 && (settled || listening < .5 || Math.sin(idle * 1.7) > -.3),
      expression: warned > .3 || (alone && t < S.free[0] + 1.4) ? 'sad' : 'smile',
    });
    notes.forEach((note, i) => {
      const k = ((idle * .45 + i / 3) % 1);
      note.visible = singing > .2;
      note.position.set((i % 2 ? -1 : 1) * (.85 + .35 * Math.sin(k * 5 + i)), T.sill + 1 + 1.5 * k, T.z + T.roomRadius + .6);
      note.scale.setScalar(.35 + .45 * singing * Math.sin(Math.PI * k));
    });

    // The birds circle the window, come to sit by her, and at the end fly free.
    const landed = showing ? alone ? 1 - smooth((t - S.free[0]) / .8) : smooth(span(t, S.land)) * (1 - smooth(span(t, S.flyOff))) : 0;
    const away = alone ? Math.max(0, t - S.free[0]) : 0;
    birds.forEach((entry, i) => {
      const { bird, phase } = entry, a = idle * .7 + phase, seat = PERCH[i];
      const ring = [Math.cos(a) * 1.5, T.sill + 1.25 + .3 * Math.sin(a * 2), T.z + T.roomRadius + 1.3 + Math.sin(a) * .8];
      const free = [seat[0] - away * (1.05 + i * .15), seat[1] + away * (.62 - i * .1) + .15 * Math.sin(away * 2 + i), seat[2] + away * (.75 + i * .25)];
      const to = alone ? free : ring, before = [bird.position.x, bird.position.z];
      const k = alone ? 0 : landed;
      bird.position.set(...to.map((value, n) => value + (seat[n] - value) * k));
      const dx = bird.position.x - before[0], dz = bird.position.z - before[1], moving = Math.hypot(dx, dz) > 1e-4;
      entry.yaw = landed > .97 ? turnToward(entry.yaw, Math.PI + seat[0] * 1.6, quick, 5) : moving ? turnToward(entry.yaw, Math.atan2(dx, dz), quick, 7) : entry.yaw;
      bird.rotation.y = entry.yaw;
      bird.position.y += .02 * landed * Math.max(0, Math.sin(idle * 5 + phase)) ** 4;
      entry.fly(1 - smooth((landed - .8) / .2), idle + i * .3);
    });

    // Dame Gothel comes with her basket, calls up, takes hold and climbs hand over hand.
    const u = part(t, S.climb), pull = u * PULLS, height = FILM_CLIMB * smooth(Math.min(1, u * 12)) * (u - .75 * Math.sin(pull * Math.PI * 2) / (PULLS * Math.PI * 2));
    let spot = L.gothel.call, facing = CALL_YAW, up = 0;
    if (settled) { spot = L.gothel.braid; facing = CLIMB_YAW; up = CLIMBED; }
    else if (inside) { [spot, up] = [[L.gothel.inside[0], 0, L.gothel.inside[2]], L.gothel.inside[1]]; facing = -.72; }
    else if (t >= CUTS.hold) { spot = L.gothel.braid; facing = CLIMB_YAW; up = height; }
    else if (t < S.arrive[1]) { const p = arrival.progress(smooth(span(t, S.arrive))); spot = p.position; facing = t > S.arrive[1] - .5 ? CALL_YAW : p.yaw; }
    const climbing = settled ? 1 : t < CUTS.inside ? act([S.grab[0], CUTS.inside + 1], .7) : 0;
    gothel.object.visible = settled || (t >= F.arrive - .1 && !alone);
    basket.visible = showing && t < CUTS.hold;
    basketHip.visible = settled || (t >= CUTS.hold && t < CUTS.inside);
    basketHip.rotation.set(.05 * Math.sin(idle * 1.9), 0, -.14 + .05 * Math.sin(idle * 1.4));
    basketSill.visible = pulledUp;
    heading = settled ? CLIMB_YAW : turnToward(heading, facing, quick, 3);
    gothel.object.position.set(spot[0], up, spot[2]);
    gothel.object.rotation.y = heading;
    const calling = act(S.call, .5), warning = act(S.warn, .6);
    gothel.pose(dt, {
      walk: act([S.arrive[0], S.arrive[1] - .1], .3),
      hold: basket.visible ? .32 * (1 - calling) : 0,
      lookUp: Math.max(calling, .6 * climbing, act([S.call[0] - .8, S.fall[0] + 3], .6)), open: .45 * calling,
      climb: climbing * (settled ? .9 + .1 * Math.sin(idle * 1.6) : 1),
      haul: settled ? .25 * Math.sin(idle * .8) : u > 0 ? Math.cos(pull * Math.PI) * smooth(u * 14) : 0,
      wag: warning, bow: .12 * (inside ? 1 : 0), cross: inside ? .9 * smooth((t - S.warn[1]) / .7) : 0,
      look: .2 * warning * Math.sin(idle * 1.3),
      talking: calling > .5 || (warning > .5 && t < S.warn[1] - .4), expression: calling > .3 ? undefined : inside ? 'angry' : 'smile',
    });

    // The air: clouds and mist drift, butterflies flutter over the flowers.
    clouds.rotation.y = idle * .003;
    mists.forEach(({ bank, a, r }, i) => { const turn = a + .1 * Math.sin(idle * .07 + i * 1.9); bank.position.x = Math.sin(turn) * r; bank.position.z = Math.cos(turn) * r; });
    set.butterflies.forEach((fly, i) => {
      const home = fly.userData.home ??= fly.position.clone(), b = idle * .5 + i * 2;
      fly.position.set(home.x + .6 * Math.sin(b), home.y + .15 * Math.sin(b * 2.3), home.z + .5 * Math.cos(b * .8));
      fly.rotation.set(0, b, .35 * Math.sin(idle * 11 + i));
    });

    // Props: chicks, the squirrel, the mushrooms and the tower's flag.
    const c = chirp.update(dt), cK = c < 0 ? 0 : hold(c, [0, 1.7], .4);
    set.chicks.forEach((chick, i) => { chick.position.y = .05 + .12 * cK * Math.max(0, Math.sin(c * 7 + i)) + .012 * Math.max(0, Math.sin(idle * 2.3 + i * 2)); });
    const n = nibble.update(dt), nK = n < 0 ? 0 : hold(n, [0, 1.8], .45);
    set.squirrelBody.position.y = .1 * nK;
    set.squirrelBody.rotation.x = -.25 * nK + .03 * Math.sin(idle * 1.7);
    set.squirrelTail.rotation.x = -.4 * nK + .08 * Math.sin(idle * 2);
    const b = bounce.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.7], .4);
    set.caps.forEach((cap, i) => { cap.position.y = .15 * bK * Math.max(0, Math.sin(b * 6 - i)); cap.scale.setScalar(1 + .2 * bK); });
    const w = wave.update(dt), wK = w < 0 ? 0 : hold(w, [0, 1.9], .45);
    set.flag.rotation.y = -.5 + .3 * Math.sin(idle * 1.5) + .6 * wK * Math.sin(w * 5);
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    idle = swing = facingHer = 0;
    heading = startArrive.yaw;
    shadows.reset();
    for (const entry of birds) entry.yaw = 0;
    for (const action of [clock, singAgain, storyTap, closeUps, chirp, nibble, bounce, wave]) action.reset();
    rapunzel.reset();
    gothel.reset();
  }
  const film = createTowerFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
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
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    ...closeUps.target(TOWER_CLOSEUPS[id], play(action, cue)) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.tower,
    tapTargets: [
      { ...rapunzel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      gothel,
      prop('bird-nest', set.nestTree, .8, 3.5, chirp, 'chirp'),
      prop('squirrel', set.stump, .7, .7, nibble, 'nibble'),
      prop('mushroom-ring', set.ring, 1.1, .2, bounce, 'boing'),
      prop('stone-tower', set.tower, 2.2, 5, wave, 'bell'),
    ].map(toTapTarget),
  }), { watch: film });
}
