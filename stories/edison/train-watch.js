import { createFilm, timeMap } from '../../core/story-watch.js';

export const TRAIN_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1],[20,3],[30,4.8],[40,5.3],[50,7.8],[60,9.2],[70,12.5]];
const storyTime = timeMap(pace);
export const TRAIN_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTrainFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-1.4,1.4,-.3], angle: .15, distance: 5.4, height: 1 },
    { at: 10, look: [-2.1,1.3,-.5], angle: .22, distance: 4.4, height: 1.1 },
    { at: 20, look: [-2.1,1.3,-.5], angle: .15, distance: 4.4, height: 1.1 },
    { at: 30, look: [-1.6,1.5,-.4], angle: .08, distance: 4.3, height: 1 },
    { at: 40, look: [.1,1.4,.3], angle: .05, distance: 5, height: 1.1 },
    { at: 50, look: [1.4,1.4,0], angle: -.14, distance: 4.5, height: 1.1 },
    { at: 60, look: [0,1.4,.4], angle: .05, distance: 5.6, height: 1.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .1, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(TRAIN_TIME(cue))); } });
}
