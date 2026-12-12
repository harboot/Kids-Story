// THREE-free opening cinematic for a story scene. For `duration` seconds the
// camera starts high and far, sweeps around the diorama and settles exactly on
// the orbit's normal pose. It is an offset on top of the orbit, so a drag during
// the cinematic still turns the scene. A tap or drag speeds it to a quick finish.
const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const clamp01 = n => Math.max(0, Math.min(1, n));

export const STORY_INTRO = Object.freeze({ duration: 5, sweep: -Math.PI * 1.5, distance: 1.3, height: 2.4, skip: .6 });

export function createStoryIntro({ duration = STORY_INTRO.duration, sweep = STORY_INTRO.sweep, distance = STORY_INTRO.distance,
  height = STORY_INTRO.height, skip = STORY_INTRO.skip } = {}) {
  if (![duration, skip].every(n => Number.isFinite(n) && n > 0) || ![sweep, distance, height].every(Number.isFinite))
    throw new RangeError('Invalid story intro settings');
  let progress = 1, rate = 0;

  return {
    get active() { return progress < 1; },
    get progress() { return progress; },
    /** Start (or restart) the cinematic from its first frame. */
    play() { progress = 0; rate = 1 / duration; },
    /** Finish quickly (about `skip` seconds) instead of cutting to the end. */
    hurry() { if (progress < 1) rate = Math.max(rate, (1 - progress) / skip); },
    stop() { progress = 1; rate = 0; },
    update(dt) {
      if (progress >= 1 || !Number.isFinite(dt) || dt <= 0) return false;
      progress = Math.min(1, progress + dt * rate);
      return true;
    },
    /** Bend an orbit pose ({ position, target }) for the current frame. */
    apply({ position, target }) {
      if (progress >= 1) return { position: [...position], target: [...target] };
      const rest = 1 - easeInOut(clamp01(progress));
      const dx = position[0] - target[0], dz = position[2] - target[2];
      const radius = Math.hypot(dx, dz) * (1 + (distance - 1) * rest);
      const angle = Math.atan2(dx, dz) + sweep * rest;
      const lift = (position[1] - target[1]) * (1 + (height - 1) * rest);
      return {
        position: [target[0] + Math.sin(angle) * radius, target[1] + lift, target[2] + Math.cos(angle) * radius],
        target: [...target],
      };
    },
  };
}
