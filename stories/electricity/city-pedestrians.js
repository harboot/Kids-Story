import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHitBox } from '../../core/story-scene.js';
import { createWalkCycle,walkPose,wavePose } from '../../core/story-travel.js';
import { smooth,span,hold,turnToward } from '../../core/story-timeline.js';

const PEOPLE=Object.freeze([
  {id:'city-person-1',start:[-5.75,-.65],end:[-3.65,-.65],yaw:.58,torch:true,shirt:'#507f9a',hair:'short',skin:'#b37f5d',body:'normal',height:1.85},
  {id:'city-person-2',start:[6.0,3.55],end:[3.75,3.55],yaw:-.65,torch:true,shirt:'#ad7456',hair:'ponytail',skin:'#e3ad88',body:'female',height:1.78},
  {id:'city-person-3',start:[5.35,-1.3],end:[3.3,-1.3],yaw:-.36,torch:true,shirt:'#678b67',hair:'side_parted',skin:'#a87050',body:'slim',height:1.80},
  {id:'city-person-4',start:[-3.65,4.8],end:[-5.3,4.8],yaw:.42,torch:false,shirt:'#b27295',hair:'bun',skin:'#d3a17b',body:'female',height:1.73},
  {id:'city-person-5',start:[4.8,6.1],end:[6.25,6.1],yaw:-.80,torch:false,shirt:'#7c78ad',hair:'buzz_cut',skin:'#9b6b4f',body:'heavy',height:1.80},
]);

