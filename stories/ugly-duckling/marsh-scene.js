import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { heroPose } from './camera-track.js';
import { addLilyPad, addReeds } from './flora.js';
import { restless } from './idle.js';
import { createFireflies, createHeron, createSnail } from './marsh-life.js';
import { createMarsh, MARSH, marshGround } from './marsh.js';
import { metadata } from './metadata.js';
import { createFrog } from './moat-life.js';
import { createNightfall } from './nightfall.js';
import { addSkyDome } from './sky.js';
import { between } from '../../core/story-watch.js';
import { createMarshFilm, MARSH_STEPS as S } from './marsh-watch.js';
import { createRipples, createSplash, createWake } from './water-effects.js';

// Watch follows the escape; Play starts at the fallen log.
const L0 = MARSH.log;
export const MARSH_LAYOUT = Object.freeze({
  run: [[-7.9, 0, 4.85], [-7.6, 0, 4.6], [-4.6, 0, 2.8], [-2.2, 0, 1.4], [-.2, 0, .6], [.4, 0, .45]],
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
// The grey duckling's story tap: he looks after the wild ducks again, alone on his log.
export const LONELY_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [L0.x - .15, 1.15, L0.z], angle: -1.1, distance: 2.1, height: .3 },
    { t: 3.6, look: [L0.x - .15, 1.15, L0.z], angle: -1.2, distance: 2.1, height: .35 },
  ],
});
// Close-ups of what is small or across the water (core/close-ups.js).
const near = plan => closeUpPlan({ from: MARSH_POSE, arrive: 1.3, ...plan });
export const MARSH_CLOSE_UPS = Object.freeze({
  frog: near({ look: [4.8, .3, -2.2], angle: -1.15, distance: 2, height: 1.8 }),
  snail: near({ look: [2.25, .72, -.8], angle: -1.1, distance: 1.55, height: 1.4 }),
  heron: near({ look: [-3.1, 1.15, -5.6], angle: -.05, distance: 3.6, height: .9, stay: 3.4 }),
  fireflies: near({ look: [-1, .9, 2], angle: -1.14, distance: 2.5, height: .8 }),
});
export const marshSceneGround = marshGround;

