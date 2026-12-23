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
import { aimKey, createSplinePath, heroPose } from './camera-track.js';
import { metadata } from './metadata.js';
import { createDragonfly, createFrog, createLilies } from './moat-life.js';
import { createMoatBank, MOAT, moatEdge, moatGround } from './moat.js';
import { addSkyDome } from './sky.js';
import { createRipples, createSplash, createWake } from './water-effects.js';

// Scene 2: the first swim, later the same summer day at the nest's moat. Mother Duck leads
// her line down the path into the water; the yellow ducklings plop in after her one by one.
// The grey one stops at the edge, looks, then jumps: the biggest splash of all. He bobs up,
// beams, and glides in one long, smooth sweep round his whole family, faster and further
// than any of them (the main moment, about 4 s), while they stare and Mother Duck opens her
// wings, proud. It shows from the start that he is good at something. The camera follows
// him from the gap in the reeds; afterwards it orbits round him.
export const SWIM_STEPS = Object.freeze({
  lead: [.2, 3.6], hops: [2.2, 2.85, 3.5, 4.15], follow: [1.6, 5], doubt: [4.9, 5.8],
  jump: [5.7, 6.4], bob: [6.4, 7.2], glide: [7, 11], cheer: [10.8, 12.7], settle: 13.2,
});
const S = SWIM_STEPS;
const HOP = .6, PADDLE = 1.7; // a yellow duckling's hop into the water, and its swim to its place
export const SWIM_LAYOUT = Object.freeze({
  // The line waits on the grass south of the nest and walks to the water's edge.
  line: [[1.6, 0, 3.3], [-.7, 0, 2], [-2.2, 0, .9], [-3.1, 0, .1]],
  mother: [-7, 0, .2],
  // The first in swims furthest; the first two go round behind the others' places.
  chicks: [[-7.75, .95], [-7.1, 1.55], [-5.95, .1], [-5.6, .95]],
  via: [[-6, 1.15], [-5.8, 1.2], null, null],
  land: [-4.5, .1],
  jump: [-5, 0, -.05],
  glide: [[-5, 0, -.05], [-6.3, 0, -1.05], [-7.9, 0, -.95], [-8.55, 0, .6], [-8.1, 0, 2.1], [-7, 0, 2.8], [-5.9, 0, 2]],
  lilies: { x: -7.4, z: 4.6 },
  dragonfly: { x: -4.9, z: -1 },
});
const L = SWIM_LAYOUT;
const WATER = MOAT.water.y + .012; // the water's surface
const line = createPathMover(L.line), EDGE = L.line.at(-1);
const START = { mother: 3.95, chicks: [2.9, 2.25, 1.6, .95], grey: 0 }, GREY_STOP = line.length - .3;
const leading = createPathMover([...L.line, [-4.2, 0, .05], [-5.6, 0, -.4], L.mother]); // Mother Duck's way, on into the water
const gliding = createSplinePath(L.glide);
const paddling = L.chicks.map((to, i) => createSplinePath([L.land, L.via[i], to].filter(Boolean).map(([x, z]) => [x, 0, z])));
const SPOT = L.glide.at(-1);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
// Each yellow duckling's place as an angle and distance from Mother Duck: a tap sends them round her in a line.
const ROUND = L.chicks.map(([x, z]) => ({ a: Math.atan2(x - L.mother[0], z - L.mother[2]), r: Math.hypot(x - L.mother[0], z - L.mother[2]) }));

/** The height the camera must clear: the moat bank's, with the open gap in the reeds and the far reeds too. */
export function swimGround(x, z) {
  const edge = moatEdge(z);
  if (Math.abs(x - (edge - MOAT.water.width - .2)) < .6) return 1.8;
  if (Math.abs(z - .6) < 2.2 && x > edge - 1.2 && x < edge + .5) return Math.hypot(x - MOAT.frogStone.x, z - MOAT.frogStone.z) < .7 ? .9 : .1;
  return moatGround(x, z);
}

