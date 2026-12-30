import { createHarbourFilm } from './harbour-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { farmerPose } from './camera.js';
import { childView, createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { QUAY, SEAT, SLING, createDolphins, createHarbour, createLanterns, haul, quayGround } from './harbour.js';
import { metadata } from './metadata.js';
import { addSky } from './sky.js';
import { createTraffic, createVehicle } from './vehicles.js';
import { createEgrets } from './village.js';

// Scene 7, "The Harbour": the crane lifts a net full of rice sacks high into the air and
// into the ship, which blows its horn and sails out into the orange sea. Every tap on Pak
// Tani is the next surprise: dolphins leap for him, he rides through the air on the
// crane's swing, and paper lanterns rise into the evening. A tap on the crane shows it at
// work: it carries a net from the truck to the quay, and the next time back again.
export const HARBOUR_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: 0, yaw: .12 }), shania: Object.freeze({ x: -1.5, z: .7, yaw: .45 }), driver: Object.freeze({ x: 4.3, z: .6, yaw: -.5 }), grandpa: Object.freeze({ x: QUAY.fisher[0], z: QUAY.fisher[1], yaw: Math.PI - .5 }),
  signal: Object.freeze([.7, -1.3]), wave: Object.freeze([-.2, -1.9]), hold: Object.freeze([-.7, -7.7]), sailed: Object.freeze([-5, -17, .1]),
  eyes: Object.freeze({ eye: Object.freeze([-1.6, 1.36, 2.3]), look: Object.freeze([-.4, 1.9, -3]) }),
});
const L = HARBOUR_LAYOUT;
export const HARBOUR_STEPS = Object.freeze({ lift: [1.2, 6.6], stow: [6.4, 7.6], free: [7, 9], horn: 7.9, sail: [8.5, 13.9], walk: [6.6, 7.8], home: [11.4, 12.6], cheer: [12.6, 13.2], settle: 13.9 });
const S = HARBOUR_STEPS, HIGH = 7.2, BED = .72, HOLD = 3.1 + QUAY.water + .1;
export const harbourGround = (x, z) => (Math.hypot(x - L.shania.x, z - L.shania.z) < .8 ? 1.6 : Math.hypot(x - L.driver.x, z - L.driver.z) < .7 ? 1.9 : quayGround(x, z));
export const HARBOUR_POSE = farmerPose([L.hero.x, L.hero.z], { orbitGround: harbourGround });
export const HARBOUR_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [1, 3, -3], angle: -.35, distance: 12.5, height: 1.8 }, // the harbour in the evening sun
    { t: 2.2, look: [1.8, 1.8, -1.6], angle: -.1, distance: 7, height: 1.2 }, // the net is on its way up
    { t: 4.2, look: [1, 4.3, -3.6], angle: .25, distance: 9.5, height: -.6 }, // high in the air
    { t: 6.6, look: [-.6, 3, -6], angle: .1, distance: 10.4, height: 2.6 }, // into the ship
    { t: 9, look: [-.6, 2.6, -5], angle: -.25, distance: 10, height: 1.4 }, // the horn
    { t: 11.6, look: [-2, 2.2, -5], angle: .3, distance: 10, height: 1.2 }, // out to sea
    { t: 13, look: [0, 1.4, 0], angle: .1, distance: 5, height: 1.3 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['dolphins', 'ride', 'lanterns']),
  dolphins: Object.freeze({ end: 8.4, call: [.3, 1.3], from: 1, leaps: 2, cheer: [2, 4.8], back: 5.8 }),
  ride: Object.freeze({ end: 11, come: [0, 1.6], under: [1.6, 2.2], sit: [2, 2.6], up: [2.6, 4.2], out: [3.6, 6], home: [6.1, 8.5], down: [7.4, 9], stand: [9, 9.5], away: [9.3, 9.9], rest: [9.8, 11], wave: [4.4, 7.2] }),
  lanterns: Object.freeze({ end: 8.4, light: .5, gone: [7.3, 8.3], cheer: [1, 2.2], wave: [3.4, 6.2] }) });
