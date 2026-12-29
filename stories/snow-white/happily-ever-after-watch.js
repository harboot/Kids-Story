import { smooth } from '../../core/story-timeline.js';
import { createFilm, between, timeMap } from '../../core/story-watch.js';

export const CELEBRATION_FILM = { garden:0, spell:10, wake:20, thanks:30, steps:40, dance:50, finale:60, end:70 };
// The rise and steps retain the garden's original movement path.
const storyTime = timeMap([
  [0,0],[10,.45],[18,1.5],[20,2.4],[21,2.8],[25,5.1],
  [30,5.2],[36,5.5],[40,5.5],[44,7.8],[50,8.1],[60,10],[70,13.5],
]);

export function createHappilyEverAfterFilm({ pose, garden, sound, reset }) {
  const F = CELEBRATION_FILM;
  const shots = [
    { at:F.garden, look:[0,1.12,-1.31], angle:.06, distance:7.26, height:3.9 },
    { at:F.spell, look:[-.43,.84,-2.08], angle:-.09, distance:4.07, height:1.84 },
    { at:F.wake, look:[.23,1.17,-1.84], angle:.21, distance:4.7, height:1.61 },
    { at:F.thanks, look:[.12,1.1,-1.25], angle:-.18, distance:6.71, height:2.55 },
    { at:F.steps, look:[.34,1.08,-.85], angle:.31, distance:5.15, height:2.42 },
    { at:F.dance, look:[.09,1.06,.15], angle:-.17, distance:5.52, height:2.23 },
    { at:F.finale, look:[0,1.02,.05], angle:-.11, distance:8.21, height:5.95 },
  ];
  return createFilm({ duration:F.end, shots, drift:.19, captionTimes:shots.map(s=>s.at),
    start:reset, reset,
    act(t, passed) {
      const hold = (a,b) => between(t,a,b,1.35);
      Object.assign(pose, {
        story:storyTime(t), turn:smooth((t-36)/4),
        magic:between(t,2,23,3)*(.73+.22*Math.sin(t*1.6)),
        joy:between(t,45,70,2)*(.88+.12*Math.sin(t*1.8)),
        wave:hold(34,39)+hold(61,65),
        bow:hold(30,34),
        heart:.68*hold(2,8)+.78*hold(12,19)+.65*hold(21,26)+.43*hold(33,38),
        princeBow:.57*hold(6,10)+.68*hold(25,30),
        walk:between(t,40,44,.85),
        greetings:Array.from({length:7},(_,i)=>.67*hold(26+i,31+i)+.48*hold(58+i,62+i)),
      });
      if (passed(4)||passed(14)) sound('reveal');
      if (passed(21)||passed(31)) sound('relief');
      if (passed(27)||passed(45)) sound('hello');
      if (passed(51)||passed(60)||passed(66)) garden.drum.onTap();
    },
  });
}
