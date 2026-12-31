import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/parasaurolophus.html
// Habitat: https://pmc.ncbi.nlm.nih.gov/articles/PMC4141157/
// Exact colours, calls and social behaviour are not established by fossils.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createParasaurolophusFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,2.1,0],angle:0.9,distance:9,height:2.8},
    {at:10,look:[0,2,0],angle:1.1,distance:9,height:2.8},
    {at:20,look:[0,3.2,1.9],angle:0.65,distance:6,height:1.7},
    {at:30,look:[0,1.9,2.5],angle:0.6,distance:7,height:2.2},
    {at:40,look:[0,2,0.5],angle:1.05,distance:9,height:2.4},
    {at:50,look:[0,2,0.6],angle:-0.9,distance:10,height:3},
    {at:60,look:[0,3.2,2.2],angle:-0.55,distance:6.5,height:1.7},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      const travel=1.0*smooth((t-40)/10),walk=between(t,40,51,2),yaw=.05;
      const x=Math.sin(yaw)*travel,z=Math.cos(yaw)*travel;
      animal.object.position.set(x,ground(x,z),z);
      animal.setBehavior({walk,eat:between(t,30,39,2),drink:0,rest:between(t,58,68,2),
        showCrest:between(t,21,29,2)+between(t,60,69,2),scan:0,
        social:0,weather:0,stride:travel*4.6,look:1});
    }
  });
}
