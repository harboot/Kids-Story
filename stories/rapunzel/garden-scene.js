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
import { createPerson } from './characters.js';
import { createCottageGarden, gardenGround, moveGardenAir } from './garden.js';
import { createGardenFilm, GARDEN_FILM as F } from './garden-watch.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { addBaby, addBundle, addLantern } from './garden-props.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';

// Scene 1: the witch's walled garden at dusk. Mother longs for the rapunzel leaves behind
// the wall; Father climbs over and picks a bundle, and Dame Gothel steps out from behind
// the tall hedge with her glowing lantern and folds her arms. He bows, sorry, and she lets
// him go home through the gate. Later a baby girl is born, and the witch carries her away
// to her house. The film (garden-watch.js) plays all of it; at rest the scene shows Father
// caught in the garden and Mother by the wall with their baby. The camera stands on one
// spot inside the garden and turns in place.
/** The film's script, in its own seconds. `CUTS` are where the picture is dark: people change places there. */
export const GARDEN_STEPS = Object.freeze({
  long: [1.2, 5.8], point: [8.4, 12], walk: [14.9, 18.4], up: [18.7, 19.9], across: [19.4, 20.3], peek: [20.2, 21.2], off: [21.2, 21.8], down: [21.45, 22.1], step: [22.5, 23.7],
  pick: [24.3, 29.4], plucks: [25.3, 26.7, 28.1], show: [29.5, 30.6], appear: [31.6, 35], notice: [32.6, 45], setDown: [35.1, 36.2], stern: [36.4, 50.4], wag: [38.6, 41.6],
  bow: [47.2, 50], release: [53.1, 56.4], open: [53.6, 55], leave: [55.2, 60.2], rock: [60.6, 67], carry: [71, 73.8], settle: 79,
});
const S = GARDEN_STEPS;
const CUTS = { notice: F.notice, family: F.family, goodbye: F.goodbye, taken: F.taken };
export const GARDEN_LAYOUT = Object.freeze({
  mother: { x: -1.3, z: -.75, yaw: 2.16, wall: [-.85, 0, -4.2], home: [-1.25, 0, .5], goodbye: [-.95, 0, -3.25] },
  father: { walk: [[-2, 0, -.1], [-.7, 0, -.05], [.4, 0, -.6], [1, 0, -1.2]], top: [1.08, 0, -1.7], over: [1.15, 0, -2.2], pick: [2, 0, -2.35],
    leave: [[2, 0, -2.35], [2.9, 0, -2.2], [4.15, 0, -2.45], [4.6, 0, -1.7], [4.6, 0, -.7]], home: [-.58, 0, .38], wall: [-1.45, 0, -2.75] },
  gothel: { path: [[4.9, 0, -5.8], [5.4, 0, -4.7], [4.4, 0, -4.1], [3.3, 0, -4.3]], carry: [[4.6, 0, -5.75], [4.6, 0, -6.4]] },
});
const L = GARDEN_LAYOUT, WALL_TOP = 1.13;
const approach = createPathMover(L.father.walk), leaving = createPathMover(L.father.leave);
const entrance = createPathMover(L.gothel.path);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const turnPart = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const mix = (a, b, k) => a.map((value, i) => value + (b[i] - value) * k);
const GOTHEL_SPOT = L.gothel.path.at(-1);

export const GARDEN_POSE = {
  position: [5.3, 1.8, -2.7], target: [2.4, 1.15, -3.75],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 60,
};
// Father and the witch face each other, each turned a little toward the camera's
// spot so both faces read (three-quarter) in the closing two-shot.
const FATHER_TO_WITCH = turnPart(yawTo(L.father.pick, GOTHEL_SPOT), yawTo(L.father.pick, GARDEN_POSE.position), .45);
const WITCH_TO_FATHER = turnPart(yawTo(GOTHEL_SPOT, L.father.pick), yawTo(GOTHEL_SPOT, GARDEN_POSE.position), .45);
const WITCH_TO_GATE = yawTo(GOTHEL_SPOT, [4.6, 0, -1.7]);
const MOTHER_TO_GARDEN = yawTo(L.mother.wall, [4, 0, -2.9]);
// Dame Gothel's story tap: a close-up while she folds her arms and wags a finger again.
export const STERN_REPLAY = Object.freeze({
  duration: 5.4, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [3.3, 1.6, -4.3], angle: .7, distance: 1.8, height: .35 },
    { t: 3.8, look: [3.3, 1.6, -4.3], angle: .72, distance: 1.8, height: .35 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: GARDEN_POSE, ...plan });
