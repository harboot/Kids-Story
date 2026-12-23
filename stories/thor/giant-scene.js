import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { thorPose } from './camera.js';
import { createLoki } from './loki.js';
import { metadata } from './metadata.js';
import { arc } from './props.js';
import { addAsgardSky } from './sky.js';
import { createGust, createSnowCoat, createSnowland, snowGround } from './snowland.js';
import { createThor } from './thor.js';
import { createThought, createThrym } from './thrym.js';

// Scene 4, "The Giant's Wish": Thor and Loki walk through the snow to Thrym, king of the
// giants. He laughs, points at the ground (there lies the hammer!) and dreams of Freya: he
// wants to marry her. Thor turns to us and clutches his beard.
export const GIANT_LAYOUT = Object.freeze({
  thor: Object.freeze({ x: 0, z: .8, yaw: .15 }), loki: Object.freeze({ x: 1.6, z: .1, yaw: -.3 }), thrym: Object.freeze({ x: 0, z: -9.4, yaw: 0 }),
  thought: Object.freeze({ x: 2.9, y: 3.6, z: -8.2 }),
});
const L = GIANT_LAYOUT;
export const GIANT_STEPS = Object.freeze({ walk: [0, 2.6], laugh: [2.9, 4.5], point: [4.8, 7], hammer: [5.1, 7.1], dream: [7.6, 9.9], freya: [7.7, 9.9], turn: 10, shock: [10.4, 12], settle: 13.4 });
const S = GIANT_STEPS;
export const GIANT_POSE = thorPose([L.thor.x, L.thor.z], { orbitGround: snowGround });
export const GIANT_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 1.4, 5.3], angle: -2.45, distance: 4.2, height: .7 }, // two friends in the snow
    { t: 1.7, look: [0, 1.5, 2.4], angle: -1.6, distance: 3.9, height: .8 },
    { t: 3.2, look: [.1, 1.9, .4], angle: -.5, distance: 4.2, height: .9 }, // the giant!
    { t: 5.4, look: [.3, 2.1, .3], angle: -.35, distance: 4.6, height: .5 }, // "I hid your hammer"
    { t: 8.6, look: [.3, 2.1, .3], angle: -.28, distance: 4.8, height: .5 }, // "I want Freya"
    { t: 10.7, look: [0, 1.65, .8], angle: .05, distance: 3.3, height: .4 }, // Thor's face
    { t: 12.2, look: [0, 1.6, .8], angle: .1, distance: 3.7, height: .7 },
  ],
});
// His story tap: a snowball on the giant's nose. Atchoo! And Thor is a snowman.
export const SNOWBALL = Object.freeze({ turn: .1, scoop: [.7, 1.4], wind: [1.5, 2.3], release: 2.5, hit: 3.4, back: 3.7, tickle: [3.6, 4.6], sneeze: [4.7, 5.2], gust: [4.75, 5.75], coat: 5.2, shake: [5.9, 6.9], burst: 6.7, end: 7.8 });
const B = SNOWBALL;
export const SNOWBALL_CINEMATIC = Object.freeze({
  duration: B.end, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [0, 1.5, .7], angle: -.5, distance: 4.1, height: .7 },
    { t: 2.9, look: [.1, 2, .3], angle: -.4, distance: 4.4, height: .7 },
    { t: 4.6, look: [0, 1.9, .6], angle: -.12, distance: 4.2, height: .5 },
    { t: 6.3, look: [0, 1.5, .8], angle: .1, distance: 3.5, height: .5 },
  ],
});

