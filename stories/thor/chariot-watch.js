import { createFilm, timeMap } from '../../core/story-watch.js';

export const CHARIOT_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,0.7],[20,2.9],[30,4],[40,6.9],[42.5,9.4],[50,9.8],[60,11.7],[70,13.2]];
const storyTime = timeMap(pace);
export const CHARIOT_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createChariotFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-3.4,2.1,-1.4], angle: 0.1, distance: 7, height: 1 },
    { at: 10, look: [-0.7,1.5,0.35], angle: 0.35, distance: 6, height: 1.2 },
    { at: 20, look: [0.3,1.4,1], angle: 0.1, distance: 5.3, height: 1 },
    { at: 30, look: [0,1.6,0.8], angle: -0.05, distance: 4.6, height: 0.8 },
    { at: 40, look: [0.2,2.4,0.9], angle: 0.15, distance: 5.6, height: 0.8 },
    { at: 50, look: [0,1.6,0.8], angle: 0.2, distance: 4.8, height: 0.8 },
    { at: 60, look: [0,1.55,0.8], angle: 0.15, distance: 4.7, height: 0.9 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .14, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CHARIOT_TIME(cue))); } });
}
