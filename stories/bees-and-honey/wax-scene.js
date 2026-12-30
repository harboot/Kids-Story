import { createSparkles } from '../../core/effects/sparkles.js';
import { addGroup } from '../../core/geometry.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createWaxFilm } from './wax-watch.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { createStorySound } from './audio.js';
import { BIBI, TITI, createBee, footing } from './bee.js';
import { bibiPose } from './camera.js';
import { RAINBOW, hexLid } from './hive.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { TAU, arc, createInstances, createPropSet, createReaction } from './props.js';
import { addTreasuryFriends } from './treasury-friends.js';
import { ROOM, ROOMS, STAND, createTreasury, treasuryGround } from './treasury.js';

// Scene 9, "A Lid of Wax": the honey is ready. Bibi walks once round the open room, and the
// wax lid grows behind her from the edge to the middle. With one hop she sets her flower seal
// on it, and lids run over the whole floor. Every tap on Bibi is the next wonder: a carousel of
// lids, singing stairs of wax, and huge butterfly wings of honey glass.
const UPRIGHT = .8, FRONT = .12, SIZE = .8, H = STAND.height, SY = H + footing(1, UPRIGHT), WALK = 1.12, IN = .75 + Math.PI, TOP = ROOM.height + .06;
export const WAX_LAYOUT = Object.freeze({ stand: Object.freeze([0, SY, 0]), titi: Object.freeze([ROOMS[4][0], TOP + footing(TITI.size, UPRIGHT), ROOMS[4][2]]) });
const L = WAX_LAYOUT;
/** A point on the edge of room `i`, at angle `a` round its middle, `up` above the lid. */
const edge = (i, a, up) => [ROOMS[i][0] + Math.sin(a) * WALK, TOP + up, ROOMS[i][2] + Math.cos(a) * WALK];
export const WAX_STEPS = Object.freeze({ look: [.8, 2], down: [2.1, 3.2], round: [3.3, 8.3], hop: [8.6, 9.4], floor: [9.4, 11.8], back: [10.2, 11.4], cheer: [11.9, 13.3], settle: 13.9 });
const S = WAX_STEPS;
export { treasuryGround };
export const WAX_POSE = bibiPose(L.stand, { orbitGround: treasuryGround });
export const WAX_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.3, 5.6, -3.4], angle: -.3, distance: 6.6, height: .2 }, // the great windows
    { t: 2.4, look: [.7, 2.2, .6], angle: -.25, distance: 5.1, height: 1.2 }, // the open room
    { t: 4.6, look: [1.6, 1.5, 1.4], angle: -.6, distance: 5, height: 2 }, // round the edge
    { t: 9, look: [1.6, 1.6, 1.4], angle: -.35, distance: 4.9, height: 1.9 }, // the flower seal
    { t: 11, look: [.3, 1.9, .3], angle: 0, distance: 5.6, height: 2.2 }, // lids on every room
    { t: 12.8, look: [0, 2.4, -.2], angle: .13, distance: 5.4, height: .8 },
  ],
});
export const WONDERS = Object.freeze({ order: Object.freeze(['carousel', 'stairs', 'wings']),
  carousel: Object.freeze({ end: 7.8, rise: [.2, 1.8], ride: [1, 6.4], land: [5.8, 7.4] }),
  stairs: Object.freeze({ end: 8, build: [.1, 1.2], first: 1, beat: .55, glide: [5.5, 7], away: [5.6, 7.4] }),
  wings: Object.freeze({ end: 8, build: [.2, 2.4], beat: [2, 6.4], away: [6.2, 7.7] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const WONDER_CINEMATICS = Object.freeze({
  carousel: view(8, { t: 1.8, look: [0, 3, 0], angle: .3, distance: 6.2, height: 1 }, { t: 5.6, look: [0, 3.1, 0], angle: -.2, distance: 6.2, height: .8 }),
  stairs: view(8.2, { t: 1.4, look: [0, 3, 0], angle: .25, distance: 6, height: .9 }, { t: 5, look: [0, 4, 0], angle: -.1, distance: 6.2, height: .5 }),
  wings: view(8.2, { t: 2, look: [0, 3.5, 0], angle: .2, distance: 6.1, height: .3 }, { t: 6, look: [0, 3.5, 0], angle: 0, distance: 6.1, height: .2 }),
});
const part = (t, window) => Math.max(0, Math.min(1, span(t, window))), STAIRS = 6, PLATE = .17;
/** The stairs of wax: the middle of the top of step `i`, winding up round her stand. */
export const stairAt = i => { const a = -.9 + i * .82; return [Math.sin(a) * 1.45, H + .3 + i * .36, Math.cos(a) * 1.45]; };
/** The panes of one glass wing: [out, up, colour], out from the body. */
export const WING = Object.freeze((() => { const panes = [], R = .29; for (let row = -5; row <= 9; row++) for (let i = 0; i <= 7; i++) { const x = .35 + (i + (row & 1) / 2) * R * Math.sqrt(3), y = row * R * 1.5, upper = ((x - 1.75) / 1.6) ** 2 + ((y - 1.55 - .3 * (x - 1.75)) / 1.25) ** 2, lower = ((x - 1.3) / 1.1) ** 2 + ((y + .75) / 1) ** 2, k = Math.min(upper, lower); if (k < 1) panes.push(Object.freeze([x, y, k > .62 ? 0xffc23c : k < .12 ? 0xffffff : RAINBOW[(upper < lower ? 5 : 2) - Math.min(2, Math.floor(k * 5))]])); } return panes; })());

export function createWaxScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'wax'), ...WAX_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xaee0fa, fog: [40, 150], hemisphere: [0xfff6e4, 0xc88a5a, 2.3], sun: { color: 0xffe8b8, intensity: 2.2, position: [5, 11, 5] } });
  const sound = createStorySound(audio), hall = createTreasury(THREE, scene, kit), set = createPropSet(THREE, scene, sound); addTreasuryFriends(THREE, set, kit);
  const bibi = createBee(THREE, scene, kit, BIBI), titi = createBee(THREE, scene, kit, TITI), builders = addGroup(THREE, scene, 'Lid builders');
  // Three sisters close rooms 1 to 3 while Bibi closes hers; room 5 is ready, and Titi polishes room 4.
  const sisters = [1, 2, 3].map((room, i) => { const bee = createBee(THREE, builders, kit, { name: 'Builder bee', size: SIZE, colors: { fur: [0xffcc48, 0xf8b838, 0xffd870][i], collar: [0xffc0d8, 0xc0e8ff, 0xd0f0b8][i] } }), touch = kit.mesh(new THREE.SphereGeometry(1.2, 7, 5), new THREE.MeshBasicMaterial({ visible: false }), 0, .1, 0, 1, 1, 1, bee.object); touch.name = 'Builder touch area'; return { bee, room, i }; });
  const picture = hall.pictures, hits = { bibi: createHitBox(THREE, bibi.object, { radius: 1.05, y: .1, name: 'Bibi hit area' }), titi: createHitBox(THREE, titi.object, { radius: 1, name: 'Titi hit area' }) }; for (const i of [1, 3, 5]) { const a = 2.9 + i / 6 * TAU, touch = kit.mesh(new THREE.CircleGeometry(4.2, 6), new THREE.MeshBasicMaterial({ visible: false }), Math.sin(a) * 12.7, 6.6, Math.cos(a) * 12.7, 1, 1, 1, picture); touch.rotation.y = a + Math.PI; touch.name = 'Picture touch area'; }
  const taps = { nudge: createReaction(() => sound('giggle'), { duration: 1.8 }), titi: createReaction(() => sound('hello')), builders: createReaction(() => sound('buzz')), rooms: createReaction(() => sound('organ'), { duration: 2.8 }), picture: createReaction(() => sound('chime'), { duration: 3 }) };
  const plate = new THREE.CylinderGeometry(1, 1, PLATE, 6), cream = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x2a1c0c, flatShading: true }), discs = createInstances(THREE, scene, 'Flying lids', plate, cream, 6), marks = createInstances(THREE, scene, 'Flying seals', kit.round, cream, 6), stairs = createInstances(THREE, scene, 'Wax stairs', plate, cream, STAIRS); for (let i = 0; i < 6; i++) { discs.color(i, 0xfff0cc); marks.color(i, RAINBOW[i]); stairs.color(i, RAINBOW[i]); }
  const back = addGroup(THREE, scene, 'Glass wings', 0, SY + .3, -.55, FRONT), wings = [-1, 1].map(s => { const wing = addGroup(THREE, back, 'Glass wing'), panes = createInstances(THREE, wing, 'Wing panes', hexLid(THREE, .275, .06), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x4a4038, flatShading: true, side: THREE.DoubleSide }), WING.length); WING.forEach(([, , tint], i) => panes.color(i, tint)); return { wing, panes, s }; });
  const sparkles = createSparkles(THREE, scene, { count: 80 }), spot = { x: 0, y: 0, z: 0 }, sparkle = ([x, y, z], tint, amount = 14) => { Object.assign(spot, { x, y, z }); sparkles.emit(spot, { amount, spread: 1.4, tint }); };

  let heading = FRONT, next = 0, now = WONDERS.order[0], joy = 0, turn = 0, stroll = 0;
  let storyTime = 0, elapsed = S.settle, passed = () => false;
  const film = createWaxFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const wonder = createActionClock(Math.max(...WONDERS.order.map(key => WONDERS[key].end)), { onEnd: calm });
  const still = Object.freeze({ rear: UPRIGHT, flap: 0, walk: 0, sleep: 0, open: 0, wave: 0, cheer: 0, bow: 0, pitch: 0, roll: 0, look: 0, nod: 0 });
  function calm() { joy = turn = hall.shine = 0; heading = FRONT; Object.assign(bibi, still); bibi.object.position.set(...L.stand); for (const thing of [discs.mesh, marks.mesh, stairs.mesh, back]) thing.visible = false; for (const { wing, s } of wings) wing.rotation.y = -s * .2; }
  function settled() { calm(); hall.seal = 1; for (const room of hall.rooms) room.lid = room.mark = 1; Object.assign(titi, still); }
  const ready = () => !film.playing && !wonder.active;
  const story = {
    cinematic: () => (ready() ? WONDER_CINEMATICS[WONDERS.order[next]] : null),
    onTap() { if (!ready()) { taps.nudge.onTap(); return; } now = WONDERS.order[next]; next = (next + 1) % WONDERS.order.length; wonder.start(); },
  };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), place = at => bibi.object.position.set(...at);

  function opening(t, dt) {
    Object.assign(bibi, still); let wanted = FRONT; const low = footing(1, 0), start = edge(0, IN, low), middle = [ROOMS[0][0], TOP + footing(1, UPRIGHT), ROOMS[0][2]];
    if (t < S.down[1]) { const u = part(t, S.down), k = smooth(u); place(mix(L.stand, start, k)); bibi.object.position.y += arc(u, .55); bibi.rear = UPRIGHT * (1 - k); bibi.flap = hold(t, [S.down[0] - .2, S.down[1]], .4); bibi.wave = hold(t, S.look, .4); wanted = t < S.down[0] - .5 ? FRONT : .75; }
    else if (t < S.hop[0]) { const u = part(t, S.round), k = u < .1 ? 5 * u * u / .9 : u > .9 ? 1 - 5 * (1 - u) ** 2 / .9 : (u - .05) / .9, a = IN + TAU * k; place(edge(0, a, low)); bibi.rear = 0; bibi.walk = hold(t, S.round, .4); bibi.nod = .18 * bibi.walk * (1 + Math.sin(t * 6)); wanted = t < S.round[1] ? a + Math.PI / 2 : .75; }
    else if (t < S.back[0]) { const u = part(t, S.hop), k = smooth(u); place(mix(start, middle, k)); bibi.object.position.y += arc(u, .9); bibi.rear = UPRIGHT * k; bibi.cheer = hold(t, [S.hop[0], S.back[0]], .4); wanted = -.2; }
    else { const u = part(t, S.back), k = smooth(u); place(mix(middle, L.stand, k)); bibi.object.position.y += arc(u, .6); bibi.flap = hold(t, [S.back[0] - .2, S.back[1]], .4); bibi.cheer = hold(t, S.cheer, .5); wanted = u > 0 && u < .8 ? IN + .4 : FRONT; }
    heading = turnToward(heading, wanted, dt, 4.6);
    const [own] = hall.rooms; own.lid = part(t, [S.round[0] + .2, S.round[1] + .1]); own.mark = smooth(part(t, [S.hop[1] - .05, S.hop[1] + .35])); hall.rooms[4].lid = hall.rooms[4].mark = hall.rooms[5].lid = hall.rooms[5].mark = 1; sisters.forEach(({ room, i }) => { hall.rooms[room].lid = part(t, [1 + i * .5, 8 + i * .4]); hall.rooms[room].mark = smooth(part(t, [9.5 + i * .3, 10 + i * .3])); }); hall.seal = part(t, S.floor);
    hall.shine = hold(t, [S.floor[0], S.cheer[1]], .7); joy = .7 * hold(t, S.cheer, .5); Object.assign(titi, still, { wave: hold(t, [1, 2.4], .5), cheer: Math.max(hold(t, [S.hop[1], S.back[1]], .5), hold(t, S.cheer, .5)), nod: .15 * hold(t, S.round, .6) * Math.sin(t * 2) });
    if (passed(S.look[0])) sound('hello'); if (passed(S.down[0])) sound('takeoff'); if (passed(S.round[0])) sound('knead'); if (passed(S.hop[1])) { sound('seal'); sparkle(middle, 0xffe07a, 26); } if (passed(S.floor[0] + .7)) sound('mirror'); if (passed(S.back[1])) sound('land'); if (passed(S.cheer[0])) sound('cheer');
  }

  function work(n) {
    const I = WONDERS[now];
    if (n >= I.end) { wonder.stop(); return; }
    if (now === 'carousel') {
      // Six lids lift off and sail round her like a carousel.
      const up = smooth(part(n, I.rise)) * (1 - smooth(part(n, I.land))), grow = Math.min(1, n * 2) * (1 - smooth(part(n, [I.end - .5, I.end]))), ride = hold(n, I.ride, .8); discs.mesh.visible = marks.mesh.visible = true;
      for (let i = 0; i < 6; i++) { const a = .75 + i / 6 * TAU + TAU * smooth(part(n, [I.rise[0], I.land[1]])), r = ROOM.far + (2.15 - ROOM.far) * up, y = TOP + .1 + (SY + .75 - TOP + .4 * Math.sin(n * 2.6 + i * TAU / 3)) * up, lean = .22 * up * Math.sin(n * 2.6 + i); discs.put(i, [Math.sin(a) * r, y, Math.cos(a) * r], [Math.max(.001, .78 * grow), Math.max(.001, grow), Math.max(.001, .78 * grow)], [lean, a, 0]); marks.put(i, [Math.sin(a) * r, y + .1, Math.cos(a) * r], [Math.max(.001, .36 * grow), Math.max(.001, .12 * grow), Math.max(.001, .36 * grow)], [lean, a, 0]); }
      bibi.object.position.y = SY + .75 * ride + .15 * ride * Math.sin(n * 2.6); bibi.flap = hold(n, [I.ride[0] - .1, I.ride[1] - .1], .5); bibi.cheer = ride; turn = TAU * smooth(part(n, [1.4, 6])); joy = .6 * ride;
      if (wonder.passed(I.rise[0])) sound('carousel'); if (wonder.passed(I.land[1])) { sound('land'); sparkle(L.stand, 0xffe07a); }
    } else if (now === 'stairs') {
      // Steps of coloured wax wind up; each one sings when she hops on it.
      stairs.mesh.visible = true; const feet = footing(1, UPRIGHT), stops = [L.stand, ...Array.from({ length: STAIRS }, (_, i) => { const [x, y, z] = stairAt(i); return [x, y + PLATE / 2 + feet, z]; })], v = Math.min(STAIRS, Math.max(0, (n - I.first) / I.beat)), i = Math.min(STAIRS - 1, Math.floor(v)), u = part(v - i, [.1, 1]), down = part(n, I.glide), at = mix(stops[i], stops[i + 1], smooth(u));
      at[1] += arc(u, .3); place(mix(at, L.stand, smooth(down))); bibi.flap = hold(n, [I.glide[0] - .2, I.glide[1]], .4); bibi.cheer = hold(n, [4.2, 5.6], .4); joy = .7 * bibi.cheer; const out = smooth(part(n, I.away)); turn = TAU * smooth(part(n, [I.first, 4.6]));
      for (let k = 0; k < STAIRS; k++) { const [x, y, z] = stairAt(k), made = smooth(part(n, [I.build[0] + k * .12, I.build[0] + .5 + k * .12])), on = Math.max(0, 1 - Math.abs(v - k - 1) * 1.4) * (1 - down), s = Math.max(.001, .5 * made * (1 - out)); stairs.put(k, [x, y - .06 * on * made - 1.2 * (1 - made), z], [s * (1 + .12 * on), Math.max(.001, made * (1 - out)), s * (1 + .12 * on)], [0, k, 0]); }
      if (wonder.passed(I.build[0])) sound('pop'); if (wonder.passed(I.first + I.beat * .8)) sound('stairs'); if (wonder.passed(4.4)) { sound('cheer'); sparkle([0, 5.2, 0], 0xffd0f0, 26); } if (wonder.passed(I.glide[1])) sound('land');
    } else {
      // Panes of honey glass join to butterfly wings, and she floats on them.
      back.visible = true; const up = hold(n, I.beat, 1), out = smooth(part(n, I.away)); bibi.object.position.y = SY + .85 * up + .1 * up * Math.sin(n * 2); back.position.y = bibi.object.position.y + .3;
      for (const { wing, panes, s } of wings) { wing.rotation.y = -s * (.2 + .3 * up * (.5 - .5 * Math.cos(n * 2.6))); WING.forEach(([x, y], i) => { const late = i / WING.length * 1.2, k = smooth(part(n, [I.build[0] + late, I.build[0] + 1 + late])), away = 1 - k + 1.6 * out; panes.put(i, [s * x * (1 + .8 * away), y + 1.6 * away * Math.sin(i * 1.7), -.4 * away], Math.max(.001, Math.min(1, k * 1.5) * (1 - out)), [0, 2.4 * away, 0]); }); }
      bibi.cheer = up; hall.shine = up; joy = .7 * up;
      if (wonder.passed(I.build[0])) sound('wings'); if (wonder.passed(2.6)) sparkle([0, SY + 1.4, -.3], 0xffe0a0, 30); if (wonder.passed(I.away[0])) sound('mirror');
    }
  }

  function update(dt) {
    const step = dt > 0 ? dt : 0, t = film.playing ? storyTime : (elapsed += step), nudged = taps.nudge.step(step), cheerful = taps.titi.step(step), called = taps.builders.step(step), rung = taps.rooms.step(step), lit = taps.picture.step(step); stroll += step;
    if (film.playing) opening(t, step);
    else {
      const n = wonder.update(step); if (wonder.active) work(n); else if (n >= 0) calm();
      hall.shine = Math.max(hall.shine * (wonder.active ? 1 : 0), lit); titi.cheer = Math.max(cheerful, .8 * joy); titi.flap = cheerful;
    }
    hall.rooms.forEach((room, i) => { room.lift = i === 4 ? 0 : .22 * rung * Math.max(0, Math.sin(t * 3 - i)) ** 2; });
    passed = () => false;
    bibi.object.rotation.y = heading + turn; const told = bibi.look; bibi.look += .3 * nudged * Math.sin(t * 5);
    for (const { bee, room, i } of sisters) { const a = i * 2 + stroll * .42, k = Math.max(.7 * joy, called), [x, y, z] = edge(room, a, footing(SIZE, 0)); bee.object.position.set(x, y + hall.rooms[room].lift + .45 * k * Math.sin(t * 3.2 + i) ** 2, z); bee.object.rotation.y = a + Math.PI / 2; Object.assign(bee, { walk: .8, nod: .12 * (1 + Math.sin(t * 3 + i)), flap: .8 * k, look: .15 * Math.sin(t * .7 + i) }); }
    titi.object.position.set(L.titi[0], L.titi[1] + .5 * Math.max(cheerful, .6 * joy) * Math.sin(t * 3.2) ** 2, L.titi[2]); titi.object.rotation.y = .9 + .3 * cheerful * Math.sin(t * 2);
    for (const thing of [hall, bibi, titi, sparkles]) thing.update(step); for (const { bee } of sisters) bee.update(step);
    bibi.look = told; set.update(step, joy);
  }
  function resetPose() {
    storyTime = 0; elapsed = S.settle; passed = () => false;
    for (const thing of [wonder, hall, bibi, titi, set, ...Object.values(taps)]) thing.reset(); for (const { bee } of sisters) bee.reset();
    sparkles.clear(); next = stroll = 0; now = WONDERS.order[0]; calm(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeColoredParts(THREE, scene);
  return { ...template.complete({ update, reset, music: MUSIC.wax, tapTargets: [
    { id: 'bibi', object: bibi.object, hit: hits.bibi, cinematic: story.cinematic, onTap: story.onTap },
    { id: 'titi', object: titi.object, hit: hits.titi, onTap: taps.titi.onTap }, { id: 'builders', object: builders, onTap: taps.builders.onTap }, { id: 'rooms', object: hall.chambers, onTap: taps.rooms.onTap }, { id: 'picture', object: picture, onTap: taps.picture.onTap },
    ...set.targets,
  ].map(toTapTarget) }), watch: film };
}
