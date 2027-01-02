import { createFilm } from '../../core/story-watch.js';
export const TREE_PLAY_FILM=Object.freeze({end:70});
export function createTreePlayFilm({resetPose,render}){
  const shots=[
    {at:0,look:[-.6,1.95,.15],angle:.06,distance:8.0,height:2.0},
    {at:10,look:[-1.35,1.25,1.65],angle:-.22,distance:4.8,height:.65},
    {at:20,look:[-2.75,2.45,-1.0],angle:.46,distance:4.9,height:.55},
    {at:30,look:[-1.8,3.9,-1.2],angle:.21,distance:4.6,height:.65},
    {at:40,look:[0,3.92,-1.2],angle:0,distance:6.2,height:.55},
    {at:50,look:[2.3,2.08,-.43],angle:-.25,distance:6.25,height:.82},
    {at:60,look:[.8,1.28,1.25],angle:.03,distance:6.1,height:1.0},
  ];
  return createFilm({duration:TREE_PLAY_FILM.end,shots,captionTimes:shots.map(s=>s.at),drift:.12,start:resetPose,reset:resetPose,act:render});
}
