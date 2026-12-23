import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createNightSea, STORM } from './night-sea.js';
import { createShip } from './ship.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createDebris, createFloatingPrince, createPlank } from './storm-props.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createPathMover } from '../../core/path-mover.js';
import { playPose, stayBefore } from './camera.js';

const SCENE = metadata.scenes.find(scene => scene.id === 'storm');
const polar = (r, a) => ({ x: Math.sin(a) * r, z: Math.cos(a) * r });

// Where things are in scene 4 (the stormy sea). The water line is y = 0.
export const STORM_LAYOUT = Object.freeze({
  hero: { x: 2.4, y: .3, z: 2.2, yaw: -1.9 }, // looking at the prince; a tap swims her to him
  prince: { x: -.4, z: 1.2, yaw: .5 },
  ship: { x: -3, z: -8.5, yaw: .6 },
  planks: [
    { id: 'plank-1', ...polar(4.3, 1.9), yaw: .4 }, { id: 'plank-2', ...polar(5.2, -2.4), yaw: 1.2, length: 1.6 },
    { id: 'plank-3', ...polar(4.6, -.9), yaw: 2.1, length: 1.7 }, { id: 'plank-4', ...polar(6, 2.6), yaw: -.7, length: 2.1 },
  ],
});
const L = STORM_LAYOUT;

const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };
const span = (s, [a, b]) => Math.max(0, Math.min(1, (s - a) / (b - a)));
const turnTo = (from, to, k) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * k;
// From ship space (x along the hull, z across it) to the sea.
const fromShip = (x, z) => {
  const c = Math.cos(L.ship.yaw), s = Math.sin(L.ship.yaw);
  return { x: L.ship.x + x * c + z * s, z: L.ship.z - x * s + z * c };
};
// The prince stands at the rail on the side facing the Little Mermaid (ship space),
// then falls into the sea at SPLASH, out from the hull.
const RAIL = [-.6, 1.67, .9];
export const SPLASH = Object.freeze(fromShip(-.6, 3.4));
// A wave carries him off his spot here in the story tap.
export const DRIFT = Object.freeze({ x: L.prince.x - 2.5, z: L.prince.z - 1.5 });
// She carries him in front of her, his head on her shoulder: this far behind him.
const CARRY_GAP = 1.2;

// The opening's story actions, in step with the camera: lightning, the tall waves
// heel the ship over, the prince slips from the rail and falls into the sea, the
// Little Mermaid darts to him, holds him tight and swims with him away from the
// ship, then lets him float on the calmer swell where she can watch over him.
export const STORM_STEPS = Object.freeze({
  lightning: [.3, 5.2], waves: 1.6, heel: 2, fall: [3.4, 4.6],
  dart: [5.8, 7.6], hug: [7.6, 8.4], carry: [8.4, 10.8], home: [10.8, 12], settle: 12.3,
});
// The story tap on her: a big wave washes the prince away from his spot; she darts
// after him, catches him and carries him back, the camera beside them.
export const RESCUE_MOMENT = Object.freeze({ slip: [.5, 2], dart: [1.4, 3.2], hug: [3.2, 3.9], carry: [3.9, 6.2], home: [6.2, 7.4] });

export const STORM_POSE = playPose();

/**
 * The 12-second opening cinematic follows the story text: among the storm clouds
 * above the heeling ship ("Suddenly a storm came"), down to the prince at the rail,
 * following him into the sea, low over the tall waves as the Little Mermaid darts
 * to him, close as she holds him tight, then alongside them as she swims him away.
 */
export const STORM_INTRO = Object.freeze({
  duration: 12,
  keys: Object.freeze([
    { t: 0, look: [L.ship.x, 3, L.ship.z], angle: .5, distance: 7, height: 11 },
    { t: 2.2, look: [L.ship.x + .1, 2.2, L.ship.z + 1.2], angle: .9, distance: 5.5, height: 1.6 },
    { t: 4.3, look: [SPLASH.x, .8, SPLASH.z], angle: .45, distance: 5.2, height: 2 },
    { t: 6.4, look: [.3, .9, -2], angle: 1.5, distance: 6.5, height: 2 },
    { t: 8.2, look: [SPLASH.x - .3, 1, SPLASH.z - .5], angle: 1.2, distance: 3.8, height: 1.7 },
    { t: 10.2, look: [-.5, 1, -2.2], angle: 1.8, distance: 4.4, height: 1.7 },
  ]),
});

// The story tap's camera: beside the prince as the wave takes him, close as she
// catches him, alongside them on the way back, then both home again.
export const RESCUE_CINEMATIC = Object.freeze({
  duration: 8, fromPose: true, absolute: true,
  keys: Object.freeze([
    { t: 1.4, look: [(L.prince.x + DRIFT.x) / 2, .9, (L.prince.z + DRIFT.z) / 2], angle: .5, distance: 5.5, height: 2.1 },
    { t: 3.4, look: [DRIFT.x - .3, 1, DRIFT.z], angle: .9, distance: 3.8, height: 1.8 },
    { t: 5.2, look: [-1.6, 1, .9], angle: .25, distance: 4, height: 1.7 },
    { t: 6.9, look: [(L.prince.x + L.hero.x) / 2, .9, (L.prince.z + L.hero.z) / 2], angle: .1, distance: 5.6, height: 2.1 },
  ]),
});

