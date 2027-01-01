import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, createHitBox, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { createSplinePath, heroPose } from './camera-track.js';
import { restless } from './idle.js';
import { createFish } from './lake-life.js';
import { metadata } from './metadata.js';
import { createFrog } from './moat-life.js';
import { addButterflies, addSwallows } from './nature.js';
import { createReflectionFilm, REFLECTION_FILM as F, REFLECTION_STEPS as S } from './reflection-watch.js';
import { createPark, PARK, parkGround } from './park.js';
import { createCrumbs, createPerson } from './people.js';
import { addSkyDome } from './sky.js';
import { createRipples, createSplash, createWake } from './water-effects.js';

// Scene 9: the park lake on a bright golden spring day. Watch: he glides down onto the water
// and swims toward the three swans, his head bowed shyly; they come closer, he looks down and
// sees a white swan in the clear water, and it is himself. He opens his wings, the swans bow to
// welcome him, and the children on the bank clap. In Play he swims with the three swans.
export const REFLECTION_LAYOUT = Object.freeze({
  glide: [[9.6, 5.9, -8.6], [7.4, 3.5, -7], [5.4, 1.3, -5.3], [4.2, .2, -4.3], [3.4, 0, -3.6]],
  swim: [[3.4, 0, -3.6], [2.2, 0, -2.6], [.3, 0, -1.9]],
  swans: { from: [[-4.4, -5.8], [4.6, -8.2], [1.8, -7.6]], to: [[-2.35, -2.6], [2.7, -3.1], [1.2, -4.7]] },
  girl: [-3, 0, 3.1], boy: [-1.5, 0, 3.4], fish: [4.4, -5.6],
});
const L = REFLECTION_LAYOUT;
const swimPath = createPathMover(L.swim), glidePath = createSplinePath(L.glide);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const M = L.swim.at(-1), WATER = .014, D = L.glide.at(-1);
const POSE_SPOT = [1.8, 1.45, 1.5];
const PROUD_YAW = yawTo(M, POSE_SPOT) + .45; // three-quarters to the camera
const SHY_YAW = yawTo(L.swim[0], M); // his heading as he swims shyly up and looks down
const swanYaw = i => (i < 2 ? yawTo([L.swans.to[i][0], 0, L.swans.to[i][1]], M) : yawTo([L.swans.to[i][0], 0, L.swans.to[i][1]], POSE_SPOT));

// The camera orbits freely through 360° around the main character.
export const REFLECTION_POSE = heroPose([M[0], .8, M[2]], POSE_SPOT, { distance: 5.5, height: 1, orbitGround: parkGround });
// His story tap: he looks down at his reflection again and smiles.
export const MIRROR_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [M[0] + Math.sin(PROUD_YAW) * .6, .25, M[2] + Math.cos(PROUD_YAW) * .6], angle: PROUD_YAW + .9, distance: 3.4, height: 1.05 },
    { t: 3.6, look: [M[0], 1.1, M[2]], angle: PROUD_YAW + .4, distance: 3, height: .3 },
  ],
});
// Close-ups of what is small or far (core/close-ups.js).
const near = plan => closeUpPlan({ from: REFLECTION_POSE, arrive: 1.5, ...plan });
export const REFLECTION_CLOSE_UPS = Object.freeze({
  children: near({ look: [-2.2, 1.15, 3.2], angle: 2.6, distance: 3.4, height: .5, stay: 2.8 }),
  frog: near({ look: [PARK.frog[0], .4, PARK.frog[1]], angle: .6, distance: 2.3, height: .9, stay: 2.6 }),
  fish: near({ look: [L.fish[0], .5, L.fish[1]], angle: .7, distance: 3.2, height: 1, stay: 2.9 }),
});
export const reflectionGround = parkGround;

