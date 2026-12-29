import { createFilm, timeMap } from '../../core/story-watch.js';

export const PROPOSAL_FILM = Object.freeze({ end: 70 });
const pace = [[0, 0], [10, .95], [20, 2.68], [30, 3.62], [40, 5.6], [50, 6.95], [60, 8.4], [70, 10.6]];
const storyTime = timeMap(pace);
export const PROPOSAL_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createProposalFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1.37, 1.32, -.23], angle: -.06, distance: 5.65, height: 1.15 },
    { at: 10, look: [.23, 1.31, -.53], angle: .1, distance: 4.25, height: 1.09 },
    { at: 20, look: [.38, 1.41, -.55], angle: -.28, distance: 3.8, height: .96 },
    { at: 30, look: [.05, 1.42, -.51], angle: -.12, distance: 3.8, height: 1.02 },
    { at: 40, look: [-.65, 1.43, -.46], angle: .48, distance: 3.46, height: 1.02 },
    { at: 50, look: [-1.21, 1.42, .04], angle: .39, distance: 4.45, height: 1.06 },
    { at: 60, look: [-1.75, 1.33, 1.11], angle: .17, distance: 4.15, height: 1.06 },
  ];
  return createFilm({
    duration: PROPOSAL_FILM.end, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(PROPOSAL_TIME(cue))); },
  });
}
