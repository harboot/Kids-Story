// What Kimci does at a second of the song: plain numbers from `t` alone, so pause, seek and
// replay always show the same picture. Left and right are the viewer's (user, 2027-01-01): a
// "left" jump goes to -x. Places are in the shot's space (shots.js), hands in her chest's space
// (model.js). Each part of the song has its own steps; parts change only on a cut.
import { smooth, span } from '../../core/story-timeline.js';
import { BEAT, CHORUS_2, CLAPS, CLIP, FILM, LINES, OUTRO, REPEAT, beat, beatAt } from './song.js';

const mix = (a, b, u) => a + (b - a) * u, TURN = Math.PI * 2;
/** A value that eases to each key's `v`, arriving at beat `n` after `d` seconds. */
function track(keys) {
  const list = keys.map(([n, d, v]) => ({ end: beat(n), start: beat(n) - d, v: Array.isArray(v) ? v : [v] }));
  const read = t => {
    let value = list[0].v;
    for (let i = 1; i < list.length; i++) {
      if (t <= list[i].start) break;
      const u = smooth(span(t, [list[i].start, list[i].end]));
      value = value.map((from, k) => mix(from, list[i].v[k], u));
    }
    return value;
  };
  return read;
}
const still = track([[0, .1, 0]]);
// Keys of the silent opening and ending are in seconds.
const timed = keys => track(keys.map(([s, d, v]) => [beatAt(s), d, v]));
/** Cuts in the opening and the ending, when she lands, hides and takes off. */
export const AIR = { cut: -5.9, land: -1.5, hide: -1.05, bloom: 58.1, off: 59.5, sky: 62.6 };

const REST = [.33, -.06, .08], UP = [.46, .5, .12], CHEEK = [.25, .42, .32], WIDE = [.57, .47, .12], LOW = [.34, -.08, -.02], OUT = [.58, .22, .1],
  HIGH = [.43, .62, .06], HIP = [.27, .02, .12], HOLD = [.3, .5, .27], HEART = [.075, .25, .36], GIVE = [.1, .26, .44], CLAP = [.2, .3, .34], CALL = [.22, .36, .42], PULL = [.27, .3, .24],
  RUN = [.3, .08, .2], WAVE = [.5, .56, .14];
const hops = list => list.map(([a, b, from, to, high]) => ({ a: beat(a), b: beat(b), from, to, high }));
// The hands of a line of calls: out to the viewer and back, twice.
const call = from => [[from, .35, CALL], [from + 1, .4, PULL], [from + 2, .4, CALL], [from + 3, .4, PULL]];