export function createReflectionScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'reflection'),
    renderScene: scene, ...REFLECTION_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xcfe8f6, fog: [30, 90], fogColor: 0xf0eedc,
    hemisphere: [0xfff4d8, 0x7aa860, 1.8],
    sun: { color: 0xffe4a8, intensity: 2.4, position: [6, 8, 7] },
  });
  addSkyDome(THREE, scene, { top: 0x5aaaea, horizon: 0xfff0cc, below: 0xf0eedc,
    sun: { direction: [.6, .5, .6], color: 0xfffbe8, glow: 0xffe08a, size: 4 } });
  const sound = createStorySound(audio);
  const set = createPark(THREE, scene, kit);

  // He is a swan now. His reflection is the same bird, mirrored under the clear water.
  const hero = createBird(THREE, scene, kit, 'ugly', L.glide[0][0], L.glide[0][2], 0, sound, { growth: 1, name: 'New swan', tapSound: 'trumpet' });
  hero.object.rotation.order = 'YXZ';
  const mirror = createBird(THREE, scene, kit, 'ugly', M[0], M[2], 0, () => {}, { growth: 1, name: 'Reflection' });
  mirror.object.scale.y = -1;
  const swans = L.swans.from.map(([x, z]) => createBird(THREE, scene, kit, 'swan', x, z, 0, sound, { tapSound: 'trumpet' }));
  const flock = addGroup(THREE, scene, 'Three swans');
  for (const swan of swans) flock.attach(swan.object);
  const kids = addGroup(THREE, scene, 'Children');
  const girl = createPerson(THREE, scene, kit, 'girl', L.girl[0], L.girl[2], Math.PI + .3, sound, { tapSound: 'giggle', parent: kids });
  const boy = createPerson(THREE, scene, kit, 'boy', L.boy[0], L.boy[2], Math.PI, sound, { tapSound: 'giggle', parent: kids });
  const crumbs = createCrumbs(THREE, kit, scene, L.boy); // bread the boy tosses to the swans

  // Rings and wakes on the water, the splash where he lands, and the small life of the park.
  const rings = createRipples(THREE, kit, scene, { count: 3, size: 1.2 }), swanRings = swans.map((_, i) => createRipples(THREE, kit, scene, { name: `Swan ripples ${i + 1}`, count: 2, size: 1.2 }));
  const wake = createWake(THREE, kit, scene, { length: 2.2 }), splash = createSplash(THREE, kit, scene, { size: 1.5, drops: 11 }), spray = createSplash(THREE, kit, scene, { size: 1, drops: 8 });
  const frog = createFrog(THREE, scene, kit, { x: PARK.frog[0], y: .05, z: PARK.frog[1], yaw: 1 }), fish = createFish(THREE, scene, kit, { x: L.fish[0], z: L.fish[1] });
  const butterflies = addButterflies(THREE, scene, kit, [[-5.4, 4.6, 0xf6a83a], [3.6, 4.4, 0x8a9af0], [-8, 6, 0xf4a0c8]]);
  const swallows = addSwallows(THREE, scene, kit, { center: [0, 6.6, -8], reach: [12, 8] });
  const life = [frog, fish, butterflies, swallows];

  let time = 0, shadows = null;
  const film = createReflectionFilm({ setTime: value => { time = value; }, resetPose, sound });
  const closeUps = createCloseUps();
  const lookAgain = createActionClock(MIRROR_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: MIRROR_REPLAY,
    ready: () => !film.playing && !lookAgain.active && !closeUps.active,
    playing: () => lookAgain.active,
    start() { lookAgain.start(); closeUps.block(MIRROR_REPLAY.duration); sound('wonder'); },
    react() { hero.onTap(); },
  });
  const nod = createActionClock(2.4), toss = createActionClock(2.6);
  let idle = 0, heading = 0, shot = 0;
  const headings = swans.map(() => 0);

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    set.air.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time, again = lookAgain.update(dt);
    const act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge));
    const now = F.cuts.filter(cut => t >= cut).length, fresh = now !== shot || t === 0 || dt === 0;
    shot = now;
    // He glides down in a curve, skids over the water and swims shyly toward the swans.
    let x = M[0], y = WATER, z = M[2], facing = PROUD_YAW, pitch = 0, flying = 0, landing = 0;
    if (!settled && t < S.land[1]) {
      const k = span(t, S.land), u = 1 - (1 - k) ** 1.5, q = glidePath.progress(u);
      [x, y, z] = q.position; y += WATER; facing = q.yaw;
      flying = 1 - smooth((k - .88) / .12);
      landing = smooth((k - .62) / .2) * flying;
      pitch = (-Math.max(-.5, Math.min(.5, q.pitch)) * .5 * (1 - landing) - .3 * landing) * flying;
    } else if (!settled && t < S.swim[1]) { const q = swimPath.progress(smooth(span(t, S.swim))); [x, , z] = q.position; facing = q.yaw; }
    else if (!settled && t < F.me) facing = SHY_YAW;
    else if (!settled && t < F.welcome) facing = .3;
    const bob = (1 - flying) * .016 * Math.sin(idle * 1.3);
    hero.object.position.set(x, y + bob, z);
    heading = settled ? PROUD_YAW : fresh ? facing : turnToward(heading, facing, dt, 2.6);
    hero.object.rotation.y = heading;
    hero.object.rotation.x = pitch;
    const shy = act([S.swim[0] + .4, S.look[0] + .6], .7), mirrorLook = again < 0 ? 0 : hold(again, [.6, 3.4], .5);
    const looking = Math.max(act(S.look, .8), mirrorLook), wow = act(S.wow, .4), turning = act(S.turn, .5), joy = act(S.joy, .7), answer = act(S.answer, .6);
    const proud = settled ? 1 : smooth(span(t, [S.proud[0], S.proud[0] + 1.2])), still = settled && again < 0 ? restless(idle, 1, { peck: 0, strength: .7 }) : {};
    const pose = {
      ...still,
      swim: 1 - flying, fly: flying * .3 * (1 - landing), flap: .55 * landing + .6 * joy, spread: Math.max(.95 * flying, .85 * joy, .2 * proud * (1 - looking)),
      bow: .45 * shy + .75 * looking * (1 - .45 * wow) + .45 * answer, stretch: .35 * wow + .3 * joy, proud: .8 * proud * (1 - looking) + .4 * joy, lookUp: .15 * proud * (1 - looking) + .2 * joy,
      look: (still.look ?? 0) * (1 - looking) + .3 * act([19, 21.5], .5) * 1 + .35 * turning * Math.sin((t - S.turn[0]) * 3.5) - .35 * act([78.5, 81], .6), tilt: .35 * act([36, 41], .6) * Math.sin(t * .9), shake: act(S.ruffle, .3),
      closed: act([47.9, 48.5], .15) > .5 || act([83.4, 84.2], .2) > .5,
      expression: settled || t >= S.turn[0] || t < F.shy ? 'happy' : t > F.water + 2 ? 'surprised' : 'sad', quack: Math.max(.5 * wow, .8 * act([S.joy[0] + .2, S.joy[0] + 1.6], .2)),
    };
    hero.pose(dt, pose);
    // The reflection copies him, mirrored at the water line, with a gentle wobble.
    mirror.object.position.set(x, 2 * WATER - y - bob, z);
    mirror.object.rotation.set(-pitch, heading, 0, 'YXZ');
    mirror.object.scale.set(1 + .03 * Math.sin(idle * 2.2), -1, 1 + .02 * Math.cos(idle * 1.7));
    mirror.pose(dt, pose);
    mirror.object.visible = y < 1.2;

    // The three swans turn their heads to him, swim up, and bow their necks to welcome him.
    const come = settled ? 1 : smooth(span(t, S.come)), notice = act(S.notice, .8), bowing = settled ? .2 : .6 * act(S.bow, .9) + .2 * smooth(span(t, [S.bow[1], S.bow[1] + 1]));
    const n = nod.update(dt), nK = n < 0 ? 0 : hold(n, [0, 2], .4);
    swans.forEach((swan, i) => {
      const [fx, fz] = L.swans.from[i], [tx, tz] = L.swans.to[i], sx = fx + (tx - fx) * come, sz = fz + (tz - fz) * come;
      swan.object.position.set(sx, WATER + .02 * Math.sin(idle * 1.1 + i), sz);
      const want = come < .97 && come > .02 ? yawTo([fx, 0, fz], [tx, 0, tz]) : come >= .97 ? swanYaw(i) : t > S.notice[0] + i * .6 ? yawTo([fx, 0, fz], M) : [1.2, -2, .3][i];
      headings[i] = settled ? swanYaw(i) : fresh ? want : turnToward(headings[i], want, dt, 2);
      swan.object.rotation.y = headings[i];
      const own = restless(idle, i + 4, { peck: 0, strength: .55 * (1 - Math.max(nK, bowing > .3 ? 1 : 0)) });
      swan.pose(dt, { ...own, swim: 1, bow: bowing + .4 * nK, proud: .4 * (1 - bowing), stretch: .25 * notice, quack: Math.max(.7 * nK, act([S.bow[0] + .5 + i * .5, S.bow[0] + 1.6 + i * .5], .2)) });
      swanRings[i].show(idle + i * .7, .7, sx, sz);
    });

    // The children see him, point and clap; now and then the boy tosses bread.
    const clapping = act(S.clap, .6), pointing = act(S.point, .5), tt = toss.update(dt), tK = tt < 0 ? 0 : hold(tt, [0, 1.4], .3), seen = act([F.welcome, S.clap[0]], .6);
    girl.pose(dt, { clap: clapping * (1 - pointing), point: pointing, wave: settled ? .9 * hold(idle % 13, [4, 7], .6) : 0, look: .12 * Math.sin(idle * .7), lookUp: .1, bow: .15 * seen, expression: pointing > .3 ? 'surprised' : 'smile', talking: pointing > .4 });
    boy.pose(dt, { clap: clapping, throw: tK, look: .12 * Math.sin(idle * .6 + 2), lookUp: .1, expression: 'smile', talking: clapping > .4 && t > 72 });
    crumbs.show(tt < 0 ? -1 : span(tt, [.5, 1.6]));

    // Rings spread round him; the landing throws up a crown of drops, his wings a little spray.
    rings.show(idle, 1 - flying, x, z);
    wake.show(settled ? 0 : between(t, ...S.swim, .8) + between(t, S.land[1] - .5, S.land[1] + 1.4, .5), x, z, heading, idle);
    splash.show(settled ? 1 : span(t, [S.land[1] - 1.1, S.land[1] + .5]), D[0], D[2]);
    spray.show(settled ? 1 : span(t, [S.joy[0] + .5, S.joy[0] + 1.9]), M[0], M[2]);
    for (const one of life) one.update(dt);
    shadows?.update(dt);
  }

  function resetPose() {
    time = idle = shot = 0;
    for (const action of [lookAgain, storyTap, nod, toss, closeUps, set.air, ...life]) action.reset();
    shadows?.reset();
    for (const actor of [hero, mirror, ...swans, girl, boy]) actor.reset();
    update(0);
  }
  function reset() {
    film.reset();
    resetPose();
  }
  reset();
  mergeRigidParts(THREE, scene);
  const mirrored = new Set();
  mirror.object.traverse(node => mirrored.add(node));
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [0, -.5], half: 11, intensity: .4, keep: node => !mirrored.has(node) && !/Lawn|Lake|Swallow|Splash|Ripple|Wake/i.test(node.name) });
  const prop = (id, object, hit, action, cue, also = () => {}) => {
    const react = () => { if (!action.active) action.start(); sound(cue); also(); };
    return { id, object, hit, ...(REFLECTION_CLOSE_UPS[id] ? closeUps.target(REFLECTION_CLOSE_UPS[id], react) : { onTap: react }) };
  };
  return Object.assign(template.complete({
    update, reset, music: MUSIC.reflection,
    tapTargets: [
      { ...hero, id: 'new-swan', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      prop('swans', flock, swans[2].hit, nod, 'trumpet', () => swans.forEach(swan => swan.react())),
      prop('children', kids, boy.hit, toss, 'giggle'),
      prop('fish', fish.object, createHitBox(THREE, fish.object, { radius: .9 }), fish, 'splash'),
      prop('frog', frog.object, createHitBox(THREE, frog.object, { radius: .6, y: .2 }), frog, 'croak'),
    ].map(toTapTarget),
  }), { watch: film });
}
