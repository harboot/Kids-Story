import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { createBird } from './birds.js';
import { aimKey, heroPose } from './camera-track.js';
import { createLake } from './lake.js';
import { metadata } from './metadata.js';
import { createPerson } from './people.js';
import { addSkyDome } from './sky.js';
import { createSnowman, createWinterFarm, WINTER, winterGround } from './winter.js';

// Scene 6: the same lake, frozen, on a grey-blue winter day with snow falling softly.
// The grey duckling huddles at the edge of the ice, shivering a little (the camera
// never shakes). The farmer and his child walk along the snowy shore, the child pulling
// a sled of firewood; the child sees him and points. The farmer kneels, wraps him in a
// red scarf and lifts him up (the main moment, about 3.5 s, with both faces in view),
// then carries him toward the cottage with the yellow window and turns, smiling, with
// the cottage behind. The camera stands on one spot on the ice and turns in place.
export const WINTER_STEPS = Object.freeze({
  shiver: [0, 5.2], walk: [1, 5], point: [4.2, 5.8], kneel: [5, 6], wrap: [6, 7.6], lift: [7.6, 8.8],
  home: [9, 11.6], turn: [11.4, 12.4], wave: [11.8, 13], settle: 13,
});
const S = WINTER_STEPS;
export const WINTER_LAYOUT = Object.freeze({
  duckling: [1.1, 0, 1.85],
  farmerIn: [[-8.6, 0, 6.6], [-5.4, 0, 5.4], [-2.4, 0, 3.9], [.45, 0, 2.85]],
  childIn: [[-7.2, 0, 7.6], [-4.4, 0, 6.2], [-1.5, 0, 4.4]],
  farmerHome: [[.45, 0, 2.85], [1.8, 0, 4.2], [3.4, 0, 5.4], [4.3, 0, 6.2]],
  childHome: [[-1.5, 0, 4.4], [1.2, 0, 4.9], [3.6, 0, 5.4], [5.6, 0, 6]],
});
const L = WINTER_LAYOUT;
const WINTER_CHEAT = { farmer: -.45, duckling: .75 };
const paths = Object.fromEntries(['farmerIn', 'childIn', 'farmerHome', 'childHome'].map(k => [k, createPathMover(L[k])]));
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const ICE = .014;
const G = L.duckling, F = L.farmerIn.at(-1), C = L.childIn.at(-1), E = L.farmerHome.at(-1), E2 = L.childHome.at(-1);
// He kneels turned a little toward the camera, and the duckling looks up at him turned a
// little toward it too, so both faces show while the scarf goes round him.
const KNEEL_YAW = yawTo(F, G) + WINTER_CHEAT.farmer;
export const CAMERA_SPOT = [1.3, 1.6, 2.3];
// The opening looks at him from the side away from the farmer, who walks in behind him.
const OPEN_ANGLE = yawTo(L.farmerIn[0], G) - .35; // the farmer far off beside him, not hidden behind his head
const OPEN_EYE = [G[0] + Math.sin(OPEN_ANGLE) * 2.4, 0, G[2] + Math.cos(OPEN_ANGLE) * 2.4];
const COLD_YAW = yawTo(G, OPEN_EYE);
const FACE_YAW = yawTo(E, CAMERA_SPOT), CHILD_FACE = yawTo(E2, CAMERA_SPOT);
// Where the duckling is at the end: in the farmer's arms, in front of him at about his chest.
const HELD = [E[0] + Math.sin(FACE_YAW) * .7, 1.15, E[2] + Math.cos(FACE_YAW) * .7];

