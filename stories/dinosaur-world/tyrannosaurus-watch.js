import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html
// Habitat: https://pmc.ncbi.nlm.nih.gov/articles/PMC3049066/
// Exact colours and social behaviour are unknown; hunting and scavenging are inferred from fossils.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createTyrannosaurusFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,2.7,0],angle:1,distance:13,height:3},
    {at:10,look:[0,2.7,0],angle:1.15,distance:13,height:3},
    {at:20,look:[0,3.4,2.1],angle:0.6,distance:8,height:1.8},
    {at:30,look:[0,2.3,2.9],angle:0.65,distance:9,height:2.2},
    {at:40,look:[0,2.7,0.7],angle:1.05,distance:13,height:3},
    {at:50,look:[0,2.7,0.5],angle:-0.9,distance:15,height:4},
    {at:60,look:[0,3.3,2],angle:-0.55,distance:9,height:2},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      const travel=1.2*smooth((t-40)/10),walk=between(t,40,51,2),yaw=.12;
      const x=travel?Math.sin(yaw)*travel:0,z=travel?Math.cos(yaw)*travel:0;
      animal.object.position.set(x,ground(x,z),z);
      animal.setBehavior({walk,eat:between(t,30,39,2),drink:0,rest:between(t,58,68,2),
        social:0,weather:0,stride:travel*2.6,look:1});
    }
  });
}
