import { createFilm, timeMap } from '../../core/story-watch.js';
import { CAPE } from './cape.js';
import { LAUNCH_INTRO, rocketHeight } from './launch-scene.js';

export const LAUNCH_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,2.2],[20,3.6],[30,4.8],[35,6.6],[40,7],[50,9],[60,11.8],[70,13.7]];
const storyTime = timeMap(pace);
export const LAUNCH_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createLaunchFilm({ resetPose, render }) {
  const key = (at, i) => ({ ...LAUNCH_INTRO.keys[i], at });
  const shots = [
    key(0,0), key(10,1), key(20,2),
    key(30,4), key(40,4), key(50,5), key(60,7),
  ];
  const film = createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .06, start: resetPose,
    act(t, passed) {
      const time = storyTime(t), [x,z] = CAPE.pad, eye = [18,3.6,-31];
      const d = [x-eye[0], 9 + rocketHeight(time) - eye[1], z-eye[2]], k = 7 / Math.hypot(...d);
      for (const shot of film.shots.slice(3,6)) {
        shot.look = eye.map((v, i) => v + d[i] * k);
        shot.angle = Math.atan2(-d[0], -d[2]);
        shot.distance = Math.hypot(d[0], d[2]) * k;
        shot.height = -d[1] * k;
      }
      render(time, cue => passed(LAUNCH_TIME(cue)));
    } });
  return film;
}
