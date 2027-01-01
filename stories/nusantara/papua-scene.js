import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts, mergeRigidParts } from '../../core/merge-parts.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { spring } from './arrival.js';
import { createPapuaFilm } from './papua-watch.js';
import { createStorySound } from './audio.js';
import { journeyPose } from './camera.js';
import { DOOR, createDoor, doorPoint } from './door.js';
import { createLagoon, lagoonGround } from './lagoon.js';
import { createReef } from './reef.js';
import { createManta } from './manta.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createPerson } from './people.js';
import { createInstances, createKit } from './props.js';

// Scene 10, "Southwest Papua: The Magic Sea": the whole scene is under the sea of Raja Ampat.
// Nara and Bimo swim out of the magic door with masks and snorkels and stay in the middle of the
// view among manta rays, fish and coral. Night falls, the plankton glows, the ten carvings on
// the door light up one by one and it opens onto home in West Java.
const at = (x, y, z, yaw) => Object.freeze({ x, y, z, yaw });
export const PAPUA_LAYOUT = Object.freeze({
  nara: at(-.95, 3.25, -6.3, 1.05), bimo: at(1.05, 2.65, -5.6, 1), door: at(-7, 0, -11, .6), yakob: at(5.6, 3.8, -11, -.9),
});
const L = PAPUA_LAYOUT;
export const papuaGround = (x, z) => (Math.hypot(x - L.door.x, z - L.door.z) < 1.15 ? DOOR.top : lagoonGround(x, z));
export const PAPUA_POSE = journeyPose([0, 3, -6], { orbitGround: papuaGround, back: 5.4 });
export const PAPUA_STEPS = Object.freeze({
  door: [.3, 1.1], open: [1.2, 3.6], nara: [1.6, 5], bimo: [2.3, 5.8], night: [8.4, 9.6], lights: 9.4, step: .22, home: [11.8, 13.4], settle: 14,
});
const S = PAPUA_STEPS;
export const PAPUA_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [-6.4, 2, -10.6], angle: .5, distance: 7.6, height: .6 }, // the door on the sea bed
    { t: 2.4, look: [-4.6, 2.2, -9.6], angle: .4, distance: 8, height: .8 },
    { t: 5.4, look: [0, 3, -6], angle: .25, distance: 4.2, height: .6 }, // together
    { t: 7.8, look: [0, 3, -6], angle: -.6, distance: 5.6, height: 1.2 }, // all round the reef
    { t: 9.8, look: [-6.6, 2, -10.8], angle: .42, distance: 6.6, height: .5 }, // ten carvings
    { t: 12, look: [-6.8, 1.6, -10.8], angle: .6, distance: 5.4, height: .5 }, // home
    { t: 13.8, look: [0, 3, -6], angle: .04, distance: 5.4, height: .93 },
  ],
});
const shot = (duration, keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const PAPUA_STORIES = Object.freeze({
  manta: Object.freeze({ end: 9, plan: shot(9.2, [{ t: 2, look: [0, 3.2, -7], angle: .55, distance: 10.5, height: 1.4 }, { t: 6.8, look: [0, 3.2, -7], angle: -.55, distance: 10.5, height: 1.4 }]) }),
  lights: Object.freeze({ end: 8, plan: shot(8.2, [{ t: 1.8, look: [-6.4, 2, -10.6], angle: .42, distance: 7.2, height: .6 }, { t: 6, look: [-6.8, 1.6, -10.8], angle: .6, distance: 5.8, height: .5 }]) }),
  glow: Object.freeze({ end: 8, plan: shot(8.2, [{ t: 1.8, look: [0, 3.4, -8], angle: .3, distance: 11, height: 1 }, { t: 6, look: [0, 3.4, -8], angle: -.3, distance: 11, height: 1 }]) }),
});
export const BIMO_TURTLE = Object.freeze({ end: 3.8 });

/** What the open door shows at the very end: home in West Java, bamboo, a house and an angklung. */
function createHome(THREE, door, kit) {
  const { mesh, box, round, matte } = kit, view = addGroup(THREE, door.object, 'Home view', 0, .06, .012), { width: W, height: H } = DOOR;
  const flat = color => new THREE.MeshBasicMaterial({ color });
  mesh(box, flat(0xffe0a8), 0, H / 2, 0, W - .06, H - .08, .008, view); mesh(box, flat(0x6ab058), 0, .3, .01, W - .06, .55, .008, view);
  mesh(box, flat(0xc8864a), .2, .82, .018, .6, .5, .006, view); mesh(new THREE.CylinderGeometry(.5, .5, .006, 3).rotateX(-Math.PI / 2), flat(0x5a3a30), .2, 1.24, .024, 1, .6, 1, view); mesh(box, flat(0xfff2c0), .2, .84, .024, .16, .22, .004, view);
  for (const x of [-.5, -.38, .56]) { mesh(box, flat(0x4a8a40), x, 1.2, .022, .05, 1.6, .004, view); for (let i = 0; i < 5; i++) mesh(round, flat(0x58a048), x + (i % 2 ? .08 : -.08), 1.5 + i * .15, .028, .11, .035, .004, view); }
  mesh(box, flat(0x8a5a30), -.2, .78, .034, .5, .04, .004, view); mesh(box, flat(0x8a5a30), -.2, .34, .034, .5, .04, .004, view); for (let i = 0; i < 4; i++) mesh(box, flat(0xe8c868), -.38 + i * .12, .56 + i * .02, .04, .07, .4 - i * .05, .004, view);
  view.visible = false;
  return view;
}

export function createPapuaScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'papua'), ...PAPUA_POSE, renderScene: scene });
  const kit = createKit(THREE, scene), sound = createStorySound(audio);
  const lights = setupSceneLighting(THREE, scene, { sky: 0x2f9cc0, fog: [14, 72], fogColor: 0x2f9cc0, hemisphere: [0xd8fcff, 0x3a6a78, 2.3], sun: { color: 0xeaffff, intensity: 1.9, position: [5, 14, 7] } });
  const lagoon = createLagoon(THREE, scene, kit, { sound }), reef = createReef(THREE, scene, kit);
  const MANTAS = [[-4.4, 4.6, -13, 1.2, 1.15], [5, 2.6, -15, -1.1, .75]];
  const mantas = MANTAS.map(([x, y, z, yaw, size], i) => createManta(THREE, scene, kit, { id: i ? 'manta-2' : 'manta', name: i ? 'Little manta' : 'Manta ray', x, y, z, yaw, size, sound }));
  /** A child with mask and snorkel, lying flat in a group of its own that the scene swims about. */
  function snorkeller(who, id, tint, pipe, options = {}) {
    const group = addGroup(THREE, scene, `Swimming ${who}`, L[id].x, L[id].y, L[id].z); group.rotation.order = 'YXZ';
    const figure = createPerson(THREE, group, kit, who, { x: 0, y: -.9, z: 0, id, sound, ...options }), head = figure.joint('head'), { mesh, box, matte } = kit;
    const mask = addGroup(THREE, head, 'Diving mask', 0, .1, .23); mesh(box, matte(tint), 0, 0, 0, .36, .17, .07, mask); for (const s of [-1, 1]) mesh(box, matte(0xb8ecf8), s * .08, 0, .04, .13, .11, .012, mask);
    mesh(new THREE.CylinderGeometry(.026, .026, .46, 7), matte(pipe), .21, .15, -.06, 1, 1, 1, mask); mesh(new THREE.CylinderGeometry(.04, .03, .07, 7), matte(0xf2c03a), .21, .4, -.06, 1, 1, 1, mask); mesh(new THREE.TorusGeometry(.07, .022, 5, 10, Math.PI / 2), matte(pipe), .14, -.08, -.02, 1, 1, 1, mask).rotation.z = -Math.PI / 2;
    for (const side of ['left', 'right']) mesh(new THREE.ConeGeometry(.13, .42, 4).rotateX(Math.PI / 2).rotateY(Math.PI), matte(tint), 0, -.02, .26, 1, .25, 1, figure.joint(`${side}Ankle`));
    return { group, figure, home: L[id], id };
  }
  const swimmers = [snorkeller('nara', 'nara', 0xf2c03a, 0xd8402e), snorkeller('bimo', 'bimo', 0x3ab0a0, 0xd8402e, { cue: 'giggle' }), snorkeller('yakob', 'yakob', 0xd8402e, 0x2a6ab0)];
  const [nara, bimo, yakob] = swimmers.map(one => one.figure), everyone = [nara, bimo, yakob];
  const door = createDoor(THREE, scene, kit, { id: 'door', name: 'Magic door', ...L.door, sign: 'sun', lit: 10, sound });
  const medallions = []; door.object.traverse(node => { if (node.name === 'Medallion') medallions.push(node); });
  // A ring of light on each carving: they come on one by one.
  const halos = medallions.map(spot => { const halo = new THREE.Mesh(new THREE.TorusGeometry(.112, .022, 5, 18), new THREE.MeshBasicMaterial({ color: 0xfff6a0, fog: false })); halo.name = 'Carving light'; halo.position.copy(spot.position); halo.position.z += .03; door.object.add(halo); return halo; });
  const home = createHome(THREE, door, kit);
  const breath = createInstances(THREE, scene, 'Snorkel bubbles', new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x609090, transparent: true, opacity: .75 }), 36);
  const sparkles = createSparkles(THREE, scene, { count: 90, fog: false }), point = { x: 0, y: 0, z: 0 };
  const sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(point, { x, y, z }), { amount, spread: 1.3, tint });
  const glow = (y, tint, amount) => { const [x, , z] = doorPoint(L.door, .35); sparkle(x, y, z, tint, amount); };

  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createPapuaFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const stories = Object.entries(PAPUA_STORIES).map(([id, story]) => ({ id, ...story, clock: createActionClock(story.end, { onEnd: calm }) })), call = createActionClock(BIMO_TURTLE.end, { onEnd: calm });
  const busy = () => call.active || stories.some(story => story.clock.active);
  // Nara's taps take turns: a swim with the mantas, the carvings light up again, the glowing night sea.
  let next = 0, time = 0;
  const free = () => !film.playing && !busy() && !nara.busy;
  const naraTap = { cinematic: () => (free() ? stories[next].plan : null), onTap() { if (!free()) { nara.onTap(); return; } stories[next].clock.start(); next = (next + 1) % stories.length; } };
  const bimoTap = createStoryTap({ ready: () => !film.playing && !busy() && !bimo.busy, playing: () => call.active, start: () => call.start(), react: () => bimo.onTap() });
  const unfold = (t, times) => Math.max(0, Math.min(1, span(t, times)));
  const cues = (list, passed) => { for (const [time, cue] of list) if (passed(time)) sound(cue); };
  // Where the story has taken them: `ring` 0..1 round a circle with the mantas, `visit` 0..1 over to the door.
  let ring = 0, turn = 0, visit = 0;
  // The turn from one heading to another, kept from frame to frame so it never jumps a full circle.
  const turns = [0, 0, 0, 0, 0];
  const unwound = (i, by) => (turns[i] = by + 2 * Math.PI * Math.round((turns[i] - by) / (2 * Math.PI)));
  /** `count` carvings lit so far (fractions pop the newest one). */
  function light(count) {
    medallions.forEach((spot, i) => { const u = Math.max(0, Math.min(1, count - i)), pop = 1 + .6 * Math.sin(Math.PI * u); halos[i].visible = u > 0; halos[i].scale.setScalar(Math.max(.01, u) * pop); spot.scale.setScalar(pop); });
  }
  /** Puts the three swimmers and the mantas where they are now; `arrived(i)` 0..1 brings one out of the door. */
  function place(arrived = () => 1) {
    swimmers.forEach(({ group, figure, home: spot }, i) => {
      const u = arrived(i), w = smooth(u), bob = Math.sin(time * 1.1 + i * 2), drift = Math.sin(time * .35 + i);
      let x = spot.x + .35 * drift, y = spot.y + .18 * bob, z = spot.z + .25 * Math.cos(time * .35 + i), yaw = spot.yaw + .12 * drift;
      if (ring > 0) { const a = turn + i * 2.1, k = smooth(ring); x += (Math.sin(a) * 2.6 - spot.x) * k * (i < 2 ? 1 : .4); z += (-6.6 + Math.cos(a) * 1.8 - spot.z) * k * (i < 2 ? 1 : .4); yaw += unwound(i, a + Math.PI / 2 - yaw) * k; } else turns[i] = 0;
      if (visit > 0 && i < 2) { const k = smooth(visit); x += (-4.6 + i * 1.5 - x) * k; z += (-8.6 + i * .5 - z) * k; y += (2.6 - i * .5 - y) * k; yaw += (-2 - yaw) * k; }
      const [dx, , dz] = doorPoint(L.door, .3);
      group.visible = u > .02;
      group.position.set(dx + (x - dx) * w + (i - .5) * Math.sin(Math.PI * u) * .9, 1.7 + (y - 1.7) * w, dz + (z - dz) * w + Math.sin(Math.PI * u) * .6);
      const heading = Math.atan2(x - dx, z - dz);
      group.rotation.set(1.2 - .12 * bob, yaw + Math.atan2(Math.sin(heading - yaw), Math.cos(heading - yaw)) * (1 - w), .08 * drift);
      figure.travel.walk = .75;
    });
    mantas.forEach((manta, i) => {
      // They glide on slow ovals; in their story they sweep close round the children.
      const [x, y, z, yaw] = MANTAS[i], k = smooth(ring), a = time * (i ? -.16 : .12), b = turn + (i ? Math.PI : 0);
      const px = x + Math.sin(a) * 3, pz = z + Math.cos(a) * 1.6, along = i ? a - Math.PI / 2 : a + Math.PI / 2;
      manta.object.position.set(px + (Math.sin(b) * 5.2 - px) * k, y + ((i ? 2.2 : 4.8) - y) * k, pz + (-7 + Math.cos(b) * 3.6 - pz) * k);
      const to = b + Math.PI / 2, from = Math.atan2(Math.cos(along), -Math.sin(along) * .53) ;
      if (ring <= 0) turns[3 + i] = 0;
      manta.object.rotation.set(0, from + (ring > 0 ? unwound(3 + i, to - from) * k : 0), (i ? -1 : 1) * .18 * k);
    });
    // Bubbles rise from the snorkels.
    for (let i = 0; i < 36; i++) { const one = swimmers[i % 3].group, u = (time * .55 + i * .137) % 1; breath.put(i, [one.position.x + .12 * Math.sin(u * 9 + i), one.position.y + .6 + u * 3.4, one.position.z + .1 * Math.cos(u * 7 + i)], one.visible ? (.025 + .05 * u) * (1 - u * .5) : .001); }
  }

  function calm() {
    for (const who of everyone) resetTravel(who.travel);
    door.grow = door.fresh = 1; lagoon.night = 0; home.visible = false; ring = visit = 0; light(10);
  }
  function opening(t, dt) {
    door.grow = spring(t, S.door, .12); door.open = hold(t, S.open, .4) + hold(t, S.home, .5);
    // The home view stays through the closing animation, then disappears with
    // the aperture; the final still pose has the door closed and carvings lit.
    home.visible = t >= S.home[0] - .2 && t < S.home[1] + .5;
    for (const plan of [S.nara, S.bimo]) if (passed(plan[0] + .05)) { sound('pop'); glow(1.8, 0xd8f8ff, 20); }
    lagoon.night = .8 * hold(t, [S.night[0], 13.6], 1); light((t - S.lights) / S.step);
    bimo.travel.cheer = hold(t, [5.6, 7.2], .5); nara.travel.wave = hold(t, [6, 7.8], .5); yakob.travel.wave = hold(t, [4.6, 6.6], .6);
    for (const who of [nara, bimo]) who.travel.wave = Math.max(who.travel.wave ?? 0, hold(t, [S.home[0] + .2, 13.2], .5));
    cues([[S.door[0] + .2, 'shimmer'], [S.open[0], 'door'], [S.nara[0], 'splash'], [3, 'bubbles'], [4.6, 'bubbles'], [6.6, 'bubbles'], ...Array.from({ length: 10 }, (_, i) => [S.lights + i * S.step, 'carving']), [S.home[0], 'door'], [S.home[0] + .3, 'angklung']], passed);
    if (passed(S.door[0] + .2)) glow(1.4, 0xffd0f0, 26); if (passed(S.home[0] + .2)) glow(1.6, 0xffe08a, 30);
  }
  function play(dt) {
    for (const { clock: one } of stories) one.update(dt);
    const b = call.update(dt), story = stories.find(one => one.clock.active); // every clock first: an ending one calms everybody
    if (story) {
      const { id, clock: { t, passed } } = story;
      if (id === 'manta') {
        ring = unfold(t, [.3, 2.3]) * (1 - unfold(t, [6.8, 8.8])); turn += dt * .8;
        nara.travel.cheer = hold(t, [2.4, 4.4], .6); bimo.travel.wave = hold(t, [4, 6], .6); yakob.travel.cheer = hold(t, [3, 6], .6);
        cues([[.4, 'bubbles'], [2.4, 'bubbles'], [4, 'splash'], [5.6, 'bubbles'], [7.4, 'bubbles']], passed);
      } else if (id === 'lights') {
        visit = unfold(t, [.2, 2.4]) * (1 - unfold(t, [6, 7.9]));
        light(t < .8 ? 10 * (1 - unfold(t, [0, .7])) : (t - 1.6) / S.step); door.open = hold(t, [4.2, 6], .5); home.visible = t > 4 && t < 6.8; lagoon.night = .7 * hold(t, [.2, 7], 1);
        for (const who of [nara, bimo]) who.travel.cheer = hold(t, [4, 5.8], .6); yakob.travel.wave = hold(t, [4.4, 6.4], .7);
        cues([...Array.from({ length: 10 }, (_, i) => [1.6 + i * S.step, 'carving']), [4.2, 'door'], [4.5, 'angklung']], passed);
      } else {
        lagoon.night = hold(t, [.2, 7.4], 1.2);
        nara.travel.cheer = hold(t, [2, 4], .6); bimo.travel.wave = hold(t, [3, 5.4], .6); yakob.travel.cheer = hold(t, [4, 6], .6);
        cues([[.9, 'shimmer'], [2.2, 'shimmer'], [3.5, 'bubbles'], [4.8, 'shimmer'], [6, 'cheer']], passed);
      }
    }
    if (!call.active) return;
    bimo.travel.wave = hold(b, [.1, 2.2], .5); nara.travel.cheer = hold(b, [1, 2.8], .5); yakob.travel.wave = hold(b, [1.2, 2.8], .5);
    if (call.passed(.6)) lagoon.targets.find(entry => entry.id === 'turtle').onTap({});
    cues([[.2, 'giggle'], [1.4, 'bubbles']], call.passed);
  }
  const dusk = new THREE.Color(0x0c2448);
  function update(dt) {
    const step = dt > 0 ? dt : 0;
    door.open = 0; time += reducedMotion() ? step * .3 : step;
    const t = film.playing ? storyTime : (elapsed += step);
    if (!film.playing) { play(step); place(); } else { opening(t, step); place(i => unfold(t, [S.nara, S.bimo, [2.8, 6.2]][i])); }
    const { night } = lagoon;
    lights.sun.intensity = 1.9 - 1.2 * night; lights.hemisphere.intensity = 2.3 - 1 * night;
    scene.background.setHex(0x2f9cc0).lerp(dusk, night); scene.fog.color.copy(scene.background);
    passed = () => false;
    for (const thing of [...everyone, ...mantas, door, lagoon, sparkles]) thing.update(step);
    reef.update(reducedMotion() ? step * .3 : step);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [ ...stories.map(story => story.clock), call, bimoTap, ...everyone, ...mantas, door, lagoon, reef]) thing.reset();
    sparkles.clear(); turns.fill(0); next = 0; time = turn = 0; calm(); light(film.playing ? 0 : 10); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  for (const { object } of [...everyone, ...mantas, door, ...lagoon.targets]) mergeColoredParts(THREE, object);
  mergeRigidParts(THREE, scene);
  const swimmerTarget = ({ figure }) => targetOf(figure);
  return { ...template.complete({ update, reset, music: MUSIC.papua, tapTargets: [
    { ...swimmerTarget(swimmers[0]), ...naraTap }, { ...swimmerTarget(swimmers[1]), onTap: bimoTap.onTap },
    swimmerTarget(swimmers[2]), ...[...mantas, door, ...lagoon.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
