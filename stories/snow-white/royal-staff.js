import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHitBox } from '../../core/story-scene.js';
import { createWalkCycle,walkPose,wavePose } from '../../core/story-travel.js';
import { hold,turnToward } from '../../core/story-timeline.js';
const TAU=Math.PI*2;

// Staff work along the paths, not within the parterres. All six are independently tappable.
export const ROYAL_STAFF=Object.freeze([
  {id:'servant-1',role:'servant',x:-2.15,z:4.6,yaw:.2,skin:'#f0cbac',hair:'bun',hairColor:'#704735',coat:'#638e91',phase:0},
  {id:'servant-2',role:'servant',x:2.10,z:-5.5,yaw:0,skin:'#b78058',hair:'bun',hairColor:'#382b28',coat:'#537886',phase:2.4},
  {id:'gardener-1',role:'gardener',x:2.95,z:3.7,yaw:Math.PI/2,skin:'#d6a17c',hair:'short',hairColor:'#694e39',coat:'#739660',phase:.6},
  {id:'gardener-2',role:'gardener',x:-2.95,z:-4.2,yaw:-Math.PI/2,skin:'#a97751',hair:'short',hairColor:'#4b3528',coat:'#668a67',phase:2},
  {id:'guard-1',role:'guard',x:-2.1,z:-8.8,yaw:.22,skin:'#dbb094',hair:'short',hairColor:'#49382e',coat:'#476678',phase:1.1},
  {id:'guard-2',role:'guard',x:2.1,z:-8.8,yaw:-.22,skin:'#a97a59',hair:'short',hairColor:'#292829',coat:'#476678',phase:2.8},
].map(Object.freeze));

function servantCostume(THREE,kit,rig){
  const {mesh,matte,box,round}=kit,hips=rig.joints.get('hips'),head=rig.joints.get('head'),chest=rig.joints.get('chest');
  const white=matte(0xf8edd8),teal=new THREE.MeshLambertMaterial({color:0x557c84,side:THREE.DoubleSide,flatShading:true});
  mesh(new THREE.CylinderGeometry(.18,.34,.63,18,1,true),teal,0,-.32,0,1,1,.90,hips);
  mesh(new THREE.CylinderGeometry(.185,.35,.60,18,1,true,-.60,1.2),white,0,-.30,0,1,1,.93,hips);
  mesh(box,white,0,.015,.138,.23,.21,.045,chest);
  mesh(box,white,0,-.03,.18,.37,.06,.06,hips);
  mesh(round,white,0,.17,-.03,.19,.065,.16,head);
  const basket=addGroup(THREE,rig.sockets.get('rightHand'),'Woven flower basket',0,-.04,.075);
  mesh(new THREE.CylinderGeometry(.20,.14,.26,12,1),matte(0xa87742),0,-.14,0,1,1,.83,basket);
  const straw=matte(0xd0a66c);
  for(const y of [-.22,-.16,-.10,-.055])mesh(new THREE.TorusGeometry(.17+y*.08,.022,5,14),straw,0,y,0,1,1,.84,basket).rotation.x=Math.PI/2;
  mesh(new THREE.TorusGeometry(.18,.026,6,16,Math.PI),matte(0x8b613c),0,-.065,0,1,1,1,basket);
  for(let i=0;i<5;i++)mesh(round,matte([0xe18c9d,0xf1d891,0xf8ede0][i%3]),.10*Math.sin(i*2.4),.005,.09*Math.cos(i*2.4),.065,.075,.065,basket);
}

