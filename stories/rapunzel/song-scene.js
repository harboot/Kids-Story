import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createPerson } from './characters.js';
import { createHorse } from './horse.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';
import { bridgeHeight, createWoods, WOODS, woodsGround } from './woods.js';

// Scene 3: a winding forest stream at midday, sunbeams slanting through the leaves.
// The prince rides out of the trees toward the camera and over the humped stone
// bridge, stops, and listens with a hand by his ear while bright song notes drift in
// from the far tower (his face, about 3 s). The camera looks over his shoulder to the
// tower the song comes from; he smiles and turns his horse toward it. The camera stands
// on one spot and turns in place.
export const SONG_STEPS = Object.freeze({ ride: [0, 4.6], listen: [5, 8.6], smile: [7.8, 9.6], turn: [9, 11], settle: 12 });
const S = SONG_STEPS;
export const SONG_LAYOUT = Object.freeze({
  start: [0, -7.2], stop: [0, 1.4], turned: [1.4, 1.65], turnedYaw: 1.55,
});
const L = SONG_LAYOUT;
export const SONG_POSE = {
  position: [-1.2, 2.9, 3.9], target: [3.1, 2.5, 1.4],
  framing: { verticalFov: 55, maxDistanceScale: 1 }, rotateInPlace: true, lookUpLimit: 60,
};
export const SONG_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The prince rides out of the trees on the far bank, toward the camera.
    { t: 0, look: [0, 2.1, -6.6], angle: .35, distance: 3.3, height: .2 },
    // Over the humped bridge: the horse seen whole from the side, the stream below.
    { t: 2.2, look: [0, 1.7, -2.4], angle: 1.25, distance: 5.2, height: .5 },
    { t: 3.7, look: [0, 2, -.1], angle: .95, distance: 4.4, height: .3 },
    // He stops and listens, a hand by his ear: his face.
    { t: 5.4, look: [0, 2.35, 1.4], angle: .95, distance: 2.3, height: .1 },
    { t: 7.4, look: [.05, 2.35, 1.4], angle: 1.12, distance: 2.2, height: .1 },
    // Over his shoulder to the far tower, where the song comes from.
    { t: 8.7, look: [.9, 2.5, 1.1], angle: -1.15, distance: 3, height: .25 },
    // He turns his horse toward the song.
    { t: 10.2, look: [1.6, 2.2, 1.5], angle: -1.45, distance: 3.8, height: .4 },
  ],
});
// The prince's story tap: his face while he listens again.
export const LISTEN_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [1.4, 2.35, 1.65], angle: .6, distance: 2.5, height: .1 },
    { t: 3.6, look: [1.4, 2.35, 1.65], angle: .45, distance: 2.5, height: .1 },
  ],
});
export const songGround = woodsGround;

