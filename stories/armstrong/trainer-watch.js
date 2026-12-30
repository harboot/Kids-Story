import { createFilm, timeMap } from '../../core/story-watch.js';
import { trainerAt, neilAt } from './trainer-scene.js';

export const TRAINER_FILM = Object.freeze({ end: 70 });
const pace = [[0,0],[10,.8],[20,2.5],[30,3.4],[38,4.65],[39,5.5],[40,5.8],[50,8],[60,10.5],[70,13.85]];
const storyTime = timeMap(pace);
export const TRAINER_TIME = timeMap(pace.map(([film, story]) => [story, film]));

export function createTrainerFilm({ resetPose, render }) {
  const shots = [
    { at: 0, look: [0,2.6,-10.8], angle: .2, distance: 8.6, height: .6 },
    ...[10,20,30].map(at => ({ at, look: [0,3,-11], angle: .1, distance: 10, height: -.5 })),
    ...[40,50].map(at => ({ at, look: [0,5,-9], angle: .2, distance: 10, height: -1 })),
    { at: 60, look: [-1,1.6,-3], angle: .16, distance: 7.4, height: .9 },
  ];
  const film = createFilm({ duration: 70, shots, captionTimes: shots.map(shot => shot.at), drift: .08, start: resetPose,
    act(t, passed) {
      const time = storyTime(t), machine = trainerAt(time), neil = neilAt(time);
      for (const shot of film.shots.slice(1,4)) { shot.look[0] = machine.x; shot.look[1] = machine.y + 2; shot.look[2] = machine.z; }
      for (const shot of film.shots.slice(4,6)) { shot.look[0] = neil.x; shot.look[1] = neil.y + 2.5; shot.look[2] = neil.z; }
      render(time, cue => passed(TRAINER_TIME(cue)));
    } });
  return film;
}
