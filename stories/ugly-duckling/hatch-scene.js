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
import { createEgg } from './eggs.js';
import { restless } from './idle.js';
import { metadata } from './metadata.js';
import { createDragonfly, createFrog, createLilies } from './moat-life.js';
import { createMoatBank, MOAT, moatGround } from './moat.js';
import { addSkyDome } from './sky.js';
import { createHatchFilm, HATCH_STEPS as S } from './hatch-watch.js';

// The nest and the same cast are used in Play and Watch.
export const HATCH_LAYOUT = Object.freeze({
  // She steps aside, knocks on the big egg from its west side and steps back; to welcome
  // him she comes to the front-left of the nest (left of him in the final shot, never behind him).
  mother: { nest: [0, 0, 0], side: [-1.5, 0, -.1], knock: [-1.15, 0, -.6], welcome: [-1, 0, .55] },
  // Small eggs under Mother Duck, and where each duckling hops to once it has hatched.
  eggs: [[-.52, .3], [.5, .36], [-.44, -.38], [.46, -.34]],
  // Spread round the nest so none stands in front of Mother Duck or the grey duckling.
  chicks: [[-1.5, .8], [1.25, .1], [-1.15, -1.05], [.95, -.9]],
  bigEgg: [0, -.82],
  grey: { out: [.35, 0, .1] },
});
const L = HATCH_LAYOUT;
const NEST_FLOOR = .1;
const WELCOME_WALK = 2.35;
const walkOff = createPathMover([L.mother.nest, [-.9, 0, .35], L.mother.side]);
const greyPath = createPathMover([[L.bigEgg[0], 0, L.bigEgg[1]], [.15, 0, -.4], L.grey.out]);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const turnPart = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
/** Feet height at (x, z): the nest floor inside, over the woven rim, the grass outside. */
const footY = (x, z) => {
  const r = Math.hypot(x - MOAT.nest.x, z - MOAT.nest.z);
  if (r < 1) return NEST_FLOOR;
  if (r < 1.5) return NEST_FLOOR + .16 * Math.sin(Math.PI * (r - 1) / .5) - NEST_FLOOR * (r - 1) / .5;
  return 0;
};

// The camera orbits freely through 360° around the main character.
export const HATCH_POSE = heroPose([L.grey.out[0], .8, L.grey.out[2]], [2, 1.5, 2.75], { distance: 4.5, height: 1, orbitGround: moatGround });
const BIG = [L.bigEgg[0], 0, L.bigEgg[1]];
const EGG_LIFT = .14, EGG_SHRINK = .22;
const MOTHER_TO_EGG = yawTo(L.mother.knock, BIG);
const MOTHER_TO_GREY = turnPart(yawTo(L.mother.welcome, L.grey.out), yawTo(L.mother.welcome, HATCH_POSE.position), .5);
const GREY_FRONT = turnPart(yawTo(L.grey.out, HATCH_POSE.position), yawTo(L.grey.out, L.mother.welcome), .15);
// The grey duckling's story tap: his face while he flaps his little wings and peeps.
export const GREY_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [.3, 1, .6], angle: .45, distance: 2.1, height: .35 },
    { t: 3.6, look: [.3, 1, .6], angle: .5, distance: 2.1, height: .35 },
  ],
});
export const hatchGround = moatGround;

// Close-ups of what is small or across the path (core/close-ups.js): the reaction waits for the camera.
const near = plan => closeUpPlan({ from: HATCH_POSE, arrive: 1.2, ...plan });
export const HATCH_CLOSE_UPS = Object.freeze({
  burdock: near({ look: [-.9, 1.75, -2.1], angle: .62, distance: 2.7, height: .5 }),
  frog: near({ look: [-4.25, .85, 1.4], angle: 1.02, distance: 2.1, height: .95 }),
  dragonfly: near({ look: [-3, 1.3, .8], angle: .95, distance: 2.9, height: .6 }),
  'water-lilies': near({ look: [-5.25, .4, -.2], angle: .96, distance: 2.95, height: 1.75 }),
});

