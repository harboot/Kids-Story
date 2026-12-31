import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[10,.8],[20,2.6],[30,5],[40,7.4],[50,8.7],[60,10],[70,14]];
const storyTime=timeMap(pace);
export const HOUSE_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createHouseFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,1.4,0],angle:-2.4,distance:14,height:11.5},
    {at:10,look:[0,1.4,0],angle:-2.4,distance:14,height:11.5},
    {at:20,look:[-4.65,1.2,-4.25],angle:3.141592653589793,distance:6,height:4.8},
    {at:30,look:[-4.35,1.2,4.65],angle:-1.5707963267948966,distance:6,height:4.8},
    {at:40,look:[5,1.35,3.45],angle:0,distance:5.9,height:4.55},
    {at:50,look:[5,1.35,3.45],angle:0,distance:5.9,height:4.55},
    {at:60,look:[4.35,1.25,-4.65],angle:1.5707963267948966,distance:6,height:4.8},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(HOUSE_TIME(cue)));}});
}
