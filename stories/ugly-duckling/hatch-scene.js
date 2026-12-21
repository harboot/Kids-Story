import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { createBird } from './birds.js';
import { heroPose } from './camera-track.js';
import { addLilyPad } from './flora.js';
import { metadata } from './metadata.js';
import { createMoatBank, MOAT, moatGround } from './moat.js';
import { addSkyDome } from './sky.js';

// Scene 1: Mother Duck's nest on the moat bank, an early summer morning. She sits on
// her eggs, stands and steps aside: the four small eggs crack one by one and yellow
// ducklings pop out, "peep!". The big egg at the back of the nest is still whole; she
// knocks on it with her beak, it rocks, and out tumbles a big grey duckling who blinks
// and smiles (his face close up, about 3.5 s). His brothers and sisters tilt their
// heads, puzzled; Mother Duck leans in to welcome him. The camera stands on one spot
// on the bank and turns in place; the opening's camera visits each beat close up.
export const HATCH_STEPS = Object.freeze({
  rise: [.6, 1.2], walk: [1.2, 2.3], cracks: [2.8, 3.4, 4, 4.6], approach: [5, 5.6], knock: [5.6, 6.6], back: [6.7, 7.4],
  wobble: [6.4, 7.6], hatch: [7.6, 8.6], blink: [8.6, 10], step: [9.4, 10.4], wonder: [9.6, 11.6], welcome: [10.4, 11.8], settle: 12,
});
const S = HATCH_STEPS;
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
// The frog sits on top of its stone (stone top about .5; moat.js addStone size .6, y -.1), not sunk into it.
const FROG_Y = .46;
const WELCOME_WALK = .8;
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

// The camera orbits round the grey duckling where he stands at the end. The burdock leaves
// behind the nest would hide him from the north, so the turn stays on the open south side.
export const HATCH_POSE = heroPose([L.grey.out[0], .8, L.grey.out[2]], [2, 1.5, 2.75], { distance: 4.5, height: 1, turnRange: [-70, 30] });
const BIG = [L.bigEgg[0], 0, L.bigEgg[1]];
const EGG_LIFT = .14, EGG_SHRINK = .22;
const MOTHER_TO_EGG = yawTo(L.mother.knock, BIG);
const MOTHER_TO_GREY = turnPart(yawTo(L.mother.welcome, L.grey.out), yawTo(L.mother.welcome, HATCH_POSE.position), .5);
const GREY_FRONT = turnPart(yawTo(L.grey.out, HATCH_POSE.position), yawTo(L.grey.out, L.mother.welcome), .15);
export const HATCH_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The moat in the morning from the south bank: lily pads, reeds and the willow.
    { t: 0, look: [-5, 1, -.5], angle: .72, distance: 5.3, height: .5 },
    // Mother Duck on her nest under the burdock leaves; she stands and steps aside.
    { t: 1.7, look: [0, .75, 0], angle: .35, distance: 3.6, height: .75 },
    // The small eggs crack one by one: yellow ducklings pop out.
    { t: 3, look: [.1, .5, 0], angle: .55, distance: 2.8, height: .9 },
    { t: 4.5, look: [.6, .5, .1], angle: .9, distance: 2.6, height: .9 },
    // She knocks on the big egg at the back of the nest: her beak and the egg from the front.
    { t: 5.9, look: [-.4, .75, -.7], angle: -.2, distance: 2.6, height: .6 },
    // It rocks, cracks, and the grey duckling tumbles out.
    { t: 7.3, look: [0, .75, -.75], angle: .12, distance: 2.5, height: .55 },
    { t: 8.3, look: [.05, .9, -.6], angle: .2, distance: 2.2, height: .45 },
    // His face: he blinks and smiles, then steps out of the nest.
    { t: 9.4, look: [.2, 1, .2], angle: .35, distance: 2, height: .35 },
    // The yellow ducklings tilt their heads; Mother Duck welcomes him.
    { t: 10.8, look: [-.1, .8, .1], angle: .75, distance: 3.4, height: .7 },
  ],
});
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

