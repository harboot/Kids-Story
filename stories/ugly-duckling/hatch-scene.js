import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { heroPose } from './camera-track.js';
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

/** An egg in the nest: a bottom half with a jagged rim and a top that pops off. */
function makeEgg(THREE, kit, parent, name, x, z, rx, ry, color, spots) {
  const { mesh, matte, facet } = kit;
  const egg = addGroup(THREE, parent, name, x, NEST_FLOOR, z);
  const shell = matte(color);
  // The inside of the shell, so a broken half reads as a cup and not a see-through ring.
  const inside = new THREE.MeshLambertMaterial({ color: new THREE.Color(color).multiplyScalar(.82), side: THREE.BackSide, flatShading: true });
  const bottom = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  const top = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  // Shell shards: thin triangles standing on the rim, all pointing up (a zigzag edge).
  const shard = new THREE.ConeGeometry(1, 1, 3).translate(0, .5, 0);
  const lower = addGroup(THREE, egg, 'Egg bottom', 0, ry, 0);
  mesh(bottom, shell, 0, 0, 0, rx, ry, rx, lower);
  mesh(bottom, inside, 0, 0, 0, rx * .99, ry * .99, rx * .99, lower);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    mesh(shard, shell, Math.cos(a) * rx * .96, -.01, Math.sin(a) * rx * .96, rx * .15, rx * (i % 2 ? .2 : .32), rx * .05, lower).rotation.y = -a;
  }
  const cap = addGroup(THREE, egg, 'Egg top', 0, ry, 0);
  mesh(top, shell, 0, 0, 0, rx, ry, rx, cap);
  mesh(top, inside, 0, 0, 0, rx * .99, ry * .99, rx * .99, cap);
  if (spots) for (let i = 0; i < 7; i++) {
    const a = i * 2.4, h = (i % 3) * .3 - .3, rr = Math.sqrt(1 - h * h);
    mesh(facet, matte(spots), Math.cos(a) * rx * rr * .98, h * ry, Math.sin(a) * rx * rr * .98, rx * .14, rx * .12, rx * .14, h > 0 ? cap : lower);
  }
  // Crack lines that show once the egg starts to break.
  const cracks = addGroup(THREE, egg, 'Egg cracks', 0, ry, 0);
  for (let i = 0; i < 4; i++) {
    const a = i * .5 - .7;
    mesh(kit.box, matte(0x5a5048), Math.sin(a) * rx * 1.01, (i % 2 ? .05 : -.05) * ry, Math.cos(a) * rx * 1.01, rx * .32, .02, .02, cracks).rotation.set(0, a + Math.PI / 2, i % 2 ? .6 : -.6);
  }
  cracks.visible = false;
  return { egg, cap, lower, cracks, rx, ry };
}