function gardenerCostume(THREE,kit,rig){
  const {mesh,box,round,matte}=kit,head=rig.joints.get('head'),chest=rig.joints.get('chest'),hips=rig.joints.get('hips');
  const straw=matte(0xe3c27e),band=matte(0x795e43),cloth=matte(0xb08a5e);
  mesh(new THREE.CylinderGeometry(.27,.28,.04,16),straw,0,.185,0,1,1,1,head);
  mesh(new THREE.CylinderGeometry(.135,.165,.12,14),straw,0,.25,0,1,1,1,head);
  mesh(new THREE.CylinderGeometry(.163,.164,.034,14),band,0,.207,0,1,1,1,head);
  for(const side of [-1,1])mesh(box,cloth,side*.09,.02,.135,.045,.29,.028,chest).rotation.z=side*.12;
  mesh(box,cloth,0,-.055,.15,.23,.20,.035,chest);
  mesh(box,band,0,.02,.10,.32,.055,.1,hips);
  const can=addGroup(THREE,rig.sockets.get('rightHand'),'Metal watering can',0,-.10,.10);
  const teal=matte(0x72a6a1),steel=matte(0xb4cdca);
  mesh(new THREE.CylinderGeometry(.115,.14,.23,12),teal,0,-.13,0,1,1,1,can);
  mesh(new THREE.TorusGeometry(.11,.016,6,16,Math.PI),steel,0,-.04,0,1,1,1,can);
  const nozzle=mesh(new THREE.CylinderGeometry(.027,.048,.22,8),steel,0,-.105,.195,1,1,1,can);nozzle.rotation.x=Math.PI*.36;
  mesh(new THREE.CylinderGeometry(.057,.04,.035,9),steel,0,-.059,.295,1,1,1,can).rotation.x=Math.PI*.36;
  return addGroup(THREE,can,'Watering can spout',0,-.057,.318);
}

function guardCostume(THREE,kit,rig){
  const {mesh,box,round,matte}=kit,head=rig.joints.get('head'),chest=rig.joints.get('chest'),hips=rig.joints.get('hips');
  const silver=matte(0xa8b7bd),dark=matte(0x556f7a),gold=matte(0xe2b76e),wine=matte(0x9c5060);
  mesh(round,silver,0,.19,-.01,.20,.15,.18,head);
  mesh(new THREE.CylinderGeometry(.198,.18,.045,12),silver,0,.125,0,1,1,1,head);
  mesh(box,wine,0,.30,-.015,.048,.095,.22,head);
  mesh(round,silver,0,-.025,.105,.194,.23,.10,chest);
  mesh(new THREE.OctahedronGeometry(.055),gold,0,.045,.20,1,1.3,.40,chest);
  mesh(box,dark,0,-.025,.125,.34,.055,.09,hips);
  mesh(box,gold,0,-.025,.177,.075,.055,.02,hips);
  for(const side of ['left','right']){
    mesh(round,silver,0,-.025,0,.105,.105,.1,rig.joints.get(side+'Shoulder'));
    mesh(box,silver,0,-.09,0,.12,.15,.13,rig.joints.get(side+'Elbow'));
  }
  const shield=addGroup(THREE,rig.joints.get('leftElbow'),'Royal shield',.025,-.10,.11);
  const shape=new THREE.Shape();shape.moveTo(-.20,.24);shape.lineTo(.20,.24);shape.lineTo(.19,-.05);shape.quadraticCurveTo(.16,-.18,0,-.29);shape.quadraticCurveTo(-.16,-.18,-.19,-.05);shape.closePath();
  mesh(new THREE.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false,curveSegments:3}),gold,0,0,0,1,1,1,shield);
  mesh(new THREE.ShapeGeometry(shape,3),wine,0,0,.049,.82,.83,1,shield);
  mesh(new THREE.OctahedronGeometry(.08),gold,0,.04,.077,1,1.25,.28,shield);
}

