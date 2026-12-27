import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel,createTravelMover,resetTravel,createWalkCycle,walkPose,wavePose } from '../../core/story-travel.js';
import { hold } from '../../core/story-timeline.js';

// Original prince: travelling teal coat, light sash and embroidered gold trim.
// Shared with the royal celebration in Scene 10.
export function createPrince(THREE,scene,kit,{x=0,z=0,yaw=0,sound=()=>{}}={}){
  const object=addGroup(THREE,scene,'The Prince',x,0,z,yaw);
  const rig=createHumanoidCharacter({version:1,id:'prince',body:{height:2.35,preset:'normal',headSize:1.10},
    skin:{color:'#cda27e'},face:{preset:'oval',expression:'smile',eyeColor:'#62513e',noseShape:'straight'},
    hair:{style:'side_parted',color:'#493b35'},clothing:{top:{style:'long_sleeve_shirt',color:'#315d68'},bottom:{style:'trousers',color:'#394b58'},footwear:{style:'boots',color:'#59473d'}}});
  object.add(rig.root);
  const {mesh,matte,box,round}=kit,chest=rig.joints.get('chest'),hips=rig.joints.get('hips'),head=rig.joints.get('head');
  const coat=matte(0x346674),trim=matte(0xd5b874),dark=matte(0x455a62),ivory=matte(0xe7d8b6),leather=matte(0x665044);
  // Royal travel coat with a divided hem, elegant collar and asymmetric sash.
  const hem=addGroup(THREE,hips,'Prince travelling coat',0,.05,0);
  for(const s of [-1,1]){
    const panel=mesh(new THREE.CylinderGeometry(.25,.34,.37,16,1,true,s<0?.18:Math.PI+.18,Math.PI-.36),new THREE.MeshLambertMaterial({color:0x346674,side:THREE.DoubleSide,flatShading:true}),0,-.165,0,1,1,.78,hem);
    panel.name='Coat panel '+s;
    mesh(round,trim,s*.15,.123,.135,.12,.047,.057,chest).rotation.z=s*.40;
    const shoulder=rig.joints.get(s===1?'leftShoulder':'rightShoulder');
    mesh(round,coat,0,-.032,0,.135,.12,.13,shoulder);
    mesh(new THREE.CylinderGeometry(.084,.084,.047,10),trim,0,-.22,0,1,1,1,shoulder);
  }
  mesh(box,ivory,0,.03,.155,.12,.36,.038,chest).rotation.z=-.58;
  for(let i=0;i<3;i++)mesh(round,trim,.095,-.11+i*.092,.167,.023,.023,.018,chest);
  mesh(new THREE.CylinderGeometry(.25,.25,.071,16),leather,0,.022,0,1,1,.79,hips);
  mesh(box,trim,0,.02,.20,.10,.066,.038,hips);
  mesh(box,dark,-.26,-.08,-.025,.14,.20,.12,hips);
  // Short folded travelling cape, attached to chest so it follows the bow.
  const cape=addGroup(THREE,chest,'Prince folded cape',0,.10,-.13);
  mesh(new THREE.CylinderGeometry(.22,.35,.62,20,2,true,Math.PI*.58,Math.PI*.84),new THREE.MeshLambertMaterial({color:0x4b697c,side:THREE.DoubleSide,flatShading:true}),0,-.26,-.02,1,1,.72,cape);
  mesh(new THREE.CylinderGeometry(.20,.20,.045,24,1,true),trim,0,.205,0,1,1,.90,head);
  mesh(new THREE.OctahedronGeometry(.054),trim,0,.238,.175,.85,1.25,.52,head);
  const hit=createHitBox(THREE,object,{radius:.82,y:1.20});
  const travel=createTravel({x,z,yaw},['walk','wave','bow','heart','dance']),mover=createTravelMover(object,{x,z,yaw}),stride=createWalkCycle({rate:6.7});
  const turn=createRigRotator(rig),face=createNpcFace(rig,{initialPhase:.9});
  let time=0,reaction=4,amount=0;
  return{id:'prince',object,rig,hit,travel,rightHand:rig.sockets.get('rightHand'),
    onTap(){reaction=0;sound('hello');},
    update(dt){
      time+=dt;reaction+=dt;const want=hold(reaction,[0,1.65],.75);amount+=Math.max(-dt*1.7,Math.min(dt*1.7,want-amount));
      const w=mover.update(travel),walk=w*travel.walk,bow=Math.max(w*travel.bow,amount*.55),heart=Math.max(w*travel.heart,amount*.70),wave=w*travel.wave,dance=w*travel.dance;
      rig.reset();object.position.y=walkPose(turn,stride.update(dt,walk),walk,{armFree:1-Math.max(heart,wave)});
      turn('chest',.26*bow);turn('head',.20*bow+.035*Math.sin(time*1.35),.09*Math.sin(time*.86));
      turn('rightShoulder',-.74*heart,.64*heart,.10*heart);turn('rightElbow',-1.48*heart);
      turn('leftShoulder',-.22*heart);turn('leftElbow',-.4*heart);
      wavePose(turn,wave,time*4.8,{side:'left',shoulder:-1.95});
      const step=Math.sin(time*4.1)*dance;turn('leftHip',-.23*step);turn('rightHip',.23*step);turn('leftKnee',.20*Math.max(0,step));turn('rightKnee',.20*Math.max(0,-step));
      turn('chest',0,0,.10*dance*Math.sin(time*4.1));object.position.y+=.055*dance*Math.abs(Math.sin(time*4.1));
      cape.rotation.x=.035*walk*Math.sin(time*5);
      face.update(dt,{expression:heart>.55?'neutral':'smile',talking:heart>.3||wave>.3});
    },
    reset(){time=amount=0;reaction=4;resetTravel(travel);mover.reset();stride.reset();rig.reset();face.reset();cape.rotation.x=0;object.position.y=0;},
  };
}
