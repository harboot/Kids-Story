import { between, createFilm } from '../../core/story-watch.js';
import { smooth } from '../../core/story-timeline.js';

export const DINNER_FILM = { welcome:0, invitation:10, soup:20, bread:30, music:40, dance:50, friends:60, end:70 };

export function createCottageDinnerFilm({ hero, pose, food, instruments, cottage, sound, reset }) {
  const F = DINNER_FILM;
  const shots = [
    { at:F.welcome, look:[-.72,1,1.35], angle:.11, distance:5.55, height:1.45 },
    { at:F.invitation, look:[1.13,1.03,.01], angle:-.19, distance:4.7, height:1.41 },
    { at:F.soup, look:[2.45,.94,-.38], angle:-.26, distance:4.22, height:1.95 },
    { at:F.bread, look:[1.52,1.01,.12], angle:.19, distance:4.9, height:1.68 },
    { at:F.music, look:[-2.61,.81,2.18], angle:-.13, distance:5.15, height:1.44 },
    { at:F.dance, look:[-1.21,1,1.94], angle:.13, distance:4.98, height:1.14 },
    { at:F.friends, look:[.9,1,.75], angle:.02, distance:9.35, height:3.85 },
  ];
  return createFilm({ duration:F.end, shots, drift:.17, captionTimes:shots.map(s=>s.at),
    start() {
      reset();
      // Keep the front cutaway clear of the door on the portrait camera path.
      cottage.entrance.object.visible=false;
    },
    reset,
    act(t, passed) {
      const step = (a,b) => smooth((t-a)/(b-a));
      const hold = (a,b) => between(t,a,b,1.4);
      const join = step(46,51);
      pose.sit = step(14,17);
      pose.feast = hold(18,39)+.35*hold(40,64);
      pose.dance = hold(40,68)*(.88+.12*Math.cos(t*1.7));
      pose.waves = Array.from({length:7},(_,i)=>
        .74*hold(1+i*.51,6+i*.51)+.48*hold(10+i*.26,14+i*.26)+.6*hold(62+i*.45,67+i*.42));
      Object.assign(hero.travel, {
        weight:1, x:.26-.48*join, z:.67+1.14*join,
        yaw:-1.06+2.14*step(8,12)-1.5*step(38,42)+.59*step(50,53),
        walk:hold(46,51), wave:hold(4,9)+hold(64,69),
        bow:hold(11,15)+hold(31,36)+hold(60,64), relief:hold(6,20)+hold(54,68),
        dance:hold(51,60),
      });
      if (passed(2)||passed(12)||passed(63)) sound('hello');
      if (passed(20)||passed(25)||passed(32)) food.onTap();
      if (passed(36)) cottage.dining.onTap();
      if (passed(40.5)||passed(45)||passed(52)||passed(57)) instruments.onTap();
    },
  });
}
