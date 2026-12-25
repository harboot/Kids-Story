import { approach } from './props.js';

// The Saman dance of the Gayo people (THREE-free). Boys and young men sit on their heels in one
// tight row, the leader in the middle; the clapping and patting is all the music there is
// (UNESCO). A dance is a list of [from, to, step]; `i` is the place in the row, `count` its length.
const pick = (n, beat, list) => ({ [list[Math.floor(Math.max(0, n) / beat) % list.length]]: 1 });
export const BEAT = Object.freeze({ slow: .75, claps: .4, fast: .36, wave: 2.6, cross: 2.8 });
const STEPS = {
  rest: () => ({ pat: 1 }),
  slow: n => ({ ...pick(n, BEAT.slow, ['pat', 'meet', 'breast', 'meet']), nod: .25 * Math.sin(n * Math.PI / BEAT.slow) }),
  claps: n => pick(n, BEAT.claps, ['meet', 'pat']),
  // A wave runs along the row: up on the knees and down again, leaning into it.
  wave: (n, i) => { const at = n * BEAT.wave - i * .75; return { pat: 1, rise: .5 + .5 * Math.sin(at), sway: .55 * Math.cos(at), nod: .2 * Math.sin(at) }; },
  // Every second dancer goes up while his neighbours bow.
  cross: (n, i) => { const s = Math.sin(n * BEAT.cross) * (i % 2 ? 1 : -1); return { [s > 0 ? 'meet' : 'pat']: 1, rise: Math.max(0, s), nod: -.75 * s }; },
  fast: (n, i) => ({ ...pick(n, BEAT.fast, ['pat', 'meet']), sway: .4 * Math.sin(n * 4.4) * (i % 2 ? 1 : -1), rise: .25 + .25 * Math.sin(n * 4.4) }),
  up: (n, i, count) => ({ cheer: n > Math.abs(i - (count - 1) / 2) * .1 ? 1 : 0, rise: 1 }),
  stop: () => ({ meet: 1, rise: 1, nod: -.3 }),
};
const CUES = { slow: ['pat', 'clap', 'breast', 'clap'], claps: ['clap', 'pat'], fast: ['pat', 'clap'] };

/** What a dancer does at time `t` of a dance (the `rest` step outside its parts). */
export function samanAt(dance, t, i, count) {
  const part = dance.find(([from, to]) => t >= from && t < to);
  return part ? STEPS[part[2]](t - part[0], i, count) : STEPS.rest();
}
/** The sounds of a dance: [time, cue]. */
export function samanCues(dance) {
  return dance.flatMap(([from, to, step]) => {
    if (step === 'stop') return [[from + .04, 'stop']];
    if (step === 'wave' || step === 'cross') return [[from + .1, 'chant'], ...(to - from > 2.4 ? [[from + 1.5, 'chant']] : [])];
    if (step === 'up') return [[from + .1, 'cheer']];
    const list = CUES[step], cues = []; for (let n = 0; list && from + n * BEAT[step] < to - .1; n++) cues.push([from + n * BEAT[step] + .12, list[n % list.length]]); return cues;
  });
}
const CHANNELS = Object.freeze({ rise: 3.4, pat: 4.2, breast: 4.2, meet: 4.2, sway: 3.4, nod: 4.4, cheer: 2.2 }); // the most each may change in a second
/** Eases a person's `travel` toward a pose of samanAt; the arms and the back never jump. */
export function createFollower() {
  const now = Object.fromEntries(Object.keys(CHANNELS).map(name => [name, name === 'pat' ? 1 : 0]));
  return {
    follow(travel, pose, dt, amount = 1) { for (const [name, speed] of Object.entries(CHANNELS)) { now[name] = approach(now[name], pose[name] ?? 0, speed * dt); travel[name] = now[name] * amount; } },
    reset() { for (const name of Object.keys(now)) now[name] = name === 'pat' ? 1 : 0; },
  };
}
