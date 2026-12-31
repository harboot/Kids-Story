import { createStoryScene,toTapTarget } from '../../core/story-scene.js';
import { setupSceneLighting } from '../../core/scene-lighting.js';
import { createActionClock,createStoryTap,hold,smooth,span } from '../../core/story-timeline.js';
import { mergeColoredParts } from '../../core/merge-parts.js';
import { FAR } from '../../core/outside.js';
import { createKit } from './props.js';
import { createNightCity,nightCityGround } from './night-city.js';
import { createCityPedestrians } from './city-pedestrians.js';
import { createNiko,createLumi } from './characters.js';
import { createCityFilm } from './city-night-watch.js';
import { createStorySound } from './audio.js';
import { metadata } from './metadata.js';
import { MUSIC } from './music.js';

export const CITY_POSE=Object.freeze({position:[0,4.45,10.8],target:[0,2.05,-.3],framing:{far:FAR},lookUpLimit:76});
export const CITY_STEPS=Object.freeze({outage:6.0,flashlights:7.2,settle:13.6});
const S=CITY_STEPS;
const key=(t,look,angle,distance,height)=>({t,look,angle,distance,height});
export const CITY_INTRO=Object.freeze({duration:S.settle,absolute:true,keys:[
  key(0,[0,4.4,-4.0],.08,14.9,5.4),
  key(2.7,[-.2,2.2,.5],.1,9.7,3.0),
  key(4.8,[0,3.4,-2.5],.10,11.8,3.9),
  key(6.9,[0,2.3,.65],-.10,9.7,3.0),
  key(9.4,[.2,1.45,1.2],-.12,8.0,2.45),
  key(12.2,[0,2.05,-.3],0,11.1,2.4),
]});
export const CITY_CINEMATIC=Object.freeze({duration:9.0,absolute:true,fromPose:true,keys:[
  key(1.6,[0,3.3,-2.5],.08,10.8,3.7),
  key(3.7,[0,3.4,-2.5],.08,10.9,3.4),
  key(6.4,[0,1.65,1.2],-.12,8.1,2.6),
  key(8.0,[0,2.05,-.3],0,11.1,2.4),
]});
// Tiny independent bioluminescent insects, not part of the mains power circuit.
function createFireflies(THREE,scene){
  const count=24,mesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.075,0),new THREE.MeshBasicMaterial({color:0xffee88}),count);
  mesh.name='Flying fireflies';mesh.frustumCulled=false;mesh.raycast=()=>{};scene.add(mesh);
  const dummy=new THREE.Object3D();
  return (time,power)=>{
    for(let i=0;i<count;i++){
      const side=i%2?1:-1,phase=i*2.39996;
      dummy.position.set(side*(3.2+(i%5)*.87)+Math.sin(time*.51+phase)*.86,
        .65+(i%6)*.36+Math.sin(time*.84+phase)*.34,
        -.8+(i%7)*1.15+Math.cos(time*.43+phase)*.8);
      const blink=.25+.75*Math.pow(.5+.5*Math.sin(time*2.2+phase),2);
      dummy.scale.setScalar(blink*(1-.35*power));dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
}
function reaction(){let age=4,amount=0;return {trigger(){age=0;},update(dt){age+=dt;const goal=hold(age,[0,1.65],.7);amount+=Math.max(-dt*2.8,Math.min(dt*2.8,goal-amount));return amount;},reset(){age=4;amount=0;}};}
export function createCityNightScene({THREE,scene,audio,signal,reducedMotion=()=>false}){
  const template=createStoryScene({...metadata.scenes[0],...CITY_POSE,orbitGround:nightCityGround,renderScene:scene});
  const kit=createKit(THREE,scene),{hemisphere,sun}=setupSceneLighting(THREE,scene,{sky:0x1c2944,fog:[40,110],fogColor:0x27364e,
    hemisphere:[0xb5caff,0x59677d,1.3],sun:{color:0xa6bbeb,intensity:.65,position:[-10,13,5]}});
  const city=createNightCity(THREE,scene,kit,{signal}),pedestrians=createCityPedestrians(THREE,scene,kit),fireflies=createFireflies(THREE,scene);
  const niko=createNiko(THREE,scene,{x:-.9,z:1.7}),lumi=createLumi(THREE,scene,kit,{x:1.1,z:1.7});
  const sound=createStorySound(audio),react=Object.fromEntries([...city.targets.map(t=>t.id),'niko','lumi'].map(id=>[id,reaction()]));
  const tap=id=>()=>{react[id].trigger();sound(id==='niko'?'hello':id==='lumi'?'robot':id==='city-billboard'?'tv':'lamp');};
  let storyTime=0,passed=()=>false;
  const film=createCityFilm({resetPose,render(t,cues){storyTime=t;passed=cues;}}),action=createActionClock(CITY_CINEMATIC.duration);
  const story=createStoryTap({plan:CITY_CINEMATIC,ready:()=>!film.playing&&!action.active,playing:()=>action.active,start:()=>action.start(),react:tap('niko')});
  let time=0;
  function update(dt){
    time+=dt;const t=storyTime,n=action.update(dt);let power=0,look=0,hello=0,walk=0,blackout=1,elapsed=S.settle;
    const opening=!!film.playing;
    if(opening){
      power=1-smooth(span(t,[S.outage,S.outage+.8]));
      blackout=smooth(span(t,[S.flashlights,S.flashlights+.9]));elapsed=t;
      const progress=smooth(span(t,[.15,3.0]));walk=hold(t,[.05,2.35],.65);
      niko.object.position.x=-.9-2.9*(1-progress);lumi.object.position.x=1.1-2.9*(1-progress);
      niko.object.position.z=lumi.object.position.z=1.7-.75*(1-progress);
      niko.object.rotation.y=lumi.object.rotation.y=1.12*(1-smooth(span(t,[2.1,3.1])));
      look=hold(t,[6.4,12.0],.7);hello=hold(t,[10.1,12.3],.7);
      if(passed(S.outage))sound('outage');
      if(passed(S.flashlights))sound('lamp');
      if(passed(10.1))sound('hello');
    }else{
      niko.object.position.set(-.9,.15,1.7);lumi.object.position.set(1.1,.15,1.7);
      niko.object.rotation.y=lumi.object.rotation.y=0;
      if(action.active){
        power=smooth(span(n,[0,.85]))*(1-smooth(span(n,[4.3,5.1])));
        blackout=1-smooth(span(n,[0,.8]))+smooth(span(n,[5.5,6.35]));
        look=hold(n,[5,8.1],.7);hello=hold(n,[6.65,8.2],.7);
        if(action.passed(4.3))sound('outage');
        if(action.passed(5.5))sound('lamp');
      }
    }
    niko.object.position.y=lumi.object.position.y=.15;
    const reactions={};for(const a of city.targets)reactions[a.id]=react[a.id].update(dt);
    city.update(power,reducedMotion()?0:time,reactions);
    fireflies(reducedMotion()?0:time,power);
    pedestrians.update(reducedMotion()?0:dt,{elapsed,walkingUntil:5.5,blackout,immediate:reducedMotion()});
    // Residual moonlight keeps the two friends readable against the unlit street.
    hemisphere.intensity=.43+.84*power;sun.intensity=.26+.37*power;
    passed=()=>false;
    niko.update(dt,{hello:Math.max(hello,react.niko.update(dt)),look,walk});
    lumi.update(dt,Math.max(look*.75,react.lumi.update(dt)));
  }
  function resetPose(){storyTime=0;passed=()=>false;time=0;action.reset();story.reset();niko.reset();lumi.reset();pedestrians.reset();for(const r of Object.values(react))r.reset();update(0);}
  function reset(){film.reset();resetPose();}
  mergeColoredParts(THREE,scene);reset();
  return { ...template.complete({update,reset,music:MUSIC['power-outage'],tapTargets:[...city.targets.map(t=>({...t,onTap:tap(t.id)})),...pedestrians.targets.map(t=>({...t,onTap:()=>{t.onTap();sound('hello');}})),{...niko,onTap:story.onTap,cinematic:story.cinematic},{...lumi,onTap:tap('lumi')}].map(toTapTarget)}),watch:film };
}