// One rescue (opening or story tap): she darts from her spot to just behind the
// prince at the start of `carry` (a path for him), holds him, carries him along it
// to his spot in the waves, lets him go and swims back to her own spot.
function createRescue(steps, carryPoints) {
  const carry = createPathMover(carryPoints.map(([x, z]) => [x, 0, z]));
  const start = carry.at(0), end = carry.at(carry.length);
  const behind = ({ position: [x, , z], yaw }) => ({ x: x - Math.sin(yaw) * CARRY_GAP, z: z - Math.cos(yaw) * CARRY_GAP });
  const meet = behind(start), leave = behind(end);
  const mid = { x: (L.hero.x + meet.x) / 2, z: (L.hero.z + meet.z) / 2 }, dx = meet.x - L.hero.x, dz = meet.z - L.hero.z, d = Math.hypot(dx, dz);
  const dart = createPathMover([[L.hero.x, 0, L.hero.z], [mid.x - dz / d * .8, 0, mid.z + dx / d * .8], [meet.x, 0, meet.z]]);
  const dartYaw = dart.at(dart.length).yaw;
  return {
    carryStart: { x: start.position[0], z: start.position[2], yaw: start.yaw },
    // Sets her travel, and his once she has him; returns true while she holds him.
    apply(s, hero, prince, sea) {
      const t = hero.travel, swimY = (x, z) => L.hero.y + sea.height(x, z) * .8;
      const place = (x, z, yaw) => { t.position.set(x, swimY(x, z), z); t.yaw = yaw; };
      t.hold = smooth((s - steps.hug[0]) / .4) * (1 - smooth((s - steps.home[0]) / .5));
      if (s < steps.dart[0] || s >= steps.home[1]) { t.weight = t.swim = t.hold = 0; return false; }
      if (s < steps.hug[0]) {
        const u = span(s, steps.dart), at = dart.progress(smooth(u));
        place(at.position[0], at.position[2], at.yaw);
        t.weight = smooth((s - steps.dart[0]) / .4);
        t.swim = smooth(u / .2) * (1 - smooth((u - .8) / .2));
        return false;
      }
      if (s < steps.carry[0]) { place(meet.x, meet.z, turnTo(dartYaw, start.yaw, smooth(span(s, steps.hug)))); t.weight = 1; t.swim = 0; return true; }
      if (s < steps.home[0]) {
        const u = span(s, steps.carry), at = carry.progress(smooth(u)), back = behind(at);
        place(back.x, back.z, at.yaw);
        t.weight = 1; t.swim = .6 * smooth(u / .15) * (1 - smooth((u - .85) / .15));
        const p = prince.travel;
        p.weight = 1; p.float = true; p.lie = 1; p.flail = 0; p.position.set(at.position[0], 0, at.position[2]); p.yaw = at.yaw;
        return true;
      }
      // Home: he settles back on his spot; she glides back to hers.
      const u = span(s, steps.home), e = smooth(u);
      place(leave.x + (L.hero.x - leave.x) * e, leave.z + (L.hero.z - leave.z) * e, turnTo(end.yaw, L.hero.yaw, e));
      t.weight = 1 - smooth((u - .6) / .4); t.swim = .4 * (1 - e);
      const p = prince.travel;
      p.weight = 1 - e; p.float = true; p.lie = 1; p.position.set(end.position[0], 0, end.position[2]); p.yaw = end.yaw;
      return true;
    },
  };
}

