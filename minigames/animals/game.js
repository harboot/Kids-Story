// Deterministic, renderer-independent rules. Animals stand in a line; the first one asks for food and a
// tap gives it one of four. The right food counts at once; the wrong one is shaken off and the child tries
// again. A round always lasts until the time is up. Time advances only while playing.
export const ROUND_SECONDS = 40;
/** Animals fed for one, two and three stars. */
export const STARS = Object.freeze([12, 16, 19]);
export const FOODS = Object.freeze(['greens', 'grain', 'grass', 'fish']);
/** Who eats what, in the order they join: the first four begin, two more come after 10 and after 20 seconds. */
export const ANIMALS = Object.freeze({ rabbit: 'greens', chicken: 'grain', cow: 'grass', cat: 'fish', duck: 'grain', sheep: 'grass', tortoise: 'greens', heron: 'fish' });
export const KINDS = Object.freeze(Object.keys(ANIMALS));
/** How many stand in line; the last one is still inside the barn. */
export const LINE = 4;
/** The first visitors show their food in a bubble. */
export const HINTS = 4;
/** Seconds: food in the air, an animal that shakes off the wrong food, an animal that leaves. */
export const FLY = .3, NO = .95, LEAVE = 1.25;
/** By the clock: seconds to step forward, seconds to eat, and how many kinds of animals come. */
export const pace = time => time < 10 ? { walk: .7, eat: .9, kinds: 4 } : time < 20 ? { walk: .65, eat: .85, kinds: 6 }
  : time < 30 ? { walk: .55, eat: .75, kinds: 8 } : { walk: .45, eat: .65, kinds: 8 };

/** on(name, detail): 'hello' (the first in line asks), 'right', 'wrong'. */
export function createFeedingGame({ random = Math.random, on = () => {} } = {}) {
  let line = [], bag = [], came = 0, time = 0, state = 'ready', fed = 0, phase = 'come', clock = 0, length = 1, food = null, early = null, gone = null;
  function visitor() {
    if (!bag.length) {
      bag = KINDS.slice(0, pace(time).kinds);
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(random() * (i + 1))); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      // Never the same animal twice in a row.
      if (bag.at(-1) === line.at(-1)?.kind) bag.unshift(bag.pop());
    }
    const kind = bag.pop();
    return { id: came, kind, food: ANIMALS[kind], hint: came++ < HINTS };
  }
  function enter(name, seconds) { phase = name; clock = 0; length = seconds; }
  function reset() {
    line = []; bag = []; came = time = fed = 0; state = 'ready'; food = early = gone = null;
    while (line.length < LINE) line.push(visitor());
    enter('come', pace(0).walk);
  }
  /** 'right', 'wrong', 'early' (kept until the animal is there) or false. */
  function feed(name) {
    if (state !== 'playing' || !FOODS.includes(name)) return false;
    if (phase === 'come') { early = name; return 'early'; }
    if (phase !== 'ask') return false;
    food = name; early = null;
    const visitor = line[0], right = visitor.food === name;
    if (right) { fed++; enter('eat', pace(time).eat); } else enter('no', NO);
    on(right ? 'right' : 'wrong', { visitor, food });
    return right ? 'right' : 'wrong';
  }
  function next() {
    if (phase === 'eat') {
      gone = { visitor: line.shift(), time: 0 }; line.push(visitor()); food = null; enter('come', pace(time).walk);
    } else {
      const fresh = phase === 'come'; food = null; enter('ask', Infinity);
      if (fresh) on('hello', { visitor: line[0] });
      if (early) feed(early);
    }
  }
  function step(delta) {
    if (state !== 'playing' || !Number.isFinite(delta) || delta <= 0) return;
    let left = Math.min(delta, ROUND_SECONDS - time);
    while (left > 1e-9) {
      const d = Math.min(left, length - clock); left -= d; time += d; clock += d;
      if (gone && (gone.time += d) >= LEAVE) gone = null;
      if (clock >= length - 1e-9) next();
    }
    if (time >= ROUND_SECONDS - 1e-7) { time = ROUND_SECONDS; state = fed >= STARS[0] ? 'won' : 'lost'; }
  }
  reset();
  return { reset, feed, step, start() { reset(); state = 'playing'; },
    get line() { return line; }, get gone() { return gone; }, get phase() { return phase; }, get food() { return food; },
    /** Seconds since the phase began, and how long it lasts. */
    get clock() { return clock; }, get length() { return length; },
    get time() { return time; }, get state() { return state; }, get fed() { return fed; } };
}
