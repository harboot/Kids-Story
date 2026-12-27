import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel,createTravelMover,resetTravel,createWalkCycle,walkPose,wavePose } from '../../core/story-travel.js';
import { hold } from '../../core/story-timeline.js';

// Original seven characters for the Grimm fairy tale. Their silhouettes, faces,
// clothing and occupations stay consistent in the cottage, celebration and AR.
export const DWARFS=Object.freeze([
  {id:'oak',name:'Oak',role:'pick',height:1.57,skin:'#d4a680',hair:'#d8cbb8',beard:'beard',coat:'#74875a',cap:0x695746,trim:0xb6b880,face:'square',preset:'heavy'},
  {id:'pip',name:'Pip',role:'lantern',height:1.42,skin:'#c78b65',hair:'#634a39',beard:'none',coat:'#d49d56',cap:0xb98546,trim:0xf0c986,face:'round',preset:'slim'},
  {id:'flint',name:'Flint',role:'hammer',height:1.54,skin:'#ad795c',hair:'#54434a',beard:'beard',coat:'#747d9a',cap:0x53667c,trim:0xaeb9d0,face:'square',preset:'muscular'},
  {id:'moss',name:'Moss',role:'shovel',height:1.48,skin:'#e0b595',hair:'#987454',beard:'mustache',coat:'#6f9a86',cap:0x577d6c,trim:0xa9c7b1,face:'oval',preset:'normal'},
  {id:'berry',name:'Berry',role:'gem',height:1.50,skin:'#c79871',hair:'#a55d43',beard:'beard',coat:'#ad6d73',cap:0x865666,trim:0xe3b5ab,face:'round',preset:'heavy'},
  {id:'pebble',name:'Pebble',role:'sort',height:1.45,skin:'#b9825e',hair:'#b8afa1',beard:'goatee',coat:'#9486a8',cap:0x735e89,trim:0xd3bfdf,face:'oval',preset:'normal'},
  {id:'spark',name:'Spark',role:'signal',height:1.46,skin:'#ecc2a0',hair:'#6d4939',beard:'none',coat:'#c58c65',cap:0x9a6048,trim:0xe6b38a,face:'round',preset:'slim'},
].map(Object.freeze));

function crystal(THREE,kit,parent,color,x,y,z,k=1){
  const {mesh,matte}=kit;
  mesh(new THREE.CylinderGeometry(.065,.075,.15,6),matte(color),x,y+.075*k,z,k,k,k,parent);
  mesh(new THREE.ConeGeometry(.065,.10,6),matte(color),x,y+.20*k,z,k,k,k,parent);
}
function makeTool(THREE,kit,rig,spec){
  const {mesh,matte,box,round}=kit,wood=matte(0x9b7349),iron=matte(0x81979b),brass=matte(0xceac65),hand=rig.sockets.get('rightHand');
  const g=addGroup(THREE,hand,spec.name+' mining tool',0,0,.03);
  if(spec.role==='pick'||spec.role==='hammer'||spec.role==='shovel'){
    const len=spec.role==='shovel'?.73:spec.role==='hammer'?.44:.67;
    mesh(new THREE.CylinderGeometry(.024,.032,len,9),wood,0,len*.24,0,1,1,1,g);
    if(spec.role==='pick'){
      mesh(box,iron,0,len*.74,0,.29,.075,.09,g);
      for(const s of [-1,1]){const point=mesh(new THREE.ConeGeometry(.054,.16,5),iron,s*.20,len*.71,0,1,1,1,g);point.rotation.z=-s*Math.PI*.58;}
    }else if(spec.role==='hammer'){
      mesh(box,iron,0,len*.79,0,.24,.13,.13,g);mesh(box,brass,.085,len*.79,0,.07,.145,.145,g);
    }else{
      mesh(round,iron,0,len*.76,0,.115,.19,.045,g);mesh(box,iron,0,len*.88,0,.16,.17,.075,g);
    }
  }else if(spec.role==='lantern'||spec.role==='signal'){
    // Hanging lantern with a bright inner core and protective cage.
    const l=addGroup(THREE,g,spec.name+' lantern',0,-.20,.02);
    mesh(new THREE.TorusGeometry(.12,.015,6,16,Math.PI),brass,0,.13,0,1,1,1,l);
    mesh(new THREE.CylinderGeometry(.11,.13,.065,10),brass,0,-.13,0,1,1,1,l);
    mesh(new THREE.CylinderGeometry(.105,.105,.18,10),new THREE.MeshBasicMaterial({color:0xffd38a}),0,-.012,0,1,1,1,l);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;mesh(box,brass,Math.cos(a)*.11,-.012,Math.sin(a)*.11,.025,.22,.025,l);}
    mesh(new THREE.ConeGeometry(.14,.11,10),brass,0,.13,0,1,1,1,l);
  }else if(spec.role==='gem'){
    crystal(THREE,kit,g,0xc68ee4,0,.015,.04,1.20);
  }else{
    mesh(box,wood,0,-.07,.075,.24,.06,.24,g);
    for(let i=0;i<3;i++)crystal(THREE,kit,g,[0x8fc8ce,0xe2b77a,0xb797d7][i],-.065+i*.066,-.035,.075,.60);
  }
  return g;
}

