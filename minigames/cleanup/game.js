// Deterministic, renderer-independent rules. Time advances only while playing.
// A round always lasts until the clock runs out, and the toys in the right boxes by then earn the stars.
// A toy's number says what it is: KINDS[floor(toy / EACH)], model toy % EACH. Only its place in the heaps is random.
export const ROUND_SECONDS = 60, EACH = 8, KINDS = Object.freeze(['car', 'block', 'doll', 'ball']), TOYS = EACH * KINDS.length;
/** Toys for one, two and three stars. */
export const STARS = Object.freeze([10, 17, 24]);
export const kindOf = toy => Math.floor(toy / EACH); // also the number of its box
/** Every toy of a kind fits in a round of radius `r` and height `h`. */
export const SIZES = Object.freeze([{ r: .74, h: .78 }, { r: .62, h: .98 }, { r: .62, h: 1.3 }, { r: .6, h: 1.2 }]);

// Eight heaps of four: one toy below, two over its sides and one on top, in front of the first.
export const HEAP = 4, HEAPS = TOYS / HEAP;
const PLACES = [[0, -.15], [-.72, .25], [.72, .3], [.02, .5]];
const LAYOUTS = { wide: { columns: 4, x: 3, z: 2.3, first: 1 }, tall: { columns: 2, x: 3.4, z: 2.25, first: 1.1 } };
/** The middle of a heap: four beside each other on wide screens, two on upright ones. */
export function heapAt(heap, tall) {
  const { columns, x, z, first } = LAYOUTS[tall ? 'tall' : 'wide'], row = Math.floor(heap / columns);
  // Every second row stands a little to the side, so the mess has no straight lines.
  return { x: (heap % columns - (columns - 1) / 2) * x + (row % 2 ? .22 : -.22), z: first + row * z + (heap % 2 ? .22 : -.12) };
}

/** on(event, { toy, box, saved }): 'take', 'store', 'wrong' (the wrong box) and 'back' (beside the boxes). */
export function createCleanupGame({ random = Math.random, on = () => {} } = {}) {
  let state = 'ready', time = 0, saved = 0, held = null, places = [], stored = [], heights = [];
  const mixed = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(random() * (i + 1))); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const spread = amount => (random() * 2 - 1) * amount;
  // What lies under a toy carries it: take that away and the toy sinks.
  function settle() {
    for (let heap = 0; heap < HEAPS; heap++) {
      const here = [];
      for (const place of places.filter(p => p.heap === heap)) {
        if (stored[place.toy] !== null || held === place.toy) continue;
        const r = SIZES[kindOf(place.toy)].r;
        let y = 0;
        for (const below of here) {
          const k = Math.hypot(place.x - below.x, place.z - below.z) / ((r + SIZES[kindOf(below.toy)].r) * .86);
          if (k < 1) y = Math.max(y, heights[below.toy] + SIZES[kindOf(below.toy)].h * .88 * Math.sqrt(1 - k * k));
        }
        heights[place.toy] = y; here.push(place);
      }
    }
  }
  /** A new mess; the toys wait for start(). */
  function reset() {
    state = 'ready'; time = saved = 0; held = null; stored = Array(TOYS).fill(null); heights = Array(TOYS).fill(0);
    // An easy start: only two kinds lie on top, four of each. Below them all four kinds are mixed and half hidden.
    const [a, b] = mixed([0, 1, 2, 3]), pool = mixed(Array.from({ length: TOYS }, (_, i) => i));
    const tops = mixed([a, b].flatMap(kind => pool.filter(toy => kindOf(toy) === kind).slice(0, HEAPS / 2))), rest = pool.filter(toy => !tops.includes(toy));
    const order = Array.from({ length: TOYS }, (_, i) => i % HEAP === HEAP - 1 ? tops.pop() : rest.pop());
    let turn = 0, aside = 0, ahead = 0;
    places = order.map((toy, i) => {
      const [x, z] = PLACES[i % HEAP];
      if (i % HEAP === 0) { turn = spread(.45); aside = spread(.2); ahead = spread(.16); }
      return { toy, heap: Math.floor(i / HEAP), level: i % HEAP, x: x * Math.cos(turn) + z * Math.sin(turn) + aside + spread(.08), z: z * Math.cos(turn) - x * Math.sin(turn) + ahead + spread(.08),
        yaw: spread(.9), lean: i % HEAP ? spread(.24) : 0 };
    });
    settle();
  }
  const count = box => stored.reduce((n, slot, toy) => n + (slot !== null && kindOf(toy) === box ? 1 : 0), 0);
  function tell(name, toy, box) { on(name, { toy, box, saved }); return name; }
  reset();
  return {
    reset,
    start() { state = 'playing'; },
    step(delta) {
      if (state !== 'playing' || !Number.isFinite(delta) || delta <= 0) return;
      time += delta;
      if (time < ROUND_SECONDS - 1e-7) return;
      if (held !== null) this.drop(null); // a toy still in the hand does not count
      time = ROUND_SECONDS; state = saved >= STARS[0] ? 'won' : 'lost';
    },
    take(toy) {
      if (state !== 'playing' || held !== null || stored[toy] !== null) return false;
      held = toy; settle(); tell('take', toy, null); return true;
    },
    /** Lets go over box 0 to 3, or null beside them. */
    drop(box) {
      if (held === null) return null;
      const toy = held, right = box === kindOf(toy);
      if (right) { stored[toy] = count(box); saved++; }
      held = null; settle();
      return tell(right ? 'store' : box === null ? 'back' : 'wrong', toy, box);
    },
    /** Where a toy lies in the room; the height is that of its foot. */
    spot(toy, tall) { const p = places.find(one => one.toy === toy), { x, z } = heapAt(p.heap, tall); return { x: x + p.x, y: heights[toy], z: z + p.z, yaw: p.yaw, lean: p.lean, level: p.level }; },
    get state() { return state; }, get time() { return time; }, get saved() { return saved; }, get held() { return held; },
    /** Per toy: its place in its box, or null while it is not tidied. */
    get stored() { return stored; },
  };
}