export function createGiantScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'giant'), ...GIANT_POSE, renderScene: scene, intro: GIANT_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xb8c4ec, fog: [30, 110], fogColor: 0xd8d4ee, hemisphere: [0xf0f0ff, 0x8088b8, 2], sun: { color: 0xffe0cc, intensity: 1.9, position: [-6, 9, 9] } });
  const sound = createStorySound(audio);
  const sky = addAsgardSky(THREE, scene, { top: 0x3f58a8, mid: 0x94a8e4, horizon: 0xf8ccd8, sun: { direction: [.7, .16, -.7], color: 0xffe8d0, size: 4.6 }, cloud: 0xf4ecfc, shade: 0x8480a4 });
  const land = createSnowland(THREE, scene, kit, { sound });
  const thrym = createThrym(THREE, scene, kit, { ...L.thrym, sound }), thought = createThought(THREE, scene, kit, { ...L.thought, yaw: -.25, from: [.9, 4, -8.5] });
  const thor = createThor(THREE, scene, kit, { ...L.thor, hammer: false, reactions: ['scratch', 'shrug'], sound }), loki = createLoki(THREE, scene, kit, { ...L.loki, sound });
  const coat = createSnowCoat(THREE, thor.object, kit), gust = createGust(THREE, scene), puffs = createSparkles(THREE, scene, { count: 60, name: 'Snow puffs' });
  const ball = kit.mesh(kit.round, kit.matte(0xf8fbff), 0, 0, 0, .01, .01, .01); ball.name = 'Snowball';
  const hand = new THREE.Vector3(), from = new THREE.Vector3(), nose = new THREE.Vector3(), spot = new THREE.Vector3();

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !thor.busy && !loki.busy, onSettle: calm });
  const throwing = createActionClock(B.end, { onEnd() { calm(); ball.visible = false; coat.cover(0); gust.play(0); } });
  function calm() { for (const one of [thor, loki]) { resetTravel(one.travel); one.gaze.yaw = one.gaze.pitch = 0; one.expression = 'smile'; } for (const name of Object.keys(thrym.travel)) thrym.travel[name] = 0; thrym.talking = false; thrym.gaze.yaw = 0; thought.show(null); }
  const storyTap = createStoryTap({ plan: SNOWBALL_CINEMATIC,
    ready: () => clock.settled && !throwing.active && !thor.busy, playing: () => throwing.active,
    start() { throwing.start(); heading = L.thor.yaw; sound('hmm'); },
    react() { if (throwing.active) loki.onTap(); else thor.onTap(); } });
  let heading = Math.PI;

  function opening(t, dt) {
    const k = smooth(span(t, S.walk)), T = thor.travel, F = loki.travel, walk = hold(t, [0, S.walk[1] - .4], .4), up = hold(t, [S.walk[1] - .2, S.turn - .4], .7);
    heading = t < S.turn ? Math.PI : turnToward(heading, L.thor.yaw, dt, 3.6);
    Object.assign(T, { weight: 1, x: L.thor.x, z: 5.6 + (L.thor.z - 5.6) * k, yaw: heading, walk, lookUp: .8 * up, beard: hold(t, S.shock, .7) });
    Object.assign(F, { weight: 1, x: 1.8 + (L.loki.x - 1.8) * k, z: 6 + (L.loki.z - 6) * k, yaw: t < S.turn + .3 ? Math.PI : turnToward(F.yaw, L.loki.yaw, dt, 3.2), walk, shrug: hold(t, [S.shock[0] + .3, S.shock[1]], .6) });
    loki.gaze.pitch = -.3 * up; thor.expression = up > .4 || t > S.turn ? 'surprised' : 'smile';
    const G = thrym.travel; G.laugh = hold(t, S.laugh, .7); G.point = hold(t, S.point, .7); G.dream = hold(t, S.dream, .7); thrym.talking = t > S.point[0] && t < S.dream[1]; thrym.gaze.pitch = .1 * up;
    thought.show(t > S.hammer[0] && t < S.hammer[1] ? 'hammer' : t > S.freya[0] && t < S.freya[1] ? 'freya' : null);
    if (clock.passed(.1)) sound('snowSteps');
    if (clock.passed(S.laugh[0])) sound('giantLaugh');
    if (clock.passed(S.point[0] + .3)) { sound('rumble'); puffs.emit(spot.set(-1.2, .3, -7), { amount: 12, spread: 1.2, speed: .7, size: .16, tint: 0xffffff }); }
    if (clock.passed(S.dream[0])) sound('dream');
    if (clock.passed(S.turn)) sound('gasp');
    if (clock.passed(S.shock[0] + .3)) sound('huh');
  }
  function snowball(e, dt) {
    const T = thor.travel, G = thrym.travel;
    heading = turnToward(heading, e > B.turn && e < B.back ? -Math.PI + .02 : L.thor.yaw, dt, 4);
    const land = smooth(span(e, [B.release - .35, B.release + .1]));
    Object.assign(T, { weight: 1, x: L.thor.x, z: L.thor.z, yaw: heading, kneel: .5 * hold(e, B.scoop, .5), windup: smooth(span(e, B.wind)) * (1 - land), cast: land * (1 - smooth(span(e, [B.release + .35, B.release + 1]))),
      laugh: hold(e, [B.back + .3, B.gust[0] - .2], .5), stretch: .8 * hold(e, B.shake, .8) });
    thor.expression = e > B.gust[0] ? 'surprised' : 'smile';
    Object.assign(loki.travel, { weight: 1, x: L.loki.x, z: L.loki.z, yaw: L.loki.yaw, shrug: hold(e, [B.coat + .4, B.shake[1]], .6) });
    G.tickle = smooth(span(e, B.tickle)) * (1 - smooth(span(e, [B.sneeze[0] - .05, B.sneeze[0] + .25]))); G.sneeze = hold(e, B.sneeze, .3);
    // The ball grows in his right hand, flies, and breaks on the giant's nose.
    thor.joint('rightWrist').updateWorldMatrix(true, false); thor.joint('rightWrist').localToWorld(hand.set(0, -.12, .03));
    thrym.nose.updateWorldMatrix(true, false); thrym.nose.localToWorld(nose.set(0, 0, .08));
    if (throwing.passed(B.release)) { from.copy(hand); sound('throw'); }
    const fly = span(e, [B.release, B.hit]);
    ball.visible = e > B.scoop[0] + .2 && fly < 1; ball.scale.setScalar(.2 * Math.max(.05, smooth(span(e, [B.scoop[0] + .2, B.wind[0] + .3]))));
    if (fly < 0) ball.position.copy(hand); else { ball.position.lerpVectors(from, nose, fly); ball.position.y += arc(fly, 1.1); }
    gust.play(span(e, B.gust), nose.toArray(), [L.thor.x, 1.2, L.thor.z + .6]);
    const wearing = smooth(span(e, [B.coat, B.coat + .4])), off = smooth(span(e, [B.burst, B.burst + .3]));
    coat.cover(wearing * (1 - off));
    if (throwing.passed(B.scoop[0] + .2)) sound('snowSteps');
    if (throwing.passed(B.hit)) { sound('snowfall'); puffs.emit(nose, { amount: 16, sphere: 1.6, size: .2, life: .8 }); }
    if (throwing.passed(B.back + .3)) sound('laugh');
    if (throwing.passed(B.tickle[0] + .3)) sound('tickle');
    if (throwing.passed(B.sneeze[0])) sound('sneeze');
    if (throwing.passed(B.shake[0])) sound('rustle');
    if (throwing.passed(B.burst)) { sound('snowfall'); for (const y of [.5, 1.2, 1.9]) puffs.emit(spot.set(L.thor.x, y, L.thor.z), { amount: 13, sphere: 1.7, size: .19, life: .9 }); }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = clock.update(step);
    if (!clock.settled) opening(t, step); else throwing.update(step);
    if (throwing.active) snowball(throwing.t, step);
    thor.update(step); loki.update(step); thrym.update(step); thought.update(step);
    for (const thing of [land, sky, puffs]) thing.update(step);
  }
  function reset() {
    for (const thing of [clock, throwing, storyTap, thor, loki, thrym, thought, land, sky]) thing.reset();
    puffs.clear(); calm(); ball.visible = false; coat.cover(0); gust.play(0); heading = Math.PI; loki.travel.yaw = Math.PI;
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return template.complete({ update, reset, music: MUSIC.giant, tapTargets: [
    { ...targetOf(thor), cinematic: storyTap.cinematic, onTap: storyTap.onTap },
    ...[loki, thrym, ...land.targets].map(targetOf),
  ].map(toTapTarget) });
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
