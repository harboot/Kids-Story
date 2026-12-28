import { createRantauFilm, rantauStoryAt } from './rantau-watch.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createPathMover } from '../../core/path-mover.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span, turnToward } from '../../core/story-timeline.js';
import { heroPose } from './camera.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createVillager } from './characters.js';
import { metadata } from './metadata.js';
import { createRantauSet, rantauGround, SHIP_BERTH } from './rantau.js';
import { createTradingShip, DECK } from './trading-ship.js';

// Scene 4: years later, in a faraway port. Malin, now a rich trader, walks down from
// his own ship; the lady he married meets him on the quay and they look up at the
// ship together.
export const RANTAU_STEPS = Object.freeze({
  down: [.8, 4], meetWalk: [2.6, 5], greet: [5.3, 6.9], turn: [7.2, 8.2], wave: [8.2, 10.2], settle: 10.8,
});
const S = RANTAU_STEPS;
const plankX = -1, plankTop = [plankX, DECK, 2.62], plankFoot = [plankX, 0, .25];
export const RANTAU_LAYOUT = Object.freeze({ meet: [-1.25, 0, -.35], wifeFrom: [-4.1, 0, -1.9], wifeAt: [-1.95, 0, -.9] });
const down = createPathMover([[plankX, DECK, 3.6], plankTop, plankFoot, RANTAU_LAYOUT.meet]);
const meetWalk = createPathMover([RANTAU_LAYOUT.wifeFrom, [-3, 0, -1.55], RANTAU_LAYOUT.wifeAt]);

export const RANTAU_POSE = heroPose({ hero: RANTAU_LAYOUT.meet, angle: 1.55, ground: rantauGround });
export const GREET = Object.freeze({ end: 3.6 });
export const GREET_CINEMATIC = Object.freeze({
  duration: 4.2, fromPose: true, absolute: true,
  keys: [{ t: 1, look: [-1.6, 1.3, -.6], angle: 2.47, distance: 3.4, height: .35 }, { t: 3, look: [-1.6, 1.3, -.6], angle: 2.3, distance: 3.6, height: .4 }],
});
export { rantauGround };

function createGangway(THREE, scene, kit) {
  const { mesh, box, matte } = kit;
  const plank = addGroup(THREE, scene, 'Gangway to the quay', ...plankFoot);
  const run = plankTop[2] - plankFoot[2], length = Math.hypot(run, DECK);
  plank.rotation.x = -Math.atan2(DECK, run);
  const wood = matte(0x885f44), light = matte(0xc79f68);
  mesh(box, wood, 0, -.06, length / 2, 1, .12, length, plank);
  for (let i = 0; i < 10; i++) mesh(box, light, 0, .015, length * (i + .5) / 10, .96, .06, .2, plank);
  for (const side of [-1, 1]) mesh(box, matte(0x5a3e30), side * .5, .45, length / 2, .05, .05, length, plank);
  return plank;
}

function createSpiceCrates(THREE, scene, kit, sound) {
  const { mesh, matte, box, round } = kit;
  const crates = addGroup(THREE, scene, 'Spice crates', 2.1, 0, .9, .3);
  const wood = matte(0xa77b4f), band = matte(0x5c4333);
  for (const [x, y, z] of [[0, .3, 0], [.66, .3, .05], [.3, .9, 0]]) {
    mesh(box, wood, x, y, z, .6, .6, .6, crates);
    mesh(box, band, x, y, z + .31, .62, .08, .02, crates);
  }
  const lid = addGroup(THREE, crates, 'Spice crate lid', .3, 1.21, -.3);
  mesh(box, matte(0xb88a5a), 0, .02, .3, .62, .05, .62, lid);
  const puff = addGroup(THREE, crates, 'Spice puff', .3, 1.3, 0);
  const dust = [0xd98c3a, 0xb6452f, 0xe5c062].map(color => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }));
  const grains = Array.from({ length: 9 }, (_, i) => {
    const grain = mesh(round, dust[i % 3], 0, 0, 0, .06, .06, .06, puff);
    grain.name = 'Spice grain';
    return grain;
  });
  const action = createActionClock(2.2);
  return {
    id: 'spice-crates', object: crates, hit: createHitBox(THREE, crates, { radius: .9, y: .6 }),
    onTap() { action.start(); sound('pufferPop'); },
    update(dt) {
      const t = action.update(dt), open = t < 0 ? 0 : hold(t, [0, 1.6], .35), rise = t < 0 ? 0 : t / 2.2;
      lid.rotation.x = -1.2 * open;
      grains.forEach((grain, i) => {
        const a = i * 2.1;
        grain.position.set(Math.cos(a) * .3 * rise, .9 * rise + .1 * (i % 3), Math.sin(a) * .3 * rise);
        grain.material.opacity = t < 0 ? 0 : .9 * Math.sin(Math.PI * rise);
      });
    },
    reset() { action.reset(); this.update(0); },
  };
}