// Scene 4: the storm. Reuses scene 3's sea (storm mode), ship (heeling, empty
// deck), prince and Little Mermaid (who now carries him).
export function createStormScene({ THREE, scene, audio, reducedMotion = () => false }) {
  // The camera stays in front of the ship as it turns.
  const template = createStoryScene({ ...SCENE, renderScene: scene, intro: STORM_INTRO, ...STORM_POSE, orbitGround: stayBefore(L.ship.yaw + Math.PI, 6.6) });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: STORM.zenith, fog: [16, 55], fogColor: STORM.fog,
    hemisphere: [0x8c9bb8, 0x0d1424, 1.35],
    sun: { color: 0xc7d3ea, intensity: .9, position: [8, 14, -6] },
  });
  const sound = createStorySound(audio);
  const sea = createNightSea({ THREE, scene, kit, sound, reducedMotion }, { storm: true });
  const context = { THREE, scene, kit, sea, bubbles: sea.bubbles, splash: sea.splash, sparkles: sea.sparkles, sound, reducedMotion };
  const prince = createFloatingPrince(context, L.prince);
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'rescue', water: 0, comfort: L.prince });
  const ship = createShip(context, { ...L.ship, storm: true, prince: false });
  const planks = L.planks.map(plank => createPlank(context, plank));
  // Smaller wreckage all around, kept clear of the Little Mermaid, the ship and the planks.
  const debris = createDebris(context, { keepOut: [{ ...L.hero, r: 2.2 }, { ...L.ship, r: 4 }, ...L.planks.map(p => ({ ...p, r: 1.4 }))] });
  let time = 0;
  const clouds = sea.tapTargets.find(target => target.id === 'clouds'), waves = sea.tapTargets.find(target => target.id === 'waves');
  const rail = new THREE.Vector3();
  const princeHome = [L.prince.x, L.prince.z];

  // The opening: what the story text says happens, as the camera flies in.
  const S = STORM_STEPS;
  const openingRescue = createRescue(S, [[SPLASH.x, SPLASH.z], [.2, -2.3], princeHome]);
  let story = 0;
  const opening = {
    update(dt) {
      if (reducedMotion() && story < S.settle) story = S.settle;
      const before = story;
      story += dt;
      const passed = when => before < when && story >= when;
      for (const when of S.lightning) if (passed(when)) clouds.onTap({});
      if (passed(S.waves)) waves.onTap({});
      if (passed(S.heel)) ship.ship.onTap(); // a tall wave heels the ship right over
      if (passed(S.hug[0])) sound('hug');
      if (story < S.settle) {
        const p = prince.travel, at = openingRescue.carryStart;
        if (story < S.carry[0]) {
          // On the deck at the rail, then over the side and into the sea, then afloat.
          ship.deckPoint(...RAIL, rail);
          const u = span(story, S.fall), e = smooth(u), water = sea.height(SPLASH.x, SPLASH.z) * .9;
          p.weight = 1; p.float = u >= 1; p.lie = e; p.flail = Math.sin(Math.PI * u);
          p.position.set(rail.x + (SPLASH.x - rail.x) * e, rail.y + (water - rail.y) * u + 1.6 * u * (1 - u), rail.z + (SPLASH.z - rail.z) * e);
          p.yaw = turnTo(L.ship.yaw, at.yaw, e);
        }
        openingRescue.apply(story, hero, prince, sea);
      }
      if (passed(S.fall[1])) { sea.splash.emit({ x: SPLASH.x, y: .2, z: SPLASH.z }, { amount: 16, speed: 2.4, spread: .6 }); sound('plank'); }
      if (passed(S.settle)) { prince.travel.weight = 0; hero.reset(); ship.reset(); } // taps start from the first reaction
    },
    reset() { story = 0; hero.travel.weight = hero.travel.swim = hero.travel.hold = 0; prince.travel.weight = 0; },
  };

  // The story tap on her (RESCUE_CINEMATIC).
  const R = RESCUE_MOMENT;
  const tapRescue = createRescue(R, [[DRIFT.x, DRIFT.z], [-2.2, 1.3], princeHome]);
  let moment = -1;
  const rescueMoment = {
    update(dt) {
      if (moment < 0) return;
      const before = moment;
      moment += dt;
      const passed = when => before < when && moment >= when;
      if (passed(R.slip[0])) { waves.onTap({}); prince.onTap(); }
      if (passed(R.hug[0])) sound('hug');
      if (moment < R.carry[0]) { // the wave washes him off his spot
        const e = smooth(span(moment, R.slip)), p = prince.travel, at = tapRescue.carryStart;
        p.weight = e; p.float = true; p.lie = 1; p.flail = 0; p.position.set(DRIFT.x, 0, DRIFT.z); p.yaw = at.yaw;
      }
      tapRescue.apply(moment, hero, prince, sea);
      if (moment > RESCUE_CINEMATIC.duration) { moment = -1; prince.travel.weight = 0; hero.travel.weight = hero.travel.swim = hero.travel.hold = 0; }
    },
    reset() { moment = -1; },
  };
  const heroTarget = {
    ...hero,
    cinematic: () => (moment < 0 && story > S.settle ? RESCUE_CINEMATIC : null),
    onTap() { if (moment < 0 && story > S.settle) { moment = 0; return; } hero.onTap(); },
  };

  return template.complete({
    tapTargets: [heroTarget, prince, ship.ship, ...planks]
      .map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) }))
      .concat(sea.tapTargets),
    music: MUSIC.storm,
    update(dt) {
      time += dt;
      sea.update(dt);
      ship.update(dt, time);
      opening.update(dt);
      rescueMoment.update(dt);
      hero.update(dt, time);
      prince.update(dt, time);
      for (const plank of planks) plank.update(dt, time);
      debris.update(dt);
    },
    reset() { time = 0; sea.reset(); ship.reset(); hero.reset(); prince.reset(); for (const plank of planks) plank.reset(); opening.reset(); rescueMoment.reset(); },
  });
}