const PARTS = {
  // She floats down under a flower, waves, lands and hides in the leaves.
  open: {
    hops: [], yaw: still,
    sink: timed([[-11, .1, 0], [-.35, .65, 2.45]]),
    right: timed([[-11, .1, WIDE], [-9, .8, WAVE], [-6.6, .6, WAVE], [-5.8, .1, OUT], [-1.6, .9, LOW], [-.7, .4, REST]]),
    left: timed([[-11, .1, HOLD], [-.7, .5, HOLD], [-.2, .4, REST]]),
    parasol: timed([[-11, .1, 1], [-.9, .1, 1], [-.45, .4, 0]]),
    facing: timed([[-11, .1, .6], [-9, .6, 1], [-6, .1, .6], [-1.6, .6, 0]]),
    wave: timed([[-11, .1, 0], [-8.6, .5, 1], [-6.9, .1, 1], [-6.4, .4, 0]]),
    headYaw: timed([[-11, .1, .25], [-8.8, .9, -.06], [-6.2, .1, -.06], [-5.8, .1, .2], [-3, 1, -.15], [-1, .6, -.1]]),
    headPitch: timed([[-11, .1, .12], [-8.8, .9, .04], [-5.8, .1, .2], [-2, 1, .28], [-.6, .5, .05]]),
    headRoll: timed([[-11, .1, -.1], [-8.5, 1, .1], [-6.4, 1, -.04], [-3.5, 1, .08], [-1.2, .6, 0]]),
    sway: still, joy: [[-7.9, -6.5], [-2.7, -1.9]].map(pair => pair.map(beatAt)), blink: [-9.4, -4.6].map(beatAt),
  },
  // The flower grows in her hand again, and she floats away into the evening.
  close: {
    hops: [], yaw: still,
    right: timed([[57, .1, WAVE], [58.1, .6, CHEEK], [59.4, .5, LOW], [60.2, .6, WIDE], [62.7, .6, WAVE]]),
    left: timed([[57, .1, REST], [58.2, .7, HOLD]]),
    parasol: timed([[57, .1, 0], [59.1, 1, 1]]),
    facing: timed([[57, .1, 1], [59.4, .5, .2], [60.2, .6, .6], [62.7, .5, 1]]),
    wave: timed([[57.3, .1, .5], [58, .6, 0], [62.9, .4, 0], [63.4, .5, 1]]),
    headYaw: timed([[57, .1, -.06], [58.3, .6, .22], [59.6, .6, 0], [63, .8, -.05]]),
    headPitch: timed([[57, .1, .02], [58.4, .6, -.22], [59.6, .6, .04]]),
    headRoll: timed([[57, .1, .1], [58.4, .7, -.06], [60.6, 1, .1], [63.4, 1, -.1], [66, 1.6, .1]]),
    sway: timed([[57.3, .1, .15], [59, .8, 0]]), joy: [[59.7, 61.4], [64.6, 68.5]].map(pair => pair.map(beatAt)), blink: [57.8, 62.2, 63.7].map(beatAt),
  },
  intro: {
    hops: hops([[7.5, 8.5, 0, 0, .3], [14, 14.9, 0, 0, .12], [15, 15.9, 0, 0, .12]]),
    // Hidden behind the leaves: ears first, then her face, then she stands up.
    sink: track([[-1, .1, 2.45], [1.4, .5, 1.38], [2.6, .1, 1.38], [3.6, .45, .6], [5.3, .5, 0]]),
    right: track([[-1, .1, REST], [5.4, .5, UP], [6.3, .45, REST], [7.3, .3, LOW], [8, .3, WIDE], [9.6, .5, WAVE], [12.6, .4, WAVE], [13.9, .3, CALL], [14.6, .25, PULL], [15, .2, CALL], [15.7, .25, PULL], [16.2, .25, CALL], [17.2, .4, REST]]),
    left: track([[-1, .1, REST], [5.4, .5, UP], [6.3, .45, REST], [7.3, .3, LOW], [8, .3, WIDE], [9.6, .5, HIP], [13.3, .1, HIP], [13.9, .3, CALL], [14.6, .25, PULL], [15, .2, CALL], [15.7, .25, PULL], [16.2, .25, CALL], [17.2, .4, REST]]),
    facing: track([[-1, .1, 0], [5.4, .5, 1], [6.3, .2, 0], [8, .3, .35], [9.6, .5, 1]]),
    wave: track([[-1, .1, 0], [9.4, .1, 0], [10, .4, 1], [12.4, .1, 1], [13, .3, 0]]),
    yaw: still, headYaw: track([[-1, .1, -.1], [1.5, .1, -.45], [2.5, .4, .45], [3.5, .3, 0], [6.3, .3, .1], [9, .5, -.08], [13.3, .2, .12], [16, .5, -.1]]),
    headPitch: track([[-1, .1, .05], [3.6, .4, -.06], [7.5, .3, .05], [8, .3, -.1], [9.5, .4, 0]]),
    headRoll: track([[-1, .1, 0], [4.6, .4, .16], [6, .4, 0], [10.5, .5, .1], [13.3, .2, -.1], [14.6, .3, .14], [15.6, .3, -.12], [16.8, .3, 0]]),
    sway: track([[-1, .1, .15], [6.5, .1, .15], [9, .5, .7], [13.3, .3, .3]]),
    joy: [[7.7, 9], [16, 17.2]], blink: [4.2, 6.9, 11, 13.6],
  },
  chorus: {
    hops: hops([[23.5, 24.5, 0, 0, .2], [27, 28, 0, -.5, .36], [29, 30, -.5, .5, .36], [31, 32, .5, 0, .26], [35.5, 36.5, 0, 0, .42]]),
    ...(() => {
      const both = [[16, .1, REST], [18, .42, UP], [22, .42, CHEEK], [23.4, .5, LOW], [24, .28, WIDE], [26.6, .7, LOW], [27.5, .3, WIDE], [28.5, .3, LOW], [29.5, .3, WIDE], [30.5, .3, LOW], [31.5, .28, WIDE]];
      // "Satu, dua, tiga" is the backing singer's: she only sways to it (user, 2027-01-01) and joins in on "yey".
      const sway = [[33, .6, CHEEK]];
      const yes = [[35.35, .24, LOW], [36, .34, HIGH], [37.1, .45, REST], [38, .42, HEART], [40, .4, GIVE], [43, .8, UP]];
      return { right: track([...both, ...sway, ...yes]), left: track([...both, ...sway, ...yes]) };
    })(),
    facing: track([[16, .1, 0], [18, .4, 1], [23.4, .5, 0], [24, .28, .35], [26.6, .6, 0], [27.5, .3, .35], [28.5, .3, 0], [29.5, .3, .35], [30.5, .3, 0], [31.5, .3, .35], [33, .5, 1], [35.35, .24, .3], [36, .34, .6], [37.1, .4, 1]]),
    yaw: still, headYaw: track([[16, .1, .12], [18, .4, 0], [26, .5, -.3], [27.9, .3, -.1], [29, .4, .3], [30.6, .5, 0], [33, .5, -.12], [34.2, .5, .12], [35.3, .4, 0]]),
    headPitch: track([[16, .1, .03], [18, .4, -.02], [22, .4, .06], [24, .3, -.08], [26, .5, .02], [35, .3, .03], [36, .25, -.12], [37.5, .5, .05], [40, .4, .09]]),
    headRoll: track([[16, .1, 0], [22, .4, .1], [24, .3, 0], [26, .5, 0], [33, .5, .12], [34.2, .5, -.12], [35.4, .4, 0], [38.3, .5, -.13], [40, .45, .12]]),
    sway: track([[16, .1, .25], [18, .5, 1], [22, .5, .6], [23.4, .3, 0], [24.9, .4, .5], [26, .4, 0], [32.8, .5, .9], [35.2, .3, 0], [37.5, .5, .7]]),
    earHeart: track([[16, .1, 0], [37.4, .2, 0], [38.2, .4, 1]]),
    joy: [[23.6, 25.1], [35.6, 36.8]], blink: [20.3, 25.2, 32.2, 34.6, 37.3], wink: [40, 41.1],
  },
  verse: {
    hops: hops([[53.5, 54.5, 0, 0, .26]]),
    right: track([[41, .1, RUN], [45.7, .1, RUN], [45.8, .05, OUT], [49.5, .1, OUT], [50, .2, CLAP], [52.6, .1, CLAP], [53.4, .35, LOW], [54, .28, WIDE], [55.7, .1, WIDE], [56.6, .42, CLAP], [58.5, .1, CLAP], [59.1, .3, REST], [60.4, .6, CHEEK], [66, .1, CHEEK]]),
    left: track([[41, .1, RUN], [45.7, .1, RUN], [45.8, .05, OUT], [49.5, .1, OUT], [50, .2, CLAP], [52.6, .1, CLAP], [53.4, .35, LOW], [54, .28, WIDE], [55.7, .1, WIDE], [56.6, .42, CLAP], [58.5, .1, CLAP], [59.1, .3, REST], [60.4, .6, CHEEK], [66, .1, CHEEK]]),
    facing: track([[41, .1, .2], [49.5, .1, .2], [50, .2, 1], [52.6, .1, 1], [53.4, .35, 0], [54, .28, .35], [56.6, .42, 1]]),
    palms: track([[41, .1, 0], [49.5, .1, 0], [50, .2, 1], [52.6, .1, 1], [53.4, .3, 0], [56.6, .42, 1], [58.5, .1, 1], [59.1, .3, 0]]),
    claps: [50, 51, 52, ...CLAPS].map(beat),
    yaw: track([[45.8, .1, -.4], [49.4, 1.75, 2 * TURN], [66, .1, 2 * TURN]]),
    headYaw: track([[41, .1, 0], [49.6, .1, 0], [51, .5, .14], [53, .5, -.1], [59.1, .3, .22], [60.5, .7, -.16], [63, .8, .1]]),
    headPitch: track([[41, .1, 0], [46, .1, -.06], [50, .2, .03], [54, .3, -.1], [56.4, .1, .05], [60, .6, 0]]),
    headRoll: track([[41, .1, 0], [49.6, .1, 0], [56.4, .1, -.06], [58, .5, .06], [59, .25, -.05], [60.4, .6, .15], [63, .8, -.13]]),
    sway: track([[41, .1, 0], [49.6, .1, 0], [50.5, .4, .7], [53, .3, 0], [55, .4, .6], [56.4, .1, .3], [59, .4, .7]]),
    joy: [[46.3, 49.2], [53.6, 55.6], [57.4, 58.5], [62.6, 65]], blink: [43.4, 50.4, 56.8, 59.6, 61.4],
  },
  outro: {
    hops: hops([[93, 93.9, 0, 0, .18]]),
    right: track([[88, .1, UP], [89.6, .1, UP], ...call(90.4), [94.3, .3, REST], [95.2, .45, WAVE]]),
    left: track([[88, .1, UP], [89.6, .1, UP], ...call(90.4), [94.3, .3, REST], [95.2, .45, HIP], [99, .6, REST]]),
    facing: track([[88, .1, 1], [94.3, .3, .3], [95.2, .4, 1]]),
    wave: track([[88, .1, 0], [94.8, .1, 0], [95.5, .3, 1], [103, .1, 1], [106, 1.4, .5]]),
    yaw: still, headYaw: track([[88, .1, .1], [92, .6, -.1], [94.6, .2, .05], [99, .8, -.06]]),
    headPitch: track([[88, .1, 0], [91, .4, .04], [95, .4, -.03], [102, 1, .02]]),
    headRoll: track([[88, .1, 0], [91, .4, .12], [93, .4, -.1], [95.4, .4, .09], [98, .7, -.1], [101, .9, .1]]),
    sway: track([[88, .1, .6], [93, .3, .3], [95.5, .5, .8], [102, .6, .8], [105, 1.4, .15]]),
    joy: [[92.8, 94.3], [98.2, 99.6], [101.5, 104]], blink: [90.3, 96.4, 100.6, 105],
  },
};
for (const part of Object.values(PARTS)) for (const name of ['sink', 'wave', 'palms', 'earHeart', 'parasol']) part[name] ??= still;

