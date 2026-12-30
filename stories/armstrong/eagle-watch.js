import { createFilm, timeMap } from '../../core/story-watch.js';
import { EAGLE } from './eagle.js';
import { eagleAt } from './eagle-scene.js';

export const EAGLE_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2],[20,3.5],[30,5],[40,7],[50,9],[60,10],[70,12.9]];
const storyTime = timeMap(pace);
export const EAGLE_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createEagleFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,2,0], angle: .5, distance: 16, height: 2.4 },
    { at: 10, look: [0,2,0], angle: .3, distance: 13, height: 1.6 },
    { at: 20, look: [0,2,0], angle: -.05, distance: 10, height: 1 },
    { at: 30, look: [0,2,0], angle: -.1, distance: 10.4, height: 1.6 },
    { at: 40, look: [0,2,0], angle: .35, distance: 13, height: 3.4 },
    { at: 50, look: [0,2,0], angle: .2, distance: 11, height: 1.6 },
    { at: 60, look: [0,2,0], angle: .1, distance: 11.6, height: .6 },
  ];
  const film = createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) {
      const time = storyTime(t), at = eagleAt(time);
      for (const shot of film.shots) {
        shot.look[0] = at.x; shot.look[1] = at.y + EAGLE.floor + .4; shot.look[2] = at.z;
      }
      render(time, cue => passed(EAGLE_TIME(cue)));
    } });
  return film;
}
