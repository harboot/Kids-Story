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
import { createSongFilm, SONG_FILM as F } from './song-watch.js';
import { createPerson } from './characters.js';
import { addClearingHorizon } from './clearing-nature.js';
import { closeUpPlan, createCloseUps } from './closeups.js';
import { createHorse } from './horse.js';
import { metadata } from './metadata.js';
import { addSkyDome, addSunbeams } from './sky.js';
import { bridgeHeight, createWoods, WOODS, woodsGround } from './woods.js';

// Scene 3: a winding forest stream at midday, sunbeams slanting through the leaves. The
// prince rides out of the trees and over the humped stone bridge, stops, and listens with a
// hand by his ear while bright song notes drift in from the far tower. His horse pricks up
// its ears too. He finds the tower over the treetops, smiles, turns his horse and rides
// toward it. The film (song-watch.js) plays all of it; at rest he sits on his horse, turned
// toward the song. The camera stands on one spot and turns in place.
/** The film's script, in its own seconds. */
export const SONG_STEPS = Object.freeze({ ride: [.1, 12.4], listen: [14.2, 30.4], prick: [25.9, 30.6], search: [31.4, 37], smile: [43.2, 66], speak: [44.6, 48.4], turn: [50.4, 54.2], leave: [55.4, 66], settle: 66 });
const S = SONG_STEPS;
export const SONG_LAYOUT = Object.freeze({
  start: [0, -11.4], stop: [0, 1.4], turned: [1.4, 1.65], turnedYaw: 1.55,
  away: [[1.4, 0, 1.65], [3.4, 0, 2], [5.4, 0, 2.85], [8, 0, 4.2], [11.5, 0, 4.7]],
});
const L = SONG_LAYOUT, leaving = createPathMover(L.away);
const turning = createPathMover([[L.stop[0], 0, L.stop[1]], [.35, 0, 1.95], [.9, 0, 1.95], [L.turned[0], 0, L.turned[1]]]);
export const SONG_POSE = {
  // Slightly down on him, so the prince and his whole horse are in view.
  position: [-1.9, 3.6, 4.3], target: [3.1, 1.6, 1.4],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 60, lookDownLimit: 60,
};
// The prince's story tap: his face while he listens again.
export const LISTEN_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [1.4, 2.35, 1.65], angle: .6, distance: 2.5, height: .1 },
    { t: 3.6, look: [1.4, 2.35, 1.65], angle: .45, distance: 2.5, height: .1 },
  ],
});
/** Close-ups of what is small or far from the camera's spot (closeups.js). */
const near = plan => closeUpPlan({ from: SONG_POSE, ...plan });
export const SONG_CLOSEUPS = Object.freeze({
  rabbit: near({ look: [-3.6, .35, 2.2], angle: .55, distance: 1.7, height: 1.1, arrive: 1 }),
  ducks: near({ look: [3.4, .25, -1.25], angle: .3, distance: 2.1, height: 1.3, arrive: 1.5, back: 1.5, lift: .7 }),
  'stream-fish': near({ look: [-1.9, .35, -1.6], angle: -.15, distance: 2.4, height: 1.15, arrive: 1.1 }),
  'wild-flowers': near({ look: [4.6, .5, .55], angle: .6, distance: 1.9, height: 1.05, arrive: 1.5, back: 1.5, lift: .5 }),
});
export const songGround = woodsGround;

