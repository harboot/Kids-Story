import { createFilm, timeMap } from '../../core/story-watch.js';

export const TRAINING_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.3],[20,2.9],[30,4.4],[34,5],[37.7,8.7],[40,9.3],[50,10.1],[60,11.8],[70,13.4]];
const storyTime = timeMap(pace);
export const TRAINING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTrainingFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1.8,-4], angle: 0.45, distance: 6, height: 1.2 },
    { at: 10, look: [0,1.6,-2], angle: 0.35, distance: 4.5, height: 1 },
    { at: 20, look: [0,1.5,0.8], angle: 0.3, distance: 4.2, height: 1 },
    { at: 30, look: [0,1.55,0.7], angle: 0.65, distance: 5, height: 1.2 },
    { at: 40, look: [0,1.5,-3], angle: 0.2, distance: 8, height: 2 },
    { at: 50, look: [0,1.9,0.8], angle: -0.15, distance: 4.5, height: 1 },
    { at: 60, look: [0,1.5,0.8], angle: 0.1, distance: 5.3, height: 1.2 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(TRAINING_TIME(cue))); } });
}
