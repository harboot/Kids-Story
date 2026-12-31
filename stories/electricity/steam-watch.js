import {createFilm,timeMap} from '../../core/story-watch.js';

const pace=[[0,0],[10,1.3],[20,2.3],[30,3.1],[40,4.7],[50,6.3],[60,7.5],[70,13.4]];
const storyTime=timeMap(pace);
export const STEAM_TIME=timeMap(pace.map(([film,story])=>[story,film]));
export function createSteamFilm({resetPose,render}){
  const shots=[
    {at:0,look:[-0.8,5,-6.8],angle:-.35,distance:33.3,height:16.65},
    {at:10,look:[-8.4,4.7,0],angle:-.35,distance:16.46,height:7.77},
    {at:20,look:[-4.4,5.6,0],angle:-.2,distance:15.73,height:6.66},
    {at:30,look:[-4.4,5.6,0],angle:-.2,distance:15.73,height:6.66},
    {at:40,look:[3.2,4.2,0],angle:-.15,distance:16.65,height:7.4},
    {at:50,look:[-0.2,3.3,-2.6],angle:.35,distance:21.28,height:10.55},
    {at:60,look:[-0.5,3.8,0.7],angle:-.423,distance:17.58,height:6.86},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.06,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(STEAM_TIME(cue)));}});
}
