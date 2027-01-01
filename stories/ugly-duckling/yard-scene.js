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
import { createPig } from './farm-animals.js';
import { createChicken, createTurkey } from './poultry.js';
import { restless } from './idle.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';
import { between } from '../../core/story-watch.js';
import { createSplash } from './water-effects.js';
import { createYardFilm, YARD_FILM, YARD_STEPS as S } from './yard-watch.js';
import { createFarmyard, YARD, yardGround } from './yard.js';

// The farmyard actors share the same layout in Play and Watch.
const line = createPathMover([[-7.6, 0, 5.6], [-5, 0, 3.6], [-2.6, 0, 2.4], [0, 0, 1.4], [2.2, 0, .2], [3.2, 0, -.7]]);
const GAP = .85, LAST = 5 * GAP + .4;
// The line walks on along the path; before the gate it waits in a queue behind its start.
const BEHIND = (() => { const a = line.at(0).position, b = line.at(.5).position, d = Math.hypot(b[0] - a[0], b[2] - a[2]); return [(b[0] - a[0]) / d, (b[2] - a[2]) / d]; })();
const lineAt = s => {
  if (s >= 0) return line.at(s);
  const start = line.at(0);
  return { position: [start.position[0] + BEHIND[0] * s, 0, start.position[2] + BEHIND[1] * s], yaw: start.yaw };
};
export const YARD_LAYOUT = Object.freeze({
  grey: line.at(line.length - LAST).position,
  // She comes back round behind him and stands at his left (screen left in the final shot).
  mother: { end: line.at(line.length).position, comfort: [-2.25, 0, 2.55] },
  swim: [[3.9, -2.2], [4.7, -1.6], [5.5, -2.5], [4.5, -3.3]],
  ducks: [[-2.7, -.5], [-1.5, -1.5]],
  rooster: [-3.3, -1.9], turkey: [-3.9, .7],
});
const L = YARD_LAYOUT;
const G = L.grey, { trip: TRIP, love: LOVE } = YARD_FILM;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const turnPart = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const returning = createPathMover([L.mother.end, [.3, 0, .45], [-1.5, 0, 1.1], L.mother.comfort]);

// The camera orbits freely through 360° around the main character.
export const YARD_POSE = heroPose([G[0], .75, G[2]], [1.4, 1.55, 4.8], { distance: 4.5, height: 1, orbitGround: yardGround });
const GREY_TO_LAUGHERS = yawTo(G, [-2.4, 0, -.8]);
const GREY_TO_CAMERA = turnPart(yawTo(G, YARD_POSE.position), yawTo(G, L.mother.comfort), .2);
const MOTHER_TO_GREY = turnPart(yawTo(L.mother.comfort, G), yawTo(L.mother.comfort, YARD_POSE.position), .5);
// The grey duckling's story tap: his sad face, then Mother Duck's wings round him again.
export const COMFORT_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [-1.2, .9, 1.8], angle: .3, distance: 2.4, height: .45 },
    { t: 3.8, look: [-1.2, .9, 1.8], angle: .4, distance: 2.5, height: .5 },
  ],
});
// Close-ups of what is small or across the yard (core/close-ups.js).
const near = plan => closeUpPlan({ from: YARD_POSE, arrive: 1.3, ...plan });
export const YARD_CLOSE_UPS = Object.freeze({
  'yellow-ducklings': near({ look: [4.5, .45, -2.45], angle: -1.1, distance: 3.3, height: 1.7, stay: 2.6, lift: .5 }),
  piglet: near({ look: [7.6, .6, -6.9], angle: -1.35, distance: 2.7, height: 1.5, arrive: 1.5, lift: 1.9 }),
  bucket: near({ look: [2.4, .5, 3.4], angle: .5, distance: 1.9, height: .95 }),
});
export const yardSceneGround = yardGround;