function createLanterns(THREE, scene, kit, sound, festive = () => 0) {
  const { mesh, matte, box, round } = kit;
  const line = addGroup(THREE, scene, 'Lantern string', 1.2, 0, -2.4);
  const post = matte(0x6b4b37);
  for (const x of [-2.8, 2.8]) mesh(box, post, x, 1.5, 0, .1, 3, .1, line);
  mesh(box, matte(0x3f332c), 0, 2.85, 0, 5.6, .03, .03, line);
  const glow = new THREE.MeshLambertMaterial({ color: 0xd7553e, emissive: 0xff8a3d, emissiveIntensity: .15 });
  const lamps = [-2, -1, 0, 1, 2].map(i => {
    const lamp = addGroup(THREE, line, 'Paper lantern', i * 1.05, 2.62, 0);
    mesh(round, glow, 0, 0, 0, .16, .2, .16, lamp);
    mesh(box, matte(0x3f332c), 0, .2, 0, .1, .04, .1, lamp);
    return lamp;
  });
  const action = createActionClock(2.4);
  let time = 0;
  return {
    id: 'lantern-string', object: line, hit: createHitBox(THREE, line, { radius: 1.2, y: 2.4 }),
    onTap() { action.start(); sound('lantern'); },
    update(dt) {
      time += dt;
      const t = action.update(dt), lit = t < 0 ? 0 : Math.sin(Math.PI * t / 2.4);
      glow.emissiveIntensity = .15 + 1.1 * Math.max(lit, festive());
      lamps.forEach((lamp, i) => { lamp.rotation.z = (.04 + .2 * lit) * Math.sin(time * 2.2 + i); });
    },
    reset() { action.reset(); time = 0; this.update(0); },
  };
}

