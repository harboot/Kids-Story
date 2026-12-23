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
import { createChicken, createTurkey } from './farm-animals.js';
import { metadata } from './metadata.js';
import { addSkyDome } from './sky.js';
import { createFarmyard, YARD, yardGround } from './yard.js';

// Scene 3: the farmyard at hot midday. Mother Duck leads her ducklings in through the
// gate in a line; the big grey one waddles last and stumbles. The farm ducks, the
// rooster and the turkey turn and laugh at him ("Look at that big ugly one!"); the
// yellow ducklings giggle too and run off to the pond. He stops and hangs his head,
// alone (his sad face close up, about 3 s); then Mother Duck comes back and spreads her
// wings round him, and he looks up at her. Teasing stays gentle: laughing and turning
// away, no pecking (user, 2026-12-20). The camera stands on one spot and turns in place.
export const YARD_STEPS = Object.freeze({
  parade: [.3, 4.4], stumble: [3, 3.7], laugh: [4.6, 6.9], puff: [5, 6.9], giggle: [5.8, 6.9], leave: [6.5, 8.7],
  alone: [7.4, 10.6], back: [8.8, 10.6], shelter: [10.6, 12.8], lookUp: [11.3, 12.8], settle: 13,
});
const S = YARD_STEPS;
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
const G = L.grey;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const turnPart = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const returning = createPathMover([L.mother.end, [.3, 0, .45], [-1.5, 0, 1.1], L.mother.comfort]);

// The camera orbits freely through 360° around the main character.
export const YARD_POSE = heroPose([G[0], .75, G[2]], [1.4, 1.55, 4.8], { distance: 4.5, height: 1, orbitGround: yardGround });
const GREY_TO_LAUGHERS = yawTo(G, [-2.4, 0, -.8]);
const GREY_TO_CAMERA = turnPart(yawTo(G, YARD_POSE.position), yawTo(G, L.mother.comfort), .2);
const MOTHER_TO_GREY = turnPart(yawTo(L.mother.comfort, G), yawTo(L.mother.comfort, YARD_POSE.position), .5);
export const YARD_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // Mother Duck leads the line in through the gate.
    { t: 0, look: [-6.2, .8, 4.6], angle: 1, distance: 4, height: .6 },
    { t: 1.8, look: [-3.6, .7, 2.9], angle: .8, distance: 3.6, height: .7 },
    // The grey duckling, last in line, stumbles: from ahead of him, so his face shows.
    { t: 3.1, look: [-1.4, .6, 2.1], angle: 1.25, distance: 2.8, height: .7 },
    // The farm ducks, rooster and turkey laugh at him: from beside him (out of the frame),
    // so their faces turn toward the camera.
    { t: 5, look: [-2.6, .9, -.6], angle: 1.35, distance: 3.5, height: .55 },
    // The yellow ducklings giggle and run off to the pond.
    { t: 6.7, look: [1.4, .6, .4], angle: .5, distance: 3.8, height: .8 },
    // He hangs his head, alone: his face.
    { t: 8.5, look: [G[0], .8, G[2]], angle: .4, distance: 2.1, height: .45 },
    { t: 9.9, look: [G[0], .85, G[2]], angle: .15, distance: 2, height: .45 },
    // Mother Duck spreads her wings round him.
    { t: 11.5, look: [-1.2, .9, 1.8], angle: .45, distance: 3, height: .55 },
  ],
});
// The grey duckling's story tap: his sad face, then Mother Duck's wings round him again.
export const COMFORT_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [-1.2, .9, 1.8], angle: .3, distance: 2.4, height: .45 },
    { t: 3.8, look: [-1.2, .9, 1.8], angle: .4, distance: 2.5, height: .5 },
  ],
});
export const yardSceneGround = yardGround;

