import { createFilm, timeMap } from '../../core/story-watch.js';

export const QUESTION_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.3],[20,2.8],[30,4.6],[40,6],[50,8.4],[60,10.4],[70,13.8]];
const storyTime = timeMap(pace);
export const QUESTION_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createQuestionFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1.6,1.4,0.4], angle: -0.18, distance: 6, height: 1.4 },
    { at: 10, look: [0.2,1.5,-0.3], angle: 0.02, distance: 5.4, height: 1.2 },
    { at: 20, look: [0.2,1.5,-0.3], angle: 0.02, distance: 5.4, height: 1.2 },
    { at: 30, look: [0,3.4,-0.9], angle: 0.08, distance: 6.2, height: 0.2 },
    { at: 40, look: [-0.4,1.3,-0.6], angle: 0.25, distance: 4.4, height: 1.4 },
    { at: 50, look: [-2.5,1.5,-1.8], angle: 0.34, distance: 4.4, height: 1.2 },
    { at: 60, look: [0,1.4,-0.5], angle: 0.04, distance: 5.6, height: 1.3 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(QUESTION_TIME(cue))); } });
}
