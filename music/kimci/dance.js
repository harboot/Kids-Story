// What Kimci does at a second of the song: plain numbers from `t` alone, so pause, seek and
// replay always show the same picture. Left and right are the viewer's (user, 2027-01-01): a
// "left" jump goes to -x. Hands are places in her chest's space (model.js).
import { smooth, span } from '../../core/story-timeline.js';
import { BEAT, LINES, beat } from './song.js';

const mix = (a, b, u) => a + (b - a) * u;
/** A value that eases to each key's `v`, arriving at beat `n` after `d` seconds. */
function track(keys) {
  const list = keys.map(([n, d, v]) => ({ end: beat(n), start: beat(n) - d, v: Array.isArray(v) ? v : [v] }));
  return t => {
    let value = list[0].v;
    for (let i = 1; i < list.length; i++) {
      if (t <= list[i].start) break;
      const u = smooth(span(t, [list[i].start, list[i].end]));
      value = value.map((from, k) => mix(from, list[i].v[k], u));
    }
    return value;
  };
}

// Jumps: beats of take-off and landing, from x to x, height. Real jump speed, never floating.
export const HOPS = [
  { a: 23.5, b: 24.5, from: 0, to: 0, high: .2 },
  { a: 27, b: 28, from: 0, to: -.5, high: .36 },
  { a: 29, b: 30, from: -.5, to: .5, high: .36 },
  { a: 31, b: 32, from: .5, to: 0, high: .26 },
  { a: 35.5, b: 36.5, from: 0, to: 0, high: .42 },
].map(hop => ({ ...hop, a: beat(hop.a), b: beat(hop.b) }));

/** Where the feet carry her: x, height, and how far into a jump (0 on the ground). */
export function travel(t, size = 1) {
  let x = HOPS[0].from, y = 0, air = 0, crouch = 0;
  for (const { a, b, from, to, high } of HOPS) {
    const u = span(t, [a, b]);
    if (u > 0 && u < 1) { y = high * size * 4 * u * (1 - u); air = Math.sin(Math.PI * u); }
    if (u > 0) x = mix(from, to, Math.min(1, u));
    crouch = Math.max(crouch, smooth((t - a + .28) / .18) * (1 - smooth((t - a + .06) / .09)) * .1,
      smooth((t - b) / .1) * (1 - smooth((t - b - .1) / .26)) * .1);
  }
  return { x, y, air, crouch };
}

const REST = [.33, -.06, .08], UP = [.46, .5, .12], CHEEK = [.25, .42, .32], WIDE = [.57, .47, .12], LOW = [.34, -.08, -.02],
  HIGH = [.43, .62, .06], HIP = [.27, .02, .12], COUNT = [.49, .46, .26], HEART = [.075, .25, .36], GIVE = [.1, .26, .44];
const both = [[16, .1, REST], [18, .42, UP], [22, .42, CHEEK], [23.4, .5, LOW], [24, .28, WIDE], [26.6, .7, LOW], [27.5, .3, WIDE],
  [28.5, .3, LOW], [29.5, .3, WIDE], [30.5, .3, LOW], [31.5, .28, WIDE]];