export function createSongScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'song'),
    renderScene: scene, ...SONG_POSE, intro: SONG_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xcfe6f0, fog: [24, 80], fogColor: 0xd6ecf2,
    hemisphere: [0xfaf6e6, 0x7c9264, 2.05],
    sun: { color: 0xfff0c8, intensity: 1.9, position: [5, 13, 6] },
  });
  // A bright midday sky with the sun high in the south-east, and soft beams of light
  // slanting down between the trees.
  addSkyDome(THREE, scene, { top: 0x5ea4e6, horizon: 0xd6ecf2, below: 0xd8e8ea,
    sun: { direction: [.45, .75, .5], color: 0xfffbe8, glow: 0xfff0b8, size: 4 } });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff6cc, transparent: true, opacity: .12, depthWrite: false, fog: false });
  for (const [x, z, yaw] of [[-4.6, -3.4, .7], [3.8, -4.8, .8], [-5.6, 2.6, .5], [5.2, 4.4, .9], [-1.8, -8.6, .6], [7.4, -1.6, 1]]) {
    const beam = new THREE.Mesh(box, beamMat);
    beam.name = 'Sunbeam';
    beam.scale.set(.9, 11, .05);
    beam.position.set(x, 4.6, z);
    beam.rotation.set(0, yaw, -.42);
    scene.add(beam);
  }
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

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !prince.busy && !horse.busy });
  const listenAgain = createActionClock(LISTEN_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: LISTEN_REPLAY,
    ready: () => clock.settled && !listenAgain.active,
    playing: () => listenAgain.active,
    start() { listenAgain.start(); sound('sing'); },
    react() { prince.onTap(); },
  });
  const hop = createActionClock(2.2), paddle = createActionClock(2.4), leap = createActionClock(2.2), flutter = createActionClock(2.3);
  let heading = 0, idle = 0, flap = 0;

  function update(dt) {
    idle += dt;
    flap += dt * 10;
    const t = clock.update(dt), again = listenAgain.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(.3)) sound('hooves');
      if (clock.passed(S.listen[0] - .3)) sound('sing');
      if (clock.passed(S.turn[0])) sound('neigh');
    }
    // The horse walks over the bridge, stops, then turns toward the song.
    let x, z, facing;
    if (settled || t >= S.turn[0]) {
      const u = settled ? 1 : smooth(span(t, S.turn));
      x = L.stop[0] + (L.turned[0] - L.stop[0]) * u; z = L.stop[1] + (L.turned[1] - L.stop[1]) * u;
      facing = u > .02 ? L.turnedYaw : 0;
    } else {
      const u = smooth(span(t, S.ride));
      x = L.start[0]; z = L.start[1] + (L.stop[1] - L.start[1]) * u; facing = 0;
    }
    heading = settled ? L.turnedYaw : turnToward(heading, facing, dt, 1.6);
    horse.object.position.set(x, bridgeHeight(z), z);
    horse.object.rotation.y = heading;
    const walking = settled ? 0 : Math.max(hold(t, [S.ride[0], S.ride[1] - .3], .4), hold(t, [S.turn[0], S.turn[1] - .3], .4));
    horse.pose(dt, { walk: walking, graze: settled ? .25 + .1 * Math.sin(idle * .5) : 0 });

    // The prince listens with a hand by his ear, then smiles.
    const listening = Math.max(settled ? 0 : hold(t, S.listen, .6), again < 0 ? 0 : hold(again, [.8, 3.9], .6));
    // He turns his head toward the far tower (to his left; ahead once he has turned).
    const turnHead = (settled || t > S.turn[0] ? .3 : .9) * listening;
    prince.pose(dt, {
      ride: 1, ear: listening, look: turnHead, lookUp: .15 * listening,
      expression: settled || t > S.smile[0] ? 'smile' : listening > .3 ? 'surprised' : 'smile',
      talking: settled ? false : hold(t, S.smile, .3) > .5 && t < S.smile[1] - .5,
    });
    // The notes float in from the tower's side, past his face; softer once he rides on.
    const songK = Math.max(listening, settled || t > S.listen[1] ? .6 : 0);
    notes.forEach((note, i) => {
      const k = (idle * .2 + i / notes.length) % 1;
      note.visible = songK > .15;
      const from = [x + songDir[0] * 7, 4.6, z + songDir[1] * 7], to = [x + .3, 2.7 + .2 * (i % 2), z + .3];
      note.position.set(from[0] + (to[0] - from[0]) * k + .25 * Math.sin(k * 7 + i), from[1] + (to[1] - from[1]) * k + .3 * Math.sin(k * 9 + i), from[2] + (to[2] - from[2]) * k);
      note.scale.setScalar(.9 * songK * Math.sin(Math.PI * k) + .01);
    });
    set.birds.forEach(({ bird, phase }) => {
      const a = idle * .5 + phase;
      bird.position.set(Math.cos(a) * 3, .4 * Math.sin(a * 2), Math.sin(a) * 3);
      bird.rotation.set(.3 * Math.sin(idle * 6 + phase), -a, 0);
    });

    // Props: rabbit hop, ducks paddle round, fish leap, butterflies.
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.7], .4);
    set.bunny.position.y = .35 * hK * Math.abs(Math.sin(h * 5));
    set.bunny.rotation.y = 1.4 * hK;
    const p = paddle.update(dt), pK = p < 0 ? 0 : hold(p, [0, 1.9], .45);
    set.ducks.rotation.y = .3 * Math.sin(idle * .3) + 1.2 * pK;
    set.duckList.forEach((duck, i) => { duck.position.y = .02 * Math.sin(idle * 2 + i); });
    const f = leap.update(dt);
    set.fish.visible = f >= 0 && f < 1.3;
    if (set.fish.visible) {
      const k = f / 1.3;
      set.fish.position.set(WOODS.fish.x + .8 * k, -.2 + .9 * Math.sin(Math.PI * k), WOODS.fish.z);
      set.fish.rotation.x = -1 + 2 * k;
    }
    const b = flutter.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.8], .45);
    set.butterflies.forEach(({ fly, wings, phase }) => {
      const a = idle * .9 + phase;
      fly.position.set(Math.cos(a) * (.5 + .8 * bK), .7 + .2 * Math.sin(a * 2) + .7 * bK, Math.sin(a) * (.5 + .8 * bK));
      fly.rotation.y = -a;
      wings.forEach((wing, j) => { wing.rotation.z = (j ? 1 : -1) * .7 * Math.sin(flap + phase); });
    });
  }

  function reset() {
    idle = 0;
    flap = 0;
    heading = 0;
    for (const action of [clock, listenAgain, storyTap, hop, paddle, leap, flutter]) action.reset();
    prince.reset();
    horse.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music: MUSIC.song,
    tapTargets: [
      { ...prince, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      horse,
      prop('rabbit', set.rabbit, .6, .3, hop, 'boing'),
      prop('ducks', set.ducks, .9, .2, paddle, 'quack'),
      prop('stream-fish', set.stream, 1.2, 0, leap, 'splash'),
      prop('wild-flowers', set.flowerBed, .7, .4, flutter, 'leaves'),
    ].map(toTapTarget),
  });
}
