import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound, music } from './audio.js';
import { aimKey, heroPose } from './camera-track.js';
import { createBird } from './birds.js';
import { cottageGround, createCottageRoom, ROOM } from './cottage.js';
import { createCat, createChicken } from './farm-animals.js';
import { metadata } from './metadata.js';
import { createPerson } from './people.js';

// Scene 4: inside the old woman's cottage on a rainy autumn night. The grey duckling,
// wet through, squeezes in at the door and shakes himself. The old woman peers at him
// over her spectacles from her rocking chair and beckons him in. The hen puffs up her
// chest ("Can you lay eggs?") and lays one; the cat arches her back ("Can you purr?").
// He shakes his head, waddles to the rain-streaked window and dreams of swimming (a
// shimmering pond shows faintly on the glass; his face close up, about 3 s); then he
// goes back out of the door. The camera stands in the room and turns in place.
export const COTTAGE_STEPS = Object.freeze({
  enter: [.3, 2.6], shake: [2.4, 3.2], woman: [2.8, 4.8], hen: [4.8, 6.8], egg: 5.7, cat: [6.6, 8.4], no: [8.2, 9],
  toWindow: [8.8, 10], dream: [9.8, 11.8], leave: [11.6, 13.6], settle: 14,
});
const S = COTTAGE_STEPS;
export const COTTAGE_LAYOUT = Object.freeze({
  enter: [[-6.5, 0, 1.5], [-4.8, 0, 1.3], [-2.4, 0, .6], [-.9, 0, .3]],
  // He dreams beside the window, looking up at it, so the camera sees his face and the glass together.
  window: [4.5, 0, -3.9],
  door: [-5.2, 0, 1.45],
  cat: [-.4, -2.2],
});
const L = COTTAGE_LAYOUT;
const inside = createPathMover(L.enter);
const STOP = L.enter.at(-1);
const toWindow = createPathMover([STOP, [1.4, 0, -.4], [3.4, 0, -1.6], L.window]);
const outAgain = createPathMover([L.window, [2.8, 0, -.6], [-1.4, 0, .6], [-3.6, 0, 1.2], L.door]);
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const turnPart = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
const C = ROOM.chair;

// The camera orbits round the duckling at the threshold, staying inside the room: it turns
// only across the room's side of the door, the old woman by the fire behind him.
export const COTTAGE_POSE = heroPose([L.door[0], .75, L.door[2]], [-1, 1.8, 2.5], { distance: 3.6, height: 1.2, turnRange: [-22, 60], lookUp: 15 });
const TO_WINDOW = yawTo(L.window, [ROOM.window.x, 0, ROOM.window.z]);
const AT_DOOR = turnPart(yawTo(L.door, [-8, 0, 1.45]), yawTo(L.door, COTTAGE_POSE.position), .75);
export const COTTAGE_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    // The door creaks open on the rainy night; the wet duckling squeezes in, toward the camera.
    { t: 0, look: [-5.6, .75, 1.45], angle: 1.5, distance: 2.3, height: .65 },
    { t: 2.2, look: [-1.6, .85, .45], angle: 1.2, distance: 2.8, height: .55 },
    // The old woman peers at him from her rocking chair and beckons.
    { t: 3.8, look: [-2.5, 2.2, -2.6], angle: 1.35, distance: 3.2, height: .05 },
    // "Can you lay eggs?" asks the hen in her basket (from in front of her).
    { t: 5.6, look: [3.3, .9, 2.1], angle: -1.66, distance: 2.6, height: .6 },
    { t: 6.6, look: [1.2, .85, -.6], angle: .1, distance: 2.6, height: .6 },
    // "Can you purr?" asks the cat on the rug.
    { t: 7.4, look: [-.3, .8, -2.2], angle: .7, distance: 3, height: .65 },
    // He shakes his head (facing the cat, seen from in front).
    { t: 8.7, look: [-.9, .9, .3], angle: 2.3, distance: 2, height: .45 },
    { t: 9.6, look: [2.6, 1, -1.4], angle: .5, distance: 2.4, height: .6 },
    // At the window he dreams of the water: his face and the shimmering glass together.
    { t: 10.6, look: [3.9, 1.3, -4.3], angle: -1.25, distance: 2.2, height: .3 },
    // He goes back out of the door.
    // (The camera stands back by the south wall, so he never walks under it.)
    aimKey(12.2, [.8, 1.55, 2.3], [1.5, .8, -.1], { reach: 1.5 }),
  ],
});
// The grey duckling's story tap: he dreams of the water at the door again.
export const DREAM_REPLAY = Object.freeze({
  duration: 4.8, fromPose: true, absolute: true,
  keys: [
    { t: 1.2, look: [L.door[0], 1, L.door[2]], angle: 1.2, distance: 2.4, height: .4 },
    { t: 3.6, look: [L.door[0], 1, L.door[2]], angle: 1.3, distance: 2.4, height: .45 },
  ],
});
export const cottageSceneGround = cottageGround;