export const SWIM_POSE = heroPose([SPOT[0], .55, SPOT[2]], [SPOT[0] + 4, 2.1, SPOT[2] + .3], { distance: 5, height: 1.6, orbitGround: swimGround });
const SETTLE_YAW = yawTo(SPOT, SWIM_POSE.position) - .4;
const glideAt = t => gliding.progress(smooth(span(t, S.glide)));
// He is followed from one spot in the gap, his whole sweep turning past the camera.
const followKey = t => { const [x, , z] = glideAt(t + .1).position; return aimKey(t, [-3.45, 2.5, 1.35], [x, .55, z], { reach: 3.2 }); };
const DOUBT = line.at(GREY_STOP).position;
export const SWIM_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // From over the water, facing them: Mother Duck leads the line across the grass…
    aimKey(0, [-5.6, 1.7, 2.6], [0, .5, 2.1], { reach: 3 }),
    aimKey(1.6, [-5.6, 1.7, 2.7], [-1.2, .45, 1.4], { reach: 3 }),
    // …and into the water: plop, plop, plop, plop.
    aimKey(3.2, [-5.8, 1.8, 3.2], [-3.7, .4, .5], { reach: 3 }),
    aimKey(4.3, [-5.6, 1.7, 3], [-3.9, .45, .3], { reach: 2.8 }),
    // The grey duckling at the edge: does he dare?
    aimKey(5.3, [-4.9, 1.5, 2.3], [DOUBT[0], .75, DOUBT[2]], { reach: 2.4 }),
    // The biggest splash.
    aimKey(6.4, [-5.1, 2.1, 2.3], [L.jump[0], .5, L.jump[2]], { reach: 2.8 }),
    // He glides round them all.
    ...[7.6, 8.3, 9, 9.7, 10.4].map(followKey),
    // His face, beaming, with the others behind him.
    { t: 11.8, look: [SPOT[0], .8, SPOT[2]], angle: Math.PI / 2 + .04, distance: 2.4, height: .95 },
  ],
});
// His story tap: he dives, tail in the air, and pops up again with a splash.
export const DIVE_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [SPOT[0], .5, SPOT[2]], angle: Math.PI / 2 + .02, distance: 3.2, height: 1 },
    { t: 3.6, look: [SPOT[0], .75, SPOT[2]], angle: Math.PI / 2 - .02, distance: 2.7, height: .75 },
  ],
});
const DIVE = { tip: [.4, 1.2], sink: [.7, 1.5], turn: [1.4, 2.2], rise: [2, 2.7], leap: [2.4, 3.2], happy: [2.6, 4.4] };