export function createHatchScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hatch'),
    renderScene: scene, ...HATCH_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round } = kit;
  const { sun } = setupSceneLighting(THREE, scene, {
    sky: 0xd8ecf4, fog: [26, 80], fogColor: 0xe4f0ee,
    hemisphere: [0xf4f4ea, 0x86a468, 1.6],
    sun: { color: 0xffebc2, intensity: 2.5, position: [8, 9, 6] },
  });
  // An early summer morning: clear blue overhead, warm cream at the horizon, the sun low in the east.
  addSkyDome(THREE, scene, { top: 0x6aaee6, horizon: 0xfbeed2, below: 0xe4f0ee,
    sun: { direction: [1, .22, .35], color: 0xfffbe6, glow: 0xffe6a0, size: 4 } });
  const sound = createStorySound(audio);
  const set = createMoatBank(THREE, scene, kit);

  // Eggs: four small cream ones under Mother Duck, and the big speckled grey one.
  // The yellow ducklings and their eggs answer a tap together.
  const brood = addGroup(THREE, scene, 'Yellow ducklings');
  const eggs = L.eggs.map(([x, z], i) => createEgg(THREE, kit, brood, 'Small egg', x, NEST_FLOOR, z, { rx: .2, ry: .25, color: 0xf8f0da, spots: 0xe2d2ac, speckle: i % 2 ? .2 : .08 }));
  // The grey duckling and his big egg share one tap target: until he hatches he waits
  // curled up inside it (the shell stays in the nest afterwards).
  const greyHome = addGroup(THREE, scene, 'Grey duckling and his egg');
  const big = createEgg(THREE, kit, greyHome, 'Big egg', L.bigEgg[0], NEST_FLOOR, L.bigEgg[1], { rx: .53, ry: .72, color: 0xbfc0b4, spots: 0x8a8880, speckle: .2 });
  const mother = createBird(THREE, scene, kit, 'mother', 0, 0, 0, sound);
  const chicks = L.eggs.map(([x, z]) => createBird(THREE, scene, kit, 'chick', x, z, 0, sound, { tapSound: 'peep', parent: brood }));
  const grey = createBird(THREE, scene, kit, 'ugly', L.bigEgg[0], L.bigEgg[1], 0, sound, { tapSound: 'cheep', parent: greyHome });

  // A dragonfly that darts over the water, a frog on its stone, and a lily pad flower that
  // opens while a fish leaps beside it (moat-life.js).
  const dragonfly = createDragonfly(THREE, scene, kit), frog = createFrog(THREE, scene, kit), lilies = createLilies(THREE, scene, kit, MOAT.lilies);
  // Soft down floating up as the shells break.
  const down = Array.from({ length: 6 }, () => {
    const fluff = mesh(round, matte(0xfffaf0), 0, 0, 0, .05, .04, .05, scene);
    fluff.name = 'Floating down';
    return fluff;
  });

  const closeUps = createCloseUps();
  const flapAgain = createActionClock(GREY_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: GREY_REPLAY,
    ready: () => !film.playing && !flapAgain.active && !closeUps.active,
    playing: () => flapAgain.active,
    start() { flapAgain.start(); closeUps.block(GREY_REPLAY.duration); sound('cheep'); },
    react() { grey.onTap(); },
  });
  const hopAll = createActionClock(2.2), bounce = createActionClock(2.3);
  let shadows = null, motherHeading = 0, greyHeading = 0, idle = 0, rock = 0, time = 0;
  const chickHeadings = chicks.map(() => 0);
  const film = createHatchFilm({ setTime(t) { time = t; }, resetPose, sound });

  function update(dt) {
    idle += dt;
    rock += dt * 12;
    closeUps.update(dt);
    set.air.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time, again = flapAgain.update(dt);
    const at = step => settled || t >= step, act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge)), easy = settled ? restless : () => ({});

    // Mother Duck: sits on the eggs, stands, steps aside, knocks on the big egg, steps back.
    let spot, facing;
    if (!at(S.walk[0])) { spot = L.mother.nest; facing = 0; }
    else if (!at(S.walk[1])) { const p = walkOff.progress(smooth(span(t, S.walk))); spot = p.position; facing = p.yaw; }
    else if (settled || t >= S.welcome[0] + WELCOME_WALK) { spot = L.mother.welcome; facing = MOTHER_TO_GREY; }
    else if (t >= S.welcome[0]) {
      // She steps forward to the front-left of the nest to welcome him.
      const u = smooth(span(t, [S.welcome[0], S.welcome[0] + WELCOME_WALK]));
      spot = L.mother.side.map((v, i) => v + (L.mother.welcome[i] - v) * u);
      facing = yawTo(L.mother.side, L.mother.welcome);
    }
    else if (t >= S.back[1]) { spot = L.mother.side; facing = t < S.wobble[0] - 1.6 && t > S.gather[0] ? .55 : yawTo(L.mother.side, BIG); }
    else if (t < S.approach[0]) { spot = L.mother.side; facing = yawTo(L.mother.side, BIG); }
    else if (t < S.back[0]) {
      const u = smooth(span(t, S.approach));
      spot = L.mother.side.map((v, i) => v + (L.mother.knock[i] - v) * u);
      facing = MOTHER_TO_EGG;
    } else {
      const u = 1 - smooth(span(t, S.back));
      spot = L.mother.side.map((v, i) => v + (L.mother.knock[i] - v) * u);
      facing = yawTo(L.mother.side, BIG);
    }
    mother.object.position.set(spot[0], footY(spot[0], spot[2]), spot[2]);
    motherHeading = settled ? MOTHER_TO_GREY : turnToward(motherHeading, facing, dt, 3);
    mother.object.rotation.y = motherHeading;
    const walking = settled ? 0 : hold(t, [S.walk[0], S.walk[1] - .1], .25) + hold(t, [S.approach[0], S.approach[1] - .05], .2) + hold(t, [S.back[0], S.back[1] - .05], .2) + hold(t, [S.welcome[0], S.welcome[0] + WELCOME_WALK - .05], .2);
    const knocking = settled ? 0 : hold(t, S.knock, .25);
    const welcome = settled ? .35 : hold(t, [S.welcome[0], S.settle], 1.2);
    const tucking = act(S.tuck, .7), listening = act(S.listen, .45), own = easy(idle, 1, { peck: 0 });
    mother.pose(dt, {
      sit: settled ? 0 : 1 - smooth(span(t, S.rise)), walk: walking,
      // She bows over the nest and tucks the eggs in; then she hears them and looks under herself.
      peck: knocking * (.55 + .45 * Math.abs(Math.sin((t - S.knock[0]) * Math.PI * 2))) + .34 * tucking,
      huddle: .5 * tucking, shake: .8 * act([S.tuck[1] - .9, S.tuck[1]], .35), wave: 0,
      look: settled ? own.look : .5 * act([S.cracks[0] - .3, S.cracks[3] + .6], .4) * Math.sin((t - S.cracks[0]) * 1.1) + .6 * tucking * Math.sin((t - S.tuck[0]) * 1.15) + .8 * act([S.look[0] - .4, S.welcome[0] - .2], .6),
      tilt: settled ? own.tilt : .45 * listening + .4 * act([S.knock[1] + .2, S.back[1]], .4) - .35 * act(S.still, .6),
      bow: .45 * welcome + .55 * listening, spread: settled ? .15 : .75 * hold(t, [S.welcome[0], S.welcome[1]], .8),
      quack: settled ? 0 : act([S.rise[0], S.rise[0] + .6], .15) + act([S.welcome[0] + .3, S.welcome[0] + 1.8], .2) + act([S.still[1] - 1.4, S.still[1] - .6], .2),
      expression: listening > .4 || act([S.hatch[0], S.hatch[1] + 1.4]) > .4 ? 'surprised' : 'happy',
    });

    // The small eggs: each rocks, cracks, its top pops off and a yellow duckling pops out
    // and hops to its place.
    eggs.forEach((egg, i) => {
      const c = S.cracks[i], chick = chicks[i];
      animateEgg(egg, t, settled, c, 1.3, dt);
      // Until it hatches, the duckling waits curled up inside its closed shell.
      const hop = settled ? 1 : smooth(span(t, [c + .9, c + 1.6]));
      const [ex, ez] = L.eggs[i], [cx, cz] = L.chicks[i];
      const x = ex + (cx - ex) * hop, z = ez + (cz - ez) * hop;
      chick.object.position.set(x, footY(x, z) + .25 * Math.sin(Math.PI * hop), z);
      const want = at(S.wonder[0]) ? yawTo([x, 0, z], grey.object.position.toArray()) : at(S.gather[0] + i * .15) ? yawTo([x, 0, z], BIG) : hop > .02 && hop < .98 ? Math.atan2(cx - ex, cz - ez) : hop >= .98 ? .5 : 0;
      chickHeadings[i] = settled ? want : turnToward(chickHeadings[i], want, dt, 4);
      chick.object.rotation.y = chickHeadings[i];
      const wonder = settled ? 0 : hold(t, [S.wonder[0] + i * .15, S.welcome[0] + 1 + i * .2], .5), mine = easy(idle, i + 2);
      const waiting = act([S.gather[0] + .4 + i * .2, S.still[1]], .5), startled = act([S.hatch[0], S.hatch[1] + .9 + i * .1], .25), glad = act([S.welcome[0] + 2 + i * .25, S.welcome[1]], .5);
      // Out of his shell he shakes his down dry; then they wait, one of them yawning, until the egg bursts.
      chick.pose(dt, {
        curl: settled ? 0 : 1 - smooth(span(t, [c, c + .5])), hop: settled ? 0 : Math.sin(Math.PI * Math.max(0, Math.min(1, hop))) + .8 * (glad + .7 * startled) * Math.abs(Math.sin((t + i * .31) * 5)),
        walk: act([S.gather[0] + i * .15, S.gather[0] + .7 + i * .15], .2) * .7, shake: settled ? mine.shake : act([c + 1.8, c + 2.5], .3),
        look: settled ? mine.look : .35 * act([S.look[0], S.welcome[0]], .5) * (i % 2 ? 1 : -1), peck: settled ? mine.peck : .5 * (i === 2 ? act([S.still[0], S.still[0] + 1.5], .5) : 0),
        tilt: settled ? mine.tilt : (i % 2 ? 1 : -1) * (wonder + .6 * waiting), flap: settled ? 0 : Math.max(.6 * hold(t, [c + .3, c + 1], .3), .7 * glad, .5 * startled),
        bow: .3 * waiting * (i % 2), quack: settled ? 0 : Math.max(act([c + .4, c + 1], .1), i === 1 ? act([S.still[0] + 1, S.still[0] + 2.2], .4) : 0, .7 * act([S.wonder[0] + .4 + i * .5, S.wonder[0] + 1.3 + i * .5], .2)),
        expression: wonder > .3 || startled > .3 ? 'surprised' : 'happy', closed: !at(c) || (i === 1 && act([S.still[0] + 1, S.still[0] + 2], .2) > .5),
      });
    });

    // The big egg rocks harder after Mother's knock, cracks, and the grey duckling tumbles out.
    const hatchAt = S.hatch[0];
    animateEgg(big, t, settled, hatchAt, S.wobble[1] - S.wobble[0], dt);
    // One small crack after her knock, a nudge from inside, a long wait, and then all round.
    big.crack(settled || t >= hatchAt ? 0 : .2 * smooth(span(t, [S.knock[1] - .4, S.knock[1]])) + .22 * smooth(span(t, S.nudge)) + .58 * smooth(span(t, [S.wobble[0] + .4, S.hatch[0]])));
    big.egg.rotation.z += .09 * act(S.nudge, .5) * Math.sin(rock * .8);
    const g = settled ? 1 : smooth(span(t, S.step));
    const gp = greyPath.progress(g);
    // Curled up in the egg he sits a little smaller and higher, inside the shell's widest part,
    // so no feather shows through the shell while it wobbles.
    const curled = settled ? 0 : 1 - smooth(span(t, S.hatch));
    grey.object.position.set(gp.position[0], footY(gp.position[0], gp.position[2]) + EGG_LIFT * curled, gp.position[2]);
    grey.object.scale.setScalar(1 - EGG_SHRINK * curled);
    const gFacing = settled || t > S.step[1] ? GREY_FRONT : g > .02 ? gp.yaw : t > S.blink[0] ? .3 : 0;
    greyHeading = settled ? GREY_FRONT : turnToward(greyHeading, gFacing, dt, 2.5);
    grey.object.rotation.y = greyHeading;
    const replay = again < 0 ? 0 : hold(again, [1, 3.8], .5);
    const mine = easy(idle, 0), dry = act(S.shake, .35), shy = act(S.look, .6);
    const blinking = !settled && t > S.blink[0] && t < S.blink[1] && ((t - S.blink[0]) % 1.1) < .14;
    grey.pose(dt, {
      curl: settled ? 0 : 1 - smooth(span(t, S.hatch)), walk: settled ? 0 : hold(t, [S.step[0], S.step[1] - .1], .25),
      flap: Math.max(replay, .7 * act([S.hatch[1] - .2, S.shake[0]], .3), .45 * act(S.preen, .4), .6 * act([S.welcome[0] + 3, S.welcome[1] - 1], .55)),
      shake: settled ? mine.shake : dry, lean: .5 * act([S.hatch[0] + .3, S.hatch[1] + .7], .3), hop: .8 * act([S.preen[0], S.preen[0] + 1.1], .2) * Math.abs(Math.sin((t - S.preen[0]) * 5)),
      look: settled ? mine.look : .4 * act([S.hatch[1] + .4, S.shake[0]], .3) * Math.sin((t - S.hatch[0]) * 2.4) + .55 * shy * Math.sin((t - S.look[0]) * 1.3),
      tilt: settled ? .15 + mine.tilt : .30 * act([S.blink[0] + .2, S.blink[1]], .4) * Math.sin(t * .9),
      bow: settled ? 0 : .5 * shy, peck: settled ? mine.peck : 0,
      lookUp: .3 * welcome,
      quack: Math.max(act([S.blink[0] + .8, S.blink[0] + 1.5], .15), act([S.preen[0], S.preen[0] + .9], .15), replay * .8),
      expression: settled || t > S.welcome[0] + .6 || replay > .2 ? 'happy' : t > S.look[0] ? 'sad' : t < S.blink[0] + .8 ? 'surprised' : 'happy',
      closed: !at(S.hatch[0]) || blinking,
    });

    // Down floats up from the shells as they break.
    const lastBreak = [...S.cracks, hatchAt].reduce((best, c) => (t >= c && t - c < 2 ? c : best), null);
    down.forEach((fluff, i) => {
      const k = lastBreak === null || settled ? -1 : (t - lastBreak) / 2;
      fluff.visible = k >= 0 && k < 1;
      if (!fluff.visible) return;
      const src = lastBreak === hatchAt ? L.bigEgg : L.eggs[S.cracks.indexOf(lastBreak)];
      fluff.position.set(src[0] + .4 * Math.sin(i * 2 + k * 3), .5 + 1.1 * k, src[1] + .4 * Math.cos(i * 2 + k * 3));
      fluff.scale.setScalar(.05 * (1 - k) + .01);
    });

    // Props: the yellow ducklings hop and peep, the burdock leaves bounce; the
    // dragonfly, the frog and the lilies look after themselves.
    const h = hopAll.update(dt);
    if (h >= 0) chicks.forEach((chick, i) => { chick.model.position.y += chick.scale * .25 * hold(h, [0, 1.8], .3) * Math.abs(Math.sin(h * 5 + i)); });
    const b = bounce.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.9], .45);
    set.burdock.leaves.forEach((leaf, i) => { leaf.rotation.x = leaf.userData.lean + .035 * Math.sin(idle * .9 + i) + .25 * bK * Math.sin(b * 5 + i); });
    for (const life of [dragonfly, frog, lilies]) life.update(dt);
    shadows?.update(dt);
  }
  // The egg rocks (a phase clock), then its top pops off and lands upside down beside it.
  function animateEgg(egg, t, settled, crackAt, wobbleFor, dt) {
    const shake = settled ? 0 : hold(t, [crackAt - wobbleFor, crackAt], .3);
    if (egg !== big) egg.crack(settled || t >= crackAt ? 0 : span(t, [crackAt - wobbleFor * .7, crackAt - .05]));
    egg.egg.rotation.set(.12 * shake * Math.sin(rock * .7), 0, .18 * shake * Math.sin(rock));
    // The top flies off in an arc at its own pace and lies upside down beside the nest's rim.
    const u = settled ? 1 : Math.max(0, Math.min(1, span(t, [crackAt, crackAt + .75]))), out = u * (2 - u);
    egg.cap.position.set(1.2 * egg.rx * out, egg.ry + 2.6 * u * (1 - u) - egg.ry * .55 * u, -.3 * out);
    egg.cap.rotation.set(0, 0, 2.6 * out);
  }

  function resetPose() {
    idle = rock = time = 0;
    motherHeading = 0;
    greyHeading = 0;
    chickHeadings.fill(0);
    for (const action of [flapAgain, storyTap, hopAll, bounce, dragonfly, frog, lilies, closeUps, set.air]) action.reset();
    shadows?.reset();
    for (const bird of [mother, grey, ...chicks]) bird.reset();
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { center: [-1, .2], half: 6.5, keep: node => !/Floating down|Crack/.test(node.name) });
  // (a tap while the reaction still plays only sounds again)
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    ...closeUps.target(HATCH_CLOSE_UPS[id], () => { if (!action.active) action.start(); sound(cue); }) });
  return Object.assign(template.complete({
    update, reset, music: MUSIC.hatch,
    tapTargets: [
      { ...grey, id: 'grey-duckling', object: greyHome, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...mother, id: 'mother-duck' },
      { id: 'yellow-ducklings', object: brood, hit: chicks[0].hit, onTap() { hopAll.start(); sound('peeps'); chicks.forEach(chick => chick.react()); } },
      prop('burdock', set.burdock.plant, 1.4, 1.4, bounce, 'rustle'),
      prop('frog', frog.object, .7, .2, frog, 'croak'),
      prop('dragonfly', dragonfly.object, .7, 0, dragonfly, 'buzz'),
      prop('water-lilies', lilies.object, 1, .1, lilies, 'bloom'),
    ].map(toTapTarget),
  }), { watch: film });
}
