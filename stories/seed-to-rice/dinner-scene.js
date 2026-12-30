import { createDinnerFilm } from './dinner-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { farmerPose } from './camera.js';
import { childView, createCharacter } from './cast.js';
import { createCrowd } from './crowd.js';
import { metadata } from './metadata.js';
import { arc } from './props.js';
import { createSeeds } from './seeds.js';
import { addSky } from './sky.js';
import { SCREEN, TERRACE, createFireworks, createShadowPlay, createTerrace, createTumpeng, terraceGround } from './terrace.js';
import { createVillage } from './village.js';

// Scene 10, "Rice for Everyone": the lanterns light up, friends from the journey come to the
// long table, Pak Tani brings the big bowl, the rice hops onto every plate, and the stall
// sends bowls too. Every tap on him is the next surprise: fireworks, a mountain of yellow
// rice, and a shadow play of the whole journey. A tap on the stall shows it at work.
export const DINNER_LAYOUT = Object.freeze({
  hero: Object.freeze({ x: 0, z: 0, yaw: .12 }), from: Object.freeze([3.6, .5]), serve: Object.freeze([0, -1.25]), shania: Object.freeze({ x: -1.55, z: 1.05, yaw: .5 }),
  mum: Object.freeze({ x: -1.3, z: TERRACE.seat, yaw: 0 }), grandpa: Object.freeze({ x: 1.3, z: TERRACE.seat, yaw: 0 }), miller: Object.freeze({ x: -2.7, z: TERRACE.seat, yaw: 0 }), sailor: Object.freeze({ x: 2.7, z: TERRACE.seat, yaw: 0 }), packer: Object.freeze({ x: 6.1, z: -1.98, yaw: -.6 }),
  eyes: Object.freeze({ eye: Object.freeze([-1.65, 1.36, 2.5]), look: Object.freeze([.2, 1.6, -1.8]) }), sit: -.3,
});
const L = DINNER_LAYOUT;
export const DINNER_STEPS = Object.freeze({ light: [.4, 2.6], arrive: [.8, 3.9], sit: [4, 4.7], bring: [2.8, 5.1], put: [5.3, 6], serve: [6.2, 8.2], bowls: 6.6, home: [8.4, 9.4], eat: [9, 10.4], seed: [10.5, 12.7], cheer: [11.4, 12.9], settle: 13.9 });
const S = DINNER_STEPS;
export const dinnerGround = (x, z) => (Math.hypot(x - L.packer.x, z - L.packer.z) < .8 ? 2 : Math.hypot(x - L.shania.x, z - L.shania.z) < .8 ? 1.6 : terraceGround(x, z));
export const DINNER_POSE = farmerPose([L.hero.x, L.hero.z], { orbitGround: dinnerGround });
export const DINNER_INTRO = Object.freeze({
  duration: S.settle, absolute: true,
  keys: [
    { t: 0, look: [0, 4.4, -3], angle: -.35, distance: 12.5, height: -.6 }, // stars, and the lanterns light up
    { t: 2.6, look: [0, 1.9, -2], angle: -.2, distance: 8, height: 1 },
    { t: 5, look: [.6, 1.2, -1.6], angle: .3, distance: 5.4, height: 1.6 }, // the big bowl
    { t: 6.8, look: [0, 1.1, -2.1], angle: .5, distance: 4.6, height: 1.9 }, // rice for every plate
    { t: 8.4, look: [.4, 1.2, -2], angle: -.3, distance: 5.4, height: 1.7 },
    { t: 10.2, look: [0, 1.4, -1.3], angle: -.1, distance: 5.6, height: 1.2 },
    { t: 12.8, look: [0, 1.7, -.4], angle: .08, distance: 5.8, height: 1 },
  ],
});
export const TRICKS = Object.freeze({ order: Object.freeze(['fireworks', 'tumpeng', 'shadows']),
  fireworks: Object.freeze({ end: 8.2, call: [.1, 1], first: .5, gap: 1.7, cheer: [1.6, 3], more: [4.9, 6.4] }),
  tumpeng: Object.freeze({ end: 7.8, call: [.1, 1.2], grow: [.5, 2.3], gone: [6.3, 7.3], cheer: [2.4, 3.6], clap: [4.2, 5.8] }),
  shadows: Object.freeze({ end: 11.6, open: [.3, 1.1], walk: [.9, 10.3], gone: [10.5, 11.2], palm: [.1, .9], clap: [4, 6], cheer: [9.4, 10.4] }) });
