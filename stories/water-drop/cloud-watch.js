import { createFilm, timeMap } from '../../core/story-watch.js';

const pace = [[0,0],[10,2],[20,3.2],[30,4],[40,6],[50,7.6],[60,10.6],[70,13.9]];
const storyTime = timeMap(pace);
export const CLOUD_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createCloudFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1.6,0], angle: .3, distance: 6, height: 1.6 },
    { at: 10, look: [0,1.35,0], angle: -.05, distance: 4, height: 1 },
    { at: 20, look: [-.1,1.35,0], angle: .15, distance: 4.4, height: 1 },
    { at: 30, look: [-.9,1.4,.1], angle: .3, distance: 5.4, height: 1.1 },
    { at: 40, look: [-.2,1.3,0], angle: -.35, distance: 8, height: 2.6 },
    { at: 50, look: [0,.8,0], angle: .3, distance: 9.4, height: 3.8 },
    { at: 60, look: [0,1.3,0], angle: .05, distance: 6, height: 1.4 },
  ];
  return createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) { render(storyTime(t), cue => passed(CLOUD_TIME(cue))); } });
}