// The camera orbits round the duckling in the farmer's arms; from behind the farmer he would
// be hidden, so the turn stops on either side of the farmer's back.
export const WINTER_POSE = heroPose(HELD, CAMERA_SPOT, { distance: 4.5, height: 1.2, turnRange: [-82, 95] });
export const WINTER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // He huddles at the edge of the ice as snow falls, facing us; far behind him the
    // farmer and his child come walking along the shore.
    { t: 0, look: [G[0], .5, G[2]], angle: OPEN_ANGLE, distance: 2.4, height: .75 },
    { t: 1.4, look: [G[0], .55, G[2]], angle: OPEN_ANGLE - .15, distance: 2.6, height: .8 },
    // The farmer and his child walk along the snowy shore with the sled.
    aimKey(3, [1.6, 1.7, -.6], [-3, 1.2, 4.6]),
    // The child sees him and points.
    { t: 4.6, look: [-.3, 1.1, 3.4], angle: 3.3, distance: 4.2, height: .4 },
    // The farmer kneels and wraps him in the red scarf (both faces, from the side).
    { t: 6.6, look: [.8, .75, 2.35], angle: 1.1, distance: 2.9, height: .5 },
    // He lifts him up, warm in the scarf.
    { t: 8.6, look: [F[0], 1.5, F[2]], angle: 2, distance: 3.4, height: .1 },
    // They walk toward the cottage, seen from ahead and to the side.
    { t: 10.4, look: [2.6, 1.5, 4.7], angle: -.1, distance: 4.4, height: .15 },
    { t: 11.5, look: [E[0], 1.6, E[2]], angle: -1, distance: 3, height: .1 },
    // The farmer turns, smiling, with the cottage behind.
    { t: 12.2, look: [E[0], 1.75, E[2]], angle: -2.4, distance: 4.4, height: 0 },
  ],
});
// The grey duckling's story tap: he snuggles into the scarf in the farmer's arms.
export const WARM_REPLAY = Object.freeze({
  duration: 4.4, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [E[0], 1.7, E[2]], angle: -2.45, distance: 2.6, height: .1 },
    { t: 3.4, look: [E[0], 1.7, E[2]], angle: -2.3, distance: 2.8, height: .15 },
  ],
});
export const winterSceneGround = winterGround;

