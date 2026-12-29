import { createFilm, timeMap } from '../../core/story-watch.js';

export const FESTIVAL_FILM=Object.freeze({end:70});
const pace=[[0,0],[10,2],[20,4.8],[30,6.9],[40,9.5],[45,13.8]];
const storyTime=timeMap(pace);
export const FESTIVAL_TIME=timeMap(pace.map(([film,story])=>[story,film]));

export function createFestivalFilm({resetPose,render}){
  const shots=[
    {at:0,look:[0,2.6,-6],angle:0.36,distance:17,height:6.6},
    {at:10,look:[-0.6,2.6,-3],angle:0.12,distance:12.6,height:2.8},
    {at:20,look:[0,2.1,-0.6],angle:-0.1,distance:9,height:1.3},
    {at:30,look:[0.2,4.8,-4],angle:0.05,distance:13.4,height:0.5},
    {at:40,look:[0,5,-4],angle:-0.08,distance:13.8,height:0.5},
    {at:50,look:[1.4,4.6,-4.2],angle:-0.06,distance:13.6,height:1},
    {at:60,look:[6.4,8.2,-7],angle:-0.34,distance:21.5,height:1},
  ];
  return createFilm({duration:70,shots,captionTimes:shots.map(shot=>shot.at),drift:.14,start:resetPose,
    act(t,passed){
      if(t<45)render(storyTime(t),cue=>passed(FESTIVAL_TIME(cue)),'opening');
      else if(t<53)render((t-45)*5.8/8,cue=>passed(45+cue*8/5.8),'call');
      else render((t-53)*8.6/17,cue=>passed(53+cue*17/8.6),'sunrise');
    }});
}
