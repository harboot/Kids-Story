import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHitBox } from '../../core/story-scene.js';
import { hold } from '../../core/story-timeline.js';

// Original Grimm queen: violet brocade, an emerald circlet, chestnut braided bun.
// Reused in later palace and disguise scenes; no costume from a film adaptation.
export function createQueen(THREE, scene, kit, { x=0, z=0, yaw=0, sound=()=>{} }={}) {
  const object=addGroup(THREE,scene,'The Queen',x,0,z,yaw);
  const rig=createHumanoidCharacter({version:1,id:'queen',body:{height:2.4,preset:'female',headSize:1.12},
    skin:{color:'#e0b99d'},face:{preset:'oval',expression:'neutral',eyeColor:'#557c70',eyeSize:1.07},
    hair:{style:'bun',color:'#673d35'},clothing:{top:{style:'long_sleeve_shirt',color:'#513e78'},bottom:{style:'trousers',color:'#393052'},footwear:{style:'shoes',color:'#393052'}}});
  object.add(rig.root);
  const {mesh,matte,round}=kit, hips=rig.joints.get('hips'),chest=rig.joints.get('chest'),head=rig.joints.get('head');
  const gold=matte(0xe1b968),purple=matte(0x543b79),green=matte(0x36a78f),ivory=matte(0xe9d7b7);
  const cloth=new THREE.MeshLambertMaterial({color:0x443363,side:THREE.DoubleSide,flatShading:true});
  const skirt=addGroup(THREE,hips,'Queen brocade gown',0,.06,0);
  const geo=new THREE.CylinderGeometry(.24,.64,1.12,32,4,true),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),k=1+.065*Math.cos(a*12);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k*.85);}geo.computeVertexNormals();
  mesh(geo,cloth,0,-.55,0,1,1,1,skirt);
  mesh(new THREE.CylinderGeometry(.26,.57,1.07,20,1,true,-.48,.96),purple,0,-.54,0,1,1,.88,skirt);
  mesh(new THREE.CylinderGeometry(.60,.64,.075,32,1,true),gold,0,-1.08,0,1,1,.87,skirt);
  for(let i=0;i<5;i++)for(const s of [-1,1]){const y=.35+i*.145;mesh(new THREE.OctahedronGeometry(.035),gold,s*(.065+y*.09),-y,.24+y*.30,1,1.4,.4,skirt);}
  mesh(new THREE.CylinderGeometry(.25,.25,.075,20),gold,0,0,0,1,1,.87,skirt);
  for(const side of ['left','right']){
    const shoulder=rig.joints.get(side+'Shoulder');
    mesh(round,purple,0,-.045,0,.15,.17,.14,shoulder);
    mesh(new THREE.CylinderGeometry(.084,.084,.05,12),gold,0,-.17,0,1,1,1,shoulder);
    mesh(round,ivory,side==='left'?.10:-.10,.12,.125,.15,.07,.03,chest).rotation.z=side==='left'?.6:-.6;
  }
  mesh(new THREE.OctahedronGeometry(.075),green,0,.065,.20,1,1.2,.48,chest);
  const crown=addGroup(THREE,head,'Emerald crown',0,.265,0);
  mesh(new THREE.CylinderGeometry(.19,.17,.065,20,1,true),gold,0,0,0,1,1,1,crown);
  for(let i=0;i<7;i++){const a=(i-3)*.45;mesh(new THREE.OctahedronGeometry(.068),gold,Math.sin(a)*.18,.07+(.03*(1-Math.abs(i-3)/3)),Math.cos(a)*.16,1,1.7,.43,crown).rotation.z=-a*.6;}
  mesh(new THREE.OctahedronGeometry(.047),green,0,.074,.204,1,1.3,.55,crown);
  const turn=createRigRotator(rig),face=createNpcFace(rig,{initialPhase:.8}),hit=createHitBox(THREE,object,{radius:.9,y:1.28});
  let time=0,reaction=4,gesture=0;
  return {id:'queen',object,hit,rig,
    onTap(){reaction=0;sound('queen');},
    update(dt,{ask=0,shock=0,resent=0}={}){
      time+=dt;reaction+=dt;const target=hold(reaction,[0,1.65],.65);
      gesture+=Math.max(-dt*2,Math.min(dt*2,target-gesture));
      rig.reset();
      const lift=Math.max(ask,gesture*.75);
      object.rotation.y=yaw-.98*resent-.58*shock-.30*gesture;
      turn('rightShoulder',-1.12*lift,0,-.32*lift);turn('rightElbow',-1.3*lift);
      turn('leftShoulder',-.52*shock,0,.5*shock);turn('leftElbow',-.92*shock);
      turn('chest',-.10*shock,.13*resent,0);
      turn('head',-.13*ask-.21*shock+.13*resent,.11*Math.sin(time*.9),.06*gesture);
      face.update(dt,{expression:shock>.22?'surprised':resent>.25?'angry':'neutral',talking:ask>.25||gesture>.3});
    },
    reset(){time=gesture=0;reaction=4;object.rotation.y=yaw;rig.reset();face.reset();},
  };
}