function makeStaff(THREE,scene,kit,spec,index,sound,reducedMotion){
  const {id,role,x,z,yaw,phase}=spec,servant=role==='servant',gardener=role==='gardener',guard=role==='guard';
  const object=addGroup(THREE,scene,id,x,0,z,yaw);
  const rig=createHumanoidCharacter({version:1,id,body:{height:guard?1.82:servant?1.69:1.73,preset:servant?'female':'normal',headSize:1.18,handPose:guard?'relaxed':'grip'},
    face:{preset:index%2?'oval':'round',expression:'smile',eyeSize:1.08},
    skin:{color:spec.skin},hair:{style:spec.hair,color:spec.hairColor},clothing:{top:{style:'long_sleeve_shirt',color:spec.coat},bottom:{style:'trousers',color:guard?'#45566a':gardener?'#917658':'#557c84'},footwear:{style:'boots',color:'#654b3c'}}});
  object.add(rig.root);
  if(servant)servantCostume(THREE,kit,rig);
  if(guard)guardCostume(THREE,kit,rig);
  const spout=gardener?gardenerCostume(THREE,kit,rig):null;
  let drops=null;
  const dummy=new THREE.Object3D(),origin=new THREE.Vector3(),destination=new THREE.Vector3(x+Math.sin(yaw)*.85,.40,z+Math.cos(yaw)*.85);
  if(spout){
    drops=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.027,0),kit.matte(0x9ad7e5),19);
    drops.name=id+' watering droplets';drops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);drops.frustumCulled=false;scene.add(drops);
  }
  const face=createNpcFace(rig,{initialPhase:index*.83}),turn=createRigRotator(rig),stride=createWalkCycle();
  const hit=createHitBox(THREE,object,{radius:.60,y:.96});
  let time=0,reaction=4,amount=0,walkTime=phase,heading=yaw,walkAmount=1,water=0;
  const getPath=t=>({x:x+.34*Math.sin(t*.63),z:z+1.05*Math.cos(t*.63),yaw:Math.atan2(.34*Math.cos(t*.63),-1.05*Math.sin(t*.63))});
  function update(dt){
    time+=dt;reaction+=dt;
    const want=hold(reaction,[0,2.25],.70);
    amount+=Math.max(-dt*2,Math.min(dt*2,want-amount));
    rig.reset();
    if(servant){
      const targetWalk=reducedMotion()?0:1-amount;
      walkAmount+=Math.max(-dt*2,Math.min(dt*2,targetWalk-walkAmount));walkTime+=dt*walkAmount;
      const p=getPath(walkTime);object.position.x=p.x;object.position.z=p.z;
      heading=turnToward(heading,p.yaw,dt,2.1);object.rotation.y=heading;
      object.position.y=walkPose(turn,stride.update(dt,walkAmount),walkAmount,{armFree:.55});
      turn('rightShoulder',-.18);turn('rightElbow',-.54);wavePose(turn,amount,time*4.8,{side:'left',shoulder:-1.65});
    }else if(gardener){
      // Tip the can over the adjacent flower bed, with an independent looping pour.
      const cycle=reducedMotion()?0:.5+.5*Math.sin(time*1.2+phase);
      const pour=Math.max(cycle,amount);
      turn('chest',.16*pour);turn('head',.16*pour,.05*Math.sin(time));
      turn('rightShoulder',-.40-.62*pour,0,-.08);turn('rightElbow',-.23-.45*pour);
      turn('rightWrist',.52*pour);turn('leftShoulder',-.16*pour);
      water=pour;
      spout.getWorldPosition(origin);
      for(let i=0;i<drops.count;i++){
        const u=(time*1.45+i/drops.count)%1;
        dummy.position.lerpVectors(origin,destination,u);dummy.position.y+=.25*Math.sin(Math.PI*u);
        dummy.position.x+=.065*Math.sin(i*2.1)*u;dummy.position.z+=.065*Math.cos(i*2.1)*u;
        dummy.scale.setScalar(water>.48?Math.min(1,(water-.48)*3):0);dummy.updateMatrix();drops.setMatrixAt(i,dummy.matrix);
      }
      drops.instanceMatrix.needsUpdate=true;
    }else{
      turn('leftShoulder',-.24,0,.15);turn('leftElbow',-.62);
      turn('head',.03*Math.sin(time),.21*Math.sin(time*.64+phase)*(1-amount));
      turn('rightShoulder',-1.4*amount,0,-.12*amount);turn('rightElbow',-1.25*amount);
      turn('chest',-.04*amount);
    }
    face.update(dt,{expression:'smile',closed:false,talking:false});
  }
  function reset(){time=amount=water=0;reaction=4;walkTime=phase;walkAmount=reducedMotion()?0:1;heading=yaw;object.position.set(x,0,z);object.rotation.y=yaw;stride.reset();rig.reset();face.reset();if(servant){const p=getPath(walkTime);object.position.set(p.x,0,p.z);heading=p.yaw;object.rotation.y=heading;}update(0);}
  reset();
  return{id,object,hit,onTap(){reaction=0;sound(gardener?'watering':guard?'salute':'servant');},update,reset};
}
export function createRoyalStaff(THREE,scene,kit,{sound,reducedMotion=()=>false}){
  return ROYAL_STAFF.map((spec,i)=>makeStaff(THREE,scene,kit,spec,i,sound,reducedMotion));
}