/** A tap on the crane. */
export const MACHINE = Object.freeze({ end: 8.6, grab: [0, 1.6], haul: [1.8, 6.6], rest: [6.9, 8.5], clap: [6.7, 7.8] });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  dolphins: view(8.6, { t: 1.2, look: [0, 1.5, -2.2], angle: .15, distance: 7.6, height: 1.4 }, { t: 3.4, look: [.2, 1.5, -3.2], angle: -.15, distance: 8, height: 1.4 }, { t: 5.6, look: [0, 1.5, -2], angle: .1, distance: 7.2, height: 1.4 }),
  ride: view(11.2, { t: 2, look: [0, 1.7, 0], angle: .3, distance: 5.6, height: .9 }, { t: 4.2, look: [0, 3.9, -.4], angle: .15, distance: 7.4, height: .6 }, { t: 6, look: [1.4, 4.1, -4], angle: -.15, distance: 9.4, height: .8 }, { t: 8.4, look: [.1, 2.9, -.4], angle: .1, distance: 7.2, height: .8 }),
  lanterns: view(8.6, { t: 1.6, look: [0, 1.7, 0], angle: -.3, distance: 6.4, height: .8 }, { t: 5, look: [0, 3.3, -.6], angle: .2, distance: 8, height: -.8 }),
});
export const MACHINE_CINEMATIC = view(8.8, { t: 1.6, look: [5.6, 3, .4], angle: -.6, distance: 10.4, height: 1.8 }, { t: 4.2, look: [5.6, 4, -2.6], angle: -.4, distance: 11.4, height: .6 }, { t: 6.8, look: [3, 1.8, -1.4], angle: -.2, distance: 8.2, height: 1.6 });
const lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window))), blend = (a, b, k) => ({ yaw: lerp(a.yaw, b.yaw, k), reach: lerp(a.reach, b.reach, k), hook: lerp(a.hook, b.hook, k) });

