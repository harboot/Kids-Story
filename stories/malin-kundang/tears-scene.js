import { createTearsFilm, tearsStoryAt } from './tears-watch.js';
import { addGroup } from '../../core/geometry.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { createCueSound } from '../../core/story-sound.js';
import { createHitBox, createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryClock, createStoryTap, hold, smooth, span } from '../../core/story-timeline.js';
import { heroPose } from './camera.js';
import { SOUNDS } from './audio.js';
import { MUSIC } from './music.js';
import { createVillager } from './characters.js';
import { createHeadland, headlandGround, SEA_LEVEL, WATCH_SPOT } from './headland.js';
import { metadata } from './metadata.js';
import { createRain } from './storm.js';
import { createTradingShip } from './trading-ship.js';

// Scene 9: on the same headland as scene 5, now on a dark evening. Malin's ship sails
// away; Ibu kneels, cries and prays. Clouds roll in, lightning flashes and a storm
// catches the ship far out at sea. (Gentle telling: no words of a curse.)
export const TEARS_STEPS = Object.freeze({
  sad: [.4, 3], kneel: [3, 4.6], pray: [4.2, 30], clouds: [4.5, 9], rain: [6.5, 9], flashes: [7.4, 9.6], settle: 11.4,
});
const S = TEARS_STEPS;
export const TEARS_POSE = heroPose({ hero: WATCH_SPOT, angle: -2.3, chest: .75 });
export const PRAYER = Object.freeze({ end: 4.4 });
export const PRAYER_CINEMATIC = Object.freeze({
  duration: 5, fromPose: true, absolute: true,
  keys: [{ t: 1.2, look: [.3, .95, 3.3], angle: -.35, distance: 3.2, height: .35 }, { t: 3.6, look: [.3, .95, 3.3], angle: -.15, distance: 3.4, height: .4 }],
});
export const tearsGround = headlandGround;

function createStormClouds(THREE, scene, kit) {
  const { mesh, matte, round } = kit;
  const clouds = addGroup(THREE, scene, 'Gathering storm clouds', 0, 11, 26);
  for (let i = 0; i < 10; i++) {
    mesh(round, matte(i % 2 ? 0x56606f : 0x47505e), -22 + i * 4.8, .8 * Math.sin(i * 1.7), -2 * (i % 3), 4.6, 1.2 + .3 * (i % 3), 3, clouds);
  }
  return clouds;
}

