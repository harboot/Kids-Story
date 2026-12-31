import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[10,1.8],[20,2.2],[30,3.6],[40,4.2],[50,6.5],[60,8],[70,13.4]];
const storyTime=timeMap(pace);
export const WIND_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createWindFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,13,-2],angle:1.92,distance:22,height:8.5},
    {at:10,look:[4.60,20.65,-3.6],angle:1.86,distance:8.3,height:2.9},
    {at:20,look:[0,18.0,-.5],angle:1.76,distance:10,height:4.2},
    {at:30,look:[0,18.0,-.5],angle:1.76,distance:10,height:4.2},
    {at:40,look:[0,17.95,-1.65],angle:1.86,distance:7.5,height:3.1},
    {at:50,look:[4.60,20.65,-3.6],angle:2.0,distance:6.8,height:2.6},
    {at:60,look:[4.60,20.65,-3.6],angle:1.90,distance:5.9,height:2.15},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(WIND_TIME(cue)));}});
}