export function createWinterScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'winter'),
    renderScene: scene, ...WINTER_POSE, intro: WINTER_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  setupSceneLighting(THREE, scene, {
    sky: 0xc8d4e4, fog: [20, 70], fogColor: 0xd4dce8,
    hemisphere: [0xe8f0ff, 0x9aa4b8, 1.9],
    sun: { color: 0xfff0e0, intensity: 1.3, position: [-8, 7, 6] },
  });
  addSkyDome(THREE, scene, { top: 0x9aaccc, horizon: 0xe0e6f0, below: 0xd4dce8 });
  const sound = createStorySound(audio);
  createLake(THREE, scene, kit, { winter: true });
  const { puffs } = createWinterFarm(THREE, scene, kit);
  const snowman = createSnowman(THREE, scene, kit);

  const grey = createBird(THREE, scene, kit, 'ugly', G[0], G[2], COLD_YAW, sound, { tapSound: 'cheep' });
  const farmer = createPerson(THREE, scene, kit, 'farmer', F[0], F[2], 0, sound);
  const child = createPerson(THREE, scene, kit, 'child', C[0], C[2], 0, sound, { tapSound: 'giggle' });
  // The farmer carries a bundle of firewood on his back.
  const back = farmer.rig.joints.get('chest');
  for (let i = 0; i < 3; i++) mesh(new THREE.CylinderGeometry(.05, .05, .5, 6), matte(0x8a6440), -.08 + i * .08, .02 + (i % 2) * .06, -.2, 1, 1, 1, back).rotation.z = Math.PI / 2;
  mesh(box, matte(0x5a4030), 0, .05, -.2, .04, .2, .2, back);
  // The arms that hold him: a point in front of the farmer's chest that dips as he kneels.
  const arms = addGroup(THREE, farmer.object, 'Farmer’s arms', 0, 1.45, .7);

  // The red scarf: folded in the farmer's hand, then wrapped round the duckling's neck and back.
  const red = matte(0xc83a32), redDark = matte(0xa82a28);
  const folded = addGroup(THREE, farmer.grip, 'Folded scarf');
  mesh(box, red, 0, -.08, 0, .07, .17, .035, folded);
  mesh(box, redDark, 0, -.19, 0, .07, .06, .035, folded);
  const scarf = addGroup(THREE, grey.neck[0], 'Red scarf', 0, .07, 0);
  mesh(new THREE.TorusGeometry(.27, .085, 6, 12), red, 0, 0, 0, 1, 1, 1, scarf).rotation.x = Math.PI / 2;
  for (const side of [-1, 1]) mesh(box, side < 0 ? red : redDark, side * .08, -.2, .26, .1, .32, .05, scarf).rotation.set(.2, 0, side * .15);
  const shawl = addGroup(THREE, grey.body, 'Red scarf shawl');
  mesh(round, red, 0, .2, -.05, .38, .2, .4, shawl);
  for (let i = 0; i < 3; i++) mesh(box, matte(0xf4e8e0), -.25 + i * .25, .3, -.05, .04, .02, .7, shawl);

  // The child's sled of firewood, pulled on a rope.
  const sled = addGroup(THREE, scene, 'Sled');
  const wood = matte(0x9a6a44);
  for (const side of [-1, 1]) {
    mesh(box, matte(0x6a4a34), side * .3, .06, 0, .05, .06, 1.3, sled);
    mesh(box, matte(0x6a4a34), side * .3, .12, .66, .05, .14, .05, sled).rotation.x = -.6;
  }
  mesh(box, wood, 0, .17, 0, .7, .06, 1.1, sled);
  for (let i = 0; i < 5; i++) mesh(new THREE.CylinderGeometry(.09, .09, .62, 7), i % 2 ? matte(0x8a6440) : wood, 0, .28 + Math.floor(i / 3) * .16, -.32 + (i % 3) * .3 + (i > 2 ? .15 : 0), 1, 1, 1, sled).rotation.z = Math.PI / 2;
  const rope = mesh(box, matte(0xd8c8a0), 0, .5, 1.05, .02, .02, .9, sled);
  rope.rotation.x = -.75;

  // A fox peeking from behind the snowy bush, and a sparrow on the snowman's hat.
  const B = WINTER.bush, side = [-.85, .5];
  const fox = addGroup(THREE, scene, 'Fox', B.x + .55, 0, B.z + .55, yawTo([B.x, 0, B.z], CAMERA_SPOT));
  const orange = matte(0xd8742e), white = matte(0xf8f0e4), black = matte(0x2a2420);
  const foxBody = addGroup(THREE, fox, 'Fox body', 0, 0, 0);
  mesh(round, orange, 0, .34, 0, .2, .2, .38, foxBody);
  mesh(round, white, 0, .3, .18, .14, .14, .16, foxBody);
  for (const [x, z] of [[-.1, .2], [.1, .2], [-.1, -.22], [.1, -.22]]) mesh(box, black, x, .12, z, .05, .24, .05, foxBody);
  const foxHead = addGroup(THREE, foxBody, 'Fox head', 0, .52, .36);
  mesh(round, orange, 0, 0, 0, .17, .15, .16, foxHead);
  mesh(new THREE.ConeGeometry(.08, .2, 5), white, 0, -.04, .17, 1, 1, 1, foxHead).rotation.x = Math.PI / 2;
  mesh(round, black, 0, -.03, .27, .03, .03, .03, foxHead);
  for (const s of [-1, 1]) {
    mesh(new THREE.ConeGeometry(.06, .16, 4), orange, s * .09, .16, -.02, 1, 1, 1, foxHead);
    mesh(round, black, s * .07, .04, .13, .025, .03, .02, foxHead);
  }
  const foxTail = addGroup(THREE, foxBody, 'Fox tail', 0, .38, -.36);
  mesh(round, orange, 0, .04, -.22, .11, .11, .28, foxTail).rotation.x = .5;
  mesh(round, white, 0, .14, -.44, .07, .07, .08, foxTail);
  const sparrow = addGroup(THREE, snowman.head, 'Sparrow', 0, .53, 0, .4);
  mesh(round, matte(0x9a7050), 0, .09, 0, .09, .08, .12, sparrow);
  mesh(round, matte(0xe8dcc8), 0, .07, .04, .07, .05, .08, sparrow);
  mesh(round, matte(0x7a5038), 0, .18, .08, .065, .065, .065, sparrow);
  mesh(new THREE.ConeGeometry(.02, .06, 4), matte(0x3a3028), 0, .17, .16, 1, 1, 1, sparrow).rotation.x = Math.PI / 2;
  mesh(box, matte(0x6a4a34), 0, .1, -.14, .06, .02, .12, sparrow).rotation.x = -.4;
  const sparrowWings = [-1, 1].map(s => {
    const wing = addGroup(THREE, sparrow, 'Sparrow wing', s * .08, .11, 0);
    mesh(round, matte(0x7a5038), s * .03, 0, -.02, .04, .02, .09, wing);
    return { wing, s };
  });

  // Snow falling softly round the camera.
  const snowfall = addGroup(THREE, scene, 'Snowfall', 1.6, 0, 3);
  const flakeMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const flakes = Array.from({ length: 70 }, (_, i) => {
    const flake = mesh(round, flakeMaterial, 0, 0, 0, .035, .035, .035, snowfall);
    flake.name = 'Snowflake';
    const a = i * 2.39996, r = 1 + (i % 10) * .8;
    return { flake, x: Math.sin(a) * r, z: Math.cos(a) * r, phase: (i * .618) % 1, speed: .09 + (i % 4) * .015 };
  });

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !grey.busy });
  const snuggle = createActionClock(WARM_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: WARM_REPLAY,
    ready: () => clock.settled && !snuggle.active,
    playing: () => snuggle.active,
    start() { snuggle.start(); sound('comfort'); },
    react() { grey.onTap(); },
  });
  const wobble = createActionClock(2.4), peek = createActionClock(2.8), hop = createActionClock(2), shove = createActionClock(2.2);
  let idle = 0, farmerYaw = 0, childYaw = 0, greyYaw = 0;
  const world = new THREE.Vector3();

  function update(dt) {
    idle += dt;
    const t = clock.update(dt), s = snuggle.update(dt), settled = clock.settled;
    const at = step => settled || t >= step;
    if (!reducedMotion()) {
      if (clock.passed(.2)) sound('sad');
      if (clock.passed(S.walk[0] + .3)) sound('crunch');
      if (clock.passed(S.point[0] + .2)) sound('hello');
      if (clock.passed(S.wrap[0] + .2)) sound('comfort');
      if (clock.passed(S.lift[0] + .4)) sound('cheep');
      if (clock.passed(S.home[0] + .2)) sound('crunch');
      if (clock.passed(S.turn[1])) sound('welcome');
    }
    // The farmer: walks in, kneels, wraps and lifts him, carries him home, turns round.
    let fx, fz, fYaw, walking = 0;
    if (!at(S.walk[1])) { const q = paths.farmerIn.progress(smooth(span(t, S.walk))); [fx, , fz] = q.position; fYaw = q.yaw; walking = t > S.walk[0] ? 1 : 0; }
    else if (!at(S.home[0])) { [fx, , fz] = F; fYaw = KNEEL_YAW; }
    else if (!at(S.home[1])) { const q = paths.farmerHome.progress(smooth(span(t, S.home))); [fx, , fz] = q.position; fYaw = q.yaw; walking = 1; }
    else { [fx, , fz] = E; fYaw = at(S.turn[0]) ? FACE_YAW : paths.farmerHome.progress(1).yaw; }
    farmer.object.position.set(fx, 0, fz);
    farmerYaw = settled ? FACE_YAW : t === 0 ? fYaw : turnToward(farmerYaw, fYaw, dt, 3.2);
    farmer.object.rotation.y = farmerYaw;
    const kneel = settled ? 0 : hold(t, [S.kneel[0], S.lift[0] + .6], .6);
    const carry = settled ? 1 : smooth(span(t, [S.lift[0] - .4, S.lift[0] + .4]));
    farmer.pose(dt, { walk: settled ? 0 : walking * (1 - kneel), crouch: kneel, carry: Math.max(carry, .7 * hold(t, S.wrap, .4)),
      bow: .4 * kneel + .25 * (s < 0 ? 0 : hold(s, [.6, 3.6], .5)), look: 0, expression: 'smile' });
    arms.position.set(0, 1.45 - .5 * kneel, .7 - .05 * kneel);

    // The child: walks ahead with the sled, points at him, then follows home and waves.
    let cx, cz, cYaw, cWalk = 0;
    if (!at(S.walk[0] + 3.4)) { const q = paths.childIn.progress(smooth(span(t, [S.walk[0], S.walk[0] + 3.4]))); [cx, , cz] = q.position; cYaw = q.yaw; cWalk = t > S.walk[0] ? 1 : 0; }
    else if (!at(S.home[0] + .4)) { [cx, , cz] = C; cYaw = yawTo(C, G); }
    else if (!at(S.home[1] + .3)) { const q = paths.childHome.progress(smooth(span(t, [S.home[0] + .4, S.home[1] + .3]))); [cx, , cz] = q.position; cYaw = q.yaw; cWalk = 1; }
    else { [cx, , cz] = E2; cYaw = CHILD_FACE; }
    child.object.position.set(cx, 0, cz);
    childYaw = settled ? CHILD_FACE : t === 0 ? cYaw : turnToward(childYaw, cYaw, dt, 3.2);
    child.object.rotation.y = childYaw;
    const pointing = settled ? 0 : hold(t, S.point, .4);
    child.pose(dt, { walk: settled ? 0 : cWalk, point: pointing, beckon: settled ? 0 : hold(t, S.wave, .4),
      expression: pointing > .3 ? 'surprised' : 'smile', talking: pointing > .3 });
    // The sled follows a step behind the child.
    sled.position.set(cx - Math.sin(childYaw) * 1.5, 0, cz - Math.cos(childYaw) * 1.5);
    sled.rotation.y = childYaw;

    // The duckling: huddled and shivering on the ice, then lifted into the farmer's arms.
    farmer.object.updateWorldMatrix(true, false);
    arms.getWorldPosition(world);
    const up = settled ? 1 : smooth(span(t, S.lift));
    grey.object.position.set(G[0] + (world.x - G[0]) * up, ICE + (world.y - .78 - ICE) * up, G[2] + (world.z - G[2]) * up);
    const gYaw = up > .5 ? farmerYaw : at(S.kneel[0]) ? yawTo(G, F) + WINTER_CHEAT.duckling : at(S.point[0] + .3) ? yawTo(G, C) : COLD_YAW;
    greyYaw = settled ? farmerYaw : t === 0 ? gYaw : up > .5 ? farmerYaw : turnToward(greyYaw, gYaw, dt, 2.4);
    grey.object.rotation.y = greyYaw;
    const cold = settled ? 0 : 1 - smooth(span(t, [S.wrap[0] + .6, S.lift[0]]));
    grey.object.rotation.z = .035 * cold * Math.sin(idle * 7);
    const wrapped = settled ? 1 : smooth(span(t, [S.wrap[0] + .3, S.wrap[1]]));
    scarf.scale.setScalar(Math.max(.001, wrapped));
    shawl.scale.setScalar(Math.max(.001, wrapped));
    folded.scale.setScalar(Math.max(.001, settled ? 0 : 1 - smooth(span(t, [S.wrap[0] + .2, S.wrap[0] + .9]))));
    const cosy = s < 0 ? 0 : hold(s, [.5, 3.8], .5);
    grey.pose(dt, {
      // Fluffed up against the cold, but with his head up so his sad face shows.
      huddle: Math.max(.28 * cold, .5 * cosy), bow: .08 * cold + .3 * cosy, closed: cosy > .5,
      lookUp: settled ? .2 : Math.max(.2 * cold, .4 * hold(t, [S.kneel[0], S.lift[1]], .4)), sit: up > .3 ? 1 : 0,
      expression: at(S.wrap[0] + .6) ? 'happy' : at(S.point[0] + .3) ? 'surprised' : 'sad',
    });

    // Props: snow falls, smoke rises, the snowman wobbles, the fox peeks, the sparrow hops.
    for (const { flake, x, z, phase, speed } of flakes) {
      const fall = (idle * speed + phase) % 1;
      flake.position.set(x + .25 * Math.sin(idle * .7 + phase * 9), 6 * (1 - fall), z + .25 * Math.cos(idle * .6 + phase * 7));
    }
    for (const { puff, phase } of puffs) {
      const rise = (idle * .18 + phase) % 1;
      puff.position.set(.4 * Math.sin(rise * 3 + phase * 5), rise * 3, -.6 * rise);
      puff.scale.setScalar(.25 + .6 * rise);
      puff.material.opacity = .7 * (1 - rise) * Math.min(1, rise * 8);
    }
    const w = wobble.update(dt), wK = w < 0 ? 0 : hold(w, [0, 2], .4);
    snowman.top.rotation.z = .12 * wK * Math.sin((w < 0 ? 0 : w) * 5);
    snowman.head.rotation.y = .5 * wK * Math.sin((w < 0 ? 0 : w) * 2.5);
    const p = peek.update(dt), out = p < 0 ? .25 + .1 * Math.sin(idle * .9) : Math.max(.25, hold(p, [0, 2.3], .5));
    fox.position.set(B.x + .55 + side[0] * 1.1 * out, 0, B.z + .55 + side[1] * 1.1 * out);
    foxHead.rotation.set(0, .3 * Math.sin(idle * .8), .15 * out);
    foxTail.rotation.y = (.15 + (p < 0 ? 0 : .35 * hold(p, [.3, 2.3], .3))) * Math.sin(idle * 6);
    const h = hop.update(dt), hK = h < 0 ? 0 : hold(h, [0, 1.6], .3);
    sparrow.position.y = .53 + .3 * Math.abs(Math.sin((h < 0 ? 0 : h) * Math.PI * 1.25)) * hK;
    for (const { wing, s: sd } of sparrowWings) wing.rotation.z = sd * (.1 + .8 * hK * Math.abs(Math.sin(idle * 7)));
    const sh = shove.update(dt), sK = sh < 0 ? 0 : hold(sh, [0, 1.8], .4);
    sled.position.y = .08 * sK * Math.abs(Math.sin((sh < 0 ? 0 : sh) * 4));
  }

  function reset() {
    idle = 0;
    for (const action of [clock, snuggle, storyTap, wobble, peek, hop, shove]) action.reset();
    for (const actor of [grey, farmer, child]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, hit, action, cue) => ({ id, object, hit, onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...farmer, id: 'farmer' },
      { ...child, id: 'child' },
      prop('snowman', snowman.man, createHitBox(THREE, snowman.man, { radius: .9, y: 1 }), wobble, 'boing'),
      prop('firewood', sled, createHitBox(THREE, sled, { radius: .8, y: .3 }), shove, 'knock'),
      prop('fox', fox, createHitBox(THREE, fox, { radius: .6, y: .4 }), peek, 'yip'),
      prop('sparrow', sparrow, createHitBox(THREE, sparrow, { radius: .35, y: .1 }), hop, 'peep'),
    ].map(toTapTarget),
  });
}
