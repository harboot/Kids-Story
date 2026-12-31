import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.2],[11,2.1],[20,2.6],[30,3.9],[40,5.2],[50,6.8],[60,8.4],[65,10.6],[70,13.95]];
const storyTime = timeMap(pace);
export const TIDY_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTidyFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-0.8,0.8,0.5], angle: 0.1, distance: 6.6, height: 2 },
    { at: 10, look: [-0.3,1,0.4], angle: -0.05, distance: 5.2, height: 1.2 },
    { at: 20, look: [0.3,1.2,-0.5], angle: 0, distance: 8, height: 2 },
    { at: 30, look: [0.3,1.2,-0.5], angle: 0, distance: 8, height: 2 },
    { at: 40, look: [1,1,-1.2], angle: -0.1, distance: 7.2, height: 1.8 },
    { at: 50, look: [1,1,-1.2], angle: -0.1, distance: 7.2, height: 1.8 },
    { at: 60, look: [-1.2,0.6,0], angle: 0.15, distance: 7.2, height: 2.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(TIDY_TIME(cue))); } });
}
