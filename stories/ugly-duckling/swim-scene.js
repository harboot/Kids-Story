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
import { createSplinePath, heroPose } from './camera-track.js';
import { restless } from './idle.js';
import { metadata } from './metadata.js';
import { createDragonfly, createFrog, createLilies } from './moat-life.js';
import { createMoatBank, MOAT, moatEdge, moatGround } from './moat.js';
import { addSwallows } from './nature.js';
import { addSkyDome } from './sky.js';
import { createRipples, createSplash, createWake } from './water-effects.js';
import { createSwimFilm, SWIM_STEPS as S } from './swim-watch.js';

// The family follows the same path in the film; Play opens with them afloat.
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
const START = { mother: 3.95, chicks: [2.9, 2.25, 1.6, .95], grey: 0 }, GREY_STOP = line.length - .3, GREY_PAUSE = 1.9;
const QUEUE = .58; // the yellow ducklings wait one behind the other at the water's edge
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
const DOUBT = line.at(GREY_STOP).position;
// His story tap: he dives, tail in the air, and pops up again with a splash.
export const DIVE_REPLAY = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [
    { t: 1, look: [SPOT[0], .5, SPOT[2]], angle: Math.PI / 2 + .02, distance: 3.2, height: 1 },
    { t: 3.6, look: [SPOT[0], .75, SPOT[2]], angle: Math.PI / 2 - .02, distance: 2.7, height: .75 },
  ],
});
// Close-ups of what is small or across the water (core/close-ups.js).
const near = plan => closeUpPlan({ from: SWIM_POSE, arrive: 1.2, ...plan });
export const SWIM_CLOSE_UPS = Object.freeze({
  frog: near({ look: [-4.25, .85, 1.4], angle: 1.02, distance: 2.1, height: .95 }),
  dragonfly: near({ look: [-4.9, 1.3, -1], angle: .84, distance: 3, height: .75 }),
  'water-lilies': near({ look: [-7.1, .4, 4.9], angle: 2.36, distance: 2.8, height: 1.75, lift: 2 }),
});
const DIVE = { tip: [.4, 1.2], sink: [.7, 1.5], turn: [1.4, 2.2], rise: [2, 2.7], leap: [2.4, 3.2], happy: [2.6, 4.4] };

