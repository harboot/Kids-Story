// Deterministic, renderer-independent rules. `dry` runs from 0 (in bloom) to 1 (withered);
// a flower needs one tap for every third it has dried. Time advances only while playing.
export const ROUND_SECONDS = 40, FLOWERS = 9, MAX_WITHERED = 3, STEPS = 3;
const FIRST_DRY = .4;  // a flower that starts to wilt needs two taps, later three
/** How many taps bring a flower back into bloom. */
export const tapsNeeded = dry => Math.max(0, Math.ceil(dry * STEPS - 1e-6));
/** By the clock: seconds between wilting flowers, how many at once, seconds from wilting to withered. */
export const pace = time => time < 12 ? { every: 2.6, most: 2, fade: 9 } : time < 26 ? { every: 2, most: 3, fade: 8 } : { every: 1.6, most: 4, fade: 7 };

export function createGardenGame(random = Math.random) {
  const dry = Array(FLOWERS).fill(0), rest = Array(FLOWERS).fill(0);
  let time = 0, next = 1, state = 'ready', last = -1, revived = 0;
  function reset() { dry.fill(0); rest.fill(0); time = 0; next = 1; state = 'ready'; last = -1; revived = 0; }
  const withered = () => dry.filter(v => v >= 1).length;
  /** 'water' (needs more), 'bloom' (revived), 'happy' (it was in bloom) or false. */
  function tap(index) {
    if (state !== 'playing' || !Number.isInteger(index) || !(index in dry)) return false;
    if (!dry[index]) return 'happy';
    dry[index] = (tapsNeeded(dry[index]) - 1) / STEPS;
    rest[index] = dry[index] ? .7 : 4; // the water sinks in first; a revived flower is left in peace
    if (dry[index]) return 'water';
    revived++;
    return 'bloom';
  }
  function wilt() {
    if (dry.filter(Boolean).length >= pace(time).most) return false;
    const all = dry.map((v, i) => i).filter(i => !dry[i] && !rest[i]), others = all.filter(i => i !== last), pool = others.length ? others : all;
    if (!pool.length) return false;
    last = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
    dry[last] = FIRST_DRY;
    return true;
  }
  function step(delta) {
    if (state !== 'playing' || !Number.isFinite(delta) || delta <= 0) return;
    let remaining = Math.min(delta, ROUND_SECONDS - time);
    while (remaining > 1e-8 && state === 'playing') {
      const d = Math.min(1 / 30, remaining); remaining -= d; time += d;
      const { every, fade } = pace(time);
      for (let i = 0; i < FLOWERS; i++) {
        if (rest[i]) rest[i] = Math.max(0, rest[i] - d);
        else if (dry[i]) dry[i] = Math.min(1, dry[i] + d * (1 - FIRST_DRY) / fade);
      }
      if (time >= next) next = time + (wilt() ? every * (.85 + .3 * random()) : .4);
      if (withered() >= MAX_WITHERED) state = 'lost';
      else if (time >= ROUND_SECONDS - 1e-7) { time = ROUND_SECONDS; state = 'won'; }
    }
  }
  return { dry, reset, tap, step, start() { reset(); state = 'playing'; },
    get time() { return time; }, get state() { return state; }, get revived() { return revived; }, get withered() { return withered(); } };
}
