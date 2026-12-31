import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/ankylosaurus.html
// Habitat: https://pubs.usgs.gov/bul/1917t/report.pdf
// Colour and social behaviour are reconstructions, not established facts.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createAnkylosaurusFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,1.3,0],angle:0.9,distance:8.5,height:2.5},
    {at:10,look:[0,1.25,0],angle:1.1,distance:8.5,height:2.5},
    {at:20,look:[0,1.5,-0.3],angle:0.9,distance:7,height:2.5},
    {at:30,look:[0,1.1,2],angle:0.6,distance:6.8,height:1.8},
    {at:40,look:[0,1.3,0.5],angle:1.05,distance:8.5,height:2.2},
    {at:50,look:[0,1.3,-2.4],angle:-1,distance:7.5,height:2},
    {at:60,look:[0,1.3,0.7],angle:-0.8,distance:9,height:3},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      const travel=1.0*smooth((t-40)/10),walk=between(t,40,51,2),yaw=.05;
      const x=Math.sin(yaw)*travel,z=Math.cos(yaw)*travel;
      animal.object.position.set(x,ground(x,z),z);
      animal.setBehavior({walk,eat:between(t,30,39,2),drink:0,rest:between(t,60,69,2),
        display:0,tail:between(t,51,60,2),
        social:0,weather:0,stride:travel*4.6,look:1});
    }
  });
}