export function createYardScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'yard'),
    renderScene: scene, ...YARD_POSE, intro: YARD_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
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
  // A piglet in its pen, a bucket of water by the hay and the sunflowers' heads.
  const piglet = addGroup(THREE, scene, 'Piglet', YARD.pen.x - .4, 0, YARD.pen.z + .3, -.8);
  const pink = matte(0xf2b4b0);
  const pigBody = addGroup(THREE, piglet, 'Piglet body', 0, .55, 0);
  mesh(round, pink, 0, 0, 0, .45, .4, .6, pigBody);
  mesh(round, pink, 0, .1, .55, .32, .3, .3, pigBody);
  mesh(new THREE.CylinderGeometry(.13, .13, .1, 8), matte(0xe8908c), 0, .05, .85, 1, 1, 1, pigBody).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) {
    mesh(kit.facet, pink, side * .2, .4, .5, .08, .12, .05, pigBody).rotation.z = side * -.4;
    mesh(round, matte(0x1d1b22), side * .14, .2, .8, .035, .04, .02, pigBody);
  }
  for (const [x, z] of [[-.25, .35], [.25, .35], [-.25, -.35], [.25, -.35]]) mesh(box, pink, x, .15, z, .12, .3, .12, piglet);
  const bucket = addGroup(THREE, scene, 'Bucket', YARD.bucket.x, 0, YARD.bucket.z);
  mesh(new THREE.CylinderGeometry(.32, .26, .55, 10), matte(0x8a9aa8), 0, .28, 0, 1, 1, 1, bucket);
  const water = mesh(new THREE.CylinderGeometry(.3, .3, .02, 10), matte(0x6cb2c4), 0, .5, 0, 1, 1, 1, bucket);
  water.name = 'Bucket water';
  const drops = [0, 1, 2, 3, 4].map(() => { const drop = mesh(round, matte(0xbfe6f0), 0, 0, 0, .05, .06, .05, bucket); drop.name = 'Water drop'; return drop; });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !grey.busy && !mother.busy });
  const comfortAgain = createActionClock(COMFORT_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: COMFORT_REPLAY,
    ready: () => clock.settled && !comfortAgain.active,
    playing: () => comfortAgain.active,
    start() { comfortAgain.start(); sound('sad'); },
    react() { grey.onTap(); },
  });
  const splash = createActionClock(2.2), cackle = createActionClock(2.3), roll = createActionClock(2.4), slosh = createActionClock(2);
  let motherHeading = start.yaw, greyHeading = start.yaw, idle = 0;
  const chickHeadings = chicks.map(() => start.yaw);
  const stopped = chicks.map((_, i) => line.at(line.length - GAP * (i + 1)).position);

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), again = comfortAgain.update(dt), settled = clock.settled;
    const at = step => settled || t >= step;
    if (!reducedMotion()) {
      if (clock.passed(S.parade[0])) sound('quack');
      if (clock.passed(S.stumble[0] + .2)) sound('stumble');
      if (clock.passed(S.laugh[0])) sound('laugh');
      if (clock.passed(S.puff[0] + .3)) sound('gobble');
      if (clock.passed(S.laugh[0] + 1.2)) sound('crow');
      if (clock.passed(S.giggle[0])) sound('giggle');
      if (clock.passed(S.alone[0] + .6)) sound('sad');
      if (clock.passed(S.shelter[0])) sound('comfort');
    }
    const parade = settled ? 1 : smooth(span(t, S.parade));
    const s = parade * line.length;
    const marching = settled ? 0 : hold(t, [S.parade[0], S.parade[1] - .1], .3);

    // Mother Duck leads the line to the pond's edge, looks back, then comes back to him.
    let spot, facing;
    if (settled || t >= S.back[1]) { spot = L.mother.comfort; facing = MOTHER_TO_GREY; }
    else if (t >= S.back[0]) { const p = returning.progress(smooth(span(t, S.back))); spot = p.position; facing = p.yaw; }
    else { const p = line.at(s); spot = p.position; facing = t > S.parade[1] ? yawTo(spot, G) : p.yaw; }
    mother.object.position.set(spot[0], 0, spot[2]);
    motherHeading = settled ? MOTHER_TO_GREY : turnToward(motherHeading, facing, dt, 3.4);
    mother.object.rotation.y = motherHeading;
    const replayShelter = again < 0 ? 0 : hold(again, [2.4, 4.6], .5);
    const shelter = Math.max(settled ? .45 : hold(t, [S.shelter[0], S.settle + 1], .6), replayShelter);
    mother.pose(dt, {
      walk: Math.max(marching, settled ? 0 : hold(t, [S.back[0], S.back[1] - .1], .3)),
      spread: shelter, bow: .4 * shelter, look: settled ? 0 : .35 * hold(t, [S.parade[1], S.back[0]], .5),
      quack: settled ? 0 : hold(t, [S.parade[0], S.parade[0] + .5], .15) + hold(t, [S.shelter[0], S.shelter[0] + .8], .2),
      expression: at(S.laugh[0]) && !at(S.shelter[0]) ? 'surprised' : 'happy',
    });

    // The yellow ducklings follow her, laugh, and run off into the pond to swim.
    chicks.forEach((chick, i) => {
      const own = lineAt(s - GAP * (i + 1));
      const go = settled ? 1 : smooth(span(t, [S.leave[0] + i * .2, S.leave[1] - .4 + i * .1]));
      const [px, pz] = L.swim[i], from = stopped[i];
      const x = go > 0 ? from[0] + (px - from[0]) * go : own.position[0];
      const z = go > 0 ? from[2] + (pz - from[2]) * go : own.position[2];
      const wet = go > .75 ? smooth((go - .75) / .25) : 0;
      chick.object.position.set(x, .012 * wet, z);
      const want = settled ? .6 + i * .5 + .3 * Math.sin(idle * .3 + i) : go > .01 && go < .99 ? Math.atan2(px - from[0], pz - from[2]) : at(S.laugh[0]) && go < .01 ? yawTo([x, 0, z], G) : own.yaw;
      chickHeadings[i] = turnToward(chickHeadings[i], want, dt, 4);
      chick.object.rotation.y = chickHeadings[i];
      const giggling = settled ? 0 : hold(t, [S.giggle[0] + i * .1, S.giggle[1] + .3], .3);
      chick.pose(dt, {
        walk: Math.max(marching, settled ? 0 : hold(t, [S.leave[0] + i * .2, S.leave[1] - .5], .25)) * (1 - wet), swim: wet,
        hop: giggling * Math.abs(Math.sin((t - S.giggle[0]) * 6 + i)), quack: giggling, tilt: .3 * giggling * (i % 2 ? 1 : -1),
        expression: 'happy',
      });
    });

    // The grey duckling waddles last, stumbles, stops when they laugh, and hangs his head.
    const gp = lineAt(s - LAST);
    grey.object.position.set(gp.position[0], 0, gp.position[2]);
    const gFacing = settled || t > S.alone[0] ? GREY_TO_CAMERA : at(S.laugh[0]) ? GREY_TO_LAUGHERS : gp.yaw;
    greyHeading = settled ? GREY_TO_CAMERA : turnToward(greyHeading, gFacing, dt, 3.2);
    grey.object.rotation.y = greyHeading;
    const tripping = settled ? 0 : hold(t, S.stumble, .25);
    const replaySad = again < 0 ? 0 : hold(again, [.5, 2.6], .5);
    const sad = Math.max(settled ? 0 : hold(t, [S.alone[0], S.lookUp[0]], .6), replaySad);
    const looking = Math.max(settled ? .5 : hold(t, [S.lookUp[0], S.settle + 1], .6), again < 0 ? 0 : hold(again, [2.8, 4.6], .5));
    grey.pose(dt, {
      walk: marching * (1 - tripping), bow: Math.max(.65 * sad, .8 * tripping), peck: .4 * tripping, flap: .8 * tripping,
      look: settled ? 0 : .4 * hold(t, [S.laugh[0] + .2, S.alone[0]], .4) * Math.sin((t - S.laugh[0]) * 1.6),
      lookUp: .55 * looking, tilt: -.25 * looking,
      expression: looking > .4 ? 'happy' : sad > .3 || at(S.laugh[0] + .5) ? 'sad' : at(S.laugh[0]) ? 'surprised' : 'happy',
    });

    // The farm ducks, rooster and turkey turn and laugh at him.
    const laughing = settled ? 0 : hold(t, S.laugh, .4);
    const c = cackle.update(dt), cK = c < 0 ? 0 : hold(c, [0, 1.9], .4);
    ducks.forEach((duck, i) => duck.pose(dt, { quack: Math.max(laughing, cK), tilt: (i ? 1 : -1) * .3 * Math.max(laughing, cK) * Math.sin(idle * 5 + i), proud: .4 * laughing, expression: 'happy' }));
    rooster.pose(dt, { laugh: laughing, crow: settled ? 0 : hold(t, [S.laugh[0] + 1.1, S.laugh[0] + 2], .25), proud: .4 });
    turkey.pose(dt, { puff: settled ? 0 : hold(t, S.puff, .4), laugh: laughing });

    // Props: the ducklings splash in the pond, the piglet rolls over, the bucket sloshes.
    const sp = splash.update(dt);
    if (sp >= 0) chicks.forEach((chick, i) => { chick.model.position.y += chick.scale * .2 * hold(sp, [0, 1.8], .3) * Math.abs(Math.sin(sp * 4 + i)); });
    const r = roll.update(dt), rK = r < 0 ? 0 : hold(r, [0, 2], .5);
    pigBody.rotation.z = 1.2 * rK * Math.sin(Math.PI * Math.min(1, Math.max(0, r / 2)));
    pigBody.position.y = .55 + .05 * Math.sin(idle * 2);
    const b = slosh.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.6], .3);
    water.position.y = .5 + .03 * bK * Math.sin(b * 12);
    drops.forEach((drop, i) => {
      const k = b < 0 ? -1 : (b * 1.4 + i * .12) % 1;
      drop.visible = k >= 0 && bK > .05;
      drop.position.set(Math.cos(i * 1.3) * .5 * k, .55 + .7 * Math.sin(Math.PI * k), Math.sin(i * 1.3) * .5 * k);
    });
  }

  function reset() {
    idle = 0;
    motherHeading = greyHeading = start.yaw;
    chickHeadings.fill(start.yaw);
    for (const action of [clock, comfortAgain, storyTap, splash, cackle, roll, slosh]) action.reset();
    for (const actor of [mother, grey, ...chicks, ...ducks, rooster, turkey]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music: MUSIC.yard,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...mother, id: 'mother-duck' },
      { id: 'yellow-ducklings', object: brood, hit: chicks[0].hit, onTap() { splash.start(); sound('splash'); chicks.forEach(chick => chick.react()); } },
      { id: 'farm-ducks', object: flock, hit: ducks[0].hit, onTap() { cackle.start(); sound('laugh'); ducks.forEach(duck => duck.react()); } },
      { ...rooster, id: 'rooster' },
      { ...turkey, id: 'turkey' },
      prop('piglet', piglet, .9, .5, roll, 'oink'),
      prop('bucket', bucket, .6, .3, slosh, 'slosh'),
    ].map(toTapTarget),
  });
}
