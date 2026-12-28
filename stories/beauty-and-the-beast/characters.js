import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel, createTravelMover, resetTravel, createWalkCycle, walkPose, wavePose } from '../../core/story-travel.js';
import { hold,smooth } from '../../core/story-timeline.js';

const CAST = {
  belle: { name:'Belle',height:2.32,preset:'female',skin:'#e5b58e',hair:'ponytail',hairColor:'#80442c',coat:'#b46a70',trousers:'#426e65',face:'oval' },
  father: { name:'Belle’s father',height:1.92,preset:'heavy',skin:'#d4a782',hair:'side_parted',hairColor:'#aa9e91',coat:'#a07c53',trousers:'#655c55',face:'square',beard:'mustache' },
  bookseller: { name:'Bookseller',height:1.72,preset:'normal',skin:'#c68c63',hair:'short',hairColor:'#4c3b32',coat:'#6a7795',trousers:'#6b5349',face:'round',beard:'goatee' },
  baker: { name:'Baker',height:1.74,preset:'heavy',skin:'#d1a07b',hair:'short',hairColor:'#5c4639',coat:'#bc8552',trousers:'#826b58',face:'round' },
  florist: { name:'Florist',height:1.70,preset:'female',skin:'#b8805d',hair:'bun',hairColor:'#45342e',coat:'#8b799d',trousers:'#6f805b',face:'oval' },
  walker: { name:'Village walker',height:1.69,preset:'normal',skin:'#c99570',hair:'short',hairColor:'#684b37',coat:'#648a89',trousers:'#6f6056',face:'round' },
};

