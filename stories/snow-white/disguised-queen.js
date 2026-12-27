import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel,createTravelMover,resetTravel,createWalkCycle,walkPose,wavePose } from '../../core/story-travel.js';
import { hold } from '../../core/story-timeline.js';

// Original kindly-looking woodland traveller disguise, not a film witch.
// Reuse the same rig and costume when she reaches the cottage in Scene 8.
export function createDisguisedQueen(THREE,scene,kit,{x=0,z=0,yaw=0,sound=()=>{},basket=false,basketApple=true}={}){
  const object=addGroup(THREE,scene,'Disguised Queen',x,0,z,yaw);
  const rig=createHumanoidCharacter({version:1,id:'disguised-queen',body:{height:2.05,preset:'female',headSize:1.18,legLength:.92},
    skin:{color:'#d7b69c'},face:{preset:'oval',expression:'smile',eyeColor:'#557c70',noseShape:'button',eyeSize:1.04},
    hair:{style:'bun',color:'#b9b4a6'},clothing:{top:{style:'long_sleeve_shirt',color:'#5b756f'},bottom:{style:'trousers',color:'#665b4c'},footwear:{style:'boots',color:'#59493d'}}});
  object.add(rig.root);
  const {mesh,matte,round,box}=kit,hips=rig.joints.get('hips'),head=rig.joints.get('head'),chest=rig.joints.get('chest');
  const cloak=matte(0x526d68),dark=matte(0x455953),linen=matte(0xc4b59b),bronze=matte(0xb99b63),hair=matte(0xbab4a7);
  const skirt=addGroup(THREE,hips,'Travelling dress',0,.054,0);
  mesh(new THREE.CylinderGeometry(.23,.52,.93,28,2,true),new THREE.MeshLambertMaterial({color:0x746552,side:THREE.DoubleSide,flatShading:true}),0,-.46,0,1,1,.85,skirt);
  mesh(new THREE.CylinderGeometry(.25,.46,.88,20,1,true,-.52,1.04),linen,0,-.43,0,1,1,.89,skirt);
  mesh(new THREE.CylinderGeometry(.49,.52,.075,28,1,true),dark,0,-.90,0,1,1,.86,skirt);
  mesh(new THREE.CylinderGeometry(.25,.25,.065,16),dark,0,.024,0,1,1,.86,skirt);
  // Open bonnet and layered shawl, with the original face visible.
  const hood=addGroup(THREE,head,'Traveller bonnet',0,.09,-.055);
  mesh(round,cloak,0,.065,-.022,.245,.245,.20,hood);
  mesh(round,dark,0,-.055,-.048,.23,.20,.18,hood);
  for(const s of [-1,1]){
    mesh(round,cloak,s*.185,-.07,.04,.064,.17,.15,hood);
    mesh(round,hair,s*.102,.045,.16,.06,.10,.04,head);
    mesh(round,linen,s*.112,.10,.13,.16,.065,.035,chest).rotation.z=s*.55;
    mesh(round,cloak,s*.15,.032,-.045,.16,.14,.14,rig.joints.get(s===1?'leftShoulder':'rightShoulder'));
  }
  mesh(round,bronze,0,.045,.17,.047,.047,.027,chest);
  // A folded cloak hangs behind her, above the hem so the legs can move.
  mesh(new THREE.CylinderGeometry(.26,.47,.86,20,2,true,Math.PI*.6,Math.PI*.8),
    new THREE.MeshLambertMaterial({color:0x425b56,side:THREE.DoubleSide,flatShading:true}),0,-.35,-.035,1,1,.76,skirt);
  const carry=basket?createAppleBasket(THREE,kit,rig.sockets.get('leftHand'),{x:0,y:-.18,z:.06,apple:basketApple,scale:.77}):null;
  const hit=createHitBox(THREE,object,{radius:.80,y:1.06});
  const travel=createTravel({x,z,yaw},['walk','wave','offer']),mover=createTravelMover(object,{x,z,yaw}),stride=createWalkCycle({rate:6.4});
  const turn=createRigRotator(rig),face=createNpcFace(rig,{initialPhase:1.8});
  let time=0,tap=4,gesture=0;
  return{id:'disguised-queen',object,rig,hit,travel,basket:carry,rightHand:rig.sockets.get('rightHand'),
    onTap(){tap=0;sound('hello');},
    update(dt,{show=0}={}){
      time+=dt;tap+=dt;const want=hold(tap,[0,1.65],.72);gesture+=Math.max(-dt*1.7,Math.min(dt*1.7,want-gesture));
      const w=mover.update(travel),walk=w*travel.walk,wave=Math.max(w*travel.wave,gesture,show),offer=w*travel.offer;
      rig.reset();object.position.y=walkPose(turn,stride.update(dt,walk),walk,{armFree:(1-wave)*.5});
      turn('chest',.08);turn('head',.05+.05*Math.sin(time*1.35),.10*Math.sin(time*.82));
      if(basket){turn('leftShoulder',-.48,0,.32);turn('leftElbow',-.85);}
      if(offer>0){turn('rightShoulder',-1.1*offer,0,-.18*offer);turn('rightElbow',-.60*offer);}
      wavePose(turn,wave*(1-offer),time*4.7,{side:'right',shoulder:-1.82});
      if(carry)carry.rotation.x=-.20;
      face.update(dt,{expression:'smile',talking:wave>.25});
    },
    reset(){time=gesture=0;tap=4;resetTravel(travel);mover.reset();stride.reset();rig.reset();face.reset();object.position.y=0;}
  };
}