export function createHarbourScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'harbour'), ...HARBOUR_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0xf8c08c, fog: [40, 104], fogColor: 0xfac898, hemisphere: [0xffe4c4, 0x907888, 2.1], sun: { color: 0xffc078, intensity: 2.2, position: [5, 8, 8] } });
  const sky = addSky(THREE, scene, { top: 0x6a78c0, mid: 0xf4a878, horizon: 0xffd07a, sun: { direction: [-.26, .13, -.95], color: 0xfff0a8, size: 8 }, clouds: { color: 0xffe0cc, emissive: 0xa06058 } });
  const sound = createStorySound(audio), harbour = createHarbour(THREE, scene, kit, { sound }), { crane, ship, nets: [first, second], swing } = harbour, traffic = createTraffic(THREE, scene, kit, sound), gulls = createEgrets(THREE, scene);
  const truck = createVehicle(THREE, scene, kit, 'truck', sound); truck.object.position.set(QUAY.truck[0], 0, QUAY.truck[1]); truck.object.rotation.y = Math.PI / 2;
  const person = (who, parent = scene) => createCharacter(THREE, parent, kit, who, { ...L[who === 'pak-tani' ? 'hero' : who], sound }), hero = person('pak-tani'), shania = person('shania'), docker = person('driver'), grandpa = person('grandpa'), sailor = createCharacter(THREE, ship.hull, kit, 'sailor', { x: -5, z: .9, yaw: .2, sound }), crowd = [shania, docker, grandpa, sailor];
  sailor.object.position.y = 2.74; const SIT = -.62; // grandpa sits on the edge of the quay, fishing
  const rod = kit.mesh(new THREE.CylinderGeometry(.015, .03, 2.6, 6).translate(0, 1.3, 0), kit.matte(0x8a5a34), L.grandpa.x - .2, .75, L.grandpa.z - .4, 1, 1, 1, scene); rod.rotation.set(-1, .3, 0, 'YXZ');
  const dolphins = createDolphins(THREE, scene, kit), lanterns = createLanterns(THREE, scene), sparkles = createSparkles(THREE, scene, { count: 56 }), craneHit = createHitBox(THREE, crane.object, { y: 3.4, radius: 1.9, name: 'Crane hit area' });

  const REST = crane.over([1.5, -6.5], 6.4), ON_QUAY = crane.over(QUAY.pickup, SLING), ON_SHIP = crane.over(L.hold, HOLD + SLING), bed = [QUAY.truck[0] - .65, QUAY.truck[1]], ON_TRUCK = crane.over(bed, BED + SLING, -1); // the way round over the sea
  const BEHIND = crane.over([0, -2.2], .94 + SEAT), HERE = crane.over([L.hero.x, L.hero.z], .94 + SEAT), OUT = crane.over([1.7, -5.4], 3.6 + SEAT);
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint });
  let storyTime = 0, passed = () => false;
  const film = createHarbourFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(MACHINE.end, ...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => !film.playing && !trick.active && !hero.busy, together = createCrowd(crowd), { ask, join } = together, everybody = amount => { for (const one of crowd) ask(one, 'cheer', amount); };
  let next = 0, now = TRICKS.order[0], heading = 0, girlHeading = 0, high = 0, onTruck = true;
  function rest() { crane.set(REST); high = 0; swing.visible = false; dolphins.hide(); lanterns.hide(); second.show(...parked()); }
  const parked = () => (onTruck ? [[bed[0], BED, bed[1]]] : [[QUAY.pickup[0], 0, QUAY.pickup[1]]]), hanging = drop => { const [x, y, z] = crane.at; return [x, y - drop, z]; };
  function settled() { [ship.x, ship.z, ship.yaw] = L.sailed; ship.stowed = 1; ship.steam = .2; ship.moving = 0; first.show([0, -9, 0], 0); rest(); }
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; trick.start(); },
  };
  const machine = { cinematic: () => (ready() ? MACHINE_CINEMATIC : null), onTap() { if (!ready()) { sound('winch'); return; } now = 'machine'; heading = L.hero.yaw; trick.start(); } };

  function opening(t, dt) {
    const T = hero.travel, G = shania.travel, walk = smooth(part(t, S.walk)), home = smooth(part(t, S.home)), at = t < S.home[0] ? [lerp(L.signal[0], L.wave[0], walk), lerp(L.signal[1], L.wave[1], walk)] : [lerp(L.wave[0], L.hero.x, home), lerp(L.wave[1], L.hero.z, home)];
    const want = t < 3.4 ? 1.7 : t < S.walk[0] ? 2.6 : t < S.walk[1] - .3 ? -2.4 : t < S.home[0] ? -2.9 : L.hero.yaw; heading = t < .05 ? 1.7 : turnToward(heading, want, dt, 3.4);
    Object.assign(T, { weight: 1, x: at[0], z: at[1], yaw: heading, walk: Math.max(hold(t, [S.walk[0], S.walk[1] - .3], .3), hold(t, [S.home[0], S.home[1] - .3], .3)), palm: hold(t, [.6, 2], .5), brim: hold(t, [3.2, 5.6], .6), wave: hold(t, [8.6, 11.2], .7), cheer: hold(t, S.cheer, .69) });
    girlHeading = t < .05 ? 2 : turnToward(girlHeading, t < 11.6 ? (t < 7.4 ? 2.4 : -2.9) : L.shania.yaw, dt, 3); Object.assign(G, { weight: 1, x: L.shania.x, z: L.shania.z, yaw: girlHeading });
    // The net goes up, across the water and into the hold; then the crane swings out of the way.
    if (t < S.stow[0] + .2) { crane.set(haul(ON_QUAY, ON_SHIP, part(t, S.lift), HIGH + SLING - 1.4)); first.show(hanging(SLING), 1, true); }
    else { const u = part(t, S.free); crane.set(haul(ON_SHIP, REST, u, 7.4)); first.show([L.hold[0], HOLD, L.hold[1]], 1 - smooth(part(t, S.stow))); }
    ship.stowed = part(t, S.stow); const go = part(t, S.sail), k = go * go * (3 - 2 * go); [ship.x, ship.z, ship.yaw] = [0, -7.7, 0].map((from, i) => lerp(from, L.sailed[i], k)); ship.steam = Math.max(hold(t, [S.horn, S.horn + 2.4], .4), .2 + .6 * hold(t, S.sail, .6)); ship.moving = hold(t, S.sail, 1);
    ask(shania, 'clap', hold(t, [2.4, 4.4], .6)); ask(docker, 'wave', hold(t, [1.2, 3], .7)); ask(sailor, 'wave', hold(t, [4.6, 6.6], .7)); ask(shania, 'cheer', hold(t, [7.2, 8.2], .6)); ask(shania, 'wave', hold(t, [8.8, 11.4], .7)); ask(sailor, 'wave', hold(t, [9, 12.4], .7)); ask(docker, 'cheer', hold(t, [8, 9.4], .6)); ask(grandpa, 'wave', hold(t, [9, 11], .7)); ask(shania, 'cheer', hold(t, S.cheer, .6));
    if (passed(.1)) sound('waves');
    if (passed(S.lift[0]) || passed(5)) sound('winch');
    if (passed(3)) sound('gull');
    if (passed(S.stow[0])) { sound('thump'); sparkle(L.hold[0], HOLD + 1, L.hold[1], 0xffe07a); }
    if (passed(S.horn)) sound('shiphorn');
    if (passed(S.sail[0] + 1.2)) sound('waves');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.2, .2, 0xffd84a); }
  }

  function work(n, dt) {
    const T = hero.travel, I = now === 'machine' ? MACHINE : TRICKS[now]; let want = L.hero.yaw, x = L.hero.x, z = L.hero.z;
    if (n >= I.end) { if (now === 'machine') onTruck = !onTruck; trick.stop(); return; }
    if (now === 'dolphins') {
      if (n < I.back) want = 2.7; dolphins.show(n - I.from, I.leaps);
      T.palm = hold(n, I.call, .5); T.cheer = hold(n, I.cheer, .69); T.clap = hold(n, [I.back + .3, I.end - 1], .6); ask(shania, 'cheer', hold(n, [1.6, 5], .6)); ask(docker, 'clap', hold(n, [2, 5], .6)); ask(grandpa, 'cheer', hold(n, [1.8, 4], .6));
      if (trick.passed(I.call[0])) sound('dolphin');
      for (let round = 0; round < I.leaps; round++) { const start = I.from + round * dolphins.gap; if (trick.passed(start + .15)) { sound('splash'); sparkle(round % 2 ? 2.6 : -2.6, QUAY.water + .4, -6, 0xffffff); } if (trick.passed(start + dolphins.leap)) { sound('splash'); sparkle(round % 2 ? -2.6 : 2.6, QUAY.water + .4, -6, 0xffffff); } if (trick.passed(start + .7)) sound('dolphin'); }
    } else if (now === 'ride') {
      const away = part(n, I.rest), out = smooth(part(n, I.out)) * (1 - smooth(part(n, I.home))), up = smooth(part(n, I.up)) * (1 - smooth(part(n, I.down)));
      if (n < I.under[0]) crane.set(haul(REST, BEHIND, part(n, I.come), 6)); else if (n < I.up[0]) crane.set(blend(BEHIND, HERE, smooth(part(n, I.under)))); else if (n < I.away[0]) { const pose = blend(HERE, OUT, out); crane.set({ ...pose, hook: lerp(HERE.hook, OUT.hook, up) }); } else if (n < I.rest[0]) crane.set(blend(HERE, BEHIND, smooth(part(n, I.away)))); else crane.set(haul(BEHIND, REST, away, 6));
      const show = smooth(part(n, [.1, .8])) * (1 - smooth(part(n, [10.2, 10.9]))); swing.visible = show > .01; swing.scale.setScalar(Math.max(.001, show)); swing.position.set(...crane.at); const held = smooth(part(n, I.sit)) * (1 - smooth(part(n, I.stand)));
      if (n >= I.up[0] && n < I.away[0]) { const [px, py, pz] = crane.at; x = px; z = pz; high = py - HERE.hook; } else high = 0;
      T.sit = held; T.wave = hold(n, I.wave, .7); T.cheer = hold(n, [9.6, 10.4], .6); ask(shania, 'wave', hold(n, [4.2, 7.4], .7)); ask(docker, 'wave', hold(n, [4.8, 6.6], .7)); ask(shania, 'clap', hold(n, [9, 10.4], .6)); ask(grandpa, 'clap', hold(n, [4.6, 6.6], .6));
      if (trick.passed(.1) || trick.passed(I.up[0]) || trick.passed(I.down[0])) sound('winch');
      if (trick.passed(I.out[0] + .4)) sound('whoosh');
      if (trick.passed(5)) sound('gull');
      if (trick.passed(I.stand[1])) { sound('cheer'); sparkle(0, 2.2, .2, 0xffd84a); }
    } else if (now === 'lanterns') {
      lanterns.show(n - I.light, part(n, I.gone)); T.cheer = hold(n, I.cheer, .69); T.wave = hold(n, I.wave, .7); ask(shania, 'cheer', hold(n, [1.4, 3], .6)); ask(shania, 'wave', hold(n, [3.8, 6.4], .7)); ask(docker, 'wave', hold(n, [3, 5.4], .7)); ask(grandpa, 'clap', hold(n, [2.4, 5], .6));
      if (trick.passed(I.light)) sound('lanterns');
      if (trick.passed(3.4)) sound('shine');
    } else {
      const [from, to] = onTruck ? [ON_TRUCK, ON_QUAY] : [ON_QUAY, ON_TRUCK]; if (n < I.end - 1) want = 1.5;
      if (n < I.haul[0]) crane.set(haul(REST, from, part(n, I.grab), 6.4)); else if (n < I.rest[0]) { crane.set(haul(from, to, part(n, I.haul), 6.6)); } else crane.set(haul(to, REST, part(n, I.rest), 6.4));
      if (n >= I.haul[0] && n < I.rest[0]) second.show(hanging(SLING), 1, true); else { const place = (n < I.haul[0]) === onTruck; second.show(place ? [bed[0], BED, bed[1]] : [QUAY.pickup[0], 0, QUAY.pickup[1]]); }
      T.brim = hold(n, [2.4, 5.4], .6); T.clap = hold(n, I.clap, .6); ask(docker, 'wave', hold(n, [.6, 2.4], .7)); ask(shania, 'clap', hold(n, I.clap, .6)); ask(docker, 'cheer', hold(n, I.clap, .6));
      if (trick.passed(.1) || trick.passed(I.haul[0]) || trick.passed(5.2)) sound('winch');
      if (trick.passed(I.haul[1])) { sound('thump'); const [px, , pz] = crane.at; sparkle(px, 1.4, pz, 0xffe07a, 8); }
    }
    heading = turnToward(heading, want, dt, 2.6); Object.assign(T, { weight: 1, x, z, yaw: heading });
  }

  function update(dt) {
    const frame = dt > 0 ? dt : 0, t = storyTime;
    if (film.playing) opening(t, frame); else { const n = trick.update(frame); if (trick.active) work(n, frame); }
    passed = () => false;
    join(frame); grandpa.travel.sit = 1;
    for (const thing of [hero, ...crowd, harbour, truck, traffic, gulls, sky, sparkles]) thing.update(frame);
    hero.object.position.y = high; grandpa.object.position.y = SIT;
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, hero, ...crowd, together, harbour, truck, traffic, gulls, sky]) thing.reset();
    sparkles.clear(); next = heading = girlHeading = high = 0; onTruck = true; now = TRICKS.order[0]; rest(); if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childView(shania, L.eyes), ...template.complete({ update, reset, music: MUSIC.harbour, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap }, { id: 'crane', object: crane.object, hit: craneHit, ...machine }, ...[...crowd, truck, ...harbour.targets, ...traffic.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