function makePedestrian(THREE,scene,kit,spec,index){
  const {id,start,end,yaw,torch}=spec;
  const object=addGroup(THREE,scene,'City pedestrian '+(index+1),start[0],.15,start[1],yaw);
  const body=addGroup(THREE,object,'Pedestrian body'),rig=createHumanoidCharacter({
    id,body:{height:spec.height,preset:spec.body,headSize:1.25,handPose:torch?'grip':'relaxed'},
    face:{preset:index%2?'round':'oval',expression:'smile',eyeSize:1.1},skin:{color:spec.skin},
    hair:{style:spec.hair,color:['#30282a','#48352c','#382f28','#382b29','#211f24'][index]},
    clothing:{top:{style:index%2?'jacket':'long_sleeve_shirt',color:spec.shirt},bottom:{style:'trousers',color:['#3e4d62','#5a4c5c','#434d51','#4c596e','#4d4653'][index]},footwear:{style:'shoes',color:'#ddd5c7'}},
  });
  body.add(rig.root);
  const turn=createRigRotator(rig),face=createNpcFace(rig,{initialPhase:index*.73}),stride=createWalkCycle();
  const hit=createHitBox(THREE,object,{radius:.60,y:.98});
  let flashlight=null,beam=null,lensMat=null,beamMat=null,spot=null,aim=null;
  if(torch){
    flashlight=addGroup(THREE,rig.sockets.get('rightHand'),'Battery flashlight '+(index+1),0,0,0);
    const s=kit.shapes(flashlight);
    s.pipe([0x3f7687,0xba7851,0x435968][index],0,0,.025,.072,.075,.25,12).rotation.x=Math.PI/2;
    s.pipe(0x536675,0,0,.155,.11,.085,.13,12).rotation.x=Math.PI/2;
    s.pipe(0xb1bec0,0,0,.228,.113,.113,.035,12).rotation.x=Math.PI/2;
    lensMat=new THREE.MeshLambertMaterial({color:0xd8d1af,emissive:0xffe4a1,emissiveIntensity:0});
    const lens=kit.mesh(new THREE.CircleGeometry(.088,16),lensMat,0,0,.25,1,1,1,flashlight);lens.name='Flashlight lens '+(index+1);
    s.box(0x273747,0,.078,.033,.06,.035,.08);
    // The cone is only a faint visualization; the attached spot actually lights the street.
    beamMat=new THREE.MeshBasicMaterial({color:0xffe6aa,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
    beam=kit.mesh(new THREE.CylinderGeometry(.66,.065,3.2,12,1,true),beamMat,0,0,1.87,1,1,1,flashlight);
    beam.rotation.x=Math.PI/2;beam.name='Flashlight beam '+(index+1);beam.raycast=()=>{};
    spot=new THREE.SpotLight(0xffe6ae,0,6,.25,.72,2);spot.name='Battery flashlight light '+(index+1);spot.position.set(0,0,.26);
    aim=addGroup(THREE,flashlight,'Flashlight aim',0,0,3.5);spot.target=aim;flashlight.add(spot);
    flashlight.visible=false;
  }
  const axis=new THREE.Vector3(0,0,1),handPos=new THREE.Vector3(),direction=new THREE.Vector3(),worldQ=new THREE.Quaternion(),parentQ=new THREE.Quaternion();
  let time=0,reactionAge=4,heading=yaw,raised=0;
  const walkHeading=Math.atan2(end[0]-start[0],end[1]-start[1]);
  function update(dt,{progress,walk,blackout,immediate=false}){
    time+=dt;reactionAge+=dt;
    object.position.set(start[0]+(end[0]-start[0])*progress,.15,start[1]+(end[1]-start[1])*progress);
    const reaction=hold(reactionAge,[0,1.65],.65);
    const want=walk>.08?walkHeading:yaw+.23*blackout*Math.sin(time*.85+index);
    heading=immediate?want:turnToward(heading,want,dt,2.6);object.rotation.y=heading;
    raised=immediate?blackout:raised+Math.max(-dt*2.2,Math.min(dt*2.2,blackout-raised));
    rig.reset();
    body.position.y=walkPose(turn,stride.update(dt,walk),walk,{armFree:1-raised*.85});
    turn('head',.045*Math.sin(time*1.4+index),.15*Math.sin(time*.9+index)+.14*raised,.035*Math.sin(time+index));
    if(torch){
      turn('rightShoulder',-.82*raised,0,-.12*raised);
      turn('rightElbow',-.8*raised);
      wavePose(turn,reaction*(1-raised),time*5,{side:'left',shoulder:-1.7});
      flashlight.visible=raised>.10;
      lensMat.emissiveIntensity=3.8*raised;beam.visible=raised>.15;beamMat.opacity=.055*raised;
      spot.intensity=16*raised;
      if(flashlight.visible){
        // Aim from the gripped flashlight toward a nearby patch of pavement.
        flashlight.parent.getWorldPosition(handPos);
        const a=heading+.35*Math.sin(time*.8+index*1.1)+reaction*.23*Math.sin(time*2.2);
        direction.set(Math.sin(a)*3.5,-Math.max(.8,handPos.y-.15),Math.cos(a)*3.5).normalize();
        worldQ.setFromUnitVectors(axis,direction);flashlight.parent.getWorldQuaternion(parentQ);
        flashlight.quaternion.copy(parentQ.invert().multiply(worldQ));
      }
    }else{
      turn('leftShoulder',-.35*raised);turn('leftElbow',-.7*raised);
      wavePose(turn,reaction,time*5,{side:'right',shoulder:-1.7});
    }
    face.update(dt,{expression:raised>.65?'neutral':'smile',closed:false,talking:false});
  }
  function reset(){time=0;reactionAge=4;heading=walkHeading;raised=0;stride.reset();face.reset();rig.reset();update(0,{progress:0,walk:0,blackout:0,immediate:true});}
  reset();
  return {id,object,hit,update,reset,onTap(){reactionAge=0;}};
}
export function createCityPedestrians(THREE,scene,kit){
  const people=PEOPLE.map((p,i)=>makePedestrian(THREE,scene,kit,p,i));
  return {targets:people,update(dt,{elapsed,walkingUntil,blackout,immediate=false}){
    for(let i=0;i<people.length;i++){
      const start=.1+i*.14,finish=walkingUntil-i*.16;
      const progress=smooth(span(elapsed,[start,finish]));
      const walk=immediate?0:hold(elapsed,[start,finish-.65],.65);
      people[i].update(dt,{progress,walk,blackout,immediate});
    }
  },reset(){for(const p of people)p.reset();}};
}