export function createCottageScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'cottage'),
    renderScene: scene, ...COTTAGE_POSE, intro: COTTAGE_INTRO });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const { mesh, matte, round, box } = kit;
  // A warm room at night: dim violet light from outside, the fire's orange glow.
  setupSceneLighting(THREE, scene, {
    sky: 0x2a2438, hemisphere: [0xe8c8a8, 0x4a3a3a, 1.4],
    sun: { color: 0x9ab0e0, intensity: .45, position: [4, 6, -8] },
  });
  const sound = createStorySound(audio);
  createCottageRoom(THREE, scene, kit);
  const F = ROOM.fire;
  const fireLight = new THREE.PointLight(0xffa050, 3, 15, 1.2);
  fireLight.name = 'Fire light';
  fireLight.position.set(F.x, 1, F.z + 1.4);
  scene.add(fireLight);
  const lampLight = new THREE.PointLight(0xffd090, 1, 6, 1.6);
  lampLight.position.set(ROOM.table.x + .6, 1.8, ROOM.table.z - .3);
  scene.add(lampLight);
  const flames = addGroup(THREE, scene, 'Fire', F.x, .3, F.z + .7);
  const flameShape = new THREE.ConeGeometry(1, 1, 6);
  const flameParts = [[0xffd060, .22, .8, 0], [0xff9a3a, .3, .65, -.2], [0xff9a3a, .26, .6, .22], [0xfff0a0, .12, .45, .05]].map(([color, r, h, x], i) => {
    const flame = new THREE.Mesh(flameShape, new THREE.MeshBasicMaterial({ color }));
    flame.name = 'Flame';
    flame.position.set(x, h / 2 + .05, i === 3 ? .1 : 0);
    flame.scale.set(r, h, r);
    flames.add(flame);
    return { flame, h, phase: i * 1.7 };
  });
  // Rain outside the window and the door: falling streaks against the night.
  const rain = addGroup(THREE, scene, 'Rain');
  const rainMat = new THREE.MeshBasicMaterial({ color: 0x8aa0c8 });
  const drops = Array.from({ length: 22 }, (_, i) => {
    const drop = mesh(box, rainMat, 0, 0, 0, .02, .35, .02, rain);
    drop.name = 'Raindrop';
    const atWindow = i < 14;
    return { drop, x: atWindow ? ROOM.window.x - .9 + (i % 7) * .3 : -6.25, z: atWindow ? -5.2 : ROOM.door.z - .7 + (i % 8) * .2, phase: i * .37, lo: atWindow ? ROOM.window.sill : 0, hi: atWindow ? ROOM.window.sill + ROOM.window.h : ROOM.door.h };
  });
  // A dream of the pond, shimmering faintly on the window glass.
  const dream = addGroup(THREE, scene, 'Dream pond', ROOM.window.x, ROOM.window.sill + ROOM.window.h * .45, -4.86);
  // A soft oval pond with a sunny sky band, reeds, lily pads, faint ripples and a little
  // duckling swimming across (a dream, so everything is pale and see-through).
  const dreamMat = color => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .6, depthWrite: false });
  mesh(new THREE.CircleGeometry(.75, 24), dreamMat(0xbfe8f4), 0, .05, 0, 1.2, .72, 1, dream);
  mesh(new THREE.CircleGeometry(.75, 24), dreamMat(0x6ab8d8), 0, -.12, .005, 1.05, .42, 1, dream);
  for (const [x, h] of [[-.72, .32], [-.62, .4], [.66, .3], [.74, .36]]) mesh(kit.box, dreamMat(0x7ab06a), x, -.1 + h / 2, .008, .03, h, .01, dream);
  for (const [x, y, r] of [[-.4, -.22, .1], [.32, -.3, .08]]) mesh(new THREE.CircleGeometry(r, 10), dreamMat(0x8ac87a), x, y, .009, 1.4, .6, 1, dream);
  const ripples = [0, 1, 2].map(() => {
    const ring = mesh(new THREE.RingGeometry(.95, 1, 24), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false }), 0, -.14, .01, .2, .1, 1, dream);
    ring.name = 'Dream ripple';
    return ring;
  });
  const dreamDuck = addGroup(THREE, dream, 'Dream duckling', 0, -.12, .02);
  const silhouette = new THREE.MeshBasicMaterial({ color: 0xfdfaf0, transparent: true, opacity: .85, depthWrite: false });
  mesh(new THREE.CircleGeometry(.16, 12), silhouette, 0, .04, 0, 1.4, .75, 1, dreamDuck);
  mesh(new THREE.CircleGeometry(.08, 10), silhouette, .16, .16, 0, 1, 1, 1, dreamDuck);
  mesh(new THREE.CircleGeometry(.04, 3), dreamMat(0xf2a13a), .25, .15, .001, 1, .6, 1, dreamDuck);

  // The rocking chair with the old woman knitting in it.
  const chair = addGroup(THREE, scene, 'Rocking chair', C.x, 0, C.z, C.yaw);
  const rocker = addGroup(THREE, chair, 'Rocker');
  const wood = matte(0x7a5434);
  for (const side of [-1, 1]) {
    mesh(new THREE.TorusGeometry(1.1, .05, 4, 12, 1.4), wood, side * .5, 1.12, .1, 1, 1, 1, rocker).rotation.set(0, Math.PI / 2, Math.PI + .87);
    mesh(box, wood, side * .5, .5, .35, .08, .8, .08, rocker);
    mesh(box, wood, side * .5, 1.2, -.35, .08, 2.2, .08, rocker).rotation.x = -.15;
    mesh(box, wood, side * .5, 1, .1, .08, .08, .9, rocker);
  }
  mesh(box, matte(0xb8604a), 0, .88, 0, 1.1, .12, .95, rocker);
  for (let i = 0; i < 4; i++) mesh(box, wood, -.3 + i * .2, 1.6, -.45, .07, 1.2, .05, rocker).rotation.x = -.15;
  const woman = createPerson(THREE, scene, kit, 'oldWoman', 0, 0, 0, sound, { parent: rocker });
  woman.object.position.set(0, .2, -.05);
  // Her knitting: two needles and a growing scarf, with a ball of wool in a basket.
  const knitting = addGroup(THREE, woman.grip, 'Knitting');
  mesh(box, matte(0xd8d0c0), 0, 0, .05, .015, .015, .4, knitting).rotation.x = .6;
  mesh(box, matte(0x5a8aa0), 0, -.12, .02, .2, .16, .04, knitting);
  const yarn = addGroup(THREE, scene, 'Ball of wool', C.x + 1.1, 0, C.z + .9);
  mesh(new THREE.CylinderGeometry(.35, .3, .35, 10), matte(0x9a7a4a), 0, .18, 0, 1, 1, 1, yarn);
  const ball = addGroup(THREE, yarn, 'Wool ball', 0, .45, 0);
  mesh(round, matte(0x5a8aa0), 0, 0, 0, .2, .2, .2, ball);
  mesh(round, matte(0xe8706a), .25, -.25, .1, .14, .14, .14, yarn);

  // The hen in her basket (with the egg she lays), and the cat on the rug.
  const basket = addGroup(THREE, scene, 'Hen’s basket', ROOM.basket.x, 0, ROOM.basket.z);
  mesh(new THREE.CylinderGeometry(.75, .6, .45, 12), matte(0xb8945a), 0, .22, 0, 1, 1, 1, basket);
  mesh(new THREE.TorusGeometry(.72, .06, 4, 14), matte(0x9a7a44), 0, .45, 0, 1, 1, 1, basket).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(.68, .68, .04, 12), matte(0xe0c46a), 0, .42, 0, 1, 1, 1, basket);
  const hen = createChicken(THREE, scene, kit, 0, 0, yawTo([ROOM.basket.x, 0, ROOM.basket.z], STOP), sound, { hen: true, parent: basket });
  hen.object.position.y = .28;
  const egg = mesh(round, matte(0xf8f0dc), .45, .5, .35, .13, .17, .13, basket);
  egg.name = 'New egg';
  const cat = createCat(THREE, scene, kit, L.cat[0], L.cat[1], yawTo([L.cat[0], 0, L.cat[1]], STOP), sound);
  const grey = createBird(THREE, scene, kit, 'ugly', L.enter[0][0], L.enter[0][2], Math.PI / 2, sound, { tapSound: 'cheep' });
  const wet = [0, 1, 2, 3, 4, 5].map(() => { const drip = mesh(round, matte(0xa8d0e8), 0, 0, 0, .05, .07, .05, scene); drip.name = 'Water drip'; return drip; });
  const door = addGroup(THREE, scene, 'Cottage door', -5.95, 0, ROOM.door.z - ROOM.door.w / 2);
  mesh(box, matte(0x6a4a34), 0, ROOM.door.h / 2, ROOM.door.w / 2, .1, ROOM.door.h - .05, ROOM.door.w - .05, door);
  mesh(round, matte(0xc8a050), .1, 1.4, ROOM.door.w - .2, .06, .06, .06, door);

  const clock = createStoryClock({ settle: S.settle, reducedMotion, ready: () => !grey.busy });
  const dreamAgain = createActionClock(DREAM_REPLAY.duration);
  const storyTap = createStoryTap({
    plan: DREAM_REPLAY,
    ready: () => clock.settled && !dreamAgain.active,
    playing: () => dreamAgain.active,
    start() { dreamAgain.start(); sound('longing'); },
    react() { grey.onTap(); },
  });
  const rock = createActionClock(2.6), roll = createActionClock(2.4), crackle = createActionClock(2.2);
  let heading = Math.PI / 2, idle = 0, rocking = 0, flicker = 0;

  function update(dt) {
    idle += dt;
    flicker += dt * 9;
    const t = clock.update(dt), again = dreamAgain.update(dt), settled = clock.settled;
    const at = step => settled || t >= step;
    if (!reducedMotion()) {
      if (clock.passed(S.enter[0])) sound('creak');
      if (clock.passed(S.shake[0])) sound('splash');
      if (clock.passed(S.woman[0] + .3)) sound('hello');
      if (clock.passed(S.hen[0] + .2)) sound('cluck');
      if (clock.passed(S.egg)) sound('pop');
      if (clock.passed(S.cat[0] + .3)) sound('purr');
      if (clock.passed(S.dream[0])) sound('longing');
      if (clock.passed(S.leave[0])) sound('creak');
    }
    // The duckling: in at the door, shakes off the rain, listens, to the window, out again.
    let p, facing;
    if (!at(S.enter[1])) { p = inside.progress(smooth(span(t, S.enter))); facing = p.yaw; }
    else if (!at(S.toWindow[0])) { p = { position: STOP }; facing = !at(S.woman[1]) ? yawTo(STOP, [C.x, 0, C.z]) : !at(S.hen[1]) ? yawTo(STOP, [ROOM.basket.x, 0, ROOM.basket.z]) : yawTo(STOP, [L.cat[0], 0, L.cat[1]]); }
    else if (!at(S.leave[0])) { p = toWindow.progress(smooth(span(t, S.toWindow))); facing = t > S.toWindow[1] - .2 ? TO_WINDOW : p.yaw; }
    else if (!settled) { p = outAgain.progress(smooth(span(t, S.leave))); facing = p.yaw; }
    else { p = { position: L.door }; facing = AT_DOOR; }
    grey.object.position.set(p.position[0], 0, p.position[2]);
    heading = settled ? AT_DOOR : turnToward(heading, facing, dt, 3.2);
    grey.object.rotation.y = heading;
    const replay = again < 0 ? 0 : hold(again, [.8, 4], .6);
    const dreaming = Math.max(settled ? .3 : hold(t, S.dream, .6), replay);
    const shaking = settled ? 0 : hold(t, S.no, .2);
    const walking = settled ? 0 : Math.max(hold(t, [S.enter[0], S.enter[1] - .1], .3), hold(t, [S.toWindow[0], S.toWindow[1] - .1], .25), hold(t, [S.leave[0], S.leave[1] - .1], .3));
    grey.pose(dt, {
      walk: walking, huddle: settled ? 0 : hold(t, [S.enter[0], S.shake[0]], .3),
      flap: settled ? 0 : hold(t, S.shake, .2), look: .5 * shaking * Math.sin((t - S.no[0]) * 12),
      lookUp: .45 * dreaming, tilt: .2 * dreaming, bow: settled ? 0 : .3 * hold(t, [S.hen[0] + .5, S.no[1]], .4),
      expression: dreaming > .3 ? 'happy' : at(S.hen[0]) ? 'surprised' : 'sad',
    });
    // Rain drips off him as he comes in.
    wet.forEach((drip, i) => {
      const k = settled ? -1 : (t * 1.3 + i / wet.length) % 1;
      drip.visible = !settled && t < S.shake[1] + .3;
      drip.position.set(grey.object.position.x + Math.cos(i * 2) * .35, 1.1 * (1 - k), grey.object.position.z + Math.sin(i * 2) * .35);
    });
    door.rotation.y = -1.2 * (settled ? .6 : Math.max(hold(t, [S.enter[0] - .2, S.enter[1] + .4], .6), .6 * hold(t, [S.leave[0], S.settle + 1], .6)));

    // The old woman rocks and knits, peers at him over her spectacles and beckons.
    const r = rock.update(dt), rK = r < 0 ? 0 : hold(r, [0, 2.2], .5);
    rocking += dt * (1.6 + 1.2 * rK);
    rocker.rotation.x = (.06 + .1 * rK) * Math.sin(rocking);
    const beckon = settled ? 0 : hold(t, S.woman, .7);
    woman.pose(dt, {
      sit: 1, knit: 1 - beckon, beckon, look: -.35 * beckon, bow: .2 * beckon,
      expression: 'smile', talking: beckon > .5 && t < S.woman[1] - .3,
    });
    knitting.visible = beckon < .5;
    const b = roll.update(dt), bK = b < 0 ? 0 : hold(b, [0, 2], .4);
    ball.position.set(.6 * bK * smooth(b / 2), .45 - .3 * bK, .3 * bK);
    ball.rotation.z = b < 0 ? 0 : -Math.PI * 2 * smooth(b / 2.4); // one full roll: no jump when it ends
    // The hen asks, puffs up and lays an egg; the cat arches her back and asks too.
    const asking = settled ? 0 : hold(t, S.hen, .4);
    hen.pose(dt, { proud: asking, laugh: .6 * asking, look: .3 * asking * Math.sin(idle * 2) });
    egg.visible = at(S.egg);
    egg.scale.setScalar(.13 * (settled ? 1 : smooth(span(t, [S.egg, S.egg + .4]))) + .001);
    const arching = settled ? 0 : hold(t, S.cat, .45);
    cat.pose(dt, { arch: arching, purr: settled ? .3 : hold(t, [S.cat[0] + .6, S.cat[1]], .4), talk: arching });

    // The fire flickers (a tap makes it crackle up), the rain falls, the dream shimmers.
    const c = crackle.update(dt), cK = c < 0 ? 0 : hold(c, [0, 1.8], .4);
    flameParts.forEach(({ flame, h, phase }) => { flame.scale.y = h * (1 + .12 * Math.sin(flicker + phase) + .5 * cK); flame.position.y = flame.scale.y / 2 + .05; });
    fireLight.intensity = 3 + .25 * Math.sin(flicker * 1.3) + 1.2 * cK;
    drops.forEach(({ drop, x, z, phase, lo, hi }) => {
      const k = (idle * 1.6 + phase) % 1;
      drop.position.set(x, hi - (hi - lo) * k, z);
    });
    dream.visible = dreaming > .05;
    dream.scale.setScalar(.2 + .8 * dreaming);
    ripples.forEach((ring, i) => { const k = (idle * .5 + i / 3) % 1; ring.scale.set(.2 + .6 * k, .1 + .3 * k, 1); });
    dreamDuck.position.x = .45 * Math.sin(idle * .6);
    dreamDuck.position.y = -.12 + .03 * Math.sin(idle * 2);
  }

  function reset() {
    idle = rocking = flicker = 0;
    heading = Math.PI / 2;
    for (const action of [clock, dreamAgain, storyTap, rock, roll, crackle]) action.reset();
    for (const actor of [grey, woman, hen, cat]) actor.reset();
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  const prop = (id, object, radius, y, action, cue) => ({ id, object, hit: createHitBox(THREE, object, { radius, y }),
    onTap() { action.start(); sound(cue); } });
  return template.complete({
    update, reset, music,
    tapTargets: [
      { ...grey, id: 'grey-duckling', cinematic: storyTap.cinematic, onTap: storyTap.onTap },
      { ...woman, id: 'old-woman', object: chair, onTap() { woman.onTap(); rock.start(); } },
      { ...hen, id: 'hen' },
      { ...cat, id: 'cat' },
      prop('fire', flames, .9, .5, crackle, 'crackle'),
      prop('ball-of-wool', yarn, .6, .4, roll, 'boing'),
    ].map(toTapTarget),
  });
}