export function createVillagePerson(THREE,scene,kit,id,home,{sound=()=>{},costume='village',carryBook=true,spec=CAST[id],rigHooks}={}){
  const object=addGroup(THREE,scene,spec.name,home.x,0,home.z,home.yaw??0);
  const rig=createHumanoidCharacter({version:1,id,body:{height:spec.height,preset:spec.preset,headSize:1.2,handPose:'relaxed',...spec.body},
    skin:{color:spec.skin},face:{preset:spec.face,expression:'smile',eyeSize:1.10,eyeColor:spec.eyeColor??'#594537',facialHair:spec.beard??'none',facialHairColor:spec.hairColor},
    hair:{style:spec.hair,color:spec.hairColor},clothing:{top:{style:'long_sleeve_shirt',color:spec.coat},bottom:{style:'trousers',color:spec.trousers},footwear:{style:'boots',color:'#684b3c'}}},{hooks:rigHooks});
  object.add(rig.root);
  const {mesh,box,round,matte}=kit,hips=rig.joints.get('hips'),head=rig.joints.get('head'),chest=rig.joints.get('chest');
  const cream=matte(0xf3e5ce),brown=matte(0x79503a),gold=matte(0xcaa466);
  let skirt=null,book=null,cover=null;
  if(id==='belle'){
    const teal=new THREE.MeshLambertMaterial({color:0x377b6b,side:THREE.DoubleSide,flatShading:true});
    skirt=addGroup(THREE,hips,'Belle pleated village skirt',0,.025,0);
    const geo=new THREE.CylinderGeometry(.225,.47,.86,32,3,true),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),f=1+.07*Math.cos(a*8);p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f*.87);} geo.computeVertexNormals();
    mesh(geo,teal,0,-.43,0,1,1,1,skirt);
    mesh(new THREE.CylinderGeometry(.46,.48,.065,32,1,true),matte(0xb48c5d),0,-.82,0,1,1,.87,skirt);
    mesh(new THREE.CylinderGeometry(.23,.43,.70,18,1,true,-.62,1.24),cream,0,-.34,0,1,1,.9,skirt);
    mesh(new THREE.CylinderGeometry(.24,.24,.08,20),brown,0,.015,0,1,1,.88,hips);
    mesh(round,cream,0,.105,.14,.17,.067,.048,chest);
    mesh(box,gold,0,.012,.22,.082,.065,.028,hips);
    for(const s of [-1,1]){
      mesh(round,matte(0xc67d80),0,-.05,0,.14,.13,.13,rig.joints.get(s<0?'leftShoulder':'rightShoulder'));
      mesh(round,matte(0x8b9b67),s*.055,.193,-.117,.075,.035,.05,head).rotation.z=s*.4;
    }
    if(carryBook){
      // A small leather-bound book stays attached to Belle's left-hand socket.
      book=addGroup(THREE,rig.sockets.get('leftHand'),'Belle’s book',0,.04,.04);
      book.rotation.set(-.20,0,.12);
      mesh(box,brown,0,.035,0,.24,.30,.045,book);
      mesh(box,cream,0,.043,.033,.218,.276,.036,book);
      mesh(box,gold,-.115,.035,.019,.028,.30,.05,book);
      cover=addGroup(THREE,book,'Book front hinge',-.115,.035,.056);
      mesh(box,matte(0x8a4e63),.12,0,0,.24,.30,.022,cover);
      mesh(box,gold,.12,.06,.015,.13,.018,.009,cover);
      mesh(box,gold,.12,-.06,.015,.13,.018,.009,cover);
    }
  }else if(id==='father'){
    mesh(box,matte(0x6f6353),-.075,-.035,.15,.13,.34,.045,chest);
    mesh(box,matte(0x6f6353),.075,-.035,.15,.13,.34,.045,chest);
    for(let i=0;i<4;i++)mesh(round,gold,0,.10-i*.075,.18,.019,.019,.012,chest);
    mesh(new THREE.CylinderGeometry(.27,.27,.045,16),matte(0x655244),0,.19,0,1,1,1,head);
    mesh(new THREE.CylinderGeometry(.18,.22,.15,14),matte(0x78614f),0,.275,0,1,1,1,head);
    mesh(new THREE.CylinderGeometry(.205,.205,.035,14),gold,0,.217,0,1,1,1,head);
    mesh(box,brown,-.23,-.09,.025,.20,.28,.14,hips).rotation.z=.08;
    mesh(box,brown,0,.025,.18,.06,.48,.04,chest).rotation.z=-.52;
  }else if(costume==='village'){
    if(id==='baker'||id==='florist'){
      mesh(box,cream,0,-.04,.145,.29,.34,.035,chest);
      mesh(box,cream,0,-.15,.14,.35,.38,.05,hips);
    }
    mesh(new THREE.CylinderGeometry(.235,.24,.035,16),id==='baker'?cream:brown,0,.18,0,1,1,1,head);
    mesh(round,id==='baker'?cream:matte(0xbba176),0,.235,0,.178,.10,.17,head);
  }
  const hit=createHitBox(THREE,object,{radius:id==='belle'?.79:.64,y:spec.height*.52});
  const travel=createTravel(home,['walk','wave','read','bow','talk']),mover=createTravelMover(object,home),stride=createWalkCycle(),turn=createRigRotator(rig),face=createNpcFace(rig,{initialPhase:spec.height});
  let time=0,reaction=4,blend=0;
  function update(dt){
    time+=dt;reaction+=dt;const want=hold(reaction,[0,1.7],.7);blend+=Math.max(-dt*1.65,Math.min(dt*1.65,want-blend));
    const w=mover.update(travel),walk=travel.walk*w,read=travel.read*w,wave=Math.max(travel.wave*w,blend)*(1-read),talk=travel.talk*w,bow=travel.bow*w;
    rig.reset();
    const draw=book?smooth(read*1.7):0;
    if(book){book.visible=draw>.015;book.scale.setScalar(Math.max(.1,draw));}
    object.position.y=walkPose(turn,stride.update(dt,walk),walk,{armFree:1-Math.max(wave,.75*draw)});
    turn('head',.06*Math.sin(time*1.3)+.23*read+.16*bow,.06*Math.sin(time*.8),.04*Math.sin(time));
    turn('chest',.12*bow+.06*read);
    turn('leftShoulder',-.32*talk*(1-draw)-.47*draw-.46*read,0,.12*talk*(1-draw)+.08*draw);
    turn('leftElbow',-.62*talk*(1-draw)-.88*draw-.17*read);
    if(book){
      turn('rightShoulder',-.53*read);
      turn('rightElbow',-.64*read);
      cover.rotation.y=-2*read;
    }
    if(skirt)skirt.rotation.z=.035*walk*Math.sin(time*3);
    wavePose(turn,wave,time*4.7,{side:'right',shoulder:-1.85});
    face.update(dt,{expression:'smile',talking:talk>.35});
  }
  return{id,object,rig,hit,travel,book,costume,get busy(){return reaction<2.4;},onTap(){reaction=0;sound(id==='belle'?'hello':id==='father'?'father':'greet');},update,reset(){time=blend=0;reaction=4;resetTravel(travel);mover.reset();stride.reset();rig.reset();face.reset();update(0);}};
}