export function createYardScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'yard'),
    renderScene: scene, ...YARD_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xcfe8f6, fog: [28, 82], fogColor: 0xe6f0f0,
    hemisphere: [0xfffaea, 0x8a9a5a, 2],
    sun: { color: 0xfff4d8, intensity: 2.1, position: [3, 14, 5] },
  });
  // A hot midday: deep blue overhead and the sun high in the south.
  addSkyDome(THREE, scene, { top: 0x4f98e0, horizon: 0xe6f2f4, below: 0xe6f0f0,
    sun: { direction: [.2, .8, .55], color: 0xfffdf0, glow: 0xfff2c0, size: 4 } });
  const sound = createStorySound(audio);
  const set = createFarmyard(THREE, scene, kit);

  const start = line.at(0);
  const mother = createBird(THREE, scene, kit, 'mother', start.position[0], start.position[2], start.yaw, sound);
  const brood = addGroup(THREE, scene, 'Yellow ducklings');
  const chicks = [0, 1, 2, 3].map(() => createBird(THREE, scene, kit, 'chick', start.position[0], start.position[2], start.yaw, sound, { tapSound: 'peep', parent: brood }));
  const grey = createBird(THREE, scene, kit, 'ugly', start.position[0], start.position[2], start.yaw, sound, { tapSound: 'cheep' });
  const flock = addGroup(THREE, scene, 'Farm ducks');
  const ducks = L.ducks.map(([x, z]) => createBird(THREE, scene, kit, 'farm', x, z, yawTo([x, 0, z], G), sound, { parent: flock }));
  const rooster = createChicken(THREE, scene, kit, L.rooster[0], L.rooster[1], yawTo([L.rooster[0], 0, L.rooster[1]], G), sound);
  const turkey = createTurkey(THREE, scene, kit, L.turkey[0], L.turkey[1], yawTo([L.turkey[0], 0, L.turkey[1]], G), sound);
  // A piglet in its pen, and a bucket of water by the hay: staves, two hoops and a handle.
  const piglet = createPig(THREE, scene, kit, YARD.pen.x - .4, YARD.pen.z + .3, -.8);
  const bucket = addGroup(THREE, scene, 'Bucket', YARD.bucket.x, 0, YARD.bucket.z);
  const pail = new THREE.CylinderGeometry(.33, .26, .55, 12, 1, true), hoop = new THREE.TorusGeometry(1, .05, 4, 16), stave = matte(0xa87c50).clone();
  stave.side = THREE.DoubleSide;
  mesh(pail, stave, 0, .28, 0, 1, 1, 1, bucket);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(box, matte([0x9a6e46, 0xb08658][i % 2]), Math.sin(a) * .297, .28, Math.cos(a) * .297, .15, .55, .025, bucket).rotation.set(.125, a, 0, 'YXZ'); }
  for (const [y, size] of [[.14, .285], [.43, .322]]) mesh(hoop, matte(0x6c7478), 0, y, 0, size, size, .6, bucket).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(.32, .014, 4, 14, Math.PI), matte(0x6c7478), 0, .5, 0, 1, 1, 1, bucket).rotation.x = .9;
  const water = mesh(new THREE.CylinderGeometry(.3, .3, .02, 12), matte(0x6cb2c4), 0, .46, 0, 1, 1, 1, bucket);
  water.name = 'Bucket water';
  const drops = [0, 1, 2, 3, 4, 5, 6].map(() => { const drop = mesh(round, matte(0xbfe6f0), 0, 0, 0, .05, .06, .05, bucket); drop.name = 'Water drop'; return drop; });
  // Two brown hens that scratch about by the hen house, and the splashes of the yellow ducklings.
  const hens = [[-6.9, -1.5, 1.2], [-5.9, -2.3, 2.5], [6.6, 6.2, -2.4]].map(([x, z, yaw]) => ({ hen: createChicken(THREE, scene, kit, x, z, yaw, sound, { hen: true, name: 'Yard hen', size: .85 }), x, z, yaw }));
  const plops = L.swim.map(() => createSplash(THREE, kit, scene, { size: .5, drops: 6, y: .04 }));

  const closeUps = createCloseUps();
  const comfortAgain = createActionClock(COMFORT_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: COMFORT_REPLAY,
    ready: () => !film.playing && !comfortAgain.active && !closeUps.active,
    playing: () => comfortAgain.active,
    start() { comfortAgain.start(); closeUps.block(COMFORT_REPLAY.duration); sound('sad'); },
    react() { grey.onTap(); },
  });
  const splash = createActionClock(2.2), cackle = createActionClock(2.3), roll = createActionClock(2.4), slosh = createActionClock(2);
  let shadows = null, motherHeading = start.yaw, greyHeading = start.yaw, idle = 0, time = 0;
  const chickHeadings = chicks.map(() => start.yaw);
  const stopped = chicks.map((_, i) => line.at(line.length - GAP * (i + 1)).position);
  const film = createYardFilm({ layout: L, setTime(t) { time = t; }, resetPose, sound });

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    set.air.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time, again = comfortAgain.update(dt);
    const at = step => settled || t >= step, act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge)), easy = (seed, options) => (settled ? restless(idle, seed, options) : {});
    const parade = settled ? 1 : smooth(span(t, S.parade));
    const s = parade * line.length;
    const marching = settled ? 0 : between(t, S.parade[0], S.parade[1], 1.4);

    // Mother Duck leads the line to the pond's edge, looks back, then comes back to him.
    let spot, facing;
    if (settled || t >= S.back[1]) { spot = L.mother.comfort; facing = MOTHER_TO_GREY; }
    else if (t >= S.back[0]) { const p = returning.progress(smooth(span(t, S.back))); spot = p.position; facing = p.yaw; }
    else { const p = line.at(s); spot = p.position; facing = t > S.parade[1] ? yawTo(spot, G) : p.yaw; }
    mother.object.position.set(spot[0], 0, spot[2]);
    motherHeading = settled ? MOTHER_TO_GREY : turnToward(motherHeading, facing, dt, 3.4);
    mother.object.rotation.y = motherHeading;
    const replayShelter = again < 0 ? 0 : hold(again, [2.4, 4.6], .5);
    const shelter = Math.max(settled ? .45 : hold(t, [S.shelter[0], S.settle + 1], .9), replayShelter), her = easy(1, { peck: 0 });
    mother.pose(dt, {
      walk: Math.max(marching, settled ? 0 : between(t, S.back[0], S.back[1], 1)), pace: marching > 0 ? 1 : 1.1,
      spread: shelter * (.9 + .1 * Math.sin(idle * 1.4)), bow: .4 * shelter + .2 * act([S.shelter[0] + 6, S.shelter[0] + 9], .8), look: settled ? her.look * .6 : .35 * act([S.parade[1], S.back[0]], .7) - .4 * act([S.greet[0], S.greet[1]], .8),
      tilt: settled ? her.tilt : .35 * act([S.shelter[0] + 2, S.shelter[0] + 5], .8), shake: settled ? her.shake : 0, wave: .7 * act([S.greet[0] + 2, S.greet[0] + 4.4], .7),
      quack: act([S.parade[0], S.parade[0] + .8], .15) + act([S.greet[0] + 2.2, S.greet[0] + 3], .15) + act([S.shelter[0], S.shelter[0] + .8], .2) + .8 * act([LOVE, LOVE + 2.2], .3),
      expression: at(S.laugh[0]) && !at(S.back[0] + 1) ? 'surprised' : 'happy',
    });

    // The yellow ducklings follow her, laugh, and run off into the pond to swim.
    chicks.forEach((chick, i) => {
      const own = lineAt(s - GAP * (i + 1));
      const go = settled ? 1 : smooth(span(t, [S.leave[0] + i * .35, S.leave[1] - 1.2 + i * .3]));
      const [px, pz] = L.swim[i], from = stopped[i];
      const x = go > 0 ? from[0] + (px - from[0]) * go : own.position[0];
      const z = go > 0 ? from[2] + (pz - from[2]) * go : own.position[2];
      const wet = go > .75 ? smooth((go - .75) / .25) : 0;
      chick.object.position.set(x, .012 * wet, z);
      const want = settled ? .6 + i * .5 + .3 * Math.sin(idle * .3 + i) : go > .01 && go < .99 ? Math.atan2(px - from[0], pz - from[2]) : at(S.laugh[0]) && go < .01 ? yawTo([x, 0, z], G) : own.yaw;
      chickHeadings[i] = turnToward(chickHeadings[i], want, dt, 4);
      chick.object.rotation.y = chickHeadings[i];
      const giggling = act([S.giggle[0] + i * .12, S.giggle[1] - .3], .4), away = settled ? 0 : between(t, S.leave[0] + i * .35, S.leave[1] - 1.2 + i * .3, .75);
      const play = settled ? 0 : hold(t, [S.play[0] + i * .25, S.play[1]], .5), mine = easy(i + 2, { peck: .5 }), bounce = Math.abs(Math.sin((t - S.giggle[0]) * 5 + i));
      chick.pose(dt, {
        walk: Math.max(marching, away) * (1 - wet), swim: wet, pace: 1 + .25 * away,
        hop: giggling * bounce, quack: Math.max(giggling * .8, play * (.5 + .5 * Math.sin(t * 2 + i * 1.7))), tilt: settled ? mine.tilt : .3 * giggling * (i % 2 ? 1 : -1),
        look: settled ? mine.look : .35 * act(S.greet, .6) * Math.sin(t * 1.3 + i), peck: settled ? mine.peck : .5 * play * Math.max(0, Math.sin(t * 1.5 + i * 2)),
        flap: Math.max(.55 * play * Math.max(0, Math.sin(t * 1.5 + i * 2 + 2.6)), .5 * away * (1 - wet) * (i % 2)), shake: mine.shake ?? 0, expression: 'happy',
      });
      const into = S.leave[0] + i * .35 + (S.leave[1] - 1.2 - S.leave[0] - .05 * i) * .69, taps = splash.t;
      plops[i].show(settled ? (taps >= 0 ? span(taps, [.1 + i * .22, .95 + i * .22]) : 1) : t < S.play[0] ? span(t, [into, into + .9]) : span((t + i * .8) % 3.1, [.4, 1.3]) * (t < S.play[1] ? 1 : 0), x, z);
    });

    // The grey duckling waddles last, stumbles, stops when they laugh, and hangs his head.
    const gp = lineAt(s - LAST);
    grey.object.position.set(gp.position[0], 0, gp.position[2]);
    const gFacing = settled || t > S.leave[1] ? GREY_TO_CAMERA : at(S.leave[0]) ? yawTo(G, [4, 0, -1.6]) : at(S.laugh[0]) ? GREY_TO_LAUGHERS : gp.yaw;
    greyHeading = settled ? GREY_TO_CAMERA : turnToward(greyHeading, gFacing, dt, 3.2);
    grey.object.rotation.y = greyHeading;
    const tripping = settled ? 0 : hold(t, S.stumble, .25);
    const replaySad = again < 0 ? 0 : hold(again, [.5, 2.6], .5);
    const sad = Math.max(settled ? 0 : .5 * hold(t, [S.laugh[0] + 1.6, S.leave[0]], .8), act([S.leave[1], S.lookUp[0]], .8), replaySad);
    const looking = Math.max(settled ? .5 : hold(t, [S.lookUp[0], S.settle + 1], .9), again < 0 ? 0 : hold(again, [2.8, 4.6], .5));
    const feet = act(S.feet, .7), shock = act([S.laugh[0] + .2, S.laugh[0] + 1.6], .3), mine = easy(0, { peck: 0, strength: .7 });
    grey.pose(dt, {
      walk: marching * (1 - tripping), pace: .85, peck: .45 * tripping, flap: .9 * tripping + .35 * shock, lean: .7 * tripping,
      bow: Math.max(.72 * sad, .5 * tripping), sit: .55 * act(S.sink, 1.1),
      // He looks at his own big feet, first one, then the other; then he sinks down. Mother Duck lifts his chin.
      look: settled ? mine.look : .5 * feet * Math.sin((t - S.feet[0]) * 1.7) + .4 * act([S.laugh[0] + .6, S.leave[0]], .6) * Math.sin((t - S.laugh[0]) * 1.2) + .3 * act([S.greet[0], S.greet[1]], .8) * Math.sin(t),
      shake: settled ? mine.shake : act([S.stumble[1] + .5, S.stumble[1] + 1.3], .25) + .45 * act([S.feet[1] - .6, S.feet[1] + .4], .4), tilt: -.28 * looking + (settled ? mine.tilt * .6 : .15 * feet * Math.sin((t - S.feet[0]) * 1.7)),
      lookUp: .55 * looking, quack: act([S.stumble[1] + .8, S.stumble[1] + 1.4], .15) + .6 * act([S.lookUp[0] + 5, S.lookUp[0] + 5.8], .15), huddle: .35 * shock + .4 * act(S.sink, 1) + (settled ? .2 : .25 * hold(t, [S.shelter[0] + 1, S.settle + 1], .8)),
      expression: looking > .6 ? 'happy' : shock > .3 || tripping > .3 ? 'surprised' : sad > .2 ? 'sad' : 'happy', closed: act([S.shelter[0] + 9.5, S.shelter[0] + 11.6], .15) > .5,
    });

    // The farm ducks, rooster and turkey turn and laugh at him.
    const laughing = settled ? 0 : between(t, S.laugh[0], S.laugh[1], 1) * (.5 + .5 * Math.sin(t * 2.05) ** 2);
    const c = cackle.update(dt), cK = c < 0 ? 0 : hold(c, [0, 1.9], .4), greet = act(S.greet, .7), curious = act([TRIP, S.laugh[0]], .7);
    ducks.forEach((duck, i) => {
      const own = easy(i + 6);
      duck.pose(dt, { quack: Math.max(laughing, cK, .7 * act([S.greet[0] + 3 + i, S.greet[0] + 4 + i], .2)), tilt: settled ? own.tilt + (i ? 1 : -1) * .3 * cK * Math.sin(idle * 5 + i) : (i ? 1 : -1) * .3 * (laughing * Math.sin(idle * 4 + i) + curious),
        proud: .4 * laughing, wave: .8 * act([S.greet[0] + 2.6 + i * .5, S.greet[0] + 5.2 + i * .5], .7), look: settled ? own.look : .3 * greet * Math.sin(t * 1.1 + i), peck: own.peck ?? 0, shake: own.shake ?? 0,
        hop: .5 * laughing * Math.abs(Math.sin(t * 4.5 + i)), flap: .3 * laughing * i, expression: curious > .5 ? 'surprised' : 'happy' });
    });
    const his = easy(9), pecking = easy(10);
    rooster.pose(dt, { laugh: laughing, crow: act(S.crow, .35), proud: .4 + .3 * greet, look: settled ? his.look : .5 * curious, peck: his.peck ?? 0, tilt: settled ? his.tilt : .3 * curious, flap: .6 * act([S.crow[0] - .3, S.crow[0] + .5], .3) });
    turkey.pose(dt, { puff: settled ? .25 + .25 * Math.sin(idle * .5) : Math.max(act(S.puff, .6), .7 * act([S.greet[0] + 3, S.greet[1]], .8)), laugh: laughing, look: settled ? pecking.look : .4 * curious + .3 * greet * Math.sin(t * .9), tilt: .35 * curious });
    hens.forEach(({ hen, x, z, yaw }, i) => {
      // They peck, take a few steps in a small round, and look up.
      const k = (idle * .22 + i * .37) % 1, stroll = hold(k, [.55, .85], .07), a = yaw + .9 * Math.sin(idle * .22 * Math.PI * 2 + i * 2.3);
      hen.object.position.set(x + .25 * Math.sin(a), 0, z + .25 * Math.cos(a));
      hen.object.rotation.y = a;
      hen.pose(dt, { walk: .6 * stroll, peck: hold(k, [.04, .36], .11) * (.82 + .18 * Math.sin(idle * 6 + i)), look: .6 * hold(k, [.42, .5], .06) * (i % 2 ? 1 : -1) });
    });

    // Props: the ducklings splash in the pond, the piglet rolls over, the bucket sloshes.
    const sp = splash.update(dt);
    if (sp >= 0) chicks.forEach((chick, i) => { chick.model.position.y += chick.scale * .2 * hold(sp, [0, 1.8], .3) * Math.abs(Math.sin(sp * 4 + i)); });
    const r = roll.update(dt), rK = r < 0 ? 0 : hold(r, [.1, 1.7], .5);
    piglet.pose(dt, { roll: rK, sniff: r < 0 ? .5 + .5 * Math.sin(idle * .7) : 0, glad: r < 0 ? 0 : hold(r, [1.9, 2.1], .25) });
    const b = slosh.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.6], .3);
    water.position.y = .46 + .03 * bK * Math.sin(b * 12);
    drops.forEach((drop, i) => {
      const k = b < 0 ? -1 : (b * 1.4 + i * .12) % 1;
      drop.visible = k >= 0 && bK > .05;
      drop.position.set(Math.cos(i * 1.3) * .5 * k, .55 + .7 * Math.sin(Math.PI * k), Math.sin(i * 1.3) * .5 * k);
    });
    bucket.rotation.z = .07 * bK * Math.sin(b * 9);
    shadows?.update(dt);
  }

  function resetPose() {
    idle = time = 0;
    motherHeading = greyHeading = start.yaw;
    chickHeadings.fill(start.yaw);
    for (const action of [comfortAgain, storyTap, splash, cackle, roll, slosh, closeUps, set.air, piglet]) action.reset();
    shadows?.reset();
    for (const actor of [mother, grey, ...chicks, ...ducks, rooster, turkey, ...hens.map(({ hen }) => hen)]) actor.reset();
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [-.5, 0], half: 8.5, keep: node => !/drop|Swallow|grain|pebbles/.test(node.name) });
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    ...closeUps.target(YARD_CLOSE_UPS[id], () => { if (!action.active) action.start(); sound(cue); }) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.yard,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...mother, id: 'mother-duck' },
      { id: 'yellow-ducklings', object: brood, hit: chicks[0].hit,
        ...closeUps.target(YARD_CLOSE_UPS['yellow-ducklings'], () => { if (!splash.active) splash.start(); sound('splash'); chicks.forEach(chick => chick.react()); }) },
      { id: 'farm-ducks', object: flock, hit: ducks[0].hit, onTap() { cackle.start(); sound('laugh'); ducks.forEach(duck => duck.react()); } },
      { ...rooster, id: 'rooster' },
      { ...turkey, id: 'turkey' },
      prop('piglet', piglet.object, .9, .5, roll, 'oink'),
      prop('bucket', bucket, .6, .3, slosh, 'slosh'),
    ].map(toTapTarget),
  }), { watch: film });
}
