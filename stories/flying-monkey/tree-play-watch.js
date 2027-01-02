import { part } from './director.js';
import { TREES } from './grove.js';

// Where Miko goes: his own spot, the foot of each trunk, the branches, and the way back.
export const HOME = [-1.45, 0, 1.55];
const [a, b] = TREES, LEFT = [a.x, 0, -1.28], RIGHT = [b.x, 0, -1.28], A = [a.branchX, a.branchY, a.branchZ], B = [b.branchX, b.branchY, b.branchZ], A0 = [a.x, a.branchY, -1.28], B0 = [b.x, b.branchY, -1.28];
/** Up the left tree, over to the right one and down again, starting at `t` from wherever he is; 9.4 seconds. */
export const CLIMB = Object.freeze({ leap: 4.9, down: 6.9, end: 12.4 });
export const climbPart = figure => part(figure).walk(0, 1.5, LEFT).climb(1.5, 3.5, A0, Math.PI).walk(3.5, 4.3, A).leap(CLIMB.leap, 5.95, B, .8).walk(6.15, 6.9, B0).climb(6.9, 8.6, RIGHT, Math.PI).walk(8.7, 11.4, HOME).face(11.5, .12);

export const TREE_PLAY_FILM = Object.freeze({ end: 70, climb: 21, leap: 42.6, down: 52 });
export const TREE_PLAY_SHOTS = [
  { at: 0, look: [-.3, 1.5, 1.2], angle: .1, distance: 7.2, height: 1.9 },
  { at: 10, look: [-.35, 1.25, 2.1], angle: -.15, distance: 5.9, height: .8 },
  { at: 20, look: [-2.55, 2.5, -1.1], angle: .5, distance: 6, height: .5 },
  { at: 30, look: [-1.7, 3.95, -1.2], angle: .2, distance: 4.3, height: .5 },
  { at: 40, look: [0, 3.9, -1.2], angle: 0, distance: 6.2, height: .55 },
  { at: 50, look: [2.3, 2.2, -.5], angle: -.3, distance: 6.2, height: .7 },
  { at: 60, look: [.3, 1.2, 2.3], angle: .05, distance: 5.4, height: 1 },
];
export function treePlayFilm({ miko, lulu, koko }) {
  return [
    // They chase one another over the clearing, then play; up he goes; they look on and cheer.
    [miko, part(miko).put(0, [-4.6, 0, 3], 1.4).walk(.4, 4.4, [.6, 0, 2]).walk(4.6, 8.6, [-1, 0, 1.2]).put(10, [-.9, 0, 2], .35).on('joy', 11, 15).face(15.5, .9).on('hug', 16, 19)
      .put(20, [-2.1, 0, -.1], 3.4).walk(20.4, 21.2, LEFT).climb(21.4, 28.6, A0, Math.PI).put(30, A0, Math.PI).walk(30.5, 32.4, [-2.1, A[1], -1.24]).face(32.6, .6).on('flap', 32.8, 35.2, .55).on('wave', 35.5, 38.4)
      .put(40, A, 1.1).on('look', 40.4, 42, .4).leap(42.6, 43.7, B, .85).on('joy', 44.3, 48).put(50, B, Math.PI / 2).walk(50.3, 51.5, B0).climb(52, 57.6, RIGHT, Math.PI).put(60, [.15, 0, 1.55], .05).on('joy', 60.6, 66).on('wave', 66.5, 69.6)],
    [lulu, part(lulu).put(0, [-6.6, 0, 3.6], 1.4).walk(.7, 5.4, [-.9, 0, 2.9]).walk(5.8, 8.8, [-2.6, 0, 2]).put(10, [-2.1, 0, 2.3], .6).on('joy', 12, 16).face(17, 1.2).put(20, [-4.3, 0, .6], 2.6).on('look', 20.5, 29).on('wave', 24, 28).put(30, lulu.home && [-3.6, 0, 2.65], 2.6).put(50, [1.1, 0, .6], 2).on('look', 50, 57).on('joy', 57, 59.4).put(60, [-1.4, 0, 2.2], .5).on('joy', 62, 68)],
    [koko, part(koko).put(0, [2.4, 0, 2], -.6).on('wave', 1, 5).walk(5.6, 8.6, [1.5, 0, 2.6]).put(10, [1.3, 0, 2.3], -.5).on('joy', 11.6, 16.4).put(20, [3, 0, 2.4], -1).on('sit', 20, 40).put(40, [3, 0, 2.4], -2.4).put(50, [4.4, 0, .5], -2.6).on('look', 50, 57).on('joy', 56, 59.4).put(60, [1.7, 0, 2.2], -.45).on('hold', 60.6, 64).on('joy', 64.6, 69)],
  ];
}
export const TREE_PLAY_CUES = [[1, 'chatter'], [11, 'chatter'], [21.4, 'climb'], [24, 'climb'], [35.5, 'chatter'], [42.6, 'leap'], [44.4, 'cheer'], [52, 'climb'], [61, 'cheer'], [64, 'fruit']];