/** A tap on the rice stall. */
export const MACHINE = Object.freeze({ end: 6.4, lid: [.3, 4.2], out: .8, clap: [4.2, 5.4] });
const view = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });
export const TRICK_CINEMATICS = Object.freeze({
  fireworks: view(8.4, { t: 1.4, look: [0, 4, -2], angle: .12, distance: 9.4, height: -1.4 }, { t: 6.4, look: [0, 4, -2], angle: -.12, distance: 9.4, height: -1.4 }),
  tumpeng: view(8, { t: 1.8, look: [0, 2.1, -1], angle: .35, distance: 7, height: .8 }, { t: 5.8, look: [0, 2.1, -1], angle: -.3, distance: 7, height: .8 }),
  shadows: view(11.8, { t: 1.4, look: [0, 2.9, -2.6], angle: .12, distance: 8.2, height: .3 }, { t: 10, look: [0, 2.9, -2.6], angle: -.12, distance: 8.2, height: .3 }),
});
export const MACHINE_CINEMATIC = view(6.6, { t: 1, look: [5, 1.4, -.8], angle: -.55, distance: 4.4, height: .7 }, { t: 2.4, look: [4.8, 1.3, -.9], angle: -.4, distance: 4.4, height: .9 }, { t: 4.2, look: [1.6, 1.2, -1.6], angle: 0, distance: 6, height: 1.6 }, { t: 5.2, look: [.8, 1.2, -1.6], angle: 0, distance: 5.6, height: 1.6 });
const lerp = (a, b, k) => a + (b - a) * k, part = (t, window) => Math.max(0, Math.min(1, span(t, window)));

