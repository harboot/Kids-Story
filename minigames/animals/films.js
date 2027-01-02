// Camera poses and the three short films of the game, as data (shared/cinema.js plays them).
import { clamp, ease, HALF, span } from '../shared/cinema.js';
import { ANIMALS, FLY, FOODS, LEAVE } from './game.js';

/** Where the four foods stand: on a low bench in front of the animal. */
export const BENCH = Object.freeze({ y: .34, z: 4.6, step: 1.75 });
export const trayX = i => (i - (FOODS.length - 1) / 2) * BENCH.step;

/** target, downward pitch, sideways turn and distance. Wide and tall screens both fit. */
export function poses(aspect) {
  const fit = half => half / (HALF * aspect), tall = clamp((1.6 - aspect) / .7), up = clamp((1 - aspect) / .5);
  return {
    play: { x: 0, y: 1.85 - 1.05 * tall + 2.9 * up, z: 0, pitch: .25, yaw: 0, far: Math.max(18 + 3.5 * tall, 4.5 + fit(3.62)) },
    wide: { x: -1, y: 3 + up, z: -3, pitch: .17, yaw: .3, far: Math.max(30, fit(8)) },
    show: { x: 0, y: 1.9 + .8 * up, z: 1, pitch: .24, yaw: .1, far: Math.max(17.5, 3.6 + fit(3.9)) },
    won: { x: 0, y: 2.1, z: -.6, pitch: .2, yaw: -.08, far: Math.max(18.5, 2 + fit(5.95)) },
    lost: { x: 0, y: 1.6, z: 0, pitch: .24, yaw: .08, far: Math.max(17, 2 + fit(5.3)) },
  };
}

// The moments of the films, shared with the poses in scene.js.
export const ASK = 2.4, TAP = 4.6, MUNCH = 1.9, DONE = TAP + MUNCH, GATHER = 1.5, BASKET = 2.1;
export const FILMS = Object.freeze({
  intro: {
    length: 10.4,
    camera: [[0, 'wide'], [.5, 'wide'], [2.3, 'show'], [DONE, 'show'], [DONE + 1.9, 'play']],
    captions: [[.2, 'animals.intro.hungry'], [2.7, 'animals.intro.tap'], [TAP + .2, 'animals.intro.yum'], [DONE + .7, 'minigame.collect']],
    cues: [[ASK, 'rabbit'], [TAP, 'toss'], [TAP + FLY, 'yum1'], [DONE, 'hop']],
  },
  won: {
    length: 7,
    camera: [[0, 'from'], [1.6, 'won']],
    captions: [[.2, 'animals.won.full'], [3.2, 'animals.won.dance']],
    cues: [[0, 'cheer'], [GATHER + .3, 'cow'], [GATHER + 1, 'sheep'], [3.6, 'sparkle'], [4.4, 'duck'], [5.2, 'chicken']],
  },
  lost: {
    length: 7.2,
    camera: [[0, 'from'], [.3, 'from'], [1.9, 'lost']],
    captions: [[.1, 'animals.lost.hungry'], [BASKET, 'animals.lost.share']],
    cues: [[.1, 'ohno'], [BASKET, 'sparkle'], [3, 'yum1'], [3.9, 'yum2'], [4.8, 'yum3']],
  },
  back: { length: .9, camera: [[0, 'from'], [.9, 'play']], captions: [], cues: [] },
});

const visitor = (id, kind) => Object.freeze({ id, kind, food: ANIMALS[kind], hint: true });
const DEMO_LINE = Object.freeze([visitor(-5, 'rabbit'), visitor(-4, 'cow'), visitor(-3, 'chicken'), visitor(-2, 'cat'), visitor(-1, 'rabbit')]);
/** The food the opening shows. */
export const DEMO = DEMO_LINE[0].food;
/** What the scene shows at time t of the opening, in the shape of the game's own state. */
export function demoAt(t) {
  const state = (from, phase, clock, length, food = null, gone = null) => ({ line: DEMO_LINE.slice(from, from + 4), phase, clock, length, food, gone });
  if (t < ASK) return state(0, 'come', clamp(t - 1, 0, ASK - 1), ASK - 1);
  if (t < TAP) return state(0, 'ask', t - ASK, Infinity);
  if (t < DONE) return state(0, 'eat', t - TAP, MUNCH, DEMO);
  const since = t - DONE;
  return state(1, since < 1 ? 'come' : 'ask', since < 1 ? since : since - 1, since < 1 ? 1 : Infinity, null, since < LEAVE ? { visitor: DEMO_LINE[0], time: since } : null);
}
/** The pointing hand of the opening: how far it is pressed down (0 to 1). */
export const handAt = t => ({ visible: t >= 3.1 && t < TAP + .6, press: ease(span(t, TAP - .3, TAP)) * (1 - ease(span(t, TAP + .15, TAP + .45))) });
