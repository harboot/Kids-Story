// Rules of Traffic Helper, without renderer or DOM. Time advances only through step() and coast().
// Cars drive on the left, as in Indonesia, and only straight on. Lane 0 drives north (away from the
// viewer), 1 west, 2 south, 3 east. The lane whose light is tapped goes, the three others wait.
export const ROUND_SECONDS = 40;
export const STARS = Object.freeze([10, 17, 23]); // cars across for one, two and three stars
export const ROAD = 1.7;        // half the width of a road
export const LANE = .85;        // middle of a lane, from the middle of the road
export const STOP = 3.45;       // where a waiting car's nose stands, from the middle of the crossing
export const CLEAR = 2;         // a tail past this has left the crossing
export const FAR = 30;          // where cars come from and go to
export const CAR_WIDTH = 1.05;
export const KINDS = Object.freeze(['mini', 'sedan', 'van', 'pickup', 'bus']);
export const LENGTHS = Object.freeze({ mini: 1.9, sedan: 2.3, van: 2.4, pickup: 2.4, bus: 3.1 });
export const MAX_CARS = 26;
const SPEED = 6.5, PUSH = 7, BRAKE = 12, GAP = .5, YELLOW = .45, LAST_CAR = 34, CALL = 1, HONK = 2.2;

/** Forward and left of a lane, as [x, z]. */
export const HEADING = Object.freeze([[0, -1], [-1, 0], [0, 1], [1, 0]]);
export function carPlace({ lane, s }) {
  const [x, z] = HEADING[lane];
  return { x: x * s + z * LANE, z: z * s - x * LANE, yaw: Math.atan2(x, z) };
}
const mixed = (items, random) => {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(random() * (i + 1))); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
};
/** The cars, far apart at first and closer and closer together. First one from each side, then two and
    later three in a row from the same side, so that a tap lets more and more of them go. */
export function trafficPlan(random = Math.random) {
  const count = MAX_CARS, ids = mixed(Array.from({ length: MAX_CARS }, (_, i) => i), random), plan = [];
  let lanes = [], sides = [];
  for (let i = 0; i < count; i++) {
    if (!sides.length) { sides = mixed([0, 1, 2, 3], random); if (i && sides.at(-1) === plan[i - 1].lane) sides.reverse(); }
    if (!lanes.length) lanes = Array(i < 4 ? 1 : i < 12 ? 2 : 3).fill(sides.pop());
    const u = i / (count - 1);
    plan.push({ at: LAST_CAR * (1.5 * u - .5 * u * u), lane: lanes.pop(), id: ids[i] });
  }
  plan[0].s = -14; // the first car is already close
  return plan;
}