export function createRantauScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'rantau'), renderScene: scene, ...RANTAU_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createCueSound(audio, SOUNDS);
  const { stalls } = createRantauSet(THREE, scene, kit);
  const { ship, sails } = createTradingShip(THREE, scene, kit);
  ship.position.fromArray(SHIP_BERTH);
  createGangway(THREE, scene, kit);
  const malin = createVillager(THREE, scene, kit, 'adult', plankX, 3.6, Math.PI, sound);
  const wife = createVillager(THREE, scene, kit, 'wife', RANTAU_LAYOUT.wifeFrom[0], RANTAU_LAYOUT.wifeFrom[2], 1, sound);
  const crew = createVillager(THREE, ship, kit, 'sailor', 2.2, .6, -1.2, sound);
  crew.object.position.y = DECK;
  const vendor = createVillager(THREE, scene, kit, 'vendor', -2.4, -2.75, 0, sound);
  const crates = createSpiceCrates(THREE, scene, kit, sound);
  let glowing = 0;
  const lanterns = createLanterns(THREE, scene, kit, sound, () => glowing);
  const clothTap = createActionClock(2.2), shipTap = createActionClock(2.5);
  const greet = createActionClock(GREET.end);
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const story = createStoryTap({
    plan: GREET_CINEMATIC, ready: () => clock.settled && !greet.active,
    playing: () => greet.active, start: () => { greet.start(); sound('greet'); }, react: () => wife.onTap(),
  });
  // Facing each other at the meeting spot, then both turn to look up at the ship.
  const toWife = Math.atan2(RANTAU_LAYOUT.wifeAt[0] - RANTAU_LAYOUT.meet[0], RANTAU_LAYOUT.wifeAt[2] - RANTAU_LAYOUT.meet[2]);
  const toShip = Math.atan2(plankX - RANTAU_LAYOUT.meet[0], SHIP_BERTH[2] - RANTAU_LAYOUT.meet[2]);
  let time = 0;

  let malinYaw = Math.PI, wifeYaw = 1;
  // The story, played by the film (rantau-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = rantauStoryAt(filmAt);
    time += dt;
    const t = film.playing ? storyAt : clock.update(dt), again = greet.update(dt);
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    const walking = smooth(span(t, S.down)), step = down.progress(walking);
    const turned = smooth(span(t, S.turn));
    malin.object.position.set(...step.position);
    const heading = walking < 1 ? step.yaw : toWife + (toShip - toWife) * turned;
    malinYaw = dt > 0 ? turnToward(malinYaw, heading, dt, 3.2) : heading;
    malin.object.rotation.y = malinYaw;
    const bow = Math.max(hold(t, S.greet, .55), again < 0 ? 0 : hold(again, [.3, 3], .55));
    malin.pose(dt, { walk: hold(t, [S.down[0], S.down[1] - .3], .34), farewell: .8 * bow, wave: .8 * hold(t, S.wave, .76) });
    const coming = smooth(span(t, S.meetWalk)), path = meetWalk.progress(coming);
    wife.object.position.set(...path.position);
    const hers = coming < 1 ? path.yaw : toWife + Math.PI + (toShip - toWife - Math.PI) * turned;
    wifeYaw = dt > 0 ? turnToward(wifeYaw, hers, dt, 3.2) : hers;
    wife.object.rotation.y = wifeYaw;
    wife.pose(dt, { walk: hold(t, [S.meetWalk[0], S.meetWalk[1] - .3], .34), farewell: .6 * bow });
    crew.pose(dt, { wave: .7 * hold(t, [S.wave[0] + .3, S.wave[1]], .76) });
    vendor.pose(dt);
    const gust = shipTap.update(dt), wind = gust < 0 ? 0 : Math.sin(Math.PI * gust / 2.5) ** 2;
    for (const sail of sails) sail.rotation.y = (.04 + .12 * wind) * Math.sin(time * 1.6);
    const flutter = clothTap.update(dt), cloth = flutter < 0 ? 0 : Math.sin(Math.PI * flutter / 2.2);
    stalls.forEach(({ canopy }, i) => { canopy.rotation.z = .015 * Math.sin(time * 1.3 + i) + (i === 1 ? .12 * cloth * Math.sin(flutter * 7) : 0); });
    glowing = .8 * hold(t, [S.greet[0], S.settle], .8);
    crates.update(dt);
    lanterns.update(dt);
    if (!reducedMotion() && passed(S.greet[0] + .2)) sound('greet');
    if (!reducedMotion() && passed(S.wave[0])) sound('sail');
  }
  function rewind() {
    filmAt = storyAt = was = 0;
    time = 0;
    clock.reset();
    greet.reset();
    story.reset();
    clothTap.reset();
    shipTap.reset();
    for (const actor of [malin, wife, crew, vendor]) actor.reset();
    crates.reset();
    lanterns.reset();
  }
  const film = createRantauFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    update, reset, music: MUSIC.rantau,
    tapTargets: [
      malin, { ...wife, cinematic: story.cinematic, onTap: story.onTap }, crew, vendor, crates, lanterns,
      { id: 'cloth-stall', object: stalls[1].stall, hit: createHitBox(THREE, stalls[1].stall, { radius: 1.2, y: 1.3 }), onTap() { clothTap.start(); sound('shellSong'); } },
      { id: 'trading-ship', object: ship, onTap() { shipTap.start(); sound('sail'); } },
    ].map(toTapTarget),
  }), { watch: film });
}
