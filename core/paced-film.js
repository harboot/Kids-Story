// Films (docs/WATCH.md) for stories whose scenes each have one timed story (their `*_STEPS`, in
// story seconds, about 14 of them) and a few actions for taps: "Exploring Different Jobs" and
// "Meet the Robots". A film tells that story at its own pace and then plays some of those actions:
// `pace` says which story second is on at which film second, flat where the story waits while
// somebody reacts, steeper where something jumps, falls or drives. Nobody may be walking where it
// is flat.
import { createFilm } from './story-watch.js';

/** A curve through [film seconds, story seconds] pairs without corners; it never runs back. */
export function smoothPace(pairs) {
  const n = pairs.length - 1, slope = pairs.slice(1).map(([x, y], i) => (y - pairs[i][1]) / (x - pairs[i][0]));
  const m = pairs.map((_, i) => (i === 0 ? slope[0] : i === n ? slope[n - 1] : slope[i - 1] * slope[i] <= 0 ? 0 : 2 * slope[i - 1] * slope[i] / (slope[i - 1] + slope[i])));
  return t => {
    if (t <= pairs[0][0]) return pairs[0][1];
    if (t >= pairs[n][0]) return pairs[n][1];
    let i = 0;
    while (t > pairs[i + 1][0]) i++;
    const [x, y] = pairs[i], w = pairs[i + 1][0] - x, u = (t - x) / w, v = u * u, c = v * u;
    return y * (2 * c - 3 * v + 1) + w * m[i] * (c - 2 * v + u) + pairs[i + 1][1] * (3 * v - 2 * c) + w * m[i + 1] * (c - v);
  };
}

/**
 * The clock of a scene's story, led by its film (the same contract as `createStoryClock`). Without
 * the film the story is over at once: the scene opens still, ready to play.
 */
export function createFilmClock({ settle, onSettle }) {
  let t = 0, before = 0, settled = false, wanted = 0, playing = false;
  return {
    get t() { return t; },
    get settled() { return settled; },
    get playing() { return playing; },
    play(on) { playing = on; },
    seek(time) { wanted = time; },
    update() {
      if (settled) return t;
      before = t; t = playing ? Math.min(settle, wanted) : before = settle;
      if (t >= settle) { settled = true; onSettle(); }
      return t;
    },
    passed: step => before < step && t >= step,
    reset() { t = before = wanted = 0; settled = false; },
  };
}

/**
 * `plan` is { end, pace, shots, cues }: one caption for each shot, but none for a shot with
 * `more: true`, which goes on under the line before it; `cues` are [film seconds, name]
 * pairs, where a name is one of `actions` or the id of a tap target, which then reacts as if tapped.
 */
export function createPacedFilm({ clock, resetPose, actions, tap }, { end, pace, shots, cues, drift = .18 }) {
  const story = smoothPace(pace);
  const film = createFilm({ duration: end, shots, captionTimes: shots.filter(shot => !shot.more).map(shot => shot.at), drift,
    start() { clock.play(true); resetPose(); },
    reset() { clock.play(false); },
    act(t, passed) { clock.seek(story(t)); for (const [at, name] of cues) if (passed(at)) (actions[name] ?? (() => tap(name)))(); } });
  // Where the scene's own story is, for the tests.
  return Object.defineProperty(film, 'storyTime', { get: () => clock.t });
}