export const GARDEN_CLOSEUPS = Object.freeze({
  mother: near({ look: [-.85, 1.3, -4.2], angle: 1.33, distance: 2.3, height: .65, arrive: 1.3, stay: 2.6, back: 1.3 }),
  'rapunzel-bed': near({ look: [2.2, .4, -3.1], angle: 1.6, distance: 1.9, height: 1.35, arrive: .9 }),
  'wall-cat': near({ look: [6.6, 1.45, -1.7], angle: Math.PI + .9, distance: 1.35, height: .62, arrive: .9 }),
  scarecrow: near({ look: [7, 1.45, -4.4], angle: -.72, distance: 1.95, height: .8, arrive: .9 }),
  'garden-gate': near({ look: [4.6, .75, -1.7], angle: Math.PI - .5, distance: 1.7, height: 1.15, arrive: .9 }),
  well: near({ look: [-1.9, 1.25, 2.6], angle: 2.15, distance: 3.1, height: 1.35, arrive: 1.9, stay: 2.5, back: 1.9, lift: 1.3 }),
});
export const gardenSceneGround = gardenGround;

export function createGardenScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'garden'),
    renderScene: scene, ...GARDEN_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { round } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xf6b98a, fog: [26, 80], fogColor: 0xf0b48c,
    hemisphere: [0xffd6b8, 0x77707c, 1.45],
    sun: { color: 0xffb070, intensity: 2.25, position: [-10, 5.6, 2.6] },
  });
  // A dusk sky: violet overhead, warm orange at the horizon, the sun low in the west.
  addSkyDome(THREE, scene, { top: 0x7d7ab8, horizon: 0xffb47a, below: 0xf0b48c,
    sun: { direction: [-1, .1, .2], color: 0xfff0c0, glow: 0xffb060, size: 4.5 } });
  const sound = createStorySound(audio);
  const set = createCottageGarden(THREE, scene, kit);

  const mother = createPerson(THREE, scene, kit, 'mother', L.mother.x, L.mother.z, L.mother.yaw, sound);
  const start = approach.progress(0);
  const father = createPerson(THREE, scene, kit, 'father', start.position[0], start.position[2], start.yaw, sound, { tapSound: 'sorry' });
  const first = entrance.progress(0);
  const gothel = createPerson(THREE, scene, kit, 'gothel', first.position[0], first.position[2], first.yaw, sound, { tapSound: 'wag' });
  // Father's bundle grows leaf by leaf as he picks. The witch carries her lantern, then sets
  // it down by her feet; its warm light and soft halo go with it.
  const bundle = addBundle(THREE, kit, father.grip);
  const lanternHand = addGroup(THREE, gothel.grip, 'Lantern hand', 0, -.17, 0);
  const { lantern, flame } = addLantern(THREE, kit, scene, 'Witch’s lantern', 0, 0, 0);
  const lanternSpots = { ground: new THREE.Vector3(GOTHEL_SPOT[0] - .42, .07, GOTHEL_SPOT[2] + .28), arch: new THREE.Vector3(5.25, .07, -6.75) };
  const lanternLight = new THREE.PointLight(0xffb45a, 0, 5, 1.6);
  lanternLight.name = 'Lantern light';
  scene.add(lanternLight);
  const halo = new THREE.Mesh(round, new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: .24, depthWrite: false }));
  halo.name = 'Lantern halo';
  scene.add(halo);
  // The baby girl, in Mother's folded arms and, at the end of the film, in the witch's.
  const baby = addBaby(THREE, kit, mother.object, 'Baby girl', 0, 1.14, .25);
  const carried = addBaby(THREE, kit, gothel.object, 'Baby girl with the witch', 0, 1.25, .29);

  // The low sun throws one soft shadow map over the garden. The houses and trees do not cast:
  // their shadows would cover the whole scene.
  sun.target.position.set(2, 0, -2.6);
  sun.position.add(sun.target.position);
  scene.add(sun.target);
  for (const root of [mother.object, father.object, gothel.object, set.scarecrow, set.well, set.cat]) root.traverse(node => {
    if (node.isMesh && node.material.visible !== false && !node.material.transparent) node.castShadow = true;
  });
  scene.getObjectByName('Vegetable beds').traverse(node => { if (node.isMesh) node.receiveShadow = true; });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7.5, right: 7.5, top: 6, bottom: -6, near: .5, far: 30 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0004;
  sun.shadow.normalBias = .03;
  sun.shadow.intensity = .55;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion,
    ready: () => !gothel.busy && !father.busy });
  const closeUps = createCloseUps();
  const sternAgain = createActionClock(STERN_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: STERN_REPLAY,
    ready: () => clock.settled && !sternAgain.active && !closeUps.active,
    playing: () => sternAgain.active,
    start() { sternAgain.start(); closeUps.block(STERN_REPLAY.duration); sound('caught'); },
    react() { gothel.onTap(); },
  });
  const wiggle = createActionClock(2.2), scare = createActionClock(2.4), purr = createActionClock(2.2);
  const draw = createActionClock(2.5), swing = createActionClock(2.6), lull = createActionClock(2.8);
  let fatherHeading = start.yaw, gothelHeading = first.yaw, motherHeading = L.mother.yaw, idle = 0, tail = 0;

  // The story, played by the film (garden-watch.js); at rest it is already over.
  let filmAt = 0, was = 0;

  function update(dt) {
    idle += dt;
    tail += dt * 2.2;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = sternAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    // While the picture is dark at a cut, people stand at once where the next shot needs them.
    const quick = showing && Object.values(CUTS).some(cut => passed(cut)) ? 100 : dt;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if (passed(S.long[0])) sound('longing');
      if (passed(S.up[0])) sound('climb');
      for (const pluck of S.plucks) if (passed(pluck)) sound('rustle');
      if (passed(S.stern[0] + .4)) sound('caught');
      if (passed(S.bow[0])) sound('sorry');
      if (passed(S.open[0])) sound('gate');
      if (passed(S.rock[0] + 1)) sound('cradle');
    }
    const atHome = showing && t >= CUTS.family && t < CUTS.goodbye, parted = showing && t >= CUTS.goodbye, taken = showing && t >= CUTS.taken;

    // Mother longs for the leaves and points at them. Once Father is caught she watches over
    // the wall. Later she rocks their baby girl, and at the end she sees her go.
    const byWall = settled || t >= CUTS.notice, lullaby = lull.update(dt), lulling = lullaby < 0 ? 0 : hold(lullaby, [.1, 2], .6);
    const motherSpot = atHome ? L.mother.home : parted ? L.mother.goodbye : byWall ? L.mother.wall : [L.mother.x, 0, L.mother.z];
    motherHeading = turnToward(motherHeading, atHome ? .5 : parted ? yawTo(L.mother.goodbye, L.gothel.carry[1]) : byWall ? MOTHER_TO_GARDEN : L.mother.yaw, quick, 3);
    mother.object.position.set(...motherSpot);
    mother.object.rotation.y = motherHeading;
    baby.visible = settled || atHome;
    const pointing = act(S.point, .7), longing = act(S.long, .8);
    const rocking = .04 * Math.sin(idle * 1.5) + .12 * lulling * Math.sin(lullaby * 3.2);
    baby.rotation.set(0, 0, rocking);
    baby.position.y = 1.14 + .012 * Math.sin(idle * 1.5) + .03 * lulling;
    mother.pose(dt, baby.visible
      ? { cross: 1, bow: .4 + .25 * lulling, look: .15 + rocking, expression: 'smile', talking: lulling > .5 || act([S.rock[0] + 1, S.rock[1] - 2]) > .5 }
      : byWall ? { cheek: .75, expression: 'sad', bow: .2 }
        : { point: pointing, cheek: .8 * longing + .5 * act([15.5, 18], .8), talking: pointing > .5, expression: 'smile', bow: .25 * longing });

    // Father: to the wall, up, a look round on top, down, and three good handfuls of leaves.
    const walking = act([S.walk[0], S.walk[1] - .2], .3), up = smooth(span(t, S.up)), down = smooth(span(t, S.down));
    const homeward = leaving.progress(smooth(span(t, S.leave)));
    let spot = L.father.pick, facing = FATHER_TO_WITCH, lift = 0;
    if (showing) {
      if (t < S.up[0]) { const p = approach.progress(smooth(span(t, S.walk))); spot = p.position; facing = t < S.walk[0] - .8 ? L.mother.yaw : p.yaw; }
      else if (t < S.step[0]) {
        const over = smooth(span(t, S.across)), off = smooth(span(t, S.off));
        spot = off > 0 ? mix(L.father.top, L.father.over, off) : mix(L.father.walk.at(-1), L.father.top, over);
        lift = WALL_TOP * (up - down);
        facing = Math.PI;
      } else if (t < S.notice[0] + .5) { spot = mix(L.father.over, L.father.pick, smooth(span(t, S.step))); facing = t < S.step[1] - .2 ? 1.9 : Math.PI * .92; }
      else if (parted) { spot = L.father.wall; facing = yawTo(spot, L.gothel.carry[1]); }
      else if (t >= CUTS.family) { spot = L.father.home; facing = -.55; }
      else if (t >= S.leave[0] - .4) { spot = homeward.position; facing = homeward.yaw; }
    }
    father.object.position.set(spot[0], lift, spot[2]);
    fatherHeading = settled ? FATHER_TO_WITCH : turnToward(fatherHeading, facing, quick, 3);
    father.object.rotation.y = fatherHeading;
    const picking = act(S.pick, .6), reaching = S.plucks.reduce((sum, at) => sum + act([at - .6, at], .45), 0);
    const bowing = act(S.bow, .7), noticing = act(S.notice, .5), showingOff = act(S.show, .45), peeking = act(S.peek, .35);
    bundle.visible = settled || t > S.plucks[0];
    bundle.scale.setScalar(settled ? 1 : .01 + .99 * S.plucks.reduce((sum, at) => sum + smooth((t - at) / .35), 0) / 3);
    const going = act([S.leave[0], S.leave[1] - .3], .35);
    // At rest he looks down now and then, ashamed.
    const ashamed = settled ? hold(idle % 9, [2, 4.6], .8) : act([43.6, 46.4], .8);
    father.pose(dt, {
      walk: walking + act([S.step[0], S.step[1] - .15], .25) + .9 * going,
      climb: act([S.up[0] - .1, S.across[1] - .4], .35), crouch: Math.max(picking, .55 * peeking, .5 * act([S.down[1] - .1, S.down[1]], .25)),
      reach: reaching, bow: bowing + .7 * ashamed + .25 * (atHome ? 1 : 0),
      wave: act([CUTS.goodbye + .7, CUTS.taken - .2], .8), hold: settled ? .4 : parted || atHome ? 0 : .45 * smooth((t - S.show[0]) / .8) + .5 * showingOff,
      look: peeking * .6 * Math.sin((t - S.peek[0]) * 5) - .3 * noticing * (1 - smooth((t - 33.6) / .6)) + (atHome ? .3 : 0), lookUp: .35 * showingOff + .3 * act([33, 35.5]),
      expression: settled || parted ? 'sad' : noticing > .3 && t < 43.4 ? 'surprised' : t > 43 && t < S.release[0] + 1 ? 'sad' : 'smile',
      talking: bowing > .6 && t < S.bow[1] - .5,
    });

    // Dame Gothel steps out from behind the hedge, sets her lantern down and folds her arms.
    // She lets Father go, and at the end carries the baby home under the rose arch.
    const g = entrance.progress(settled ? 1 : smooth(span(t, S.appear)));
    const carry = smooth(span(t, S.carry)), releasing = act(S.release, .6);
    gothel.object.position.set(...(taken ? mix(...L.gothel.carry, carry) : g.position));
    gothel.object.visible = settled || (t > S.appear[0] - .05 && (taken || t < CUTS.family));
    const gFacing = taken ? Math.PI - .5 * smooth(span(t, [73.4, 75])) : settled ? WITCH_TO_FATHER : t > S.release[0] - .6 ? WITCH_TO_GATE : t > S.appear[1] - .5 ? WITCH_TO_FATHER : g.yaw;
    gothelHeading = settled ? WITCH_TO_FATHER : turnToward(gothelHeading, gFacing, quick, 2.6);
    gothel.object.rotation.y = gothelHeading;
    const replay = again < 0 ? 0 : hold(again, [1.2, 4.4], .6);
    const stern = Math.max(settled ? 1 : act(S.stern, .7), replay);
    const wag = Math.max(act(S.wag, .5), settled && again < 0 ? hold(idle % 9, [5.6, 7.4], .5) : 0, again < 0 ? 0 : hold(again, [2, 3.6], .5));
    const placing = act(S.setDown, .45);
    carried.visible = taken;
    carried.rotation.z = .05 * Math.sin(idle * 1.4);
    gothel.pose(dt, {
      walk: act([S.appear[0], S.appear[1] - .25], .35) + .7 * act([S.carry[0], S.carry[1] - .3], .35),
      cross: taken ? 1 : stern, wag: taken ? 0 : wag, point: releasing,
      reach: .7 * placing, bow: .8 * placing + (taken ? .5 * smooth(span(t, [74, 75.1])) : 0),
      hold: showing && t < S.setDown[0] + .6 ? .55 * (1 - placing) : 0,
      expression: taken ? 'smile' : stern > .3 ? 'angry' : undefined,
      talking: act([S.wag[0] - .4, S.wag[1]]) > .5 || releasing > .6 || (taken && t > 75.2 && t < 77.8) || (again > 1.4 && again < 3.6),
    });
    lanternHand.getWorldPosition(lantern.position);
    if (taken) lantern.position.copy(lanternSpots.arch);
    else lantern.position.lerp(lanternSpots.ground, settled ? 1 : smooth(span(t, [S.setDown[0] + .25, S.setDown[1]])));
    const shine = gothel.object.visible ? settled ? 1 : smooth(span(t, [S.appear[0], S.appear[0] + 1])) : 0;
    lantern.visible = halo.visible = shine > 0;
    const flicker = 1 + .06 * Math.sin(idle * 7) + .04 * Math.sin(idle * 11.3);
    flame.scale.set(.03, .05 * flicker, .03);
    lanternLight.position.copy(lantern.position).y += .12;
    lanternLight.intensity = 2.4 * shine * flicker;
    halo.position.copy(lantern.position);
    halo.scale.setScalar(.2 + .015 * Math.sin(idle * 5));

    // Smoke, birds flying home, and fireflies that wake when the witch comes.
    moveGardenAir(set, idle, settled ? 1 : smooth(span(t, [S.appear[0], S.stern[0]])));

    // Props: leaves wiggle, the scarecrow swings, the cat stretches, the bucket, the gate.
    const w = wiggle.update(dt), ripple = w < 0 ? 0 : hold(w, [0, 1.6], .5);
    set.rosettes.forEach((rosette, i) => {
      const plucked = i > 10 && i < 14 ? act([S.plucks[i - 11] - .25, S.plucks[i - 11]], .25) : 0;
      rosette.rotation.y = set.leafTurns[i] + .05 * Math.sin(idle * .8 + i) + .45 * ripple * Math.sin(w * 6 + i);
      rosette.scale.setScalar(1 + .22 * ripple + .12 * ripple * Math.sin(w * 5 - i * .6) + .2 * plucked);
    });
    const sc = scare.update(dt), scK = sc < 0 ? 0 : hold(sc, [0, 1.9], .45);
    set.scareArms.rotation.z = .35 * scK * Math.sin(sc * 5) + .03 * Math.sin(idle * .9);
    set.scareHat.position.y = 1.95 + .25 * scK;
    set.crow.position.set(.08 + 1.2 * scK, .3 + .9 * scK, 0);
    set.crow.rotation.y = 2 * scK + .25 * Math.sin(idle * .6);
    const pr = purr.update(dt), prK = pr < 0 ? 0 : hold(pr, [0, 1.7], .45);
    set.catBody.position.y = .08 * prK;
    set.catHead.rotation.set(-.35 * prK, .3 * Math.sin(idle * .5) * (1 - prK), 0);
    set.catTail.rotation.x = -.3 - .9 * prK + .15 * Math.sin(tail);
    const dr = draw.update(dt), drK = dr < 0 ? 0 : hold(dr, [0, 1.8], .6);
    set.bucket.position.y = 1.35 - .8 * drK;
    const sw = swing.update(dt), swK = Math.max(sw < 0 ? 0 : hold(sw, [0, 1.9], .6), act([S.open[0], F.family + .2], .9));
    set.door.rotation.y = -1.4 * swK;
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    idle = tail = 0;
    fatherHeading = start.yaw;
    gothelHeading = first.yaw;
    motherHeading = L.mother.yaw;
    shadows.reset();
    for (const action of [clock, sternAgain, storyTap, closeUps, wiggle, scare, purr, draw, swing, lull]) action.reset();
    for (const actor of [mother, father, gothel]) actor.reset();
  }
  const film = createGardenFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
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
    ...closeUps.target(GARDEN_CLOSEUPS[id], play(action, cue)) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.garden,
    tapTargets: [
      { ...gothel, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      father, { ...mother, ...closeUps.target(GARDEN_CLOSEUPS.mother, play(lull, 'cradle')) },
      prop('rapunzel-bed', set.rapunzel, 1.3, .2, wiggle, 'leaves'),
      prop('scarecrow', set.scarecrow, .8, 1.3, scare, 'scarecrow'),
      prop('wall-cat', set.cat, .55, .3, purr, 'meow'),
      prop('well', set.well, .9, 1, draw, 'well'),
      prop('garden-gate', set.gate, .8, .6, swing, 'gate'),
    ].map(toTapTarget),
  }), { watch: film });
}
