import { addGroup } from '../../core/geometry.js';
import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { between } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createBird } from './birds.js';
import { heroPose } from './camera-track.js';
import { createLake } from './lake.js';
import { metadata } from './metadata.js';
import { createNightfall } from './nightfall.js';
import { createWinterFilm, WINTER_FILM as W, WINTER_STEPS as S } from './winter-watch.js';
import { createPerson } from './people.js';
import { addSkyDome } from './sky.js';
import { createFox, createRobin, createSled, createSnowfall } from './winter-life.js';
import { createSnowman, createWinterFarm, WINTER, winterGround } from './winter.js';

// Scene 7: the same lake, frozen, on a grey-blue winter day with snow falling softly. Watch: he
// slips on the ice and shivers; the farmer and his child come by with a sled of firewood; the
// child points, the farmer kneels, gives him his own red scarf and carries him home to the
// cottage with the yellow windows as evening falls. In Play he rests in the farmer's arms.
export const WINTER_LAYOUT = Object.freeze({
  duckling: [1.1, 0, 1.85],
  pad: [[-1.9, 0, -1.2], [-.9, 0, -.3], [.5, 0, 1.2]],
  farmerWalk: [[-9.6, 0, 6.2], [-6.4, 0, 4.9], [-3.1, 0, 3.5]],
  farmerIn: [[-3.1, 0, 3.5], [-1.2, 0, 3.05], [.45, 0, 2.85]],
  childIn: [[-8.2, 0, 7.3], [-4.9, 0, 6], [-1.5, 0, 4.5]],
  farmerHome: [[.45, 0, 2.85], [1.8, 0, 4.2], [3.4, 0, 5.4], [4.3, 0, 6.2]],
  childHome: [[-1.5, 0, 4.5], [1.2, 0, 5.1], [3.6, 0, 5.5], [5.7, 0, 6.05]],
});
const L = WINTER_LAYOUT;
const WINTER_CHEAT = { farmer: -.45, duckling: .75 };
const paths = Object.fromEntries(['pad', 'farmerWalk', 'farmerIn', 'childIn', 'farmerHome', 'childHome'].map(k => [k, createPathMover(L[k])]));
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const ICE = .014;
const G = L.duckling, F = L.farmerIn.at(-1), C = L.childIn.at(-1), E = L.farmerHome.at(-1), E2 = L.childHome.at(-1), P = L.pad.at(-1);
// He kneels turned a little toward the camera, and the duckling looks up at him turned a
// little toward it too, so both faces show while the scarf goes round him.
const KNEEL_YAW = yawTo(F, G) + WINTER_CHEAT.farmer;
export const CAMERA_SPOT = [1.3, 1.6, 2.3];
const COLD_YAW = 1.45; // toward the camera of the second shot
const FACE_YAW = yawTo(E, CAMERA_SPOT), CHILD_FACE = yawTo(E2, CAMERA_SPOT);
// Where the duckling is at the end: in the farmer's arms, in front of him at about his chest.
const HELD = [E[0] + Math.sin(FACE_YAW) * .7, 1.15, E[2] + Math.cos(FACE_YAW) * .7];

// The camera orbits freely through 360° around the main character.
export const WINTER_POSE = heroPose(HELD, CAMERA_SPOT, { distance: 4.5, height: 1.2, orbitGround: winterGround });
// The grey duckling's story tap: he snuggles into the scarf in the farmer's arms.
export const WARM_REPLAY = Object.freeze({
  duration: 4.4, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [E[0], 1.7, E[2]], angle: -2.45, distance: 2.6, height: .1 },
    { t: 3.4, look: [E[0], 1.7, E[2]], angle: -2.3, distance: 2.8, height: .15 },
  ],
});
const B = WINTER.bush, FOX_WAY = [-.85, .5];
// Close-ups of what is small or across the snow (core/close-ups.js).
const near = plan => closeUpPlan({ from: WINTER_POSE, arrive: 1.5, ...plan });
export const WINTER_CLOSE_UPS = Object.freeze({
  fox: near({ look: [B.x - .25, .6, B.z + .95], angle: -.9, distance: 2.9, height: .9, stay: 2.8 }),
  sparrow: near({ look: [WINTER.snowman.x, 2.2, WINTER.snowman.z], angle: 2.6, distance: 2, height: .25 }),
  'bird-feeder': near({ look: [WINTER.feeder.x, 1.7, WINTER.feeder.z], angle: 1.95, distance: 2.1, height: .35 }),
});
export const winterSceneGround = winterGround;

