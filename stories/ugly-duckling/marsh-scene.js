import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { heroPose } from './camera-track.js';
import { addReeds } from './flora.js';
import { createMarsh, MARSH, marshGround } from './marsh.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';

// Scene 4: a wide reed marsh in the golden late afternoon. The grey duckling slips
// under the farm's old fence and runs through the tall reeds to the water. Three wild
// ducks swim past; he steps toward them, flapping hopefully, but they glance at him,
// take off and fly away without him, over the reeds to the far pool. He hops onto a fallen log, sits, hangs his head,
// then looks out at the setting sun, all alone (his face, lit gold, about 3 s). The camera
// stands on one spot and turns in place; the opening's keys follow him through the
// reeds (they brush past the lens) and end on him against the sunset.
export const MARSH_STEPS = Object.freeze({
  run: [.3, 3.6], swim: [2.4, 6.2], hope: [4.8, 6.2], glance: [5, 6.2], takeoff: [6.2, 9], watch: [6.4, 8.6],
  hop: [8.7, 9.3], sad: [9.3, 10.8], sunset: [10.6, 12.6], settle: 12.6,
});
const S = MARSH_STEPS;
const L0 = MARSH.log;
export const MARSH_LAYOUT = Object.freeze({
  run: [[-7.6, 0, 4.6], [-4.6, 0, 2.8], [-2.2, 0, 1.4], [-.2, 0, .6], [.4, 0, .45]],
  seat: [L0.x - .15, 0, L0.z + .05],
  swim: { from: [7.2, -4.4], to: [.6, -3.3] },
  fly: [-8.9, 0, -1.4], // over the reeds to the far pool, away from him
  wild: [[0, 0], [.9, .7], [.9, -.7]],
});
const L = MARSH_LAYOUT;
const runPath = createPathMover(L.run);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const STOP = L.run.at(-1);
// He looks out west toward the low sun, turned a little toward the camera so his face
// shows three-quarters (from straight at the sun he would be seen side on).
const SUNSET_YAW = yawTo(L.seat, [-30, 0, 2]);

// The camera orbits freely through 360° around the main character.
export const MARSH_POSE = heroPose([L.seat[0], 1, L.seat[2]], [-1.35, 1.5, 1.55], { distance: 5.5, height: 1, orbitGround: marshGround });
export const MARSH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // He slips under the old fence at the farm's edge, toward the camera.
    { t: 0, look: [-7.3, .6, 4.4], angle: 1.9, distance: 3.2, height: .7 },
    // He runs through the tall reeds: the camera keeps ahead of him, so his face shows.
    { t: 1.8, look: [-4.2, .7, 2.6], angle: 1.85, distance: 3, height: .7 },
    { t: 3.3, look: [-.6, .75, .7], angle: 1.1, distance: 3.2, height: .6 },
    // Wild ducks swim past on the golden water; he steps toward them, hoping. The camera
    // looks across from the east: his face on one side, the ducks on the other.
    { t: 5, look: [1.3, .7, -1.55], angle: 1.56, distance: 3.7, height: .7 },
    // They take off and fly away over the reeds to the far pool: wide, from across the
    // pool, so the whole flight shows and his upturned face stays in the frame.
    { t: 6.6, look: [-2, 2.6, -2.8], angle: 2.6, distance: 6.8, height: -.85 },
    { t: 8, look: [-3.5, 1.9, -1.2], angle: 2.2, distance: 6.4, height: -.45 },
    // He hops onto the log and sits: from in front of him.
    { t: 9.1, look: [L0.x - .1, .95, L0.z], angle: -1, distance: 2.6, height: .5 },
    // His face as he hangs his head, then looks at the sunset.
    { t: 10.3, look: [L0.x - .15, 1.1, L0.z], angle: -.8, distance: 2, height: .35 },
    { t: 11.6, look: [L0.x - .15, 1.15, L0.z], angle: -1.4, distance: 2.4, height: .3 },
  ],
});
// The grey duckling's story tap: he looks after the wild ducks again, alone on his log.
export const LONELY_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [L0.x - .15, 1.15, L0.z], angle: -1.1, distance: 2.1, height: .3 },
    { t: 3.6, look: [L0.x - .15, 1.15, L0.z], angle: -1.2, distance: 2.1, height: .35 },
  ],
});
export const marshSceneGround = marshGround;

