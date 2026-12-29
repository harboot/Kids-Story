import { createFilm, timeMap } from '../../core/story-watch.js';

export const INVITATION_FILM = Object.freeze({ end: 70 });
const pace = [[0,0], [10,2.5], [20,4.65], [30,6.08], [30.6,6.56], [31.7,7.1], [40,8.35], [50,9.95], [60,11.38], [70,13.8]];
const storyTime = timeMap(pace);
export const INVITATION_STEPS = timeMap(pace.map(([film, story]) => [story, film]));

export function createInvitationFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [10.35, 1.62, 2.37], angle: -0.95, distance: 7.25, height: 1.39 },
    { at: 10, look: [3.32, 1.92, -0.19], angle: 0.38, distance: 5.2, height: 1.04 },
    { at: 20, look: [-1.41, 1.43, -3.97], angle: -0.11, distance: 5.8, height: 1.22 },
    { at: 30, look: [0.44, 1.61, -0.37], angle: 0.09, distance: 6.75, height: 1.15 },
    { at: 40, look: [-1.5, 1.32, 0.18], angle: 0.12, distance: 4.38, height: 0.98 },
    { at: 50, look: [-1.53, 1.41, 0.15], angle: 0.17, distance: 4.31, height: 0.92 },
    { at: 60, look: [-0.42, 1.37, 0.65], angle: 0.2, distance: 3.95, height: 0.98 },
  ];
  return createFilm({
    duration: INVITATION_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(INVITATION_STEPS(cue))); },
  });
}
