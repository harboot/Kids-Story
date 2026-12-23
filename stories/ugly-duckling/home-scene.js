import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { aimKey, createSplinePath, heroPose } from './camera-track.js';
import { addAppleTree } from './flora.js';
import { metadata } from './metadata.js';
import { createPark, parkGround } from './park.js';
import { createCrumbs, createPerson } from './people.js';
import { addSkyDome } from './sky.js';
import { createRipples, createSplash } from './water-effects.js';

// Scene 10: the park lake again, in the golden light of the evening, under blossoming
// apple trees. The three swans swim once round him in a circle; one bows, "Come with us".
// They run over the water and fly together, he in front with a swan at either wing (the
// main moment, about 5 s), one wide loop over the lake while the children cheer. Then they
// land side by side: he is home. The camera stands low on the north side and turns after
// them; afterwards it orbits round him.
export const HOME_STEPS = Object.freeze({
  circle: [.3, 4.4], invite: [4.3, 6], nod: [5.1, 6.1], fly: [6.4, 12.4], cheer: [7.4, 11.2], land: 12.35, cuddle: [12.4, 13.8], settle: 13.8,
});
const S = HOME_STEPS;
const WATER = .014, VIEW = 2.55; // VIEW: the side the end pose looks from (north, a little east)
export const HOME_LAYOUT = Object.freeze({
  home: [0, 0, -3.4],
  // The swans' places round him: angles from the camera's side, so none hides him.
  places: [1.3, 2.85, -1.3], radius: 2.6,
  // Where each flies beside him: [side, ahead, up].
  wings: [[2.7, -.9, -.1], [-.6, -3.4, .15], [-2.7, -.2, -.1]],
  flight: [[0, 0, -3.4], [2.6, .8, -4.2], [5, 2.3, -3.4], [5.2, 3.3, -.8], [2.6, 3.9, .8], [-.9, 3.8, 1], [-4, 3.2, .2], [-5.4, 2.2, -1.8], [-4.4, 1.1, -3.5], [-2.3, .3, -3.6], [0, 0, -3.4]],
  girl: [-3, 0, 3.1], boy: [-1.5, 0, 3.4],
  trees: [[3.2, 5.4, 4.4], [-5, 6.8, 4.8], [8.6, 4.6, 4.6]], // the first shakes on a tap
  boat: [1.8, .4],
});
const L = HOME_LAYOUT, H = L.home;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const flightPath = createSplinePath(L.flight);
/** An even pace with a soft start and stop (a smoothstep would rush the middle of the loop). */
const cruise = (k, a = .16) => { k = Math.max(0, Math.min(1, k)); return k < a ? k * k / (2 * a * (1 - a)) : k > 1 - a ? 1 - (1 - k) ** 2 / (2 * a * (1 - a)) : (k - a / 2) / (1 - a); };
const placeOf = (i, turn = 0, far = 1) => { const a = VIEW + L.places[i] + turn, r = L.radius * far; return [H[0] + Math.sin(a) * r, 0, H[2] + Math.cos(a) * r]; };

/** The height the camera must clear: the park's, with the apple trees. */
export function homeGround(x, z) {
  for (const [tx, tz, h] of L.trees) if (Math.hypot(x - tx, z - tz) < 2) return h;
  return parkGround(x, z);
}

