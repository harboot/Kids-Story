import { createFilm, between } from '../../core/story-watch.js';
import { smooth } from '../../core/story-timeline.js';

export const COTTAGE_FILM = { dusk:0, door:10, enter:20, chairs:30, beds:40, sweep:50, rest:60, end:70 };

export function createLittleCottageFilm({ hero, cottage, bird, rabbit, sound, pose, reset }) {
  const F = COTTAGE_FILM;
  const shots = [
    { at:F.dusk, look:[0,1.65,4.7], angle:-.23, distance:8.1, height:2.4 },
    { at:F.door, look:[-.22,1.14,4.16], angle:-.65, distance:4.4, height:1.16 },
    { at:F.enter, look:[-.25,1.12,1.1], angle:-.4, distance:5.7, height:1.27 },
    { at:F.chairs, look:[2.04,.87,.05], angle:.17, distance:5.95, height:2.37 },
    { at:F.beds, look:[-2.12,.87,-1.53], angle:-.02, distance:6.85, height:3.68 },
    { at:F.sweep, look:[.13,.99,-.28], angle:-.27, distance:4.35, height:1.26 },
    { at:F.rest, look:[-.19,1.39,-.66], angle:-.38, distance:3.51, height:.74 },
  ];
  return createFilm({ duration:F.end, shots, drift:.18, captionTimes:shots.map(s=>s.at),
    start:reset, reset,
    act(t, passed) {
      const step = (a,b) => smooth((t-a)/(b-a));
      const hold = (a,b) => between(t,a,b,1.45);
      const approach = step(1,9), threshold = step(16,20), inside = step(20,27);
      pose.open = step(12,14.5);
      pose.sweep = hold(49,60);
      pose.rest = hold(62,68);
      Object.assign(hero.travel, {
        weight:1, x:-.65+.55*approach, z:8.5-3.25*approach-2.7*threshold-3.2*inside,
        yaw:2.97+.17*approach-1.91*step(26,30)-2.42*step(38,42)+1.29*step(46,50),
        walk:hold(1,9)+between(t,16,27,.9), fear:hold(.3,7),
        wave:.55*hold(10,14), bow:hold(14,17)+hold(32,37)+hold(42,46)+.55*hold(60,64),
        relief:hold(23,30)+hold(59,69),
      });
      if (passed(5)) rabbit.onTap();
      if (passed(8)) bird.onTap();
      if (passed(12)) sound('door');
      if (passed(32)||passed(36)) cottage.dining.onTap();
      if (passed(41)) cottage.beds[3].onTap();
      if (passed(43)) cottage.beds[6].onTap();
      if (passed(45)) cottage.beds[4].onTap();
      if (passed(50)||passed(54)||passed(57)) sound('sweep');
      if (passed(62)) sound('relief');
    },
  });
}
