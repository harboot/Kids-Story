// THREE-free helpers of Watch mode (core/story-shell.js): the story plays by itself,
// scene after scene, with its text as subtitles. A scene that can be watched returns
// `watch: { plan, start(), update(dt) }`:
//   plan     one long camera cinematic (core/story-intro.js), made with composeWatchPlan
//   start()  called after reset(), when the scene's opening starts again
//   update() the further story actions after the opening (called before the scene's update)
const TAU = Math.PI * 2;

/** The key that holds the scene's normal pose at time `t` (angle 0 is the start side). */
export function restKey({ position, target }, t, angle = 0) {
  return { t, look: [...target], angle, distance: Math.hypot(position[0] - target[0], position[2] - target[2]), height: position[1] - target[1] };
}

/**
 * Joins camera acts into one plan. Each act is { at = 0, keys, absolute }: the keys of
 * an opening or of a tap cinematic, shifted by `at` seconds. Angles continue from the
 * act before by the short way round; inside an `absolute` act every key does so too.
 */
export function composeWatchPlan(duration, acts) {
  const keys = [];
  let last = null;
  for (const { at = 0, keys: list, absolute = false } of acts) {
    let turn = null;
    for (const key of list) {
      if (turn === null || absolute) turn = last === null ? 0 : TAU * Math.round((last - key.angle) / TAU);
      last = key.angle + turn;
      keys.push(Object.freeze({ ...key, t: key.t + at, angle: last }));
    }
  }
  return Object.freeze({ duration, endAngle: TAU * Math.round((last ?? 0) / TAU), keys: Object.freeze(keys) });
}

/**
 * A story clock for cues: `cues` is [[time, action], …]; `update(dt)` runs every action
 * whose time is passed, once each.
 */
export function createCues(cues) {
  let time = 0;
  return {
    start() { time = 0; },
    update(dt) {
      const before = time;
      time += dt;
      for (const [at, action] of cues) if (before < at && time >= at) action();
    },
  };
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