export const HOME_POSE = heroPose([H[0], .85, H[2]], [H[0] + Math.sin(VIEW), 2.1, H[2] + Math.cos(VIEW)], { distance: 6, height: 1.3, orbitGround: homeGround });
const REST_YAW = VIEW - .5; // three-quarters to the camera
// The camera turns after the flock from the north bank, coming a little closer while they are far.
const followKey = (t, eye) => { const [x, y, z] = flightPath.progress(cruise(span(t + .08, S.fly))).position; return aimKey(t, eye, [x, y + .9, z]); };
export const HOME_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The swans swim round him in the evening light.
    { t: 0, look: [H[0], 1, H[2]], angle: 2.2, distance: 5.8, height: 1.8 },
    { t: 2.4, look: [H[0], 1.1, H[2]], angle: 2.95, distance: 5.6, height: 1.2 },
    // One of them bows: "Come with us."
    { t: 5, look: [1.1, 1.35, -3.1], angle: 2.75, distance: 4, height: .5 },
    // Off they go, over the lake and the cheering children, and round again.
    followKey(6.7, [2.2, 2.4, -8.8]), followKey(7.7, [1.4, 2.6, -8.4]), followKey(8.7, [.6, 2.8, -7.4]),
    followKey(9.7, [.6, 2.8, -7.2]), followKey(10.7, [1.4, 2.6, -8]), followKey(11.6, [2.4, 2.3, -8.6]),
    // Home, side by side.
    { t: 12.8, look: [H[0], 1.1, H[2]], angle: VIEW + .1, distance: 4.9, height: .8 },
  ],
});
// His story tap: the others make room and he opens his great white wings.
export const WINGS_REPLAY = Object.freeze({
  duration: 5.2, fromPose: true, absolute: true,
  keys: [
    { t: 1.4, look: [H[0], 1.2, H[2]], angle: REST_YAW + .25, distance: 4.6, height: .6 },
    { t: 3.8, look: [H[0], 1.25, H[2]], angle: REST_YAW + .1, distance: 4.4, height: .4 },
  ],
});

/** A little boat folded from paper, its keel at y = 0, bow toward +z. */
function makeBoat(THREE, kit, parent) {
  const boat = addGroup(THREE, parent, 'Paper boat', L.boat[0], WATER, L.boat[1]);
  const float = addGroup(THREE, boat, 'Boat hull');
  const paper = (color, triangles) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(triangles.flat(2), 3));
    geometry.computeVertexNormals();
    const material = kit.matte(color).clone();
    material.side = THREE.DoubleSide;
    kit.mesh(geometry, material, 0, 0, 0, 1, 1, 1, float);
  };
  const bow = [0, .42, .72], stern = [0, .42, -.72], top = [0, .84, 0];
  for (const s of [-1, 1]) {
    const f = [s * .13, -.04, .34], b = [s * .13, -.04, -.34], rim = [s * .34, .3, 0];
    paper(0xfdfaf0, [[bow, f, rim], [f, b, rim], [b, stern, rim]]);
    paper(s < 0 ? 0xf0ece0 : 0xfaf6ea, [[top, [0, .1, .36], [s * .1, .1, 0]], [top, [s * .1, .1, 0], [0, .1, -.36]]]);
  }
  paper(0xe8604e, [[top, [0, 1.12, 0], [0, .98, -.3]]]); // a red pennant
  kit.mesh(kit.box, kit.matte(0x9a7a56), 0, .97, 0, .02, .32, .02, float);
  return { boat, float };
}

