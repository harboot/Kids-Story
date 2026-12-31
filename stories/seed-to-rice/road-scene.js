import { createRoadFilm } from './road-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { childView, createCharacter } from './cast.js';
import { createCountryside, slopeAt } from './countryside.js';
import { createCrowd } from './crowd.js';
import { metadata } from './metadata.js';
import { arc } from './props.js';
import { DECK, LOAD, LOADED, createRiceTruck } from './ricetruck.js';
import { createBloom, createBunch, createRoadLife } from './roadlife.js';
import { createSeeds } from './seeds.js';
import { addSky } from './sky.js';
import { createEgrets } from './village.js';

// Scene 6, "On the Road": the last sacks hop onto the truck, Pak Tani and Shania sit down on
// the load, and off they go, over the hill and across the big bridge, until a family of
// ducks wants to cross. The truck stays at the origin and the country rolls by
// (countryside.js). Every tap on Pak Tani is the next surprise: balloons lift the truck into
// the air, he throws seeds and flowers spring up along the road, and the whole load dances.
export const ROAD_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: .12, yaw: .12 }), stand: .74, shania: Object.freeze({ x: 1.05, z: .12, yaw: .05 }), pile: Object.freeze([1.2, 0, 3.1]),
  eyes: Object.freeze({ eye: Object.freeze([1.35, 3.15, 1]), look: Object.freeze([-.5, 2.75, -.6]) }),
});
const L = ROAD_LAYOUT;
export const ROAD_STEPS = Object.freeze({ load: .4, gap: .3, hop: .75, sit: [2.5, 3.4], go: [2.9, 10.9], ducks: [9.3, 12.5], onward: 12.5, cheer: [12.6, 13.3], settle: 13.9 });
const S = ROAD_STEPS;
export const DRIVE = Object.freeze({ first: 64, cruise: 4, ease: .2 });
/** The way driven at second t of the opening: to the ducks, a stop, and on at the calm pace of play. */
export function drivenAt(t) {
  const u = Math.max(0, Math.min(1, span(t, S.go))), a = DRIVE.ease, way = u < a ? u * u / (2 * a) : u > 1 - a ? 1 - a - (1 - u) ** 2 / (2 * a) : u - a / 2, on = Math.max(0, Math.min(1, span(t, [S.onward, S.settle])));
  return DRIVE.first * way / (1 - a) + DRIVE.cruise * (S.settle - S.onward) * (on ** 3 - on ** 4 / 2);
}
/** The height the camera must clear: the truck, its companions, and the hill that may rise beside it. */
export const roadGround = (x, z) => (x > -4.7 && x < 2.8 && Math.abs(z) < 1.5 ? (x < -2.2 ? 3.4 : 3) : x > 2.6 && x < 6 && z > 1.8 && z < 3.4 ? 1.9 : 1.2);
export const ROAD_POSE = Object.freeze({ position: Object.freeze([.8, 4.1, 5.6]), target: Object.freeze([L.hero.x, 2.65, L.hero.z]), lookUpLimit: 55, orbitGround: roadGround });
export const ROAD_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [.4, 1.9, .4], angle: .45, distance: 9.4, height: 2.6 }, // the last sacks hop on
    { t: 2.8, look: [-.2, 2.2, 0], angle: .15, distance: 7, height: 1.6 },
    { t: 5, look: [-1, 2.1, 0], angle: -.75, distance: 9, height: 2 }, // up the hill
    { t: 8, look: [0, 2.6, -1], angle: .3, distance: 12.6, height: 3.4 }, // the big bridge
    { t: 9.8, look: [-2.6, 1.8, 0], angle: -.35, distance: 9.4, height: 2.8 },
    { t: 11.4, look: [-4.6, 1.2, 0], angle: -.45, distance: 7.4, height: 2.6 }, // the ducks
    { t: 13, look: [0, 2.5, 0], angle: .1, distance: 5.8, height: 1.5 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['fly', 'bloom', 'dance']),
  fly: Object.freeze({ end: 9.6, blow: [.1, 1.9], up: [1.5, 3.9], down: [6.2, 8.4], pop: [8, 9.2], high: 5.4, wave: [3.6, 5.8] }),
  bloom: Object.freeze({ end: 7.6, throws: [.6, 1.7, 2.8, 3.9], arc: .8, gone: [6.6, 7.5], cheer: [5, 5.9] }),
  dance: Object.freeze({ end: 7.4, run: [.2, 6.4], rate: 6, cheer: [1.4, 5.6] }) });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  fly: view(9.8, { t: 1.8, look: [0, 3.6, 0], angle: .3, distance: 9, height: .6 }, { t: 4, look: [-.4, 3.1, 0], angle: -.3, distance: 10.4, height: 1.6 }, { t: 6.6, look: [-.4, 2.9, 0], angle: -.5, distance: 10, height: 2.2 }, { t: 8.6, look: [0, 2.7, 0], angle: 0, distance: 6.6, height: 1.6 }),
  bloom: view(7.8, { t: 1.6, look: [-.3, 2.1, .8], angle: -.4, distance: 7.6, height: 2.4 }, { t: 5, look: [0, 1.8, .8], angle: .4, distance: 8.4, height: 2.8 }),
  dance: view(7.6, { t: 1.6, look: [0, 2.3, 0], angle: -.4, distance: 6.8, height: 1.7 }, { t: 5, look: [.3, 2.3, 0], angle: .4, distance: 7, height: 1.7 }),
});
const lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createRoadScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'road'), ...ROAD_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xc4e6f4, fog: [28, 61], fogColor: 0xdcecea, hemisphere: [0xf4fbff, 0x9ab070, 2.2], sun: { color: 0xfff2d4, intensity: 2.1, position: [5, 10, 8] } });
  const sky = addSky(THREE, scene, { top: 0x3f98e4, mid: 0x98d4f6, horizon: 0xf4f4e0, sun: { direction: [-.6, .5, -.6], color: 0xfff4c0, size: 6 } });
  const sound = createStorySound(audio), country = createCountryside(THREE, scene, kit), truck = createRiceTruck(THREE, scene, kit, { sound }), life = createRoadLife(THREE, scene, kit, country, { sound }), egrets = createEgrets(THREE, scene);
  const person = who => createCharacter(THREE, truck.deck, kit, who, { ...L[who === 'pak-tani' ? 'hero' : who], sound }), hero = person('pak-tani'), shania = person('shania');
  const bloom = createBloom(THREE, country), bunch = createBunch(THREE, truck.deck, kit), seeds = createSeeds(THREE, truck.deck, { count: 40 }), sparkles = createSparkles(THREE, scene, { count: 56 });
  // Keep Shania readable while seated; measure the seat after scaling her uniformly.
  shania.object.scale.setScalar(1.025);
  // Sitting, the hips rest on the sacks: how high somebody must be lifted for that.
  scene.updateMatrixWorld(true); const seatOf = one => DECK.seat - DECK.y - (one.joint('hips').getWorldPosition(new THREE.Vector3()).y - one.object.getWorldPosition(new THREE.Vector3()).y) + .1 * one.height / 1.82, seats = new Map([[hero, seatOf(hero)], [shania, seatOf(shania)]]);

  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint });
  let storyTime = 0, passed = () => false;
  const film = createRoadFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => !film.playing && !trick.active && !hero.busy, together = createCrowd([shania]), { ask, join } = together;
  let next = 0, now = TRICKS.order[0], heading = 0, time = 0, sitting = 0, begun = 0;
  const rest = () => { country.lift = truck.wave = truck.honk = life.dance = 0; bunch.show(0, 0); bloom.hide(); seeds.hide(); };
  function settled() { sitting = 1; country.driven = Math.max(country.driven, drivenAt(S.settle)); country.cross = 1; country.walking = 0; truck.flying.fill(null); rest(); }
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; begun = country.driven; trick.start(); },
  };

  function opening(t, dt) {
    const T = hero.travel; sitting = smooth(part(t, S.sit)); country.driven = drivenAt(t);
    heading = t < .05 ? .5 : turnToward(heading, t < 2.2 ? .5 : t < 9.4 ? L.hero.yaw : t < 12.3 ? -.5 : L.hero.yaw, dt, 3);
    Object.assign(T, { weight: 1, x: L.hero.x, z: lerp(L.stand, L.hero.z, sitting), yaw: heading, palm: hold(t, [.3, 2.2], .5), wave: Math.max(hold(t, [3.8, 5.4], .7), hold(t, [10.6, 12], .7)), cheer: Math.max(hold(t, [7, 8.4], .69), hold(t, S.cheer, .69)) });
    Object.assign(shania.travel, { weight: 1, x: L.shania.x, z: lerp(L.stand, L.shania.z, sitting), yaw: L.shania.yaw });
    // The last sacks hop from the roadside onto the load.
    for (let i = LOADED; i < LOAD.length; i++) {
      const n = i - LOADED, start = S.load + n * S.gap, u = part(t, [start, start + S.hop]), from = [L.pile[0] + (n % 2 ? .5 : -.5), .02 - DECK.y + Math.floor(n / 2) * -.4 + .8, L.pile[2]], k = smooth(u);
      truck.flying[i] = u >= 1 ? null : [0, 1, 2].map(m => lerp(from[m], LOAD[i][m], k) + (m === 1 ? arc(u, 1.1) : 0));
      if (passed(start + S.hop)) sound('thump');
    }
    country.cross = smooth(part(t, S.ducks)); country.walking = hold(t, S.ducks, .4); truck.honk = Math.max(hold(t, [2.9, 3.9], .3), hold(t, [12.3, 13], .3));
    ask(shania, 'clap', hold(t, [1, 2.6], .6)); ask(shania, 'cheer', hold(t, [5, 5.8], .6)); ask(shania, 'cheer', hold(t, [7.2, 8.4], .6)); ask(shania, 'wave', hold(t, [10.4, 12], .7)); ask(shania, 'cheer', hold(t, S.cheer, .6));
    if (passed(.1)) sound('hops');
    if (passed(3)) sound('honk');
    if (passed(3.5) || passed(6.6)) sound('drive');
    if (passed(7)) sound('cheer');
    if (passed(8.6)) sound('beep');
    if (passed(S.ducks[0] + .5) || passed(S.ducks[0] + 1.8)) sound('quack');
    if (passed(S.onward)) sound('honk');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 4, .3, 0xffffff); }
  }

  function work(n, dt) {
    const T = hero.travel, I = TRICKS[now]; let want = L.hero.yaw;
    if (n >= I.end) { trick.stop(); return; }
    if (now === 'fly') {
      const float = smooth(part(n, I.up)) * (1 - smooth(part(n, I.down))); country.lift = I.high * float + .22 * float * Math.sin(n * 1.8); bunch.show(part(n, I.blow) * (1 - part(n, I.pop)), time);
      T.palm = hold(n, [.1, 1.4], .5); T.cheer = hold(n, [1.9, 3], .69); T.wave = hold(n, I.wave, .7); ask(shania, 'cheer', hold(n, [1.9, 3.4], .6)); ask(shania, 'wave', hold(n, [4.2, 6], .7)); ask(shania, 'clap', hold(n, [8.4, 9.2], .6));
      if (trick.passed(I.blow[0])) sound('pop');
      if (trick.passed(I.blow[0] + .8)) sound('hops');
      if (trick.passed(I.up[0])) sound('whirr');
      if (trick.passed(I.up[1])) sound('rainbow');
      if (trick.passed(I.down[0])) sound('breeze');
      if (trick.passed(I.down[1])) { sound('thump'); sound('honk'); }
    } else if (now === 'bloom') {
      const count = I.throws.filter(start => n >= start).length - 1, start = I.throws[Math.max(0, count)], side = count % 2 ? 1 : -1; bloom.show(begun, n - I.throws[0], part(n, I.gone));
      if (n < I.cheer[0] - .5) want = L.hero.yaw - .35 * side; T.pouch = hold(n, [.05, .6], .3); T.palm = Math.max(...I.throws.map(at => hold(n, [at - .3, at + .6], .3))); T.cheer = hold(n, I.cheer, .69);
      seeds.fly(count < 0 ? 0 : part(n, [start, start + I.arc]), [-.3, 1.75, .8], [side * 2.4 - .5, -.9, 4.6], .7);
      ask(shania, 'clap', hold(n, [1.4, 4.4], .6)); ask(shania, 'cheer', hold(n, I.cheer, .6));
      for (const at of I.throws) if (trick.passed(at)) sound('seeds');
      if (trick.passed(1.6) || trick.passed(3.6)) sound('sprout');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 4, .4, 0xffd84a); }
    } else {
      truck.wave = life.dance = hold(n, I.run, .8); truck.beat = life.beat = n * I.rate; truck.honk = Math.max(hold(n, [.4, 1.4], .3), hold(n, [3.4, 4.4], .3));
      T.cheer = hold(n, I.cheer, .69); T.nod = .5 * hold(n, I.run, .6); ask(shania, 'cheer', hold(n, [1.8, 5.8], .6));
      if (trick.passed(I.run[0])) sound('millsong');
      if (trick.passed(.5) || trick.passed(3.5)) sound('honk');
      if (trick.passed(I.cheer[1])) { sound('cheer'); sparkle(0, 4, .3, 0xffe07a, 20); }
    }
    heading = turnToward(heading, want, dt, 2.6); Object.assign(T, { weight: 1, x: L.hero.x, z: L.hero.z, yaw: heading });
  }

  /** Sits somebody down on the sacks, hopping along with the load. */
  function seat(one, k) { one.travel.sit = k; one.object.position.y = seats.get(one) * k + .02 + truck.hopAt(one.travel.x || one.object.position.x) * k; }
  function update(dt) {
    const frame = dt > 0 ? dt : 0, t = storyTime; time += frame;
    if (film.playing) opening(t, frame); else { country.driven += DRIVE.cruise * frame; const n = trick.update(frame); if (trick.active) work(n, frame); }
    passed = () => false;
    join(frame); truck.driven = country.driven; truck.slope = slopeAt(country.driven) * (1 - Math.min(1, country.lift)); hero.travel.sit = sitting; shania.travel.sit = sitting;
    for (const thing of [country, truck, life, hero, shania, egrets, sky, sparkles]) thing.update(frame);
    seat(hero, sitting); seat(shania, sitting);
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, country, truck, hero, shania, together, life, egrets, sky]) thing.reset();
    sparkles.clear(); next = heading = time = sitting = begun = 0; now = TRICKS.order[0]; rest(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childView(shania, L.eyes), ...template.complete({ update, reset, music: MUSIC.road, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap }, ...[shania, ...truck.targets, ...life.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