// `of` is a second of the shot that is shown. It differs from `t` only while an old shot fades out: it
// then goes on in its own part of the dance, beyond its end.
/** The part of the song and the second inside it; the second chorus is danced like the first. */
export function partAt(t, of = t) {
  const n = beatAt(of);
  if (of < CLIP.from) return [PARTS.open, t];
  if (of > CLIP.to) return [PARTS.close, t];
  if (n < 17.5) return [PARTS.intro, t];
  if (n < 41.4) return [PARTS.chorus, t];
  if (n < CHORUS_2 - .5) return [PARTS.verse, t];
  if (n < OUTRO - .5) return [PARTS.chorus, t - REPEAT * BEAT];
  return [PARTS.outro, t];
}
/** The first chorus's second for both choruses, or null outside them. */
export const chorusTime = (t, of) => { const [part, own] = partAt(t, of); return part === PARTS.chorus ? own : null; };
/** Every jump of the song, in its own seconds. */
export const HOPS = [...PARTS.intro.hops, ...PARTS.chorus.hops, ...PARTS.verse.hops, ...PARTS.chorus.hops.map(hop => ({ ...hop, a: hop.a + REPEAT * BEAT, b: hop.b + REPEAT * BEAT })), ...PARTS.outro.hops];

/** Where jumps carry her: x, height, and how far into a jump (0 on the ground). */
function travel(list, t, size) {
  let x = list[0]?.from ?? 0, y = 0, air = 0, crouch = 0;
  for (const { a, b, from, to, high } of list) {
    const u = span(t, [a, b]);
    if (u > 0 && u < 1) { y = high * size * 4 * u * (1 - u); air = Math.sin(Math.PI * u); }
    if (u > 0) x = mix(from, to, Math.min(1, u));
    crouch = Math.max(crouch, smooth((t - a + .28) / .18) * (1 - smooth((t - a + .06) / .09)) * .1, smooth((t - b) / .1) * (1 - smooth((t - b - .1) / .26)) * .1);
  }
  return { x, y, air, crouch };
}

