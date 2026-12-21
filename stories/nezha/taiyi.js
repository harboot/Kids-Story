import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { loftGeometry } from '../../core/humanoid/geometry.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel,createTravelMover,createWalkCycle,resetTravel,walkPose,wavePose } from '../../core/story-travel.js';
import { createTapReaction,pulse } from '../../core/tap-reactions.js';

// Taiyi Zhenren: original ancient immortal costume. Shared with the future
// lotus scene, with a meditation channel that can be driven by story cinematics.
export function createTaiyi(THREE,parent,kit,{x=0,z=0,yaw=0,sound=()=>{}}={}){
  const object=addGroup(THREE,parent,'Taiyi Zhenren',x,0,z,yaw);
  const body=addGroup(THREE,object,'Taiyi motion');
  const rig=createHumanoidCharacter({id:'taiyi',body:{height:1.76,preset:'slim',headSize:1.05},
    face:{preset:'oval',expression:'smile',eyeSize:1.13,eyebrowColor:'#ece3d1',facialHair:'beard',facialHairColor:'#f0e7d6'},
    skin:{color:'#d8a984'},hair:{style:'bun',color:'#eee8d8'},
    clothing:{top:{style:'long_sleeve_shirt',color:'#e4ddc8',trimColor:'#b4a46e'},bottom:{style:'trousers',color:'#77968c'},footwear:{style:'shoes',color:'#506864'}}});
  body.add(rig.root);
  const {mesh,round,box,matte}=kit,ivory=matte(0xeae3cf),white=matte(0xf7edda),jade=matte(0x76968a),gold=matte(0xd1ae68),dark=matte(0x4d6b65);
  const head=rig.joints.get('head'),crest=addGroup(THREE,head,'Immortal hairpin');
  mesh(round,white,0,.27,-.073,.065,.079,.063,crest);
  mesh(box,gold,0,.25,-.081,.29,.014,.022,crest).rotation.z=.17;
  for(const s of [-1,1]){
    mesh(round,jade,s*.145,.25+s*.022,-.08,.024,.024,.024,crest);
    mesh(round,white,s*.103,.095,.008,.027,.107,.047,crest).rotation.z=-s*.14;
    mesh(round,white,s*.045,.140,.118,.039,.012,.014,crest).rotation.z=s*.24;
  }
  // Long forked beard in overlapping, faceted locks.
  const beard=addGroup(THREE,head,'Long white beard',0,.008,.104);
  for(let i=0;i<5;i++){
    const s=i-2;
    mesh(round,i%2?ivory:white,s*.025,-.075+.014*Math.abs(s),.016,.034,.105-.009*Math.abs(s),.027,beard).rotation.z=-s*.12;
  }
  const chest=addGroup(THREE,rig.joints.get('chest'),'Silk Taoist robe');
  for(const s of [-1,1]){
    mesh(box,jade,s*.044,.116,.141,.060,.25,.028,chest).rotation.z=s*.43;
    mesh(box,gold,s*.066,.12,.159,.014,.25,.015,chest).rotation.z=s*.43;
    const sleeve=addGroup(THREE,rig.joints.get(s===1?'leftElbow':'rightElbow'),'Wide silk sleeve');
    mesh(loftGeometry([[-.22,.067,.067],[-.15,.093,.086],[-.02,.059,.060]],10),ivory,0,0,0,1,1,1,sleeve);
    mesh(new THREE.TorusGeometry(.075,.012,6,16),jade,0,-.189,0,1,1,1,sleeve).rotation.x=Math.PI/2;
  }
  const waist=addGroup(THREE,rig.joints.get('hips'),'Layered robe skirt');
  mesh(loftGeometry([[-.64,.28,.21],[-.46,.24,.17],[-.13,.17,.12],[.08,.14,.10]],16),ivory,0,0,0,1,1,1,waist);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    mesh(box,i%2?white:jade,Math.sin(a)*.235,-.43,Math.cos(a)*.17,.037,.31,.016,waist).rotation.set(0,a,-Math.sin(a)*.13);
    mesh(round,gold,Math.sin(a)*.266,-.57,Math.cos(a)*.197,.018,.023,.018,waist);
  }
  mesh(loftGeometry([[.005,.155,.113],[.075,.155,.113]],12),jade,0,0,0,1,1,1,waist);
  mesh(round,gold,0,.04,.118,.042,.045,.025,waist);
  const tie=addGroup(THREE,waist,'Jade belt tassel',.12,.02,.125);
  mesh(round,jade,0,-.06,0,.034,.044,.020,tie);
  for(let i=0;i<5;i++)mesh(box,gold,(i-2)*.012,-.16,0,.011,.13,.013,tie);
  // Traditional fly-whisk (soft tassel, not a weapon).
  const whisk=addGroup(THREE,rig.sockets.get('rightHand'),'Immortal fly whisk',0,-.02,.04);
  mesh(new THREE.CylinderGeometry(.015,.023,.30,8),dark,0,0,0,1,1,1,whisk);
  mesh(round,gold,0,.15,0,.038,.046,.038,whisk);
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7;
    mesh(round,white,Math.sin(a)*.036,.28,Math.cos(a)*.036,.027,.16,.027,whisk).rotation.z=.22*Math.sin(a);
  }
  const halo=addGroup(THREE,object,'Meditation cloud',0,.1,0);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;mesh(round,matte(0xf0eee0),Math.cos(a)*.43,0,Math.sin(a)*.43,.27,.125,.23,halo);}
  mesh(new THREE.TorusGeometry(.54,.023,6,30),gold,0,.08,0,1,1,1,halo).rotation.x=Math.PI/2;
  const face=createNpcFace(rig,{initialPhase:1.1}),turn=createRigRotator(rig);
  const travel=createTravel({x,z,yaw},['walk','wave','meditate']),mover=createTravelMover(object,{x,z,yaw}),walk=createWalkCycle();
  let time=0,target=0,amount=0;
  const react=createTapReaction({duration:2.5,apply(u){target=pulse(u);},rest(){target=0;}});
  function update(dt){
    time+=dt;react.update(dt);amount+=(target-amount)*Math.min(1,dt*8);
    rig.reset();mover.update(travel);
    const calm=Math.max(amount,travel.meditate);
    const bob=walkPose(turn,walk.update(dt,travel.walk),travel.walk,{armFree:1-calm});
    body.position.y=bob+calm*(.64+.07*Math.sin(time*2));
    turn('head',.05*Math.sin(time*1.6)-.10*calm);
    for(const s of ['left','right']){
      turn(s+'Hip',-.36*calm);turn(s+'Knee',.58*calm);
      turn(s+'Shoulder',-.72*calm,0,(s==='left'?1:-1)*.24*calm);
      turn(s+'Elbow',-.95*calm);
    }
    wavePose(turn,travel.wave,time*5,{side:'left',shoulder:-1.5});
    beard.rotation.x=.036*Math.sin(time*2);tie.rotation.z=.07*Math.sin(time*2.1);
    halo.visible=calm>.04;halo.scale.setScalar(.6+.4*calm);halo.rotation.y=time*.3;
    face.update(dt,{expression:'smile',closed:calm>.88});
  }
  function reset(){time=target=amount=0;react.reset();face.reset();resetTravel(travel);walk.reset();mover.reset();update(0);}
  reset();
  return {id:'taiyi',name:'Taiyi Zhenren',object,body,rig,head,travel,hit:createHitBox(THREE,object,{radius:.77,y:1.04}),
    get busy(){return react.active||amount>.02;},onTap(){react.trigger();sound('meditate');},update,reset};
}