export function createSwimScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'swim'),
    renderScene: scene, ...SWIM_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xc8e8f8, fog: [28, 84], fogColor: 0xdcf0f4,
    hemisphere: [0xfffaea, 0x7aa87a, 1.95],
    sun: { color: 0xfff6dc, intensity: 2.2, position: [7, 12, 4] },
  });
  // Bright midday: a clean blue sky with the sun high in the south-east.
  addSkyDome(THREE, scene, { top: 0x4aa2e8, horizon: 0xe2f5f8, below: 0xdcf0f4,
    sun: { direction: [.7, .7, .4], color: 0xfffdf0, glow: 0xfff4c0, size: 4 } });
  const sound = createStorySound(audio);
  // The nest's moat, its lily pads moved out of the swimmers' way.
  const set = createMoatBank(THREE, scene, kit, { pads: [[-5.6, 5.8, .45, 0], [-8.3, 6.2, .5, 0xffffff], [-7.6, -3.2, .5, 0xf6c6dc], [-6.6, -5.4, .46, 0], [-8.4, -5, .42, 0xffffff], [-5, 7.6, .5, 0xf6c6dc]] });
  const dragonfly = createDragonfly(THREE, scene, kit, L.dragonfly), frog = createFrog(THREE, scene, kit), lilies = createLilies(THREE, scene, kit, L.lilies);

  const swallows = addSwallows(THREE, scene, kit, { center: [-8, 6, -3], reach: [10, 7] });
  const mother = createBird(THREE, scene, kit, 'mother', 0, 0, 0, sound);
  const brood = addGroup(THREE, scene, 'Yellow ducklings');
  const chicks = L.chicks.map(() => createBird(THREE, scene, kit, 'chick', 0, 0, 0, sound, { tapSound: 'peep', parent: brood }));
  const grey = createBird(THREE, scene, kit, 'ugly', 0, 0, 0, sound, { tapSound: 'cheep' });
  grey.object.rotation.order = 'YXZ';

  const wake = createWake(THREE, kit, scene), ripples = createRipples(THREE, kit, scene, { count: 3 });
  const motherRipples = createRipples(THREE, kit, scene, { name: 'Mother’s ripples', count: 2, size: 1.05 });
  const plops = chicks.map(() => createSplash(THREE, kit, scene, { size: .6, drops: 8 }));
  const splash = createSplash(THREE, kit, scene, { size: 1.5, drops: 18 });

  const closeUps = createCloseUps();
  const dive = createActionClock(DIVE_REPLAY.duration), parade = createActionClock(4.6);
  const storyTap = createStoryTap({
    plan: DIVE_REPLAY,
    ready: () => !film.playing && !dive.active && !closeUps.active,
    playing: () => dive.active,
    start() { dive.start(); closeUps.block(DIVE_REPLAY.duration); sound('cheep'); },
    react() { grey.onTap(); },
  });
  let shadows = null, idle = 0, motherHeading = 0, greyHeading = 0, time = 0;
  const chickHeadings = chicks.map(() => 0);
  const film = createSwimFilm({ setTime(t) { time = t; }, resetPose, sound, frog });

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    set.air.update(dt);
    swallows.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time, d = dive.update(dt), p = parade.update(dt);
    const at = step => settled || t >= step, act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge)), easy = (seed, options) => (settled ? restless(idle, seed, options) : {});
    if (dive.passed(.95)) sound('splash');
    if (dive.passed(1.5)) sound('bubbles');
    if (dive.passed(DIVE.leap[0])) sound('splash');

    // The grey duckling: walks last, stops at the edge, jumps, bobs up and glides round them all.
    let x, y = 0, z, facing, wet = 0, speed = 0, tip = 0;
    if (!at(S.jump[0])) {
      const q = line.at(GREY_PAUSE * smooth(span(t, S.stroll)) + (GREY_STOP - GREY_PAUSE) * smooth(span(t, S.follow)));
      [x, , z] = q.position;
      // On the way he turns to a butterfly; at the edge he sniffs the water, looks to us, then back to it.
      facing = at(S.wonder[0]) && !at(S.wonder[1]) ? .35 : at(S.sniff[1]) && !at(S.call[0]) ? -.35 : q.yaw;
    } else if (!at(S.jump[1])) {
      const k = span(t, S.jump);
      const u = smooth(k);
      x = DOUBT[0] + (L.jump[0] - DOUBT[0]) * u; z = DOUBT[2] + (L.jump[2] - DOUBT[2]) * u;
      y = WATER * u + 14.4 * (k * (1 - k))**2;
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
    const own = !settled && t > S.dive[0] && t < S.dive[1] + .8 ? t - S.dive[0] : -1; // the dive in the film: down behind the others, up in front of them
    if (own >= 0) {
      const len = S.dive[1] - S.dive[0];
      under = smooth(own / 1.1) * (1 - smooth((own - len + 1.25) / .95));
      y += -1.35 * under + .2 * Math.sin(Math.PI * Math.max(0, Math.min(1, (own - len + .6) / .6)));
      tip = 1.05 * hold(own, [0, 1.5], .6) - .55 * hold(own, [len - 1.5, len - .1], .55);
    }
    if (d >= 0) {
      under = smooth(span(d, DIVE.sink)) * (1 - smooth(span(d, DIVE.rise)));
      y += -1.9 * under + .32 * Math.sin(Math.PI * Math.max(0, Math.min(1, span(d, DIVE.leap))));
      tip = 1.3 * smooth(span(d, DIVE.tip)) * (1 - smooth(span(d, DIVE.turn))) - .4 * hold(d, [DIVE.turn[1] - .2, DIVE.leap[0] + .2], .35);
      joy = hold(d, DIVE.happy, .4);
    }
    grey.object.position.set(x, y, z);
    greyHeading = settled ? SETTLE_YAW : t === 0 ? facing : turnToward(greyHeading, facing, dt, 4);
    grey.object.rotation.set(tip, greyHeading, settled ? 0 : -.1 * speed * Math.sin(idle * 1.1));
    const doubt = act(S.doubt, .4), leaping = act([S.jump[0], S.jump[1] - .05], .15), ready = act(S.ready, .35);
    const cheer = act(S.cheer, .6), sniff = act(S.sniff, .7), marvel = act(S.wonder, .6), mine = easy(0, { peck: 0 });
    const hurry = act([S.follow[0], S.follow[1] - .3], .4);
    grey.pose(dt, {
      walk: act([S.stroll[0], S.stroll[1] - .2], .35) + hurry, pace: 1 + .25 * hurry, swim: settled ? 1 : wet * smooth(span(t, [S.jump[1] - .05, S.jump[1] + .25])),
      flap: Math.max(leaping, .75 * cheer * (.6 + .4 * Math.sin(t * 1.4)), .9 * joy, .5 * act([S.wonder[1] - .9, S.wonder[1]], .3)),
      // He bends down to the water, pulls back from the cold and shakes his beak; before the jump he folds small.
      peck: .62 * sniff * (.85 + .15 * Math.sin(t * 2.6)), shake: settled ? mine.shake : act([S.sniff[1] + .1, S.sniff[1] + 1], .25) + act([S.bob[1] - .5, S.bob[1] + .8], .35),
      lean: .45 * sniff + .35 * ready, huddle: .7 * ready,
      look: settled ? mine.look : .55 * doubt * Math.sin((t - S.doubt[0]) * 1.1) * (1 - sniff) + .2 * marvel * Math.sin(t * 1.6),
      lookUp: .45 * marvel * (.7 + .3 * Math.sin(t * 1.3)), bow: .24 * doubt * (1 - ready), tilt: .25 * doubt * (1 - sniff) + .35 * marvel + (settled ? .1 + mine.tilt : 0),
      stretch: .5 * speed * (1 - under) + .4 * leaping, proud: (settled ? .45 : .75 * smooth(span(t, S.cheer))) * (1 - under),
      quack: Math.max(.7 * cheer, .7 * joy, act([S.sniff[1] + .1, S.sniff[1] + .8], .15), act([S.bob[1] + .4, S.bob[1] + 1.1], .15)), closed: under > .5,
      expression: sniff > .3 || leaping > .3 || marvel > .3 && t < S.wonder[0] + 1.6 ? 'surprised' : doubt > .4 && t < S.call[0] + 2 ? 'sad' : 'happy',
    });
    wake.show(speed * (1 - .8 * under), x - Math.sin(greyHeading) * .3, z - Math.cos(greyHeading) * .3, greyHeading, idle);
    ripples.show(idle, wet * (1 - .7 * speed) * (1 - .8 * under), x, z);
    // His big splash, or the two small ones of a dive.
    if (d >= 0) splash.show(d < DIVE.turn[1] ? span(d, [.9, 1.7]) : span(d, [DIVE.leap[0], DIVE.leap[0] + .9]), x, z);
    else if (own >= 0) splash.show(own < 1.6 ? span(own, [.35, 1.3]) : span(own, [S.dive[1] - S.dive[0] - .75, S.dive[1] - S.dive[0]]), x, z);
    else splash.show(settled ? 1 : span(t, [S.jump[1] - .08, S.jump[1] + 1.1]), L.jump[0], L.jump[2]);

    // Mother Duck: leads the line, wades in, swims to her place, watches him and opens her wings.
    const q = leading.at(START.mother + (leading.length - START.mother) * (settled ? 1 : smooth(span(t, S.lead))));
    const m = q.position, afloat = smooth((EDGE[0] - .15 - m[0]) / .9);
    const motherFacing = at(S.lead[1]) ? yawTo(L.mother, [x, 0, z]) : q.yaw;
    mother.object.position.set(m[0], afloat * (WATER + .01 * Math.sin(idle * 1.5)), m[2]);
    motherHeading = settled || t === 0 ? motherFacing : turnToward(motherHeading, motherFacing, dt, 2.4);
    mother.object.rotation.y = motherHeading;
    const pleased = act([S.cheer[0], S.cheer[1] - .3], .7), calling = act(S.beckon, .6) + act(S.call, .7), her = easy(1, { peck: 0 });
    mother.pose(dt, {
      walk: act([S.lead[0], S.lead[1]], .35) * (1 - afloat), swim: afloat, pace: .8,
      // She looks back along the line, calls with one wing raised, and opens both when he surprises her.
      look: settled ? her.look : -.6 * act([7, 10.4], .9) - .35 * act([20.4, 24.6], .9), tilt: settled ? her.tilt : .3 * act([S.doubt[0] + 1, S.call[0]], .7),
      wave: .85 * calling, shake: settled ? her.shake : .7 * act([S.dive[1] + .4, S.dive[1] + 1.2], .3), stretch: .5 * act([S.dive[0] + .6, S.dive[1] + .2], .5),
      spread: .75 * pleased, quack: act([S.beckon[0] + .3, S.beckon[0] + 1.1], .15) + act([S.call[0] + .5, S.call[0] + 1.5], .2) + .8 * act([S.cheer[0] + .4, S.cheer[0] + 2.4], .4),
      proud: .35 * pleased, bow: settled ? .15 : 0, expression: act([S.dive[0] + .8, S.dive[1] + .2], .3) > .4 ? 'surprised' : 'happy',
    });
    motherRipples.show(idle + .4, afloat * .8, m[0], m[2]);

    // The yellow ducklings hop in one by one, paddle to their places and stare after him.
    const round = p < 0 ? 0 : smooth(span(p, [.1, 4.4])), even = p < 0 ? 0 : hold(p, [.1, 3.8], .6);
    chicks.forEach((chick, i) => {
      const hop = S.hops[i], land = L.land;
      let px, py = 0, pz, yaw, swim = 0, walk = 0, air = 0;
      if (!at(hop)) {
        // He walks up behind the others, waits, and steps to the edge when it is his turn.
        const queue = line.length - QUEUE * i, w = [S.march[0] + i * .35, S.march[1] + i * .3], turn = [hop - 1.3, hop - .3];
        const s = line.at(START.chicks[i] + (queue - START.chicks[i]) * smooth(span(t, w)) + (line.length - queue) * smooth(span(t, turn)));
        [px, , pz] = s.position; yaw = s.yaw; walk = act(w, .3) + (i ? act(turn, .25) : 0);
      } else if (!at(hop + HOP)) {
        const k = span(t, [hop, hop + HOP]);
        px = EDGE[0] + (land[0] - EDGE[0]) * k; pz = EDGE[2] + (land[1] - EDGE[2]) * k; py = WATER * k + 2 * k * (1 - k);
        yaw = yawTo(EDGE, [land[0], 0, land[1]]); air = act([hop, hop + HOP], .15);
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
      chickHeadings[i] = settled && p < 0 || t === 0 ? yaw : turnToward(chickHeadings[i], yaw, dt, 4.2);
      chick.object.rotation.y = chickHeadings[i];
      const stare = act([S.glide[0] + .4 + i * .1, S.dive[1] - .5], .5), wow = act([S.dive[1] - .5 + i * .08, S.cheer[0] + .2], .3), clap = act([S.cheer[0] + .5 + i * .12, S.cheer[1]], .4);
      const cheep = act([S.call[0] + 1.6 + i * .4, S.call[0] + 2.6 + i * .4], .2), mine = easy(i + 2, { peck: 0 }), waiting = act([S.march[1], hop - .2], .4);
      chick.pose(dt, { walk, swim, pace: .9, flap: Math.max(air, .8 * clap, .55 * wow, .4 * even, .4 * act([S.march[0], S.march[0] + 1.2], .3)),
        quack: Math.max(air, clap * .8, even * .7, cheep), lookUp: .25 * stare, shake: settled ? mine.shake : act([hop + 1.5, hop + 2.3], .3),
        look: settled ? mine.look : (i % 2 ? .4 : -.4) * waiting * Math.sin(t * 1.2 + i), tilt: settled ? mine.tilt : (i % 2 ? .22 : -.22) * (stare + waiting),
        hop: settled ? 0 : .5 * waiting * Math.max(0, Math.sin(t * 4.4 + i * 1.7)), expression: stare > .3 || wow > .3 ? 'surprised' : 'happy' });
      plops[i].show(settled ? 1 : span(t, [hop + HOP - .06, hop + HOP + .7]), land[0], land[1]);
    });

    for (const life of [dragonfly, frog, lilies]) life.update(dt);
    shadows?.update(dt);
  }

  function resetPose() {
    idle = time = motherHeading = greyHeading = 0;
    chickHeadings.fill(0);
    for (const action of [dive, parade, storyTap, dragonfly, frog, lilies, closeUps, set.air, swallows]) action.reset();
    shadows?.reset();
    for (const bird of [mother, grey, ...chicks]) bird.reset();
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [-5, 1], half: 7, keep: node => !/drops|Swallow/.test(node.name) });
  // (a tap while the reaction still plays only sounds again)
  const prop = (id, life, radius, y, cue) => ({ id, object: life.object, hit: createHitBox(THREE, life.object, { radius, y }),
    ...closeUps.target(SWIM_CLOSE_UPS[id], () => { if (!life.active) life.start(); sound(cue); }) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.swim,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...mother, id: 'mother-duck' },
      { id: 'yellow-ducklings', object: brood, hit: chicks[0].hit, onTap() { if (!film.playing && !parade.active) parade.start(); sound('peeps'); chicks.forEach(chick => chick.react()); } },
      prop('frog', frog, .7, .2, 'croak'),
      prop('dragonfly', dragonfly, .7, 0, 'buzz'),
      prop('water-lilies', lilies, 1, .1, 'bloom'),
    ].map(toTapTarget),
  }), { watch: film });
}
