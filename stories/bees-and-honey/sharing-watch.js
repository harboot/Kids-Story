import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,3.2],[20,4.9],[30,6.4],[40,7.9],[50,9.5],[60,11.7],[70,13.9]];
const storyTime = timeMap(pace);
export const SHARING_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createSharingFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [1.6,5.2,-3], angle: -0.2, distance: 6.8, height: 0.3 },
    { at: 10, look: [0.2,2.7,0], angle: 0.1, distance: 5.6, height: 0.9 },
    { at: 20, look: [0.6,2.5,0.3], angle: 0.1, distance: 4.9, height: 0.9 },
    { at: 30, look: [1.4,2.1,-1.4], angle: -0.35, distance: 5.9, height: 1.7 },
    { at: 40, look: [1.4,2.1,-1.4], angle: -0.35, distance: 5.9, height: 1.7 },
    { at: 50, look: [-0.6,2.5,-3], angle: 0.1, distance: 6.6, height: 1.4 },
    { at: 60, look: [0,2.4,-0.2], angle: 0.13, distance: 5.4, height: 0.8 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(SHARING_TIME(cue))); } });
}
