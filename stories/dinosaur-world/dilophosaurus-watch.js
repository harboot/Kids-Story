import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/dilophosaurus.html
// Habitat: https://doi.org/10.1017/jpa.2020.14
// Exact colours, calls and social behaviour are not established by fossils.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createDilophosaurusFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,1.8,0],angle:0.9,distance:8,height:2.4},
    {at:10,look:[0,1.7,0],angle:1.1,distance:8,height:2.4},
    {at:20,look:[0,2.9,1.5],angle:0.55,distance:6,height:1.5},
    {at:30,look:[0,1.8,0.5],angle:1,distance:8,height:2.2},
    {at:40,look:[0,2.2,1.6],angle:-0.65,distance:6.5,height:1.7},
    {at:50,look:[0,1.8,0.6],angle:-0.9,distance:9,height:3},
    {at:60,look:[0,2.9,1.7],angle:-0.55,distance:6,height:1.5},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      const travel=1.2*smooth((t-30)/10),walk=between(t,30,41,2),yaw=.05;
      const x=Math.sin(yaw)*travel,z=Math.cos(yaw)*travel;
      animal.object.position.set(x,ground(x,z),z);
      animal.setBehavior({walk,eat:0,drink:0,rest:between(t,58,68,2),
        showCrest:0,scan:between(t,40,50,2),
        social:0,weather:0,stride:travel*4.6,look:1});
    }
  });
}
