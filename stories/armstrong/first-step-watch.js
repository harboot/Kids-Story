import { createFilm, timeMap } from '../../core/story-watch.js';
import { stepAt } from './first-step-scene.js';

export const FIRST_STEP_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,1.6],[20,3.1],[30,5],[39,5.8],[40,6.8],[50,9],[60,10.2],[70,13.5]];
const storyTime = timeMap(pace);
export const FIRST_STEP_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createFirstStepFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,1,0], angle: .5, distance: 10, height: 1 },
    { at: 10, look: [0,1,0], angle: .55, distance: 7, height: .8 },
    { at: 20, look: [0,1,0], angle: .9, distance: 6.4, height: 1 },
    { at: 30, look: [0,1,0], angle: .7, distance: 6, height: .9 },
    { at: 40, look: [0,1,0], angle: .25, distance: 5, height: 1.8 },
    { at: 50, look: [0,1,0], angle: .1, distance: 6.4, height: 1.4 },
    { at: 60, look: [0,1,0], angle: 0, distance: 7.4, height: 1.2 },
  ];
  const film = createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) {
      const time = storyTime(t), at = stepAt(time);
      for (const shot of film.shots) {
        shot.look[0] = at.x; shot.look[1] = at.y + 1.2; shot.look[2] = at.z;
      }
      render(time, cue => passed(FIRST_STEP_TIME(cue)));
    } });
  return film;
}
