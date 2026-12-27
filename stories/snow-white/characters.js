import { addGroup } from '../../core/geometry.js';
import { createHumanoidCharacter } from '../../core/humanoid/character-builder.js';
import { createNpcFace } from '../../core/humanoid/animation-face.js';
import { createRigRotator } from '../../core/humanoid/idle-variations.js';
import { createHitBox } from '../../core/story-scene.js';
import { createTravel, createTravelMover, resetTravel, createWalkCycle, walkPose, wavePose } from '../../core/story-travel.js';
import { hold } from '../../core/story-timeline.js';

export function createSnowWhite(THREE, scene, kit, { x=0, z=0, yaw=0, sound=()=>{} }={}) {
  const object=addGroup(THREE,scene,'Snow White',x,0,z,yaw);
  const rig=createHumanoidCharacter({version:1,id:'snow-white',body:{height:2.28,headSize:1.25},
    skin:{color:'#f3d5bb'},face:{preset:'round',expression:'smile',eyeColor:'#65483c',eyeSize:1.18,noseShape:'button'},
    hair:{style:'long',color:'#25242d'},clothing:{top:{style:'long_sleeve_shirt',color:'#92405c'},bottom:{style:'trousers',color:'#722d48'},footwear:{style:'shoes',color:'#683447'}}});
  object.add(rig.root);
  const {mesh,box,round,matte}=kit, gold=matte(0xeac57a), rose=matte(0x9d4665), wine=matte(0x713550), ivory=matte(0xf5e2ba);
  const joint=name=>rig.root.getObjectByName(name);
  // A pleated plum gown, a cream front panel, gold embroidery and a small leaf tiara.
  const hips=joint('hips') ?? rig.joints?.hips;
  const chest=joint('chest') ?? rig.joints?.chest;
  const head=joint('head') ?? rig.joints?.head;
  const skirt=addGroup(THREE,hips,'Pleated royal skirt',0,.09,0);
  const skirtGeo=new THREE.CylinderGeometry(.23,.55,.94,40,3,true);
  const p=skirtGeo.attributes.position;
  for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),fold=1+.06*Math.cos(10*a);p.setX(i,p.getX(i)*fold);p.setZ(i,p.getZ(i)*fold*.86);}
  skirtGeo.computeVertexNormals();
  const cloth=new THREE.MeshLambertMaterial({color:0x923c62,side:THREE.DoubleSide,flatShading:true});
  mesh(skirtGeo,cloth,0,-.47,0,1,1,1,skirt);
  mesh(new THREE.CylinderGeometry(.53,.557,.075,40,1,true),gold,0,-.925,0,1,1,.86,skirt);
  mesh(new THREE.CylinderGeometry(.24,.49,.89,24,1,true,-.48,.96),ivory,0,-.465,0,1,1,.89,skirt);
  for(let i=0;i<5;i++){const d=.15+i*.15;mesh(new THREE.OctahedronGeometry(.027),gold,0,-d,(.23+.32*d/.94)*.89+.015,1,1.4,.45,skirt);}
  mesh(new THREE.CylinderGeometry(.25,.25,.065,20),gold,0,.035,0,1,1,.86,skirt);
  for(const side of ['left','right']) {
    const arm=joint(side+'Shoulder');
    mesh(round,rose,0,-.047,0,.13,.14,.13,arm);
    mesh(new THREE.CylinderGeometry(.082,.082,.04,12),gold,0,-.14,0,1,1,1,arm);
  }
  mesh(round,ivory,0,.10,.15,.16,.075,.05,chest);
  mesh(new THREE.OctahedronGeometry(.055),matte(0x66aab0),0,.085,.205,1,1.25,.55,chest);
  const crown=addGroup(THREE,head,'Golden leaf tiara',0,.29,0);
  for(let i=0;i<7;i++){const a=(i-3)*.32;const leaf=mesh(new THREE.OctahedronGeometry(.049),gold,Math.sin(a)*.18,.035+.055*(1-Math.abs(i-3)/3),Math.cos(a)*.16,1,1.8,.58,crown);leaf.rotation.z=-a*.5;}
  mesh(new THREE.TorusGeometry(.17,.018,6,24,Math.PI),gold,0,0,0,1,1,1,crown).rotation.x=Math.PI/2;
  const hit=createHitBox(THREE,object,{radius:.85,y:1.21});
  const travel=createTravel({x,z,yaw},['walk','wave','bow','fear','relief','sweep','rest','receive','taste','sleep','dance']),mover=createTravelMover(object,{x,z,yaw}),stride=createWalkCycle();
  const turn=createRigRotator(rig),face=createNpcFace(rig,{initialPhase:1});
  let time=0,reaction=4,amount=0;
  const hero={id:'snow-white',object,hit,travel,rightHand:rig.sockets.get('rightHand'),
    get busy(){return reaction<2.4;},
    onTap(){reaction=0;sound('hello');},
    update(dt){
      time+=dt;reaction+=dt;
      const target=hold(reaction,[0,2.4],.75);
      amount+=Math.max(-dt*2,Math.min(dt*2,target-amount));
      const w=mover.update(travel);rig.reset();
      const receive=travel.receive*w,taste=travel.taste*w,sleep=travel.sleep*w;
      const wave=Math.max(amount,travel.wave*w)*(1-Math.max(receive,taste,sleep));
      const walking=travel.walk*w,fear=travel.fear*w,relief=travel.relief*w,sweep=travel.sweep*w,rest=travel.rest*w;
      object.position.y=walkPose(turn,stride.update(dt,walking),walking,{armFree:1-wave});
      turn('head',.04*Math.sin(time*1.7)+.15*travel.bow*w,.07*Math.sin(time*.8),.03*Math.sin(time));
      turn('chest',.14*travel.bow*w+.10*fear);
      turn('head',.12*fear-.09*relief+.20*rest+.15*sweep);
      turn('rightShoulder',-.65*sweep,0,-.13*sweep+.27*sweep*Math.sin(time*4));turn('rightElbow',-.75*sweep);
      turn('leftShoulder',-.35*rest);turn('leftElbow',-.8*rest);
      turn('leftShoulder',-.65*fear,0,.12*fear);turn('leftElbow',-1.05*fear);
      // Hand receives the apple, raises it to the lips, then relaxes during
      // the enchanted sleep. These channels are also useful for the rescue scene.
      turn('rightShoulder',-.93*receive-1.02*taste,.54*taste,-.19*receive+.15*taste);
      turn('rightElbow',-.72*receive-1.98*taste);
      turn('head',.14*taste+.13*sleep,0,-.09*sleep);
      turn('chest',.018*sleep*Math.sin(time*1.7));
      turn('leftShoulder',-.22*sleep,0,.09*sleep);turn('leftElbow',-.52*sleep);
      turn('rightShoulder',-.13*sleep,0,-.08*sleep);turn('rightElbow',-.52*sleep);
      const dance=travel.dance*w*(1-sleep),step=Math.sin(time*4.1)*dance;
      turn('leftHip',-.17*step);turn('rightHip',.17*step);
      turn('leftShoulder',-.42*dance,0,.43*dance);turn('rightShoulder',-.42*dance*(1-wave),0,-.43*dance*(1-wave));
      turn('leftElbow',-.45*dance);turn('rightElbow',-.45*dance*(1-wave));
      turn('chest',0,0,.09*step);object.position.y+=.045*Math.abs(step);
      wavePose(turn,wave,time*5,{side:'right'});
      skirt.rotation.z=.025*Math.sin(time*2)*walking+.055*step;
      face.update(dt,{expression:fear>.2?'sad':'smile',closed:rest>.65||sleep>.56,talking:false});
    },
    reset(){time=amount=0;reaction=4;resetTravel(travel);mover.reset();stride.reset();rig.reset();face.reset();object.position.y=0;object.rotation.z=0;skirt.rotation.z=0;},
  };
  return hero;
}
