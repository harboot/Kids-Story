// Deterministic, renderer-independent rules. Time advances only while playing.
export const ROUND_SECONDS = 40;
/** Faucets to turn off for one, two and three stars. A round always lasts until its time is up. */
export const STARS = Object.freeze([8, 13, 17]);
/** By the clock: seconds between two faucets, how many run at once and how often two open together. */
export const pace = time => time < 10 ? { every: 2.8, most: 1, pair: 0 } : time < 20 ? { every: 1.7, most: 1, pair: 0 }
  : time < 30 ? { every: 1.8, most: 2, pair: .35 } : { every: 1.3, most: 3, pair: .5 };
export const RATES = Object.freeze([0, .28, .60, 1]);
export function createFaucetGame(random = Math.random) {
  const levels = [0, 0, 0, 0], closedAt = [-Infinity, -Infinity, -Infinity, -Infinity];
  let time = 0, water = .05, next = .6, state = 'ready', last = -1, stopped = 0;
  const totalFlow = () => levels.reduce((sum, level) => sum + RATES[level], 0);
  function start() {
    levels.fill(0); closedAt.fill(-Infinity);
    time = 0; water = .05; next = .6; state = 'playing'; last = -1; stopped = 0;
  }
  function reset() { start(); state = 'ready'; }
  function tap(index) {
    if (state !== 'playing' || !Number.isInteger(index) || !levels[index]) return false;
    if (--levels[index] === 0) { closedAt[index] = time; stopped++; }
    return true;
  }
  function open() {
    if (levels.filter(Boolean).length >= pace(time).most) return false;
    const candidates = levels.map((v, i) => i).filter(i => !levels[i] && time - closedAt[i] >= 2);
    const others = candidates.filter(i => i !== last);
    const pool = others.length ? others : candidates;
    if (pool.length) { last = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))]; levels[last] = 3; return true; }
    return false;
  }
  function step(delta) {
    if (state !== 'playing' || !Number.isFinite(delta) || delta <= 0) return;
    // Small slices keep the ordering deterministic across refresh rates.
    let remaining = Math.min(delta, ROUND_SECONDS - time);
    while (remaining > 1e-8 && state === 'playing') {
      const d = Math.min(1 / 30, remaining); remaining -= d; time += d;
      if (time >= next) {
        const { every, pair } = pace(time), opened = open();
        if (opened && random() < pair) open();
        // Retry a blocked spawn shortly after the current tap is stopped.
        next = time + (opened ? every + random() * .25 : .65);
      }
      const flow = totalFlow();
      water = Math.max(.015, Math.min(1, water + (flow ? .085 * flow : -.12) * d));
      // A full sink spills over, but the game goes on until the time is up.
      if (time >= ROUND_SECONDS - 1e-7) {
        time = ROUND_SECONDS; state = stopped >= STARS[0] ? 'won' : 'lost';
        if (state === 'won') levels.fill(0);
      }
    }
  }
  return { levels, start, reset, tap, step, totalFlow, get time() { return time; }, get water() { return water; },
    get state() { return state; }, get stopped() { return stopped; },
    get spilling() { return water >= 1 && totalFlow() > 0; } };
}