export function createSwimScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'swim'),
    renderScene: scene, ...SWIM_POSE, intro: SWIM_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: 0xc8e8f8, fog: [28, 84], fogColor: 0xdcf0f4,
    hemisphere: [0xfffaea, 0x7aa87a, 1.95],
    sun: { color: 0xfff6dc, intensity: 2.2, position: [7, 12, 4] },
  });
  // Bright midday: a clean blue sky with the sun high in the south-east.
  addSkyDome(THREE, scene, { top: 0x4aa2e8, horizon: 0xe2f5f8, below: 0xdcf0f4,
    sun: { direction: [.7, .7, .4], color: 0xfffdf0, glow: 0xfff4c0, size: 4 } });
  const sound = createStorySound(audio);
  // The nest's moat, its lily pads moved out of the swimmers' way.
  createMoatBank(THREE, scene, kit, { pads: [[-5.6, 5.8, .45, 0], [-8.3, 6.2, .5, 0xffffff], [-7.6, -3.2, .5, 0xf6c6dc], [-6.6, -5.4, .46, 0], [-8.4, -5, .42, 0xffffff], [-5, 7.6, .5, 0xf6c6dc]] });
  const dragonfly = createDragonfly(THREE, scene, kit, L.dragonfly), frog = createFrog(THREE, scene, kit), lilies = createLilies(THREE, scene, kit, L.lilies);

  const mother = createBird(THREE, scene, kit, 'mother', 0, 0, 0, sound);
  const brood = addGroup(THREE, scene, 'Yellow ducklings');
  const chicks = L.chicks.map(() => createBird(THREE, scene, kit, 'chick', 0, 0, 0, sound, { tapSound: 'peep', parent: brood }));
  const grey = createBird(THREE, scene, kit, 'ugly', 0, 0, 0, sound, { tapSound: 'cheep' });
  grey.object.rotation.order = 'YXZ';

  const wake = createWake(THREE, kit, scene), ripples = createRipples(THREE, kit, scene, { count: 3 });
  const motherRipples = createRipples(THREE, kit, scene, { name: 'Mother’s ripples', count: 2, size: 1.05 });
  const plops = chicks.map(() => createSplash(THREE, kit, scene, { size: .55, drops: 6 }));
  const splash = createSplash(THREE, kit, scene, { size: 1.5, drops: 14 });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !grey.busy });
  const dive = createActionClock(DIVE_REPLAY.duration), parade = createActionClock(4.6);
  const storyTap = createStoryTap({
    plan: DIVE_REPLAY,
    ready: () => clock.settled && !dive.active,
    playing: () => dive.active,
    start() { dive.start(); sound('cheep'); },
    react() { grey.onTap(); },
  });
  let idle = 0, motherHeading = 0, greyHeading = 0;
  const chickHeadings = chicks.map(() => 0);

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), settled = clock.settled, d = dive.update(dt), p = parade.update(dt);
    const at = step => settled || t >= step;
    if (!reducedMotion()) {
      if (clock.passed(S.lead[0] + .1)) sound('quack');
      if (clock.passed(1.7)) sound('splash');
      S.hops.forEach(hop => { if (clock.passed(hop)) sound('peep'); if (clock.passed(hop + HOP * .9)) sound('plop'); });
      if (clock.passed(S.doubt[0] + .2)) sound('cheep');
      if (clock.passed(S.jump[1] - .08)) { sound('bigSplash'); frog.start(); } // the frog jumps too
      if (clock.passed(S.glide[0] + .3)) sound('glide');
      if (clock.passed(S.glide[0] + 1.6)) sound('wonder');
      if (clock.passed(S.cheer[0])) sound('welcome');
      if (clock.passed(S.cheer[0] + .9)) sound('peeps');
    }
    if (dive.passed(.95)) sound('splash');
    if (dive.passed(1.5)) sound('bubbles');
    if (dive.passed(DIVE.leap[0])) sound('splash');

    // The grey duckling: walks last, stops at the edge, jumps, bobs up and glides round them all.
    let x, y = 0, z, facing, wet = 0, speed = 0, tip = 0;
    if (!at(S.jump[0])) {
      const q = line.at(START.grey + (GREY_STOP - START.grey) * smooth(span(t, S.follow)));
      [x, , z] = q.position;
      facing = at(S.follow[1] - .3) && !at(S.doubt[1] - .4) ? -.5 : q.yaw; // at the edge he turns to us, then to the water
    } else if (!at(S.jump[1])) {
      const k = span(t, S.jump);
      x = DOUBT[0] + (L.jump[0] - DOUBT[0]) * k; z = DOUBT[2] + (L.jump[2] - DOUBT[2]) * k;
      y = WATER * k + 3.6 * k * (1 - k);
      tip = .3 * Math.sin(Math.PI * 2 * k) * -1;
      facing = yawTo(DOUBT, L.jump);
    } else {
      const u = settled ? 1 : smooth(span(t, S.glide)), q = gliding.progress(u);
      if (u < 1) { [x, , z] = q.position; facing = q.yaw; } else { [x, , z] = SPOT; facing = SETTLE_YAW; }
      wet = 1;
      speed = settled ? 0 : hold(t, [S.glide[0] + .3, S.glide[1] - .9], .6);
      const k = settled ? 1 : span(t, S.bob);
      y = WATER + .012 * Math.sin(idle * 1.8) - (k > 0 && k < 1 ? .42 * Math.sin(Math.PI * k) * (1 - k) : 0);
    }
    // The dive: nose down, tail up, under… and up again somewhere brighter.
    let under = 0, joy = 0;
    if (d >= 0) {
      under = smooth(span(d, DIVE.sink)) * (1 - smooth(span(d, DIVE.rise)));
      y += -1.9 * under + .32 * Math.sin(Math.PI * Math.max(0, Math.min(1, span(d, DIVE.leap))));
      tip = 1.3 * smooth(span(d, DIVE.tip)) * (1 - smooth(span(d, DIVE.turn))) - .4 * hold(d, [DIVE.turn[1] - .2, DIVE.leap[0] + .2], .35);
      joy = hold(d, DIVE.happy, .4);
    }
    grey.object.position.set(x, y, z);
    greyHeading = settled ? SETTLE_YAW : t === 0 ? facing : turnToward(greyHeading, facing, dt, 4);
    grey.object.rotation.set(tip, greyHeading, settled ? 0 : -.1 * speed * Math.sin(idle * 1.1));
    const doubt = settled ? 0 : hold(t, S.doubt, .3), leaping = settled ? 0 : hold(t, [S.jump[0], S.jump[1] - .05], .15);
    const cheer = settled ? 0 : hold(t, S.cheer, .4);
    grey.pose(dt, {
      walk: settled ? 0 : hold(t, [S.follow[0], S.follow[1] - .3], .3), swim: settled ? 1 : wet * smooth(span(t, [S.jump[1] - .05, S.jump[1] + .25])),
      flap: Math.max(leaping, .7 * cheer, .9 * joy), look: .5 * doubt, bow: .28 * doubt, tilt: .25 * doubt + (settled ? .12 : 0),
      stretch: .55 * speed + .4 * leaping, proud: (settled ? .45 : .7 * smooth(span(t, S.cheer))) * (1 - under),
      quack: Math.max(.7 * cheer, .7 * joy), closed: under > .5,
      expression: doubt > .3 || leaping > .3 ? 'surprised' : 'happy',
    });
    wake.show(speed, x - Math.sin(greyHeading) * .3, z - Math.cos(greyHeading) * .3, greyHeading);
    ripples.show(idle, wet * (1 - .7 * speed) * (1 - .8 * under), x, z);
    // His big splash, or the two small ones of a dive.
    if (d >= 0) splash.show(d < DIVE.turn[1] ? span(d, [.9, 1.7]) : span(d, [DIVE.leap[0], DIVE.leap[0] + .9]), x, z);
    else splash.show(settled ? 1 : span(t, [S.jump[1] - .08, S.jump[1] + 1.1]), L.jump[0], L.jump[2]);

    // Mother Duck: leads the line, wades in, swims to her place, watches him and opens her wings.
    const q = leading.at(START.mother + (leading.length - START.mother) * (settled ? 1 : smooth(span(t, S.lead))));
    const m = q.position, afloat = smooth((EDGE[0] - .15 - m[0]) / .9);
    const motherFacing = at(S.lead[1]) ? yawTo(L.mother, [x, 0, z]) : q.yaw;
    mother.object.position.set(m[0], afloat * (WATER + .01 * Math.sin(idle * 1.5)), m[2]);
    motherHeading = t === 0 ? motherFacing : turnToward(motherHeading, motherFacing, dt, 2.4);
    mother.object.rotation.y = motherHeading;
    const pleased = settled ? 0 : hold(t, [S.cheer[0], S.cheer[1] - .3], .5);
    mother.pose(dt, {
      walk: settled ? 0 : hold(t, S.lead, .25) * (1 - afloat), swim: afloat,
      look: settled ? 0 : -.5 * hold(t, [.5, 1.3], .35), spread: .75 * pleased, quack: pleased, proud: .3 * pleased, bow: settled ? .15 : 0, expression: 'happy',
    });
    motherRipples.show(idle + .4, afloat * .8, m[0], m[2]);

    // The yellow ducklings hop in one by one, paddle to their places and stare after him.
    const round = p < 0 ? 0 : smooth(span(p, [.1, 4.4])), even = p < 0 ? 0 : hold(p, [.1, 3.8], .6);
    chicks.forEach((chick, i) => {
      const hop = S.hops[i], land = L.land;
      let px, py = 0, pz, yaw, swim = 0, walk = 0, air = 0;
      if (!at(hop)) {
        const w = [.4 + i * .45, hop], s = line.at(START.chicks[i] + (line.length - START.chicks[i]) * smooth(span(t, w)));
        [px, , pz] = s.position; yaw = s.yaw; walk = hold(t, [w[0], hop - .1], .2);
      } else if (!at(hop + HOP)) {
        const k = span(t, [hop, hop + HOP]);
        px = EDGE[0] + (land[0] - EDGE[0]) * k; pz = EDGE[2] + (land[1] - EDGE[2]) * k; py = WATER * k + 2 * k * (1 - k);
        yaw = yawTo(EDGE, [land[0], 0, land[1]]); air = 1;
      } else {
        const left = settled ? 0 : 1 - Math.min(1, span(t, [hop + HOP, hop + HOP + PADDLE])), k = 1 - left * left; // off quickly, then slower
        const s = paddling[i].progress(k);
        [px, , pz] = s.position;
        swim = settled ? 1 : smooth(span(t, [hop + HOP - .05, hop + HOP + .2]));
        yaw = k < .97 ? s.yaw : Math.atan2(x - px, z - pz);
        if (round > 0 && round < 1) {
          // In a line, once round Mother Duck.
          const a = ROUND[i].a + Math.PI * 2 * round, r = ROUND[i].r + (1.25 - ROUND[i].r) * even;
          px = L.mother[0] + Math.sin(a) * r; pz = L.mother[2] + Math.cos(a) * r;
          yaw = a + Math.PI / 2;
        }
        py = WATER + .015 * Math.sin(idle * 2.6 + i * 1.7);
      }
      chick.object.position.set(px, py, pz);
      chickHeadings[i] = t === 0 ? yaw : turnToward(chickHeadings[i], yaw, dt, 4.2);
      chick.object.rotation.y = chickHeadings[i];
      const stare = settled ? 0 : hold(t, [S.glide[0] + .4 + i * .1, S.cheer[0]], .4), clap = settled ? 0 : hold(t, [S.cheer[0] + .5 + i * .12, S.cheer[1]], .3);
      chick.pose(dt, { walk, swim, flap: Math.max(air, .8 * clap, .4 * even), quack: Math.max(air, clap, even * .7), lookUp: .25 * stare, tilt: (i % 2 ? .2 : -.2) * stare,
        expression: stare > .3 ? 'surprised' : 'happy' });
      plops[i].show(settled ? 1 : span(t, [hop + HOP - .06, hop + HOP + .7]), land[0], land[1]);
    });

    for (const life of [dragonfly, frog, lilies]) life.update(dt);
  }

  function reset() {
    idle = 0;
    for (const action of [clock, dive, parade, storyTap, dragonfly, frog, lilies]) action.reset();
    for (const bird of [mother, grey, ...chicks]) bird.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, { object, start }, radius, y, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }), onTap() { start(); sound(cue); } });
  return template.complete({
    update, reset, music: MUSIC.swim,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...mother, id: 'mother-duck' },
      { id: 'yellow-ducklings', object: brood, hit: chicks[0].hit, onTap() { if (clock.settled && !parade.active) parade.start(); sound('peeps'); chicks.forEach(chick => chick.react()); } },
      prop('frog', frog, .7, .2, 'croak'),
      prop('dragonfly', dragonfly, .7, 0, 'buzz'),
      prop('water-lilies', lilies, 1, .1, 'bloom'),
    ].map(toTapTarget),
  });
}