export function createHomeScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'home'),
    renderScene: scene, ...HOME_POSE, intro: HOME_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xf6dcc0, fog: [32, 92], fogColor: 0xf8e0c4,
    hemisphere: [0xfff0dc, 0x98a878, 1.75],
    sun: { color: 0xffd9a0, intensity: 2.3, position: [-7, 7, -8] }, // on the side we look from: the swans glow
  });
  // Early evening: soft blue overhead, peach and gold low in the west where the sun goes down.
  addSkyDome(THREE, scene, { top: 0x78a4e0, horizon: 0xffd6a4, below: 0xf8e0c4,
    sun: { direction: [-.95, .2, .5], color: 0xfff6dc, glow: 0xffc070, size: 5 } });
  const sound = createStorySound(audio);
  createPark(THREE, scene, kit);

  const hero = createBird(THREE, scene, kit, 'ugly', H[0], H[2], 0, sound, { growth: 1, name: 'New swan', tapSound: 'trumpet' });
  const flock = addGroup(THREE, scene, 'Three swans');
  const swans = L.places.map(() => createBird(THREE, scene, kit, 'swan', 0, 0, 0, sound, { tapSound: 'trumpet', parent: flock }));
  for (const bird of [hero, ...swans]) bird.object.rotation.order = 'YXZ';
  const kids = addGroup(THREE, scene, 'Children');
  const girl = createPerson(THREE, scene, kit, 'girl', L.girl[0], L.girl[2], Math.PI - .35, sound, { tapSound: 'giggle', parent: kids });
  const boy = createPerson(THREE, scene, kit, 'boy', L.boy[0], L.boy[2], Math.PI - .15, sound, { tapSound: 'giggle', parent: kids });
  const crumbs = createCrumbs(THREE, kit, scene, L.boy);

  // Blossoming apple trees on the bank, petals drifting down and lying on the water.
  const shaker = addGroup(THREE, scene, 'Shaking apple tree', L.trees[0][0], 0, L.trees[0][1]);
  addAppleTree(THREE, kit, shaker, 0, 0, L.trees[0][2], { yaw: .7 });
  L.trees.slice(1).forEach(([x, z, h], i) => addAppleTree(THREE, kit, scene, x, z, h, { yaw: i * 2 }));
  const blossom = [0xfff6fa, 0xf6c6d6, 0xffffff];
  const drift = addGroup(THREE, scene, 'Falling petals');
  const petals = Array.from({ length: 26 }, (_, i) => {
    const petal = mesh(round, matte(blossom[i % 3]), 0, 0, 0, .07, .015, .06, drift);
    petal.name = 'Petal';
    // Most fall under the tree; the rest sail out over the lake.
    const near = i % 2 === 0, a = i * 2.39996;
    return { petal, x: (near ? L.trees[0][0] : 0) + Math.sin(a) * (.6 + (i % 5) * .7), z: (near ? L.trees[0][1] : -3) + Math.cos(a) * (.6 + (i % 4) * .8), near, phase: (i * .618) % 1, speed: .13 + (i % 3) * .025 };
  });
  for (let i = 0; i < 18; i++) {
    const a = i * 2.39996, r = 1.6 + (i % 6) * .8;
    mesh(round, matte(blossom[i % 3]), Math.sin(a) * r * 1.3, .03, -3.6 + Math.cos(a) * r * .85, .09, .012, .07, scene).rotation.y = a;
  }

  const { boat, float } = makeBoat(THREE, kit, scene);
  const boatRipples = createRipples(THREE, kit, scene, { name: 'Boat ripples', count: 2, size: .7 });
  const ripples = [hero, ...swans].map((_, i) => createRipples(THREE, kit, scene, { name: `Swan ripples ${i + 1}`, count: 2, size: 1.3 }));
  const splashes = [hero, ...swans].map(() => createSplash(THREE, kit, scene, { size: 1.2, drops: 8 }));

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !hero.busy });
  const wingsWide = createActionClock(WINGS_REPLAY.duration), again = createActionClock(5.2);
  const storyTap = createStoryTap({
    plan: WINGS_REPLAY,
    ready: () => clock.settled && !wingsWide.active && !again.active,
    playing: () => wingsWide.active,
    start() { wingsWide.start(); sound('takeoff'); },
    react() { hero.onTap(); },
  });
  const toss = createActionClock(2.6), shake = createActionClock(2.6), sail = createActionClock(3.4);
  let idle = 0, heading = 0;
  const headings = swans.map(() => 0);

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), settled = clock.settled;
    if (!reducedMotion()) {
      if (clock.passed(S.circle[0] + .2)) sound('wonder');
      if (clock.passed(S.invite[0] + .3)) sound('trumpet');
      if (clock.passed(S.fly[0])) sound('takeoff');
      if (clock.passed(S.cheer[0] + .2)) sound('clap');
      if (clock.passed(S.fly[0] + 3)) sound('trumpet');
      if (clock.passed(S.land)) sound('splash');
      if (clock.passed(S.cuddle[0] + .4)) sound('welcome');
    }
    const w = wingsWide.update(dt), wide = w < 0 ? 0 : hold(w, [.7, 3.7], .7);
    const r = again.update(dt), round = r < 0 ? 0 : smooth(span(r, [.2, 5]));

    // The loop over the lake: he follows the path, the swans keep their places beside him.
    const u = settled ? 1 : cruise(span(t, S.fly)), flying = u > 0 && u < 1, q = flightPath.progress(u);
    const aloft = flying ? smooth(Math.min(u / .13, (1 - u) / .1)) : 0; // wings beating
    const apart = flying ? smooth(Math.min(u, 1 - u) / .2) : 0; // spread out into formation
    const pitch = flying ? -Math.max(-.4, Math.min(.4, q.pitch)) * .6 * aloft : 0;
    const nod = settled ? 0 : hold(t, S.nod, .35), circling = settled ? 0 : hold(t, S.circle, .5);
    const cuddle = settled ? 1 : smooth(span(t, S.cuddle)), glide = flying ? smooth((u - .78) / .12) : 0;
    const bobbing = i => (1 - aloft) * .018 * Math.sin(idle * 1.2 + i * 1.6);

    hero.object.position.set(q.position[0], q.position[1] + WATER + bobbing(0), q.position[2]);
    const facing = flying ? q.yaw : REST_YAW + (!settled && t > S.invite[0] && t < S.fly[0] ? -.6 : 0); // turns to the swan that asks
    heading = t === 0 || settled && dt === 0 ? facing : turnToward(heading, facing, dt, 3);
    hero.object.rotation.set(pitch, heading, 0);
    hero.pose(dt, {
      swim: 1 - aloft, fly: aloft * (1 - .6 * glide), spread: Math.max(wide, .9 * aloft), flap: .55 * wide,
      look: .55 * circling * Math.sin((t - S.circle[0]) * 1.5) + (r < 0 ? 0 : .5 * hold(r, [.2, 4.4], .5) * Math.sin(r * 1.4)),
      bow: .2 * nod, proud: .75 * cuddle * (1 - wide), stretch: .8 * wide, lookUp: .15 * wide,
      quack: Math.max(.6 * wide, .5 * aloft * (1 - glide)), expression: t < S.circle[0] + .8 && !settled ? 'surprised' : 'happy',
    });

    swans.forEach((swan, i) => {
      // On the water: their places round him, once round in the opening (and on a tap).
      const turning = settled ? (r < 0 ? 0 : Math.PI * 2 * round) : Math.PI * 2 * (smooth(span(t, S.circle)) - 1);
      const place = placeOf(i, turning, 1 + .5 * wide), [side, ahead, up] = L.wings[i];
      const sin = Math.sin(q.yaw), cos = Math.cos(q.yaw);
      const rest = [place[0] - H[0], place[2] - H[2]], wing = [cos * side + sin * ahead, -sin * side + cos * ahead];
      swan.object.position.set(q.position[0] + rest[0] + (wing[0] - rest[0]) * apart, q.position[1] + WATER + up * apart + bobbing(i + 1), q.position[2] + rest[1] + (wing[1] - rest[1]) * apart);
      const moving = settled ? r >= .2 && r < 4.8 : t > S.circle[0] && t < S.circle[1] - .3;
      const want = flying ? q.yaw : moving ? VIEW + L.places[i] + turning + Math.PI / 2 : yawTo(place, H) + [.35, 0, -.35][i];
      headings[i] = t === 0 ? want : turnToward(headings[i], want, dt, 3);
      swan.object.rotation.set(pitch, headings[i], 0);
      const asks = !settled && i === 2 ? hold(t, S.invite, .5) : 0;
      swan.pose(dt, { swim: 1 - aloft, fly: aloft * (1 - .6 * glide), spread: .9 * aloft, bow: .4 * asks + .28 * cuddle * (1 - wide), proud: .4 * (1 - asks) * (1 - aloft),
        quack: Math.max(asks, .8 * wide, i ? 0 : .5 * hold(t, [S.fly[0] + 2.8, S.fly[0] + 3.8], .2) * (settled ? 0 : 1)), expression: 'happy' });
      ripples[i + 1].show(idle + i * .5, 1 - aloft, swan.object.position.x, swan.object.position.z);
    });
    ripples[0].show(idle, 1 - aloft, q.position[0], q.position[2]);
    // They kick up the water as they take off and as they land.
    [hero, ...swans].forEach((bird, i) => {
      const k = settled ? 1 : t < S.fly[0] + 3 ? span(t, [S.fly[0] + .1, S.fly[0] + 1]) : span(t, [S.land - .1, S.land + .9]);
      splashes[i].show(k, bird.object.position.x, bird.object.position.z);
    });

    // The children cheer and point as the swans fly over; a tap: the boy tosses bread.
    const cheer = settled ? 0 : hold(t, S.cheer, .5), tt = toss.update(dt), throwing = tt < 0 ? 0 : hold(tt, [0, 1.4], .3);
    girl.pose(dt, { point: .9 * cheer, clap: tt < 0 ? 0 : hold(tt, [.4, 2], .4), lookUp: .5 * cheer, expression: cheer > .3 ? 'surprised' : 'smile', talking: cheer > .3 });
    boy.pose(dt, { clap: cheer, throw: throwing, lookUp: .5 * cheer, expression: 'smile', talking: cheer > .3 });
    crumbs.show(tt < 0 ? -1 : span(tt, [.5, 1.6]));

    // Props: petals fall (a shake sends more), the paper boat bobs and sails a little ring.
    const s = shake.update(dt), sK = s < 0 ? 0 : hold(s, [0, 2.1], .4);
    shaker.rotation.set(.05 * sK * Math.sin(Math.max(0, s) * 5), 0, .06 * sK * Math.cos(Math.max(0, s) * 5));
    for (const { petal, x, z, near, phase, speed } of petals) {
      const fall = (idle * speed + phase) % 1, grow = Math.min(1, fall * 12, (1 - fall) * 12) * (near ? 1 + .7 * sK : 1);
      petal.position.set(x + .5 * Math.sin(idle * .9 + phase * 9) - fall * .8, 3.8 * (1 - fall) + .04, z + .4 * Math.cos(idle * .8 + phase * 7));
      petal.scale.set(.07 * grow, .015 * grow, .06 * grow);
      petal.rotation.set(.7 * Math.sin(idle * 2 + phase * 5), idle * .9 + phase * 4, .6 * Math.cos(idle * 1.7 + phase * 3));
    }
    const b = sail.update(dt), a = b < 0 ? 0 : Math.PI * 2 * smooth(span(b, [0, 3.2])), bK = b < 0 ? 0 : hold(b, [0, 2.7], .4);
    boat.position.set(L.boat[0] + .7 * (1 - Math.cos(a)), WATER, L.boat[1] + .7 * Math.sin(a));
    boat.rotation.y = .5 + a;
    float.position.y = .02 * Math.sin(idle * 1.7) + .05 * bK * Math.sin(b * 6);
    float.rotation.set(.05 * Math.sin(idle * 1.3) + .1 * bK * Math.sin(Math.max(0, b) * 6), 0, .06 * Math.sin(idle * 1.1));
    boatRipples.show(idle, .5 + .5 * bK, boat.position.x, boat.position.z);
  }

  function reset() {
    idle = 0;
    for (const action of [clock, wingsWide, again, storyTap, toss, shake, sail]) action.reset();
    for (const actor of [hero, ...swans, girl, boy]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, hit, action, cue) => ({ id, object, hit, onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music: MUSIC.home,
    tapTargets: [
      { ...hero, id: 'new-swan', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { id: 'swans', object: flock, hit: swans[0].hit, onTap() { if (clock.settled && !again.active && !wingsWide.active) again.start(); else swans.forEach(swan => swan.react()); sound('trumpet'); } },
      prop('children', kids, boy.hit, toss, 'giggle'),
      prop('apple-tree', shaker, createHitBox(THREE, shaker, { radius: 1.7, y: 3 }), shake, 'rustle'),
      prop('paper-boat', boat, createHitBox(THREE, boat, { radius: .8, y: .4 }), sail, 'bob'),
    ].map(toTapTarget),
  });
}