export function createMarshScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'marsh'),
    renderScene: scene, ...MARSH_POSE, intro: MARSH_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xf2c08a, fog: [24, 76], fogColor: 0xf0c490,
    hemisphere: [0xf4e4d4, 0x6a7058, 1.6],
    sun: { color: 0xffc890, intensity: 2, position: [-12, 3.5, -5] },
  });
  // Golden late afternoon: lilac overhead, warm orange at the horizon, the sun low in the west.
  addSkyDome(THREE, scene, { top: 0x8a8ad0, horizon: 0xffb46a, below: 0xf0c490,
    sun: { direction: [-1, .09, -.45], color: 0xfff0c0, glow: 0xffa050, size: 5 } });
  const sound = createStorySound(audio);
  const set = createMarsh(THREE, scene, kit);

  const grey = createBird(THREE, scene, kit, 'ugly', L.run[0][0], L.run[0][2], 0, sound, { tapSound: 'cheep' });
  const flight = addGroup(THREE, scene, 'Wild ducks');
  const wild = L.wild.map(() => createBird(THREE, scene, kit, 'wild', 0, 0, 0, sound, { parent: flight }));
  // A clump of reeds that sways, a frog on a lily pad, a snail on the log, fireflies.
  const reeds = addGroup(THREE, scene, 'Swaying reeds', MARSH.reeds.x + 1.4, 0, MARSH.reeds.z + 1.2);
  addReeds(THREE, kit, reeds, 0, 0, 1.9, { count: 9, cattails: 3 });
  const frog = addGroup(THREE, scene, 'Frog', MARSH.frog.x, .03, MARSH.frog.z, -1);
  const green = matte(0x6aa84a);
  mesh(round, green, 0, .14, 0, .24, .15, .27, frog);
  mesh(round, matte(0xd8e8a0), 0, .1, .1, .18, .1, .18, frog);
  for (const side of [-1, 1]) {
    mesh(round, green, side * .13, .27, .14, .09, .09, .09, frog);
    mesh(round, matte(0x1f2a1a), side * .15, .3, .2, .04, .04, .04, frog);
    mesh(round, green, side * .22, .06, -.1, .14, .06, .12, frog);
  }
  const throat = mesh(round, matte(0xf0f4c0), 0, .1, .22, .1, .08, .08, frog);
  throat.name = 'Frog throat';
  mesh(new THREE.CylinderGeometry(.5, .5, .02, 9), matte(0x5f9a4a), 0, -.01, 0, 1, 1, 1, frog);
  const snail = addGroup(THREE, scene, 'Snail', MARSH.snail.x, .58, MARSH.snail.z, 1.9);
  mesh(round, matte(0xc8a070), 0, .14, -.04, .16, .16, .1, snail);
  mesh(round, matte(0x9a7048), 0, .14, -.04, .1, .1, .105, snail);
  const snailHead = addGroup(THREE, snail, 'Snail head', 0, .04, .08);
  mesh(round, matte(0xb8a888), 0, 0, .06, .07, .05, .16, snailHead);
  for (const side of [-1, 1]) mesh(kit.box, matte(0xb8a888), side * .03, .08, .18, .015, .12, .015, snailHead);
  const fireflies = addGroup(THREE, scene, 'Fireflies', -1, 0, 2);
  const glow = new THREE.MeshBasicMaterial({ color: 0xfff27a });
  const bugs = Array.from({ length: 8 }, (_, i) => {
    const bug = mesh(round, glow, 0, 0, 0, .05, .05, .05, fireflies);
    bug.name = 'Firefly';
    return { bug, phase: i * .8 };
  });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !grey.busy });
  const lookAgain = createActionClock(LONELY_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: LONELY_REPLAY,
    ready: () => clock.settled && !lookAgain.active,
    playing: () => lookAgain.active,
    start() { lookAgain.start(); sound('sad'); },
    react() { grey.onTap(); },
  });
  const paddle = createActionClock(2.4), sway = createActionClock(2.2), croak = createActionClock(2), hide = createActionClock(2.6), gather = createActionClock(2.5);
  let heading = 0, idle = 0;
  const wildHeadings = wild.map(() => -Math.PI / 2);

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = lookAgain.update(dt), settled = clock.settled;
    const at = step => settled || t >= step;
    if (!reducedMotion()) {
      if (clock.passed(S.run[0] + .2)) sound('rustle');
      if (clock.passed(S.swim[0] + .4)) sound('quack');
      if (clock.passed(S.hope[0])) sound('cheep');
      if (clock.passed(S.takeoff[0])) sound('flutter');
      if (clock.passed(S.sad[0])) sound('sad');
      if (clock.passed(S.sunset[0] + .3)) sound('longing');
    }
    // He runs through the reeds, watches the wild ducks, hops onto the log and sits.
    let x, y = 0, z, facing;
    if (!at(S.run[1])) { const p = runPath.progress(smooth(span(t, S.run))); [x, , z] = p.position; facing = p.yaw; }
    else if (!at(S.hop[0])) {
      const step = hold(t, [S.hope[0], S.hope[1] + .4], .4);
      x = STOP[0] - .35 * step; z = STOP[2] - .35 * step;
      facing = t < S.takeoff[0] ? yawTo(STOP, [3.6, 0, -3.6]) : yawTo(STOP, [-3, 0, -6]);
    } else {
      const u = settled ? 1 : smooth(span(t, S.hop));
      x = STOP[0] + (L.seat[0] - STOP[0]) * u; z = STOP[2] + (L.seat[2] - STOP[2]) * u;
      y = L0.top * u + .35 * Math.sin(Math.PI * u);
      facing = SUNSET_YAW;
    }
    grey.object.position.set(x, y, z);
    heading = settled ? SUNSET_YAW : turnToward(heading, facing, dt, 3.2);
    grey.object.rotation.y = heading;
    const replay = again < 0 ? 0 : hold(again, [.8, 4], .6);
    const sad = Math.max(settled ? .25 : hold(t, [S.sad[0], S.sunset[0] + .4], .5), .6 * replay);
    const gaze = settled ? .4 : hold(t, [S.sunset[0], S.settle + 1], .6);
    const hope = settled ? 0 : hold(t, S.hope, .35);
    grey.pose(dt, {
      walk: settled ? 0 : hold(t, [S.run[0], S.run[1] - .1], .3) + .7 * hope,
      flap: .8 * hope, quack: hope, sit: settled || t > S.hop[1] ? 1 : 0,
      lookUp: Math.max(.7 * (settled ? 0 : hold(t, S.watch, .4)), .35 * gaze, .3 * replay), bow: .7 * sad,
      look: settled ? 0 : .5 * hold(t, S.watch, .4),
      expression: at(S.glance[1]) ? 'sad' : hope > .3 ? 'happy' : 'surprised',
    });

    // The wild ducks swim past in a little V, glance at him, then take off and fly away.
    const sw = settled ? 1 : smooth(span(t, S.swim));
    const air = settled ? 1 : smooth(span(t, S.takeoff));
    const from = L.swim.from, to = L.swim.to;
    const cx = from[0] + (to[0] - from[0]) * sw, cz = from[1] + (to[1] - from[1]) * sw;
    wild.forEach((duck, i) => {
      const [ox, oz] = L.wild[i];
      const k = Math.max(0, Math.min(1, (air - i * .06) / (1 - i * .06)));
      const px = cx + ox + (L.fly[0] - cx) * k, pz = cz + oz + (L.fly[2] - cz) * k;
      duck.object.position.set(px, .012 + 3.6 * Math.sin(Math.PI * k), pz);
      const want = k > .99 ? 2.4 + i * .6 : k > .01 ? yawTo([cx, 0, cz], L.fly) : t > S.glance[0] && t < S.glance[1] ? yawTo([px, 0, pz], grey.object.position.toArray()) : -Math.PI / 2;
      wildHeadings[i] = settled ? want : turnToward(wildHeadings[i], want, dt, 3);
      duck.object.rotation.y = wildHeadings[i];
      const flying = settled ? 0 : Math.min(smooth((k - .02) / .12), 1 - smooth((k - .86) / .12));
      const kick = paddle.t >= 0 ? hold(paddle.t, [0, 2], .3) : 0;
      duck.pose(dt, { swim: 1 - flying, fly: flying, spread: .4 * flying, stretch: .5 * flying + .3 * kick,
        quack: settled ? 0 : hold(t, [S.swim[0] + .3, S.swim[0] + 1], .2) + hold(t, [S.takeoff[0], S.takeoff[0] + .8], .2) + kick,
        tilt: t > S.glance[0] && t < S.glance[1] ? .3 : 0 });
    });
    paddle.update(dt);

    // Props: the reeds sway, the frog croaks, the snail hides, fireflies gather at dusk.
    const r = sway.update(dt), rK = r < 0 ? 0 : hold(r, [0, 1.8], .45);
    reeds.rotation.set(.05 * Math.sin(idle * .8) + .2 * rK * Math.sin(r * 4), 0, .04 * Math.sin(idle * .6) + .15 * rK * Math.cos(r * 4));
    const c = croak.update(dt), cK = c < 0 ? 0 : hold(c, [0, 1.6], .3);
    throat.scale.set(.1 + .1 * cK * Math.abs(Math.sin(c * 5)), .08 + .08 * cK * Math.abs(Math.sin(c * 5)), .08);
    frog.position.y = .03 + .25 * cK * Math.abs(Math.sin(c * 2.5));
    const h = hide.update(dt), hK = h < 0 ? 0 : hold(h, [0, 2.1], .45);
    snailHead.scale.setScalar(1 - .8 * hK);
    snailHead.position.z = .08 - .08 * hK;
    const g = gather.update(dt), gK = g < 0 ? 0 : hold(g, [0, 2], .5);
    const dusk = settled ? 1 : smooth(span(t, [S.sad[0], S.settle]));
    bugs.forEach(({ bug, phase }) => {
      bug.visible = dusk > .05;
      const a = idle * .5 + phase, r0 = 1.6 * (1 - .6 * gK);
      bug.position.set(Math.cos(a) * r0, .5 + .5 * Math.sin(idle * .9 + phase) + 1.2 * gK, Math.sin(a) * r0);
    });
  }

  function reset() {
    idle = 0;
    heading = 0;
    wildHeadings.fill(-Math.PI / 2);
    for (const action of [clock, lookAgain, storyTap, paddle, sway, croak, hide, gather]) action.reset();
    for (const actor of [grey, ...wild]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music: MUSIC.marsh,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'wild-ducks', object: flight, hit: wild[0].hit, onTap() { paddle.start(); sound('quack'); wild.forEach(duck => duck.react()); } },
      prop('reeds', reeds, .9, 1, sway, 'rustle'),
      prop('frog', frog, .7, .2, croak, 'croak'),
      prop('snail', snail, .5, .1, hide, 'pop'),
      prop('fireflies', fireflies, 1.2, .8, gather, 'bloom'),
    ].map(toTapTarget),
  });
}