export function createDwarf(THREE,scene,kit,spec,{x=0,z=0,yaw=0,sound=()=>{},mining=false,dinner=false,watching=false,celebrating=false}={}){
  const object=addGroup(THREE,scene,spec.name,x,0,z,yaw);
  const rig=createHumanoidCharacter({version:1,id:spec.id,body:{height:spec.height,preset:spec.preset,headSize:1.34,legLength:.77,armLength:.87,handSize:1.12,handPose:'grip',footSize:1.12},
    skin:{color:spec.skin},face:{preset:spec.face,expression:'smile',eyeSize:1.13,noseShape:'button',noseSize:1.13,facialHair:spec.beard,facialHairColor:spec.hair,eyebrowColor:spec.hair},
    hair:{style:spec.id==='oak'?'side_parted':'short',color:spec.hair},clothing:{top:{style:'long_sleeve_shirt',color:spec.coat},bottom:{style:'trousers',color:'#76604e'},footwear:{style:'boots',color:'#52483d'}}});
  object.add(rig.root);
  const {mesh,matte,box,round}=kit,head=rig.joints.get('head'),chest=rig.joints.get('chest'),hips=rig.joints.get('hips'),c=matte(spec.cap),trim=matte(spec.trim),hide=matte(0x644c3e),brass=matte(0xc7a06a);
  const cap=addGroup(THREE,head,spec.name+' cap',0,.20,-.016);
  mesh(round,c,0,.042,0,.185,.13,.18,cap);
  mesh(new THREE.CylinderGeometry(.195,.20,.037,16),trim,0,-.023,.005,1,1,.94,cap);
  if(spec.id==='pip'||spec.id==='spark'){mesh(round,c,0,.12,-.045,.10,.095,.11,cap);mesh(box,trim,0,-.02,.15,.15,.035,.065,cap);}
  else if(spec.id==='oak'){mesh(round,trim,0,.15,-.015,.065,.06,.065,cap);}
  else if(spec.id==='pebble'){mesh(box,brass,0,-.02,.19,.085,.045,.035,cap);}
  if(spec.id==='flint'||spec.id==='spark'){
    mesh(box,hide,0,.025,.177,.12,.09,.06,cap);
    mesh(new THREE.CylinderGeometry(.049,.049,.035,10),new THREE.MeshBasicMaterial({color:0xffdba1}),0,.026,.222,1,1,1,cap).rotation.x=Math.PI/2;
  }
  // Extra sculpted beard volume on the older dwarfs; facial expressions remain visible.
  if(spec.beard==='beard'){
    const beard=addGroup(THREE,head,spec.name+' beard',0,-.002,.068),m=matte(parseInt(spec.hair.slice(1),16));
    const length=spec.id==='oak'?.145:spec.id==='berry'?.105:.071;
    mesh(round,m,0,-.020,.010,.109,length,.059,beard);
    for(const s of [-1,1])mesh(round,m,s*.073,.014,.004,.045,length*.62,.047,beard).rotation.z=s*.23;
  }
  if(spec.id==='pebble'){
    for(const s of [-1,1])mesh(new THREE.TorusGeometry(.043,.008,6,16),brass,s*.052,.118,.135,1,1,.75,head);
    mesh(box,brass,0,.12,.135,.029,.012,.012,head);
  }
  for(const s of [-1,1]){
    mesh(box,trim,s*.069,-.030,.123,.035,.29,.025,chest).rotation.z=s*.12;
    mesh(round,hide,s*.085,.048,.14,.022,.022,.018,chest);
  }
  mesh(new THREE.CylinderGeometry(.168,.18,.060,14),hide,0,.015,0,1,1,.87,hips);
  mesh(box,brass,0,.015,.167,.075,.052,.030,hips);
  mesh(box,c,-.18,-.071,.010,.13,.18,.12,hips);
  mesh(box,trim,-.18,.012,.072,.14,.045,.035,hips);
  const tool=mining?makeTool(THREE,kit,rig,spec):null;
  const hit=createHitBox(THREE,object,{radius:.59,y:.79}),travel=createTravel({x,z,yaw},['walk','wave','work','dance','sit','eat','watch','hope']),mover=createTravelMover(object,{x,z,yaw}),stride=createWalkCycle({rate:7});
  const spoon=dinner?addGroup(THREE,rig.sockets.get('rightHand'),spec.name+' spoon',0,.02,.045):null;
  if(spoon){
    mesh(new THREE.CylinderGeometry(.014,.014,.18,8),matte(0xc9b187),0,.065,0,1,1,1,spoon);
    mesh(round,matte(0xd7c6a2),0,.166,0,.034,.053,.016,spoon);
    spoon.visible=false;
  }
  const turn=createRigRotator(rig),face=createNpcFace(rig,{initialPhase:DWARFS.indexOf(spec)*.56});
  let time=0,reaction=4,amount=0,workBlend=0,phase=DWARFS.indexOf(spec)*.8;
  const dwarf={id:spec.id,object,hit,rig,travel,spec,tool,
    get activity(){return workBlend;},get busy(){return reaction<2.4;},
    onTap(){reaction=0;sound(watching?'relief':celebrating?'hello':dinner?'dishes':spec.role==='pick'||spec.role==='hammer'?'mine-tink':spec.role==='lantern'||spec.role==='signal'?'miner-call':'gem');},
    update(dt,{idleWork=0}={}){
      time+=dt;reaction+=dt;phase+=dt*4.5;
      const want=hold(reaction,[0,1.65],.72);amount+=Math.max(-dt*1.9,Math.min(dt*1.9,want-amount));
      const w=mover.update(travel),walk=w*travel.walk,sit=dinner?w*travel.sit:0;
      const watch=watching?w*travel.watch:0,hope=watching?Math.max(w*travel.hope,amount*.8):0;
      const wave=Math.max(w*travel.wave,mining||watching?0:amount*(1-sit)),dance=w*travel.dance*(1-sit),eat=dinner?sit*Math.max(w*travel.eat,amount):0;
      const work=Math.max(mining?amount:0,w*travel.work,mining?idleWork:0)*(1-walk);
      workBlend+=Math.max(-dt*1.65,Math.min(dt*1.65,work-workBlend));
      rig.reset();object.position.y=walkPose(turn,stride.update(dt,walk),walk,{armFree:1-Math.max(wave,workBlend)});
      const swing=.5+.5*Math.sin(phase),a=workBlend;
      if(spec.role==='pick'||spec.role==='hammer'){
        turn('rightShoulder',a*(-.55-1.05*swing),0,-.22*a);turn('rightElbow',-a*(.60+.65*swing));turn('leftShoulder',-.36*a);turn('leftElbow',-.62*a);
        turn('chest',.11*a*(1-swing));
      }else if(spec.role==='shovel'){
        turn('rightShoulder',a*(-.45-.68*swing),0,-.20*a);turn('rightElbow',-a*(.58+.38*swing));turn('leftShoulder',-.68*a);turn('leftElbow',-.78*a);turn('chest',.22*a*(1-swing));
      }else if(spec.role==='gem'||spec.role==='sort'){
        turn('rightShoulder',-a*(.78+.17*swing),0,-.25*a);turn('rightElbow',-1.25*a);turn('leftShoulder',-.55*a);turn('leftElbow',-.86*a);turn('head',.20*a,0,.08*a);
      }else{
        turn('rightShoulder',-a*(.83+.28*swing),0,-.36*a);turn('rightElbow',-.96*a);turn('leftShoulder',-.25*a,0,.28*a);
      }
      if(dinner){
        // The hip is lowered onto the padded chair, thighs forward, boots above the footrest.
        for(const side of ['left','right']){
          turn(side+'Hip',-1.48*sit);turn(side+'Knee',1.48*sit);
        }
        const seatHip=.60;
        object.position.y+=(seatHip-rig.joints.get('hips').position.y)*sit;
        const sip=(.5+.5*Math.sin(phase*.69));
        turn('rightShoulder',-eat*(.65+.40*sip),0,-.12*eat);
        turn('rightElbow',-eat*(.40+1.45*sip));
        turn('leftShoulder',-.48*sit);turn('leftElbow',-.62*sit);
        turn('head',.12*eat*(1-sip),0,.04*eat);
        if(spoon){spoon.visible=sit>.7;spoon.rotation.x=-.25-.6*sip;}
      }
      if(dinner||celebrating){
        // Dancing is a gentle alternating step, not just a floating root.
        const step=Math.sin(phase*.9)*dance;
        turn('leftHip',-.26*step);turn('rightHip',.26*step);
        turn('leftKnee',.22*Math.max(0,step));turn('rightKnee',.22*Math.max(0,-step));
        turn('leftShoulder',-.70*dance,0,.38*dance);turn('rightShoulder',-.70*dance,0,-.38*dance);
        turn('leftElbow',-.75*dance-.19*step);turn('rightElbow',-.75*dance+.19*step);
      }
      if(watching){
        // Small, varied concerned gestures, transitioning to hope when the
        // prince arrives. No comic mining sound or dance for the vigil.
        const i=DWARFS.indexOf(spec),concern=watch*(1-.72*hope);
        turn('head',.20*concern+.065*hope*Math.sin(phase*.47),.05*Math.sin(time*.75),.045*concern*(i%2?1:-1));
        turn('chest',.09*concern);
        turn('rightShoulder',-(.38+.16*(i%3))*concern-.70*hope,0,.08*hope);
        turn('rightElbow',-(.65+.12*(i%3))*concern-1.03*hope);
        turn('leftShoulder',-.36*concern,0,.10*concern);turn('leftElbow',-.62*concern);
        if(i===1||i===5)turn('head',.08*concern,0,-.09*hope);
      }
      turn('head',.045*Math.sin(time*1.4),.11*Math.sin(time*.85),.035*Math.sin(time));
      if(wave>0)wavePose(turn,wave,phase,{side:'left',shoulder:-1.95});
      turn('chest',0,0,.12*dance*Math.sin(phase));object.position.y+=.065*dance*Math.abs(Math.sin(phase));
      if(tool)tool.rotation.x=-.16*a+.12*a*Math.sin(phase);
      face.update(dt,{expression:watching&&watch>.4&&hope<.35?'sad':watching&&hope<.35?'neutral':'smile',talking:wave>.25||hope>.35||spec.role==='signal'&&a>.35});
    },
    reset(){time=amount=workBlend=0;phase=DWARFS.indexOf(spec)*.8;reaction=4;resetTravel(travel);mover.reset();stride.reset();rig.reset();face.reset();object.position.y=0;if(tool)tool.rotation.x=0;if(spoon){spoon.visible=false;spoon.rotation.x=0;}},
  };
  return dwarf;
}
