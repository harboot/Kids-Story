import { between,createFilm } from '../../core/story-watch.js';
import {walkPath,walkAmount} from './walking.js';
import { smooth,span } from '../../core/story-timeline.js';

export const VILLAGE_FILM=Object.freeze({morning:0,books:10,reading:20,market:30,greeting:40,father:50,goodbye:60,end:70});
const F=VILLAGE_FILM;
const route=[
  [0,.1,2.7,3.0],[7,-.4,.3,-.3],[10,-.4,.3,-1.8],
  [18,-2.15,-.8,-.6],[20,-2.15,-.8,-.15],[30,-2.15,-.8,1.3],
  [38,.45,.45,.3],[40,.45,.45,1.95],[47,2.1,-.9,.3],
  [50,2.1,-.9,-.28],[55,.33,.38,.45],[70,.33,.38,.25],
];
const turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
const facing=(from,to)=>Math.atan2(to.x-from.x,to.z-from.z);
export function createVillageFilm({belle,father,bookseller,baker,florist,walker,village,sound,layout:L}){
  const shots=[
    {at:F.morning,look:[-.10,1.18,1.15],angle:.20,distance:6.0,height:2.1},
    {at:F.books,look:[-1.2,1.17,-.35],angle:.2,distance:5.6,height:1.65},
    {at:F.reading,look:[-2.4,1.18,-1.05],angle:.30,distance:4.35,height:1.40},
    {at:F.market,look:[-.8,1.18,0],angle:.15,distance:6.0,height:1.9},
    {at:F.greeting,look:[2.2,1.14,-1.6],angle:.45,distance:5.3,height:1.5},
    {at:F.father,look:[1.10,1.18,.2],angle:.12,distance:5.25,height:1.45},
    {at:F.goodbye,look:[.92,1.16,-.15],angle:.23,distance:5.4,height:1.5},
  ];
  const actors=[belle,father,bookseller,baker,florist,walker];
  function act(t,passed){
    const p=walkPath(route,t),read=between(t,20.4,29,.9);
    const leaving=smooth(span(t,[62.5,70]));
    const fatherSpot=L.father;
    const fatherPosition={x:fatherSpot.x+.65*leaving,z:fatherSpot.z-2.65*leaving};
    const greeting=between(t,39,49,.95);
    const farewell=smooth((t-53)/2);
    const yaw=turn(turn(p.yaw,facing(p,L.baker),greeting),facing(p,fatherPosition),farewell);
    Object.assign(belle.travel,{weight:1,...p,yaw,read,wave:Math.max(between(t,40,48.4,.8)*.6,between(t,61,69,1)*.9),bow:.5*between(t,27.5,29.4,.8),talk:between(t,56,59,.8)});
    const fatherGreeting=smooth((t-52)/1.7);
    const departure=smooth((t-62)/2);
    Object.assign(father.travel,{weight:1,...fatherPosition,
      yaw:turn(turn(fatherSpot.yaw,facing(fatherPosition,p),fatherGreeting),2.90,departure),walk:walkAmount(Math.hypot(.65,2.65)*6*span(t,[62.5,70])*Math.max(0,1-span(t,[62.5,70]))/7.5),
      talk:between(t,55,60,.9),wave:between(t,59.9,63.0,1)});
    for(const [actor,spot,when] of [[bookseller,L.bookseller,23],[baker,L.baker,44],[florist,L.florist,34]])Object.assign(actor.travel,{weight:1,...spot,wave:between(t,when,when+3.8,.8)*.75,talk:between(t,when+.8,when+3.4,.75)});
    Object.assign(walker.travel,{weight:1,...L.walker,walk:0,wave:0});
    if(passed(21.2))sound('book');
    if(passed(34.1))florist.onTap();
    if(passed(44.2))baker.onTap();
    if(passed(55.5))sound('father');
    if(passed(62))sound('hello');
  }
  return createFilm({duration:F.end,shots,captionTimes:[F.morning,F.books,F.reading,F.market,F.greeting,F.father,F.goodbye],drift:.19,act,start(){actors.forEach(a=>a.reset());},reset(){actors.forEach(a=>a.reset());}});
}