export function createHatchScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'hatch'),
    renderScene: scene, ...HATCH_POSE, intro: HATCH_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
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

  // A dragonfly that darts over the water, and a frog on its stone.
  const dragonfly = addGroup(THREE, scene, 'Dragonfly', MOAT.dragonfly.x, 1.2, MOAT.dragonfly.z);
  mesh(box, matte(0x2f7ab8), 0, 0, 0, .05, .05, .42, dragonfly);
  mesh(round, matte(0x3a9ad0), 0, .01, .22, .06, .06, .06, dragonfly);
  const dragonWings = [-1, 1].map(side => {
    const wing = addGroup(THREE, dragonfly, 'Dragonfly wing', side * .03, .03, .05);
    const film = new THREE.MeshLambertMaterial({ color: 0xdff4ff, transparent: true, opacity: .6 });
    mesh(box, film, side * .2, 0, 0, .4, .01, .09, wing);
    mesh(box, film, side * .18, 0, -.12, .34, .01, .08, wing);
    return wing;
  });
  const frog = addGroup(THREE, scene, 'Frog', MOAT.frogStone.x, FROG_Y, MOAT.frogStone.z, .9);
  const green = matte(0x5fa84a);
  mesh(round, green, 0, .14, 0, .24, .15, .27, frog);
  mesh(round, matte(0xd8e8a0), 0, .1, .1, .18, .1, .18, frog);
  for (const side of [-1, 1]) {
    mesh(round, green, side * .13, .27, .14, .09, .09, .09, frog);
    mesh(round, matte(0x1f2a1a), side * .15, .3, .2, .04, .04, .04, frog);
    mesh(round, green, side * .22, .06, -.1, .14, .06, .12, frog);
  }
  // A lily pad flower that opens, and a fish that leaps beside it.
  const lilies = addGroup(THREE, scene, 'Water lilies', MOAT.lilies.x, 0, MOAT.lilies.z);
  addLilyPad(THREE, kit, lilies, 0, .03, 0, .6);
  addLilyPad(THREE, kit, lilies, .9, .03, .5, .45);
  const bloom = addGroup(THREE, lilies, 'Lily flower', 0, .05, 0);
  for (let k = 0; k < 6; k++) {
    const petal = addGroup(THREE, bloom, 'Lily petal', 0, 0, 0, k * 1.047);
    mesh(round, matte(0xfbe4ee), 0, .06, .12, .07, .04, .13, petal);
  }
  mesh(round, matte(0xf6d24a), 0, .07, 0, .06, .04, .06, bloom);
  const fish = addGroup(THREE, scene, 'Leaping fish', MOAT.lilies.x + .5, 0, MOAT.lilies.z + 1.1, 1.2);
  mesh(round, matte(0xf29a3a), 0, 0, 0, .09, .14, .28, fish);
  mesh(kit.facet, matte(0xf2b45a), 0, 0, -.3, .02, .12, .1, fish);
  // Soft down floating up as the shells break.
  const down = Array.from({ length: 6 }, () => {
    const fluff = mesh(round, matte(0xfffaf0), 0, 0, 0, .05, .04, .05, scene);
    fluff.name = 'Floating down';
    return fluff;
  });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !grey.busy && !mother.busy });
  const flapAgain = createActionClock(GREY_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: GREY_REPLAY,
    ready: () => clock.settled && !flapAgain.active,
    playing: () => flapAgain.active,
    start() { flapAgain.start(); sound('cheep'); },
    react() { grey.onTap(); },
  });
  const hopAll = createActionClock(2.2), bounce = createActionClock(2.3), leap = createActionClock(2.2);
  const dart = createActionClock(2.6), openUp = createActionClock(2.4);
  let motherHeading = 0, greyHeading = 0, idle = 0, rock = 0, buzz = 0;
  const chickHeadings = chicks.map(() => 0);

  function update(dt) {
    idle += dt;
    rock += dt * 12;
    buzz += dt * 22;
    const t = clock.update(dt), again = flapAgain.update(dt), settled = clock.settled;
    const at = step => settled || t >= step;
    if (!reducedMotion()) {
      if (clock.passed(S.rise[0])) sound('quack');
      S.cracks.forEach(c => { if (clock.passed(c - .5)) sound('crack'); if (clock.passed(c)) sound('peep'); });
      if (clock.passed(S.knock[0] + .1)) sound('knock');
      if (clock.passed(S.wobble[1] - .5)) sound('hatch');
      if (clock.passed(S.blink[0])) sound('cheep');
      if (clock.passed(S.wonder[0])) sound('wonder');
      if (clock.passed(S.welcome[0] + .3)) sound('welcome');
    }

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
    const welcome = settled ? .35 : hold(t, [S.welcome[0], S.settle + 1], .6);
    mother.pose(dt, {
      sit: settled ? 0 : 1 - smooth(span(t, S.rise)), walk: walking,
      peck: knocking * (.55 + .45 * Math.abs(Math.sin((t - S.knock[0]) * Math.PI * 2))),
      look: settled ? 0 : .5 * hold(t, [S.cracks[0] - .3, S.cracks[3] + .6], .4) * Math.sin((t - S.cracks[0]) * 1.1),
      bow: .45 * welcome, spread: .5 * hold(t, [S.welcome[0], S.welcome[1]], .6),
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
        quack: settled ? 0 : hold(t, [c, c + .5], .1), expression: wonder > .3 ? 'surprised' : 'happy',
      });
    });

    // The big egg rocks harder after Mother's knock, cracks, and the grey duckling tumbles out.
    const hatchAt = S.hatch[0];
    animateEgg(big, t, settled, hatchAt, S.wobble[1] - S.wobble[0], dt);
    big.cracks.visible = at(S.knock[0] + .4);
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
      flap: Math.max(replay, settled ? 0 : .7 * hold(t, [S.hatch[1] - .2, S.blink[0] + .8], .3)),
      look: settled ? 0 : .4 * hold(t, [S.hatch[0] + .4, S.blink[0] + .2], .3) * Math.sin((t - S.hatch[0]) * 2.4),
      tilt: settled ? .15 : .3 * hold(t, [S.blink[0] + .2, S.blink[1]], .4),
      bow: settled ? 0 : .3 * hold(t, [S.wonder[0] + .4, S.welcome[0] + .2], .4),
      lookUp: .3 * welcome,
      quack: Math.max(settled ? 0 : hold(t, [S.blink[0], S.blink[0] + .6], .15), replay * .8),
      expression: settled || t > S.welcome[0] || replay > .2 ? 'happy' : t > S.wonder[0] + .4 ? 'sad' : 'happy',
      closed: blinking,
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

    // The dragonfly patrols over the water; a tap sends it on a wide loop.
    const d = dart.update(dt), dK = d < 0 ? 0 : hold(d, [0, 1.9], .5);
    const a = idle * .6 + (d < 0 ? 0 : Math.PI * 2 * smooth(d / 2.4)); // one full loop: no jump when it ends
    dragonfly.position.set(MOAT.dragonfly.x + Math.cos(a) * (.8 + 1.4 * dK), 1.1 + .2 * Math.sin(idle * 1.7) + .6 * dK, MOAT.dragonfly.z + Math.sin(a) * (.8 + 1.4 * dK));
    dragonfly.rotation.y = -a;
    dragonWings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * .22 * Math.sin(buzz); });

    // Props: the yellow ducklings hop and peep, the burdock leaves bounce, the frog
    // leaps, the lily opens while a fish jumps.
    const h = hopAll.update(dt);
    if (h >= 0) chicks.forEach((chick, i) => { chick.model.position.y += chick.scale * .25 * hold(h, [0, 1.8], .3) * Math.abs(Math.sin(h * 5 + i)); });
    const b = bounce.update(dt), bK = b < 0 ? 0 : hold(b, [0, 1.9], .45);
    set.burdock.leaves.forEach((leaf, i) => { leaf.rotation.x = leaf.userData.lean + .03 * Math.sin(idle * .9 + i) + .25 * bK * Math.sin(b * 5 + i); });
    const f = leap.update(dt), fK = f < 0 ? 0 : hold(f, [0, 1.8], .35);
    frog.position.y = FROG_Y + .7 * fK * Math.sin(Math.PI * Math.min(1, Math.max(0, f / 1.8)));
    frog.rotation.y = .9 + (f < 0 ? 0 : Math.PI * 2 * smooth(f / 2.2)); // a full turn in the air
    const o = openUp.update(dt), oK = o < 0 ? 0 : hold(o, [0, 2], .5);
    bloom.children.forEach((petal, i) => { if (petal.name === 'Lily petal') petal.rotation.x = -.5 * oK - .05 * Math.sin(idle + i); });
    bloom.scale.setScalar(1 + .4 * oK);
    fish.visible = o >= 0 && o < 1.4;
    if (fish.visible) { const k = o / 1.4; fish.position.y = -.1 + .9 * Math.sin(Math.PI * k); fish.rotation.x = -1.2 + 2.4 * k; }
  }
  // The egg rocks (a phase clock), then its top pops off and lands upside down beside it.
  function animateEgg(egg, t, settled, crackAt, wobbleFor, dt) {
    const shake = settled ? 0 : hold(t, [crackAt - wobbleFor, crackAt], .3);
    egg.egg.rotation.set(.12 * shake * Math.sin(rock * .7), 0, .18 * shake * Math.sin(rock));
    const u = settled ? 1 : smooth(span(t, [crackAt, crackAt + .8]));
    egg.cap.position.set(.6 * egg.rx * 2 * u, egg.ry + .7 * Math.sin(Math.PI * u) - egg.ry * .55 * u, -.3 * u);
    egg.cap.rotation.set(0, 0, 2.6 * u);
  }

  function reset() {
    idle = rock = buzz = 0;
    motherHeading = 0;
    greyHeading = 0;
    chickHeadings.fill(0);
    for (const action of [clock, flapAgain, storyTap, hopAll, bounce, leap, dart, openUp]) action.reset();
    for (const bird of [mother, grey, ...chicks]) bird.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...grey, id: 'grey-duckling', object: greyHome, cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...mother, id: 'mother-duck' },
      { id: 'yellow-ducklings', object: brood, hit: chicks[0].hit, onTap() { hopAll.start(); sound('peeps'); chicks.forEach(chick => chick.react()); } },
      prop('burdock', set.burdock.plant, 1.4, 1.4, bounce, 'rustle'),
      prop('frog', frog, .7, .2, leap, 'croak'),
      prop('dragonfly', dragonfly, .7, 0, dart, 'buzz'),
      prop('water-lilies', lilies, 1, .1, openUp, 'bloom'),
    ].map(toTapTarget),
  });
}