export function createDinnerScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'dinner'), ...DINNER_POSE, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, { sky: 0x2c3468, fog: [34, 108], fogColor: 0x4a4c84, hemisphere: [0xb8c0ff, 0xa87860, 1.75], sun: { color: 0xffc488, intensity: 1.8, position: [3, 8, 8] } });
  const sky = addSky(THREE, scene, { top: 0x182050, mid: 0x3c4488, horizon: 0xa878a0, sun: { direction: [.42, .42, -.8], color: 0xfff6d0, size: 6 }, clouds: { color: 0x8a90c8, emissive: 0x30386c } });
  const sound = createStorySound(audio), village = createVillage(THREE, scene, kit, { yard: 12 }), terrace = createTerrace(THREE, scene, kit, { sound }), { night, served, big, mound, warung } = terrace;
  const person = who => createCharacter(THREE, scene, kit, who, { ...L[who === 'pak-tani' ? 'hero' : who], sound }), hero = person('pak-tani'), shania = person('shania'), [mum, grandpa, miller, sailor] = ['mum', 'grandpa', 'miller', 'sailor'].map(person), packer = person('packer'), seated = [mum, grandpa, miller, sailor], crowd = [shania, ...seated, packer];
  const seeds = createSeeds(THREE, scene, { count: 120 }), fireworks = createFireworks(THREE, scene), tumpeng = createTumpeng(THREE, scene, kit), shadows = createShadowPlay(THREE, scene, kit), sparkles = createSparkles(THREE, scene, { count: 56 });

  const [sx, sz] = L.serve, bring = createPathMover([[L.from[0], 0, L.from[1]], [1.6, 0, -.5], [sx, 0, sz]]), guests = [[miller, createPathMover([[-9, 0, -4], [-5, 0, -3.5], [L.miller.x, 0, L.miller.z]])], [sailor, createPathMover([[9.4, 0, -4.4], [5.6, 0, -3.7], [L.sailor.x, 0, L.sailor.z]])]];
  const spot = { x: 0, y: 0, z: 0 }, sparkle = (x, y, z, tint, amount = 14) => sparkles.emit(Object.assign(spot, { x, y, z }), { amount, spread: 1, tint });
  let storyTime = 0, passed = () => false;
  const film = createDinnerFilm({ resetPose, render(t, cues) { storyTime = t; passed = cues; } });
  const trick = createActionClock(Math.max(MACHINE.end, ...TRICKS.order.map(key => TRICKS[key].end)), { onEnd() { resetTravel(hero.travel); rest(); } });
  const ready = () => !film.playing && !trick.active && !hero.busy, together = createCrowd(crowd), { ask, join } = together, everybody = amount => { for (const one of crowd) ask(one, 'cheer', amount); };
  const facing = new Map(); let next = 0, now = TRICKS.order[0], heading = 0, time = 0, sitting = 0;
  function rest() { fireworks.hide(); tumpeng.show(0, 0); shadows.show(0, 0); seeds.hide(); Object.assign(warung, { lid: 0, out: 99 }); night.sway = served.hop = 0; }
  function settled() { night.lit = served.serve = sitting = 1; served.eaten = .5; bowlAt(1, 0); mound.scale.set(.32, .12, .32); rest(); }
  /** The big bowl: in his arms (0) or on the table (1). */
  function bowlAt(k, yaw) { const { x, z } = hero.travel, e = smooth(k), arms = [x + Math.sin(yaw) * .56, 1.06, z + Math.cos(yaw) * .56], table = [TERRACE.table[0], TERRACE.top + .03, TERRACE.table[1]]; big.position.set(...arms.map((v, i) => lerp(v, table[i], e) + (i === 1 ? arc(k, .3) : 0))); }
  const story = {
    cinematic: () => (ready() ? TRICK_CINEMATICS[TRICKS.order[next]] : null),
    onTap() { if (!ready()) { sound('hello'); return; } now = TRICKS.order[next]; next = (next + 1) % TRICKS.order.length; heading = L.hero.yaw; trick.start(); },
  };
  const machine = { cinematic: () => (ready() ? MACHINE_CINEMATIC : null), onTap() { if (!ready()) { sound('ding'); return; } now = 'machine'; heading = L.hero.yaw; trick.start(); } };

  function opening(t, dt) {
    const H = hero.travel, way = bring.progress(smooth(part(t, S.bring))), home = smooth(part(t, S.home)), [x, , z] = way.position, want = t < S.bring[0] ? -1.4 : t < S.bring[1] - .4 ? way.yaw : t < S.home[0] ? Math.PI : t < S.home[1] - .5 ? 0 : t < 10.2 ? -.5 : L.hero.yaw; heading = t < .05 ? -1.4 : turnToward(heading, want, dt, 3.6);
    Object.assign(H, { weight: 1, x: lerp(x, L.hero.x, home), z: lerp(z, L.hero.z, home), yaw: heading, walk: Math.max(hold(t, [S.bring[0], S.bring[1] - .4], .3), hold(t, [S.home[0], S.home[1] - .35], .3)), carry: hold(t, [-1, S.put[0] + .2], .5), palm: Math.max(hold(t, [S.serve[0], S.serve[1] - .4], .5), hold(t, [S.seed[0] - .3, S.seed[0] + .3], .4)), cheer: hold(t, S.cheer, .69) });
    bowlAt(part(t, S.put), heading); const left = 1 - part(t, S.serve); mound.scale.set(.32 + .04 * left, .12 + .1 * left, .32 + .04 * left);
    night.lit = part(t, S.light); served.serve = part(t, S.serve); warung.lid = hold(t, [S.bowls - .4, S.bowls + 1.6], .5); warung.out = t - S.bowls; served.eaten = .5 * part(t, S.eat);
    for (const [one, path] of guests) { const at = path.progress(smooth(part(t, S.arrive))), [gx, , gz] = at.position, yaw = t < .05 ? at.yaw : turnToward(facing.get(one), t < S.arrive[1] - .5 ? at.yaw : 0, dt, 3.6); facing.set(one, yaw); Object.assign(one.travel, { weight: 1, x: gx, z: gz, yaw, walk: hold(t, [S.arrive[0], S.arrive[1] - .4], .3) }); }
    sitting = smooth(part(t, S.sit)); for (const one of [...seated, shania]) one.travel.nod = hold(t, S.eat, .5) * (one === shania ? .4 : .7);
    const out = hold(t, S.seed, .8); if (out > .005) seeds.swirl(out, [H.x + .4, 1.4, H.z + .3], [H.x, 0, H.z], t); else seeds.hide();
    ask(shania, 'wave', hold(t, [1.4, 3.2], .7)); ask(mum, 'wave', hold(t, [1.8, 3.4], .7)); ask(grandpa, 'wave', hold(t, [2.2, 3.8], .7)); ask(shania, 'clap', hold(t, [6, 7.8], .6)); ask(packer, 'wave', hold(t, [7.6, 9], .7)); for (const one of seated) ask(one, 'clap', hold(t, [7, 8.4], .6)); everybody(hold(t, S.cheer, .6));
    if (passed(.1)) sound('crickets');
    if (passed(S.light[0])) sound('lanterns');
    if (passed(S.arrive[0] + .4) || passed(S.bring[0] + .3) || passed(S.home[0] + .1)) sound('steps');
    if (passed(S.put[1])) sound('thump');
    if (passed(S.serve[0]) || passed(S.serve[0] + 1)) sound('hops');
    if (passed(S.bowls + 1.4)) sound('whoosh');
    if (passed(S.seed[0])) sound('rainbow');
    if (passed(S.cheer[0])) { sound('cheer'); sparkle(0, 2.4, .2, 0xffd84a, 20); }
  }

  function work(n, dt) {
    const H = hero.travel, I = now === 'machine' ? MACHINE : TRICKS[now], home = L.hero; let want = home.yaw;
    if (n >= I.end) { trick.stop(); return; }
    if (now === 'fireworks') {
      if (n > I.call[1] && n < I.end - 1.6) want = 2.5;
      fireworks.show(n - I.first, I.gap); H.palm = hold(n, I.call, .5); H.cheer = Math.max(hold(n, I.cheer, .6), hold(n, I.more, .6)); ask(shania, 'cheer', hold(n, [1.6, 3], .6)); ask(packer, 'cheer', hold(n, [1.8, 3.4], .6)); for (const one of seated) ask(one, 'clap', hold(n, [2, 4.2], .6)); everybody(hold(n, I.more, .6));
      for (let i = 0; i < 3; i++) if (trick.passed(I.first + i * I.gap + .02)) sound('firework');
      if (trick.passed(I.more[0])) sound('cheer');
    } else if (now === 'tumpeng') {
      if (n < I.gone[1] - .6) want = n < 1.4 ? 2.4 : .5;
      tumpeng.show(part(n, I.grow) * (1 - part(n, I.gone)), n); H.palm = hold(n, I.call, .5); H.cheer = hold(n, I.cheer, .69); H.clap = hold(n, I.clap, .6); everybody(hold(n, I.cheer, .6)); for (const one of crowd) ask(one, 'clap', hold(n, I.clap, .6)); night.sway = hold(n, [2, 6], .8);
      if (trick.passed(I.grow[0])) sound('sprout');
      if (trick.passed(I.grow[1])) { sound('gamelan'); sparkle(0, 4.2, -2, 0xffe07a, 22); }
      if (trick.passed(I.cheer[0])) sound('cheer');
    } else if (now === 'shadows') {
      if (n > 1 && n < I.end - 1.8) want = 2.5;
      shadows.show(part(n, I.open) * (1 - part(n, I.gone)), part(n, I.walk) * (SCREEN.wide + .4 + SCREEN.gap * (SCREEN.figures - 1)), n); H.palm = hold(n, I.palm, .4); H.clap = hold(n, I.clap, .6); H.cheer = hold(n, I.cheer, .6); ask(shania, 'cheer', hold(n, [2.4, 3.6], .6)); ask(shania, 'clap', hold(n, [5, 7], .6)); for (const one of seated) ask(one, 'clap', hold(n, [4, 6.4], .6)); everybody(hold(n, I.cheer, .6));
      if (trick.passed(I.open[0])) sound('whoosh');
      if (trick.passed(1.2) || trick.passed(5.2)) sound('gamelan');
      if (trick.passed(I.cheer[0])) { sound('cheer'); sparkle(0, 2.6, .3, 0xffe07a); }
    } else {
      if (n < I.end - 1.2) want = 1.5;
      warung.lid = hold(n, I.lid, .5); warung.out = n < I.out ? 99 : n - I.out; ask(packer, 'wave', hold(n, [.3, 1.8], .7)); ask(packer, 'clap', hold(n, [3, 4.6], .6)); H.clap = hold(n, I.clap, .5); ask(shania, 'cheer', hold(n, [3.4, 4.8], .6)); for (const one of seated) ask(one, 'clap', hold(n, I.clap, .6)); served.hop = .5 * hold(n, I.clap, .5);
      if (trick.passed(I.lid[0])) sound('puff');
      if (trick.passed(I.out + .5)) sound('hops');
      if (trick.passed(I.out + 1.3)) sound('whoosh');
      if (trick.passed(I.clap[0])) { sound('cheer'); sparkle(0, 1.5, -1.9, 0xffffff); }
    }
    heading = turnToward(heading, want, dt, 3); Object.assign(H, { weight: 1, x: home.x, z: home.z, yaw: heading });
  }

  function update(dt) {
    const frame = dt > 0 ? dt : 0, t = storyTime; time += frame;
    if (film.playing) opening(t, frame); else { const n = trick.update(frame); if (trick.active) work(n, frame); }
    passed = () => false;
    join(frame); for (const one of seated) one.travel.sit = one === miller || one === sailor ? sitting : 1;
    for (const thing of [hero, ...crowd, terrace, village, sky, sparkles]) thing.update(frame);
    for (const one of seated) one.object.position.y = L.sit * one.travel.sit;
  }
  function resetPose() {
    storyTime = 0; passed = () => false;
    for (const thing of [ trick, hero, ...crowd, together, terrace, village, sky]) thing.reset();
    sparkles.clear(); next = heading = time = sitting = 0; now = TRICKS.order[0]; rest(); warung.out = -1; if (!film.playing) settled(); update(0);
  }
  function reset() { film.reset(); resetPose(); }
  reset();
  mergeRigidParts(THREE, scene);
  return { humanView: childView(shania, L.eyes), ...template.complete({ update, reset, music: MUSIC.dinner, tapTargets: [
    { ...targetOf(hero), cinematic: story.cinematic, onTap: story.onTap }, { id: 'rice-stall', object: warung.object, hit: warung.hit, ...machine }, ...[...crowd, ...terrace.targets].map(targetOf),
  ].map(toTapTarget) }), watch: film };
}
const targetOf = ({ id, object, hit, onTap }) => ({ id, object, hit, onTap });
