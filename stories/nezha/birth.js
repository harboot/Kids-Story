import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction, pulse } from '../../core/tap-reactions.js';
import { smooth } from '../../core/story-timeline.js';

// Newborn uses the same actual humanoid head and face rig as the older child,
// with a cloth bundle instead of visible limbs (a story-specific swaddle).
export function createBaby(THREE,kit,parent){
  const object=addGroup(THREE,parent,'Baby Nezha');
  const rig=createHumanoidCharacter({id:'nezha-baby',body:{height:1.20,headSize:1.6,legLength:.65,armLength:.65,preset:'slim'},
    face:{preset:'round',expression:'smile',noseShape:'button',eyeSize:1.55},skin:{color:'#efb58e'},hair:{style:'short',color:'#29232c'},
    clothing:{top:{style:'long_sleeve_shirt',color:'#c52e36'},bottom:{style:'trousers',color:'#c52e36'},footwear:{style:'sandals'}}});
  object.add(rig.root);
  for(const mesh of rig.meshes)if(!['head','hair'].includes(mesh.userData.humanoidPart))mesh.visible=false;
  rig.root.updateWorldMatrix(true,true);
  const head=rig.joints.get('head'),h=head.getWorldPosition(new THREE.Vector3()).y-object.getWorldPosition(new THREE.Vector3()).y;
  rig.root.position.y=.38-h;
  const {mesh,round,matte}=kit,red=matte(0xc93340),gold=matte(0xf1bd63),cream=matte(0xf7dfaf);
  const wrap=addGroup(THREE,object,'Red silk swaddle',0,.12,0);
  mesh(round,red,0,0,0,.25,.38,.23,wrap);
  mesh(round,cream,0,.22,.02,.23,.15,.2,wrap);
  for(const s of [-1,1]){
    const fold=mesh(kit.box,matte(0xa42735),s*.055,.02,.225,.24,.36,.028,wrap);fold.rotation.z=s*.57;
    mesh(kit.box,gold,s*.055,.02,.244,.024,.37,.016,wrap).rotation.z=s*.57;
    mesh(round,matte(0x29232c),s*.104,.245,-.009,.057,.064,.057,head);
    mesh(new THREE.TorusGeometry(.045,.009,6,15),red,s*.104,.218,-.008,1,1,1,head).rotation.x=Math.PI/2;
  }
  for(let i=0;i<6;i++){const a=i*Math.PI/3;mesh(round,gold,Math.sin(a)*.055,-.08+Math.cos(a)*.055,.24,.024,.038,.012,wrap).rotation.z=-a;}
  const face=createNpcFace(rig);
  return {object,update(dt,t,a){face.update(dt,{expression:'smile'});head.rotation.z=.06*Math.sin(t*2)+.14*a*Math.sin(t*6);},reset(){face.reset();head.rotation.z=0;}};
}

// Opening pearl shell uses overlapping sculpted petals instead of an abrupt
// visibility swap. The child rises only as the petal aperture opens.
export function createBirthPearl(THREE,kit,parent,{x=0,z=0,sound=()=>{}}={}){
  const object=addGroup(THREE,parent,'Birth pearl and baby',x,0,z);
  const {mesh,round,matte}=kit;
  const pedestal=addGroup(THREE,object,'Carved lotus pedestal');
  const gold=matte(0xe5b452),wood=matte(0x854637),red=matte(0xcf3d4b),pink=matte(0xf28b88);
  mesh(new THREE.CylinderGeometry(.72,.94,.16,16),wood,0,.08,0,1,1,1,pedestal);
  mesh(new THREE.CylinderGeometry(.55,.65,.36,16),wood,0,.34,0,1,1,1,pedestal);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;mesh(round,gold,.62*Math.cos(a),.43,.62*Math.sin(a),.16,.25,.13,pedestal).rotation.z=-.4*Math.cos(a);}
  mesh(new THREE.CylinderGeometry(.72,.47,.16,20),gold,0,.61,0,1,1,1,pedestal);
  const floating=addGroup(THREE,object,'Floating lotus pearl',0,1.08,0);
  const shell=addGroup(THREE,floating,'Opening petals'),petals=[];
  // Each petal is hinged at the lower rim and curves up over the center.
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,radial=addGroup(THREE,shell,'Petal radial '+i,0,0,0,a);
    const pivot=addGroup(THREE,radial,'Pearl petal '+i,0,-.36,.18);
    mesh(round,i%2?pink:red,0,.40,.12,.36,.55,.25,pivot).rotation.x=-.23;
    mesh(round,gold,0,.43,.335,.033,.43,.035,pivot).rotation.x=-.23;
    mesh(round,pink,0,.73,.06,.13,.19,.14,pivot);
    petals.push(pivot);
  }
  const inner=mesh(round,matte(0xffd992),0,-.31,0,.50,.13,.50,floating);
  inner.name='Lotus cushion';
  const baby=createBaby(THREE,kit,floating);
  const halo=addGroup(THREE,floating,'Golden sparks');
  const sparkMaterial=new THREE.MeshBasicMaterial({color:0xffdf7a});
  for(let i=0;i<18;i++){
    const a=i*Math.PI*2/18;
    mesh(kit.facet,sparkMaterial,Math.cos(a)*.93,.1+.44*Math.sin(a*3),Math.sin(a)*.93,.055,.12,.055,halo).rotation.z=a;
  }
  let time=0,opening=0,amount=0,target=0;
  const reaction=createTapReaction({duration:2.4,apply(t){target=pulse(t);},rest(){target=0;}});
  function update(dt){
    time+=dt;reaction.update(dt);amount+=(target-amount)*Math.min(1,dt*9);
    floating.position.y=1.08+.08*Math.sin(time*2)+.35*amount;
    const aperture=smooth(opening);
    petals.forEach((p,i)=>{p.rotation.x=1.16*aperture+.045*amount*Math.sin(time*5+i);});
    baby.object.visible=opening>.10;
    baby.object.position.y=-.48+.68*aperture+.09*amount;
    baby.object.scale.setScalar(.90+.10*aperture);
    baby.update(dt,time,amount);
    halo.rotation.y=time*.5;halo.scale.setScalar(.65+.5*aperture+.25*amount);
    halo.visible=opening>.08||amount>.03;
  }
  return {id:'birth-orb',object,baby:baby.object,petals,hit:createHitBox(THREE,object,{radius:1.05,y:1.15}),
    get busy(){return reaction.active||amount>.02;},setOpening(value){opening=Math.max(0,Math.min(1,value));},
    onTap(){reaction.trigger();sound('magic');},update,reset(){time=opening=amount=target=0;reaction.reset();baby.reset();update(0);}};
}