export function createMagicApple(THREE,kit,parent,{x=0,y=0,z=0,scale=1,color=0xb94743,name='Enchanted red apple'}={}){
  const {mesh,matte,round}=kit,apple=addGroup(THREE,parent,name,x,y,z);apple.scale.setScalar(scale);
  const red=matte(color);
  mesh(round,red,-.055,0,0,.17,.19,.18,apple);
  mesh(round,red,.055,0,0,.17,.19,.18,apple);
  mesh(round,red,0,-.07,0,.17,.13,.16,apple);
  const stem=mesh(new THREE.CylinderGeometry(.017,.024,.12,8),matte(0x74543d),0,.205,0,1,1,1,apple);stem.rotation.z=-.21;
  mesh(round,matte(0x81a46c),.07,.228,.004,.095,.028,.043,apple).rotation.z=.28;
  return apple;
}
export function createAppleBasket(THREE,kit,parent,{x=0,y=0,z=0,apple=false,scale=1}={}){
  const {mesh,matte,round}=kit,g=addGroup(THREE,parent,'Woven apple basket',x,y,z);g.scale.setScalar(scale);
  const wicker=matte(0xbe925d),trim=matte(0x9c7248);
  mesh(new THREE.CylinderGeometry(.38,.27,.36,18,1,true),new THREE.MeshLambertMaterial({color:0xb38a58,side:THREE.DoubleSide,flatShading:true}),0,.18,0,1,1,.83,g);
  mesh(new THREE.CylinderGeometry(.28,.28,.055,18),trim,0,.035,0,1,1,.83,g);
  for(let j=0;j<5;j++)mesh(new THREE.TorusGeometry(.27+j*.023,.023,5,24),wicker,0,.05+j*.069,0,1,.83,1,g).rotation.x=Math.PI/2;
  for(let i=0;i<14;i++){const a=i*Math.PI*2/14;mesh(round,trim,.322*Math.sin(a),.18,.267*Math.cos(a),.026,.19,.026,g).rotation.z=-.15*Math.sin(a);}
  mesh(new THREE.TorusGeometry(.38,.031,8,24),trim,0,.365,0,1,.83,1,g).rotation.x=Math.PI/2;
  mesh(new THREE.TorusGeometry(.37,.033,7,22,Math.PI),trim,0,.34,0,1,1,1,g);
  for(const [ax,az] of [[-.16,.10],[.15,.09],[0,-.12]])createMagicApple(THREE,kit,g,{x:ax,y:.36,z:az,scale:.62,color:0xc8a66b,name:'Basket fruit'});
  if(apple)createMagicApple(THREE,kit,g,{x:.06,y:.49,z:.035,scale:.8});
  return g;
}
