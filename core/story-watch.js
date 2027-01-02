// THREE-free helpers of Watch mode (core/story-shell.js). A scene with a film has no
// opening cinematic (user, 2026-12-27): it opens still, and the cinematic button on the
// story card plays the film: slowly gliding cameras with soft cuts, the characters acting
// the scene's text, that text as subtitles (docs/WATCH.md). Such a scene returns
// `watch: createFilm({ … })`; its own reset() calls the film's reset().
import { smooth } from './story-timeline.js';

/**
 * A scene's film. `act(t, passed)` directs the characters at `t` seconds; `passed(at)` is
 * true on the one step that passes `at` (a cue). `start` and `reset` set up and put back
 * what the film moves. `captionTimes` says when each sentence of the text appears.
 */
export function createFilm({ duration: length, shots: script, captionTimes: cues, act, start, reset, onShot, tempo = 1, drift = 0 }) {
  // `tempo` plays the whole script that much faster: `act` and its cues keep the script's
  // own seconds, while everything the film shows is in real seconds. `drift` gives each
  // shot without one a slow glide round (to and fro from shot to shot) and a push closer.
  const duration = length / tempo, captionTimes = cues?.map(at => at / tempo);
  const shots = script.map((entry, i) => ({ ...entry, ...(drift && entry.drift === undefined ? { drift: i % 2 ? -drift : drift, push: .14 } : {}), at: entry.at / tempo }));
  let time = 0, playing = false, shot = -1;
  // `onShot(shot, eye)` is called at each cut, in the dark, with the farthest camera spot.
  const cutTo = () => {
    const i = shotIndex(shots, time);
    if (i === shot || !onShot) return;
    shot = i;
    onShot(script[i], shotPose(shots, shots[i].at, duration, 1.45).position);
  };
  return {
    duration,
    tempo,
    shots: Object.freeze(shots),
    captionTimes: captionTimes && Object.freeze(captionTimes),
    get playing() { return playing; },
    start() { time = 0; playing = true; shot = -1; start?.(); cutTo(); act(0, () => false); },
    update(dt) {
      if (!playing) return;
      const before = time * tempo;
      time += dt;
      const now = time * tempo;
      cutTo();
      act(now, at => before < at && now >= at);
    },
    reset() { playing = false; time = 0; shot = -1; reset?.(); },
  };
}

/** 0 → 1 over `edge` seconds from a, and back to 0 over the `edge` seconds before b. */
export const between = (t, a, b, edge = 1) => smooth((t - a) / edge) * (1 - smooth((t - b + edge) / edge));

/** Moves a `travel` contract slowly from one spot to another over [t0, t1], facing `yaw`. */
export function glide(travel, t, t0, t1, from, to, yaw) {
  const u = smooth((t - t0) / (t1 - t0));
  travel.position.set(from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u);
  travel.yaw = yaw;
  travel.swim = Math.sin(Math.PI * u) * .45;
}

/** The sentences of `text` with the time each one appears, shared out by their length. */
export function captionSchedule(text, duration) {
  // A sentence ends at . ! ? (with a closing quote) only when a capital or a quote follows,
  // so “'Who made these?' she wondered.” stays one line.
  const sentences = String(text).split(/(?<=[.!?]['’”"]?)\s+(?=['‘“"]?\p{Lu})/u).filter(Boolean);
  const total = sentences.reduce((sum, s) => sum + s.length, 0);
  let at = 0;
  return sentences.map(sentence => {
    const entry = { at, text: sentence };
    at += duration * sentence.length / total;
    return entry;
  });
}

/** The subtitle of a schedule at `time`. */
export const captionAt = (schedule, time) => schedule.reduce((text, entry) => (time >= entry.at ? entry.text : text), '');

/** Half the time of a soft cut: the picture dips to dark and comes back on the next shot. */
export const CUT = .45;

/** Which shot is on at `time`. */
export function shotIndex(shots, time) {
  let i = 0;
  while (i + 1 < shots.length && time >= shots[i + 1].at) i++;
  return i;
}

/**
 * The camera of a film at `time`. A shot is { at, look, angle, distance, height, push, drift }:
 * over the whole shot it moves `push` (a fraction) closer and turns `drift` radians round. `scale`
 * steps the camera back in portrait; `end` is when the last shot ends.
 */
export function shotPose(shots, time, end, scale = 1, still = false) {
  const i = shotIndex(shots, time);
  const { at, look, angle: aim, distance, height, push = .08, drift = 0 } = shots[i];
  const u = Math.max(0, Math.min(1, (time - at) / ((shots[i + 1]?.at ?? end) - at)));
  const near = scale * (1 - (still ? 0 : push * u * u * (3 - 2 * u)));
  const angle = aim + (still ? 0 : drift * (u - .5)); // a slow glide round, centred on `angle`
  return { position: [look[0] + Math.sin(angle) * distance * near, look[1] + height * near, look[2] + Math.cos(angle) * distance * near], target: [...look] };
}

/** How dark the picture is at `time` (1 = black, exactly at a cut). */
export const cutShade = (shots, time) => shots.reduce((shade, { at }) => (at > 0 ? Math.max(shade, 1 - Math.abs(time - at) / CUT) : shade), 0);

// A film tells an older script at its own pace: [film seconds, story seconds] pairs,
// straight lines in between (and the last pace after the last pair).
export function timeMap(pairs) {
  return t => {
    let i = 1;
    while (i < pairs.length - 1 && t > pairs[i][0]) i++;
    const [a, from] = pairs[i - 1], [b, to] = pairs[i];
    return from + (to - from) * Math.max(0, Math.min(1, (t - a) / (b - a)));
  };
}

// Ordered movie chapters, excluding Complete Story (the reading/activity page).
// The catalogue explicitly opts in completed stories; missing narration files do
// not change availability, but every chapter needs its authored caption script.
export function watchSeriesScenes(story) {
  const scenes = story?.scenes?.filter(scene => scene.kind !== 'reading') ?? [];
  return scenes.length > 1 && scenes.every(scene => scene.narration?.length)
    ? scenes.map(scene => scene.id) : [];
}
