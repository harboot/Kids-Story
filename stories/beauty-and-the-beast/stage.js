import { closeUpPlan, createCloseUps } from '../../core/close-ups.js';
import { createSparkles } from '../../core/effects/sparkles.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { createSceneKit } from '../../core/scene-kit.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createStoryScene, toTapTarget } from '../../core/story-scene.js';
import { createActionClock, createStoryTap } from '../../core/story-timeline.js';
import { resetTravel } from '../../core/story-travel.js';
import { createFilm } from '../../core/story-watch.js';
import { createSunShadows } from '../../core/sun-shadows.js';
import { createStorySound } from './audio.js';
import { createPart, posed } from './blocking.js';
import { createVillagePerson } from './characters.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';
import { createRoyal } from './royal.js';

// One builder for every scene of the story. A scene module gives the facts: who stands where
// (`homes`), what is around them (`build`), the film (who walks, which poses, which sounds, which
// shots) and the wonder that a tap on the main character plays.
//
//   stage(tools, { id, hero, pose, ground, lighting, homes, actors, lift, build(ctx), film, wonder, closeUps, idle, shadow, … })
//     film   { end, shots: [[at, [x, y, z], angle, distance, height, extra?]], captions: [seconds],
//              marks: { belle: [createPart marks] }, poses: { belle: { read: [[from, to, edge?, amount?]] } },
//              hidden: { beast: [[from, to]] }, cues: [[second, 'sound' | ctx => {}]], act(t, dt, ctx), start(ctx) }
//     wonder { end, plan, poses, cues, act(t, dt, ctx) }   every other tap on the hero
//     build(ctx) returns { targets, update(dt, ctx), reset() }; ctx = { THREE, scene, kit, sound, actors, sparkle, film, t, time }
//     ctx.t is the film's second while it plays and -1 otherwise; ctx.w the wonder's second or -1.

/** A camera plan from and back to the scene's pose, all in the scene's own numbers. */
export const wonderPlan = (duration, ...keys) => Object.freeze({ duration, fromPose: true, absolute: true, keys });

export function stage({ THREE, scene, audio, reducedMotion = () => false }, def) {
  const { id, hero, pose, ground, homes, film: script, wonder, closeUps: near = {}, lift = 0, actors: options = {} } = def;
  const entry = metadata.scenes.find(one => one.id === id), template = createStoryScene({ ...entry, renderScene: scene, ...pose, orbitGround: ground, ...def.view });
  const kit = createSceneKit(THREE, scene, { flatShading: true }), sound = createStorySound(audio), { sun } = setupSceneLighting(THREE, scene, def.lighting);
  if (def.profile) scene.userData.renderProfile = def.profile;
  const actors = {}; for (const [who, home] of Object.entries(homes)) actors[who] = who === 'beast' ? createRoyal(THREE, scene, kit, who, home, sound, options[who]) : createVillagePerson(THREE, scene, kit, who, home, { sound, carryBook: false, ...options[who] });
  const cast = Object.values(actors), sparkles = createSparkles(THREE, scene, { count: def.sparkles ?? 60, name: 'Story sparkles' }), point = { x: 0, y: 0, z: 0 };
  const ctx = { THREE, scene, kit, sound, actors, sun, t: -1, w: -1, time: 0, reducedMotion, sparkle: (x, y, z, more) => sparkles.emit(Object.assign(point, { x, y, z }), more) };
  const set = ctx.set = def.build(ctx), closeUps = createCloseUps(), parts = Object.fromEntries(Object.entries(script.marks ?? {}).map(([who, marks]) => [who, createPart(marks)]));
  const play = (cues, passed) => { for (const [at, cue] of cues ?? []) if (passed(at)) { if (typeof cue === 'string') sound(cue); else cue(ctx); } };
  const strike = (poses, t) => { for (const [who, channels] of Object.entries(poses ?? {})) for (const [name, list] of Object.entries(channels)) actors[who].travel[name] = posed(list, t); };
  const stand = () => { for (const [who, home] of Object.entries(homes)) { Object.assign(resetTravel(actors[who].travel), { x: home.x, z: home.z, yaw: home.yaw ?? 0, weight: 1 }); actors[who].object.visible = true; } };
  let film = null, passed = () => false, step = 0, shadows = null;
  const clock = createActionClock(wonder.end), lead = actors[hero];

  function act() {
    const { t } = ctx;
    for (const who in actors) { const actor = actors[who]; if (parts[who]) Object.assign(actor.travel, parts[who].move(t, step)); actor.object.visible = !(script.hidden?.[who] ?? []).some(([a, b]) => t >= a && t < b); }
    strike(script.poses, t); script.act?.(t, step, ctx); play(script.cues, passed);
  }
  function update(dt) {
    step = dt > 0 ? dt : 0; ctx.time += step; stand(); ctx.w = -1;
    if (film.playing) act(); else {
      const w = clock.update(step); def.idle?.(ctx, step);
      if (w >= 0) { ctx.w = w; strike(wonder.poses, w); wonder.act?.(w, step, ctx); play(wonder.cues, clock.passed); }
    }
    passed = () => false; closeUps.update(step);
    for (const actor of cast) { actor.update(step); actor.object.position.y += lift; def.after?.(actor, ctx); }
    set.update?.(step, ctx); sparkles.update(step); shadows?.update(step);
  }
  function clear() {
    ctx.t = ctx.w = -1; ctx.time = 0; passed = () => false; clock.reset(); closeUps.reset(); tap.reset(); sparkles.clear?.();
    for (const part of Object.values(parts)) part.reset();
    for (const actor of cast) actor.reset();
    set.reset?.(); shadows?.reset();
  }
  film = createFilm({ duration: script.end, captionTimes: script.captions ?? script.shots.map(([at]) => at), drift: script.drift ?? .16,
    shots: script.shots.map(([at, look, angle, distance, height, more]) => ({ at, look, angle, distance, height, ...more })),
    start() { clear(); ctx.t = 0; script.start?.(ctx); }, reset: clear, act(t, cue) { ctx.t = t; passed = cue; } });
  ctx.film = film;
  const tap = createStoryTap({ plan: wonder.plan, ready: () => !film.playing && !clock.active && !lead.busy && !closeUps.active && !reducedMotion(), playing: () => clock.active, start() { clock.start(); closeUps.block(wonder.plan.duration); }, react: () => lead.onTap() });
  const reset = () => { film.reset(); stand(); update(0); };
  reset(); mergeColoredParts(THREE, scene);
  shadows = createSunShadows({ THREE, scene }, sun, { half: 9, ...def.shadow });
  const plans = Object.fromEntries(Object.entries(near).map(([who, [look, angle, distance, height, more]]) => [who, closeUpPlan({ look, angle, distance, height, from: pose, ...more })]));
  const target = ({ id: who, object, hit, onTap }) => {
    if (!plans[who]) return { id: who, object, hit, onTap };
    const close = closeUps.target(plans[who], onTap);
    return { id: who, object, hit, onTap: close.onTap, cinematic: () => (film.playing || clock.active || reducedMotion() ? null : close.cinematic()) };
  };
  const targets = [{ id: lead.id, object: lead.object, hit: lead.hit, onTap: tap.onTap, cinematic: tap.cinematic }, ...[...cast.filter(one => one !== lead && !def.untapped?.includes(one.id)), ...set.targets].map(target)];
  return Object.assign(template.complete({ music: def.music ?? MUSIC[id], update, reset, tapTargets: targets.map(toTapTarget) }), { watch: film });
}
