import { createFilm, timeMap } from '../../core/story-watch.js';

export const SEA_FILM=Object.freeze({end:70});
const pace=[[0,0],[10,1.2],[20,3.7],[30,5.1],[40,7.6],[50,8.8],[60,11.8],[70,13.4]];
const storyTime=timeMap(pace);
export const SEA_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createSeaFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,1.2,0.6],angle:0.1,distance:5.8,height:2},
    {at:10,look:[0,1.1,0],angle:-0.15,distance:5.9,height:2},
    {at:20,look:[0,0.8,-1],angle:0.12,distance:6.5,height:2.8},
    {at:30,look:[0,0.5,-3],angle:0.1,distance:7,height:3.7},
    {at:40,look:[0.1,0.4,-4],angle:-0.1,distance:7,height:4.3},
    {at:50,look:[0,0.7,-2],angle:0.15,distance:6.5,height:3.2},
    {at:60,look:[0,1.2,0.5],angle:-0.12,distance:5.8,height:2},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(SEA_TIME(cue)));}});
}
