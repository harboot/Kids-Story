import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel, createTravelMover, resetTravel, createWalkCycle, walkPose } from '../../core/story-travel.js';
import { hold } from '../../core/story-timeline.js';

// An original woodland guide, not a film character. Leather jerkin, green cloak,
// feathered cap, boots and a small satchel. No violence or weapon animation.
export function createHuntsman(THREE,scene,kit,{x=0,z=0,yaw=0,sound=()=>{}}={}){
  const object=addGroup(THREE,scene,'The Huntsman',x,0,z,yaw);
  const rig=createHumanoidCharacter({version:1,id:'huntsman',body:{height:1.98,headSize:1.12},
    skin:{color:'#c48e65'},face:{preset:'oval',expression:'neutral',eyeColor:'#665039',eyeSize:1.07},
    hair:{style:'short',color:'#573c32'},clothing:{top:{style:'long_sleeve_shirt',color:'#768463'},bottom:{style:'trousers',color:'#665445'},footwear:{style:'boots',color:'#554034'}}});
  object.add(rig.root);
  const {mesh,matte,box,round}=kit,head=rig.joints.get('head'),chest=rig.joints.get('chest'),hips=rig.joints.get('hips');
  const hide=matte(0x8b5b3b),green=matte(0x566d48),stitch=matte(0xd0aa71),brass=matte(0xbda164);
  // Fitted leather vest, laced collar and belt buckle.
  mesh(round,hide,0,-.045,.105,.195,.235,.085,chest);
  for(const s of [-1,1]){mesh(box,green,s*.116,.06,.175,.085,.23,.035,chest).rotation.z=s*.12;mesh(box,stitch,s*.095,.04,.202,.021,.24,.018,chest);}
  for(let i=0;i<4;i++)for(const s of [-1,1])mesh(box,stitch,s*.027,.081-i*.049,.209,.08,.013,.018,chest).rotation.z=s*.62;
  mesh(new THREE.CylinderGeometry(.172,.18,.075,14),hide,0,.02,0,1,1,.83,hips);mesh(box,brass,0,.02,.166,.085,.065,.035,hips);
  const satchel=addGroup(THREE,hips,'Leather shoulder satchel',-.19,-.10,-.055);
  mesh(box,hide,0,0,0,.20,.25,.15,satchel);mesh(box,stitch,0,.095,.08,.215,.065,.04,satchel);mesh(box,brass,0,.035,.09,.035,.045,.018,satchel);
  mesh(box,hide,-.025,-.025,.215,.045,.50,.023,chest).rotation.z=-.55;
  // Short cape attached to the chest, not the legs; it moves gently while walking.
  const cape=addGroup(THREE,chest,'Huntsman cloak',0,.13,-.10);
  const panel=new THREE.BufferGeometry();panel.setAttribute('position',new THREE.Float32BufferAttribute([-.19,0,0,.19,0,0,-.32,-.52,-.09,.32,-.52,-.09,0,-.56,-.16],3));panel.setIndex([0,2,4,0,4,1,1,4,3]);panel.computeVertexNormals();
  mesh(panel,new THREE.MeshLambertMaterial({color:0x405c49,side:THREE.DoubleSide,flatShading:true}),0,0,0,1,1,1,cape);
  const cap=addGroup(THREE,head,'Forest feather cap',0,.15,-.015);
  mesh(round,green,0,.015,0,.228,.122,.215,cap);
  mesh(new THREE.CylinderGeometry(.242,.246,.035,16),hide,0,-.047,0,1,1,.94,cap);
  mesh(new THREE.CylinderGeometry(.235,.235,.033,16),stitch,0,-.015,0,1,1,.93,cap);
  mesh(round,matte(0xe4c57a),.16,.12,-.03,.038,.19,.055,cap).rotation.z=-.52;
  mesh(box,matte(0x9b8056),.17,.06,-.03,.014,.25,.016,cap).rotation.z=-.52;
  const hit=createHitBox(THREE,object,{radius:.77,y:1.06});
  const travel=createTravel({x,z,yaw},['walk','guide','bow']),mover=createTravelMover(object,{x,z,yaw}),stride=createWalkCycle();
  const turn=createRigRotator(rig),face=createNpcFace(rig,{initialPhase:2.1});
  let time=0,reaction=4,amount=0;
  return{id:'huntsman',object,hit,travel,
    onTap(){reaction=0;sound('guide');},
    update(dt){
      time+=dt;reaction+=dt;const want=hold(reaction,[0,1.65],.7);amount+=Math.max(-dt*2,Math.min(dt*2,want-amount));
      const w=mover.update(travel),guide=Math.max(amount,w*travel.guide),bow=w*travel.bow,walk=w*travel.walk;
      rig.reset();object.position.y=walkPose(turn,stride.update(dt,walk),walk,{armFree:1-guide});
      turn('chest',.13*bow,0,.04*guide);turn('head',.12*bow-.09*guide,.08*Math.sin(time*.85),.05*guide);
      turn('leftShoulder',-1.35*guide,0,.33*guide);turn('leftElbow',-.54*guide);
      turn('rightShoulder',-.22*bow);turn('rightElbow',-.66*bow);
      cape.rotation.x=.055*Math.sin(time*3)*(walk+.18);
      face.update(dt,{expression:guide>.1?'smile':'neutral',talking:guide>.25});
    },
    reset(){time=amount=0;reaction=4;resetTravel(travel);mover.reset();stride.reset();rig.reset();face.reset();cape.rotation.x=0;object.position.y=0;},
  };
}