export function createMarshScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'marsh'),
    renderScene: scene, ...MARSH_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xf2c08a, fog: [24, 76], fogColor: 0xf0c490,
    hemisphere: [0xf4e4d4, 0x6a7058, 1.6],
    sun: { color: 0xffc890, intensity: 2, position: [-12, 3.5, -5] },
  });
  // Golden late afternoon: lilac overhead, warm orange at the horizon, the sun low in the west.
  const sky = addSkyDome(THREE, scene, { top: 0x8a8ad0, horizon: 0xffb46a, below: 0xf0c490,
    sun: { direction: [-1, .09, -.45], color: 0xfff0c0, glow: 0xffa050, size: 5 } });
  // Evening falls while he sits there: the sun sinks in the west and the moon rises in the east.
  const night = createNightfall(THREE, scene, { sky, lights, moon: [1, .34, -.16] });
  const sound = createStorySound(audio);
  const set = createMarsh(THREE, scene, kit);

  const grey = createBird(THREE, scene, kit, 'ugly', L.run[0][0], L.run[0][2], 0, sound, { tapSound: 'cheep' });
  const flight = addGroup(THREE, scene, 'Wild ducks');
  const wild = L.wild.map(() => createBird(THREE, scene, kit, 'wild', 0, 0, 0, sound, { parent: flight }));
  // A clump of reeds that sways, a frog on a lily pad, a snail on the log, fireflies.
  const reeds = addGroup(THREE, scene, 'Swaying reeds', MARSH.reeds.x + 1.4, 0, MARSH.reeds.z + 1.2);
  addReeds(THREE, kit, reeds, 0, 0, 1.9, { count: 9, cattails: 3 });
  addLilyPad(THREE, kit, scene, MARSH.frog.x, .04, MARSH.frog.z, .62);
  const frog = createFrog(THREE, scene, kit, { ...MARSH.frog, y: .05, yaw: -1 }), heron = createHeron(THREE, scene, kit, { ...MARSH.heron, yaw: .9 });
  const snail = createSnail(THREE, scene, kit, { ...MARSH.snail, y: .58, yaw: 1.9 }), fireflies = createFireflies(THREE, scene, kit, { x: -1, z: 2 });
  // Wakes behind the wild ducks, and the splash as each leaves the water.
  const wakes = L.wild.map(() => createWake(THREE, kit, scene, { length: 1.9 })), splashes = L.wild.map(() => createSplash(THREE, kit, scene, { size: .8, drops: 8, y: .05 }));
  const rings = createRipples(THREE, kit, scene, { name: 'Frog ripples', count: 2, size: .9, y: .045 });

  const closeUps = createCloseUps();
  const lookAgain = createActionClock(LONELY_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: LONELY_REPLAY,
    ready: () => !film.playing && !lookAgain.active && !closeUps.active,
    playing: () => lookAgain.active,
    start() { lookAgain.start(); closeUps.block(LONELY_REPLAY.duration); sound('sad'); },
    react() { grey.onTap(); },
  });
  const paddle = createActionClock(2.4), sway = createActionClock(2.2);
  let shadows = null, heading = 0, idle = 0, time = 0;
  const wildHeadings = wild.map(() => -Math.PI / 2);
  const film = createMarshFilm({ layout: L, setTime(t) { time = t; }, resetPose, sound, frog: () => frog.start(), reeds: () => sway.start() });

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    set.air.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time, again = lookAgain.update(dt);
    const at = step => settled || t >= step, act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge));
    // He runs through the reeds, watches the wild ducks, hops onto the log and sits.
    let x, y = 0, z, facing;
    if (!at(S.run[1])) { const p = runPath.progress(smooth(span(t, S.run))); [x, , z] = p.position; facing = p.yaw; }
    else if (!at(S.hop[0])) {
      const step = between(t,S.hope[0],S.hope[1]+.6,1.2);
      x = STOP[0] - .35 * step; z = STOP[2] - .35 * step;
      facing = at(S.frog - .4) && !at(S.swim[0] + 1) ? yawTo(STOP, [MARSH.frog.x, 0, MARSH.frog.z]) : t < S.takeoff[0] ? yawTo(STOP, [3.6, 0, -3.6]) : yawTo(STOP, [-3, 0, -6]);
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
    const sad = Math.max(settled ? .25 : act([S.sad[0], S.sunset[0] + .4], .8), .6 * replay);
    const gaze = settled ? .4 : hold(t, [S.sunset[0], S.settle + 1], 1);
    const hope = act(S.hope, .6), tired = act(S.puff, .5), under = act(S.duck, .5), hello = act(S.hello, .5), mine = settled ? restless(idle, 0, { peck: 0, strength: .7 }) : {};
    grey.pose(dt, {
      // He squeezes under the rail, runs, and stands there out of breath.
      walk: settled ? 0 : between(t, S.run[0], S.run[1], .9) + .43 * (between(t, S.hope[0], S.hope[0] + 1.2, .46) + between(t, S.hope[1] - .6, S.hope[1] + .6, .46)),
      pace: 1.25, lean: .7 * under + .35 * tired, bow: .75 * under + .7 * sad + .4 * tired * (.7 + .3 * Math.sin(t * 5)),
      flap: .8 * hope * (.55 + .45 * Math.sin(t * 1.6)) + .35 * act([S.run[0] + 8, S.run[1] - 2], .8), quack: Math.max(hope * (.5 + .5 * Math.sin(t * 1.3)), act([S.hello[0] + 1.5, S.hello[0] + 2.2], .15)),
      hop: .8 * hope * Math.max(0, Math.sin(t * 3.4)), sit: settled ? 1 : smooth(span(t, [S.hop[1] + .1, S.hop[1] + 1])),
      shake: settled ? mine.shake : act([S.puff[1] - .6, S.puff[1]], .25) + act(S.shiver, .4), huddle: settled ? .25 : .5 * smooth(span(t, [S.shiver[0], S.shiver[1] + 1])),
      lookUp: Math.max(.75 * act(S.watch, .8), .35 * gaze + .3 * act([S.shiver[1] + 1, S.settle], 1.2), .3 * replay),
      look: settled ? mine.look : .6 * act(S.watch, .7) * smooth(span(t, S.takeoff)) + .5 * tired * Math.sin(t * 1.4) - .35 * act([S.run[0] + 1, S.run[1]], 1) * Math.sin(t * .9), tilt: settled ? mine.tilt : .35 * hello,
      expression: tired > .4 || hello > .4 && t < S.hello[0] + 1.5 ? 'surprised' : hope > .3 || hello > .3 ? 'happy' : t < S.run[1] || at(S.glance[1]) ? 'sad' : 'surprised',
      closed: act([S.settle - 3.2, S.settle - 1.2], .2) > .5,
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
      const going = settled ? 0 : Math.min(1, Math.sin(Math.PI * Math.min(1, Math.max(0, span(t, S.swim)))) * 1.4) * (k > 0 ? 0 : 1);
      wakes[i].show(going, px - Math.sin(wildHeadings[i]) * .3, pz - Math.cos(wildHeadings[i]) * .3, wildHeadings[i], idle + i * .3);
      splashes[i].show(settled ? 1 : span(t, [S.takeoff[0] + i * .35 + .2, S.takeoff[0] + i * .35 + 1.3]), cx + ox, cz + oz);
      const own = settled ? restless(idle, i + 3, { peck: .7 }) : {};
      duck.pose(dt, { look: own.look ?? (i ? .4 : 0) * act([S.swim[0] + 3, S.swim[0] + 8], 1) * Math.sin(t + i * 2), peck: own.peck ?? 0, shake: own.shake ?? .6 * act([S.takeoff[0] - 1.3, S.takeoff[0] - .6], .3), swim: 1 - flying, fly: flying, spread: .4 * flying, stretch: .5 * flying + .3 * kick,
        quack: settled ? 0 : hold(t, [S.swim[0] + .3, S.swim[0] + 1], .2) + hold(t, [S.takeoff[0], S.takeoff[0] + .8], .2) + kick,
        tilt: own.tilt ?? .3 * between(t, S.glance[0], S.glance[1], .65) });
    });
    paddle.update(dt);

    // Props: the reeds sway; the frog, the heron, the snail and the fireflies look after themselves.
    const r = sway.update(dt), rK = r < 0 ? 0 : hold(r, [0, 1.8], .45);
    reeds.rotation.set(.05 * Math.sin(idle * .8) + .2 * rK * Math.sin(r * 4), 0, .04 * Math.sin(idle * .6) + .15 * rK * Math.cos(r * 4));
    for (const life of [frog, heron, snail]) life.update(dt);
    rings.show(idle, frog.active ? 1 : .35, MARSH.frog.x, MARSH.frog.z);
    const dusk = settled ? .5 : .85 * smooth(span(t, S.dusk));
    night.set(dusk);
    fireflies.update(dt, smooth(dusk / .3));
    shadows?.update(dt);
  }

  function resetPose() {
    idle = time = 0;
    heading = 0;
    wildHeadings.fill(-Math.PI / 2);
    for (const action of [lookAgain, storyTap, paddle, sway, frog, heron, snail, fireflies, closeUps, set.air]) action.reset();
    shadows?.reset();
    for (const actor of [grey, ...wild]) actor.reset();
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [-.5, -.5], half: 8, intensity: .5, keep: node => !/drops|Shore/.test(node.name) });
  // (a tap while the reaction still plays only sounds again)
  const prop = (id, object, radius, y, action, cue) => {
    const react = () => { if (!action.active) action.start(); sound(cue); };
    return { id, object, hit: createHitBox(THREE, object, { radius, y }), ...(MARSH_CLOSE_UPS[id] ? closeUps.target(MARSH_CLOSE_UPS[id], react) : { onTap: react }) };
  };
  return Object.assign(template.complete({
    update, reset, music: MUSIC.marsh,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'wild-ducks', object: flight, hit: wild[0].hit, onTap() { paddle.start(); sound('quack'); wild.forEach(duck => duck.react()); } },
      prop('reeds', reeds, .9, 1, sway, 'rustle'),
      prop('frog', frog.object, .7, .2, frog, 'croak'),
      prop('snail', snail.object, .5, .1, snail, 'pop'),
      prop('heron', heron.object, .9, 1.2, heron, 'splash'),
      prop('fireflies', fireflies.object, 1.2, .8, fireflies, 'bloom'),
    ].map(toTapTarget),
  }), { watch: film });
}