/** `plan` and `green` are for the opening film; a game makes its own plan and begins with every light red. */
export function createTrafficGame(random = Math.random, { plan: fixed = null, green: first = null } = {}) {
  const cars = [], events = [];
  let plan = [], time = 0, state = 'ready', green = first, next = null, calling = null, changing = 0, passed = 0, spawned = 0;
  const waits = car => !car.gone && !car.committed && car.v < .5;
  const waitingOn = lane => cars.filter(car => car.lane === lane && waits(car)).length;
  /** Whether cars of this lane stand at the line or reach it soon. */
  const busy = lane => cars.some(car => car.lane === lane && !car.gone && !car.committed && car.s > -12);
  const target = () => next ?? green;
  const inCrossing = () => cars.some(car => car.committed && car.s - car.length / 2 < CLEAR);
  /** 'ready' is the tapped light until the crossing is empty: it is shown yellow, and its cars still wait. */
  const light = lane => lane === next ? 'ready' : lane !== green ? 'red' : next === null ? 'green' : changing < YELLOW ? 'yellow' : 'red';

  function reset() {
    cars.length = events.length = 0; plan = fixed ?? trafficPlan(random);
    time = passed = spawned = changing = 0; green = first; next = calling = null; state = 'ready';
  }
  function start() { reset(); state = 'playing'; }
  /** This lane goes next. Until the crossing is empty another tap may still choose another lane. */
  function change(lane) {
    if (lane === target()) return false;
    // A car too close to stop drives on, and the crossing waits for it.
    if (next === null) for (const car of cars) if (car.lane === green && -STOP - car.s - car.length / 2 < car.v * car.v / (2 * BRAKE) + .02) car.committed = true;
    if (next === null) changing = 0;
    next = lane; events.push({ type: 'switch', lane });
    return true;
  }
  function tap(lane) { return state === 'playing' && Number.isInteger(lane) && lane >= 0 && lane < 4 && change(lane); }

  function drive(car, leader, d) {
    const nose = car.s + car.length / 2;
    let room = Infinity, reach = Infinity;
    if (!car.committed) {
      const left = -STOP - nose;
      if (light(car.lane) !== 'green') room = reach = Math.max(0, left);
      else if (left < 0) car.committed = true;
    }
    if (leader) {
      const gap = leader.s - leader.length / 2 - nose - GAP;
      room = Math.min(room, gap - .1 * car.v + leader.v * leader.v / (2 * BRAKE)); reach = Math.min(reach, Math.max(0, gap));
    }
    const most = Math.min(SPEED, Math.sqrt(2 * BRAKE * Math.max(0, room))), before = car.v;
    car.v = Math.min(most, car.v + PUSH * d);
    const move = Math.min(Math.max(0, reach), car.v * d);
    if (move < car.v * d - 1e-9) car.v = move / d;
    car.s += move;
    car.push = (car.v - before) / d;
    if (before < .05 && car.v >= .05 && car.wait > .3) events.push({ type: 'go', car });
    if (waits(car)) car.wait += d; else if (car.v > 1) { car.wait = 0; car.honkAt = HONK; }
    car.honked += d;
    if (!car.passed && car.s - car.length / 2 > CLEAR) { car.passed = true; if (state === 'playing') passed++; events.push({ type: 'pass', car }); }
    if (car.s > FAR + 2) car.gone = true;
  }
  function move(d) {
    while (plan[spawned] && time >= plan[spawned].at) {
      const { lane, id, s = -FAR } = plan[spawned], length = LENGTHS[KINDS[id % KINDS.length]];
      const last = cars.findLast(car => car.lane === lane && !car.gone);
      if (last && last.s - last.length / 2 - length / 2 - GAP < s) break; // the lane is full: come a little later
      cars.push({ id, lane, s, v: SPEED, length, wait: 0, honkAt: HONK, honked: 9, push: 0, committed: false, passed: false, gone: false });
      spawned++;
    }
    if (next !== null) {
      changing += d;
      if ((green === null || changing >= YELLOW) && !inCrossing()) { green = next; next = null; events.push({ type: 'green', lane: green }); }
    }
    for (let lane = 0, leader; lane < 4; lane++) { leader = null; for (const car of cars) if (car.lane === lane && !car.gone) { drive(car, leader, d); leader = car; } }
    // Only the car that waits longest calls, so the child sees and hears which light to tap.
    calling = null;
    for (const car of cars) if (waits(car) && car.lane !== target() && car.wait > Math.max(CALL, calling?.wait ?? 0)) calling = car;
    if (calling && calling.wait >= calling.honkAt && state !== 'won') { calling.honkAt = calling.wait + 2 * HONK; calling.honked = 0; events.push({ type: 'honk', car: calling }); }
  }
  const slices = (delta, run) => { for (let left = delta; left > 1e-8;) { const d = Math.min(1 / 60, left); left -= d; if (run(d) === false) return; } };
  /** A round always lasts its full time; only then the cars that crossed decide. */
  function step(delta) {
    if (state !== 'playing' || !Number.isFinite(delta) || delta <= 0) return;
    slices(Math.min(delta, ROUND_SECONDS - time), d => {
      time += d; move(d);
      if (time >= ROUND_SECONDS - 1e-7) { time = ROUND_SECONDS; state = passed >= STARS[0] ? 'won' : 'lost'; }
      return state === 'playing';
    });
  }
  /** The films go on without the clock; with `helper` the lights take turns until every road is empty. */
  function coast(delta, helper = true) {
    if (!Number.isFinite(delta) || delta <= 0) return;
    slices(delta, d => {
      if (fixed) time += d;
      if (helper && next === null && calling && !(green !== null && busy(green))) change(calling.lane);
      move(d);
    });
  }
  reset();
  return { cars, start, reset, tap, change, step, coast, light, waitingOn, busy, inCrossing,
    /** What happened since the last call, for sounds and effects. */
    take: () => events.splice(0),
    get time() { return time; }, get state() { return state; }, get passed() { return passed; },
    /** The car that waits longest, or null; the lane the child chose last. */
    get calling() { return calling; }, get target() { return target(); },
    get green() { return next === null ? green : null; }, get changing() { return next !== null; }, get total() { return plan.length; } };
}
