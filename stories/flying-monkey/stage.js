import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { mergeRigidParts } from '../../core/merge-parts.js';
import { createActionClock, createStoryTap } from '../../core/story-timeline.js';
import { createFilm } from '../../core/story-watch.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { createStorySound } from './audio.js';
import { MUSIC } from './music.js';
import { metadata } from './metadata.js';

/**
 * What every scene of this story shares: light, shadow, the film of the Watch button, and the hero's
 * story tap. `build({ THREE, scene, kit, sound, sparkles })` makes the set and returns
 *   { cast: [figures], props: [things with update/reset and, when tappable, onTap],
 *     film: { parts: [[figure, part]], cues: [[second, sound or function]], act?(t) },
 *     tap: { parts, cues, act? }, idle?(dt, acting), reset? }
 * `cast[0]` is the hero; `reset` runs before the figures go home, so it may put back their `base`. A part comes from director.js.
 */
export function createStage({ THREE, scene, audio }, { id, pose, light, shadow, shots, captions, duration = 70, plan, end, build }) {
  const meta = metadata.scenes.find(entry => entry.id === id), template = createStoryScene({ ...meta, ...pose, renderScene: scene });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), { sun } = setupSceneLighting(THREE, scene, light), sound = createStorySound(audio);
  const sparkles = createSparkles(THREE, scene, { count: 90 });
  const { cast, props = [], film: script, tap, idle = () => {}, reset: putBack = () => {} } = build({ THREE, scene, kit, sound, sparkles });
  const [hero] = cast, things = [...cast, ...props], action = createActionClock(end);
  let now = 0, passed = () => false;
  const cue = ([at, what], test) => { if (test(at)) { if (typeof what === 'string') sound(what); else what(); } };
  const perform = ({ parts, cues = [], act }, t, test) => { for (const [, part] of parts) part.play(t); for (const entry of cues) cue(entry, test); act?.(t, test); };
  const restAll = () => { putBack(); action.reset(); storyTap.reset(); for (const thing of things) thing.reset?.(); sparkles.clear(); };
  const film = createFilm({ duration, shots, captionTimes: captions ?? shots.map(shot => shot.at), drift: .14, start: restAll, reset: restAll, act(t, test) { now = t; passed = test; } });
  const storyTap = createStoryTap({ plan, ready: () => !film.playing && !action.active && !hero.busy, playing: () => action.active, start: () => action.start(), react: hit => hero.onTap(hit) });
  function update(dt) {
    const t = action.update(dt);
    for (const figure of cast) figure.idle();
    idle(dt, film.playing || t >= 0);
    if (film.playing) { perform(script, now, passed); passed = () => false; }
    else if (t >= 0) perform(tap, t, action.passed);
    for (const thing of things) thing.update?.(dt);
    sparkles.update(dt); shade.update(dt);
  }
  const targets = [{ ...hero, cinematic: storyTap.cinematic, onTap: storyTap.onTap }, ...things.slice(1).filter(thing => thing.onTap)].map(toTapTarget);
  mergeRigidParts(THREE, scene);
  const shade = createSunShadows({ THREE, scene }, sun, { center: [0, 0], half: 9, height: 1, intensity: .5, ...shadow });
  return Object.assign(template.complete({ tapTargets: targets, music: MUSIC[id], update, reset() { film.reset(); now = 0; passed = () => false; shade.reset(); } }), { watch: film });
}
