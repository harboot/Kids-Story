import {createFilm, between} from '../../core/story-watch.js';

// Facts: https://www.nhm.ac.uk/discover/dino-directory/stegosaurus.html
// Habitat: https://www.nps.gov/dino/learn/nature/morrisonformationutah.htm
// The moving animal is a reconstruction; individual colours and social behaviour are unknown.
const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
export function createStegosaurusFilm({start,animal,ground}){
  const shots=[
    {at:0,look:[0,2,0],angle:1.1,distance:9,height:3},
    {at:10,look:[0,2,0],angle:1.25,distance:9,height:3},
    {at:20,look:[0,1.4,0.2],angle:1.2,distance:8,height:2},
    {at:30,look:[0,1.1,2],angle:0.65,distance:7,height:1.7},
    {at:40,look:[0,2,0],angle:-0.9,distance:10,height:3},
    {at:50,look:[0,2.5,-0.5],angle:1.1,distance:8,height:2.2},
    {at:60,look:[0,1.9,-2.3],angle:-1,distance:7.5,height:2},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start,
    act(t){
      // Move forward over dry ground, stop by vegetation, then browse and rest.
      const travel=1.4*smooth((t-20)/10),walk=between(t,20,31,2);
      animal.object.position.set(0,ground(0,travel),travel);
      animal.setBehavior({walk,eat:between(t,32,43,2),drink:0,rest:between(t,53,62,2),
        social:0,weather:0,stride:travel*4.6,look:1});
    }
  });
}