export function createTearsScene({ THREE, scene, audio, reducedMotion = () => false }) {
  const template = createStoryScene({ ...metadata.scenes.find(entry => entry.id === 'tears'), renderScene: scene, ...TEARS_POSE });
  const kit = createSceneKit(THREE, scene, { flatShading: true });
  const sound = createCueSound(audio, SOUNDS);
  const { fronds, sky } = createHeadland(THREE, scene, kit, { mood: 'storm' });
  const mother = createVillager(THREE, scene, kit, 'mother', WATCH_SPOT[0], WATCH_SPOT[2], 0, sound);
  mother.object.scale.multiplyScalar(1.03); // kneeling at rest, she stays an easy tap
  const { ship, sails } = createTradingShip(THREE, scene, kit);
  ship.name = 'Malin’s ship far at sea';
  ship.scale.setScalar(.55);
  const clouds = createStormClouds(THREE, scene, kit);
  const rain = createRain(THREE, scene);
  const sun = scene.children.find(node => node.isDirectionalLight), daylight = sun.intensity;
  const dusk = new THREE.Color(0x8d8a95), night = new THREE.Color(0x4c5463), flashColor = new THREE.Color(0xdfe6f2);
  const fogDusk = new THREE.Color(0x938f98), fogNight = new THREE.Color(0x58606c);
  const prayer = createActionClock(PRAYER.end), flashTap = createActionClock(.9), tossTap = createActionClock(2.4), palmTap = createActionClock(2.2);
  const clock = createStoryClock({ settle: S.settle, reducedMotion });
  const story = createStoryTap({
    plan: PRAYER_CINEMATIC, ready: () => clock.settled && !prayer.active,
    playing: () => prayer.active, start: () => { prayer.start(); sound('parting'); }, react: () => mother.onTap(),
  });
  let time = 0;

  // The story, played by the film (tears-watch.js); at rest it is already over.
  let filmAt = 0, storyAt = 0, was = 0;

  function update(dt) {
    was = storyAt;
    if (film.playing) storyAt = tearsStoryAt(filmAt);
    time += dt;
    sky(reducedMotion() ? 0 : time);
    const t = film.playing ? storyAt : clock.update(dt), again = prayer.update(dt);
    const passed = film.playing ? step => was < step && storyAt >= step : clock.passed;
    const gloom = smooth(span(t, S.clouds));
    const strike = flashTap.update(dt);
    const flash = Math.max(...S.flashes.map(at => hold(t, [at, at + .12], .08)), strike < 0 ? 0 : hold(strike, [0, .15], .1));
    scene.background.copy(dusk).lerp(night, gloom).lerp(flashColor, .45 * flash);
    scene.fog.color.copy(fogDusk).lerp(fogNight, gloom);
    sun.intensity = daylight * (1 - .35 * gloom + 1.2 * flash);
    clouds.position.z = 34 - 10 * gloom;
    clouds.scale.y = .4 + .6 * gloom;
    rain(time, .85 * smooth(span(t, S.rain)));
    // The ship sails away and is tossed harder as the storm grows.
    const away = Math.min(1.3, span(t, [0, S.settle]));
    const tossTime = tossTap.update(dt), toss = .3 + .7 * gloom + (tossTime < 0 ? 0 : Math.sin(Math.PI * tossTime / 2.4));
    ship.position.set(4 + 5 * away, SEA_LEVEL + .1 + .12 * toss * Math.sin(time * 2.3), 12 + 15 * away);
    ship.rotation.set(.09 * toss * Math.sin(time * 2.1), -.6, .05 * toss * Math.sin(time * 1.7));
    for (const sail of sails) sail.rotation.y = (.04 + .2 * gloom) * Math.sin(time * 3);
    const kneeling = smooth(span(t, S.kneel));
    const praying = Math.max(hold(t, S.pray, .8), again < 0 ? 0 : hold(again, [.3, 4], .6));
    mother.object.rotation.y = .3 * (1 - kneeling);
    mother.pose(dt, {
      lowered: Math.max(.7 * hold(t, S.sad, .6), again < 0 ? 0 : .5 * hold(again, [.6, 2.6], .5)),
      kneel: kneeling, pray: praying,
    });
    const gust = palmTap.update(dt), shake = gust < 0 ? 0 : Math.sin(Math.PI * gust / 2.2);
    fronds.forEach((crown, i) => { crown.rotation.z = (.05 + .12 * gloom + .15 * shake) * Math.sin(time * 2.4 + i); });
    if (!reducedMotion()) for (const at of S.flashes) if (passed(at)) sound('thunder');
    if (!reducedMotion() && passed(S.kneel[0])) sound('parting');
  }
  function rewind() {
    filmAt = storyAt = was = 0;
    time = 0;
    clock.reset();
    prayer.reset();
    story.reset();
    for (const action of [flashTap, tossTap, palmTap]) action.reset();
    mother.reset();
  }
  const film = createTearsFilm({ at: value => { filmAt = value; }, start() { rewind(); update(0); } });
  function reset() {
    film.reset();
    rewind();
    clock.update(S.settle);
    update(0);
  }
  reset();
  mergeRigidParts(THREE, scene);
  return Object.assign(template.complete({
    update, reset, music: MUSIC.tears,
    tapTargets: [
      { ...mother, cinematic: story.cinematic, onTap: story.onTap },
      { id: 'storm-clouds', object: clouds, onTap() { flashTap.start(); sound('thunder'); } },
      { id: 'far-ship', object: ship, hit: createHitBox(THREE, ship, { radius: 5, y: 3 }), onTap() { tossTap.start(); sound('surf'); } },
      { id: 'storm-palm', object: fronds[0].parent, onTap() { palmTap.start(); sound('surf'); } },
    ].map(toTapTarget),
  }), { watch: film });
}