/** How high she floats: down in the opening (slower and slower), up in the ending; 0 during the song. */
export function floatAt(t, of = t) {
  if (of < AIR.cut) return 8.6 - .5 * (t - FILM.from);
  if (t < AIR.land) return 3.5 * (1 - (t - AIR.cut) / (AIR.land - AIR.cut)) ** 1.4;
  if (t < AIR.off) return 0;
  const gone = t - AIR.off;
  return of < AIR.sky ? 1.05 * (gone - (1 - Math.exp(-1.5 * gone)) / 1.5) : 6 + .48 * (t - AIR.sky);
}
const drift = (t, of) => .26 * Math.sin(t * 1.25) * smooth(floatAt(t, of) / 2.2);

// "Lari-lari": small steps on a ring round the giant flower, two to a beat, each `STEP` long.
const RING = 1.74, STEP = .56, RUN_FROM = beat(41.4), RUN_TO = beat(45.75);
export const running = t => t >= RUN_FROM && t < RUN_TO;
function run(t) {
  const steps = (t - RUN_FROM) / BEAT * 2, a = -1.2 + steps * STEP / RING;
  return { x: Math.sin(a) * RING, z: Math.cos(a) * RING, yaw: a + Math.PI / 2, steps };
}

const within = (t, a, b, edge = .09) => smooth((t - a) / edge) * (1 - smooth((t - b + edge) / edge));
const SUNG = LINES.filter(line => !line.text.startsWith('(Prok')).flatMap(line => (line.text.startsWith('Satu') ? line.syllables.slice(-1) : line.syllables));
/** How far the mouth is open: a small opening on every sung syllable. */
const singing = t => SUNG.reduce((open, at) => Math.max(open, smooth((t - at + .05) / .07) * (1 - smooth((t - at - .09) / .14))), 0);
const clapped = (claps, t) => claps.reduce((shut, at) => Math.max(shut, smooth((t - at + .1) / .1) * (1 - smooth((t - at - .03) / .14))), 0);

