import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.3],[14,3.6],[20,4],[30,5.5],[40,7],[50,9],[60,10.6],[70,14]];
const storyTime = timeMap(pace);
export const KOMODO_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createKomodoFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-5.4, 1.8, -1.7], angle: .3, distance: 9, height: 2.8 },
    { at: 10, look: [-2.8, 1.5, -1.8], angle: .14, distance: 9.6, height: 2.6 },
    { at: 20, look: [7, .4, -3], angle: -.06, distance: 8, height: 3.4 },
    { at: 30, look: [6.4, 1, -3.4], angle: -.3, distance: 10, height: 2.4 },
    { at: 40, look: [5.7, .9, -2.8], angle: -.6, distance: 7.6, height: 1.8 },
    { at: 50, look: [5, 1.2, -3.8], angle: -1, distance: 9, height: 2 },
    { at: 60, look: [3.5, 1.2, -4], angle: -1.167, distance: 6.9, height: .5 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(KOMODO_TIME(cue))); } });
}
