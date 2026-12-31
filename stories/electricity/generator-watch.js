import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[10,1.8],[20,2.4],[30,4],[40,5],[50,6.4],[60,8],[70,13.3]];
const storyTime=timeMap(pace);
export const GENERATOR_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createGeneratorFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,4.4,-3],angle:-.65,distance:30.53,height:14.06},
    {at:10,look:[0,5,-4.3],angle:-1.46,distance:17.95,height:6.1},
    {at:20,look:[0,5.16,-1],angle:-.27,distance:13.69,height:4.44},
    {at:30,look:[0,5.16,-1],angle:-.27,distance:13.69,height:4.44},
    {at:40,look:[4.6,4.2,0.2],angle:.15,distance:16.84,height:5.0},
    {at:50,look:[0.4,3.6,3.4],angle:-.38,distance:17.39,height:6.29},
    {at:60,look:[1.4,4.3,0.5],angle:-.462,distance:16.03,height:4.97},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(GENERATOR_TIME(cue)));}});
}
