import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene } from '../../core/story-scene.js';
import { metadata } from './metadata.js';
import { createNightSea, STORM } from './night-sea.js';
import { createShip } from './ship.js';
import { createTreasureFinish } from './treasure-finish.js';
import { createMermaid, MERMAIDS } from './mermaids.js';
import { createDebris, createFloatingPrince, createPlank } from './storm-props.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { createPathMover } from '../../core/path-mover.js';
import { playPose, stayBefore } from './camera.js';
import { createStormFilm, STORM_STEPS } from './storm-watch.js';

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

// The story tap on her: a big wave washes the prince away from his spot; she darts
// after him, catches him and carries him back, the camera beside them.
export const RESCUE_MOMENT = Object.freeze({ slip: [.5, 2], dart: [1.4, 3.2], hug: [3.2, 3.9], carry: [3.9, 6.2], home: [6.2, 7.4] });

export const STORM_POSE = playPose();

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

// One rescue (film or story tap): she darts from her spot to just behind the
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
  const template = createStoryScene({ ...SCENE, renderScene: scene, ...STORM_POSE, orbitGround: stayBefore(L.ship.yaw + Math.PI, 6.6) });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  setupSceneLighting(THREE, scene, {
    sky: STORM.zenith, fog: [16, 55], fogColor: STORM.fog,
    hemisphere: [0x98a9c9, 0x172131, 1.45],
    sun: { color: 0xc7d3ea, intensity: 1.05, position: [8, 14, -6] },
  });
  const sound = createStorySound(audio);
  const sea = createNightSea({ THREE, scene, kit, sound, reducedMotion }, { storm: true, pilot: true });
  const finish = createTreasureFinish(THREE);
  const context = { THREE, scene, kit, sea, finish, bubbles: sea.bubbles, splash: sea.splash, sparkles: sea.sparkles, sound, reducedMotion };
  const prince = createFloatingPrince(context, { ...L.prince, pilot: true });
  const hero = createMermaid(context, { ...MERMAIDS[0], ...L.hero }, { reaction: 'rescue', water: 0, comfort: L.prince, pilot: true });
  const ship = createShip(context, { ...L.ship, storm: true, prince: false, pilot: true });
  const planks = L.planks.map(plank => createPlank(context, plank));
  // Smaller wreckage all around, kept clear of the Little Mermaid, the ship and the planks.
  const debris = createDebris(context, { keepOut: [{ ...L.hero, r: 2.2 }, { ...L.ship, r: 4 }, ...L.planks.map(p => ({ ...p, r: 1.4 }))] });
  let time = 0;
  const clouds = sea.tapTargets.find(target => target.id === 'clouds'), waves = sea.tapTargets.find(target => target.id === 'waves');
  const princeHome = [L.prince.x, L.prince.z];

  // Watch mode's film (storm-watch.js).
  const film = createStormFilm({ hero, prince, ship, sea, sound, clouds, waves, rail: RAIL, splash: SPLASH, layout: L,
    rescue: createRescue(STORM_STEPS, [[SPLASH.x, SPLASH.z], [.2, -2.3], princeHome]) });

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
    cinematic: () => (moment < 0 ? RESCUE_CINEMATIC : null),
    onTap() { if (moment < 0) { moment = 0; return; } hero.onTap(); },
  };

  return Object.assign(template.complete({
    tapTargets: [heroTarget, prince, ship.ship, ...planks]
      .map(({ id, object, hit, onTap, cinematic }) => ({ id, object, pickObject: object, hitArea: hit, onTap, ...(cinematic ? { cinematic } : {}) }))
      .concat(sea.tapTargets),
    music: MUSIC.storm,
    update(dt) {
      time += dt;
      sea.update(dt);
      ship.update(dt, time);
      rescueMoment.update(dt);
      hero.update(dt, time);
      prince.update(dt, time);
      for (const plank of planks) plank.update(dt, time);
      debris.update(dt);
    },
    reset() { time = 0; sea.reset(); ship.reset(); hero.reset(); prince.reset(); for (const plank of planks) plank.reset(); rescueMoment.reset(); film.reset(); },
  }), { watch: film });
}
