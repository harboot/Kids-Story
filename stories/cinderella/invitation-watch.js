// The film of scene 2 (docs/WATCH.md): the messenger and his trumpet, the letter for the
// stepmother, Cinderella's wish and the answer, and a bow from the palace horse.
// invitation-scene.js acts in these same seconds.
import { createFilm } from '../../core/story-watch.js';

/** When each line and its shot starts (seconds). */
export const INVITATION_FILM = Object.freeze({ sweep: 0, ride: 6, fanfare: 13.5, family: 19, read: 26, letter: 32, wish: 39.5, ask: 46, no: 52, sad: 59, hope: 66, end: 75 });
const F = INVITATION_FILM;
/** What happens when. */
export const INVITATION_STEPS = Object.freeze({
  sweep: [-1, F.ride + 1.6], ride: [F.ride - .4, F.fanfare - .6], fanfare: [F.fanfare + .6, F.fanfare + 4.6], door: F.family, enter: [F.family + .3, F.family + 6],
  show: [F.read + .7, F.letter + 1.4], give: [F.letter + 1.2, F.letter + 2.3], joy: [F.letter + 2.6, F.wish - .3], near: [F.ask + .3, F.ask + 2], plead: [F.ask + 2, F.no + .6], no: [F.no + .8, F.no + 5.2],
  droop: [F.no + 3.2, F.hope + .4], back: [F.sad + 1.2, F.sad + 3.6], bow: [F.hope + 1.2, F.hope + 5.6], curtsy: [F.hope + 4.2, F.hope + 7.2], settle: F.end,
});

export function createInvitationFilm({ resetPose, render }) {
  const shots = [
    { at: F.sweep, look: [0, 1.25, .3], angle: .5, distance: 4.3, height: .9 },
    { at: F.ride, look: [5.2, 1.45, .6], angle: -.5, distance: 6.6, height: .9 },
    { at: F.fanfare, look: [2.55, 2, -.5], angle: -.25, distance: 4.4, height: .5 },
    { at: F.family, look: [-1.7, 1.3, -3.6], angle: -.25, distance: 6.2, height: 1.1 },
    { at: F.read, look: [1.2, 1.7, -.4], angle: -.1, distance: 5.6, height: .8 },
    { at: F.letter, look: [-1.9, 1.35, -.8], angle: .3, distance: 5, height: .8 },
    { at: F.wish, look: [-.05, 1.55, .4], angle: -.35, distance: 3.3, height: .35 },
    { at: F.ask, look: [-1.55, 1.35, .2], angle: -.38, distance: 4, height: .7 },
    { at: F.no, look: [-1.6, 1.45, .1], angle: -.1, distance: 3.7, height: .5 },
    { at: F.sad, look: [-.45, 1.15, .6], angle: .15, distance: 3.6, height: .6 },
    { at: F.hope, look: [1.35, 1.3, .1], angle: -.05, distance: 4.7, height: .7 },
  ];
  return createFilm({ duration: F.end, shots, captionTimes: Object.values(F).slice(0, -1), drift: .18, start: resetPose, act: render });
}
