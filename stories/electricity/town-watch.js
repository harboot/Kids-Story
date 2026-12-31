import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[10,1.75],[20,2.65],[30,3.6],[40,5.5],[50,7.2],[60,8.2],[70,13.5]];
const storyTime=timeMap(pace);
export const TOWN_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createTownFilm({resetPose,render}){
  const shots=[
    {at:0,look:[.0,2.3,-3.2],angle:-.20,distance:23,height:13.5},
    {at:10,look:[-3.1,1.95,-.15],angle:-.22,distance:11.7,height:4.7},
    {at:20,look:[-3.1,1.95,-.15],angle:-.22,distance:11.7,height:4.7},
    {at:30,look:[-7.0,2.25,2.9],angle:-.05,distance:9.7,height:4.0},
    {at:40,look:[5.5,2.0,-3.0],angle:.18,distance:10.8,height:5.2},
    {at:50,look:[.3,1.7,1.6],angle:-.1,distance:9.3,height:3.6},
    {at:60,look:[0,1.8,1.25],angle:-.34,distance:11.7,height:4.5},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(TOWN_TIME(cue)));}});
}
