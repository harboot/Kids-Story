import { createFilm } from '../../core/story-watch.js';

const CUT = { door: 0, shake: 8.5, woman: 16, hen: 25, tryEgg: 34, cat: 42.5, tryPurr: 51, window: 59, leave: 69 };
export const COTTAGE_FILM = Object.freeze({ ...CUT, cuts: Object.freeze(Object.values(CUT).slice(1)), end: 81 });
const F = COTTAGE_FILM;
export const COTTAGE_STEPS = Object.freeze({
  come: [.3, 3.4], peep: [3.6, 5.6], enter: [6.1, 9.6], shake: [10.4, 12.4], around: [13, 15.4],
  beckon: [17, 22.6], toWoman: [18.6, 21.4],
  henAsk: [25.6, 29], egg: 30.2, brood: [34.5, 37.3], under: [38.2, 40], no: [40.9, 41.9],
  arch: [43.2, 47.2], purr: [46, 50.2], purrTry: [51.6, 53.6], quack: [54.1, 54.7], shy: [55.6, 58.4],
  toSill: [59.2, 60.5], hop: [60.6, 61.4], dream: [63, 70], leave: [69.2, 72.4], goodbye: [73.2, 75.8], out: [76.6, 78.4], settle: F.end,
});

export function createCottageFilm({ setTime, resetPose, sound, cuckoo }) {
  const S = COTTAGE_STEPS;
  const shots = [
    { at: F.door, look: [-5.6, .85, 1.45], angle: 1.35, distance: 3.3, height: 1 },
    { at: F.shake, look: [-3.1, .68, 1.05], angle: .9, distance: 3, height: .95 },
    { at: F.woman, look: [-1.85, .95, -1.6], angle: 1.2, distance: 3.2, height: .75 },
    { at: F.hen, look: [2.65, .8, 1.85], angle: -2.6, distance: 3, height: .85 },
    { at: F.tryEgg, look: [1.95, .62, 1.5], angle: -2.9, distance: 2.5, height: .8 },
    { at: F.cat, look: [.14, .7, -1.76], angle: -.35, distance: 3.3, height: .8 },
    { at: F.tryPurr, look: [.55, .66, -1.45], angle: .08, distance: 2.7, height: .8 },
    { at: F.window, look: [3.4, 1.3, -4.2], angle: -.72, distance: 2.9, height: .6 },
    { at: F.leave, look: [-2.75, .92, -.55], angle: 1.05, distance: 4.4, height: .95 },
  ];
  return createFilm({
    duration: F.end, shots, captionTimes: shots.map(shot => shot.at), drift: .12, start: resetPose,
    act(t, passed) {
      setTime(t);
      if (passed(4)) sound('cheep');
      if (passed(S.shake[0] + .2)) sound('splash');
      if (passed(13.2)) sound('crackle');
      if (passed(S.beckon[0] + .3)) sound('hello');
      if (passed(S.henAsk[0] + .2)) sound('cluck');
      if (passed(S.egg)) sound('pop');
      if (passed(S.under[1] - .4)) sound('stumble');
      if (passed(S.arch[0] + .3) || passed(S.purr[0] + .6)) sound('purr');
      if (passed(S.quack[0])) sound('quack');
      if (passed(S.shy[0])) sound('giggle');
      if (passed(S.dream[0])) sound('longing');
      if (passed(S.goodbye[0] - .9)) sound('hello');
      if (passed(78.6)) { cuckoo(); sound('cuckoo'); }
    },
  });
}
