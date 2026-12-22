import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTapReaction,pulse } from '../../core/tap-reactions.js';
import { createPathMover } from '../../core/path-mover.js';
import { createWalkCycle,walkPose,wavePose,carryPose } from '../../core/story-travel.js';
import { turnToward } from '../../core/story-timeline.js';

// Townsfolk have distinct outfits, headwear, facial features and occupations.
// `y` is the floor they stand on. `dancer` gives them silk fans: `dance(0..1)` sets how lively they dance, a tap makes them dance fully.
// `trail` is an open way ([x, y, z] points, stairs included) walked by `goTo(0..1)`: 0 is its start, 1 its end.
export function createVillager(THREE,kit,parent,{id,x,y=0,z,yaw=0,dancer=false,role='merchant',variant=0,path=null,trail=null,sound=()=>{}}){
  const object=addGroup(THREE,parent,id,x,y,z,yaw);
  const body=addGroup(THREE,object,'Villager body');
  const colors=['#8a6349','#538783','#7b5462','#627e4d','#4d6785'];
  const trim=['#f1d4a3','#d2c09f','#e7c582','#d6d0a2','#c8ac82'];
  const color=colors[variant%5],accent=trim[variant%5];
  const rig=createHumanoidCharacter({id,body:{height:1.72+.035*(variant%4),preset:variant%3===0?'heavy':variant%3===1?'female':'slim'},
    face:{preset:variant%2?'round':'oval',expression:'smile',eyeSize:1.12,facialHair:variant%3===0?'mustache':'none'},
    skin:{color:variant%2?'#e7b58c':'#c88f65'},hair:{style:variant%3===1?'bun':'short',color:'#392e2c'},
    clothing:{top:{style:'long_sleeve_shirt',color,trimColor:accent},bottom:{style:'trousers',color:'#51483e'},footwear:{style:'sandals',color:'#6f4d38'}}});
  body.add(rig.root);
  const {mesh,box,round,matte}=kit,hat=addGroup(THREE,rig.joints.get('head'),'Headwear',0,.17,0);
  if(role==='porter'||role==='gardener'){
    mesh(new THREE.ConeGeometry(.255,.14,12),matte(0xc4975a),0,.105,0,1,1,1,hat);
    mesh(new THREE.TorusGeometry(.23,.015,5,18),matte(0x906b40),0,.039,0,1,1,1,hat).rotation.x=Math.PI/2;
  }else{
    mesh(round,matte(variant%2?0x703f45:0x3f5655),0,.08,-.015,.128,.09,.117,hat);
    mesh(new THREE.TorusGeometry(.115,.012,5,16),matte(0xc8ab72),0,.03,0,1,1,1,hat).rotation.x=Math.PI/2;
  }
  const chest=rig.joints.get('chest'),belt=matte(0xb49765),cloth=matte(color);
  for(const s of [-1,1])mesh(box,belt,s*.047,.11,.14,.027,.23,.02,chest).rotation.z=s*.42;
  mesh(box,belt,0,-.04,.127,.31,.055,.03,chest);
  mesh(box,cloth,0,-.16,.11,.26,.26,.052,chest);
  let prop;
  if(role==='porter'||role==='gardener'){
    prop=addGroup(THREE,rig.sockets.get('rightHand'),'Carrying basket',0,-.12,.01);
    mesh(new THREE.CylinderGeometry(.21,.15,.25,10),matte(0xaf8453),0,-.10,0,1,1,1,prop);
    mesh(new THREE.TorusGeometry(.15,.018,5,14,Math.PI),matte(0x775436),0,.02,0,1,1,1,prop);
    for(let i=0;i<5;i++)mesh(round,matte(0x76a15c),Math.cos(i*1.26)*.10,.03,Math.sin(i*1.26)*.10,.075,.09,.075,prop);
  }
  if(dancer)for(const side of ['left','right']){
    const fan=addGroup(THREE,rig.sockets.get(side+'Hand'),'Silk fan',0,-.10,.03);
    mesh(new THREE.CylinderGeometry(.30,.30,.018,12,1,false,-1.15,2.3).rotateX(Math.PI/2),matte(0xd8453c),0,-.02,0,1,1,1,fan);
    mesh(new THREE.TorusGeometry(.30,.022,5,14,2.3).rotateZ(-Math.PI/2-1.15),matte(0xf2c45a),0,-.02,0,1,1,1,fan);
  }
  const face=createNpcFace(rig,{initialPhase:variant*.6}),turn=createRigRotator(rig),walk=createWalkCycle();
  const route=path?createPathMover(path,{closed:true}):null,way=trail?createPathMover(trail):null;
  let time=0,distance=0,amount=0,target=0,heading=yaw,goal=0,pace=0,groove=0,mood=0;
  const react=createTapReaction({duration:2.4,apply(t){target=pulse(t);},rest(){target=0;}});
  function update(dt){
    time+=dt;react.update(dt);amount+=(target-amount)*Math.min(1,dt*9);
    rig.reset();
    let speed=route?(1-amount)*.66:0;
    if(route){
      distance+=dt*speed;
      const p=route.at(distance);object.position.set(...p.position);heading=turnToward(heading,p.yaw,dt,2.0);object.rotation.y=heading;
      body.position.y=walkPose(turn,walk.update(dt,1),speed/.66,{armFree:prop?.15:1});
    }else if(way){
      // Off to the goal at a brisk walk, easing in and out; then he looks round from there.
      const left=goal*way.length-distance,want=Math.max(-1.3,Math.min(1.3,left*2))*(1-amount);
      pace+=(want-pace)*Math.min(1,dt*5);distance=Math.max(0,Math.min(way.length,distance+pace*dt));
      const p=way.at(distance),going=Math.min(1,Math.abs(pace)/1.1);object.position.set(...p.position);
      heading=turnToward(heading,going>.12?p.yaw+(pace<0?Math.PI:0):yaw,dt,3.0);object.rotation.y=heading;
      body.position.y=walkPose(turn,walk.update(dt,going),going,{armFree:prop?.15:1});
    }else if(dancer){
      // A fan dance: arms sweep in turn, the hips sway, the feet step and he turns to and fro.
      groove+=(Math.max(mood,amount)-groove)*Math.min(1,dt*3);const beat=time*3.6+variant*.35,k=.35+.65*groove;
      for(const [side,s,lag] of [['left',1,0],['right',-1,Math.PI]]){
        const wave=Math.sin(beat+lag),step=Math.max(0,wave);
        turn(side+'Shoulder',-1.15*k-.62*k*wave,0,s*(.42+.22*wave)*k);turn(side+'Elbow',-.45*k-.25*k*wave);
        turn(side+'Hip',-.42*k*step);turn(side+'Knee',.72*k*step);
      }
      turn('chest',0,.16*k*Math.sin(beat*.5),.09*k*Math.sin(beat));
      body.position.y=.05*k*Math.sin(beat)**2;object.rotation.y=yaw+.75*k*Math.sin(time*.9+variant);
    }else{
      body.position.y=.014*Math.sin(time*2);
      // Merchants gesture at their produce; this is independent of tapping.
      turn('rightShoulder',-.40-.17*Math.sin(time*1.8+variant));turn('rightElbow',-.52+.18*Math.sin(time*1.6));
    }
    if(prop)carryPose(turn,.25*(1-amount),{shoulder:-.8,elbow:-.5});
    if(!dancer)wavePose(turn,amount,time*6,{side:'left',shoulder:-1.8});
    turn('head',.035*Math.sin(time*1.5),.14*Math.sin(time*.9+variant));
    face.update(dt,{expression:'smile'});
  }
  function reset(){time=distance=amount=target=goal=pace=groove=mood=0;heading=yaw;react.reset();face.reset();walk.reset();rig.reset();object.position.set(x,y,z);object.rotation.y=yaw;update(0);}
  const goTo=value=>{goal=value;};
  return {id,object,hit:createHitBox(THREE,object,{radius:.63,y:.92}),get busy(){return react.active||amount>.02;},
    onTap(){react.trigger();sound('greet');},goTo,get arrived(){return !!way&&Math.abs(goal*way.length-distance)<.15;},dance(value){mood=value;},update,reset};
}
