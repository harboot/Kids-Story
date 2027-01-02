// Deterministic, renderer-independent rules. Time advances only while playing.
// An egg's `q` is its way down: 0 leaves the hen, 1 is the basket's rim, LAND is the grass.
export const GOAL = 15, CHANCES = 3, HENS = 4, WARN = .9;
export const LAND = 1.1, GRACE = 1.045; // just below the rim still counts as caught
/** Sideways distances in the scene's units: between hens, the basket's catch and its furthest place. */
export const SPACING = 2.5, REACH = 1.2, EDGE = 4.7;
export const henX = hen => (hen - (HENS - 1) / 2) * SPACING;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;

/** on(event, { hen, x, caught, broken }): 'warn', 'lay', 'catch' and 'break'. */
export function createEggGame({ random = Math.random, on = () => {} } = {}) {
  let state = 'ready', basket = 0, goal = 0, caught = 0, broken = 0, laid = 0, wait = 0, laying = null, order = [], last = -1, eggs = [];
  function reset() { state = 'ready'; basket = goal = caught = broken = laid = 0; wait = .5; laying = null; order = []; last = -1; eggs = []; }
  function start() { reset(); state = 'playing'; }
  // Every hen has her turn before one lays again, and never the same hen twice in a row.
  function turn() {
    if (!order.length) {
      order = Array.from({ length: HENS }, (_, i) => i);
      for (let i = HENS - 1; i > 0; i--) { const j = Math.min(i, Math.floor(random() * (i + 1))); [order[i], order[j]] = [order[j], order[i]]; }
      if (order[0] === last) order.push(order.shift());
    }
    return last = order.shift();
  }
  const pace = () => Math.min(1, laid / 14);
  // Never more eggs in the air than the basket still needs or the child can still lose.
  const room = () => eggs.length < Math.min(2, GOAL - caught, CHANCES - broken);
  function slice(d) {
    basket += clamp((goal - basket) * (1 - Math.exp(-22 * d)), -30 * d, 30 * d);
    for (const egg of [...eggs]) {
      egg.q += d / egg.seconds;
      if (egg.q >= 1 && egg.q < GRACE && Math.abs(egg.x - basket) <= REACH) {
        eggs = eggs.filter(e => e !== egg); caught++;
        on('catch', { hen: egg.hen, x: egg.x, caught, broken });
        if (caught >= GOAL) { state = 'won'; return; }
      } else if (egg.q >= LAND) {
        eggs = eggs.filter(e => e !== egg); broken++;
        on('break', { hen: egg.hen, x: egg.x, caught, broken });
        if (broken >= CHANCES) { state = 'lost'; return; }
      }
    }
    if (laying) {
      laying.left -= d;
      if (laying.left <= 0) {
        const { hen } = laying; laying = null; laid++;
        eggs.push({ hen, x: henX(hen), q: 0, seconds: mix(2.3, 1.5, pace()) });
        wait = mix(1.7, .55, pace());
        on('lay', { hen, x: henX(hen), caught, broken });
      }
    } else if ((wait -= d) <= 0 && room()) {
      laying = { hen: turn(), left: WARN };
      on('warn', { hen: laying.hen, x: henX(laying.hen), caught, broken });
    }
  }
  function step(delta) {
    if (state !== 'playing' || !Number.isFinite(delta) || delta <= 0) return;
    // Small slices keep the outcome the same at every refresh rate.
    for (let left = Math.min(delta, .25); left > 1e-8 && state === 'playing';) { const d = Math.min(1 / 60, left); left -= d; slice(d); }
  }
  reset();
  return { start, reset, step,
    /** Where the basket should go. */
    move(x) { if (state === 'playing' && Number.isFinite(x)) goal = clamp(x, -EDGE, EDGE); },
    get state() { return state; }, get basket() { return basket; }, get goal() { return goal; }, get caught() { return caught; },
    get broken() { return broken; }, get laying() { return laying; }, get eggs() { return eggs; } };
}
