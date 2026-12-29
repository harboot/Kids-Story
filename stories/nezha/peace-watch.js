import { createFilm, timeMap } from '../../core/story-watch.js';

export const PEACE_FILM=Object.freeze({end:70});
const pace=[[0,0],[10,0.75],[20,3.15],[30,4.35],[40,7.1],[50,8.9],[60,10.6],[70,14]];
const storyTime=timeMap(pace);
export const PEACE_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createPeaceFilm({resetPose,render}){
  const shots=[
    {at:0,look:[1,2.6,-3.5],angle:-0.34,distance:16.5,height:4.6},
    {at:10,look:[0.6,2.5,-2],angle:-0.18,distance:12,height:1.9},
    {at:20,look:[1,3,-3.4],angle:-0.06,distance:12.8,height:1},
    {at:30,look:[0.2,2.2,-0.2],angle:0.14,distance:8.4,height:1.4},
    {at:40,look:[0.2,2.5,-1],angle:0.05,distance:12.2,height:2.6},
    {at:50,look:[0.5,2.7,-1.8],angle:-0.12,distance:12.6,height:1.8},
    {at:60,look:[0.5,2.7,-1.8],angle:0.1,distance:12,height:1.8},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){render(storyTime(t),cue=>passed(PEACE_TIME(cue)));}});
}