export function createWinterScene({ THREE, scene, audio }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'winter'),
    renderScene: scene, ...WINTER_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  const lights = setupSceneLighting(THREE, scene, {
    sky: 0xc8d4e4, fog: [22, 74], fogColor: 0xd4dce8,
    hemisphere: [0xe8f0ff, 0x9aa4b8, 1.75],
    sun: { color: 0xfff0e0, intensity: 1.5, position: [-8, 7, 6] },
  });
  const sky = addSkyDome(THREE, scene, { top: 0x8fa6cc, horizon: 0xe8e6ee, below: 0xd4dce8 });
  // Evening falls as he is carried home, and the windows shine.
  const night = createNightfall(THREE, scene, { sky, lights, moon: [-.55, .42, .5], top: 0x22305e, low: 0x7d86ae, dim: .5, moonSize: 2.8 });
  const sound = createStorySound(audio);
  const set = createLake(THREE, scene, kit, { winter: true });
  const farm = createWinterFarm(THREE, scene, kit), snowman = createSnowman(THREE, scene, kit);

  const grey = createBird(THREE, scene, kit, 'ugly', P[0], P[2], COLD_YAW, sound, { tapSound: 'cheep' });
  const farmer = createPerson(THREE, scene, kit, 'farmer', F[0], F[2], 0, sound);
  const child = createPerson(THREE, scene, kit, 'child', C[0], C[2], 0, sound, { tapSound: 'giggle' });
  // The farmer carries a bundle of firewood on his back.
  const back = farmer.rig.joints.get('chest'), stick = new THREE.CylinderGeometry(.04, .045, .58, 7);
  for (let i = 0; i < 6; i++) mesh(stick, matte([0x8a6440, 0x75533a, 0x9a724c][i % 3]), 0, -.06 + Math.floor(i / 2) * .085, -.21 - (i % 2) * .08, 1, 1, 1, back).rotation.z = Math.PI / 2 + .04 * (i % 3 - 1);
  for (const side of [-1, 1]) mesh(box, matte(0xd8c8a0), side * .15, .03, -.25, .025, .3, .2, back);
  // The arms that hold him: a point in front of the farmer's chest that dips as he kneels.
  const arms = addGroup(THREE, farmer.object, 'Farmer’s arms', 0, 1.45, .7);

  // The red scarf: from the farmer's neck into his hand, then round the duckling's neck and back.
  const red = matte(0xc83a32), redDark = matte(0xa82a28), cream = matte(0xf6ead6);
  const folded = addGroup(THREE, farmer.grip, 'Folded scarf');
  mesh(box, red, 0, -.1, 0, .08, .22, .04, folded);
  mesh(box, cream, 0, -.17, 0, .084, .022, .044, folded);
  mesh(box, redDark, .01, -.23, .01, .075, .08, .035, folded);
  const scarf = addGroup(THREE, grey.neck[0], 'Red scarf', 0, .07, 0), roll = new THREE.TorusGeometry(.265, .088, 7, 18);
  mesh(roll, red, 0, 0, 0, 1, 1, 1, scarf).rotation.x = Math.PI / 2;
  mesh(roll, redDark, 0, .07, -.01, .88, .88, .8, scarf).rotation.x = Math.PI / 2 - .12;
  for (const side of [-1, 1]) {
    const end = addGroup(THREE, scarf, 'Scarf tail', side * .08, -.03, .27);
    end.rotation.set(.18, 0, side * .2);
    mesh(box, side < 0 ? red : redDark, 0, -.17, 0, .12, .34, .05, end);
    mesh(box, cream, 0, -.28, 0, .124, .03, .054, end);
    for (const f of [-1, 0, 1]) mesh(box, red, f * .04, -.36, 0, .022, .07, .03, end);
  }
  const shawl = addGroup(THREE, grey.body, 'Red scarf shawl');
  mesh(round, red, 0, .2, -.05, .38, .2, .4, shawl);
  for (let i = 0; i < 3; i++) mesh(box, cream, -.25 + i * .25, .3, -.05, .04, .02, .7, shawl);

  const sled = createSled(THREE, scene, kit), fox = createFox(THREE, scene, kit, { x: B.x + .45, z: B.z + .5, yaw: yawTo([B.x, 0, B.z], CAMERA_SPOT), aside: FOX_WAY });
  const robin = createRobin(THREE, snowman.head, kit, { y: .56, yaw: .4 });
  const tits = addGroup(THREE, scene, 'Birds at the feeder', WINTER.feeder.x, 1.55, WINTER.feeder.z, .5);
  const guests = [[-.2, .1, .9, 0xf0d458], [.2, .06, -.5, 0xe2673a]].map(([x, z, yaw, breast], i) => createRobin(THREE, tits, kit, { name: `Feeder bird ${i + 1}`, x, z, yaw, breast }));
  const life = [sled, fox, robin, ...guests];
  const snow = createSnowfall(THREE, scene, { x: 1.2, z: 3.2 });

  let time = 0, shadows = null;
  const film = createWinterFilm({ setTime: value => { time = value; }, resetPose, sound });
  const closeUps = createCloseUps();
  const snuggle = createActionClock(WARM_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: WARM_REPLAY,
    ready: () => !film.playing && !snuggle.active && !closeUps.active,
    playing: () => snuggle.active,
    start() { snuggle.start(); closeUps.block(WARM_REPLAY.duration); sound('comfort'); },
    react() { grey.onTap(); },
  });
  const wobble = createActionClock(2.4);
  let idle = 0, farmerYaw = 0, childYaw = 0, greyYaw = 0, shot = 0;
  const world = new THREE.Vector3();
  const along = (name, t, window) => { const q = paths[name].progress(smooth(span(t, window))); return [q.position[0], q.position[2], q.yaw]; };

  function update(dt) {
    idle += dt;
    closeUps.update(dt);
    set.air.update(dt);
    const settled = !film.playing, t = settled ? S.settle : time, s = snuggle.update(dt);
    const act = (window, edge = .5) => (settled ? 0 : hold(t, window, edge)), stride = window => (settled ? 0 : between(t, ...window, .5));
    const now = W.cuts.filter(cut => t >= cut).length, fresh = now !== shot || t === 0;
    shot = now;
    const cosy = Math.max(s < 0 ? 0 : hold(s, [.5, 3.8], .5), act(S.snuggle, .7));
    // The farmer: comes along the shore, stops, kneels by him, gives him his scarf, carries him home.
    let fx, fz, fYaw;
    if (!settled && t < S.walk[1]) [fx, fz, fYaw] = along('farmerWalk', t, S.walk);
    else if (!settled && t < S.come[0]) { [fx, , fz] = L.farmerWalk.at(-1); fYaw = t < S.see[0] + .6 ? 1.2 : yawTo(L.farmerWalk.at(-1), G); }
    else if (!settled && t < S.home[0]) { [fx, fz, fYaw] = along('farmerIn', t, S.come); if (t > S.come[1] - .4) fYaw = KNEEL_YAW; }
    else if (!settled && t < S.turn) [fx, fz, fYaw] = along('farmerHome', t, S.home);
    else { [fx, , fz] = E; fYaw = FACE_YAW; }
    farmer.object.position.set(fx, 0, fz);
    farmerYaw = settled || fresh ? fYaw : turnToward(farmerYaw, fYaw, dt, 1.6);
    farmer.object.rotation.y = farmerYaw;
    const kneel = act(S.kneel, .8), carry = settled ? 1 : smooth(span(t, [S.lift[0] - .5, S.lift[0] + .5])), untie = act(S.untie, .6);
    farmer.pose(dt, { walk: stride(S.walk) + stride(S.come) + stride(S.home), crouch: kneel, carry: Math.max(carry, .7 * act(S.wrap, .5)),
      beckon: .9 * untie, bow: .4 * kneel * (1 - .6 * untie) + .28 * cosy, look: settled ? 0 : .35 * act(S.see, .6) * (t < S.come[0] ? 1 : 0), expression: 'smile', talking: act([S.wrap[1], S.lift[0] - 1], .3) > .5 || act([S.untie[1], S.wrap[0]], .2) > .5 });
    arms.position.set(0, 1.45 - .5 * kneel, .7 - .05 * kneel);
    const given = settled ? 1 : smooth(span(t, [S.untie[1] - .9, S.untie[1] - .2]));
    farmer.scarf.scale.setScalar(Math.max(.001, 1 - given));

    // The child: pulls the sled, points at him, watches, then follows home and waves.
    let cx, cz, cYaw;
    if (!settled && t < S.walk[1]) [cx, cz, cYaw] = along('childIn', t, S.walk);
    else if (!settled && t < S.home[0]) { [cx, , cz] = C; cYaw = yawTo(C, G); }
    else if (!settled && t < S.turn) [cx, cz, cYaw] = along('childHome', t, S.home);
    else { [cx, , cz] = E2; cYaw = CHILD_FACE; }
    child.object.position.set(cx, 0, cz);
    childYaw = settled || fresh ? cYaw : turnToward(childYaw, cYaw, dt, 2.4);
    child.object.rotation.y = childYaw;
    const pointing = act(S.point, .5), glad = act([S.wrap[1] + .6, S.lift[1] + 2], .5);
    child.pose(dt, { walk: stride(S.walk) + stride(S.home), point: pointing, clap: glad, wave: act(S.wave, .5), look: -.5 * act([S.point[0] + 1.6, S.point[1] - .4], .5) + (settled ? .25 * Math.sin(idle * .5) : 0),
      lookUp: .3 * act([S.point[0] + 1.6, S.point[1] - .4], .5), expression: pointing > .3 ? 'surprised' : 'smile', talking: pointing > .3 && t < S.point[1] - .8 });
    // The sled follows a step behind the child.
    sled.object.position.x = cx - Math.sin(childYaw) * 1.5;
    sled.object.position.z = cz - Math.cos(childYaw) * 1.5;
    sled.object.rotation.y = childYaw;

    // The duckling: pads over the ice, slips, shivers, then is lifted into the farmer's arms.
    farmer.object.updateWorldMatrix(true, false);
    arms.getWorldPosition(world);
    let gx = G[0], gz = G[2], gYaw = COLD_YAW;
    if (!settled && t < W.cold) {
      const slide = smooth(span(t, S.slip));
      [gx, gz, gYaw] = along('pad', t, S.pad);
      gx += (G[0] - P[0]) * slide; gz += (G[2] - P[2]) * slide;
    }
    const up = settled ? 1 : smooth(span(t, S.lift));
    grey.object.position.set(gx + (world.x - gx) * up, ICE + (world.y - .78 - ICE) * up, gz + (world.z - gz) * up);
    if (up > .5) gYaw = farmerYaw;
    else if (!settled && t > S.come[1] - 1) gYaw = yawTo(G, F) + WINTER_CHEAT.duckling;
    else if (!settled && t > S.point[0] + .4) gYaw = yawTo(G, C);
    greyYaw = settled ? farmerYaw : fresh ? gYaw : turnToward(greyYaw, gYaw, dt, 2.4);
    grey.object.rotation.y = greyYaw;
    const cold = settled ? 0 : hold(t, S.cold, 1.4), wrapped = settled ? 1 : smooth(span(t, [S.wrap[0] + .6, S.wrap[1]])), slip = act(S.slip, .25), flake = act(S.flake, .7);
    grey.object.rotation.z = .03 * cold * Math.sin(idle * 7);
    scarf.scale.setScalar(Math.max(.001, wrapped));
    shawl.scale.setScalar(Math.max(.001, wrapped));
    folded.scale.setScalar(Math.max(.001, settled ? 0 : given * (1 - smooth(span(t, [S.wrap[0] + .4, S.wrap[0] + 1.3])))));
    grey.pose(dt, {
      walk: stride(S.pad), pace: .8, flap: .9 * slip, lean: .5 * slip, tilt: .3 * act([S.sitting[0] + .8, S.sitting[1]], .4),
      // Fluffed up against the cold, but with his head up so his sad face shows.
      huddle: Math.max(.34 * cold, .5 * cosy), bow: .1 * cold * (1 - flake) + .3 * cosy, closed: cosy > .5 || act([13.6, 14.2], .15) > .5,
      shake: .5 * act([15.4, 16], .3) + .45 * act([50.4, 51], .3),
      lookUp: settled ? .2 : Math.max(.2 * cold, .6 * flake, .5 * act([S.come[0] + .6, S.lift[1]], .6)), sit: Math.max(smooth(span(up, [.25, .65])), act(S.sitting, .35)),
      look: settled ? .2 * Math.sin(idle * .7) * (1 - cosy) : .3 * act([S.cold[0] + 1, S.flake[0]], .6) * Math.sin(t * 1.2),
      quack: act([S.lift[0] + 1.4, S.lift[0] + 2], .15),
      expression: settled || t >= S.wrap[0] + .8 ? 'happy' : slip > .2 || t > S.point[0] + .4 && t < S.untie[1] ? 'surprised' : 'sad',
    });

    // The snowman wobbles; snow falls, smoke rises; evening comes.
    const w = wobble.update(dt), wK = w < 0 ? 0 : hold(w, [0, 2], .4);
    snowman.top.rotation.z = .12 * wK * Math.sin(Math.max(0, w) * 5);
    snowman.head.rotation.y = .5 * wK * Math.sin(Math.max(0, w) * 2.5);
    for (const one of life) one.update(dt);
    snow.update(idle);
    farm.smoke(idle);
    night.set(settled ? .55 : .55 * smooth(span(t, [W.lift, W.cosy + 3])));
    shadows?.update(dt);
  }

  function resetPose() {
    time = idle = shot = 0;
    for (const action of [snuggle, storyTap, wobble, closeUps, set.air, ...life]) action.reset();
    shadows?.reset();
    for (const actor of [grey, farmer, child]) actor.reset();
    update(0);
  }
  function reset() {
    film.reset();
    resetPose();
  }
  reset();
  mergeRigidParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, lights.sun, { center: [1, 4], half: 9, intensity: .38, keep: node => !/Shore|Snowfall|Smoke|walls/i.test(node.name) });
  // (a tap while the reaction still plays only sounds again)
  const prop = (id, object, radius, y, action, cue) => {
    const react = () => { if (!action.active) action.start(); sound(cue); };
    return { id, object, hit: createHitBox(THREE, object, { radius, y }), ...(WINTER_CLOSE_UPS[id] ? closeUps.target(WINTER_CLOSE_UPS[id], react) : { onTap: react }) };
  };
  return Object.assign(template.complete({
    update, reset, music: MUSIC.winter,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...farmer, id: 'farmer' },
      { ...child, id: 'child' },
      prop('snowman', snowman.man, .9, 1, wobble, 'boing'),
      prop('firewood', sled.object, .8, .3, sled, 'knock'),
      prop('fox', fox.object, .6, .4, fox, 'yip'),
      prop('sparrow', robin.object, .35, .1, robin, 'peep'),
      prop('bird-feeder', tits, .9, .15, { get active() { return guests[0].active; }, start() { guests.forEach(bird => bird.start()); } }, 'peeps'),
    ].map(toTapTarget),
  }), { watch: film });
}