export function createHatchScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hatch'),
    renderScene: scene, ...HATCH_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xd8ecf4, fog: [26, 80], fogColor: 0xe4f0ee,
    hemisphere: [0xfff6e0, 0x7a9a5a, 1.9],
    sun: { color: 0xfff0cc, intensity: 2, position: [8, 9, 6] },
  });
  // An early summer morning: clear blue overhead, warm cream at the horizon, the sun low in the east.
  addSkyDome(THREE, scene, { top: 0x6aaee6, horizon: 0xfbeed2, below: 0xe4f0ee,
    sun: { direction: [1, .22, .35], color: 0xfffbe6, glow: 0xffe6a0, size: 4 } });
  const sound = createStorySound(audio);
  const set = createMoatBank(THREE, scene, kit);

  // Eggs: four small cream ones under Mother Duck, and the big speckled grey one.
  // The yellow ducklings and their eggs answer a tap together.
  const brood = addGroup(THREE, scene, 'Yellow ducklings');
  const eggs = L.eggs.map(([x, z], i) => makeEgg(THREE, kit, brood, 'Small egg', x, z, .19, .25, 0xf6efd8, i % 2 ? 0xe6dcc0 : null));
  // The grey duckling and his big egg share one tap target: until he hatches he waits
  // curled up inside it (the shell stays in the nest afterwards).
  const greyHome = addGroup(THREE, scene, 'Grey duckling and his egg');
  const big = makeEgg(THREE, kit, greyHome, 'Big egg', L.bigEgg[0], L.bigEgg[1], .5, .72, 0xb8b6a8, 0x8e8a80);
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

  const flapAgain = createActionClock(GREY_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: GREY_REPLAY,
    ready: () => !film.playing && !flapAgain.active,
    playing: () => flapAgain.active,
    start() { flapAgain.start(); sound('cheep'); },
    react() { grey.onTap(); },
  });
  const hopAll = createActionClock(2.2), bounce = createActionClock(2.3);
  let motherHeading = 0, greyHeading = 0, idle = 0, rock = 0, time = 0;
  const chickHeadings = chicks.map(() => 0);
  const film = createHatchFilm({ setTime(t) { time = t; }, resetPose, sound });

  function update(dt) {
    idle += dt;
    rock += dt * 12;
    const settled = !film.playing, t = settled ? S.settle : time, again = flapAgain.update(dt);
    const at = step => settled || t >= step;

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
    else if (t >= S.back[1]) { spot = L.mother.side; facing = yawTo(L.mother.side, BIG); }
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
    mother.pose(dt, {
      sit: settled ? 0 : 1 - smooth(span(t, S.rise)), walk: walking,
      peck: knocking * (.55 + .45 * Math.abs(Math.sin((t - S.knock[0]) * Math.PI * 2))),
      look: settled ? 0 : .5 * hold(t, [S.cracks[0] - .3, S.cracks[3] + .6], .4) * Math.sin((t - S.cracks[0]) * 1.1),
      bow: .45 * welcome, spread: settled ? .15 : .5 * hold(t, [S.welcome[0], S.welcome[1]], .8),
      quack: settled ? 0 : hold(t, [S.rise[0], S.rise[0] + .6], .15) + hold(t, [S.welcome[0] + .3, S.welcome[0] + 1.2], .2),
      expression: 'happy',
    });

    // The small eggs: each rocks, cracks, its top pops off and a yellow duckling pops out
    // and hops to its place.
    eggs.forEach((egg, i) => {
      const c = S.cracks[i], chick = chicks[i];
      animateEgg(egg, t, settled, c, .8, dt);
      // Until it hatches, the duckling waits curled up inside its closed shell.
      const hop = settled ? 1 : smooth(span(t, [c + .9, c + 1.6]));
      const [ex, ez] = L.eggs[i], [cx, cz] = L.chicks[i];
      const x = ex + (cx - ex) * hop, z = ez + (cz - ez) * hop;
      chick.object.position.set(x, footY(x, z) + .25 * Math.sin(Math.PI * hop), z);
      const want = at(S.wonder[0]) ? yawTo([x, 0, z], grey.object.position.toArray()) : hop > .02 && hop < .98 ? Math.atan2(cx - ex, cz - ez) : hop >= .98 ? .5 : 0;
      chickHeadings[i] = settled ? want : turnToward(chickHeadings[i], want, dt, 4);
      chick.object.rotation.y = chickHeadings[i];
      const wonder = settled ? .6 : hold(t, [S.wonder[0] + i * .15, S.settle + 1], .5);
      chick.pose(dt, {
        curl: settled ? 0 : 1 - smooth(span(t, [c, c + .5])), hop: settled ? 0 : Math.sin(Math.PI * Math.max(0, Math.min(1, hop))),
        tilt: (i % 2 ? 1 : -1) * wonder, flap: settled ? 0 : hold(t, [c + .3, c + 1], .3) * .6,
        quack: settled ? 0 : hold(t, [c, c + .5], .1), expression: wonder > .3 ? 'surprised' : 'happy', closed: !at(c),
      });
    });

    // The big egg rocks harder after Mother's knock, cracks, and the grey duckling tumbles out.
    const hatchAt = S.hatch[0];
    animateEgg(big, t, settled, hatchAt, S.wobble[1] - S.wobble[0], dt);
    big.cracks.visible = at(S.knock[0] + 1.0);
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
    const blinking = !settled && t > S.blink[0] && t < S.blink[1] && ((t - S.blink[0]) % 1.1) < .14;
    grey.pose(dt, {
      curl: settled ? 0 : 1 - smooth(span(t, S.hatch)), walk: settled ? 0 : hold(t, [S.step[0], S.step[1] - .1], .25),
      flap: Math.max(replay, settled ? 0 : .7 * hold(t, [S.hatch[1] - .2, S.blink[0] + .8], .3), .34 * hold(t, [64, 67], .55)),
      look: settled ? 0 : .4 * hold(t, [S.hatch[0] + .4, S.blink[0] + .2], .3) * Math.sin((t - S.hatch[0]) * 2.4),
      tilt: settled ? .15 : .30 * hold(t, [S.blink[0] + .2, S.blink[1]], .4) * Math.sin(t*.9),
      bow: settled ? 0 : .3 * hold(t, [S.wonder[0] + .4, S.welcome[0] + .2], .4),
      lookUp: .3 * welcome,
      quack: Math.max(settled ? 0 : hold(t, [S.blink[0], S.blink[0] + .6], .15), replay * .8),
      expression: settled || t > S.welcome[0] || replay > .2 ? 'happy' : t > S.wonder[0] + .4 ? 'sad' : 'happy',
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
    set.burdock.leaves.forEach((leaf, i) => { leaf.rotation.x = leaf.userData.lean + .03 * Math.sin(idle * .9 + i) + .25 * bK * Math.sin(b * 5 + i); });
    for (const life of [dragonfly, frog, lilies]) life.update(dt);
  }
  // The egg rocks (a phase clock), then its top pops off and lands upside down beside it.
  function animateEgg(egg, t, settled, crackAt, wobbleFor, dt) {
    const shake = settled ? 0 : hold(t, [crackAt - wobbleFor, crackAt], .3);
    egg.egg.rotation.set(.12 * shake * Math.sin(rock * .7), 0, .18 * shake * Math.sin(rock));
    const u = settled ? 1 : smooth(span(t, [crackAt, crackAt + .8]));
    egg.cap.position.set(.6 * egg.rx * 2 * u, egg.ry + .7 * Math.sin(Math.PI * u) - egg.ry * .55 * u, -.3 * u);
    egg.cap.rotation.set(0, 0, 2.6 * u);
  }

  function resetPose() {
    idle = rock = time = 0;
    motherHeading = 0;
    greyHeading = 0;
    chickHeadings.fill(0);
    for (const action of [flapAgain, storyTap, hopAll, bounce, dragonfly, frog, lilies]) action.reset();
    for (const bird of [mother, grey, ...chicks]) bird.reset();
    update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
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