export function createSongScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'song'),
    renderScene: scene, ...SONG_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, round, box } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xcfe6f0, fog: [26, 86], fogColor: 0xd2e8ea,
    hemisphere: [0xf4f4e4, 0x6f8a58, 1.7],
    sun: { color: 0xfff0c8, intensity: 2.35, position: [5, 13, 6] },
  });
  // A bright midday sky with the sun high in the south-east, and soft beams of light
  // slanting down between the trees.
  addSkyDome(THREE, scene, { top: 0x5ea4e6, horizon: 0xd6ecf2, below: 0xd8e8ea,
    sun: { direction: [.45, .75, .5], color: 0xfffbe8, glow: 0xfff0b8, size: 4 } });
  addSunbeams(THREE, scene, [[-4.6, -3.4, .7, 1.6], [3.8, -4.8, .8, 1.3], [-5.6, 2.6, .5, 1.4], [6.4, 5.4, .9, 1.8], [-1.8, -8.6, .6, 2], [7.4, -1.6, 1, 1.5]],
    { color: 0xfff6cc, opacity: .24, lean: -.42, tall: 13, y: 4.8 });
  const clouds = addClearingHorizon(THREE, scene, kit, { mountain: 0x9fb6c2, snow: 0xe6eef2, cloud: 0xffffff, glow: 0x7f8890 });
  const sound = createStorySound(audio);
  const set = createWoods(THREE, scene, kit);

  const horse = createHorse(THREE, scene, kit, L.start[0], L.start[1], 0, sound);
  const prince = createPerson(THREE, scene, kit, 'prince', 0, 0, 0, sound, { tapSound: 'greet' });
  scene.updateMatrixWorld(true);
  const hipHeight = prince.rig.joints.get('hips').getWorldPosition(new THREE.Vector3()).y;
  horse.saddle.add(prince.object);
  prince.object.position.set(0, .06 - hipHeight, -.05);
  prince.object.rotation.set(0, 0, 0);
  // Bright song notes drifting in from the far tower (the same notes as scene 2's).
  const notes = [0, 1, 2, 3, 4, 5].map(i => {
    const note = addGroup(THREE, scene, 'Song note');
    const ink = new THREE.MeshBasicMaterial({ color: [0xe0559a, 0x7a5ae0, 0xf2b630][i % 3] });
    mesh(round, ink, 0, 0, 0, .11, .09, .07, note);
    mesh(box, ink, .09, .2, 0, .025, .4, .025, note);
    mesh(box, ink, .15, .37, 0, .12, .04, .025, note).rotation.z = -.5;
    return note;
  });
  const tower = WOODS.farTower;
  const toTower = Math.hypot(tower.x - L.stop[0], tower.z - L.stop[1]);
  const songDir = [(tower.x - L.stop[0]) / toTower, (tower.z - L.stop[1]) / toTower];

  // One soft shadow map over the road, the bridge and the trees beside them.
  sun.target.position.set(1, 0, 0);
  sun.position.add(sun.target.position);
  scene.add(sun.target);
  const casters = [horse.object, set.bridge, set.rabbit, set.ducks, set.flowerBed];
  scene.traverse(node => { if (node.name === 'Forest tree' && Math.hypot(node.position.x, node.position.z) < 12) casters.push(node); });
  for (const root of casters) root.traverse(node => { if (node.isMesh && node.material.visible !== false && !node.material.transparent) node.castShadow = true; });
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 10, bottom: -10, near: .5, far: 34 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -.0005;
  sun.shadow.normalBias = .04;
  sun.shadow.intensity = .5;
  const shadows = createShadowClock(scene, sun);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !prince.busy && !horse.busy });
  const closeUps = createCloseUps();
  const listenAgain = createActionClock(LISTEN_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: LISTEN_REPLAY,
    ready: () => clock.settled && !listenAgain.active && !closeUps.active,
    playing: () => listenAgain.active,
    start() { listenAgain.start(); closeUps.block(LISTEN_REPLAY.duration); sound('sing'); },
    react() { prince.onTap(); },
  });
  const hop = createActionClock(2.2), paddle = createActionClock(2.4), leap = createActionClock(2.2), flutter = createActionClock(2.3);
  let heading = 0, idle = 0, flap = 0;
  const last = { x: 0, z: 0 };

  // The story, played by the film (song-watch.js); at rest it is already over.
  let filmAt = 0, was = 0;

  function update(dt) {
    idle += dt;
    flap += dt * 10;
    closeUps.update(dt);
    const showing = film.playing, t = showing ? filmAt : clock.update(dt), again = listenAgain.update(dt), settled = !showing;
    const passed = step => showing && was < step && t >= step;
    const act = (window, edge = .5) => (showing ? hold(t, window, edge) : 0);
    if (!reducedMotion()) {
      if ([.3, 3, 6, 9, S.leave[0] + .4, S.leave[0] + 3.2].some(passed)) sound('hooves');
      if (passed(S.listen[0] - .4) || passed(F.notes + 1.5) || passed(F.tower + .5)) sound('sing');
      if (passed(S.turn[0])) sound('neigh');
    }
    // The horse walks over the bridge, stops, turns toward the song and walks off.
    let x, z, facing;
    if (settled) { [x, z] = L.turned; facing = L.turnedYaw; }
    else if (t >= S.leave[0]) { const u = span(t, S.leave), p = leaving.progress(Math.min(1, u * (.35 + .65 * smooth(Math.min(1, u * 3.5))))); [x, , z] = p.position; facing = p.yaw; }
    else if (t >= S.turn[0]) { const u = smooth(span(t, S.turn)), p = turning.progress(u); [x, , z] = p.position; facing = u > .93 ? L.turnedYaw : u > .02 ? p.yaw : 0; }
    else { x = L.start[0]; z = L.start[1] + (L.stop[1] - L.start[1]) * smooth(span(t, S.ride)); facing = 0; }
    const travel = Math.hypot(x - last.x, z - last.z);
    last.x = x;
    last.z = z;
    heading = settled ? L.turnedYaw : turnToward(heading, facing, dt, 1.5);
    horse.object.position.set(x, bridgeHeight(z), z);
    horse.object.rotation.set(-Math.atan2(bridgeHeight(z + .5) - bridgeHeight(z - .5), 1) * .7, heading, 0, 'YXZ');
    const walking = Math.max(act([S.ride[0], S.ride[1] - .5], .4), act([S.turn[0], S.turn[1] - .3], .4), act([S.leave[0], S.leave[1] + 2], .5));
    const pricked = Math.max(act(S.prick, .5), .45 * act(S.listen, .7), again < 0 ? 0 : hold(again, [.8, 3.9], .6));
    const resting = settled ? Math.max(0, Math.sin(idle * .32)) ** 2 * (1 - pricked) : 0;
    horse.pose(dt, { walk: walking, travel: travel < .2 ? travel : 0, alert: pricked, graze: .5 * resting });

    // The prince listens with a hand by his ear, finds the tower, smiles and says so.
    const listening = Math.max(act(S.listen, .7), again < 0 ? 0 : hold(again, [.8, 3.9], .6)), searching = act(S.search, .8), glad = settled || t > S.smile[0];
    const turnHead = (settled || t > S.turn[0] ? .3 : .9) * listening + 1.05 * searching + .5 * act([F.tower, S.turn[0]], .8);
    prince.pose(dt, {
      ride: 1, ear: listening, look: turnHead + .25 * walking * Math.sin(idle * .6) * (t < S.ride[1] ? 1 : .4), lookUp: .15 * listening + .25 * searching,
      point: .9 * act([S.turn[0] - 1.6, S.turn[0] + .7], .7),
      expression: glad ? 'smile' : listening > .3 || searching > .3 ? 'surprised' : 'smile',
      talking: act(S.speak, .3) > .5,
    });
    // The notes float in from the tower's side, past his face; softer once he rides on.
    const songK = Math.max(listening, searching, settled || t > S.listen[1] ? .6 : 0);
    notes.forEach((note, i) => {
      const k = (idle * .2 + i / notes.length) % 1;
      note.visible = songK > .15;
      const from = [x + songDir[0] * 7, 4.6, z + songDir[1] * 7], to = [x + .3, 2.7 + .2 * (i % 2), z + .3];
      note.position.set(from[0] + (to[0] - from[0]) * k + .25 * Math.sin(k * 7 + i), from[1] + (to[1] - from[1]) * k + .3 * Math.sin(k * 9 + i), from[2] + (to[2] - from[2]) * k);
      note.rotation.z = .25 * Math.sin(idle * 1.7 + i);
      note.scale.setScalar(.9 * songK * Math.sin(Math.PI * k) + .01);
    });
    set.birds.forEach(({ bird, phase }) => {
      const a = idle * .5 + phase;
      bird.position.set(Math.cos(a) * 3, .4 * Math.sin(a * 2), Math.sin(a) * 3);
      bird.rotation.set(.3 * Math.sin(idle * 6 + phase), -a, 0);
    });
    // The wood lives: the stream runs, clouds drift, butterflies wander.
    set.flow(idle);
    clouds.rotation.y = idle * .003;
    set.wanderers.forEach((fly, i) => {
      const home = fly.userData.home ??= fly.position.clone(), a = idle * .5 + i * 2;
      fly.position.set(home.x + .6 * Math.sin(a), home.y + .15 * Math.sin(a * 2.3), home.z + .5 * Math.cos(a * .8));
      fly.rotation.set(0, a, .35 * Math.sin(idle * 11 + i));
    });

    // Props: rabbit hop, ducks paddle round, fish leap, butterflies.
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.7], .4);
    set.bunny.position.y = .35 * hK * Math.abs(Math.sin(h * 5));
    set.bunny.rotation.set(-.3 * hK * Math.cos(h * 5), 1.4 * hK, 0);
    const p = paddle.update(dt), pK = p < 0 ? 0 : hold(p, [0, 1.9], .45);
    set.ducks.rotation.y = .3 * Math.sin(idle * .3) + 1.2 * pK;
    set.duckList.forEach((duck, i) => { duck.position.y = .02 * Math.sin(idle * 2 + i); duck.rotation.z = (.03 + .1 * pK) * Math.sin(idle * 3 + i * 1.3); });
    const f = leap.update(dt);
    set.fish.visible = f >= 0 && f < 1.3;
    if (set.fish.visible) {
      const k = f / 1.3;
      set.fish.position.set(WOODS.fish.x + .9 * k, -.2 + .95 * Math.sin(Math.PI * k), WOODS.fish.z);
      set.fish.rotation.set(-1 + 2 * k, Math.PI / 2, 0, 'YXZ');
    }
    const b = flutter.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.8], .45);
    set.butterflies.forEach(({ fly, wings, phase }) => {
      const a = idle * .9 + phase;
      fly.position.set(Math.cos(a) * (.5 + .8 * bK), .7 + .2 * Math.sin(a * 2) + .7 * bK, Math.sin(a) * (.5 + .8 * bK));
      fly.rotation.y = -a;
      wings.forEach((wing, j) => { wing.rotation.z = (j ? 1 : -1) * .7 * Math.sin(flap + phase); });
    });
    shadows.update(dt);
    was = t;
  }

  function rewind() {
    filmAt = was = 0;
    idle = flap = heading = 0;
    [last.x, last.z] = L.start;
    shadows.reset();
    for (const action of [clock, listenAgain, storyTap, closeUps, hop, paddle, leap, flutter]) action.reset();
    prince.reset();
    horse.reset();
  }
  const film = createSongFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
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
    ...closeUps.target(SONG_CLOSEUPS[id], play(action, cue)) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.song,
    tapTargets: [
      { ...prince, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      horse,
      prop('rabbit', set.rabbit, .6, .3, hop, 'boing'),
      prop('ducks', set.ducks, .9, .2, paddle, 'quack'),
      prop('stream-fish', set.stream, 1.2, 0, leap, 'splash'),
      prop('wild-flowers', set.flowerBed, .7, .4, flutter, 'leaves'),
    ].map(toTapTarget),
  }), { watch: film });
}