/** Kimci's pose at `t`. `calm` (reduced motion) keeps the song's gestures but makes them small. */
export function poseAt(t, { calm = false, of = t } = {}) {
  const [part, own] = partAt(t, of), size = calm ? .3 : 1, go = travel(part.hops, own, size), before = travel(part.hops, own - .13, size);
  const phase = beatAt(own), amount = part.sway(own)[0] * size, swing = Math.sin(Math.PI * phase) * amount;
  const ring = running(of) ? run(t) : null;
  const bounce = .026 * (1 - Math.cos(TURN * phase)) / 2 * size * (1 - go.air) * (of < CLIP.from || of > CLIP.to ? 0 : 1);
  const right = [...part.right(own)], left = [...part.left(own)];
  const waving = part.wave(own)[0] * Math.sin(Math.PI * phase * 1.5) * (calm ? .5 : 1);
  right[0] += waving * .09;
  if (part.claps) { const shut = clapped(part.claps, own) * part.palms(own)[0]; for (const hand of [right, left]) { hand[0] = mix(hand[0], .035, shut); hand[2] += .03 * shut; } }
  if (ring) { const pump = Math.sin(Math.PI * ring.steps) * .13; right[2] += pump; left[2] -= pump; }
  const high = floatAt(t, of), falls = high - floatAt(t - .13, of), air = Math.max(go.air, smooth(high / .5));
  const landing = t < 0 ? smooth((t - AIR.land + .1) / .15) * (1 - smooth((t - AIR.land - .15) / .3)) * .1 : smooth((t - AIR.off + .4) / .3) * (1 - smooth((t - AIR.off) / .15)) * .1;
  const spin = (part.yaw(own + .02)[0] - part.yaw(own - .1)[0]) * (ring ? 0 : 1);
  const joy = Math.max(0, ...part.joy.map(([a, b]) => within(own, beat(a), beat(b))));
  const wink = part.wink ? within(own, beat(part.wink[0]), beat(part.wink[1])) : 0;
  return {
    x: ring ? ring.x : go.x + drift(t, of) * size, z: ring ? ring.z : 0, y: go.y + high - part.sink(own)[0], yaw: ring ? ring.yaw : part.yaw(own)[0] * (calm ? 0 : 1), air, parasol: part.parasol(own)[0], kick: smooth(high / .8) * size, time: t, hidden: part.sink(own)[0] > 0,
    steps: ring ? ring.steps : null, stride: STEP, dip: (go.crouch + landing) * size + bounce + (ring ? .05 + .02 * Math.cos(TURN * ring.steps) : 0),
    hips: swing * .05, lean: -swing * .07 + (go.x - before.x) * -.35 + (drift(t, of) - drift(t - .2, of)) * size * 1.2, pitch: go.crouch * size * 1.6 + (ring ? .2 : 0),
    right: [-right[0] + swing * .05, right[1], right[2]], left: [left[0] + swing * .05, left[1], left[2]],
    facing: part.facing(own)[0], palms: part.palms(own)[0],
    // While she runs she looks over to the viewer.
    headYaw: ring ? Math.max(-.75, Math.min(.75, -ring.yaw * .55)) : part.headYaw(own)[0], headPitch: part.headPitch(own)[0], headRoll: part.headRoll(own)[0] + swing * .07,
    // What hangs loose follows a moment later: sideways, and up when she comes down.
    drag: [go.x - before.x + (drift(t, of) - drift(t - .13, of)) * size + (swing * .05 - Math.sin(Math.PI * (phase - .25)) * amount * .05) * 2, go.y - before.y + falls - Math.min(.12, Math.abs(spin) * .12)],
    blow: ring ? .32 : Math.min(.3, Math.abs(spin) * .2), earHeart: part.earHeart(own)[0],
    joy, blink: Math.max(0, ...part.blink.map(n => within(own, beat(n), beat(n) + .2, .07))), wink, mouth: singing(t),
  };
}

/** The heart between her hands: it pops out, beats, and is given to the viewer on "I love you". */
export function heartAt(t, of) {
  const own = chorusTime(t, of);
  if (own === null) return { size: 0, x: 0, y: 1, z: 0 };
  const born = smooth((own - beat(37.8)) / .3), give = smooth((own - beat(40)) / 1.1);
  return { size: born * (.16 + .04 * Math.max(0, Math.cos(TURN * (own - beat(38)) / BEAT)) * (1 - give) + .07 * give), y: 1.02 + .08 * born - .12 * give, z: .52 + .9 * give, x: .34 * give };
}
/** Seconds since the petals were thrown on "yey" (negative before, and outside the choruses). */
export const petalTime = (t, of) => (chorusTime(t, of) ?? 0) - beat(36);
/** Flowers lean with the bar: one slow swing in two beats; more in the second chorus. */
export const bloomSway = (t, shift = 0) => Math.sin(Math.PI * (t - beat(18)) / (2 * BEAT) + shift) * (.045 + .05 * smooth((beatAt(t) - 64) / 3) * (1 - smooth((beatAt(t) - 89) / 3)));
/** How far the evening has come: gold turns to violet while she waves goodbye. */
export const dusk = t => smooth((beatAt(t) - 90) / 11);
