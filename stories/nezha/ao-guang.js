import { addGroup } from '../../core/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { smooth } from '../../core/story-timeline.js';
import { glide } from './ao-bing.js';
import { createDragon,createDragonTrack } from './dragon.js';

export const KING_FLIGHT=13;
/** Ao Guang, the Dragon King (scenes 7 and 9): a flying dragon with the `ao-guang` preset. */
export const createDragonKing=(THREE,parent,kit,options)=>createFlyingDragon(THREE,parent,kit,{id:'dragon-king',name:'Ao Guang',kind:'ao-guang',duration:KING_FLIGHT,drift:.45,reach:2.7,...options});

/**
 * A Dragon Engine dragon with a mind of its own, always in dragon form.
 * He hovers at `home` (an index of the closed `loop`) and flies one round with `fly()`.
 * `motion` holds what the scene asks of his head ({ mouth, nod, look }, eased here);
 * `lead({ track, distance, swim })` hands his flight to an opening, `lead(null)` back.
 * `duration` is the time of one round, `drift` how far he floats to and fro at rest, `reach` his tap radius.
 */
export function createFlyingDragon(THREE,parent,kit,{id,name,kind,loop,home,duration,drift,reach,dragon:look={}}){
  const object=addGroup(THREE,parent,name),track=createDragonTrack(THREE,loop.map(p=>[...p]),{closed:true}),rest=track.distanceOf(home);
  const dragon=createDragon(THREE,object,kit,{kind,track,...look}),brow=dragon.object.getObjectByName('Dragon head pose');
  const hit=createHitBox(THREE,object,{radius:reach,name:name+' hit area'}),motion={mouth:0,nod:0,look:0},eased={mouth:0,nod:0,look:0};
  let time=0,flight=-1,stage=null;
  function update(dt){
    time+=dt;let swim=.12;
    if(stage){dragon.setTrack(stage.track,stage.distance);swim=stage.swim;}
    else{
      if(flight>=0){flight+=dt/duration;if(flight>=1)flight=-1;else swim=.12+.88*smooth(flight/.12)*(1-smooth((flight-.86)/.14));}
      dragon.setTrack(track,rest+(flight>=0?track.length*glide(flight):0)+drift*Math.sin(time*.55));
    }
    for(const key of Object.keys(eased))eased[key]+=(motion[key]-eased[key])*Math.min(1,dt*2.6);
    Object.assign(dragon.motion,{swim,...eased});dragon.update(dt);hit.position.copy(dragon.spine[0]);
  }
  return {id,object,dragon,hit,track,rest,motion,
    get flying(){return flight>=0;},
    fly(){if(flight<0)flight=0;},
    lead(value){if(stage&&!value)time=0;stage=value;},
    /** World points of his mouth and of the pearl on his brow. */
    mouthAt:out=>brow.localToWorld(out.set(0,-.12,1.75)),pearlAt:out=>brow.localToWorld(out.set(0,.75,.45)),
    update,reset(){time=0;flight=-1;stage=null;for(const key of Object.keys(motion))motion[key]=eased[key]=0;dragon.setTrack(track,rest);dragon.reset();update(0);}};
}
