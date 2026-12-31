import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[10,1.4],[20,2.3],[30,3.4],[40,5.8],[50,8],[60,10],[70,13.5]];
const storyTime=timeMap(pace);
export const SAVING_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createSavingFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,1.6,-.6],angle:.08,distance:13.2,height:5.1},
    {at:10,look:[0,2.0,-2.4],angle:.04,distance:9.8,height:3.5},
    {at:20,look:[-3.6,1.65,.5],angle:-.10,distance:7.7,height:2.9},
    {at:30,look:[1.5,1.65,-1.7],angle:.06,distance:8.1,height:3.3},
    {at:40,look:[3.25,1.65,.65],angle:.10,distance:7.2,height:2.7},
    {at:50,look:[-1.65,1.55,1.65],angle:-.15,distance:7.5,height:2.9},
    {at:60,look:[0,1.35,-.1],angle:0,distance:10.5,height:3.35},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(SAVING_TIME(cue)));}});
}
