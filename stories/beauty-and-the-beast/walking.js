import {smooth} from '../../core/story-timeline.js';

export const walkAmount=speed=>Math.min(1,Math.max(0,speed)/.88);

const turn=(from,to,u)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*smooth(u);

// Turn before each translation and plant both feet before the next gesture.
export function walkPath(path,t,strideSpeed=.88){
  const next=path.findIndex(([at])=>at>t);
  const i=next<0?path.length-1:Math.max(1,next);
  const [start,x,z,yaw]=path[i-1],[end,toX,toZ,toYaw]=path[i];
  const duration=end-start,elapsed=Math.max(0,Math.min(duration,t-start));
  const dx=toX-x,dz=toZ-z,distance=Math.hypot(dx,dz);
  if(distance<.002){
    return {x,z,yaw:yaw+(toYaw-yaw)*smooth(elapsed/duration),walk:0};
  }
  const heading=Math.atan2(dx,dz);
  const lead=Math.min(.86,duration*.22);
  const moving=duration-2*lead;
  const u=Math.max(0,Math.min(1,(elapsed-lead)/moving));
  const k=smooth(u);
  const look=elapsed<lead?turn(yaw,heading,elapsed/lead):
    elapsed>duration-lead?turn(heading,toYaw,(elapsed-duration+lead)/lead):heading;
  const speed=distance*6*u*(1-u)/moving;
  return {x:x+dx*k,z:z+dz*k,yaw:look,walk:walkAmount(speed*.88/strideSpeed)};
}
