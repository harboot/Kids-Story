import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,1.8],[12.6,4.4],[20,5],[30,6.8],[40,7.8],[50,10],[60,11.2],[70,13.4]];
const storyTime = timeMap(pace);
export const BLOOD_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createBloodFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [-5,2.8,0], angle: 1.85, distance: 7, height: 1.2 },
    { at: 10, look: [-4,2.6,0], angle: 1.7, distance: 6.6, height: 1.2 },
    { at: 20, look: [0,1.6,0], angle: 0.9, distance: 5.6, height: 1.6 },
    { at: 30, look: [0,1.6,-1], angle: 0.35, distance: 5.9, height: 2 },
    { at: 40, look: [0,1.6,-1], angle: 0.35, distance: 5.9, height: 2 },
    { at: 50, look: [0,1.6,-1], angle: -0.4, distance: 5.9, height: 2.2 },
    { at: 60, look: [0,1.6,0], angle: 0.06, distance: 4.8, height: 1 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(BLOOD_TIME(cue))); } });
}