const yes = [[35.35, .24, LOW], [36, .34, HIGH], [37.1, .45, REST], [38, .42, HEART], [40, .4, GIVE], [43, .8, UP]];
const handRight = track([...both, [33, .5, COUNT], ...yes]), handLeft = track([...both, [32.9, .5, HIP], ...yes]);
/** How many fingers are up on the counting hand; 5 is an open hand. */
const fingerKeys = [[16, .1, 5], [32.6, .3, 0], [33, .18, 1], [34, .18, 2], [35, .18, 3], [36, .2, 5]];
const fingers = track(fingerKeys);
const facing = track([[16, .1, 0], [18, .4, 1], [23.4, .5, 0], [24, .28, .35], [26.6, .6, 0], [27.5, .3, .35], [28.5, .3, 0], [29.5, .3, .35], [30.5, .3, 0], [31.5, .3, .35], [33, .5, 1], [35.35, .24, .3], [36, .34, .6], [37.1, .4, 1]]);
const headTurn = track([[16, .1, .12], [18, .4, 0], [26, .5, -.3], [27.9, .3, -.1], [29, .4, .3], [30.6, .5, 0], [32.9, .5, -.2], [35.3, .3, 0]]);
const headNod = track([[16, .1, .03], [18, .4, -.02], [22, .4, .06], [24, .3, -.08], [26, .5, .02], [35, .3, .03], [36, .25, -.12], [37.5, .5, .05], [40, .4, .09]]);
const headTilt = track([[16, .1, 0], [22, .4, .1], [24, .3, 0], [26, .5, 0], [33, .5, .07], [35.4, .3, 0], [38.3, .5, -.13], [40, .45, .12]]);
const sway = track([[16, .1, .25], [18, .5, 1], [22, .5, .6], [23.4, .3, 0], [24.9, .4, .5], [26, .4, 0], [32.8, .5, .45], [35.2, .3, 0], [37.5, .5, .7]]);
const heartEars = track([[16, .1, 0], [37.4, .2, 0], [38.2, .4, 1]]);
const BLINKS = [beat(20.3), beat(25.5), beat(32.2), beat(34.6), beat(37.3)];
const JOY = [[beat(23.6), beat(25.1)], [beat(35.6), beat(36.8)]], WINK = [beat(40), beat(41.1)];
const within = (t, [a, b], edge = .09) => smooth((t - a) / edge) * (1 - smooth((t - b + edge) / edge));
const SUNG = LINES.flatMap(line => line.syllables);

/** How far the mouth is open: a small opening on every sung syllable. */
const singing = t => SUNG.reduce((open, at) => Math.max(open, smooth((t - at + .05) / .07) * (1 - smooth((t - at - .09) / .14))), 0);

/** Kimci's pose at `t`. `calm` (reduced motion) keeps the song's gestures but makes them small. */
export function poseAt(t, { calm = false } = {}) {
  const size = calm ? .3 : 1, go = travel(t, size);
  const phase = (t - beat(0)) / BEAT, swing = Math.sin(Math.PI * phase) * sway(t)[0] * size;
  const before = travel(t - .13, size);
  const bounce = .026 * (1 - Math.cos(2 * Math.PI * phase)) / 2 * size * (1 - go.air);
  const right = handRight(t), left = handLeft(t), joy = Math.max(...JOY.map(s => within(t, s)));
  return {
    x: go.x, y: go.y, air: go.air, dip: go.crouch * size + bounce,
    hips: swing * .05, lean: -swing * .07 + (go.x - before.x) * -.35, pitch: go.crouch * size * 1.6,
    right: [-right[0] + swing * .05, right[1], right[2]], left: [left[0] + swing * .05, left[1], left[2]],
    fingers: fingers(t)[0], facing: facing(t)[0],
    headYaw: headTurn(t)[0], headPitch: headNod(t)[0], headRoll: headTilt(t)[0] + swing * .07,
    // What hangs loose follows a moment later: sideways, and up when she comes down.
    drag: [go.x - before.x + (swing * .05 - Math.sin(Math.PI * (phase - .25)) * sway(t)[0] * size * .05) * 2, go.y - before.y],
    earHeart: heartEars(t)[0],
    joy, blink: Math.max(...BLINKS.map(at => within(t, [at, at + .2], .07))), wink: within(t, WINK), mouth: singing(t),
  };
}

/** The heart between her hands: it pops out, beats, and is given to the viewer on "I love you". */
export function heartAt(t) {
  const born = smooth((t - beat(37.8)) / .3), give = smooth((t - beat(40)) / 1.1);
  return { size: born * (.16 + .04 * Math.max(0, Math.cos(2 * Math.PI * (t - beat(38)) / BEAT)) * (1 - give) + .07 * give), y: 1.02 + .08 * born - .12 * give, z: .52 + .9 * give, x: .34 * give };
}
/** Seconds since the petals were thrown on "yey" (negative before). */
export const petalTime = t => t - beat(36);
/** Flowers lean with the bar: one slow swing in two beats, strongest on the first. */
export const bloomSway = (t, shift = 0) => Math.sin(Math.PI * (t - beat(18)) / (2 * BEAT) + shift) * .045;
